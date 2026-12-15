(() => {
  const studies = window.CASE_STUDIES;
  const assets = window.COMPLETE_PROJECT_ASSETS;
  const requested = new URLSearchParams(location.search).get('project');
  if (requested === 'a02') {
    loadE3Case();
    return;
  }
  const id = studies[requested] && assets[requested] ? requested : 'a01';
  const p = studies[id], a = assets[id];
  const number = id.slice(1);
  document.body.dataset.project = id;
  document.documentElement.style.setProperty('--accent',p.colors[0]);
  document.title = `${p.name} · Amazon Listing 与 A+ 设计 | Herman QC`;
  document.querySelector('meta[name="description"]').content = p.summary;
  const text = (selector,value) => { document.querySelector(selector).textContent = value; };
  const url = file => `${encodeURI(file).replaceAll('#','%23')}?v=${a.revision}`;
  function setImage(img,file,alt) {
    img.src=url(file); img.alt=alt; img.decoding='async';
    const size=a.dimensions[file]; if(size){img.width=size[0];img.height=size[1];}
  }
  text('[data-index]',`SELECTED CASE STUDY / ${number} — 09`);
  text('[data-kind]',p.kind);text('[data-title]',p.title);text('[data-brand]',p.brand);
  text('[data-summary]',p.summary);text('[data-name]',`${p.brand} / ${p.name}`);
  const title=document.querySelector('#case-title');
  title.append(document.createTextNode(p.headline[0]),document.createElement('br'));
  const emphasis=document.createElement('span');emphasis.textContent=p.headline[1];title.append(emphasis);
  const fields={'context-title':'contextTitle',context:'context',challenge:'challenge',approach:'approach','listing-title':'listingTitle','listing-text':'listingText','aplus-title':'aplusTitle','aplus-text':'aplusText','story-title':'storyTitle',story:'story',craft:'craft',result:'result'};
  for(const [key,field] of Object.entries(fields))text(`[data-${key}]`,p[field]);
  text('[data-count]',`1 张主图 / ${a.listing.length} 张卖点图 / ${a.aplus.length} 张 A+`);
  text('[data-brief]',`视觉设计师 · 1 张主图 / ${a.listing.length} 张卖点图 / ${a.aplus.length} 张 A+`);
  text('[data-delivery]',`本页呈现 1 张商品主图、${a.listing.length} 张 Listing 卖点图与 ${a.aplus.length} 张 A+ 内容。`);
  text('[data-listing-count]',`${String(a.listing.length).padStart(2,'0')} IMAGES / 完整画幅`);
  const aplusModules = window.AplusVariants.group(a.aplus);
  text('[data-aplus-count]',`COMPLETE A+ SERIES / ${aplusModules.length} 个模块 · ${a.aplus.length} 张画面`);
  setImage(document.querySelector('[data-main]'),a.aplus[0],`${p.name} A+ 开篇视觉`);
  setImage(document.querySelector('[data-main-study]'),a.main,`${p.name}产品与配件主图`);
  text('[data-main-size]',`${a.dimensions[a.main].join(' × ')} / PRODUCT VIEW`);
  setImage(document.querySelector('[data-focus]'),a.listing[p.focus],`${p.name} — ${p.labels[p.focus]}`);
  setImage(document.querySelector('[data-story-image]'),a.aplus[p.storyIndex],`${p.name}品牌与场景延展`);
  p.decisions.forEach(([heading,description],index)=>{
    const li=document.createElement('li'),num=document.createElement('span'),content=document.createElement('div'),h=document.createElement('h3'),body=document.createElement('p');
    num.textContent=`0${index+1}`;h.textContent=heading;body.textContent=description;content.append(h,body);li.append(num,content);document.querySelector('[data-decisions]').append(li);
  });
  p.colors.forEach((color,index)=>{const item=document.createElement('div'),swatch=document.createElement('i'),label=document.createElement('span');swatch.style.background=color;label.textContent=p.palette[index];item.append(swatch,label);document.querySelector('[data-palette]').append(item);});
  function gallery(target,files,labels,prefix){
    files.forEach((file,index)=>{const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption'),num=document.createElement('span');
      img.loading='lazy';setImage(img,file,`${p.name} — ${labels?.[index] || `${prefix} 模块 ${index+1}`}`);
      num.textContent=String(index+1).padStart(2,'0');caption.append(num,document.createTextNode(labels?.[index]||`${prefix} / 完整模块`));figure.append(img,caption);document.querySelector(target).append(figure);
    });
  }
  gallery('[data-listing]',a.listing,p.labels,'LISTING');
  window.AplusVariants.render(document.querySelector('[data-aplus]'),a.aplus,a.dimensions,url,p.name);
  const nextNum=Number(number)%9+1,nextId=`a${String(nextNum).padStart(2,'0')}`,next=document.querySelector('[data-next]');
  next.href=`complete-case.html?project=${nextId}`;
  next.textContent=`${nextId==='a02'?'AOTOS E3':studies[nextId].title} ↗`;

  async function loadE3Case() {
    try {
      const response = await fetch('case-views/a02.html?v=1215');
      if (!response.ok) throw new Error(`E3 case view: ${response.status}`);
      const view = new DOMParser().parseFromString(await response.text(), 'text/html');
      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = 'e3-case.css?v=2';
      await new Promise((resolve, reject) => {
        stylesheet.onload = resolve;
        stylesheet.onerror = reject;
        document.head.insertBefore(stylesheet, document.querySelector('link[href^="header-align.css"]'));
      });

      document.title = view.title;
      document.querySelector('meta[name="description"]').content = view.querySelector('meta[name="description"]').content;
      document.querySelector('meta[name="theme-color"]').content = '#090f1a';
      document.querySelector('link[href^="complete-case.css"]').disabled = true;
      document.body.replaceWith(document.importNode(view.body, true));
      document.documentElement.classList.remove('case-view-loading');

      const script = document.createElement('script');
      script.src = 'e3-case.js?v=3';
      document.body.append(script);
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } catch (error) {
      console.error('Unable to load the E3 case view.', error);
      document.title = '案例暂时无法加载 | Herman QC';
      document.body.innerHTML = '<main class="shell" style="padding:8rem 1rem"><h1>案例暂时无法加载</h1><p><a href="index.html#featured">返回作品首页</a></p></main>';
      document.documentElement.classList.remove('case-view-loading');
    }
  }
})();
