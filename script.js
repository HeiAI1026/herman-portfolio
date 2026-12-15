const header = document.querySelector("[data-header]");
const revealTargets = document.querySelectorAll(".featured-work__topline, .featured-work__heading, .featured-carousel, .approach__topline, .approach__eyebrow, .approach__copy h2, .approach__intro, .approach__steps, .approach__visual, .approach__link, .section-heading, .about-visual, .about-text, .contact");
const hero = document.querySelector(".hero-immersive");
const featuredSection = document.querySelector(".featured-work");
const aboutSection = document.querySelector(".about");
const contactSection = document.querySelector(".contact");
const heroStage = document.querySelector(".hero-figure-stage");
const orbitLine = heroStage?.querySelector(".hero-orbit-line");
const orbitLineFront = heroStage?.querySelector(".hero-orbit-line--front");

function updateHeader() {
  const scrolled = window.scrollY > 24;
  const darkEdge = contactSection || aboutSection || featuredSection;
  const overDark = darkEdge && darkEdge.getBoundingClientRect().bottom > 80;
  header?.classList.toggle("is-on-dark", Boolean(scrolled && overDark));
  header?.classList.toggle("is-scrolled", Boolean(scrolled && !overDark));
}

function setupReveal() {
  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
  );

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    observer.observe(target);
  });
}

updateHeader();
setupReveal();

if (hero && window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  let frame = 0;

  hero.addEventListener("pointermove", (event) => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
      hero.style.setProperty("--look-x", `${(-x * 7).toFixed(1)}px`);
      hero.style.setProperty("--look-y", `${(-y * 5).toFixed(1)}px`);
      hero.style.setProperty("--character-x", `${(x * 14).toFixed(1)}px`);
      hero.style.setProperty("--character-turn", `${(-x * 4).toFixed(2)}deg`);
      hero.style.setProperty("--character-tilt", `${(x * 0.7).toFixed(2)}deg`);
      const compact = window.innerWidth <= 900;
      hero.style.setProperty("--tools-x", `${(x * (compact ? 8 : 18)).toFixed(1)}px`);
      hero.style.setProperty("--tools-y", `${(y * (compact ? 8 : 20)).toFixed(1)}px`);
      frame = 0;
    });
  });

  hero.addEventListener("pointerleave", () => {
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    ["--look-x", "--look-y", "--character-x", "--character-turn", "--character-tilt", "--tools-x", "--tools-y"].forEach((name) => {
      hero.style.removeProperty(name);
    });
  });
}

