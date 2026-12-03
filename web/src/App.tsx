import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import generated from "./generated/agents.json";
import { getPlan, streamChat, type ChatMessage, type Plan } from "./api.ts";

type Agent = {
  name: string;
  title: string;
  group: string;
  description: string;
  personality: string;
  model: string;
  color: string | null;
  skills: string[];
};

type ExpertRun = { name: string; why: string; text: string; status: "running" | "done" | "error" };
type Turn =
  | { kind: "user"; text: string }
  | { kind: "assistant"; agent: string; text: string; status: "running" | "done" | "error" }
  | { kind: "team"; plan?: Plan; experts: ExpertRun[]; text: string; status: "planning" | "experts" | "combining" | "done" | "error"; error?: string };

const AGENTS: Agent[] = (generated as { agents: Agent[] }).agents;
const BY_NAME = Object.fromEntries(AGENTS.map((a) => [a.name, a]));
const TEAM = "__team__";
const GROUP_ORDER = ["Team Leads", "M&A & Deal", "Finance & Valuation", "Legal & Compliance", "Industry", "Risk & Integration", "Product & Technology"];
const COLORS: Record<string, string> = {
  red: "#e5484d", blue: "#3e63dd", green: "#30a46c", yellow: "#d6a200", purple: "#8e4ec6",
  orange: "#f76b15", pink: "#d6409f", cyan: "#00a2c7",
};

const EXAMPLES: Record<string, string[]> = {
  [TEAM]: [
    "Should GES buy Map Your Show? Give me a go/no-go with value range, funding, legal and risk view.",
    "TEMBO's founder wants £10M with 40% as an earn-out. Is that a good structure, and how do we keep the founder?",
    "A target claims $6M EBITDA with $1.5M of add-backs and 35% of revenue from one organizer. What is it really worth?",
  ],
};

function modelLabel(m: string) {
  return m === "inherit" ? "default" : m;
}

