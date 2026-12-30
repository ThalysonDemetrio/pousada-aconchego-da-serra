
/**
 * Conduz a cena da igreja: a rolagem (0 a 1) move o tempo das animações de motion.css, com amortecimento
 * para os saltos da rodinha do mouse virarem movimento contínuo.
 */
export function setupChurch() {
  const scene = document.querySelector(".church");
  const stage = scene.querySelector(".church__stage");
  // O dedo já rola de forma contínua: amortecer muito faria a cena parecer atrasada
  const smoothing = window.matchMedia("(pointer: coarse)").matches ? 50 : 130;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  /** @type {Animation[]} */
  let animations = [];
  let current = 0;
  let last = 0;
  let frame = 0;

  const target = () => {
    const { top, height } = scene.getBoundingClientRect();
    return Math.min(1, Math.max(0, -top / (height - stage.offsetHeight)));
  };
  const paint = (progress) => {
    current = progress;
    for (const animation of animations) animation.currentTime = progress * 1000;
  };
  const step = (now) => {
    const gap = target() - current;
    // Limita o intervalo para um quadro atrasado não virar um salto
    const elapsed = Math.min(now - last, 50);
    last = now;
    if (Math.abs(gap) < 0.0002) {
      paint(current + gap);
      frame = 0;
      return;
    }
    paint(current + gap * (1 - Math.exp(-elapsed / smoothing)));
    frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame || reducedMotion.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  new IntersectionObserver(([{ isIntersecting }]) => {
    animations = scene.getAnimations({ subtree: true });
    if (isIntersecting) {
      window.addEventListener("scroll", wake, { passive: true });
      wake();
    } else {
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
      frame = 0;
      paint(target());
    }
  }).observe(scene);

  // Decodifica a foto antes de a cena chegar, para não travar na primeira passagem
  const photo = scene.querySelector("img");
  new IntersectionObserver(([{ isIntersecting }], observer) => {
    if (!isIntersecting) return;
    observer.disconnect();
    photo.loading = "eager";
    photo.decode().catch(() => {});
  }, { rootMargin: "150% 0px" }).observe(scene);
}
