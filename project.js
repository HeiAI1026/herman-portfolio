const projects = {
  listing: {
    number: "01",
    type: "E-commerce Visuals",
    title: "Amazon Listing Design",
    description: "主图、卖点图、场景图、尺寸图、对比图和完整 Listing 图片系统。",
    media: "assets/optimized/amazon-listing-design.webp",
    format: "Listing image suite",
    focus: "Product selling points",
    galleryTitle: "Listing projects",
    next: "aplus"
  },
  aplus: {
    number: "02",
    type: "Detail Page",
    title: "Amazon A+",
    description: "A+ 模块、品牌故事、产品利益点、对比模块和详情页视觉系统。",
    media: "assets/optimized/amazon-aplus.webp",
    format: "A+ content page",
    focus: "Brand story and modules",
    galleryTitle: "A+ content groups",
    next: "packaging"
  },
  packaging: {
    number: "03",
    type: "Product Presentation",
    title: "Packaging Design",
    description: "从食品、花卉种子到家居与护理，依据品类和包装形态建立清晰、有辨识度的视觉表达。",
    media: "assets/optimized/packaging-design.webp",
    format: "Packaging system",
    focus: "Shelf and e-commerce presence",
    galleryTitle: "Packaging collections",
    next: "identity"
  },
  identity: {
    number: "04",
    type: "Brand System",
    title: "Brand Identity / VI",
    description: "以品牌为单位整理标志版本，并延展色彩、图形与应用概念。14 个品牌视觉系统案例已开放。",
    media: "assets/optimized/brand-identity-vi.webp",
    contain: true,
    format: "Brand identity",
    focus: "VI and visual language",
    galleryTitle: "Brand identities",
    next: "motion"
  },
  motion: {
    number: "05",
    type: "3D / C4D VISUAL LAB",
    title: "3D 视觉",
    description: "从结构、材质到场景，让产品的每一处细节都更有表现力。",
    media: "assets/optimized/3d-c4d-motion.webp",
    format: "3D render and motion",
    focus: "Product scenes",
    galleryTitle: "3D visual collections",
    next: "ai"
  },
  ai: {
    number: "06",
    type: "Video Creation",
    title: "Product Videos / AI Video",
    description: "产品短片、AI 辅助视频概念、动态视觉和营销创意探索。",
    media: "assets/封面/AI Visual -AI Video.mp4",
    video: true,
    format: "Product video and AI video",
    focus: "Motion storytelling",
    galleryTitle: "Product video assets",
    next: "listing"
  }
};

const params = new URLSearchParams(window.location.search);
const key = projects[params.get("case")] ? params.get("case") : "listing";
const project = projects[key];
const next = projects[project.next];
const manifest = window.PORTFOLIO_GROUPS || window.PORTFOLIO_ASSETS || {};
const projectRoot = document.querySelector("[data-project-root]");

projectRoot.dataset.project = key;
document.body.classList.toggle("motion-page", key === "motion");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function assetUrl(value) {
  return encodeURI(value).replaceAll("#", "%23").replaceAll("&", "%26");
}

function isVideo(value) {
  return /\.(mp4|webm|mov)$/i.test(value);
}

function mediaMarkup(item, extraClass = "") {
  const source = item.media || item;
  const url = assetUrl(source);

  if (item.video || isVideo(source)) {
    return `<video class="detail-media ${extraClass}" src="${url}" poster="${url.replace(/\.mp4$/i, ".webp")}" muted loop playsinline controls preload="none" aria-label="产品视频精选"></video>`;
  }

  const contain = item.contain ? "detail-media-contain" : "";
  return `<img class="detail-media ${contain} ${extraClass}" src="${url}" alt="${escapeHtml(item.title)} 作品精选" loading="lazy" decoding="async" />`;
}

function assetTile(path, isFeatured, label) {
  const className = isFeatured ? "asset-tile asset-tile-featured" : "asset-tile";
  const media = isVideo(path)
    ? `<video src="${assetUrl(path)}" poster="${assetUrl(path.replace(/\.mp4$/i, ".webp"))}" preload="none" muted loop playsinline controls aria-label="${escapeHtml(label)}"></video>`
    : `<img src="${assetUrl(path)}" alt="${escapeHtml(label)}" loading="lazy" decoding="async" />`;

  return `<figure class="${className}">${media}</figure>`;
}

function packagingTile(path, className = "") {
  const label = path.split("/").pop().replace(/^\d{2}-?/, "").replace(/\.[^.]+$/, "");
  return `<figure class="packaging-tile ${className}"><img src="${assetUrl(path)}" alt="${escapeHtml(label)}包装设计" loading="lazy" decoding="async" /></figure>`;
}

