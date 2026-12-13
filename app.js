const ICONS = {
  mail: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="1.6" y="3.4" width="12.8" height="9.2" rx="1.2" fill="none" stroke="#111" stroke-width="1.4"/><path d="M2.2 4.4 8 8.8l5.8-4.4" fill="none" stroke="#111" stroke-width="1.4"/></svg>',
  person: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="3.1" fill="none" stroke="#111" stroke-width="1.8"/><path d="M5.6 19.2c1.3-3 3.5-4.5 6.4-4.5s5.1 1.5 6.4 4.5" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/></svg>',
  folder: '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M1.7 5.1h3.7l1.15 1.25h7.7v6.35H1.7z" fill="none" stroke="#67c9dc" stroke-width="1.35" stroke-linejoin="round"/></svg>',
  page: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4.3 1.8h5L12.4 4.9v9.2H4.3z" fill="none" stroke="#5c5c5c" stroke-width="1.15"/><path d="M9.2 1.9V5h3.1" fill="none" stroke="#5c5c5c" stroke-width="1.15"/></svg>',
  chevron: '<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path fill="#222" d="M2.1 3.6h7.8L6 9.1z"/></svg>',
  up: '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M2.4 7.4 6 3.8l3.6 3.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M2.4 4.6 6 8.2l3.6-3.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="#111" d="M8 1.3 9.8 5l4.1.6-3 2.9.7 4.1L8 10.7 4.4 12.6l.7-4.1-3-2.9L6.2 5z"/></svg>',
  collapse: '<svg class="collapse-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 4.1h6.4M1.5 8h4.9M1.5 11.9h3.5" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round"/><g class="chev-down"><path d="M10.5 3.15 12.25 5.05 14 3.15" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></g><g class="chev-up"><path d="M10.5 12.85 12.25 10.95 14 12.85" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  sidebar: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="1.7" y="2.5" width="12.6" height="11" rx="1.8" fill="none" stroke="#222" stroke-width="1.5"/><path d="M6.1 2.5v11" stroke="#222" stroke-width="1.5"/></svg>'
};

const openIds = new Set();
const mobileQuery = window.matchMedia("(max-width: 800px)");
let data = null;
let treeScroll = null;
let stageScroll = null;
let selectedId = "";

const $ = (selector, root = document) => root.querySelector(selector);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function walk(nodes, visit, ancestors = []) {
  for (const node of nodes || []) {
    visit(node, ancestors);
    walk(node.children, visit, ancestors.concat(node));
  }
}

function findNode(id) {
  let found = null;
  walk(data.tree, (node) => {
    if (node.id === id) found = node;
  });
  return found;
}

