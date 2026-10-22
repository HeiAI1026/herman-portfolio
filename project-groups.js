(() => {
  const assets = window.PORTFOLIO_ASSETS || {};
  const packagingCategories = {
    "01": { name: "面食与速食包装", english: "NOODLES & INSTANT FOOD", description: "从盒装、袋装到杯碗装，用同一套视觉语言连接不同口味与包装形态。" },
    "02": { name: "食品与营养包装", english: "FOOD & NUTRITION", description: "以清晰的产品信息和鲜明的口味识别，建立适合货架与电商的包装表达。" },
    "03": { name: "花卉种子包装", english: "FLOWER SEEDS", description: "让花卉摄影成为主角，让系列信息在丰富色彩中保持一致。" },
    "04": { name: "家居清洁包装", english: "HOME & CLEANING", description: "针对清洁、除湿与香氛等产品，用直观的品类信息建立购买识别。" },
    "05": { name: "个人护理包装", english: "PERSONAL CARE", description: "在成分、使用场景与日常质感之间，寻找简洁而有辨识度的呈现。" },
    "06": { name: "健康食品包装", english: "WELLNESS FOOD", description: "以清楚的产品名称和轻盈的视觉节奏，传达健康食品的核心信息。" }
  };

  const packagingBuckets = new Map();
  for (const path of assets.packaging?.[0]?.items || []) {
    const filename = path.split("/").pop();
    const prefix = filename.match(/^(\d{2})/)?.[1] || "other";
    if (!packagingBuckets.has(prefix)) packagingBuckets.set(prefix, []);
    packagingBuckets.get(prefix).push(path);
  }

  const packaging = Array.from(packagingBuckets, ([prefix, items]) => ({
    prefix,
    ...(packagingCategories[prefix] || { name: "其他包装", english: "OTHER PACKAGING", description: "" }),
    items
  }));

  const videos = (assets.ai?.[0]?.items || []).map((path) => ({
    name: path.split("/").pop().replace(/\.[^.]+$/, ""),
    items: [path]
  }));

  const identityNames = [
    "Hydrus", "Groundio", "Heal Spot", "W&E Choice", "W&E Mart", "Wellnex",
    "SpiceLand", "GesnudLife", "Monk's Delight", "OLLYN", "OCCHI", "Temimar",
    "TROOZY", "Aevorin"
  ];
  const identitySlugs = {
    Hydrus: "hydrus", Groundio: "groundio", "Heal Spot": "healspot", Temimar: "temimar",
    "W&E Choice": "wechoice", "W&E Mart": "wemart", Wellnex: "wellnex",
    SpiceLand: "spiceland", GesnudLife: "gesnudlife", "Monk's Delight": "monksdelight",
    OLLYN: "ollyn", OCCHI: "occhi", TROOZY: "troozy", Aevorin: "aevorin"
  };
  const identityAssets = assets.identity?.[0]?.items || [];
  const identityGroups = identityNames.map((name, index) => ({
    name,
    items: identityAssets.slice(index * 3, index * 3 + 3),
    href: identitySlugs[name] ? `brand-case.html?brand=${identitySlugs[name]}` : null
  }));
  const selectedNames = ["Hydrus", "Groundio", "Heal Spot", "Temimar"];
  const identity = [
    ...selectedNames.map((name) => identityGroups.find((group) => group.name === name)),
    ...identityGroups.filter((group) => !selectedNames.includes(group.name))
  ];

  window.PORTFOLIO_GROUPS = {
    ...assets,
    packaging,
    identity,
    ai: videos
  };
})();
