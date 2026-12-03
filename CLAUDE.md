# GES M&A Expert Team

This repository holds a team of AI experts that help **GES (Global Experience Specialists)** executives analyze acquisitions, plus a web app for talking to them. GES is owned by private equity firm Truelink Capital and is buying small, founder-led event and agency businesses.

## What is here
| Path | What it is |
|---|---|
| `.claude/agents/` | 26 Claude Code project subagents: 24 experts, the `expert-orchestrator` (team lead) and the `agent-architect` (meta agent) |
| `.claude/skills/` | 20 project skills: shared knowledge and methods the agents preload (`skills:` in each agent's frontmatter), plus the `/ask-the-team` command |
| `docs/expert-roster.md` | The canonical roster: every agent, its role, personality, skills and tools |
| `docs/how-to-talk-to-your-experts.md` | Example prompts: one expert, the whole team, multi-expert questions |
| `docs/GES-Company-Research.md` | Research on GES (ownership, finances, acquisitions, competitors) |
| `docs/MA-App-Expert-Roles.md` | Why each role is needed |
| `web/` | React app to chat with the experts; Claude API runs in a Netlify Function |
| `netlify.toml` | Netlify build config (builds `web/`) |

## The team
- **M&A & Deal:** corp-dev-ma-lead, pe-operating-partner, investment-banker
- **Finance & Valuation:** valuation-analyst, qoe-accountant, leveraged-finance-treasury, tax-structuring-advisor
- **Legal & Compliance:** ma-attorney, employment-labor-attorney, data-privacy-counsel, antitrust-advisor
- **Industry:** events-industry-expert, experiential-agency-expert
- **Risk & Integration:** risk-analyst, integration-manager, hr-people-culture-lead, tech-cyber-privacy-diligence
- **Product & Technology:** ma-product-manager, ux-designer, full-stack-engineer, data-engineer, ai-data-scientist, security-compliance-engineer, qa-test-engineer
- **Team Leads:** expert-orchestrator (routes and combines), agent-architect (creates and improves agents and skills)

## How to use it in Claude Code
- **One expert:** `@agent-valuation-analyst What is a fair price for an agency with $4M EBITDA?` or "Use the ma-attorney agent to …"
- **Whole team:** `/ask-the-team Should GES buy Map Your Show?`, or start a session led by the orchestrator: `claude --agent expert-orchestrator`
- **Grow the team:** "Use the agent-architect to add a <role> expert" or "… improve the risk-analyst's prompt"
- Run `/agents` to browse or edit agents.

## Rules for working in this repo
- Agents advise; executives decide. Never invent figures, legal citations or deal terms; label estimates.
- Facts about GES come from `docs/GES-Company-Research.md` and the `ges-company-context` skill. Much of it is search-verified only; say so.
- When adding or changing an agent or skill, follow `.claude/skills/agent-skill-authoring/SKILL.md` and update `docs/expert-roster.md`, the routing table in `.claude/skills/expert-panel-orchestration/SKILL.md`, and this file.
- Every agent file needs valid YAML frontmatter and a `## Personality` section: the web app parses them at build time.
- Never put API keys in code or the browser. The web app reads `ANTHROPIC_API_KEY` only inside the Netlify Function.
- Web app: `cd web && npm install && npm run build` to verify changes before pushing.
