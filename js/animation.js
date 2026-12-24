// Only schedule frames while the canvas is on screen. Reduced motion
// keeps one still frame, refreshed on resize or WebGL restoration.
export function animateVisible(container, renderer, draw, fps = () => 30) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = renderer.domElement;
  let visible = false;
  let lost = false;
  let frame, previous, next;

  function tick(now) {
    if (now >= next - 0.5) {
      const interval = 1000 / fps();
      const dt = previous === undefined ? 0 : Math.min(0.1, (now - previous) / 1000);
      previous = now;
      // Keep fractional deadlines on fast displays without replaying missed frames.
      next = next + interval <= now ? now + interval : next + interval;
      draw(dt);
    }
    if (!motion.matches) frame = requestAnimationFrame(tick);
  }

  function restart() {
    cancelAnimationFrame(frame);
    previous = undefined;
    next = 0;
    if (visible && !document.hidden && !lost) frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    restart();
  });
  const resize = new ResizeObserver(restart);
  const onLoss = () => { lost = true; restart(); };
  const onRestore = () => { lost = false; restart(); };
  observer.observe(container);
  resize.observe(container);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);
  canvas.addEventListener('webglcontextlost', onLoss);
  canvas.addEventListener('webglcontextrestored', onRestore);

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    motion.removeEventListener('change', restart);
    document.removeEventListener('visibilitychange', restart);
    canvas.removeEventListener('webglcontextlost', onLoss);
    canvas.removeEventListener('webglcontextrestored', onRestore);
  };
}
