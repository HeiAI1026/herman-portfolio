(() => {
  const carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector("[data-carousel-track]");
  const slides = [...carousel.querySelectorAll("[data-slide]")];
  const prev = carousel.querySelector("[data-carousel-prev]");
  const next = carousel.querySelector("[data-carousel-next]");
  const pagination = carousel.querySelector("[data-carousel-pagination]");
  const count = carousel.querySelector("[data-carousel-count]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = carousel.querySelector('[data-pause]');
  let paused = false;
  toggle.hidden = reducedMotion.matches;
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? '继续轮播' : '暂停轮播';
    restart();
  });
  reducedMotion.addEventListener('change', () => { toggle.hidden = reducedMotion.matches; });
  let current = 0;
  let timer = 0;
  let isInView = false;
  let isInteracting = false;
  let touchStartX = null;
  let suppressClick = false;

  function render() {
    track.style.transform = `translateX(-${current * 100}%)`;
    slides.forEach((slide, index) => {
      const active = index === current;
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
    });
    [...pagination.children].forEach((dot, index) => {
      dot.setAttribute("aria-current", String(index === current));
    });
    count.innerHTML = `${String(current + 1).padStart(2, "0")} <i>/</i> ${String(slides.length).padStart(2, "0")}`;
    if (!isInView) return;
    const image = slides[(current + 1) % slides.length].querySelector("img");
    if (image) image.loading = "eager";
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    render();
    restart();
  }

  function stop() {
    window.clearInterval(timer);
    timer = 0;
  }

  function restart() {
    stop();
    if (paused || reducedMotion.matches || !isInView || isInteracting || document.hidden) return;
    timer = window.setInterval(() => goTo(current + 1), 7500);
  }

  slides.forEach((slide, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `跳转到项目 ${index + 1}：${slide.getAttribute("aria-label").split("，")[1]}`);
    dot.addEventListener("click", () => goTo(index));
    pagination.append(dot);
  });

  prev.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));
  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      goTo(current + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  carousel.addEventListener("pointerenter", () => { isInteracting = true; stop(); });
  carousel.addEventListener("pointerleave", () => { isInteracting = false; restart(); });
  carousel.addEventListener("focusin", () => { isInteracting = true; stop(); });
  carousel.addEventListener("focusout", () => {
    if (!carousel.contains(document.activeElement)) { isInteracting = false; restart(); }
  });
  carousel.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0]?.clientX ?? null;
    isInteracting = true;
    stop();
  }, { passive: true });
  carousel.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const difference = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    touchStartX = null;
    if (Math.abs(difference) > 45) {
      suppressClick = true;
      goTo(current + (difference < 0 ? 1 : -1));
      window.setTimeout(() => { suppressClick = false; }, 400);
    }
    isInteracting = false;
    restart();
  }, { passive: true });
  carousel.addEventListener("click", (event) => {
    if (suppressClick) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  document.addEventListener("visibilitychange", restart);
  reducedMotion.addEventListener("change", restart);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      restart();
    }, { threshold: .3 }).observe(carousel);
  } else {
    isInView = true;
  }
  render();
  restart();
})();
