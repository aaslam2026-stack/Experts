# How to Talk to Your Experts

**Prepared by:** Abd · **For:** Abdur Rehman · **Updated:** December 3, 2026

You have 26 AI agents (see [expert-roster.md](expert-roster.md)). You can use them in two places:
- **Claude Code** (terminal or app), opened in this repository.
- **The web app** in `web/` (sidebar of experts + chat). See `web/README.md` to deploy it.

---

## 1. Ask one specific expert

**In Claude Code**, use an @-mention or name the agent:

```text
@agent-valuation-analyst An agency has $4M adjusted EBITDA, 15% growth and a founder who wants an earn-out. Give me a value range and a deal structure.
```

```text
Use the ma-attorney agent to list the top 10 terms we must get into the LOI for TEMBO.
```

```text
@agent-risk-analyst Build a risk register for buying Map Your Show, including three downside scenarios.
```

**In the web app:** click the expert in the left sidebar, type your question, press Send.

---

## 2. Ask the whole team

**In Claude Code**, use the `/ask-the-team` command (it runs the `expert-orchestrator`):

```text
/ask-the-team Should GES acquire Map Your Show this year? Give me a go/no-go.
```

Or start a whole session led by the orchestrator, so every question goes through the team:

```bash
claude --agent expert-orchestrator
```

**In the web app:** click **"Ask the whole team"** at the top of the sidebar. The orchestrator picks the experts, they answer in parallel, and you get one combined memo with each expert's view underneath.

---

## 3. Prompts that bring several experts together (via the orchestrator)

Each of these is designed to pull in 3–6 experts. Paste after `/ask-the-team` (Claude Code) or into "Ask the whole team" (web app).

1. **Go / no-go on a target**
   > Should GES buy Map Your Show? Cover strategic fit, a value range, how we'd fund it, the top legal risks in its Maritz and Shepard partnerships, and an overall risk rating. Give me one recommendation.
   *Likely experts: corp-dev-ma-lead, events-industry-expert, valuation-analyst, leveraged-finance-treasury, ma-attorney, risk-analyst*

2. **Agency acquisition with founder risk**
   > TEMBO's founder wants £10M with 40% as an earn-out over 3 years. Is that a good structure for GES, how do we keep the founder and key staff, and what UK legal and tax issues should we expect?
   *Likely experts: valuation-analyst, experiential-agency-expert, hr-people-culture-lead, employment-labor-attorney, tax-structuring-advisor, ma-attorney*

3. **Financial diligence red flags**
   > A target claims $6M EBITDA but $1.5M of that is add-backs and 35% of revenue comes from one show organizer. What should we believe, what is it really worth, and what should we ask for in diligence?
   *Likely experts: qoe-accountant, valuation-analyst, risk-analyst, events-industry-expert*

4. **First deal in a new region**
   > Should GES enter Asia-Pacific by buying Moreton Hire in Australia? Cover strategy, foreign investment review, integration challenges and how Truelink would view it.
   *Likely experts: corp-dev-ma-lead, events-industry-expert, antitrust-advisor, integration-manager, pe-operating-partner, risk-analyst*

5. **Event-tech data risk**
   > If GES buys eShow, what happens to its customers who also work with Freeman, and what privacy and cyber risks come with its attendee data?
   *Likely experts: events-industry-expert, tech-cyber-privacy-diligence, data-privacy-counsel, risk-analyst*

6. **After the deal**
   > We just signed CSG-style agency deal #3. Build the first 100 days: people retention, synergies with Spiro, and the KPIs Truelink will want to see.
   *Likely experts: integration-manager, hr-people-culture-lead, experiential-agency-expert, pe-operating-partner*

7. **Building the app**
   > Design the MVP of our M&A app: the screens an executive sees, the data we must store for every target, security requirements, and how we test the valuation math.
   *Likely experts: ma-product-manager, ux-designer, data-engineer, security-compliance-engineer, qa-test-engineer*

---

## 4. Grow or improve the team

```text
Use the agent-architect to add an "insurance and R&W underwriting" expert and a skill for it.
```

```text
Use the agent-architect to improve the risk-analyst so it always includes a heat map table.
```

The architect updates `.claude/agents/`, `.claude/skills/`, the roster and `CLAUDE.md`. The web app picks up changes on its next deploy.

---

## Tips
- Give numbers and context (EBITDA, price, structure, deadline): answers get much sharper.
- Ask for a format: "one-page memo", "table", "3 bullets for the CEO".
- Agents label estimates and unverified facts. Check those before anything goes to executives or the board.
- The agents advise; they are not licensed legal, tax or investment advice.
