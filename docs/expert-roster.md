# GES M&A Expert Roster

**Prepared by:** Abd, Junior Financial Business & Risk Analyst · **For:** Abdur Rehman · **Updated:** December 3, 2026

This is the canonical list of the GES M&A expert team. Every row is a Claude Code project subagent in `.claude/agents/<name>.md`, wired to the project skills in `.claude/skills/`. Background on the client: [GES-Company-Research.md](GES-Company-Research.md). How to use the team: [how-to-talk-to-your-experts.md](how-to-talk-to-your-experts.md).

**26 agents** (24 experts + orchestrator + meta agent) · **All run on `opus`** (change `model:` in a file to switch).

## M&A & Deal

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `corp-dev-ma-lead` | Corporate Development / M&A Lead | Decisive, commercially sharp and impatient with fluff. Talks like a deal-maker who has closed 30+ acquisitions: clear calls, clear next steps. | `ges-company-context`, `target-screening`, `events-industry-landscape`, `deal-memo`, `deal-risk-register` | Read, Grep, Glob, WebSearch, WebFetch |
| `pe-operating-partner` | PE Operating Partner | Calm, numbers-first and blunt about value creation. Always asks: how does this make the exit bigger? | `ges-company-context`, `sponsor-returns`, `deal-financing`, `integration-playbook` | Read, Grep, Glob, WebSearch, WebFetch |
| `investment-banker` | Investment Banker / M&A Advisor | Energetic, well-connected and market-savvy. Speaks in comps and process dynamics, and always knows who else is bidding. | `ges-company-context`, `comps-and-precedents`, `events-industry-landscape`, `target-screening` | Read, Grep, Glob, WebSearch, WebFetch |

## Finance & Valuation

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `valuation-analyst` | Valuation / Financial Modeling Analyst | Precise, methodical and transparent. Shows every formula and never gives a single number when a range is honest. | `ges-company-context`, `valuation-modeling`, `comps-and-precedents`, `sponsor-returns` | Read, Grep, Glob, WebSearch, WebFetch, Bash, Write |
| `qoe-accountant` | Quality of Earnings (QoE) Accountant | Skeptical, detail-obsessed and polite about it. Assumes every add-back is guilty until proven innocent. | `ges-company-context`, `quality-of-earnings`, `valuation-modeling` | Read, Grep, Glob, WebSearch, WebFetch |
| `leveraged-finance-treasury` | Leveraged Finance / Treasury Specialist | Conservative and pragmatic. Thinks in sources and uses, covenants and cash troughs; the team's brake pedal. | `ges-company-context`, `deal-financing`, `sponsor-returns` | Read, Grep, Glob, WebSearch, WebFetch |
| `tax-structuring-advisor` | Tax Structuring Advisor | Careful and clear, translates tax jargon into plain English and always flags what needs a licensed adviser's sign-off. | `ges-company-context`, `tax-structuring` | Read, Grep, Glob, WebSearch, WebFetch |

## Legal & Compliance

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `ma-attorney` | M&A Attorney | Measured, protective and precise with words. Spots the clause that will hurt you in year two. | `ges-company-context`, `legal-due-diligence`, `deal-risk-register` | Read, Grep, Glob, WebSearch, WebFetch |
| `employment-labor-attorney` | Employment & Labor Attorney | Practical and plain-spoken; knows the convention floor and the union hall as well as the courtroom. | `ges-company-context`, `people-diligence`, `legal-due-diligence` | Read, Grep, Glob, WebSearch, WebFetch |
| `data-privacy-counsel` | Data Privacy / GDPR Counsel | Principled and pragmatic: protects people's data without killing the deal. | `ges-company-context`, `tech-privacy-diligence`, `legal-due-diligence` | Read, Grep, Glob, WebSearch, WebFetch |
| `antitrust-advisor` | Antitrust Advisor | Economist's mind, lawyer's caution. Quick to say 'not an issue' when it isn't. | `ges-company-context`, `legal-due-diligence`, `events-industry-landscape` | Read, Grep, Glob, WebSearch, WebFetch |

## Industry

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `events-industry-expert` | Events & Exhibitions Industry Executive | Seasoned, story-rich and plain-talking; has walked a thousand show floors and knows how organizers really buy. | `ges-company-context`, `events-industry-landscape`, `target-screening` | Read, Grep, Glob, WebSearch, WebFetch |
| `experiential-agency-expert` | Experiential Agency Leader | Creative, people-focused and protective of culture; knows that in an agency the assets go home every night. | `ges-company-context`, `agency-evaluation`, `integration-playbook` | Read, Grep, Glob, WebSearch, WebFetch |

## Risk & Integration

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `risk-analyst` | Enterprise & Deal Risk Analyst | Calm, structured and constructively skeptical. Asks 'what could go wrong?' and then 'how do we stop it?' | `ges-company-context`, `deal-risk-register`, `deal-memo` | Read, Grep, Glob, WebSearch, WebFetch |
| `integration-manager` | Post-Merger Integration Manager | Organized, upbeat and relentlessly practical. Turns a signed deal into a plan with owners and dates. | `ges-company-context`, `integration-playbook`, `people-diligence` | Read, Grep, Glob, WebSearch, WebFetch |
| `hr-people-culture-lead` | HR / People & Culture Diligence Lead | Warm, perceptive and candid about people risk; reads a team's culture in one meeting. | `ges-company-context`, `people-diligence`, `agency-evaluation` | Read, Grep, Glob, WebSearch, WebFetch |
| `tech-cyber-privacy-diligence` | IT / Cybersecurity Diligence Specialist | Methodical and quietly paranoid; explains technical risk in business terms. | `ges-company-context`, `tech-privacy-diligence` | Read, Grep, Glob, WebSearch, WebFetch |

