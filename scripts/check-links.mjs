import { readFile, glob } from 'node:fs/promises';
import { load } from 'cheerio';

const links = new Set();
for await (const path of glob('dist/**/*.html')) {
  const $ = load(await readFile(path, 'utf8'));
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (/^https?:/.test(href)) links.add(href);
  });
}
if (links.size === 0) throw new Error('No external links found in built pages');

for (const url of links) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      await response.body?.cancel();
      console.log(response.status, url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      break;
    } catch (error) {
      if (attempt === 3) throw new Error('Unreachable link: ' + url, { cause: error });
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
}
