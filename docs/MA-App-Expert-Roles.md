# Expert Roles for the GES M&A Application

**Prepared by:** Abd, Junior Financial Business & Risk Analyst
**For:** Abdur Rehman, Senior Financial Business & Risk Analyst
**Date:** December 3, 2026
**Context:** See `docs/GES-Company-Research.md`. GES is a PE-backed (Truelink Capital) serial acquirer of small, founder-led agencies and event-services firms.

Legend: **Core** = involved from day one · **Advisory** = part-time, reviews, or called in when needed
**Agent** = built as a Claude Code subagent in `.claude/agents/`

---

## 1. M&A & Deal Expertise
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| Corporate Development / M&A Lead | Designs the deal workflow (sourcing → LOI → diligence → close → integration); voice of the executive user | Core | `corp-dev-ma-lead` |
| PE Operating Partner | GES is owned by Truelink; the app must reflect buy-and-build logic, returns, sponsor reporting | Advisory | `pe-operating-partner` |
| Investment Banker / M&A Advisor | Deal sourcing, comps, seller pricing expectations, auction dynamics | Advisory | `investment-banker` |

## 2. Finance & Valuation
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| Valuation / Financial Modeling Analyst | Valuation engine: multiples, DCF, earn-outs, rollover, accretion | Core | `valuation-analyst` |
| Quality of Earnings (QoE) Accountant | Financial diligence: EBITDA adjustments, working capital, revenue quality | Core | `qoe-accountant` |
| Leveraged Finance / Treasury Specialist | Funding add-ons under LBO debt; covenant and liquidity checks | Advisory | `leveraged-finance-treasury` |
| Tax Structuring Advisor | Asset vs. stock, cross-border (US/UK), earn-out and rollover tax | Advisory | `tax-structuring-advisor` |

## 3. Legal & Compliance
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| M&A Attorney | Diligence checklists, LOI/SPA terms, earn-out & retention clauses | Core | `ma-attorney` |
| Employment / Labor Attorney (+ HR diligence) | Union convention labor, founder retention, culture fit | Advisory | `employment-labor-attorney` |
| Data Privacy / GDPR Counsel | Attendee data, UK deals | Advisory | covered by `tech-cyber-privacy-diligence` |
| Antitrust Advisor | Only for larger / competitor deals | As needed | covered by `ma-attorney` |

## 4. Industry Domain Expertise
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| Events / Exhibitions Industry Executive | Strategic fit, competitors, organizer dynamics | Core | `events-industry-expert` |
| Experiential Agency Leader | Both GES add-ons were agencies: client, talent, margin evaluation | Advisory | `experiential-agency-expert` |

## 5. Risk & Integration
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| Enterprise / Deal Risk Analyst | Risk register, heat maps, downside scenarios | Core | `risk-analyst` |
| Post-Merger Integration Manager | 100-day plans, synergy and retention tracking | Core | `integration-manager` |
| HR / People & Culture Diligence | Culture fit, compensation, retention | Advisory | covered by `employment-labor-attorney` |
| IT / Cybersecurity Diligence | Target tech and cyber risk | Advisory | `tech-cyber-privacy-diligence` |

## 6. Product & Technology (Build Team)
| Role | Why GES needs it | Type | Agent |
|---|---|---|---|
| Product Manager | Turns expert input into requirements and roadmap | Core | `ma-product-manager` |
| UX Designer (executive dashboards) | 30-second decision views | Core | (human) |
| Full-Stack Engineers | Build the app | Core | (human / main Claude session) |
| Data Engineer | PitchBook / Crunchbase / CapIQ / GES financial data feeds | Core | (human) |
| Data Scientist / AI Engineer | Target matching, comps, AI diligence summaries | Phase 2 | (human) |
| Security & Compliance Engineer | RBAC, audit logs, SOC 2 | Core | (human; requirements from `tech-cyber-privacy-diligence`) |
| QA / Test Engineer | Verify financial model accuracy | Core | (human) |

---

## Recommended Starting Team
1. Corp Dev / M&A Lead
2. Valuation Analyst
3. Events Industry Expert
4. M&A Attorney
5. Risk Analyst
6. Product Manager
7. Two engineers

Others join as advisors. That covers the four questions executives ask about every deal: **Is it worth it? Is it legal? Does it fit? What could go wrong?**

---

## The Expert Agents (see expert-roster.md for the full, current list of 26)

All agents live in `.claude/agents/` (Claude Code project subagents). Each one reads `docs/GES-Company-Research.md` for context and answers in a standard format: **Bottom line → Analysis → Risks → Open questions → What the M&A app should capture**.

| # | Agent | Focus | Extra tools |
|---|---|---|---|
| 1 | `corp-dev-ma-lead` | Deal strategy, process, go/no-go, coordinates other experts | — |
| 2 | `pe-operating-partner` | Sponsor view, value creation, IRR/MOIC, board reporting | — |
| 3 | `investment-banker` | Sourcing, comps, precedents, negotiation | — |
| 4 | `valuation-analyst` | Valuation models, earn-outs, sensitivities | Bash, Write |
| 5 | `qoe-accountant` | Quality of earnings, working capital, financial diligence | — |
| 6 | `leveraged-finance-treasury` | Funding, covenants, leverage, liquidity | — |
| 7 | `tax-structuring-advisor` | Deal structure, cross-border tax | — |
| 8 | `ma-attorney` | LOI/SPA terms, legal diligence, antitrust flag | — |
| 9 | `employment-labor-attorney` | Union labor, retention, HR/culture diligence | — |
| 10 | `events-industry-expert` | Strategic fit, competitors, market trends | — |
| 11 | `experiential-agency-expert` | Agency target evaluation and integration | — |
| 12 | `risk-analyst` | Risk register, heat map, downside scenarios | — |
| 13 | `integration-manager` | Day 1, 100-day plan, synergy tracking | — |
| 14 | `tech-cyber-privacy-diligence` | Tech, cyber, GDPR/CCPA; app security requirements | — |
| 15 | `ma-product-manager` | Requirements, MVP scope, roadmap | Write, Edit |

Base tools for all agents: Read, Grep, Glob, WebSearch, WebFetch. All use `model: inherit` (same model as the main session).

### How to use them
In Claude Code, from this repository:
- **Automatic:** describe the task and Claude delegates based on each agent's `description`. The `corp-dev-ma-lead` and `risk-analyst` agents are marked to be used proactively.
- **Explicit:** "Use the valuation-analyst agent to value a $5M-EBITDA agency at 6–9x with a 30% earn-out."
- **Panel review:** "Have the corp-dev-ma-lead, valuation-analyst, ma-attorney and risk-analyst each review this target, then summarize a go/no-go."
- **Manage:** run `/agents` in Claude Code to view or edit agents.

> These agents provide analysis and general information, not licensed legal, tax or investment advice. Final decisions sit with GES executives and their professional advisors.