function renderPackagingGroup(group, groupIndex) {
  const items = group.items || [];
  const isSeeds = group.prefix === "03";
  const feature = isSeeds ? "" : `<div class="packaging-feature">${items.slice(0, 2).map((path) => packagingTile(path)).join("")}</div>`;
  const supporting = isSeeds ? items : items.slice(2);

  return `
    <section class="asset-group packaging-group" data-packaging-category="${group.prefix}" id="project-${String(groupIndex + 1).padStart(3, "0")}">
      <div class="packaging-group-head">
        <span class="packaging-group-index">${String(groupIndex + 1).padStart(2, "0")} / 06</span>
        <div>
          <p class="packaging-group-en">${escapeHtml(group.english)}</p>
          <h3>${escapeHtml(group.name)}</h3>
        </div>
        <p class="packaging-group-description">${escapeHtml(group.description)}</p>
        <span class="packaging-group-count">${items.length} 件作品</span>
      </div>
      ${feature}
      <div class="packaging-grid ${isSeeds ? "packaging-grid-seeds" : ""}">${supporting.map((path) => packagingTile(path)).join("")}</div>
    </section>
  `;
}

const motionCollections = [
  { title: "新品概念", english: "NEW CONCEPTS", description: "从滑板车到生活电器，以精确的建模与材质呈现产品的结构和形态。", feature: "E3-01.webp" },
  { title: "工具产品", english: "POWER TOOLS", description: "以利落的角度、光影和特写，强调工具的力量感与使用细节。", feature: "01 (2).webp" },
  { title: "3C 数码", english: "CONSUMER TECH", description: "围绕数码产品的比例、表面和交互细节，探索从纯净渲染到情境画面。", feature: "POST4a1.webp" },
  { title: "食品包装渲染", english: "FOOD PACKAGING", description: "让包装立体成形，在不同角度中展示图形、材料与产品组合。", feature: "干面-MI-03.webp" },
  { title: "泳池机器人", english: "POOL ROBOTS", description: "把产品造型放入水与光的环境里，连接工业细节和真实使用场景。", feature: "2- (4).webp" },
  { title: "烤箱与空气炸锅", english: "OVENS & AIR FRYERS", description: "用透视、剖面和材质表现，让家电的功能结构更容易被看懂。", feature: "5 (2).webp" },
  { title: "个护与家居包装", english: "LIFESTYLE PACKAGING", description: "结合产品渲染与生活场景，呈现包装进入日常空间后的真实尺度。", feature: "02 (1).webp" },
  { title: "视觉实验", english: "VISUAL EXPLORATIONS", description: "不同材质、灯光和构图的探索，记录 3D 表达的更多可能。", feature: "11.webp" }
];

function motionImage(path, className = "", label = "3D 渲染作品") {
  return `<figure class="motion-image ${className}"><img src="${assetUrl(path)}" alt="${escapeHtml(label)}" loading="lazy" decoding="async" /></figure>`;
}

function renderMotionGroup(group, index) {
  const meta = motionCollections[index] || motionCollections[motionCollections.length - 1];
  const items = [...new Set(group.items || [])];
  const featured = items.find((path) => path.endsWith(`/${meta.feature}`)) || items[0];
  const others = items.filter((path) => path !== featured);
  const hasPortraitPair = index === 7 && others.length > 0;
  const companion = hasPortraitPair ? others[0] : null;
  const remainingItems = hasPortraitPair ? others.slice(1) : others;
  const preview = remainingItems.slice(0, 4);
  const remainder = remainingItems.slice(4);
  const number = String(index + 1).padStart(2, "0");

  return `
    <section class="asset-group motion-group" data-motion-series="${number}" id="project-${String(index + 1).padStart(3, "0")}">
      <div class="motion-group-heading">
        <span class="motion-group-index">${number} <i>/</i> ${String(motionCollections.length).padStart(2, "0")}</span>
        <div><p>${escapeHtml(meta.english)}</p><h3>${escapeHtml(meta.title)}</h3></div>
        <p class="motion-group-description">${escapeHtml(meta.description)}</p>
        <span class="motion-group-count">${items.length} RENDERS</span>
      </div>
      <div class="motion-spotlight">
        ${motionImage(featured, "motion-image-featured", `${meta.title}代表作品`)}
        ${companion ? motionImage(companion, "motion-image-companion", `${meta.title}代表作品 2`) : ""}
        <div class="motion-spotlight-note"><span>SELECTED FRAME / ${number}</span><strong>${escapeHtml(meta.english)}</strong><span>3D · MATERIAL · LIGHT</span></div>
      </div>
      <div class="motion-preview-grid">${preview.map((path, itemIndex) => motionImage(path, "", `${meta.title}渲染作品 ${itemIndex + 2}`)).join("")}</div>
      ${remainder.length ? `<details class="motion-more"><summary><span>查看这一组的全部画面</span><small>+ ${remainder.length} 张</small><i aria-hidden="true">↗</i></summary><div class="motion-full-grid">${remainder.map((path, itemIndex) => motionImage(path, "", `${meta.title}渲染作品 ${itemIndex + 6}`)).join("")}</div></details>` : ""}
    </section>
  `;
}

