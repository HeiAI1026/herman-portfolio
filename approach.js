(() => {
  const section = document.querySelector('.approach');
  if (!section) return;

  const tabs = [...section.querySelectorAll('[data-approach-step]')];
  const panels = [...section.querySelectorAll('[data-approach-panel]')];
  const count = section.querySelector('[data-approach-count]');

  function activate(index, focus = false) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel, position) => {
      const active = position === index;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', String(!active));
    });

    count.textContent = `${String(index + 1).padStart(2, '0')} / 03`;
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let next;
      if (event.key in keys) next = (index + keys[event.key] + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      activate(next, true);
    });
  });
})();
