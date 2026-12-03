---
name: app-requirements
description: "Product context and requirements templates for the GES M&A application: users, MVP scope, screens, data model, user stories and acceptance criteria. Use when designing, building or testing the app."
---

# GES M&A app requirements

## Users
GES CEO/CFO; corporate development; Truelink sponsor/board; deal team; integration leads.

## MVP modules
1. Target database (ownership, size ranges with confidence, fit score, sources).
2. Deal pipeline Kanban: Identified → Contacted → NDA → IOI → LOI → Diligence → Signed → Closed → Integrating.
3. Valuation calculator (multiples, earn-out, structure).
4. Diligence checklists (financial, legal, people, tech, tax).
5. Risk register and heat map.
Phase 2: integration and synergy tracker; sponsor dashboard; AI document review; competitor deal feed.

## Core data model
Target, Deal, Valuation, DiligenceItem, Risk, Synergy, Person, Source (url, date, verification status), User, Permission.

## Templates
- User story: As a [user], I want [capability] so that [outcome].
- Acceptance criteria: Given / When / Then.

## Non-negotiables
Deal-level permissions; audit log; no API keys in the browser; every fact linked to a source.
