# TriageLens — Codegeist 2026

**Category:** Apps for Software Teams · **Bonus:** Best app with Atlassian MCP

TriageLens scores Jira urgency deterministically (0–100, with reasons and a
next action) from priority, due date, assignee, status, age and text signals
(outage / blocked / customer impact / regression / deadline). No LLM and no
paid APIs are called, so it costs nothing to run and gives the same answer
every time — triage you can audit.

## Three surfaces, one engine

1. **MCP server (`rovo:mcp`)** — the manifest exposes three action tools via
   the Atlassian MCP server, so any MCP-capable agent can call them:
   - `triage-issue` — score one issue by key (`PROJ-123`)
   - `scan-deadlines` — rank unresolved issues due within N days (optional project filter)
   - `classify-request` — classify free-text request urgency before filing
2. **Jira issue panel** — shows the same score/reasons on every issue.
   Works whether or not Rovo is enabled on the site.
3. **Webtrigger** — `GET ?issueKey=PROJ-123` or `GET ?days=7&projectKey=PROJ`
   returns the triage JSON. Also Rovo-independent.

## Judge testing instructions

1. Install the app from the installation link into a Jira Cloud site
   (scope: `read:jira-work` only).
2. Open any issue → right-hand panel **"TriageLens urgency"** shows band,
   score, reasons and next action. Create an overdue, unassigned,
   Highest-priority issue titled e.g. "Production outage" to see CRITICAL.
3. MCP: with Rovo / Atlassian MCP enabled on the site, connect an MCP client
   to the Atlassian MCP server and call the **TriageLens** tools
   (`triage-issue`, `scan-deadlines`, `classify-request`).
4. No Rovo? Use the webtrigger URL from the app's installation page
   (`forge webtrigger` lists it) with the query parameters above.

## Develop / deploy

```bash
npm install
npm test                  # 6 unit tests for the scoring engine
forge login               # Atlassian account + API token
forge register            # writes the real app id into manifest.yml
forge deploy
forge install             # pick the Jira Cloud site
forge webtrigger          # print the webtrigger URL
# then: Developer console → app → Distribution → Start sharing
#       → copy the installation link for the Devpost submission
```

Manifest was validated offline with the official `@forge/manifest`
validator (`success=true`, 0 errors) before first deploy.

## CI deploy (Bitbucket Pipelines)

`bitbucket-pipelines.yml` deploys without a local terminal. The API token
is pasted directly into Bitbucket as a **Secured** repository variable by
the operator — it never goes through chat, files, or build logs.

1. Import this repo into Bitbucket Cloud, enable Pipelines
   (Repository settings > Pipelines > Settings).
2. Repository settings > Pipelines > Repository variables, add:
   - `FORGE_EMAIL` — Atlassian account email (app owner)
   - `FORGE_API_TOKEN` — Atlassian API scoped token, **Secured** ticked
   - `FORGE_SPACE_ID` — Developer Space id (`forge developer-spaces list`),
     needed on the first run only
3. Run the custom pipeline **forge-deploy** manually (pushes only run tests).
   It runs `npm ci`, tests, then — only while `manifest.yml` still has the
   all-zero placeholder app id — `forge register TriageLens -s
   $FORGE_SPACE_ID -y --non-interactive`, then `forge deploy -e production`
   and `forge install --site triagelens.atlassian.net --product jira
   -e production --confirm-scopes --non-interactive` (falls back to
   `--upgrade` if already installed).
4. **After the first successful run, commit the real app id back**: the
   pipeline log prints the `id: ari:cloud:ecosystem::app/...` line that
   `forge register` wrote into `manifest.yml` (the app id is not a
   credential). Replace the all-zero placeholder in the repo with it and
   push — later runs then skip `register` automatically. Never re-run
   `forge register` once a real id exists: it mints a new app id and
   disconnects environments/storage.
5. Then in the Developer console: TriageLens > Distribution > **Sharing**
   (Jira only) > copy the installation link for the Devpost submission.

## Layout

- `manifest.yml` — `rovo:mcp` + 3 `action` tools + `jira:issuePanel` + `webtrigger`
- `src/triage.js` — pure scoring engine (no network, fully unit-tested)
- `src/index.js` — Forge handlers: MCP actions, panel resolver, webtrigger
- `src/panel.jsx` — UI Kit issue panel
- `test/triage.test.js` — engine tests
- `skill.md` — optional agent skill describing when to call the tools
