(() => {
  const header = document.querySelector('.site-header');
  const nav = header?.querySelector('.main-nav');
  const menuToggle = header?.querySelector('.nav-menu-toggle');
  const more = header?.querySelector('.nav-more');
  const menuRoot = header?.querySelector('[data-project-menu]');
  if (!header || !nav || !menuToggle || !more || !menuRoot) return;

  const categories = [
    { key: 'listing', label: 'Amazon listing' },
    { key: 'packaging', label: '产品包装' },
    { key: 'identity', label: '品牌VI视觉' },
    { key: 'motion', label: '3D视觉' },
    { key: 'ai', label: '产品视频' }
  ];

  for (const category of categories) {
    const groups = window.PORTFOLIO_GROUPS?.[category.key] || [];
    const details = document.createElement('details');
    details.className = 'nav-category';

    const summary = document.createElement('summary');
    summary.textContent = category.label;
    const count = document.createElement('span');
    count.className = 'nav-category__count';
    count.textContent = String(groups.length).padStart(2, '0');
    summary.append(count);
    details.append(summary);

    const projects = document.createElement('div');
    projects.className = 'nav-projects';
    projects.setAttribute('aria-label', `${category.label}项目`);

    const all = document.createElement('a');
    all.className = 'nav-projects__all';
    all.href = `project.html?case=${category.key}`;
    all.textContent = `查看全部 ${category.label}`;
    projects.append(all);

    groups.forEach((group, index) => {
      const link = document.createElement('a');
      link.href = group.href || `project.html?case=${category.key}#project-${String(index + 1).padStart(3, '0')}`;
      link.textContent = group.name;
      projects.append(link);
    });

    details.append(projects);
    menuRoot.append(details);
  }

  const categoryDetails = Array.from(menuRoot.querySelectorAll('.nav-category'));
  categoryDetails.forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open) categoryDetails.forEach((other) => {
        if (other !== details) other.open = false;
      });
    });
  });

  function closeMenu() {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开导航菜单');
    more.open = false;
    categoryDetails.forEach((details) => { details.open = false; });
  }

  menuToggle.addEventListener('click', () => {
    const opening = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', opening);
    menuToggle.setAttribute('aria-expanded', String(opening));
    menuToggle.setAttribute('aria-label', opening ? '关闭导航菜单' : '打开导航菜单');
    if (!opening) closeMenu();
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const wasMobileOpen = nav.classList.contains('is-open');
    const wasOpen = wasMobileOpen || more.open || categoryDetails.some((details) => details.open);
    closeMenu();
    if (wasOpen) (wasMobileOpen ? menuToggle : more.querySelector('summary')).focus();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  }, { passive: true });
})();
