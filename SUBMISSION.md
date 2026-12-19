# Codegeist 2026 — Devpost 提交包（可直接粘贴定稿）

- 截止：2026-12-22 15:00 EST（12:00 PT）
- Category（大类）：**Apps for Software Teams**
- Bonus 申报：**Best app with Atlassian MCP**（$1,500×6）
- Installation link：https://developer.atlassian.com/console/install/19c5efd3-5f1a-4bca-8538-026ecdc0c3cc?signature=AYABeO02FtBZBng1fsWTzbMxIYcAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB8soZmrav9A0%2FWgo56JHevgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIgScBk3crtPVLh9SQIBEIA7dJTHWVq78b5aKSTlypJG6a%2BNzhkR6T%2BBeGh8zgrxRSvjWWUmmfrUrOVNFsyxSgdLdmANBv5F9psOtfAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH9%2FMUqlW1Ili8G9aMj%2F4WLAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM5rlz8x34Tp6CXPO%2BAgEQgDtX8UR78rdEXAitJ0zXVoJ0%2BOeFiFxFBWJzSiFpkGJis7x3jXgCQWyVINGdDwOtjsyHwgao2lzK1YwxGQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAedOyrpwa8q0R7bpdxFmZdoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwMUNN28aV5C9XAIPoCARCAOyFCauSWOSFh11HIfhFs0JK0bJ1M0yOETN30F9rQL3%2FCwz2KwgRi5yrU%2BnqVJZzFxyXSZ7SWnjNQTn5vAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL5uG9FMzkA1EiBRSDOtn7P%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKk3tX4UKI9AUxoSSOXg4iVxUoxZ6r6fzB0kv0IbDuMQ%2B9%2BBTuJ8PVNhD%2FsREtXabCrGhNI2sQkiC9qHzmfiT1nWJw%3D&product=jira
- Repo：https://github.com/songhengchang88-commits/undervisited-radar
- Demo video：https://youtu.be/aROm9DJG8-c
- Webtrigger URL：无评委通用链接（per-installation 生成），测试说明已改面板兜底，不留占位

---

## Devpost 英文文案（逐字对齐建成物）

### Project name
TriageLens

### Tagline (≤140 chars)
Deterministic Jira urgency triage for agents and humans: three MCP tools, an issue panel, zero paid APIs.

### Inspiration
Every software team has the same standup argument: which issues are actually urgent? Priority fields go stale, due dates slip quietly, and the loudest ticket wins instead of the riskiest one. AI agents could help triage — but only if they can call the same logic a human sees on the issue, with reasons they can quote instead of a black-box guess. TriageLens gives both sides one auditable urgency score: agents call it through the Atlassian MCP server, humans see it in a Jira issue panel, and both get the identical answer with the identical reasoning.

### What it does
TriageLens scores Jira issue urgency deterministically from 0–100, with a band (CRITICAL / HIGH / MEDIUM / LOW), human-readable reasons for every point, and a concrete next action. The score combines priority, due date (overdue and due-soon weigh most), assignee, status, issue age, and text signals in the summary/description/labels: outage, blocked, customer impact, regression, and deadline. No LLM and no paid APIs are called, so it costs nothing to run and returns the same answer every time — triage you can audit.

One engine, three surfaces:
- **MCP server (`rovo:mcp`)** — three action tools exposed via the Atlassian MCP server, so any MCP-capable agent can call them:
  - `triage-issue` — score one issue by key (e.g. `PROJ-123`); returns score, band, reasons, next action, and a formatted report.
  - `scan-deadlines` — rank unresolved issues due within N days (1–30, default 7, optional project filter), sorted by urgency score.
  - `classify-request` — classify the urgency of a free-text work request from the same deterministic signals, before anything is filed; returns band, signal points, matched signals, and a recommendation.
- **Jira issue panel** — a "TriageLens urgency" panel on every issue showing band, score, reasons, and next action. Works whether or not Rovo is enabled on the site.
- **Webtrigger** — `GET ?issueKey=PROJ-123` or `GET ?days=7&projectKey=PROJ` returns the triage JSON. Also Rovo-independent, so judges can test with curl.

An open-source `skill.md` ships with the app, telling agents when to call each tool ("How urgent is PROJ-123?" → `triage-issue`; "What deadlines are at risk this week?" → `scan-deadlines`; "A customer says checkout is down" → `classify-request`) and to always quote the reasons.

