# TriageLens skill

Use the TriageLens MCP tools when a user asks how urgent Jira work is,
what is about to slip, or how to prioritize a new request.

- "How urgent is PROJ-123 / should we escalate it?" → `triage-issue`
  with the issue key. Quote the band, score, top reasons and next action.
- "What deadlines are at risk this week?" → `scan-deadlines`
  with `days: 7` (add `projectKey` if the user named a project).
  Present CRITICAL/HIGH items first.
- "A customer says checkout is down, how bad is that?" → `classify-request`
  with the request text before creating any issue.

Scores are deterministic (priority, due date, assignee, status, age,
keyword signals); always show the reasons so the user can audit the call.
