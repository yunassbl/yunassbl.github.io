import type { Deck } from './deck';
import { setupCodeScroll } from './code-scroll';

function plainClick(event: MouseEvent) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export function setupCaseDialog(deck: Deck, desktop: MediaQueryList) {
  const sheet = document.querySelector<HTMLDialogElement>('dialog.sheet')!;
  const body = sheet.querySelector<HTMLElement>('.sheet-body')!;
  const label = sheet.querySelector<HTMLElement>('.sheet-bar b')!;
  const name = sheet.querySelector<HTMLElement>('.sheet-bar span')!;
  const page = sheet.querySelector<HTMLAnchorElement>('.sheet-page')!;
  const links = Array.from(deck.stage.querySelectorAll<HTMLAnchorElement>('.open-case'));
  const homeTitle = document.title;
  let pending: AbortController | undefined;
  let opener: HTMLAnchorElement;
  let casesTop = 0;
  let closing = false;

  // Back from a standalone article rebuilds the home document. The browser may
  // restore the article's scroll position (or an older section hash) after load.
  const returning = links.findIndex((link) => link.pathname === history.state?.returnFromCase);
  if (returning !== -1) {
    const { returnFromCase, ...state } = history.state;
    const originalURL = location.href;
    // Let the browser load the correct section even if the old fragment names another one.
    history.replaceState(state, '', '#cases');
    deck.show(returning, false);
    window.addEventListener(
      'pageshow',
      () => {
        history.replaceState(state, '', originalURL);
        document.fonts.ready.then(() =>
          requestAnimationFrame(() => {
            const target = desktop.matches ? deck.screen : deck.slides[returning];
            target.scrollIntoView({ behavior: 'instant' });
          }),
        );
      },
      { once: true },
    );
  }

  async function open(link: HTMLAnchorElement, action: 'push' | 'replace' | 'forward') {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    const path = link.pathname;
    let detail: Document;
    try {
      const response = await fetch(path, { signal: controller.signal });
      if (!response.ok) throw new Error(String(response.status));
      detail = new DOMParser().parseFromString(await response.text(), 'text/html');
    } catch {
      if (!controller.signal.aborted) location.assign(path);
      return;
    }
    if (controller.signal.aborted) return;
    const article = detail.querySelector('article.case');
    const heading = article?.querySelector('h1');
    if (!article || !heading || !desktop.matches) {
      location.assign(path);
      return;
    }

    if (action === 'forward') deck.screen.scrollIntoView({ behavior: 'instant' });
    if (!sheet.open) casesTop = deck.screen.getBoundingClientRect().top;
    const index = links.indexOf(link);
    opener = link;
    deck.show(index, false);
    label.textContent = deck.slides[index].querySelector('.kick')!.textContent;
    name.textContent = deck.tabs[index].textContent;
    page.href = path;
    heading.id = 'sheet-h';
    body.replaceChildren(article);
    setupCodeScroll(article);
    if (action === 'push') history.pushState({ casePath: path }, '', path);
    else history.replaceState({ casePath: path }, '', path);
    document.title = detail.title;
    if (!sheet.open) sheet.showModal();
    body.scrollTop = 0;
    body.focus({ preventScroll: true });
  }

  deck.stage.addEventListener('click', (event) => {
    if (!desktop.matches || !plainClick(event) || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a.open-case');
    if (!link) return;
    event.preventDefault();
    void open(link, 'push');
  });
  body.addEventListener('click', (event) => {
    if (!plainClick(event) || !(event.target instanceof Element)) return;
    const next = event.target.closest<HTMLAnchorElement>('.next a');
    if (!next) return;
    const link = links.find((item) => item.pathname === next.pathname);
    if (!link) return;
    event.preventDefault();
    void open(link, 'replace');
  });

  // The same history entry represents all articles read during one visit to the dialog.
  function back() {
    if (closing || !sheet.open || !history.state?.casePath) return;
    closing = true;
    pending?.abort();
    history.back();
  }
  sheet.querySelector('.sheet-x')!.addEventListener('click', back);
  sheet.addEventListener('cancel', (event) => {
    event.preventDefault();
    back();
  });
  sheet.addEventListener('click', (event) => {
    if (event.target === sheet) back();
  });
  // Chromium can reset focus while restoring a fragment after popstate.
  // The native close event runs after that restoration.
  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    opener.focus({ preventScroll: true });
    // Anchor to the cases section so resizing the introduction cannot shift the return point.
    const top = document.documentElement.classList.contains('paged') ? 0 : casesTop;
    window.scrollBy({ top: deck.screen.getBoundingClientRect().top - top, behavior: 'instant' });
  });
  window.addEventListener('popstate', () => {
    pending?.abort();
    closing = false;
    // A visit to the standalone page can leave a history entry without casePath.
    const link = links.find((item) => item.pathname === location.pathname);
    if (link) {
      void open(link, 'forward');
    } else {
      if (sheet.open) sheet.close();
      document.title = homeTitle;
      body.replaceChildren();
    }
  });

  return sheet;
}
