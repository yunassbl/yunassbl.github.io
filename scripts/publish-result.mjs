// Publish only successful Playwright results, without source files, traces or local paths.
import { readFile, writeFile, appendFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { load } from 'cheerio';

const page = 'dist/index.html';
const report = JSON.parse(await readFile('test-results/results.json', 'utf8'));
const { stats, suites, errors } = report;
const started = new Date(stats.startTime);
assert(started.getTime() + 1000 >= (await stat(page)).mtimeMs, 'Re-run tests after building');
assert.deepEqual(errors, []);
assert.equal(stats.unexpected + stats.skipped + stats.flaky, 0);
assert(stats.expected > 0);

function results(suite, parents = []) {
  const group = [...parents, suite.title];
  return [
    ...suite.specs.flatMap((spec) =>
      spec.tests.map((test) => {
        assert.equal(test.status, 'expected');
        assert.equal(test.expectedStatus, 'passed');
        assert.equal(test.results.at(-1)?.status, 'passed');
        return [test.projectName, ...group, spec.title].join(' / ');
      }),
    ),
    ...(suite.suites ?? []).flatMap((child) => results(child, group)),
  ];
}

const passed = suites.flatMap((suite) => results(suite));
assert.equal(passed.length, stats.expected);
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(started);
const url = '/test-report.txt';
const header = [`Playwright · ${date} KST · ${passed.length} passed`];
if (process.env.GITHUB_ACTIONS === 'true') {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  assert(GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID);
  header.push(`${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`);
}
const summary = [...header, '', ...passed.map((test) => '✓ ' + test)].join('\n');

const source = await readFile(page, 'utf8');
const $ = load(source, { sourceCodeLocationInfo: true });
const pending = $('.run [data-pending]').get(0)?.sourceCodeLocation;
const template = $('.run template#result');
assert(pending && template.length === 1);
const fragment = load(template.html(), {}, false);
fragment('b').prepend(String(passed.length));
fragment('time').attr('datetime', date).text(date.replaceAll('-', '.'));
fragment('a').attr('href', url);
assert.equal(fragment('a[href]').length, 1);
assert.equal(fragment('time[datetime]').length, 1);
assert.equal(fragment('b').length, 1);
// Keep exactly the markup and scripts that were tested outside the result area.
const end = template.get(0).sourceCodeLocation.endOffset;
// Static hosts can serve plain text without a charset. Mark the report as UTF-8.
await writeFile('dist' + url, '\uFEFF' + summary + '\n', 'utf8');
await writeFile(page, source.slice(0, pending.startOffset) + fragment.html() + source.slice(end));
if (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, '\n```text\n' + summary + '\n```\n');
}
console.log(header[0], url);
