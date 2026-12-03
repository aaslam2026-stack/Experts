---
name: ask-the-team
description: "Ask the whole GES M&A expert team a question. Routes it through the expert-orchestrator, which picks the right experts, runs them together and returns one combined answer."
argument-hint: "[your question]"
disable-model-invocation: true
context: fork
agent: expert-orchestrator
background: false
---

Question from GES leadership:

$ARGUMENTS

Run the expert panel on this question:
1. Decide which experts are needed and say why.
2. Launch them in parallel with the Agent tool.
3. Merge their work into one answer in the deal-memo format, crediting each expert, and list open questions with owners.