export default function App() {
  const [selected, setSelected] = useState<string>(TEAM);
  const [threads, setThreads] = useState<Record<string, Turn[]>>({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const turns = threads[selected] ?? [];
  const agent = selected === TEAM ? null : BY_NAME[selected];

  const groups = useMemo(() => {
    const q = filter.toLowerCase();
    const list = AGENTS.filter((a) => !q || `${a.name} ${a.title} ${a.personality} ${a.description}`.toLowerCase().includes(q));
    const names = [...new Set([...GROUP_ORDER, ...list.map((a) => a.group)])];
    return names.map((g) => ({ group: g, agents: list.filter((a) => a.group === g) })).filter((g) => g.agents.length);
  }, [filter]);

  const update = (key: string, fn: (t: Turn[]) => Turn[]) =>
    setThreads((prev) => ({ ...prev, [key]: fn(prev[key] ?? []) }));
  const scroll = () => requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));

  function historyFor(t: Turn[]): ChatMessage[] {
    const out: ChatMessage[] = [];
    for (const turn of t) {
      if (turn.kind === "user") out.push({ role: "user", content: turn.text });
      else if (turn.text && turn.status !== "error") out.push({ role: "assistant", content: turn.text });
    }
    return out;
  }

  async function askExpert(key: string, question: string, prior: Turn[]) {
    const messages = [...historyFor(prior), { role: "user" as const, content: question }];
    update(key, (t) => [...t, { kind: "assistant", agent: key, text: "", status: "running" }]);
    const setLast = (patch: Partial<Extract<Turn, { kind: "assistant" }>>) =>
      update(key, (t) => {
        const copy = [...t];
        copy[copy.length - 1] = { ...(copy[copy.length - 1] as Extract<Turn, { kind: "assistant" }>), ...patch };
        return copy;
      });
    try {
      await streamChat({ mode: "expert", agent: key, messages }, (text) => { setLast({ text }); scroll(); }, abortRef.current?.signal);
      setLast({ status: "done" });
    } catch (e) {
      setLast({ status: "error", text: `**Error:** ${(e as Error).message}` });
    }
  }

  async function askTeam(question: string, prior: Turn[]) {
    update(TEAM, (t) => [...t, { kind: "team", experts: [], text: "", status: "planning" }]);
    const setTeam = (fn: (turn: Extract<Turn, { kind: "team" }>) => Extract<Turn, { kind: "team" }>) =>
      update(TEAM, (t) => {
        const copy = [...t];
        copy[copy.length - 1] = fn(copy[copy.length - 1] as Extract<Turn, { kind: "team" }>);
        return copy;
      });
    const signal = abortRef.current?.signal;
    try {
      // 1. Orchestrator picks the experts.
      const plan = await getPlan(question, signal);
      const experts: ExpertRun[] = plan.experts.map((e) => ({ name: e.name, why: e.why, text: "", status: "running" }));
      setTeam((t) => ({ ...t, plan, experts, status: "experts" }));
      scroll();

      // 2. Experts answer in parallel.
      const answers = await Promise.all(
        plan.experts.map(async (e, i) => {
          const setExpert = (patch: Partial<ExpertRun>) =>
            setTeam((t) => ({ ...t, experts: t.experts.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
          try {
            const text = await streamChat(
              { mode: "expert", agent: e.name, task: e.task, messages: [{ role: "user", content: question }] },
              (text) => setExpert({ text }),
              signal,
            );
            setExpert({ status: "done" });
            return { name: e.name, text };
          } catch (err) {
            setExpert({ status: "error", text: `**Error:** ${(err as Error).message}` });
            return { name: e.name, text: `(No answer: ${(err as Error).message})` };
          }
        }),
      );

      // 3. Orchestrator combines.
      setTeam((t) => ({ ...t, status: "combining" }));
      await streamChat(
        { mode: "synthesize", question, plan, answers, history: historyFor(prior) },
        (text) => { setTeam((t) => ({ ...t, text })); scroll(); },
        signal,
      );
      setTeam((t) => ({ ...t, status: "done" }));
    } catch (e) {
      setTeam((t) => ({ ...t, status: "error", error: (e as Error).message }));
    }
  }

  async function send(text?: string) {
    const question = (text ?? input).trim();
    if (!question || busy) return;
    const key = selected;
    const prior = threads[key] ?? [];
    setInput("");
    setBusy(true);
    abortRef.current = new AbortController();
    update(key, (t) => [...t, { kind: "user", text: question }]);
    scroll();
    try {
      if (key === TEAM) await askTeam(question, prior);
      else await askExpert(key, question, prior);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function pick(name: string) {
    setSelected(name);
    setMenuOpen(false);
  }

  const examples = EXAMPLES[selected] ?? (agent ? [`What do you focus on, and what should I ask you about a GES acquisition?`] : []);

  return (
    <div className={`app ${menuOpen ? "menu-open" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-title">GES M&amp;A Expert Team</div>
          <div className="brand-sub">{AGENTS.length} agents · built {new Date(generated.builtAt).toLocaleDateString()}</div>
        </div>
        <button className={`team-btn ${selected === TEAM ? "active" : ""}`} onClick={() => pick(TEAM)}>
          <span className="team-icon">👥</span>
          <span>
            <strong>Ask the whole team</strong>
            <small>The orchestrator picks the experts and combines their answers</small>
          </span>
        </button>
        <input className="search" placeholder="Search experts…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <nav className="agent-list">
          {groups.map(({ group, agents }) => (
            <section key={group}>
              <h3>{group}</h3>
              {agents.map((a) => (
                <button key={a.name} className={`agent ${selected === a.name ? "active" : ""}`} onClick={() => pick(a.name)} title={a.description}>
                  <span className="dot" style={{ background: COLORS[a.color ?? ""] ?? "#888" }} />
                  <span className="agent-text">
                    <span className="agent-name">
                      {a.title}
                      <span className="model">{modelLabel(a.model)}</span>
                    </span>
                    <span className="agent-id">@{a.name}</span>
                    <span className="personality">{a.personality}</span>
                  </span>
                </button>
              ))}
            </section>
          ))}
        </nav>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle expert list">☰</button>
          {agent ? (
            <div>
              <div className="chat-title">
                <span className="dot" style={{ background: COLORS[agent.color ?? ""] ?? "#888" }} /> {agent.title}
                <span className="model">{modelLabel(agent.model)}</span>
              </div>
              <div className="chat-sub">{agent.description}</div>
              <div className="skills">{agent.skills.map((s) => <span key={s} className="skill">{s}</span>)}</div>
            </div>
          ) : (
            <div>
              <div className="chat-title">👥 The whole team</div>
              <div className="chat-sub">Your question goes to the expert-orchestrator, which chooses 2–6 experts, runs them in parallel and returns one combined memo.</div>
            </div>
          )}
        </header>

        <div className="messages">
          {turns.length === 0 && (
            <div className="empty">
              <p>{agent ? agent.personality : "Ask a question and the right experts will work on it together."}</p>
              {examples.map((ex) => (
                <button key={ex} className="example" onClick={() => send(ex)} disabled={busy}>{ex}</button>
              ))}
            </div>
          )}
          {turns.map((t, i) => <TurnView key={i} turn={t} />)}
          <div ref={bottomRef} />
        </div>

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={agent ? `Ask the ${agent.title}…` : "Ask the whole team…"}
            rows={3}
          />
          {busy ? (
            <button type="button" className="send stop" onClick={() => abortRef.current?.abort()}>Stop</button>
          ) : (
            <button type="submit" className="send" disabled={!input.trim()}>Send</button>
          )}
        </form>
        <div className="disclaimer">AI analysis, not legal, tax or investment advice. Verify estimates before sharing.</div>
      </main>
    </div>
  );
}

function Markdown({ text }: { text: string }) {
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown></div>;
}

function TurnView({ turn }: { turn: Turn }) {
  if (turn.kind === "user") return <div className="bubble user">{turn.text}</div>;
  if (turn.kind === "assistant") {
    const a = BY_NAME[turn.agent];
    return (
      <div className="bubble assistant">
        <div className="who">{a?.title ?? turn.agent}{turn.status === "running" && <span className="spinner" />}</div>
        {turn.text ? <Markdown text={turn.text} /> : <div className="thinking">Thinking…</div>}
      </div>
    );
  }
  const statusText: Record<string, string> = {
    planning: "The orchestrator is choosing experts…",
    experts: "Experts are working in parallel…",
    combining: "The orchestrator is combining the answers…",
    done: "",
    error: "",
  };
  return (
    <div className="bubble assistant team">
      <div className="who">👥 Team answer{turn.status !== "done" && turn.status !== "error" && <span className="spinner" />}</div>
      {turn.plan && (
        <div className="plan">
          <div className="plan-summary">{turn.plan.summary}</div>
          <div className="chips">
            {turn.plan.experts.map((e) => <span key={e.name} className="chip" title={e.why}>{BY_NAME[e.name]?.title ?? e.name}</span>)}
          </div>
        </div>
      )}
      {statusText[turn.status] && <div className="thinking">{statusText[turn.status]}</div>}
      {turn.error && <div className="error">Error: {turn.error}</div>}
      {turn.text && <Markdown text={turn.text} />}
      {turn.experts.length > 0 && (
        <div className="expert-runs">
          {turn.experts.map((e) => (
            <details key={e.name} open={turn.status === "experts"}>
              <summary>
                {e.status === "running" ? <span className="spinner" /> : e.status === "done" ? "✓" : "⚠"} {BY_NAME[e.name]?.title ?? e.name}
                <span className="why"> · {e.why}</span>
              </summary>
              {e.text ? <Markdown text={e.text} /> : <div className="thinking">Thinking…</div>}
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
