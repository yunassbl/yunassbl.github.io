import { numberLabel } from '../data/site';
import { setupDeck } from './deck';
import { setupCaseDialog } from './case-dialog';
import { initialSwipe, readSwipe } from './wheel';

const root = document.documentElement;
const screens = Array.from(document.querySelectorAll<HTMLElement>('.s[data-k]'));
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.side li a'));
const counter = document.querySelector<HTMLElement>('.top p b')!;
const label = document.querySelector<HTMLElement>('.top p span')!;
const desktopWidth = 1000;
const desktop = matchMedia(`(min-width: ${desktopWidth}px)`);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// 넓은 화면에서는 카드들이 한 칸을 공유해 가장 긴 카드의 높이를 유지한다.
function setupPicker(picker: HTMLElement) {
  const buttons = Array.from(picker.querySelectorAll<HTMLButtonElement>('button[aria-controls]'));
  picker.style.setProperty('--items', String(buttons.length));
  const expanded = (button: HTMLButtonElement) => button.getAttribute('aria-expanded') === 'true';

  function setExpanded(button: HTMLButtonElement, open: boolean) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')!)!.classList.toggle('on', open);
  }

  function select(button: HTMLButtonElement) {
    buttons.forEach((item) => setExpanded(item, item === button));
  }

  let selected = buttons[0];
  select(selected);
  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', () => {
      selected = button;
      if (desktop.matches) select(button);
      else setExpanded(button, !expanded(button));
    });
  }
  desktop.addEventListener('change', () => {
    if (!desktop.matches) return;
    if (!expanded(selected)) selected = buttons.find(expanded) ?? buttons[0];
    select(selected);
  });
}

document.querySelectorAll<HTMLElement>('.pick').forEach(setupPicker);
screens[0].classList.add('seen');
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('seen');
      reveal.unobserve(entry.target);
    }
  },
  { rootMargin: '-1px 0px' },
);
screens.forEach((screen) => reveal.observe(screen));
root.classList.add('js');

const deck = setupDeck(document.getElementById('cases')!, reduced);
const sheet = setupCaseDialog(deck, desktop);
const deckIndex = screens.indexOf(deck.screen);
let current = screens[0];
let active = -1;
let width = innerWidth;
let height = innerHeight;
const resized = () => width !== innerWidth || height !== innerHeight;

function updateNavigation() {
  if (resized()) return;
  const range = root.scrollHeight - root.clientHeight;
  const progress = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;

  // 휴대폰에서는 마지막 섹션이 짧아서 화면 위쪽 기준선에 닿지 않을 수 있다.
  current = screens[0];
  if (range > 0 && scrollY >= range - 1) {
    current = screens[screens.length - 1];
  } else {
    for (const screen of screens) {
      if (screen.getBoundingClientRect().top > root.clientHeight * 0.4) break;
      current = screen;
    }
  }

  root.style.setProperty('--p', String(progress));
  const index = links.findIndex((link) => link.hash === '#' + current.dataset.k);
  if (index < 0 || index === active) return;
  links[active]?.removeAttribute('aria-current');
  active = index;
  links[index].setAttribute('aria-current', 'true');
  counter.textContent = numberLabel(index + 1) + ' / ' + numberLabel(links.length);
  label.textContent = links[index].dataset.label!;
}

function updateLayout() {
  // WebKit에서는 resize가 matchMedia의 change보다 먼저 온다.
  const wide = innerWidth >= desktopWidth;
  deck.layout(wide);
  const fits =
    wide &&
    innerHeight >= 700 &&
    screens.every((screen) => Math.abs(screen.offsetHeight - root.clientHeight) <= 1);
  const wasWide = width >= desktopWidth;
  const keepPosition = resized() && (fits || root.classList.contains('paged') || wide !== wasWide);
  width = innerWidth;
  height = innerHeight;
  root.classList.toggle('paged', fits);
  if (keepPosition) current.scrollIntoView({ behavior: 'instant' });
  updateNavigation();
}

updateLayout();
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateLayout);
const layout = new ResizeObserver(updateLayout);
screens.forEach((screen) => layout.observe(screen));

// 글꼴 적용과 경력 카드 접기가 끝나면 처음 요청한 섹션의 위치를 다시 맞춘다.
const screenAtHash = () => screens.find((screen) => '#' + screen.id === location.hash);
const initialTarget = screenAtHash();
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
initialTarget?.classList.add('seen');
document.fonts.ready.then(() => {
  updateLayout();
  if (initialTarget && navigation?.type !== 'back_forward' && screenAtHash() === initialTarget) {
    initialTarget.scrollIntoView({ behavior: 'instant' });
  }
  root.classList.add('links-ready');
});

