// Regenerates docs/traceability.md from the test names and the results of the last `npm test`.
// Test tooling only; never deployed. Usage: npm test && npm run trace
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const RESULTS = path.join(ROOT, 'test-results', 'results.json');
const OUTPUT = path.join(ROOT, 'docs', 'traceability.md');
const ID = /\b(?:FR|NFR|US|AC)-\d+(?:\.\d+)?\b/g;
const CATEGORY = ['FR', 'NFR', 'US', 'AC'];

if (!fs.existsSync(RESULTS)) {
  console.error('No test results found. Run `npm test` first.');
  process.exit(1);
}

// ---- what SPECS.md defines ----

const specs = fs.readFileSync(path.join(ROOT, 'SPECS.md'), 'utf8');
const known = { requirements: [], criteria: [], stories: {} };
for (const match of specs.matchAll(/^\| ((?:FR|NFR)-\d+) \|/gm)) known.requirements.push(match[1]);
for (const match of specs.matchAll(/^- (AC-\d+\.\d+) /gm)) known.criteria.push(match[1]);
for (const match of specs.matchAll(/^\*\*(US-\d+) [^*]+\*\* \(([^)]*)\)/gm)) known.stories[match[1]] = match[2].split(',').map((id) => id.trim());
const knownIds = new Set([...known.requirements, ...known.criteria, ...Object.keys(known.stories)]);

const sortIds = (ids) => [...new Set(ids)].sort((a, b) => {
  const [ca, na] = a.split('-');
  const [cb, nb] = b.split('-');
  return CATEGORY.indexOf(ca) - CATEGORY.indexOf(cb) || parseFloat(na) - parseFloat(nb);
});

// The name lists the IDs a test proves. An acceptance criterion also lists its story and the story's requirements.
const namedIds = (title) => (title.split(': ')[0].match(ID) || []);
const derivedIds = (title) => {
  const ids = namedIds(title);
  for (const id of ids.filter((item) => item.startsWith('AC-'))) {
    const story = `US-${id.slice(3).split('.')[0]}`;
    ids.push(story, ...(known.stories[story] || []));
  }
  return sortIds(ids);
};

// ---- what the last run did ----

const tests = [];
const collect = (suite) => {
  for (const spec of suite.specs || []) {
    const outcome = spec.tests[0].status;
    tests.push({ title: spec.title, file: `tests/${path.basename(spec.file)}`, status: { expected: 'pass', unexpected: 'fail', skipped: 'skipped', flaky: 'flaky' }[outcome] || outcome });
  }
  (suite.suites || []).forEach(collect);
};
JSON.parse(fs.readFileSync(RESULTS, 'utf8')).suites.forEach(collect);

// Tests that run once per language, viewport or section share a row.
const baseTitle = (title) => title.replace(/ \[[^\]]+\]$/, '').replace(/ at \d+(?:x\d+|px)$/, '');
const rows = new Map();
for (const test of tests) {
  const key = `${test.file}\n${baseTitle(test.title)}`;
  if (!rows.has(key)) rows.set(key, { title: baseTitle(test.title), file: test.file, results: [] });
  rows.get(key).results.push(test.status);
}

const unknown = tests.flatMap((test) => namedIds(test.title).filter((id) => !knownIds.has(id)).map((id) => `${id} in "${test.title}"`));
if (unknown.length) {
  console.error(`Test names use IDs that SPECS.md does not define:\n  ${unknown.join('\n  ')}`);
  process.exit(1);
}

const status = (results) => {
  const failed = results.filter((item) => item !== 'pass').length;
  if (failed === 0) return 'pass';
  return results.length === 1 ? results[0] : `${results.find((item) => item !== 'pass')} (${failed} of ${results.length})`;
};

const table = [...rows.values()].map((row) => {
  const variants = row.results.length > 1 ? ` (${row.results.length} variants)` : '';
  return `| ${row.title}${variants} | ${row.file} | ${derivedIds(row.title).join(', ')} | ${status(row.results)} |`;
});

const count = (name) => tests.filter((test) => test.status === name).length;
const named = new Set(tests.flatMap((test) => namedIds(test.title)));
const uncovered = [...known.requirements, ...known.criteria].filter((id) => !named.has(id));

const document = `# Test traceability matrix

Every automated test is named after the requirement IDs it proves (\`ID, ID: what is checked\`). Tests that run once per language, viewport or section are grouped into one row with their number of variants. Requirement IDs come from \`SPECS.md\`; an acceptance criterion also lists its user story and the requirements that story covers, so the requirement column can list more IDs than the test name carries; such a requirement is only covered as far as that criterion goes. Run all tests with \`npm test\`; this file is regenerated from the test names and the last results with \`npm run trace\`.

Status as of the last run: **${count('pass')} pass, ${count('fail')} fail, ${count('skipped')} skipped**. No test name mentions these requirements or acceptance criteria (the feature is not built, it is covered only through the acceptance criteria of its story, or it can only be checked by hand): ${uncovered.length ? uncovered.join(', ') : 'none'}. The step counter has no requirement of its own and is filed under FR-06 (Education section).

| Test name | File | Requirement IDs (FR / NFR / US / AC) | Status |
| --- | --- | --- | --- |
${table.join('\n')}
`;

fs.writeFileSync(OUTPUT, document);
console.log(`docs/traceability.md: ${rows.size} rows from ${tests.length} tests; ${count('fail')} failing; ${uncovered.length} requirements or criteria not named by a test.`);
