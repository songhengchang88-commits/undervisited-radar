import api, { route } from '@forge/api';
import ResolverModule from '@forge/resolver';
const Resolver = ResolverModule.default ?? ResolverModule;
import { scoreIssue, rankIssues, formatReport, classifyText } from './triage.js';

const FIELDS = ['summary', 'description', 'priority', 'status', 'assignee', 'duedate', 'created', 'labels'];

function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  let out = node.text || '';
  for (const child of node.content || []) out += ` ${adfToText(child)}`;
  return out.trim();
}

function normalize(issue) {
  const f = issue.fields || {};
  return {
    key: issue.key,
    summary: f.summary || '',
    description: adfToText(f.description),
    priority: f.priority?.name,
    status: f.status?.name,
    assignee: f.assignee?.displayName || null,
    duedate: f.duedate || null,
    created: f.created || null,
    labels: f.labels || [],
  };
}

async function fetchIssue(issueKey) {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${FIELDS.join(',')}`
  );
  if (!res.ok) throw new Error(`Jira issue ${issueKey} lookup failed: HTTP ${res.status}`);
  return normalize(await res.json());
}

// --- rovo:mcp tools (action modules referenced from manifest rovo:mcp.tools) ---

export async function triageIssue(payload) {
  const issueKey = String(payload?.issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(issueKey)) {
    return { error: `issueKey must look like PROJ-123, got "${payload?.issueKey}"` };
  }
  const scored = scoreIssue(await fetchIssue(issueKey));
  return { ...scored, report: formatReport([scored]) };
}

export async function scanDeadlines(payload) {
  const days = Math.min(30, Math.max(1, Number(payload?.days) || 7));
  const project = String(payload?.projectKey || '').trim().toUpperCase();
  const jql = [
    'resolution = Unresolved',
    `duedate <= ${days}d`,
    ...(project ? [`project = "${project}"`] : []),
    'ORDER BY duedate ASC',
  ].join(' AND ').replace(' AND ORDER BY', ' ORDER BY');

  const res = await api.asApp().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jql, fields: FIELDS, maxResults: 50 }),
  });
  if (!res.ok) throw new Error(`Jira search failed: HTTP ${res.status}`);
  const data = await res.json();
  const ranked = rankIssues((data.issues || []).map(normalize));
  return { jql, count: ranked.length, issues: ranked, report: formatReport(ranked) };
}

export async function classifyRequest(payload) {
  const text = String(payload?.text || '');
  if (!text.trim()) return { error: 'text is required' };
  const { points, hits } = classifyText(text);
  const band = points >= 40 ? 'CRITICAL' : points >= 25 ? 'HIGH' : points >= 12 ? 'MEDIUM' : 'LOW';
  return {
    band,
    signalPoints: points,
    signals: hits,
    recommendation:
      band === 'LOW'
        ? 'Routine request: file as a normal issue with a due date.'
        : `Treat as ${band}: create the issue, set priority accordingly, assign an owner today.`,
  };
}

// --- Non-Rovo surface 1: Jira issue panel (UI Kit + resolver) ---

const resolver = new Resolver();
resolver.define('getTriage', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) return { error: 'No issue in context' };
  return scoreIssue(await fetchIssue(issueKey));
});
export const panelHandler = resolver.getDefinitions();

// --- Non-Rovo surface 2: webtrigger (judges can curl it without Rovo) ---
// GET ?issueKey=PROJ-123  -> single-issue triage JSON
// GET ?days=7[&projectKey=PROJ] -> deadline scan JSON

export async function webtrigger(request) {
  const params = request?.queryParameters || {};
  const first = (v) => (Array.isArray(v) ? v[0] : v);
  try {
    const body = first(params.issueKey)
      ? await triageIssue({ issueKey: first(params.issueKey) })
      : await scanDeadlines({ days: first(params.days), projectKey: first(params.projectKey) });
    return {
      statusCode: 200,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify(body, null, 2),
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': ['application/json'] },
      body: JSON.stringify({ error: String(e?.message || e) }),
    };
  }
}
