# GES M&A Expert Team: Web App

A small React app for chatting with the GES M&A expert agents in this repository.

- **Sidebar:** every agent with its name, personality and model, grouped by area.
- **Chat window:** talk to one expert at a time; each keeps its own conversation.
- **Ask the whole team:** your question goes to the `expert-orchestrator`, which picks 2–6 experts, runs them in parallel and returns one combined memo. Each expert's answer is shown underneath.

The app reads the agents (`.claude/agents/*.md`) and their knowledge folders (`.claude/skills/*/`, plus `docs/GES-Company-Research.md`) **at build time**. Change an agent or skill, push, and the next Netlify deploy picks it up.

## How it works (and why your key is safe)

```
Browser (React, web/src)  ──POST /api/chat──▶  Netlify Function (web/netlify/functions/chat.mts)  ──▶  Claude API
        no API key                                 reads ANTHROPIC_API_KEY from Netlify env
```

- The Claude API is called **only** inside the Netlify Function. The key lives in Netlify's environment variables and is never sent to the browser or committed to Git.
- The browser bundle contains only public agent info (names, personalities, models). The full system prompts stay on the server.
- Model: each agent's `model:` frontmatter maps to an API model (`opus` → `claude-opus-5-5`, `sonnet` → `claude-sonnet-5-5`, `haiku` → `claude-haiku-5-5`, or a full model ID). All agents currently use `opus`.
- Refusal fallbacks are switched on (`fallbacks: "default"`): if the model declines a request, the API retries it on a fallback model inside the same call.

---

## Deploy to Netlify (step by step)

### Before you start
1. An **Anthropic API key**: create one at <https://platform.claude.com/settings/keys> (Claude Console). Keep it private.
2. A free **Netlify** account: <https://app.netlify.com/signup> (sign up with GitHub; that's easiest).

### Option A: one-click button

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/aaslam2026-stack/Experts)

1. Click the button and log in to Netlify with GitHub.
2. Let Netlify access the `aaslam2026-stack/Experts` repository (it's private, so you approve access once).
3. When asked for **ANTHROPIC_API_KEY**, paste your key.
4. Click **Save & Deploy**. After about 1–2 minutes you get a URL like `https://your-site.netlify.app`.

### Option B: import the repo by hand

1. In Netlify: **Add new project → Import an existing project → GitHub**.
2. Pick **aaslam2026-stack/Experts**, branch **main**.
3. Leave all build settings as they are. `netlify.toml` already sets base `web`, command `npm run build`, publish `dist` and the functions folder.
4. Before deploying (or right after), add the key:
   **Project configuration → Environment variables → Add a variable**
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key
   - Scopes: make sure **Functions** is included. Mark it as **secret** if offered.
5. Click **Deploy** (or **Deploys → Trigger deploy → Deploy site** if you added the key after the first deploy).

### Option C: Netlify CLI (from your own computer)

```bash
npm install -g netlify-cli
```

```bash
netlify login
```

```bash
netlify init
```

```bash
netlify env:set ANTHROPIC_API_KEY "paste-your-key-here" --secret
```

```bash
netlify deploy --build --prod
```

Run these from the repository root (where `netlify.toml` is).

### Check it works
1. Open your Netlify URL.
2. Click any expert, for example **Enterprise & Deal Risk Analyst**, and ask a question.
3. Click **Ask the whole team** and try one of the example questions.

If you see "ANTHROPIC_API_KEY is not set", add the variable (step 4 above) and redeploy. Netlify only applies new environment variables to new deploys.

---

## Optional settings (Netlify environment variables)

| Variable | Default | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | (required) | Your Anthropic API key |
| `CLAUDE_MODEL` | unset | Force one model for every agent (e.g. `claude-sonnet-5-5` to lower cost) |
| `CLAUDE_EFFORT` | `medium` | Thinking effort: `low`, `medium`, `high`, `xhigh`, `max`. Lower is faster and cheaper |
| `CLAUDE_MAX_TOKENS` | `8000` | Maximum length of each answer |

**Cost note:** "Ask the whole team" makes 1 planning call, 2–6 expert calls and 1 combining call, so a team question costs several times a single-expert question. Prompt caching is on, which cuts the cost of the large system prompts on repeat questions.

**Timeouts:** answers stream as they are written. If long answers stop part-way on your Netlify plan, set `CLAUDE_EFFORT=low` or a lower `CLAUDE_MAX_TOKENS`.

---

## Run locally

```bash
cd web
```

```bash
npm install
```

```bash
npm run build
```

To run the full app with the function locally, use the Netlify CLI from the repo root, with your key in a local `.env` file (git-ignored):

```bash
netlify dev
```

`npm run dev` alone runs only the front end (the chat calls will fail without the function).

## Project layout

| Path | Purpose |
|---|---|
| `scripts/build-agents.mjs` | Build step: parses agents, skills and docs into JSON |
| `src/App.tsx` | Sidebar, chat window, team mode |
| `src/api.ts` | Browser calls to `/api/chat` (streaming) |
| `netlify/functions/chat.mts` | The Claude API call (expert, plan and combine modes) |
| `../netlify.toml` | Netlify build config at the repo root |

Generated files (`src/generated/`, `netlify/functions/_generated/`) are rebuilt on every build and are not committed.
