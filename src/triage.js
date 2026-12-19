// Pure, deterministic triage logic. No LLM, no network: unit-testable offline
// and identical whether invoked via the rovo:mcp tools, the Jira issue panel,
// or the webtrigger. This is deliberate: the app must work in a judge site
// even if Rovo is not enabled there.

const PRIORITY_POINTS = { Highest: 35, High: 25, Medium: 12, Low: 5, Lowest: 0 };

const KEYWORD_SIGNALS = [
  { tag: 'outage', points: 30, words: ['outage', 'down', 'unavailable', '500', 'crash', 'data loss', 'security', 'breach', 'vulnerability'] },
  { tag: 'blocked', points: 18, words: ['blocked', 'blocker', 'waiting on', 'dependency', 'cannot proceed'] },
  { tag: 'customer-impact', points: 15, words: ['customer', 'client', 'production', 'prod', 'sla', 'escalation'] },
  { tag: 'regression', points: 12, words: ['regression', 'broke', 'broken', 'stopped working'] },
  { tag: 'deadline', points: 10, words: ['deadline', 'due', 'launch', 'release', 'ship'] },
];

export function classifyText(text = '') {
  const lower = ` ${String(text).toLowerCase()} `;
  const hits = [];
  let points = 0;
  for (const signal of KEYWORD_SIGNALS) {
    const matched = signal.words.filter((w) => lower.includes(w));
    if (matched.length) {
      hits.push({ tag: signal.tag, points: signal.points, matched });
      points += signal.points;
    }
  }
  return { points, hits };
}

function daysBetween(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

// issue: normalized {key, summary, description, priority, status, assignee,
// duedate (ISO date|null), created (ISO), labels[]}
export function scoreIssue(issue, now = new Date()) {
  const reasons = [];
  let score = 0;

  const p = PRIORITY_POINTS[issue.priority] ?? 8;
  score += p;
  reasons.push(`priority ${issue.priority || 'unset'} (+${p})`);

  if (issue.duedate) {
    const days = daysBetween(now, new Date(`${issue.duedate}T23:59:59Z`));
    if (days < 0) { score += 40; reasons.push(`overdue by ${-days}d (+40)`); }
    else if (days <= 2) { score += 30; reasons.push(`due in ${days}d (+30)`); }
    else if (days <= 7) { score += 18; reasons.push(`due in ${days}d (+18)`); }
    else if (days <= 14) { score += 8; reasons.push(`due in ${days}d (+8)`); }
    else reasons.push(`due in ${days}d (+0)`);
  } else {
    score += 6;
    reasons.push('no due date set (+6)');
  }

  if (!issue.assignee) { score += 15; reasons.push('unassigned (+15)'); }

  const status = String(issue.status || '').toLowerCase();
  if (status.includes('block')) { score += 20; reasons.push(`status "${issue.status}" (+20)`); }
  else if (status.includes('progress') || status.includes('review')) {
    score += 4; reasons.push(`status "${issue.status}" (+4)`);
  }

  if (issue.created) {
    const age = daysBetween(new Date(issue.created), now);
    if (age >= 30) { score += 10; reasons.push(`open ${age}d (+10)`); }
    else if (age >= 14) { score += 5; reasons.push(`open ${age}d (+5)`); }
  }

  const text = classifyText(`${issue.summary || ''} ${issue.description || ''} ${(issue.labels || []).join(' ')}`);
  score += text.points;
  for (const h of text.hits) reasons.push(`signal ${h.tag} [${h.matched.join(', ')}] (+${h.points})`);

  score = Math.min(100, score);
  const band = score >= 70 ? 'CRITICAL' : score >= 45 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW';
  const nextAction =
    band === 'CRITICAL' ? 'Escalate today: assign an owner, confirm the due date, post a status update.'
    : band === 'HIGH' ? 'Schedule this week: confirm owner and due date, check blockers.'
    : band === 'MEDIUM' ? 'Keep in the sprint backlog; re-check at next triage.'
    : 'No action needed now; revisit if priority or due date changes.';

  return { key: issue.key, summary: issue.summary || '', score, band, reasons, nextAction };
}

export function rankIssues(issues, now = new Date()) {
  return issues.map((i) => scoreIssue(i, now)).sort((a, b) => b.score - a.score);
}

export function formatReport(scored) {
  const lines = scored.map(
    (s, i) => `${i + 1}. [${s.band} ${s.score}] ${s.key} ${s.summary}\n   why: ${s.reasons.join('; ')}\n   next: ${s.nextAction}`
  );
  return `TriageLens report (${scored.length} issue${scored.length === 1 ? '' : 's'})\n${lines.join('\n')}`;
}
