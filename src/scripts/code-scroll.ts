// WebKit에서도 다른 스크롤 애니메이션의 영향을 받지 않고 현재 코드 칸을 움직인다.
export function setupCodeScroll(root: ParentNode) {
  root.querySelectorAll<HTMLPreElement>('pre[tabindex="0"]').forEach((block) => {
    block.addEventListener('keydown', (event) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.defaultPrevented
      )
        return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      if (block.scrollWidth <= block.clientWidth) return;
      event.preventDefault();
      block.scrollBy({ left: event.key === 'ArrowRight' ? 40 : -40, behavior: 'instant' });
    });
  });
}
