const screenWheel = matchMedia('(min-width: 761px) and (min-height: 650px) and (hover: hover) and (prefers-reduced-motion: no-preference)');
const screens = [...document.querySelectorAll('main > .screen')];
const header = document.querySelector('.site-header');
let lastWheelAt = -Infinity;
let lastDirection = 0;
let gestureStopped = false;
let transitionUntil = 0;

window.addEventListener('wheel', event => {
  if (!screenWheel.matches || !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

  const direction = Math.sign(event.deltaY);
  const now = performance.now();
  if (now - lastWheelAt > 180 || direction !== lastDirection) gestureStopped = false;
  lastWheelAt = now;
  lastDirection = direction;

  if (gestureStopped || now < transitionUntil) {
    event.preventDefault();
    return;
  }

  const top = header.getBoundingClientRect().bottom;
  const bottom = document.documentElement.clientHeight;
  const screenBounds = screens.map(screen => screen.getBoundingClientRect());
  const index = screenBounds.findIndex(bounds => bounds.bottom > top + 2);
  const current = screenBounds[index];
  const next = screenBounds[index + direction];
  if (!current || !next) return;

  event.preventDefault();
  const unit = [1, 16, bottom - top][event.deltaMode] ?? 1;
  const distance = Math.abs(event.deltaY * unit);
  const remaining = direction > 0 ? current.bottom - bottom : top - current.top;

  if (remaining > 2) {
    // Stop the current gesture at the content edge before allowing a screen change.
    const step = Math.min(distance, remaining);
    gestureStopped = step >= remaining - 1;
    window.scrollBy({top: direction * step, behavior: 'instant'});
    return;
  }

  gestureStopped = true;
  transitionUntil = now + 350;
  const besideHeader = next.top - top;
  const offset = direction > 0 ? besideHeader : Math.max(besideHeader, next.bottom - bottom);
  window.scrollBy({top: offset, behavior: 'smooth'});
}, {passive: false});
