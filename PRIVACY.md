# TriageLens Privacy Policy

Last updated: 2026-12-18

TriageLens is an Atlassian Forge app for Jira that computes a deterministic urgency score for issues and exposes triage tools via the Atlassian MCP server (`rovo:mcp`).

## Data access

- TriageLens requests only one permission scope: `read:jira-work` (read-only access to Jira work items).
- The app reads issue fields needed to compute urgency (such as summary, status, priority, due date, and labels) at the moment a user or MCP client invokes a tool or opens the issue panel.
- The app does not modify, create, or delete any Jira data.

## Data storage

- TriageLens does not store personal data.
- Issue content is processed in memory to produce a score and is not persisted by the app, not written to Forge storage, and not retained after the request completes.

## Data processing

- All processing is deterministic, rule-based logic running inside Atlassian Forge.
- The app does not call any large language model (LLM), external AI service, or third-party API at runtime.
- No data leaves the Atlassian platform through this app.

## Data sharing

- TriageLens does not sell, share, or disclose any data to third parties.
- No analytics, advertising, or tracking components are included.

## Contact

Questions about this policy: achang1688888@gmail.com