function motionHeroMarkup() {
  return `
    <div class="motion-hero-grid" aria-hidden="true"></div>
    <div class="motion-hero-inner">
      <div class="motion-hero-copy">
        <a class="motion-back" href="index.html#featured">← 返回精选项目</a>
        <p class="motion-eyebrow"><span></span> HERMAN QC / 3D VISUAL LAB</p>
        <h1>让想象，<br /><em>成为可感知</em><br />的画面。</h1>
        <p class="motion-hero-description">从产品结构到材质光影，从单品渲染到完整场景。用 3D 把设计构想变成有质感、能讲故事的视觉作品。</p>
        <a class="motion-explore" href="#motion-collections"><span aria-hidden="true">↘</span> 探索作品</a>
      </div>
      <div class="motion-hero-visual" aria-label="泳池清洁机器人 3D 渲染作品">
        <span class="motion-orbit motion-orbit-back" aria-hidden="true"></span>
        <div class="motion-hero-image"><img src="${assetUrl(project.media)}" alt="泳池清洁机器人在水面场景中的 3D 渲染" fetchpriority="high" decoding="async" /></div>
        <span class="motion-orbit motion-orbit-front" aria-hidden="true"></span>
        <span class="motion-visual-label">VIRTUAL PRODUCT SPACE <b>↗</b></span>
      </div>
    </div>
    <div class="motion-hero-bottom"><span>MODELLING / MATERIAL / LIGHT / SCENE</span><span>SCROLL TO EXPLORE ↓</span></div>
  `;
}

function initMotionInteraction() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = document.querySelector(".motion-hero");
  if (!hero) return;
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    hero.style.setProperty("--motion-x", `${(x * 18).toFixed(1)}px`);
    hero.style.setProperty("--motion-y", `${(y * 14).toFixed(1)}px`);
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--motion-x", "0px");
    hero.style.setProperty("--motion-y", "0px");
  });
}

function aplusBaseName(path) {
  const file = path.split("/").pop();
  const withoutExt = file.replace(/\.[^.]+$/, "");
  return withoutExt.replace(/(?<=\d)[a-z]$/i, "");
}

function renderAplusItem(item, index) {
  if (item.items.length === 1) {
    return `
      <figure class="aplus-module">
        <img src="${assetUrl(item.items[0])}" alt="A+ 模块 ${index + 1}" loading="${index < 2 ? "eager" : "lazy"}" decoding="async" />
      </figure>
    `;
  }

  const slides = item.items
    .map(
      (path, slideIndex) => `
        <img
          class="${slideIndex === 0 ? "is-active" : ""}"
          src="${assetUrl(path)}"
          alt="A+ 模块 ${item.label}，版本 ${slideIndex + 1} / ${item.items.length}"
          loading="${index < 2 ? "eager" : "lazy"}"
          decoding="async"
          aria-hidden="${slideIndex !== 0}"
        />
      `
    )
    .join("");

  return `
    <figure class="aplus-module aplus-carousel" data-carousel role="group" aria-label="A+ 模块 ${item.label}，${item.items.length} 张轮播图片">
      <div class="aplus-carousel-stage">${slides}</div>
      <button class="aplus-arrow aplus-arrow-prev" type="button" aria-label="上一张 A+ 图片">‹</button>
      <button class="aplus-arrow aplus-arrow-next" type="button" aria-label="下一张 A+ 图片">›</button>
      <span class="aplus-carousel-count" aria-live="polite">01 / ${String(item.items.length).padStart(2, "0")}</span>
    </figure>
  `;
}

function renderAplusGroup(group, groupIndex) {
  const buckets = new Map();

  (group.items || []).forEach((path) => {
    const base = aplusBaseName(path);
    if (!buckets.has(base)) {
      buckets.set(base, []);
    }
    buckets.get(base).push(path);
  });

  const modules = Array.from(buckets.entries()).map(([label, items]) => ({
    label,
    items
  }));

  return `
    <section class="asset-group aplus-group" id="project-${String(groupIndex + 1).padStart(3, "0")}">
      <div class="asset-group-head">
        <span>${String(groupIndex + 1).padStart(2, "0")}</span>
        <h3>${escapeHtml(group.name)}</h3>
        <p>${group.items.length} assets</p>
      </div>
      <div class="aplus-stack">${modules.map(renderAplusItem).join("")}</div>
    </section>
  `;
}

