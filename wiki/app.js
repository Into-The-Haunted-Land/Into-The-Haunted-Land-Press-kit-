(() => {
  'use strict';
  const data = window.WIKI;
  const reader = window.WikiReader;
  const byId = id => document.getElementById(id);
  const page = byId('page');
  if (!data || !reader) {
    page.textContent = '無法載入 Wiki 資料。請確認網站資料與網頁位於同一個資料夾，然後重新整理。';
    return;
  }
  const shapes = {
    home:'<path d="m3 10 9-7 9 7v10H6V10"/><path d="M10 20v-6h5v6"/>',
    box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12v8M8 5.4l8 4.6"/>',
    skull:'<path d="M5 15c-1-1.1-1.4-2.9-1.4-4.3a8.4 8.4 0 0 1 16.8 0c0 2.6-.8 4.2-3.2 5.5L17 20h-3l-2 1-2-1H7l-.3-3.8Z"/><circle cx="8.7" cy="11.6" r="1.5"/><circle cx="15.3" cy="11.6" r="1.5"/><path d="m11 16 1-2 1 2"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v15l-6 2-6-2-6 2Z"/><path d="M9 3v15m6-13v15"/>',
    car:'<path d="M3 9.5 6.5 6H17l4 4v6H3Z"/><path d="M3.5 10h17M11.5 6v4"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M15 5.5a3 3 0 0 1 0 5.5m2 2a5 5 0 0 1 4 5v2"/>',
    book:'<path d="M3 4.5c3-.7 6.3-.3 9 1.8 2.7-2.1 6-2.5 9-1.8v14c-3-.7-6.3-.3-9 1.8-2.7-2.1-6-2.5-9-1.8Z"/><path d="M12 6.3v14"/>',
    grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><rect x="14" y="14" width="6.5" height="6.5" rx="1"/>',
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5"/>',
    history:'<path d="M4 11a8 8 0 1 1 1.8 6.1M4 5v6h6"/><path d="M12 7v5l3 1.8"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    x:'<path d="m5 5 14 14M19 5 5 19"/>'
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+shapes[name]+'</svg>';
  const catalogs = {
    items: {label:'物品目錄',icon:'box',media:'item',alt:'島嶼地圖、羅盤與音樂盒',desc:'價格、耐久、詛咒與使用條件',unit:'項'},
    monsters: {label:'怪物圖鑑',icon:'skull',media:'monster',alt:'遊戲中的蜘蛛怪物',desc:'辨識特徵、攻擊行為與生存對策',unit:'種'},
    places: {label:'關卡檔案',icon:'map',media:'location',alt:'遺跡房間的枯樹與光影',desc:'房間線索、地點事件與作祟流程',unit:'處'},
    upgrades: {label:'車輛升級',icon:'car',unit:'種'},
    npcs: {label:'NPC 索引',icon:'people',unit:'位'}
  };
  const entriesFor = key => data[key] || [];
  const chapters = data.chapters.filter(chapter => chapter.number > 0);
  const shortTitles=['遊戲概述','核心循環','玩家與合作','探索與環境','時間與危險','物品與詛咒','怪物設計','車輛與升級','經濟與配額','世界觀與主線','關卡與事件','介面與視聽','平衡與待決設計'];
  const summaries=['設計目標與合作體驗','從整備、深入到撤離','生命、耐力、語音與救援','房間、通行、容器與躲藏','日夜、天候、難度與作祟','工具、戰利品與持有效果','感知、狩獵與應對','車上設施、採買與換裝','交易、配額、輪盤與存檔','島嶼、人物與預兆','各地探索、謎題與逃生','鏡頭、教學、音效與街機','數值差異、決策與參考資料'];
  const date = String(data.updated).replaceAll('-','.');
  const intro = data.chapters.find(chapter=>chapter.id==='intro');
  const revision = intro?.sections.find(section=>section.title.includes('修訂紀錄'));
  const revisionRoute = '#/intro'+(revision?'/'+encodeURIComponent(revision.id):'');
  function navLink(route,label,glyph,count) {
    return '<a class="side-link" href="#/'+route+'" data-page="'+route+'">'+icon(glyph)+'<span>'+label+'</span>'+(count===undefined?'':'<span class="nav-count">'+count+'</span>')+'</a>';
  }
  byId('primary-nav').innerHTML = navLink('','百科總覽','grid')+'<p class="side-label">分類索引</p>'+Object.entries(catalogs).map(([key,cat])=>navLink(key,cat.label,cat.icon,entriesFor(key).length)).join('');
  byId('chapter-nav').innerHTML = '<p class="side-label">設計文件</p>'+chapters.map(ch=>'<a class="side-link chapter-short" href="#/'+ch.id+'" data-page="'+ch.id+'"><span class="chapter-no">'+String(ch.number).padStart(2,'0')+'</span>'+esc(shortTitles[ch.number-1]||ch.title)+'</a>').join('');
  byId('side-footer').innerHTML='<a class="revision-link" href="'+revisionRoute+'">'+icon('history')+'修訂紀錄<time datetime="'+esc(data.updated)+'">'+esc(date)+'</time></a>';
  byId('home-crumb').insertAdjacentHTML('afterbegin',icon('book'));
  for(const [id,glyph] of [['menu','menu'],['close-nav','x'],['search-glass','search'],['dialog-glass','search'],['close-search','x']]) byId(id).innerHTML=icon(glyph);

  function catalogCard(key) {
    const cat=catalogs[key];
    return '<a class="catalog-card" href="#/'+key+'"><span class="catalog-image"><img src="media/'+cat.media+'.webp" alt="'+cat.alt+'"></span><span class="catalog-body"><span class="catalog-title"><strong>'+cat.label+'</strong><span class="catalog-size"><b>'+entriesFor(key).length+'</b> '+cat.unit+'</span></span><span class="catalog-desc">'+cat.desc+'</span></span></a>';
  }
  function textCatalog(key) {
    const cat=catalogs[key];
    return '<a class="catalog-text" href="#/'+key+'">'+icon(cat.icon)+'<strong>'+cat.label+'</strong><span class="catalog-size"><b>'+entriesFor(key).length+'</b> '+cat.unit+'</span></a>';
  }
  function home() {
    const tiles=chapters.map(c=>'<a class="chapter-tile" href="#/'+c.id+'"><span class="tile-no">'+String(c.number).padStart(2,'0')+'</span><span><span class="tile-name">'+esc(c.title)+'</span><span class="tile-info">'+esc(summaries[c.number-1]||'')+'</span></span></a>').join('');
    page.innerHTML='<section class="cover" aria-labelledby="cover-title"><img class="cover-photo" src="media/hero.webp" alt="" fetchpriority="high"><div class="cover-copy"><p class="cover-en" lang="en">INTO THE HAUNTED LAND</p><h1 id="cover-title">詭域深行</h1><p class="cover-summary">遊戲設計百科<br>探索遺跡、回收預兆，趕在午夜前撤離。</p><a class="cover-cta" href="#/c1">'+icon('book')+'閱讀遊戲概述</a></div></section>'+
      '<section class="home-section" aria-labelledby="catalog-heading"><div class="section-heading"><h2 id="catalog-heading">資料索引</h2></div><div class="catalog-grid">'+['items','monsters','places'].map(catalogCard).join('')+'</div><div class="catalog-text-grid">'+['upgrades','npcs'].map(textCatalog).join('')+'</div></section>'+
      '<section class="home-section" aria-labelledby="chapters-heading"><div class="section-heading"><h2 id="chapters-heading">設計文件</h2><span class="section-total">共 '+chapters.length+' 章</span></div><div class="home-chapters">'+tiles+'</div></section>';
  }
  const searchDialog=byId('search-dialog');
  const searchInput=byId('search-query');
  const searchResults=byId('suggestions');
  const routeSearch=q=>'#/search?q='+encodeURIComponent(q.trim());
  const searchable=[];
  const fold = value => String(value || '').normalize('NFKC').toLocaleLowerCase('zh-Hant');
  for(const [key,cat] of Object.entries(catalogs)) {
    searchable.push({title:cat.label,group:'分類索引',glyph:cat.icon,href:'#/'+key});
    for(const entry of entriesFor(key)) {
      const context=key==='npcs'?[entry.role,entry.place,entry.service,entry.description,entry.dialogue].join(' '):'';
      searchable.push({title:entry.name,terms:fold(context),group:cat.label,glyph:cat.icon,href:'#/'+key+'?entry='+encodeURIComponent(entry.name)});
    }
  }
  for(const chapter of data.chapters) {
    for(const sec of chapter.sections) searchable.push({title:sec.title||chapter.title,group:chapter.number?'第 '+chapter.number+' 章':'文件資訊',glyph:'book',href:'#/'+chapter.id+(sec.id===chapter.id?'':'/'+encodeURIComponent(sec.id))});
  }
  function suggestions() {
    const q=searchInput.value.trim();
    const words=fold(q).split(/\s+/).filter(Boolean);
    const inName=entry=>words.every(word=>fold(entry.title).includes(word));
    const inContext=entry=>entry.terms&&!inName(entry)&&words.every(word=>(fold(entry.title)+' '+entry.terms).includes(word));
    const matches=words.length?[...searchable.filter(inName),...searchable.filter(inContext)].slice(0,6):Object.entries(catalogs).map(([key,cat])=>({title:cat.label,group:entriesFor(key).length+' '+cat.unit,href:'#/'+key,glyph:cat.icon}));
    searchResults.innerHTML='<h2>'+(q?'相符條目':'分類索引')+'</h2>'+matches.map(entry=>'<a class="suggest-row" href="'+esc(entry.href)+'">'+icon(entry.glyph)+'<span>'+esc(entry.title)+'</span><small>'+esc(entry.group)+'</small></a>').join('')+
      (q&&!matches.length?'<p class="empty">沒有相符條目，可繼續搜尋章節內文。</p>':'')+
      (q?'<a class="suggest-row suggest-all" href="'+esc(routeSearch(q))+'">'+icon('search')+'搜尋「'+esc(q)+'」的全部結果</a>':'');
  }
  function openSearch() {
    closeMenu(false);
    if(searchDialog.open) return;
    searchInput.value='';
    suggestions();
    searchDialog.showModal();
    searchInput.focus();
  }
  byId('open-search').addEventListener('click',openSearch);
  byId('close-search').addEventListener('click',()=>searchDialog.close());
  searchInput.addEventListener('input',suggestions);
  byId('search-form').addEventListener('submit',e=>{
    e.preventDefault();
    if(!searchInput.value.trim()) return;
    searchDialog.close();
    location.hash=routeSearch(searchInput.value);
  });
  searchResults.addEventListener('click',e=>{if(e.target.closest('a')) searchDialog.close()});
  searchDialog.addEventListener('click',e=>{if(e.target===searchDialog){const r=searchDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)searchDialog.close()}});

  const menu=byId('menu');
  const sidebar=byId('sidebar');
  function closeMenu(focus) {
    if(!document.body.classList.contains('nav-open'))return;
    document.body.classList.remove('nav-open');
    menu.setAttribute('aria-expanded','false');
    if(focus) menu.focus();
  }
  menu.addEventListener('click',()=>{
    document.body.classList.add('nav-open');
    menu.setAttribute('aria-expanded','true');
    byId('close-nav').focus();
  });
  byId('close-nav').addEventListener('click',()=>closeMenu(true));
  byId('scrim').addEventListener('click',()=>closeMenu(true));
  sidebar.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu(false)});
  const desktop=matchMedia('(min-width:851px)');
  desktop.addEventListener('change',e=>{if(e.matches)closeMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.body.classList.contains('nav-open')) {closeMenu(true);return}
    if(e.key==='Tab'&&document.body.classList.contains('nav-open')){
      const focusables=[...sidebar.querySelectorAll('a[href],button')];
      if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus()}
      else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();focusables[0].focus()}
    }
    if(searchDialog.open)return;
    const editing=e.target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName);
    if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!editing)){e.preventDefault();openSearch()}
  });
  byId('skip').addEventListener('click',e=>{e.preventDefault();page.focus();page.scrollIntoView()});
  function navigate(){
    if(searchDialog.open)searchDialog.close();
    closeMenu(false);
    const raw=location.hash.slice(1).replace(/^\//,'');
    const sep=raw.indexOf('?');
    const path=sep<0?raw:raw.slice(0,sep);
    const query=new URLSearchParams(sep<0?'':raw.slice(sep+1));
    const [id,rawSection]=path.split('/');
    let section=rawSection;
    try { if(section)section=decodeURIComponent(section) } catch { section='' }
    const chapter=data.chapters.find(ch=>ch.id===id);
    let label='總覽';
    window.scrollTo(0,0);
    if(!id)home();
    else if(chapter){label=chapter.title;reader.renderChapter(page,chapter,section)}
    else if(Object.hasOwn(catalogs,id)){label=catalogs[id].label;reader.renderLibrary(page,id,query)}
    else if(id==='search'){label='搜尋結果';reader.renderSearch(page,query.get('q')||'')}
    else {label='找不到頁面';page.innerHTML='<h1>找不到這個條目</h1><a href="#/">回到百科總覽</a>'}
    byId('current-crumb').textContent=label;
    document.title=label+'｜詭域深行設計 Wiki';
    for(const el of sidebar.querySelectorAll('[data-page]')){if(el.dataset.page===id)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
  }
  window.addEventListener('hashchange',navigate);
  navigate();
})();
