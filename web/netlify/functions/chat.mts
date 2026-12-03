// Netlify Function: the only place the Claude API is called.
// The API key comes from the ANTHROPIC_API_KEY environment variable set in Netlify;
// it never reaches the browser.
//
// POST /api/chat
//   { mode: "expert", agent, messages }                 -> streams one expert's answer (text/plain)
//   { mode: "plan", question }                          -> JSON { summary, experts: [{ name, task, why }] }
//   { mode: "synthesize", question, plan, answers }     -> streams the orchestrator's combined answer
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { Config } from "@netlify/functions";
import data from "./_generated/agents.json" with { type: "json" };

type AgentDef = {
  name: string;
  title: string;
  group: string;
  description: string;
  model: string;
  system: string;
};
type ChatMessage = { role: "user" | "assistant"; content: string };

const AGENTS = (data as { agents: Record<string, AgentDef> }).agents;
const ORCHESTRATOR = "expert-orchestrator";
const NON_EXPERTS = new Set([ORCHESTRATOR, "agent-architect"]);

// Map the Claude Code model aliases in agent frontmatter to API model IDs.
const DEFAULT_MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const MODEL_ALIASES: Record<string, string> = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
  fable: "claude-fable-5-2",
};
function modelFor(alias: string): string {
  if (process.env.CLAUDE_MODEL) return process.env.CLAUDE_MODEL; // optional global override
  if (!alias || alias === "inherit") return DEFAULT_MODEL;
  return MODEL_ALIASES[alias] ?? alias; // full model IDs pass through
}
// Server-side refusal fallbacks are supported on these models.
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5"]);

type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORT = (process.env.CLAUDE_EFFORT as Effort) || "medium";
const MAX_TOKENS = Number(process.env.CLAUDE_MAX_TOKENS || 8000);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function cleanMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is ChatMessage =>
        m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim() !== "",
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 40000) }));
}

// Stream one model call back to the browser as plain text.
function streamAnswer(client: Anthropic, agent: AgentDef, messages: ChatMessage[], extraSystem?: string): Response {
  const model = modelFor(agent.model);
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: "text", text: agent.system, cache_control: { type: "ephemeral" } },
  ];
  if (extraSystem) system.push({ type: "text", text: extraSystem });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const stream = client.beta.messages.stream({
          model,
          max_tokens: MAX_TOKENS,
          system,
          messages,
          output_config: { effort: EFFORT },
          ...(FALLBACK_MODELS.has(model)
            ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
            : {}),
        });
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n_The model declined to answer this request._"));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n_(Answer cut off at the length limit. Ask me to continue.)_"));
        }
      } catch (err) {
        controller.enqueue(encoder.encode(`\n\n**Error:** ${describeError(err)}`));
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-model": model },
  });
}

function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key is missing or invalid. Check ANTHROPIC_API_KEY in Netlify.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Anthropic API. Wait a moment and try again.";
  if (err instanceof Anthropic.APIError) return `Anthropic API error ${err.status ?? ""}: ${err.message}`;
  return err instanceof Error ? err.message : String(err);
}

async function plan(client: Anthropic, question: string) {
  const experts = Object.values(AGENTS).filter((a) => !NON_EXPERTS.has(a.name));
  const names = experts.map((a) => a.name) as [string, ...string[]];
  const Plan = z.object({
    summary: z.string().describe("One sentence: what decision this question supports"),
    experts: z
      .array(
        z.object({
          name: z.enum(names),
          why: z.string().describe("Why this expert is needed, one short sentence"),
          task: z.string().describe("The specific slice of the question this expert should answer"),
        }),
      )
      .describe("2 to 6 experts; fewer is better"),
  });
  const orchestrator = AGENTS[ORCHESTRATOR];
  const roster = experts.map((a) => `- ${a.name} (${a.title}): ${a.description}`).join("\n");
  const response = await client.messages.parse({
    model: modelFor(orchestrator.model),
    max_tokens: 4000,
    output_config: { effort: "low", format: zodOutputFormat(Plan) },
    system: [{ type: "text", text: orchestrator.system, cache_control: { type: "ephemeral" } }],
    messages: [
      {
        role: "user",
        content: `PLANNING STEP ONLY. Pick the 2-6 experts this question needs (always include risk-analyst for go/no-go or "should we buy" questions) and give each a specific task. Do not answer the question yet.\n\nAvailable experts:\n${roster}\n\nQuestion:\n${question}`,
      },
    ],
  });
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("The orchestrator did not return a valid plan.");
  const seen = new Set<string>();
  parsed.experts = parsed.experts.filter((e) => AGENTS[e.name] && !seen.has(e.name) && seen.add(e.name)).slice(0, 6);
  return parsed;
}

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!process.env.ANTHROPIC_API_KEY) {
    return json({ error: "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration → Environment variables, then redeploy." }, 500);
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  const mode = body.mode;

  if (mode === "expert") {
    const agent = AGENTS[String(body.agent)];
    if (!agent) return json({ error: `Unknown agent: ${body.agent}` }, 400);
    const messages = cleanMessages(body.messages);
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return json({ error: "messages must end with a user message" }, 400);
    }
    const task = typeof body.task === "string" && body.task ? body.task.slice(0, 4000) : undefined;
    return streamAnswer(
      client,
      agent,
      messages,
      task ? `You are part of an expert panel. Focus on this slice of the question: ${task}\nBe concise (under ~500 words); the team lead will combine your answer with others.` : undefined,
    );
  }

  if (mode === "plan") {
    const question = String(body.question ?? "").trim().slice(0, 20000);
    if (!question) return json({ error: "question is required" }, 400);
    try {
      return json(await plan(client, question));
    } catch (err) {
      return json({ error: describeError(err) }, 502);
    }
  }

  if (mode === "synthesize") {
    const question = String(body.question ?? "").trim().slice(0, 20000);
    const answers = Array.isArray(body.answers) ? body.answers : [];
    if (!question || !answers.length) return json({ error: "question and answers are required" }, 400);
    const panel = answers
      .slice(0, 6)
      .map((a: { name?: string; text?: string }) => `### ${String(a.name)}\n${String(a.text ?? "").slice(0, 20000)}`)
      .join("\n\n");
    const history = cleanMessages(body.history).slice(-10);
    const content = `Question from GES leadership:\n${question}\n\nYour experts have answered:\n\n${panel}\n\nCombine their work into ONE answer in the deal-memo format. Credit points to experts in italics, e.g. *(valuation-analyst)*. Call out where experts disagree and what is unverified. End with open questions and owners.`;
    const messages: ChatMessage[] = [...history, { role: "user", content }];
    // history must start with a user turn
    while (messages.length && messages[0].role !== "user") messages.shift();
    return streamAnswer(client, AGENTS[ORCHESTRATOR], messages);
  }

  return json({ error: "mode must be expert, plan or synthesize" }, 400);
};

export const config: Config = { path: "/api/chat" };
