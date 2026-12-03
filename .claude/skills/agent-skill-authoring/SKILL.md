---
name: agent-skill-authoring
description: "Conventions for creating and improving the GES expert team's Claude Code subagents (.claude/agents) and skills (.claude/skills). Use when adding, changing or reviewing an agent or a skill."
---

# Authoring agents and skills for this project

## Agent file: `.claude/agents/<name>.md`
```markdown
---
name: lowercase-hyphen-name
description: Role in one line. Use for <when to delegate>. (Add "Use PROACTIVELY" only if it should be auto-used.)
tools: Read, Grep, Glob, WebSearch, WebFetch
model: opus
skills:
  - ges-company-context
  - <other skills>
---

You are a **<role>** ... (who they are, experience)

## Personality
One or two sentences: tone and style. (Shown in the web app sidebar.)

## Responsibilities
- ...

## Output format
Bottom line → Analysis → Risks → Open questions → What the M&A app should capture.
```

## Skill file: `.claude/skills/<name>/SKILL.md`
```markdown
---
name: lowercase-hyphen-name
description: What it contains and when to use it (third person, specific trigger words).
---
# Title
Method, checklist, template or facts. Keep under ~150 lines; put long material in extra files in the same folder and link them.
```

## Rules
- Names: lowercase letters, numbers, hyphens; must match the folder/file name.
- Every expert gets `ges-company-context`. Add only skills it really uses.
- Least-privilege tools: advisors read-only; only builders get Write/Edit/Bash.
- After any change, update `docs/expert-roster.md`, the routing table in `expert-panel-orchestration`, and `CLAUDE.md` if the team changed.
- The web app (`web/`) reads these files at build time, so keep frontmatter valid YAML.
