import { expect, test } from '@playwright/test';
import { keepJoinedWords } from '../src/typography';

test('only unspaced middle dots bind words, including parentheses and multiple separators', () => {
  const html =
    '<p>조회·통계 API 54개, 구분(데이터·코드)</p>' +
    '<p>개발·테스트·스테이징·운영, A1·B2, Jira · Slack</p>';
  const wrapped = keepJoinedWords(html);
  expect(wrapped).toBe(
    '<p><span class="nb">조회·통계</span> API 54개, <span class="nb">구분(데이터·코드)</span></p>' +
      '<p><span class="nb">개발·테스트·스테이징·운영</span>, <span class="nb">A1·B2</span>, Jira · Slack</p>',
  );
  expect(keepJoinedWords(wrapped)).toBe(wrapped);
});

test('wrapping preserves escaped text, code, attributes and non-display content', () => {
  const html =
    '<title>조회·통계</title><meta name="description" content="조회·통계">' +
    '<script>const name = "조회·통계"</script><style>/* 조회·통계 */</style>' +
    '<pre><span>조회·통계</span></pre><code>조회·통계</code>' +
    '<p aria-label="조회·통계">&lt;예시&gt; 조회·통계 &amp; QA</p>';
  expect(keepJoinedWords(html)).toBe(
    html.replace(' 조회·통계 &amp;', ' <span class="nb">조회·통계</span> &amp;'),
  );
});
