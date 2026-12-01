import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MAX_COMPARE_BRANCHES,
  calculateTotalFee,
  escapeHtml,
  filterBranches,
  filterColleges,
  filterExams,
  resolveRoadmap,
  toggleId
} from '../js/logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readJson(relPath) {
  const raw = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
  return JSON.parse(raw);
}

const branches = readJson('data/branches.json');
const exams = readJson('data/exams.json');
const colleges = readJson('data/colleges.json');
const feesData = readJson('data/fees.json');
const roadmapsData = readJson('data/roadmaps.json');

test('JSON datasets contain expected counts and required fields', () => {
  assert.equal(branches.length, 20);
  for (const b of branches) {
    assert.ok(b.id && b.name && b.code && b.category && b.subjects && b.careers && b.skills);
  }

  assert.equal(exams.length, 10);
  for (const e of exams) {
    assert.ok(e.id && e.name && e.scope && e.level && e.description);
    assert.match(e.url, /^https:\/\//);
  }

  assert.equal(colleges.length, 87);
  const collegeIds = new Set();
  for (const c of colleges) {
    assert.ok(c.id && c.name && c.type && c.stateGroup && c.location && c.admissionRoute);
    assert.ok(!collegeIds.has(c.id), `Duplicate college id: ${c.id}`);
    collegeIds.add(c.id);
    assert.match(c.url, /^https?:\/\//);
  }

  const cit = colleges.find((c) => c.id === 'cit-coorg');
  assert.ok(cit, 'CIT, Coorg should be included');
  assert.equal(cit.preferred, true);
  assert.equal(
    colleges.some((c) => c.name.toLowerCase().includes('technology college, kodagu')),
    false
  );

  assert.equal(feesData.routes.length, 5);
  assert.equal(feesData.scholarships.length, 6);
  assert.equal(roadmapsData.stages.length, 7);
  assert.equal(roadmapsData.goals.length, 4);
});

test('filterBranches filters by search query and category', () => {
  const cyber = filterBranches(branches, { query: 'cyber' });
  assert.equal(cyber.length, 1);
  assert.equal(cyber[0].id, 'cyber-security');

  const computing = filterBranches(branches, { category: 'Computing & IT' });
  assert.equal(computing.length, 5);

  const combined = filterBranches(branches, { query: 'robotics', category: 'Mechanical & Manufacturing' });
  assert.equal(combined.length, 3); // ME, RA, MCT mention robotics
});

test('filterExams filters by level and search text', () => {
  const pg = filterExams(exams, { level: 'Postgraduate' });
  assert.equal(pg.length, 1);
  assert.equal(pg[0].id, 'gate');

  const kcet = filterExams(exams, { query: 'kea' });
  assert.equal(kcet.length, 1);
  assert.equal(kcet[0].id, 'kcet');
});

test('filterColleges filters by type, stateGroup, query, and saved shortlist', () => {
  const karnatakaGovt = filterColleges(colleges, { type: 'Government', stateGroup: 'Karnataka' });
  assert.equal(karnatakaGovt.length, 17);

  const karnatakaIiit = filterColleges(colleges, { type: 'IIIT', stateGroup: 'Karnataka' });
  assert.equal(karnatakaIiit.length, 2);

  const coorg = filterColleges(colleges, { query: 'coorg' });
  assert.equal(coorg.length, 1);
  assert.equal(coorg[0].id, 'cit-coorg');

  const savedOnly = filterColleges(colleges, { savedOnly: true, savedIds: ['cit-coorg', 'nitk-surathkal', 'rvce'] });
  assert.deepEqual(
    savedOnly.map((c) => c.id),
    ['cit-coorg', 'nitk-surathkal', 'rvce']
  );
});

test('calculateTotalFee handles valid, zero, and negative inputs safely', () => {
  assert.deepEqual(calculateTotalFee(130000, 4), {
    annual: 130000,
    duration: 4,
    total: 520000,
    formattedTotal: '5,20,000'
  });
  assert.equal(calculateTotalFee(-500, 3).total, 0);
});

test('resolveRoadmap handles stage defaults and goal overrides', () => {
  const gradJob = resolveRoadmap(roadmapsData, 'graduate', 'job');
  assert.equal(gradJob[0][1], 'Select roles');

  const higher = resolveRoadmap(roadmapsData, '2', 'higher');
  assert.equal(higher[0][1], 'Choose programme');

  const default12th = resolveRoadmap(roadmapsData, '12th', 'engineering');
  assert.equal(default12th[1][1], 'Choose exams');
});

test('toggleId enforces maxItems cap and immutable toggles', () => {
  let list = [];
  list = toggleId(list, 'cse', MAX_COMPARE_BRANCHES);
  list = toggleId(list, 'ece', MAX_COMPARE_BRANCHES);
  list = toggleId(list, 'me', MAX_COMPARE_BRANCHES);
  list = toggleId(list, 'ce', MAX_COMPARE_BRANCHES); // capped at 3
  assert.deepEqual(list, ['cse', 'ece', 'me']);

  list = toggleId(list, 'ece', MAX_COMPARE_BRANCHES);
  assert.deepEqual(list, ['cse', 'me']);
});

test('escapeHtml escapes special HTML characters', () => {
  assert.equal(escapeHtml('<script>"alert\'&</script>'), '&lt;script&gt;&quot;alert&#39;&amp;&lt;/script&gt;');
});
