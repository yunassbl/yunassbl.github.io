function animateChange(outgoing: HTMLElement, incoming: HTMLElement, direction: number) {
  outgoing.classList.add('leaving');
  const leave = outgoing.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: `translateX(${-direction * 4}%)` },
    ],
    { duration: 200, easing: 'ease-in', fill: 'forwards' },
  );
  incoming.animate(
    [
      { opacity: 0, transform: `translateX(${direction * 5}%)` },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 440, delay: 120, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' },
  );
  leave.onfinish = () => {
    outgoing.classList.remove('leaving');
    leave.cancel();
  };
}

export function setupDeck(screen: HTMLElement, reduced: MediaQueryList) {
  const root = document.documentElement;
  const tabbar = screen.querySelector<HTMLElement>('.tabbar')!;
  const tabs = Array.from(tabbar.querySelectorAll<HTMLButtonElement>('[role=tab]'));
  const underline = tabbar.querySelector<HTMLElement>('i')!;
  const slides = Array.from(screen.querySelectorAll<HTMLElement>('.slide'));
  const [previous, next] = screen.querySelectorAll<HTMLButtonElement>('.arrows button');
  const stage = screen.querySelector<HTMLElement>('.deck-stage')!;
  const last = slides.length - 1;
  let selected = 0;

  function placeUnderline() {
    const tab = tabs[selected];
    underline.style.width = `${tab.offsetWidth}px`;
    underline.style.translate = `${tab.offsetLeft}px 0`;
  }

  function stopAnimations() {
    for (const slide of slides) {
      slide.classList.remove('leaving');
      for (const animation of slide.getAnimations()) {
        animation.onfinish = null;
        animation.cancel();
      }
    }
  }

  function layout(wide: boolean) {
    if (root.classList.toggle('deck', wide)) placeUnderline();
    if (!wide) stopAnimations();
    // On small screens each article is readable without a tab control.
    slides.forEach((slide, i) => {
      if (wide) {
        slide.setAttribute('role', 'tabpanel');
        slide.setAttribute('aria-labelledby', tabs[i].id);
      } else {
        slide.removeAttribute('role');
        slide.removeAttribute('aria-labelledby');
      }
      slide.inert = wide && i !== selected;
    });
  }

  function show(index: number, animate = true) {
    if (index < 0 || index > last) return false;
    const old = selected;
    selected = index;
    const enabled = root.classList.contains('deck');
    const followFocus =
      tabbar.contains(document.activeElement) || slides[old].contains(document.activeElement);
    stopAnimations();
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      slides[i].classList.toggle('on', i === index);
      slides[i].inert = enabled && i !== index;
    });
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === last));
    if (enabled) {
      placeUnderline();
      if (followFocus && old !== index) tabs[index].focus({ preventScroll: true });
      if (animate && old !== index && !reduced.matches) {
        animateChange(slides[old], slides[index], Math.sign(index - old));
      }
    }
    return true;
  }

  const step = (direction: number) => show(selected + direction);
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  tabbar.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const keys: Record<string, number> = {
      ArrowLeft: selected - 1,
      ArrowRight: selected + 1,
      Home: 0,
      End: last,
    };
    const index = keys[event.key];
    if (index === undefined) return;
    event.preventDefault();
    show(Math.max(0, Math.min(last, index)));
    tabs[selected].focus({ preventScroll: true });
  });
  reduced.addEventListener('change', stopAnimations);
  show(0, false);
  return { screen, stage, slides, tabs, last, layout, show, step };
}

export type Deck = ReturnType<typeof setupDeck>;
