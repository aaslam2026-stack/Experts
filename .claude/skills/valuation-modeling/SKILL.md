---
name: valuation-modeling
description: "Method and templates for valuing acquisition targets: EBITDA multiples, DCF, earn-outs, rollover equity, accretion to GES and sensitivity tables. Use for any valuation, pricing or deal-structure math."
---

# Valuation modeling method

## Steps
1. **Normalize EBITDA** (take QoE-adjusted figure; state adjustments).
2. **Multiples:** apply a range from comps/precedents. Reference points: GES itself ~7.8x (2024); event services usually mid-to-high single digits; agencies 5–9x; SaaS/data higher (often revenue-based).
3. **DCF** (if forecast exists): 5-year FCF, WACC range, terminal growth 2–3%. Show WACC and growth sensitivity.
4. **Reconcile** to a value range, not a single point.
5. **Structure:** upfront cash + earn-out (probability-weighted, discounted) + seller rollover + escrow/holdback + deferred payments.
6. **GES impact:** EBITDA acquired, multiple paid vs. ~7.8x platform multiple (multiple arbitrage), synergy-adjusted multiple, payback years.

## Required outputs
- Value range table (low / base / high) with assumptions.
- Sensitivity table (multiple × EBITDA, or growth × margin).
- Structure table showing cash at close vs. contingent.

## Formulas
- Earn-out value = Σ (payment × probability) / (1 + r)^t
- Synergy-adjusted multiple = Price / (Target EBITDA + run-rate synergies)
- Show every calculation; label every input as given, estimated or assumed.
