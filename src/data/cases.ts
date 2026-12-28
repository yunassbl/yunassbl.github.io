import type { MarkdownInstance } from 'astro';
import { cardPayment, hotfix, ui } from './site';

interface CaseContent {
  title: string;
  short: string;
  description: string;
  cardSituation: string;
  tag: string;
  role: string;
  environment: string;
  situationTitle?: string;
  situation: string;
  strokeProblem?: { title: string; description: string };
  story: [string, string][];
}

const articles = import.meta.glob<MarkdownInstance<CaseContent>>('../content/cases/*.md', {
  eager: true,
});

const order = [
  'filter-api',
  'sales-stats',
  'api-guard',
  'release-check',
  'one-suite',
  'pen-stroke',
  'camera-state',
];

export const cases = order.map((slug, index) => {
  const { frontmatter, Content } = articles[`../content/cases/${slug}.md`];
  const numberLabel = `${ui.cases} ${index + 1}`;
  return { ...frontmatter, slug, numberLabel, href: `/cases/${slug}/`, Content };
});
export const others = [cardPayment, hotfix];

export const caseLabels = {
  role: '맡은 일',
  environment: '환경',
  tag: '기술',
  situation: '상황',
  previous: '이전 사례',
  next: '다음 사례',
  viewPage: '페이지로 보기',
  close: '닫기',
  stroke: ['입력한 글씨', '수정 전', '수정 후'],
  example: '원리를 설명하기 위해 다시 만든 예시입니다.',
};
