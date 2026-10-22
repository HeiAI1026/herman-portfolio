const aplusModules = {
  "01": { title: "场景开篇", desktop: "assets/Amazon A+/001-Electric Scooter E3/PA+_01.webp", mobile: "assets/e3-case/MA+_01.webp" },
  "03": { title: "功能总览", desktop: "assets/Amazon A+/001-Electric Scooter E3/PA+_03.webp", mobile: "assets/e3-case/MA+_03.webp" },
  "06": { title: "折叠收纳", desktop: "assets/Amazon A+/001-Electric Scooter E3/PA+_06.webp", mobile: "assets/e3-case/MA+_06.webp" },
  "08": { title: "轮胎对比", desktop: "assets/Amazon A+/001-Electric Scooter E3/PA+_08.webp", mobile: "assets/e3-case/MA+_08.webp" }
};

const desktopImage = document.querySelector("[data-aplus-desktop]");
const mobileImage = document.querySelector("[data-aplus-mobile]");

document.querySelectorAll("[data-module]").forEach((button) => {
  button.addEventListener("click", () => {
    const module = aplusModules[button.dataset.module];
    if (!module || !desktopImage || !mobileImage) return;

    document.querySelectorAll("[data-module]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    desktopImage.src = module.desktop;
    mobileImage.src = module.mobile;
    desktopImage.alt = `E3 高级 A+ ${module.title}桌面端画面`;
    mobileImage.alt = `E3 高级 A+ ${module.title}移动端画面`;
  });
});

const e3Assets = window.COMPLETE_PROJECT_ASSETS?.a02;
const e3Series = document.querySelector('[data-aplus-series]');
if (e3Assets && e3Series) {
  window.AplusVariants.render(
    e3Series,
    e3Assets.aplus,
    e3Assets.dimensions,
    (file) => `${encodeURI(file).replaceAll('#', '%23')}?v=${e3Assets.revision}`,
    'E3'
  );
}