### How we built it
- Atlassian Forge app for Jira Cloud. The manifest declares a `rovo:mcp` module (key `triagelens-mcp`, name "TriageLens") referencing three `action` tools — `triage-issue`, `scan-deadlines`, `classify-request` — plus a `jira:issuePanel` (UI Kit, native render) and a `webtrigger`. Runtime: nodejs22.x. Only permission scope: `read:jira-work`.
- `src/triage.js` is a pure, deterministic scoring engine with no network calls: priority points, due-date windows, unassigned/blocked/age adjustments, and five keyword-signal groups (outage / blocked / customer-impact / regression / deadline), capped at 100 and banded CRITICAL ≥70, HIGH ≥45, MEDIUM ≥25, otherwise LOW.
- `src/index.js` holds the Forge handlers: the three MCP actions (Jira REST via `@forge/api` as the app, ADF description flattened to text), the panel resolver, and the webtrigger — all calling the same engine, so every surface agrees.
- `src/panel.jsx` is the UI Kit issue panel. `skill.md` documents tool selection for agents.
- The engine is covered by 6 unit tests (`npm test`, node:test) — overdue unassigned Highest-priority outage scores CRITICAL, low-priority far-future assigned work scores LOW, deadline ranking sorts by score, plain text classifies as zero signals.
- Installation link: https://developer.atlassian.com/console/install/19c5efd3-5f1a-4bca-8538-026ecdc0c3cc?signature=AYABeO02FtBZBng1fsWTzbMxIYcAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB8soZmrav9A0%2FWgo56JHevgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIgScBk3crtPVLh9SQIBEIA7dJTHWVq78b5aKSTlypJG6a%2BNzhkR6T%2BBeGh8zgrxRSvjWWUmmfrUrOVNFsyxSgdLdmANBv5F9psOtfAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH9%2FMUqlW1Ili8G9aMj%2F4WLAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM5rlz8x34Tp6CXPO%2BAgEQgDtX8UR78rdEXAitJ0zXVoJ0%2BOeFiFxFBWJzSiFpkGJis7x3jXgCQWyVINGdDwOtjsyHwgao2lzK1YwxGQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAedOyrpwa8q0R7bpdxFmZdoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwMUNN28aV5C9XAIPoCARCAOyFCauSWOSFh11HIfhFs0JK0bJ1M0yOETN30F9rQL3%2FCwz2KwgRi5yrU%2BnqVJZzFxyXSZ7SWnjNQTn5vAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL5uG9FMzkA1EiBRSDOtn7P%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKk3tX4UKI9AUxoSSOXg4iVxUoxZ6r6fzB0kv0IbDuMQ%2B9%2BBTuJ8PVNhD%2FsREtXabCrGhNI2sQkiC9qHzmfiT1nWJw%3D&product=jira
- Repo: https://github.com/songhengchang88-commits/undervisited-radar · Demo video: https://youtu.be/aROm9DJG8-c

### Challenges we ran into
- Making the score explainable, not just numeric: every point must carry a reason string a human can dispute ("overdue by 2d (+40)", "unassigned (+15)", "signal outage [down] (+30)"), so the engine returns reasons alongside the score on every surface.
- Judge environments may not have Rovo enabled, which would make `rovo:mcp` tools unreachable there. So the app body does not depend on Rovo: the issue panel and the webtrigger run the identical engine, and the testing instructions cover both paths.
- Keeping it free and honest: no LLM calls and no paid APIs means the urgency logic had to be deterministic rules we could unit-test — including edge cases like issues with no due date, unset priority, and ADF-formatted descriptions.

### Accomplishments that we're proud of
- One deterministic engine behind three surfaces — MCP tools for agents, an issue panel for humans, a webtrigger for curl — with identical scores and reasons everywhere.
- Read-only by design: a single `read:jira-work` scope, no write-back, nothing to break in a judge's site.
- Every score is auditable point-by-point, and the 6 unit tests pin the banding behavior (CRITICAL outage vs. LOW typo fix) so it can't silently drift.

### What we learned
- MCP tools are only as trustworthy as their contracts: typed inputs, structured outputs, and quoted reasons matter more than clever prompting — especially when an agent repeats the answer to a human.
- Designing for the judge's environment (Rovo possibly off) made the app better for everyone: the panel and webtrigger turned out to be first-class surfaces, not fallbacks.

### What's next for TriageLens
- Optional write-back with human confirmation (assign an owner, set a due date) for CRITICAL issues.
- Confluence page signals (runbooks, incident postmortems) as additional scoring inputs.
- Team-configurable weights per project, still deterministic and still explained point-by-point.

### Built with
atlassian-forge, jira-cloud, rovo-mcp, model-context-protocol, javascript, node.js, react, forge-ui-kit

### Category & Bonus declaration
- **Category: Apps for Software Teams** — TriageLens integrates with Jira Cloud (issue panel + Jira REST reads under `read:jira-work`) to help software teams decide what to work on first.
- **Bonus: Best app with Atlassian MCP** — the Forge manifest declares a `rovo:mcp` module named "TriageLens" that exposes three action tools (`triage-issue`, `scan-deadlines`, `classify-request`) through the Atlassian MCP server, so MCP-capable agents can triage real Jira work with structured, reasoned output. An open-source `skill.md` accompanies the app, describing when an agent should call each tool. No paid LLM APIs are used anywhere in the app.

### AI tools used (form question: "Which AI tools have you leveraged while working on this project?")
AI-assisted development was used throughout, as permitted by the hackathon: Muse (Muse Spark) for research, implementation, tests, and submission copy, and Google Gemini (gemini-3.5-flash-lite) for an independent review of topic selection and scoring strategy. The submitted app itself calls no LLM at runtime — scoring is deterministic rules.

