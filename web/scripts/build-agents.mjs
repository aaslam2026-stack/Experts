// Build-time step: reads the expert team from this repository and writes two JSON files.
//   src/generated/agents.json                     -> public info for the browser (no prompts)
//   netlify/functions/_generated/agents.json      -> full system prompts for the Netlify Function
// Sources: ../.claude/agents/*.md, ../.claude/skills/<skill>/*.md (knowledge folders),
//          ../docs/GES-Company-Research.md, ../docs/expert-roster.md (groups/titles).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, "..", "..");
const AGENTS_DIR = path.join(REPO, ".claude", "agents");
const SKILLS_DIR = path.join(REPO, ".claude", "skills");
const DOCS_DIR = path.join(REPO, "docs");

function splitFrontmatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`No YAML frontmatter in ${file}`);
  return { data: YAML.parse(m[1]) ?? {}, body: m[2].trim() };
}

function readIfExists(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
}

// ---- Skills (knowledge folders): SKILL.md plus any other .md files in the folder ----
const skills = {};
for (const dir of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const folder = path.join(SKILLS_DIR, dir.name);
  const skillFile = path.join(folder, "SKILL.md");
  if (!fs.existsSync(skillFile)) continue;
  const { data, body } = splitFrontmatter(fs.readFileSync(skillFile, "utf8"), skillFile);
  const extras = fs
    .readdirSync(folder)
    .filter((f) => f.endsWith(".md") && f !== "SKILL.md")
    .sort()
    .map((f) => `### ${f}\n\n${fs.readFileSync(path.join(folder, f), "utf8").trim()}`);
  skills[data.name ?? dir.name] = {
    name: data.name ?? dir.name,
    description: data.description ?? "",
    content: [body, ...extras].join("\n\n"),
  };
}

// ---- Groups and titles from the roster doc ----
const roster = readIfExists(path.join(DOCS_DIR, "expert-roster.md"));
const groupOf = {};
const titleOf = {};
let currentGroup = "Team";
for (const line of roster.split("\n")) {
  const h = line.match(/^##\s+(.+)$/);
  if (h) currentGroup = h[1].trim();
  const row = line.match(/^\|\s*`([a-z0-9-]+)`\s*\|\s*([^|]+)\|/);
  if (row && !currentGroup.startsWith("Skills")) {
    groupOf[row[1]] = currentGroup;
    titleOf[row[1]] = row[2].trim();
  }
}

const research = readIfExists(path.join(DOCS_DIR, "GES-Company-Research.md"));

// ---- Agents ----
const publicAgents = [];
const serverAgents = {};
for (const file of fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort()) {
  const full = path.join(AGENTS_DIR, file);
  const { data, body } = splitFrontmatter(fs.readFileSync(full, "utf8"), full);
  const name = data.name ?? file.replace(/\.md$/, "");
  const skillNames = Array.isArray(data.skills)
    ? data.skills
    : typeof data.skills === "string"
      ? data.skills.split(/[,\s]+/).filter(Boolean)
      : [];
  const personality = (body.match(/## Personality\s*\n+([\s\S]*?)(\n## |\n*$)/)?.[1] ?? "").trim();

  const knowledge = skillNames
    .filter((s) => skills[s])
    .map((s) => `## Skill: ${s}\n${skills[s].description}\n\n${skills[s].content}`);
  if (skillNames.includes("ges-company-context") && research) {
    knowledge.push(`## Reference file: docs/GES-Company-Research.md\n\n${research}`);
  }

  const system = [
    body,
    "# Web chat context",
    "You are answering inside the GES Expert Team web app, not inside Claude Code. You cannot open files, run commands or call other agents here: the files and skills you would normally read are included below as your knowledge. Answer in Markdown. Today's date: see the user's message if it matters; your knowledge was compiled when the app was built.",
    "# Your knowledge (preloaded skills and reference files)",
    knowledge.join("\n\n---\n\n") || "(none)",
  ].join("\n\n");

  const info = {
    name,
    title: titleOf[name] ?? name,
    group: groupOf[name] ?? "Team",
    description: data.description ?? "",
    personality,
    model: String(data.model ?? "inherit"),
    color: data.color ?? null,
    skills: skillNames,
  };
  publicAgents.push(info);
  serverAgents[name] = { ...info, system };
}

const write = (rel, obj) => {
  const p = path.join(here, "..", rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2));
};
write("src/generated/agents.json", { builtAt: new Date().toISOString(), agents: publicAgents });
write("netlify/functions/_generated/agents.json", { agents: serverAgents });
console.log(
  `[build-agents] ${publicAgents.length} agents, ${Object.keys(skills).length} skills -> src/generated and netlify/functions/_generated`,
);