// 브라우저 뒤로 가기에서 스냅 지점이 이전 화면에 머무는 경우를 보정한다.
window.addEventListener('hashchange', (event) => {
  // Dialog history entries change the pathname. Only section links should scroll.
  if (new URL(event.oldURL).pathname !== new URL(event.newURL).pathname || sheet.open) return;
  lastMove = -Infinity;
  if (!root.classList.contains('paged')) return;
  const target = location.hash ? screenAtHash() : screens[0];
  if (target === deck.screen) deck.show(0, false);
  target?.scrollIntoView();
});

document.querySelectorAll('a[href="#cases"]').forEach((link) => {
  link.addEventListener('click', () => {
    lastMove = -Infinity;
    deck.show(0, false);
  });
});

// Smooth scrolling can still be between screens when the next gesture arrives.
let lastMove = -Infinity;
let goal = 0;
function move(direction: number, time = performance.now()) {
  const index = time - lastMove < 700 ? goal : Math.round(scrollY / root.clientHeight);
  if (index === deckIndex && deck.step(direction)) {
    goal = deckIndex;
    lastMove = time;
    return;
  }
  const target = screens[index + direction];
  if (!target) return;

  if (target === deck.screen) deck.show(direction > 0 ? 0 : deck.last, false);
  goal = index + direction;
  lastMove = time;
  target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
}

// Chromium can finish a smooth scroll between two mandatory snap points.
// WebKit also exposes scrollend, but should keep its native snapping.
if ('onscrollend' in window && /(?:Chrome|Chromium)\//.test(navigator.userAgent)) {
  window.addEventListener('scrollend', (event) => {
    if (event.target !== document && event.target !== window) return;
    if (sheet.open || resized() || !root.classList.contains('paged')) return;

    const distance = (screen: HTMLElement) => Math.abs(screen.getBoundingClientRect().top);
    const nearest = screens.reduce((a, b) => (distance(a) <= distance(b) ? a : b));
    // Respect a scrollbar drag that has already landed on a different section.
    if (distance(nearest) <= 1) return;
    const target = performance.now() - lastMove <= 1500 ? screens[goal] : nearest;
    target.scrollIntoView({ behavior: 'instant' });
  });
}

let swipe = initialSwipe;
let swipeOnStage = false;

window.addEventListener(
  'wheel',
  (event) => {
    if (sheet.open || event.ctrlKey || event.shiftKey) return;
    const { deltaX, deltaY, timeStamp: time } = event;
    const before = swipe;
    const { state, axis, direction } = readSwipe(swipe, deltaX, deltaY, time, lastMove);
    swipe = state;
    const onStage =
      desktop.matches && event.target instanceof Node && deck.stage.contains(event.target);
    if (axis === 'x') {
      if (before.axis !== 'x' || time - before.lastEvent >= 450) swipeOnStage = onStage;
      if (!swipeOnStage) return;
      event.preventDefault();
      if (direction && deck.step(direction)) {
        lastMove = time;
        goal = deckIndex;
      }
      return;
    }
    if (!root.classList.contains('paged')) return;
    if (!axis && !onStage && Math.abs(deltaX) > Math.abs(deltaY)) return;
    event.preventDefault();
    if (direction) move(direction, time);
  },
  { passive: false },
);

window.addEventListener('keydown', (event) => {
  if (
    sheet.open ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (root.classList.contains('paged') && (event.key === 'PageDown' || event.key === 'PageUp')) {
    event.preventDefault();
    move(event.key === 'PageDown' ? 1 : -1);
  } else if (
    desktop.matches &&
    current === deck.screen &&
    (event.key === 'ArrowRight' || event.key === 'ArrowLeft')
  ) {
    event.preventDefault();
    deck.step(event.key === 'ArrowRight' ? 1 : -1);
  }
});

document.addEventListener('focusin', (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  const screen = event.target.closest<HTMLElement>('.s');
  if (!screen) return;
  screen.classList.add('seen');
  if (root.classList.contains('paged') && event.target.matches(':focus-visible')) {
    lastMove = -Infinity;
    screen.scrollIntoView({ behavior: 'instant' });
  }
});