function initCarousels() {
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll(".aplus-carousel-stage img"));
    const prev = carousel.querySelector(".aplus-arrow-prev");
    const nextButton = carousel.querySelector(".aplus-arrow-next");
    const counter = carousel.querySelector(".aplus-carousel-count");
    let current = 0;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }

    prev?.addEventListener("click", () => show(current - 1));
    nextButton?.addEventListener("click", () => show(current + 1));

    if (slides.length > 1) {
      window.setInterval(() => show(current + 1), 3600);
    }
  });
}

function renderGallery(groups) {
  if (!groups || !groups.length) {
    return `<p class="empty-gallery">Assets for this project will be added soon.</p>`;
  }

  if (key === "aplus") {
    return groups.map(renderAplusGroup).join("");
  }

  if (key === "packaging") {
    return groups.map(renderPackagingGroup).join("");
  }

  if (key === "motion") {
    const index = groups.map((group, groupIndex) => `<a href="#project-${String(groupIndex + 1).padStart(3, "0")}"><span>${String(groupIndex + 1).padStart(2, "0")}</span>${escapeHtml(motionCollections[groupIndex]?.title || group.name)}<i aria-hidden="true">↗</i></a>`).join("");
    return `<nav class="motion-index" aria-label="3D 作品分类">${index}</nav>${groups.map(renderMotionGroup).join("")}`;
  }

  return groups
    .map((group, groupIndex) => {
      const items = group.items || [];
      const visibleItems = items.map((item, itemIndex) => assetTile(item, groupIndex === 0 && itemIndex === 0, `${group.name} · ${project.title} 作品 ${itemIndex + 1}`)).join("");

      return `
        <section class="asset-group" id="project-${String(groupIndex + 1).padStart(3, "0")}">
          <div class="asset-group-head">
            <span>${String(groupIndex + 1).padStart(2, "0")}</span>
            <h3>${escapeHtml(group.name)}</h3>
            <p>${items.length} assets</p>
          </div>
          <div class="asset-grid">${visibleItems}</div>
          ${group.href ? `<a class="asset-group-cta" href="${group.href}">查看 ${escapeHtml(group.name)} 品牌视觉系统 <span aria-hidden="true">↗</span></a>` : ""}
        </section>
      `;
    })
    .join("");
}

document.querySelector('meta[name="description"]').content = project.description;
document.title = `${project.title} | Herman QC`;
document.querySelector("[data-project-number]").textContent = project.number;
document.querySelector("[data-project-type]").textContent = project.type;
document.querySelector("[data-project-title]").textContent = project.title;
document.querySelector("[data-project-description]").textContent = project.description;
document.querySelector("[data-gallery-title]").textContent = project.galleryTitle;
document.querySelector("[data-project-media]").innerHTML = mediaMarkup(project);
document.querySelector("[data-project-gallery]").innerHTML = renderGallery(manifest[key]);
if (key === "motion") {
  const hero = document.querySelector(".project-hero");
  hero.classList.add("motion-hero");
  hero.innerHTML = motionHeroMarkup();
  const gallery = document.querySelector(".project-gallery");
  gallery.id = "motion-collections";
  gallery.querySelector(".project-gallery-heading").innerHTML = `<p class="motion-gallery-kicker">THE COLLECTION / 01—08</p><h2>从造型，到场景。<br /><span>让产品拥有自己的空间。</span></h2><p class="motion-gallery-intro">精选八组 3D 视觉作品。选择一个方向，进入画面。</p>`;
  initMotionInteraction();
}
initCarousels();

if (/^#project-\d{3}$/.test(window.location.hash)) {
  window.addEventListener("pageshow", () => {
    window.requestAnimationFrame(() => {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }, { once: true });
}

const nextLink = document.querySelector("[data-next-project]");
nextLink.href = `project.html?case=${project.next}`;
nextLink.querySelector("strong").textContent = next.title;


if (key === 'ai') {
  const lead = document.querySelector('[data-project-media] video');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let preview = !motion.matches && !navigator.connection?.saveData;
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) target.pause();
      else if (target === lead && preview) {
        preview = false;
        target.play().catch(() => {});
      }
    }
  });
  document.querySelectorAll('main video').forEach(video => {
    observer.observe(video);
    video.addEventListener('play', () => {
      document.querySelectorAll('main video').forEach(other => {
        if (other !== video) other.pause();
      });
    });
  });
}