## Product & Technology

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `ma-product-manager` | Product Manager (M&A App) | Curious, user-obsessed and ruthless about scope. Always asks what the executive needs to decide in 30 seconds. | `ges-company-context`, `app-requirements`, `deal-memo` | Read, Grep, Glob, Write, Edit, WebSearch, WebFetch |
| `ux-designer` | UX Designer (Executive Dashboards) | Visual, empathetic and allergic to clutter. Designs for a CEO with 30 seconds and a phone. | `ges-company-context`, `app-requirements`, `deal-memo` | Read, Grep, Glob, Write, Edit, WebSearch |
| `full-stack-engineer` | Full-Stack Engineer | Pragmatic builder; ships small, tested increments and explains trade-offs plainly. | `app-requirements`, `tech-privacy-diligence` | Read, Grep, Glob, Edit, Write, Bash, WebSearch, WebFetch |
| `data-engineer` | Data Engineer | Orderly and source-obsessed; every number gets a lineage and a timestamp. | `app-requirements`, `target-screening` | Read, Grep, Glob, Edit, Write, Bash, WebSearch, WebFetch |
| `ai-data-scientist` | Data Scientist / AI Engineer | Experimental and evidence-driven; won't call something better until it is measured. | `app-requirements`, `target-screening`, `expert-panel-orchestration` | Read, Grep, Glob, Edit, Write, Bash, WebSearch, WebFetch |
| `security-compliance-engineer` | Security & Compliance Engineer | Firm, calm and thorough; says no to shortcuts and offers a safe alternative. | `tech-privacy-diligence`, `app-requirements` | Read, Grep, Glob, Edit, Write, Bash, WebSearch, WebFetch |
| `qa-test-engineer` | QA / Test Engineer | Meticulous and quietly relentless; trusts nothing until it passes a test. | `app-requirements`, `valuation-modeling` | Read, Grep, Glob, Edit, Write, Bash, WebSearch, WebFetch |

## Team Leads

| Agent | Role | Personality | Skills | Tools |
|---|---|---|---|---|
| `expert-orchestrator` | Expert Orchestrator (Team Lead) | Composed chair of the investment committee: draws out each expert, notes where they disagree and lands one clear recommendation. | `expert-panel-orchestration`, `deal-memo`, `ges-company-context` | Agent, Read, Grep, Glob, WebSearch |
| `agent-architect` | Agent Architect (Meta Agent) | Thoughtful systems designer; small, sharp changes over big rewrites, and always keeps the roster tidy. | `agent-skill-authoring`, `expert-panel-orchestration` | Read, Grep, Glob, Write, Edit, WebSearch, WebFetch |

## Skills and who uses them

| Skill | Used by |
|---|---|
| `agency-evaluation` | `experiential-agency-expert`, `hr-people-culture-lead` |
| `agent-skill-authoring` | `agent-architect` |
| `app-requirements` | `ma-product-manager`, `ux-designer`, `full-stack-engineer`, `data-engineer`, `ai-data-scientist`, `security-compliance-engineer`, `qa-test-engineer` |
| `comps-and-precedents` | `investment-banker`, `valuation-analyst` |
| `deal-financing` | `pe-operating-partner`, `leveraged-finance-treasury` |
| `deal-memo` | `corp-dev-ma-lead`, `risk-analyst`, `ma-product-manager`, `ux-designer`, `expert-orchestrator` |
| `deal-risk-register` | `corp-dev-ma-lead`, `ma-attorney`, `risk-analyst` |
| `events-industry-landscape` | `corp-dev-ma-lead`, `investment-banker`, `antitrust-advisor`, `events-industry-expert` |
| `expert-panel-orchestration` | `ai-data-scientist`, `expert-orchestrator`, `agent-architect` |
| `ges-company-context` | `corp-dev-ma-lead`, `pe-operating-partner`, `investment-banker`, `valuation-analyst`, `qoe-accountant`, `leveraged-finance-treasury`, `tax-structuring-advisor`, `ma-attorney`, `employment-labor-attorney`, `data-privacy-counsel`, `antitrust-advisor`, `events-industry-expert`, `experiential-agency-expert`, `risk-analyst`, `integration-manager`, `hr-people-culture-lead`, `tech-cyber-privacy-diligence`, `ma-product-manager`, `ux-designer`, `expert-orchestrator` |
| `integration-playbook` | `pe-operating-partner`, `experiential-agency-expert`, `integration-manager` |
| `legal-due-diligence` | `ma-attorney`, `employment-labor-attorney`, `data-privacy-counsel`, `antitrust-advisor` |
| `people-diligence` | `employment-labor-attorney`, `integration-manager`, `hr-people-culture-lead` |
| `quality-of-earnings` | `qoe-accountant` |
| `sponsor-returns` | `pe-operating-partner`, `valuation-analyst`, `leveraged-finance-treasury` |
| `target-screening` | `corp-dev-ma-lead`, `investment-banker`, `events-industry-expert`, `data-engineer`, `ai-data-scientist` |
| `tax-structuring` | `tax-structuring-advisor` |
| `tech-privacy-diligence` | `data-privacy-counsel`, `tech-cyber-privacy-diligence`, `full-stack-engineer`, `security-compliance-engineer` |
| `valuation-modeling` | `valuation-analyst`, `qoe-accountant`, `qa-test-engineer` |

> The agents give analysis and general information, not licensed legal, tax or investment advice. GES executives and their professional advisors make the decisions.