function mountScroll(root) {
  const axis = root.dataset.axis === "x" ? "x" : "y";
  const view = $(".scroll-view", root);
  const bar = document.createElement("div");
  bar.className = "bar";
  bar.innerHTML = `
    <button class="arrow" type="button" data-dir="-1" aria-label="${axis === "x" ? "Scroll left" : "Scroll up"}">${axis === "x" ? ICONS.up.replace("7.4 6 3.8", "4.6 6 8.2").replace("rotate", "") : ICONS.up}</button>
    <div class="track"><div class="thumb" tabindex="-1"><span class="grip"><i></i><i></i><i></i></span></div></div>
    <button class="arrow" type="button" data-dir="1" aria-label="${axis === "x" ? "Scroll right" : "Scroll down"}">${ICONS.down}</button>
  `;
  if (axis === "x") {
    bar.querySelector('[data-dir="-1"]').innerHTML = '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M7.4 2.4 3.8 6l3.6 3.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    bar.querySelector('[data-dir="1"]').innerHTML = '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M4.6 2.4 8.2 6 4.6 9.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  root.append(bar);
  const track = $(".track", bar);
  const thumb = $(".thumb", bar);

  const metrics = () => {
    if (axis === "x") {
      return {
        size: view.clientWidth,
        scrollSize: view.scrollWidth,
        pos: view.scrollLeft,
        track: track.clientWidth
      };
    }
    return {
      size: view.clientHeight,
      scrollSize: view.scrollHeight,
      pos: view.scrollTop,
      track: track.clientHeight
    };
  };

  const refresh = () => {
    const box = metrics();
    const overflow = box.scrollSize - box.size > 2;
    const shown = root.classList.contains("has-bar");
    root.classList.toggle("has-bar", overflow);
    if (!overflow) return;
    if (!shown) {
      requestAnimationFrame(refresh);
      return;
    }
    const room = box.track;
    const thumbSize = Math.max(28, room * (box.size / box.scrollSize));
    const maxPos = box.scrollSize - box.size;
    const travel = Math.max(1, room - thumbSize);
    const offset = maxPos ? (box.pos / maxPos) * travel : 0;
    if (axis === "x") {
      thumb.style.width = `${thumbSize}px`;
      thumb.style.height = "";
      thumb.style.transform = `translateX(${offset}px)`;
    } else {
      thumb.style.height = `${thumbSize}px`;
      thumb.style.width = "";
      thumb.style.transform = `translateY(${offset}px)`;
    }
  };

  const step = (direction) => {
    const amount = (axis === "x" ? view.clientWidth : view.clientHeight) * 0.35 * direction;
    if (axis === "x") view.scrollLeft += amount;
    else view.scrollTop += amount;
  };

  bar.addEventListener("click", (event) => {
    const arrow = event.target.closest(".arrow");
    if (arrow) step(Number(arrow.dataset.dir));
  });

  track.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".thumb")) return;
    const rect = track.getBoundingClientRect();
    const box = metrics();
    const ratio = axis === "x"
      ? (event.clientX - rect.left) / rect.width
      : (event.clientY - rect.top) / rect.height;
    const next = ratio * (box.scrollSize - box.size);
    if (axis === "x") view.scrollLeft = next;
    else view.scrollTop = next;
  });

  let drag = null;
  thumb.addEventListener("pointerdown", (event) => {
    drag = {
      x: event.clientX,
      y: event.clientY,
      pos: axis === "x" ? view.scrollLeft : view.scrollTop
    };
    thumb.setPointerCapture(event.pointerId);
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const box = metrics();
    const thumbSize = axis === "x" ? thumb.offsetWidth : thumb.offsetHeight;
    const travel = Math.max(1, box.track - thumbSize);
    const delta = axis === "x" ? event.clientX - drag.x : event.clientY - drag.y;
    const next = drag.pos + (delta / travel) * (box.scrollSize - box.size);
    if (axis === "x") view.scrollLeft = next;
    else view.scrollTop = next;
  });
  thumb.addEventListener("pointerup", () => { drag = null; });

  view.addEventListener("scroll", refresh, { passive: true });
  if (axis === "x") {
    view.addEventListener("wheel", (event) => {
      if (view.scrollWidth <= view.clientWidth) return;
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        view.scrollLeft += event.deltaY;
        event.preventDefault();
      }
    }, { passive: false });
  }

  const observer = new ResizeObserver(refresh);
  observer.observe(view);
  if (view.firstElementChild) observer.observe(view.firstElementChild);

  return {
    refresh,
    disconnect() { observer.disconnect(); }
  };
}

function starRow(count) {
  return `<span class="stars" aria-label="${count} stars">${ICONS.star.repeat(count)}</span>`;
}

function statValue(point) {
  if (point.icon === "person") return ICONS.person;
  return escapeHtml(point.value || "");
}

function statCaption(point) {
  if (point.stars) return starRow(point.stars);
  return escapeHtml(point.caption || "");
}