### Testing instructions for judges
1. Install the app from the installation link: https://developer.atlassian.com/console/install/19c5efd3-5f1a-4bca-8538-026ecdc0c3cc?signature=AYABeO02FtBZBng1fsWTzbMxIYcAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB8soZmrav9A0%2FWgo56JHevgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIgScBk3crtPVLh9SQIBEIA7dJTHWVq78b5aKSTlypJG6a%2BNzhkR6T%2BBeGh8zgrxRSvjWWUmmfrUrOVNFsyxSgdLdmANBv5F9psOtfAAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH9%2FMUqlW1Ili8G9aMj%2F4WLAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM5rlz8x34Tp6CXPO%2BAgEQgDtX8UR78rdEXAitJ0zXVoJ0%2BOeFiFxFBWJzSiFpkGJis7x3jXgCQWyVINGdDwOtjsyHwgao2lzK1YwxGQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAedOyrpwa8q0R7bpdxFmZdoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwMUNN28aV5C9XAIPoCARCAOyFCauSWOSFh11HIfhFs0JK0bJ1M0yOETN30F9rQL3%2FCwz2KwgRi5yrU%2BnqVJZzFxyXSZ7SWnjNQTn5vAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL5uG9FMzkA1EiBRSDOtn7P%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKk3tX4UKI9AUxoSSOXg4iVxUoxZ6r6fzB0kv0IbDuMQ%2B9%2BBTuJ8PVNhD%2FsREtXabCrGhNI2sQkiC9qHzmfiT1nWJw%3D&product=jira — into a Jira Cloud site. The app requests only the `read:jira-work` scope and never writes to your site.
2. **Issue panel (no Rovo needed):** open any issue and look at the right-hand **"TriageLens urgency"** panel — it shows the band, score out of 100, the reason for every point, and a next action. To see CRITICAL, create an overdue, unassigned, Highest-priority issue titled e.g. "Production outage" and open it.
3. **MCP tools (Rovo / Atlassian MCP enabled):** with Rovo and the Atlassian MCP server enabled on the site, connect an MCP client and call the **TriageLens** tools:
   - `triage-issue` with `{ "issueKey": "PROJ-123" }` (use a real key from your site)
   - `scan-deadlines` with `{ "days": 7 }` (add `"projectKey": "PROJ"` to limit to one project)
   - `classify-request` with `{ "text": "Production checkout is down, customers cannot pay" }`
   Each returns structured output with band, score/signal points, reasons or matched signals, and a recommended next action. The bundled `skill.md` shows example prompts for each tool.
4. **No Rovo?** The issue panel in step 2 is the full fallback — same engine, same scores. The app also ships a webtrigger (`GET ?issueKey=PROJ-123` / `GET ?days=7&projectKey=PROJ` returns triage JSON); its URL is generated per installation, so judges without Rovo should use the panel, which needs no extra setup.
5. **Verify determinism:** call `triage-issue` twice on the same issue — identical score and reasons both times. The scoring rules and their 6 unit tests are in the repo (https://github.com/songhengchang88-commits/undervisited-radar, `src/triage.js`, `test/triage.test.js`; run `npm test`).

---

## 规则清单逐项核对（codegeist-rules-A.md）

- [x] Devpost账号+Join注册：已报名成功（Thanks for registering!，achang1688888）
- [x] Atlassian账号+免费开发site：triagelens.atlassian.net，Developer Space triagelens，未绑卡
- [x] Forge app：manifest含 rovo:mcp + jira:issuePanel + webtrigger，scope仅 read:jira-work
- [x] 集成≥1产品（Jira Cloud）、非浅包装：确定性引擎+6单测+三表面同引擎
- [x] rovo:mcp三工具：triage-issue / scan-deadlines / classify-request + 开源 skill.md（repo内）
- [x] 部署+Start sharing installation link：已生成（见文首），Jira only
- [x] 测试说明英文详细：面板（免Rovo）/MCP（需Rovo启用）/webtrigger说明/determinism复核
- [x] Demo视频<5min YouTube公开：https://youtu.be/aROm9DJG8-c（脚本见 codegeist-copy-final.md，目标4:30）
- [x] 英文文本描述：Inspiration/What it does/Challenges/Accomplishments/Learned/What's next
- [x] 技术要求说明：How we built it（Forge/rovo:mcp/UI Kit/nodejs22.x）
- [x] 大类Software Teams + MCP Bonus勾选 + Bonus write-up：Category & Bonus declaration段
- [x] AI工具题如实填：Muse (Muse Spark) + Gemini (gemini-3.5-flash-lite)，app运行时不用LLM
- [ ] 截前交完Devpost表单并回读提交状态：父级浏览器班执行
- [x] 可选skill.md：repo内已含

## 粘贴顺序（Devpost表单）
1. Project name / Tagline → 对应段
2. 正文各段按标题粘贴；Built with 逐个填tag
3. Category选 Apps for Software Teams；Bonus勾 Best app with Atlassian MCP，write-up粘Category & Bonus段
4. AI tools题粘 AI tools used 段
5. Testing instructions 粘对应段（installation link已内嵌）
6. Repo链接填 https://github.com/songhengchang88-commits/undervisited-radar；Video填 https://youtu.be/aROm9DJG8-c
7. 提交后回读状态截图/文案留证