if (heroStage && orbitLine && orbitLineFront) {
  const orbitPathsBack = orbitLine.querySelectorAll("path");
  const orbitPathsFront = orbitLineFront.querySelectorAll("path");
  const orbitIcons = ["ps", "ai", "c4d", "aigc", "pr"].map((name) => heroStage.querySelector(`.hero-tool--${name}`));
  const orbitTools = heroStage.querySelector(".hero-tools");
  const orbitToolsBack = heroStage.querySelector(".hero-tools-back");

  if (orbitTools && orbitToolsBack && orbitIcons.every(Boolean)) {
    const startingAngles = [-135, -63, 9, 81, 153].map((angle) => angle * Math.PI / 180);
    const fullTurn = Math.PI * 2;
    const orbitDuration = 34000;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let elapsed = 0, previous = 0;
    let geometry;
    let orbitFrame = 0;

    function placeIcons(now) {
      if (!geometry) return;
      const angleShift = reducedMotion ? 0 : elapsed / orbitDuration * fullTurn;
      orbitIcons.forEach((icon, index) => {
        const angle = startingAngles[index] + angleShift;
        const depth = Math.sin(angle);
        const layer = depth < 0 ? orbitToolsBack : orbitTools;
        if (icon.parentElement !== layer) layer.appendChild(icon);
        const x = geometry.cx + geometry.rx * Math.cos(angle);
        const y = geometry.cy + geometry.tilt * Math.cos(angle) + geometry.ry * depth;
        const scale = .91 + depth * .16;
        icon.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${-9 * Math.cos(angle)}deg)`;
        icon.style.opacity = (.82 + depth * .18).toFixed(3);
      });
    }

    function orbitalArc(start, end) {
      const steps = 48;
      const points = [];
      for (let step = 0; step <= steps; step += 1) {
        const angle = start + (end - start) * step / steps;
        const x = geometry.cx + geometry.rx * Math.cos(angle);
        const y = geometry.cy + geometry.tilt * Math.cos(angle) + geometry.ry * Math.sin(angle);
        points.push(`${step ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`);
      }
      return points.join(" ");
    }

    function measureOrbit() {
      const stage = heroStage.getBoundingClientRect();
      if (!stage.width || !stage.height) return;

      const narrow = window.innerWidth <= 900;
      const iconRadius = Math.max(...orbitIcons.map((icon) => icon.offsetWidth)) / 2;
      const pointerRange = narrow ? 8 : 18;
      const safeLeft = iconRadius * 1.12 + pointerRange + 12;
      const safeRight = document.documentElement.clientWidth - safeLeft;
      const cx = stage.width * .715;
      const centerOnScreen = stage.left + cx;
      const rx = Math.max(34, Math.min(stage.width * (narrow ? .25 : .26), centerOnScreen - safeLeft, safeRight - centerOnScreen));
      const cy = stage.height * (narrow ? .56 : .57);
      const ry = stage.height * (narrow ? .14 : .15);
      geometry = { cx, cy, rx, ry, tilt: -rx * .16 };

      orbitLine.setAttribute("viewBox", `0 0 ${stage.width} ${stage.height}`);
      orbitLineFront.setAttribute("viewBox", `0 0 ${stage.width} ${stage.height}`);
      const backArc = orbitalArc(Math.PI, fullTurn);
      const frontArc = orbitalArc(0, Math.PI);
      orbitPathsBack.forEach((segment) => segment.setAttribute("d", backArc));
      orbitPathsFront.forEach((segment) => segment.setAttribute("d", frontArc));
      orbitTools.classList.add("is-orbiting");
      orbitToolsBack.classList.add("is-orbiting");
      placeIcons(performance.now());
    }

    function animateOrbit(now) {
      if (previous) elapsed += Math.min(now - previous, 50);
      previous = now;
      placeIcons(now);
      orbitFrame = window.requestAnimationFrame(animateOrbit);
    }

    window.requestAnimationFrame(measureOrbit);
    window.addEventListener("resize", measureOrbit, { passive: true });

    if (!reducedMotion) {
      if ("IntersectionObserver" in window) {
        const orbitObserver = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting && !orbitFrame) orbitFrame = window.requestAnimationFrame(animateOrbit);
          if (!entry.isIntersecting && orbitFrame) {
            window.cancelAnimationFrame(orbitFrame);
            orbitFrame = 0;
          }
        });
        orbitObserver.observe(heroStage);
      } else {
        orbitFrame = window.requestAnimationFrame(animateOrbit);
      }
    }
  }
}

const featuredCover = featuredSection?.querySelector(".featured-work__cover");
if (featuredSection && featuredCover && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  let featureFrame = 0;

  function updateFeaturedMotion() {
    if (featureFrame) return;
    featureFrame = window.requestAnimationFrame(() => {
      const bounds = featuredSection.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
      featuredCover.style.setProperty("--featured-shift", `${((progress - .5) * 24).toFixed(1)}px`);
      featureFrame = 0;
    });
  }

  updateFeaturedMotion();
  window.addEventListener("scroll", updateFeaturedMotion, { passive: true });
  window.addEventListener("resize", updateFeaturedMotion, { passive: true });
}

window.addEventListener("scroll", updateHeader, { passive: true });

const wechatCopyButton = document.querySelector("[data-copy-wechat]");
if (wechatCopyButton) {
  const feedback = wechatCopyButton.querySelector("[data-copy-feedback]");
  const initialFeedback = feedback.innerHTML;
  let feedbackTimer;

  wechatCopyButton.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText("HeiAI1026");
      copied = true;
    } catch {
      const input = document.createElement("textarea");
      input.value = "HeiAI1026";
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.append(input);
      input.select();
      copied = document.execCommand("copy");
      input.remove();
    }

    feedback.textContent = copied ? "已复制微信号 ✓" : "复制失败，请手动选择微信号";
    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => { feedback.innerHTML = initialFeedback; }, 2800);
  });
}