function shell(site) {
  $("#app").innerHTML = `
    <header>
      <div class="identity">
        <img class="avatar" src="${escapeHtml(site.avatar)}" alt="">
        <div>
          <h1>${escapeHtml(site.name)}</h1>
          <p class="tagline">${escapeHtml(site.tagline)}</p>
          <a class="contact" href="mailto:${escapeHtml(site.email)}">${ICONS.mail} Get in touch</a>
        </div>
      </div>
      <div class="stats">
        ${site.points.map((point) => `
          <button class="stat" type="button" data-tip="${escapeHtml(point.tooltip || point.caption || "")}">
            <span class="stat-label">${escapeHtml(point.label)}</span>
            <span class="stat-value">${statValue(point)}</span>
            <span class="stat-caption">${statCaption(point)}</span>
          </button>
        `).join("")}
      </div>
    </header>
    <div class="workspace">
      <button class="icon-button" type="button" id="sidebar-show" aria-label="Menu">${ICONS.sidebar}<span class="menu-label">Menu</span></button>
      <div class="sheet">
      <aside class="panel">
        <div class="panel-head">
          <h2>Pages</h2>
          <div class="panel-tools">
            <button class="icon-button" type="button" id="collapse-folders" aria-label="Close all folders">${ICONS.collapse}</button>
            <button class="icon-button" type="button" id="sidebar-hide" aria-label="Hide pages" aria-expanded="true">${ICONS.sidebar}</button>
          </div>
        </div>
        <div class="panel-split" aria-hidden="true"></div>
        <div class="scroller" data-axis="y" id="tree-scroll">
          <div class="scroll-view"><div class="tree" id="tree" role="tree"></div></div>
        </div>
      </aside>
      <div id="stage"></div>
      </div>
    </div>
  `;
  document.title = site.name;
  treeScroll = mountScroll($("#tree-scroll"));
  bindTips();
  $("#collapse-folders").addEventListener("click", () => {
    if (anyFolderOpen()) openIds.clear();
    else walk(data.tree, (node) => { if (node.children?.length) openIds.add(node.id); });
    renderTree();
  });
  $("#sidebar-hide").addEventListener("click", () => setSidebar(false));
  $("#sidebar-show").addEventListener("click", () => setSidebar(true));
  setSidebar(!mobileQuery.matches);
  mobileQuery.addEventListener("change", (event) => setSidebar(!event.matches));
}

function anyFolderOpen() {
  let open = false;
  walk(data.tree, (node) => {
    if (node.children?.length && openIds.has(node.id)) open = true;
  });
  return open;
}

function syncCollapseIcon() {
  const button = $("#collapse-folders");
  if (!button) return;
  const collapsed = !anyFolderOpen();
  button.classList.toggle("is-collapsed", collapsed);
  button.setAttribute("aria-label", collapsed ? "Open all folders" : "Close all folders");
}

function setSidebar(open) {
  $(".workspace").classList.toggle("sidebar-closed", !open);
  $("#sidebar-show").tabIndex = open ? -1 : 0;
  $("#sidebar-hide").setAttribute("aria-expanded", String(open));
}

function bindTips() {
  const tip = $("#tip");
  const show = (button) => {
    const text = button.dataset.tip;
    if (!text) return;
    tip.hidden = false;
    tip.textContent = text;
    const rect = button.getBoundingClientRect();
    const box = tip.getBoundingClientRect();
    const left = Math.min(Math.max(8, rect.left + rect.width / 2 - box.width / 2), window.innerWidth - box.width - 8);
    let top = rect.top - box.height - 8;
    if (top < 8) top = rect.bottom + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };
  const hide = () => { tip.hidden = true; };
  document.querySelectorAll(".stat").forEach((button) => {
    button.addEventListener("mouseenter", () => show(button));
    button.addEventListener("focus", () => show(button));
    button.addEventListener("mouseleave", hide);
    button.addEventListener("blur", hide);
  });
}

function rowHtml(node, depth) {
  const hasChildren = Boolean(node.children && node.children.length);
  const isBranch = hasChildren || node.type === "folder" || node.type === "gallery";
  const expanded = isBranch && openIds.has(node.id);
  const selected = node.id === selectedId;
  return `
    <div role="none">
      <button class="row" type="button" role="treeitem"
        aria-selected="${selected}"
        ${isBranch ? `aria-expanded="${expanded}"` : ""}
        data-id="${escapeHtml(node.id)}"
        style="padding-left:${8 + depth * 16}px">
        <span class="twist">${isBranch ? ICONS.chevron : ""}</span>
        ${isBranch ? ICONS.folder : ICONS.page}
        <span class="label">${escapeHtml(node.title)}</span>
      </button>
      ${expanded && hasChildren ? node.children.map((child) => rowHtml(child, depth + 1)).join("") : ""}
    </div>
  `;
}

