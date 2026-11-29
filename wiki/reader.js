(() => {
  "use strict";

  const libraries = {
    items: {
      title: "物品", chapter: "c6", unit: "件",
      columns: [["price", "標價"], ["sell", "回收"], ["difficulty", "最低難度"]],
      fields: [["price", "標價"], ["sell", "回收"], ["durability", "耐久"], ["count", "次數／數量"], ["difficulty", "最低難度"], ["distortion", "最低扭曲"]],
      sorts: [["price", "標價"], ["sell", "回收"], ["difficulty", "最低難度"], ["distortion", "最低扭曲"]]
    },
    monsters: { title: "怪物", chapter: "c7", unit: "筆", columns: [], fields: [], sorts: [] },
    places: { title: "地點", chapter: "c11", unit: "處", columns: [], fields: [], sorts: [] },
    upgrades: {
      title: "車輛升級", chapter: "c8", unit: "項",
      columns: [["slot", "部位"], ["price", "價格"], ["status", "狀態"], ["purchaseSetting", "購買設定"]],
      fields: [["slot", "安裝部位"], ["price", "價格"], ["status", "狀態"], ["purchaseSetting", "購買設定"]],
      sorts: [["price", "價格"]],
      filters: [["status", "group", "狀態", "所有狀態"], ["purchaseSetting", "purchase", "購買設定", "所有購買設定"]]
    },
    npcs: {
      title: "NPC", indexTitle: "NPC 索引", chapter: "c10", unit: "位",
      columns: [], fields: [["role", "角色類別"], ["place", "所在地點"]], sorts: [],
      filters: [["role", "role", "角色類別", "所有類別"], ["place", "place", "所在地點", "所有地點"]]
    }
  };
  const monsterPhotos = {
    "漂浮的女孩": ["floating-girl", "漂浮的女孩的遊戲畫面"],
    "殘渣": ["remains", "殘渣的遊戲畫面"],
    "女主人": ["hostess", "女主人的遊戲畫面"],
    "影人": ["shadowman", "影人的遊戲畫面"],
    "蜘蛛": ["spider", "蜘蛛的遊戲畫面"],
    "不明之物": ["unknown-thing", "不明之物的遊戲畫面"],
    "病人": ["patient", "病人的遊戲畫面"],
    "醫生": ["doctor", "醫生的遊戲畫面"],
    "鏡像": ["mirror-image", "鏡像複製玩家外觀時的一種樣貌"],
    "寄生蟲": ["parasite", "寄生蟲伸長脖子時的樣貌"]
  };
  const sortedNames = new Intl.Collator("zh-Hant", { numeric: true });
  const data = () => window.WIKI || {};
  const chapters = () => data().chapters || [];
  const records = type => data()[type] || [];
  const present = value => value !== undefined && value !== null && String(value).trim() !== "";
  const normalize = value => String(value ?? "").normalize("NFKC").toLocaleLowerCase("zh-Hant").replace(/\s+/g, " ").trim();
  const tokens = query => normalize(query).split(" ").filter(Boolean);
  const matches = (source, words) => words.every(word => source.includes(word));
  const sourceText = row => normalize(Object.values(row).filter(present).join(" "));
  const chapterLabel = chapter => Number(chapter.number) > 0 ? "第 " + chapter.number + " 章" : "文件資訊";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function link(text, href, className) {
    const node = el("a", className, text);
    node.setAttribute("href", href);
    return node;
  }

  function route(id, params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (present(value)) query.set(key, value);
    }
    return "#/" + id + (query.size ? "?" + query : "");
  }

  function chapterRoute(chapter, section) {
    return route(chapter.id + (section && section.id !== chapter.id ? "/" + encodeURIComponent(section.id) : ""));
  }

  function findSource(type, row) {
    const list = chapters();
    const chapter = list.find(ch => ch.sections.some(section => section.id === row.sectionId)) ||
      list.find(ch => ch.id === libraries[type].chapter);
    if (!chapter) return {};
    return { chapter, section: chapter.sections.find(section => section.id === row.sectionId) };
  }

  function root(container, className) {
    const wrapper = el("div", "wr-page " + className);
    container.replaceChildren(wrapper);
    return wrapper;
  }

  function pageHeading(parent, label, title) {
    const header = el("header", "wr-heading");
    if (label && label !== title) header.append(el("div", "wr-label", label));
    header.append(el("h1", "", title));
    parent.append(header);
  }

  function empty(parent, title, hint) {
    const box = el("div", "wr-empty");
    box.append(el("p", "wr-empty-title", title));
    if (hint) box.append(el("p", "", hint));
    parent.append(box);
    return box;
  }

  function makeProse(section) {
    const body = el("div", "wr-prose");
    // The generator supplies HTML compiled from the repository's GDD.
    body.innerHTML = section.html || "";
    if (window.location.protocol === "file:") {
      for (const anchor of body.querySelectorAll("a[data-local-href]")) {
        anchor.setAttribute("href", anchor.dataset.localHref);
      }
    }
    body.querySelectorAll("table").forEach(table => {
      let shell = table.parentElement;
      if (!shell.classList.contains("table-wrap")) {
        shell = el("div");
        table.replaceWith(shell);
        shell.append(table);
      }
      shell.classList.add("wr-table-scroll");
      shell.tabIndex = 0;
      shell.setAttribute("role", "region");
      shell.setAttribute("aria-label", (section.title || "章節") + "表格");
    });
    return body;
  }

  function renderChapter(container, chapter, sectionId) {
    if (typeof chapter === "string") chapter = chapters().find(each => each.id === chapter);
    const page = root(container, "wr-chapter");
    if (!chapter) {
      empty(page, "找不到這一章").append(link("返回首頁", "#/"));
      return;
    }
    pageHeading(page, chapterLabel(chapter), chapter.title);
    const grid = el("div", "wr-reading-grid");
    const article = el("article", "wr-article");
    const sections = chapter.sections || [];
    const tocEntries = [];
    let requestedTarget;
    for (const section of sections) {
      const intro = section.id === chapter.id;
      const part = el("section", intro ? "wr-section wr-opening" : "wr-section");
      part.id = section.id;
      part.tabIndex = -1;
      if (!intro) {
        const nested = Number(section.level) >= 4;
        const heading = el(nested ? "h3" : "h2", "wr-section-heading", section.title);
        heading.append(link("＃", chapterRoute(chapter, section), "wr-anchor"));
        heading.lastChild.setAttribute("aria-label", "連至" + section.title);
        part.append(heading);
        tocEntries.push({ section, nested });
      }
      part.append(makeProse(section));
      article.append(part);
      if (section.id === sectionId) requestedTarget = part;
    }
    grid.append(article);
    if (tocEntries.length) {
      const nav = el("nav", "wr-toc");
      nav.setAttribute("aria-label", "本章目錄");
      const details = el("details");
      details.open = !window.matchMedia("(max-width: 900px)").matches;
      details.append(el("summary", "", "本章目錄"));
      const links = el("div", "wr-toc-links");
      for (const { section, nested } of tocEntries) {
        const anchor = link(section.title, chapterRoute(chapter, section), nested ? "wr-subentry" : "");
        if (section.id === sectionId) anchor.setAttribute("aria-current", "location");
        links.append(anchor);
      }
      details.append(links);
      nav.append(details);
      grid.append(nav);
    }
    page.append(grid);
    const order = chapters();
    const i = order.findIndex(each => each.id === chapter.id);
    const pager = el("nav", "wr-pager");
    pager.setAttribute("aria-label", "章節導覽");
    [[order[i - 1], "上一章", "wr-prev"], [order[i + 1], "下一章", "wr-next"]].forEach(([target, label, cls]) => {
      if (!target) return;
      const anchor = link("", chapterRoute(target), cls);
      anchor.append(el("small", "", label), el("span", "", target.title));
      pager.append(anchor);
    });
    page.append(pager);
    if (requestedTarget && sectionId !== chapter.id) {
      requestAnimationFrame(() => {
        if (!requestedTarget.isConnected) return;
        requestedTarget.scrollIntoView({ block: "start" });
        requestedTarget.focus({ preventScroll: true });
      });
    }
  }

  function paramsFromPage(input) {
    const fragment = window.location.hash.split("?")[1] || "";
    const result = new URLSearchParams(fragment);
    if (input instanceof URLSearchParams) input.forEach((value, key) => result.set(key, value));
    else if (typeof input === "string" && input && !result.has("q")) result.set("q", input);
    return result;
  }

  function itemParams(state, extra = {}) {
    return { q: state.q, sort: state.sort === "original" ? "" : state.sort, ...state.filters, ...extra };
  }

  function fieldControl(title, input) {
    const label = el("label", "wr-control");
    label.append(el("span", "", title), input);
    return label;
  }

  function select(options, value) {
    const element = el("select", "wr-input");
    for (const [key, text] of options) {
      const opt = el("option", "", text);
      opt.value = key;
      element.append(opt);
    }
    if (options.some(option => option[0] === value)) element.value = value;
    return element;
  }

  function textInput(value, placeholder) {
    const input = el("input", "wr-input");
    input.type = "search";
    input.placeholder = placeholder;
    input.value = value || "";
    return input;
  }

  function fieldValue(value) {
    return present(value) ? String(value) : "—";
  }

  function chooseRows(type, state) {
    const words = tokens(state.q);
    const filters = libraries[type].filters || [];
    const rows = records(type).filter(row =>
      filters.every(([field, key]) => !state.filters[key] || row[field] === state.filters[key]) &&
      matches(sourceText(row), words));
    if (state.sort === "name") {
      rows.sort((a, b) => sortedNames.compare(a.name, b.name));
    } else {
      const [field, direction] = state.sort.split(".");
      if (libraries[type].sorts.some(sort => sort[0] === field)) {
        rows.sort((a, b) => {
          if (!present(a[field]) || !present(b[field])) return Number(present(b[field])) - Number(present(a[field]));
          const delta = Number(a[field]) - Number(b[field]);
          return (direction === "desc" ? -delta : delta) || sortedNames.compare(a.name, b.name);
        });
      }
    }
    return rows;
  }

  function excerpt(value, words = [], length = 115) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    if (text.length <= length) return text;
    const folded = normalize(text);
    const hits = words.map(term => folded.indexOf(term)).filter(i => i >= 0);
    const start = hits.length ? Math.max(0, Math.min(...hits) - 20) : 0;
    return (start ? "…" : "") + text.slice(start, start + length).trim() + (start + length < text.length ? "…" : "");
  }

  function shortRows(parent, rows, type, state) {
    const list = el("ul", "wr-short-list");
    const words = tokens(state.q);
    for (const row of rows) {
      const li = el("li");
      const target = link("", route(type, itemParams(state, { entry: row.name })), "wr-short-link");
      target.append(el("span", "wr-result-name", row.name));
      let summary = row.description;
      if (type === "npcs") {
        target.append(el("small", "wr-result-context", [row.role, row.place].filter(present).join(" · ")));
        const pieces = [row.service, row.description, row.dialogue].filter(present);
        summary = pieces.find(part => words.some(word => normalize(part).includes(word))) || pieces[0];
      }
      if (summary) target.append(el("p", "", excerpt(summary, words)));
      li.append(target);
      list.append(li);
    }
    parent.append(list);
  }

  function tableRows(parent, rows, type, state) {
    const shell = el("div", "wr-table-scroll");
    shell.tabIndex = 0;
    shell.setAttribute("role", "region");
    shell.setAttribute("aria-label", libraries[type].title + "資料表");
    const table = el("table", "wr-index-table");
    const header = table.createTHead().insertRow();
    const columns = libraries[type].columns.filter(([field]) => records(type).some(row => present(row[field])));
    for (const [, label] of [["name", "名稱"], ...columns]) {
      const th = el("th", "", label);
      th.scope = "col";
      header.append(th);
    }
    const tbody = table.createTBody();
    for (const row of rows) {
      const tr = tbody.insertRow();
      const title = el("th");
      title.scope = "row";
      title.append(link(row.name, route(type, itemParams(state, { entry: row.name }))));
      tr.append(title);
      for (const [field] of columns) tr.insertCell().textContent = fieldValue(row[field]);
    }
    shell.append(table);
    parent.append(shell);
  }

  function backLink(page, title, href) {
    const nav = el("nav", "wr-return");
    nav.setAttribute("aria-label", "返回索引");
    nav.append(link("← " + title, href));
    page.append(nav);
  }

  function monsterPhoto(photo) {
    const [filename, description] = photo;
    const figure = el("figure", "wr-monster-photo");
    const thumbnail = el("button", "wr-photo-open");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-haspopup", "dialog");
    thumbnail.setAttribute("aria-label", "查看大圖：" + description);
    const picture = el("img");
    picture.src = "media/monsters/" + filename + ".webp";
    picture.alt = description;
    picture.width = 800;
    picture.height = 500;
    const action = el("span", "", "查看大圖 ↗");
    action.setAttribute("aria-hidden", "true");
    thumbnail.append(picture, action);
    figure.append(thumbnail);
    thumbnail.addEventListener("click", () => {
      const dialog = el("dialog", "wr-photo-dialog");
      dialog.setAttribute("aria-label", description);
      const bar = el("div", "wr-photo-bar");
      const close = el("button", "wr-action", "關閉");
      close.type = "button";
      close.addEventListener("click", () => dialog.close());
      bar.append(el("p", "", description), close);
      dialog.append(bar, picture.cloneNode());
      dialog.addEventListener("click", event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      figure.append(dialog);
      dialog.showModal();
    });
    return figure;
  }

  function recordDetail(page, type, name, state) {
    const info = libraries[type];
    const row = records(type).find(entry => entry.name === name);
    backLink(page, info.indexTitle || info.title + "索引", route(type, itemParams(state)));
    if (!row) {
      empty(page, "找不到這個條目", "請從索引查找名稱。");
      return;
    }
    pageHeading(page, info.title, row.name);
    const { chapter, section } = findSource(type, row);
    const fields = info.fields.filter(([field]) => present(row[field]));
    if (fields.length) {
      const dl = el("dl", "wr-metrics");
      for (const [field, label] of fields) {
        const div = el("div");
        div.append(el("dt", "", label), el("dd", "", fieldValue(row[field])));
        dl.append(div);
      }
      page.append(dl);
    }
    const body = el("article", "wr-record");
    const photo = type === "monsters" && monsterPhotos[row.name.split(" ")[0]];
    if (photo) body.append(monsterPhoto(photo));
    const ownSection = section && (type === "monsters" || type === "places" || type === "npcs" ||
      Number(section.level) >= 4 || normalize(section.title) === normalize(row.name));
    if (ownSection && section.html) {
      if (type !== "npcs" && row.description && !normalize(section.text).includes(normalize(row.description))) {
        body.append(el("p", "wr-record-description", row.description));
      }
      body.append(makeProse(section));
      if (type === "places" && chapter) {
        const start = chapter.sections.indexOf(section);
        for (const sub of chapter.sections.slice(start + 1)) {
          if (Number(sub.level) <= Number(section.level)) break;
          body.append(el("h2", "wr-section-heading", sub.title), makeProse(sub));
        }
      }
    } else if (type === "npcs") {
      for (const value of [row.description, row.service, row.dialogue].filter(present)) {
        body.append(el("p", "wr-record-description", value));
      }
    } else if (row.description) {
      body.append(el("p", "wr-record-description", row.description));
    }
    if (row.notes && row.notes !== "—" && row.notes !== row.description) {
      body.append(el("h2", "wr-section-heading", "特殊條件"), el("p", "wr-record-description", row.notes));
    }
    if (chapter) {
      const sources = el("div", "wr-source");
      sources.append(el("span", "", "所屬章節"), link([chapterLabel(chapter), section && section.id !== chapter.id ? section.title : chapter.title].join(" · "), chapterRoute(chapter, section)));
      body.append(sources);
    }
    page.append(body);
  }

  function renderLibrary(container, type, query) {
    const page = root(container, "wr-library");
    const info = libraries[type];
    if (!info) {
      empty(page, "找不到這個索引").append(link("返回首頁", "#/"));
      return;
    }
    const params = paramsFromPage(query);
    const filters = (info.filters || []).filter(([field]) => records(type).some(row => present(row[field])));
    const state = {
      q: params.get("q") || "", sort: params.get("sort") || "original",
      filters: Object.fromEntries(filters.map(([, key]) => [key, params.get(key) || ""]))
    };
    if (params.has("entry")) {
      recordDetail(page, type, params.get("entry"), state);
      return;
    }
    pageHeading(page, "", info.indexTitle || info.title + "索引");
    const controls = el("div", "wr-controls");
    const input = textInput(state.q, type === "npcs" ? "輸入姓名、服務或對白" : "輸入名稱或關鍵字");
    controls.append(fieldControl(type === "npcs" ? "搜尋 NPC" : "篩選" + info.title, input));
    const sortOptions = [["original", "文件順序"], ["name", "名稱順序"]];
    for (const [key, label] of info.sorts) {
      sortOptions.push([key + ".asc", label + "由低到高"], [key + ".desc", label + "由高到低"]);
    }
    const sort = select(sortOptions, state.sort);
    controls.append(fieldControl("排列方式", sort));
    const selectors = new Map();
    for (const [field, key, label, all] of filters) {
      const values = [...new Set(records(type).map(row => row[field]).filter(present))].sort(sortedNames.compare);
      const control = select([["", all], ...values.map(value => [value, value])], state.filters[key]);
      controls.append(fieldControl(label, control));
      selectors.set(key, control);
    }
    const resultCount = el("p", "wr-count");
    resultCount.setAttribute("role", "status");
    const results = el("div", "wr-results");
    page.append(controls, resultCount, results);
    function update(reflect = true) {
      state.q = input.value.trim();
      state.sort = sort.value;
      selectors.forEach((control, key) => { state.filters[key] = control.value; });
      if (reflect && window.location.hash.split("?")[0] === "#/" + type) {
        history.replaceState(history.state, "", route(type, itemParams(state)));
      }
      results.replaceChildren();
      const rows = chooseRows(type, state);
      resultCount.textContent = rows.length + " / " + records(type).length + " " + info.unit;
      if (!rows.length) {
        const box = empty(results, "沒有符合條件的" + info.title, "可嘗試較短的關鍵字或清除篩選。");
        const reset = el("button", "wr-action", "清除篩選");
        reset.type = "button";
        reset.addEventListener("click", () => {
          input.value = "";
          selectors.forEach(control => { control.value = ""; });
          update();
          input.focus();
        });
        box.append(reset);
      } else if (info.columns.length) tableRows(results, rows, type, state);
      else shortRows(results, rows, type, state);
    }
    input.addEventListener("input", update);
    sort.addEventListener("change", update);
    selectors.forEach(control => control.addEventListener("change", update));
    update(false);
  }

  function searchableEntries() {
    const entries = [];
    for (const chapter of chapters()) {
      for (const section of chapter.sections) {
        const intro = section.id === chapter.id;
        entries.push({
          type: "chapters", title: intro ? chapter.title : section.title, text: section.text || "",
          context: chapterLabel(chapter) + (intro ? "" : " · " + chapter.title), href: chapterRoute(chapter, section)
        });
      }
    }
    for (const [type, info] of Object.entries(libraries)) {
      for (const row of records(type)) {
        entries.push({
          type, title: row.name, text: [row.description, row.notes, row.slot, row.status, row.purchaseSetting, row.role, row.place, row.service, row.dialogue].filter(present).join(" "),
          context: info.title, href: route(type, { entry: row.name })
        });
      }
    }
    return entries;
  }

  function searchScore(entry, phrase, words) {
    const title = normalize(entry.title);
    const context = normalize(entry.context);
    const body = normalize(entry.text);
    if (!matches(title + " " + context + " " + body, words)) return -1;
    if (title === phrase) return entry.type === "chapters" ? 98 : 100;
    if (title.startsWith(phrase)) return 85;
    if (title.includes(phrase)) return 75;
    return 10 + words.reduce((sum, word) => sum + (title.includes(word) ? 12 : context.includes(word) ? 3 : 0), 0);
  }

  function renderSearch(container, q) {
    const page = root(container, "wr-search");
    const query = String(q ?? paramsFromPage().get("q") ?? "").trim();
    pageHeading(page, "", "全站搜尋");
    const form = el("form", "wr-search-form");
    form.setAttribute("role", "search");
    const input = textInput(query, "輸入名稱、玩法或 NPC 對白");
    input.setAttribute("aria-label", "搜尋全部資料");
    const submit = el("button", "wr-action", "搜尋");
    submit.type = "submit";
    form.append(input, submit);
    form.addEventListener("submit", event => {
      event.preventDefault();
      window.location.hash = route("search", { q: input.value.trim() });
    });
    page.append(form);
    const words = tokens(query);
    if (!words.length) {
      empty(page, "輸入關鍵字開始搜尋", "可查詢章節全文、物品、怪物、地點、車輛升級與 NPC 對白。");
      return;
    }
    const all = searchableEntries().map(entry => ({ ...entry, score: searchScore(entry, normalize(query), words) }))
      .filter(entry => entry.score >= 0).sort((a, b) => b.score - a.score);
    if (!all.length) {
      empty(page, "找不到「" + query + "」", "可試試物品的部分名稱、怪物的英文名稱，或玩法關鍵字。");
      return;
    }
    const tabs = el("div", "wr-filters");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "搜尋範圍");
    const count = el("p", "wr-count");
    count.setAttribute("role", "status");
    const results = el("div", "wr-results");
    page.append(tabs, count, results);
    const buttons = new Map();
    const types = [["all", "全部"], ["chapters", "章節"], ...Object.entries(libraries).map(([type, info]) => [type, info.title])];
    function display(type, limit = 25) {
      const subset = type === "all" ? all : all.filter(entry => entry.type === type);
      buttons.forEach((button, key) => button.setAttribute("aria-pressed", String(key === type)));
      count.textContent = "「" + query + "」共 " + subset.length + " 筆結果";
      results.replaceChildren();
      const list = el("ul", "wr-short-list");
      for (const entry of subset.slice(0, limit)) {
        const li = el("li");
        const anchor = link("", entry.href, "wr-short-link");
        anchor.append(el("small", "wr-result-context", entry.context), el("span", "wr-result-name", entry.title));
        const preview = excerpt(entry.text, words, 138);
        if (preview) anchor.append(el("p", "", preview));
        li.append(anchor);
        list.append(li);
      }
      results.append(list);
      if (limit < subset.length) {
        const more = el("button", "wr-action wr-more", "顯示更多結果");
        more.type = "button";
        more.addEventListener("click", () => {
          display(type, limit + 25);
          results.querySelectorAll(".wr-short-link")[limit]?.focus();
        });
        results.append(more);
      }
    }
    for (const [type, label] of types) {
      const matching = type === "all" ? all.length : all.filter(entry => entry.type === type).length;
      const button = el("button", "", label + " " + matching);
      button.type = "button";
      button.disabled = matching === 0;
      button.addEventListener("click", () => display(type));
      tabs.append(button);
      buttons.set(type, button);
    }
    display("all");
  }

  window.WikiReader = { renderChapter, renderLibrary, renderSearch };
})();
