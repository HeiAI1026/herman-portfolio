/* A visual watermark for portfolio media. Original files remain unchanged. */
(() => {
  const selector = document.body?.classList.contains('home-page')
    ? '#featured img, #featured video'
    : 'main img, main video';
  const marks = new WeakMap();
  const observed = new WeakSet();
  const resizeObserver = new ResizeObserver(() => requestLayout());
  const visibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-visible', entry.isIntersecting));
  });
  let layoutPending = false;

  function requestLayout() {
    if (layoutPending) return;
    layoutPending = true;
    requestAnimationFrame(() => {
      layoutPending = false;
      document.querySelectorAll(selector).forEach(positionMark);
    });
  }

  function positionMark(media) {
    const overlay = marks.get(media);
    if (!overlay || !media.isConnected || !overlay.isConnected) return;
    const parent = media.parentElement;
    const mediaBox = media.getBoundingClientRect();
    const parentBox = parent.getBoundingClientRect();
    const mediaStyle = getComputedStyle(media);
    if (mediaBox.width < 32 || mediaBox.height < 32 ||
        media.getAttribute('aria-hidden') === 'true' ||
        mediaStyle.display === 'none' || mediaStyle.visibility === 'hidden') {
      overlay.style.display = 'none';
      return;
    }
    overlay.style.display = 'block';
    overlay.style.left = `${mediaBox.left - parentBox.left - parent.clientLeft}px`;
    overlay.style.top = `${mediaBox.top - parentBox.top - parent.clientTop}px`;
    overlay.style.width = `${mediaBox.width}px`;
    overlay.style.height = `${mediaBox.height}px`;
  }

  function addMark(media) {
    if (marks.has(media) || !media.parentElement) return;
    const parent = media.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    const overlay = document.createElement('span');
    overlay.className = 'hq-watermark-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'hq-watermark-overlay__text';
    label.textContent = 'Herman QC';
    overlay.append(label);
    parent.append(overlay);
    marks.set(media, overlay);
    visibilityObserver.observe(overlay);
    if (!observed.has(media)) { resizeObserver.observe(media); observed.add(media); }
    if (!observed.has(parent)) { resizeObserver.observe(parent); observed.add(parent); }
    positionMark(media);
  }

  function scan(root) {
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.matches(selector)) addMark(root);
    root.querySelectorAll(selector).forEach(addMark);
    requestLayout();
  }

  scan(document.body);
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'attributes') {
        if (marks.has(change.target)) positionMark(change.target);
      } else {
        for (const node of change.addedNodes) scan(node);
      }
    }
  }).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-hidden']
  });
  window.addEventListener('resize', requestLayout, { passive: true });
})();
