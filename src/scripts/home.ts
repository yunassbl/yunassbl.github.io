import { numberLabel } from '../data/site';

const root = document.documentElement;
const screens = Array.from(document.querySelectorAll<HTMLElement>('.s[data-k]'));
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.side li a'));
const counter = document.querySelector<HTMLElement>('.top p b')!;
const label = document.querySelector<HTMLElement>('.top p span')!;
const desktopWidth = 1000;
const desktop = matchMedia(`(min-width: ${desktopWidth}px)`);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// 넓은 화면에서는 카드들이 한 칸을 공유해 가장 긴 카드의 높이를 유지한다.
function setupCareer(picker: HTMLElement) {
  const buttons = Array.from(picker.querySelectorAll<HTMLButtonElement>('button[aria-controls]'));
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

document.querySelectorAll<HTMLElement>('.pick').forEach(setupCareer);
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
if (initialTarget && navigation?.type !== 'back_forward') {
  initialTarget.classList.add('seen');
  document.fonts.ready.then(() => {
    if (screenAtHash() === initialTarget) initialTarget.scrollIntoView({ behavior: 'instant' });
  });
}

// 브라우저 뒤로 가기에서 스냅 지점이 이전 화면에 머무는 경우를 보정한다.
window.addEventListener('hashchange', () => {
  lastMove = -Infinity;
  if (!root.classList.contains('paged')) return;
  const target = location.hash ? screenAtHash() : screens[0];
  target?.scrollIntoView();
});

// Smooth scrolling can still be between screens when the next gesture arrives.
let lastMove = -Infinity;
let goal = 0;
function move(direction: number, time = performance.now()) {
  const index = time - lastMove < 700 ? goal : Math.round(scrollY / root.clientHeight);
  const target = screens[index + direction];
  if (!target) return;

  goal = index + direction;
  lastMove = time;
  target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
}

let lastWheel = -Infinity;
let lastDelta = 0;
let average = 0;
let rising = 0;

window.addEventListener(
  'wheel',
  (event) => {
    const { deltaX, deltaY: delta, timeStamp: time } = event;
    const size = Math.abs(delta);
    if (
      !root.classList.contains('paged') ||
      event.ctrlKey ||
      event.shiftKey ||
      !delta ||
      Math.abs(deltaX) > size
    )
      return;
    event.preventDefault();

    const gap = time - lastWheel;
    const since = time - lastMove;
    const reversed = delta * lastDelta < 0;
    const previousSize = Math.abs(lastDelta);
    const decelerating = !reversed && size < previousSize;
    // A busy browser can delay the second event of a swipe that starts with a small delta.
    const accelerating = previousSize < 40 && size > previousSize && since < 450;
    const separate = gap >= (decelerating || accelerating ? 450 : 160);

    // An isolated spike can be momentum. Sustained acceleration indicates a new swipe.
    const resetAverage = gap >= 160 || reversed;
    rising = !resetAverage && size > average * 1.25 ? rising + 1 : 0;
    average = resetAverage ? size : average * 0.7 + size * 0.3;
    lastWheel = time;
    lastDelta = delta;

    const swipedAgain = rising >= 3 && since > 500;
    // A wheel produces spaced, large notches even without a pause between gestures.
    const rolling = gap >= 40 && size >= 40 && !decelerating && since > 850;
    if (separate || reversed || swipedAgain || rolling) move(Math.sign(delta), time);
  },
  { passive: false },
);

window.addEventListener('keydown', (event) => {
  if (
    !root.classList.contains('paged') ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (event.key !== 'PageDown' && event.key !== 'PageUp') return;
  event.preventDefault();
  move(event.key === 'PageDown' ? 1 : -1);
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