function renderTree() {
  $("#tree").innerHTML = data.tree.map((node) => rowHtml(node, 0)).join("");
  $("#tree").querySelectorAll(".row").forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.id, { toggle: true }));
  });
  syncCollapseIcon();
  treeScroll?.refresh();
}

function cardHtml(card) {
  const image = card.image ? `<img src="${escapeHtml(card.image)}" alt="">` : "";
  const copy = (card.title || card.text)
    ? `<div class="card-copy">${card.title ? `<strong>${escapeHtml(card.title)}</strong>` : ""}${card.text ? `<p>${escapeHtml(card.text)}</p>` : ""}</div>`
    : "";
  const inner = `${image}${copy}`;
  if (card.link) {
    return `<a class="card" href="${escapeHtml(card.link)}" target="_blank" rel="noopener">${inner}</a>`;
  }
  return `<article class="card">${inner}</article>`;
}

function renderStage() {
  stageScroll?.disconnect();
  const node = findNode(selectedId);
  const stage = $("#stage");
  if (!node || node.type === "folder") {
    stage.innerHTML = "";
    stageScroll = null;
    return;
  }

  let axis = "y";
  let inner = "";
  if (node.type === "highlights") {
    axis = "x";
    const cards = node.cards || [];
    inner = cards.length
      ? `<div class="cards">${cards.map(cardHtml).join("")}</div>`
      : `<p class="empty">Nothing here yet.</p>`;
  } else if (node.type === "gallery") {
    const items = node.children || [];
    inner = items.length
      ? `<div class="thumbs">${items.map((item) => `
          <button class="piece" type="button" data-id="${escapeHtml(item.id)}">
            ${item.thumb ? `<img src="${escapeHtml(item.thumb)}" alt="">` : `<span class="piece-fallback"></span>`}
            <strong>${escapeHtml(item.title)}</strong>
            ${item.text ? `<p>${escapeHtml(item.text)}</p>` : ""}
          </button>
        `).join("")}</div>`
      : `<p class="empty">Nothing here yet.</p>`;
  } else if (node.type === "image") {
    inner = `
      <article class="case">
        <h1>${escapeHtml(node.title)}</h1>
        ${node.full ? `<img class="full" src="${escapeHtml(node.full)}" alt="">` : ""}
        ${node.text ? `<p class="text">${escapeHtml(node.text)}</p>` : ""}
      </article>
    `;
  } else {
    inner = `
      <article class="case">
        <h1>${escapeHtml(node.title)}</h1>
        <div class="prose">${node.body || ""}</div>
      </article>
    `;
  }

  stage.innerHTML = `
    <div class="scroller" data-axis="${axis}">
      <div class="scroll-view">${inner}</div>
    </div>
  `;
  stage.querySelectorAll(".piece").forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.id));
  });
  stage.querySelectorAll("img").forEach((image) => {
    image.addEventListener("load", () => stageScroll?.refresh());
  });
  stageScroll = mountScroll($(".scroller", stage));
}

function select(id, options = {}) {
  const node = findNode(id);
  if (!node) return;
  const isBranch = Boolean(node.children && node.children.length) || node.type === "folder" || node.type === "gallery";
  if (options.toggle && isBranch) {
    if (openIds.has(node.id)) openIds.delete(node.id);
    else openIds.add(node.id);
  } else if (node.children) {
    openIds.add(node.id);
  }
  walk(data.tree, (item, ancestors) => {
    if (item.id === id) ancestors.forEach((parent) => openIds.add(parent.id));
  });
  if (node.type === "folder") {
    renderTree();
    return;
  }
  if (mobileQuery.matches) setSidebar(false);
  selectedId = id;
  history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  renderTree();
  renderStage();
}

function boot(payload) {
  data = payload;
  walk(data.tree, (node) => {
    if (node.open) openIds.add(node.id);
  });
  shell(data.site);
  const fromHash = decodeURIComponent(location.hash.replace(/^#/, ""));
  const initial = findNode(fromHash) ? fromHash : "work/selection-2026";
  select(initial);
}

fetch("tree.json")
  .then((response) => {
    if (!response.ok) throw new Error("missing tree");
    return response.json();
  })
  .then(boot)
  .catch(() => {
    $("#app").innerHTML = "<p class=\"empty\">Could not load the site data.</p>";
  });
