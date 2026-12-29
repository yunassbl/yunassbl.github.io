import { load } from 'cheerio';

const joinedWords = /[0-9A-Za-z가-힣()]+(?:·[0-9A-Za-z가-힣()]+)+/g;

export function keepJoinedWords(html: string) {
  const $ = load(html, { sourceCodeLocationInfo: true });
  const edits: { start: number; end: number; text: string }[] = [];

  $('body, body *')
    .contents()
    .each((_, node) => {
      if (node.type !== 'text' || !node.data.includes('·')) return;
      if ($(node).parents('pre, code, script, style, textarea, template, svg, .nb').length) return;
      const loc = node.sourceCodeLocation;
      if (!loc) return;

      // 텍스트의 이스케이프를 유지하고, 해당 노드 밖의 마크업은 그대로 둔다.
      const source = $.html(node);
      const text = source.replace(joinedWords, '<span class="nb">$&</span>');
      if (text !== source) edits.push({ start: loc.startOffset, end: loc.endOffset, text });
    });

  // 원본의 위치를 계속 쓸 수 있도록 뒤에서부터 바꾼다.
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start)) {
    html = html.slice(0, start) + text + html.slice(end);
  }
  return html;
}
