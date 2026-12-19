import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreIssue, rankIssues, classifyText, formatReport } from '../src/triage.js';

const NOW = new Date('2026-12-19T12:00:00Z');

test('overdue unassigned highest-priority outage is CRITICAL', () => {
  const s = scoreIssue({
    key: 'OPS-1', summary: 'Production outage: API down', description: 'customer impact',
    priority: 'Highest', status: 'Blocked', assignee: null,
    duedate: '2026-12-17', created: '2026-11-01T00:00:00Z', labels: [],
  }, NOW);
  assert.equal(s.band, 'CRITICAL');
  assert.ok(s.score >= 70 && s.score <= 100);
  assert.ok(s.reasons.some((r) => r.includes('overdue')));
});

test('low priority far-future assigned issue is LOW', () => {
  const s = scoreIssue({
    key: 'DOC-9', summary: 'Fix typo in onboarding doc', description: '',
    priority: 'Low', status: 'To Do', assignee: 'Ada',
    duedate: '2027-03-01', created: '2026-12-18T00:00:00Z', labels: [],
  }, NOW);
  assert.equal(s.band, 'LOW');
});

test('due soon + unassigned escalates to at least HIGH band inputs', () => {
  const s = scoreIssue({
    key: 'APP-42', summary: 'Release checklist', description: 'launch deadline',
    priority: 'High', status: 'In Progress', assignee: null,
    duedate: '2026-12-20', created: '2026-12-01T00:00:00Z', labels: [],
  }, NOW);
  assert.ok(['HIGH', 'CRITICAL'].includes(s.band), s.band);
});

test('rankIssues sorts by score descending', () => {
  const ranked = rankIssues([
    { key: 'A-1', summary: 'typo', priority: 'Low', status: 'To Do', assignee: 'Ada', duedate: '2027-03-01', created: '2026-12-18T00:00:00Z', labels: [] },
    { key: 'A-2', summary: 'outage down', priority: 'Highest', status: 'Blocked', assignee: null, duedate: '2026-12-18', created: '2026-11-01T00:00:00Z', labels: [] },
  ], NOW);
  assert.equal(ranked[0].key, 'A-2');
});

test('classifyText finds signals, plain text scores zero', () => {
  assert.ok(classifyText('blocked on dependency, customer escalation').points >= 30);
  assert.equal(classifyText('please update the wiki page when convenient').points, 0);
});

test('formatReport includes key, band and next action', () => {
  const report = formatReport([scoreIssue({ key: 'X-1', summary: 's', priority: 'Medium', status: 'To Do', assignee: 'Ada', duedate: null, created: null, labels: [] }, NOW)]);
  assert.match(report, /X-1/);
  assert.match(report, /next:/);
});
