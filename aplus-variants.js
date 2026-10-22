(() => {
  function group(files) {
    const modules = new Map();
    files.forEach((file) => {
      const stem = file.split('/').pop().replace(/\.[^.]+$/, '');
      const match = stem.match(/^(.*?\d+)([a-z])?$/i);
      const key = match ? match[1] : stem;
      if (!modules.has(key)) modules.set(key, []);
      modules.get(key).push(file);
    });
    return Array.from(modules, ([name, items]) => ({
      name,
      items: items.sort((a, b) => {
        const letter = (file) => file.split('/').pop().replace(/\.[^.]+$/, '').slice(name.length).toLowerCase();
        return letter(a).localeCompare(letter(b));
      })
    }));
  }

  function render(container, files, dimensions, assetUrl, projectName) {
    const modules = group(files);
    const fragment = document.createDocumentFragment();
    modules.forEach((module, moduleIndex) => {
      if (module.items.length === 1) {
        const image = document.createElement('img');
        image.src = assetUrl(module.items[0]);
        image.alt = `${projectName} A+ 模块 ${moduleIndex + 1}`;
        image.loading = moduleIndex < 2 ? 'eager' : 'lazy';
        image.decoding = 'async';
        const size = dimensions[module.items[0]];
        if (size) { image.width = size[0]; image.height = size[1]; }
        fragment.append(image);
        return;
      }

      const carousel = document.createElement('div');
      carousel.className = 'aplus-variant';
      carousel.setAttribute('role', 'group');
      carousel.setAttribute('aria-label', `${projectName} A+ 模块 ${moduleIndex + 1}，${module.items.length} 张轮播图片`);
      const stage = document.createElement('div');
      stage.className = 'aplus-variant-stage';
      module.items.forEach((file, index) => {
        const image = document.createElement('img');
        image.className = `aplus-variant-slide${index === 0 ? ' is-active' : ''}`;
        image.src = assetUrl(file);
        image.alt = `${projectName} A+ 模块 ${moduleIndex + 1}，版本 ${index + 1} / ${module.items.length}`;
        image.loading = moduleIndex < 2 ? 'eager' : 'lazy';
        image.decoding = 'async';
        image.setAttribute('aria-hidden', String(index !== 0));
        const size = dimensions[file];
        if (size) { image.width = size[0]; image.height = size[1]; }
        stage.append(image);
      });
      carousel.append(stage);
      const prev = document.createElement('button');
      prev.className = 'aplus-variant-arrow aplus-variant-prev';
      prev.type = 'button';
      prev.setAttribute('aria-label', `上一张：${projectName} A+ 模块 ${moduleIndex + 1}`);
      prev.textContent = '‹';
      const next = document.createElement('button');
      next.className = 'aplus-variant-arrow aplus-variant-next';
      next.type = 'button';
      next.setAttribute('aria-label', `下一张：${projectName} A+ 模块 ${moduleIndex + 1}`);
      next.textContent = '›';
      const counter = document.createElement('span');
      counter.className = 'aplus-variant-count';
      counter.setAttribute('aria-live', 'polite');
      counter.textContent = `01 / ${String(module.items.length).padStart(2, '0')}`;
      carousel.append(prev, next, counter);
      let current = 0;
      function show(index) {
        current = (index + module.items.length) % module.items.length;
        stage.querySelectorAll('img').forEach((image, imageIndex) => {
          const active = imageIndex === current;
          image.classList.toggle('is-active', active);
          image.setAttribute('aria-hidden', String(!active));
        });
        counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(module.items.length).padStart(2, '0')}`;
      }
      prev.addEventListener('click', () => show(current - 1));
      next.addEventListener('click', () => show(current + 1));
      let startX = null;
      stage.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch') startX = event.clientX; });
      stage.addEventListener('pointerup', (event) => {
        if (startX === null) return;
        const distance = event.clientX - startX;
        startX = null;
        if (Math.abs(distance) > 40) show(current + (distance < 0 ? 1 : -1));
      });
      fragment.append(carousel);
    });
    container.replaceChildren(fragment);
    return modules;
  }

  window.AplusVariants = { group, render };
})();
