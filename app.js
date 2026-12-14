const ICONS = {
  copy: '<svg class="contact-glyph is-copy" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="5.4" y="5.4" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 5.2V3.7c0-.8-.7-1.5-1.5-1.5H3.7c-.8 0-1.5.7-1.5 1.5v5.3c0 .8.7 1.5 1.5 1.5h1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
  check: '<svg class="contact-glyph is-check" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.2 8.3 6.5 11.5 12.8 4.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  person: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="3.1" fill="none" stroke="#111" stroke-width="1.8"/><path d="M5.6 19.2c1.3-3 3.5-4.5 6.4-4.5s5.1 1.5 6.4 4.5" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/></svg>',
  folderClosed: '<svg class="node-icon is-closed" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 4.5V12.5C1.5 13.0523 1.94772 13.5 2.5 13.5H13.5C14.0523 13.5 14.5 13.0523 14.5 12.5V5.5C14.5 4.94772 14.0523 4.5 13.5 4.5H8C7.68524 4.5 7.38885 4.35181 7.2 4.1L6.3 2.9C6.11115 2.64819 5.81476 2.5 5.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5Z" fill="#00FFFF"/><path d="M1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H5.5C5.97207 2 6.41691 2.222 6.7002 2.59961L7.59961 3.7998C7.69404 3.92571 7.84262 4 8 4H13.5C14.3284 4 15 4.67157 15 5.5V12.5C15 13.3284 14.3284 14 13.5 14H2.5C1.67157 14 1 13.3284 1 12.5ZM2 12.5C2 12.7761 2.22386 13 2.5 13H13.5C13.7761 13 14 12.7761 14 12.5V5.5C14 5.22386 13.7761 5 13.5 5H8C7.52793 5 7.08309 4.778 6.7998 4.40039L5.90039 3.2002C5.80596 3.07429 5.65738 3 5.5 3H2.5C2.22386 3 2 3.22386 2 3.5V12.5Z" fill="#33374A"/><path d="M2 12.5V6.2998C2.00011 5.58199 2.58199 5.00011 3.2998 5H13.5C13.7761 5 14 5.22386 14 5.5C14 5.77614 13.7761 6 13.5 6H3.2998C3.13427 6.00011 3.00011 6.13427 3 6.2998V12.5C3 12.7761 2.77614 13 2.5 13C2.22386 13 2 12.7761 2 12.5Z" fill="#F7F7FF"/><path d="M2.5 12.5H13.4998" stroke="#8187A8" stroke-linecap="round"/></svg>',
  folderOpen: '<svg class="node-icon is-open" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 4.5V12.5C1.5 13.0523 1.94772 13.5 2.5 13.5H12.5C13.0523 13.5 13.5 13.0523 13.5 12.5V5.5C13.5 4.94772 13.0523 4.5 12.5 4.5H7.91421C7.649 4.5 7.39464 4.39464 7.20711 4.20711L5.79289 2.79289C5.60536 2.60536 5.351 2.5 5.08579 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5Z" fill="#66CCCA"/><path d="M1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H5.08594C5.48371 2.00004 5.86522 2.15818 6.14648 2.43945L7.56055 3.85352C7.65428 3.94725 7.78151 3.99996 7.91406 4H12.5C13.3284 4 14 4.67157 14 5.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5ZM2 12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V5.5C13 5.22386 12.7761 5 12.5 5H7.91406C7.51629 4.99996 7.13478 4.84182 6.85352 4.56055L5.43945 3.14648C5.34572 3.05275 5.21849 3.00004 5.08594 3H2.5C2.22386 3 2 3.22386 2 3.5V12.5Z" fill="#33374A"/><path d="M3.0167 13.5C2.29879 13.5 1.81476 12.7659 2.09756 12.1061L4.24041 7.10608C4.39799 6.7384 4.75953 6.5 5.15956 6.5H14.1744C14.8388 6.5 15.3185 7.1359 15.136 7.77472L13.7074 12.7747C13.5847 13.204 13.1923 13.5 12.7459 13.5H3.0167Z" fill="#00FFFF"/><path d="M14.1736 6C15.1702 6 15.8898 6.95388 15.616 7.91211L14.1873 12.9121C14.0033 13.5559 13.4154 13.9998 12.7459 14H3.0164C1.93956 14 1.21338 12.899 1.63749 11.9092L3.78007 6.90918C4.01641 6.35772 4.55902 6.00009 5.15897 6H14.1736ZM5.15897 7C4.95919 7.00009 4.77884 7.11918 4.69999 7.30273L2.55644 12.3027C2.41504 12.6327 2.65744 13 3.0164 13H12.7459C12.9689 12.9998 13.165 12.8521 13.2264 12.6377L14.6551 7.6377C14.7463 7.31829 14.5058 7 14.1736 7H5.15897Z" fill="#33374A"/><path d="M14.1992 7C14.4754 7 14.6992 7.22386 14.6992 7.5C14.6992 7.77614 14.4754 8 14.1992 8H5.09961C4.82347 8 4.59961 7.77614 4.59961 7.5C4.59961 7.22386 4.82347 7 5.09961 7H14.1992Z" fill="#F6F7FF"/></svg>',
  page: '<svg class="page-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 2.5C3.5 1.94772 3.94772 1.5 4.5 1.5H10.0858C10.351 1.5 10.6054 1.60536 10.7929 1.79289L13.2071 4.20711C13.3946 4.39464 13.5 4.649 13.5 4.91421V13.5C13.5 14.0523 13.0523 14.5 12.5 14.5H4.5C3.94772 14.5 3.5 14.0523 3.5 13.5V2.5Z" fill="white"/><path d="M3 13.5V2.5C3 1.67157 3.67157 1 4.5 1H10.0859C10.4837 1.00004 10.8652 1.15818 11.1465 1.43945L13.5605 3.85352C13.8418 4.13478 14 4.51629 14 4.91406V13.5C14 14.3284 13.3284 15 12.5 15H4.5C3.67157 15 3 14.3284 3 13.5ZM4 13.5C4 13.7761 4.22386 14 4.5 14H12.5C12.7761 14 13 13.7761 13 13.5V4.91406C13 4.78151 12.9472 4.65428 12.8535 4.56055L10.4395 2.14648C10.3457 2.05275 10.2185 2.00004 10.0859 2H4.5C4.22386 2 4 2.22386 4 2.5V13.5Z" fill="#373737"/><path d="M9.5 11C9.77614 11 10 11.2239 10 11.5C9.99979 11.776 9.77601 12 9.5 12H5.5C5.22399 12 5.00021 11.776 5 11.5C5 11.2239 5.22386 11 5.5 11H9.5ZM11.5 9C11.7761 9 12 9.22386 12 9.5C11.9998 9.77596 11.776 10 11.5 10H5.5C5.22399 10 5.00021 9.77596 5 9.5C5 9.22386 5.22386 9 5.5 9H11.5ZM11.5 7C11.7761 7 12 7.22386 12 7.5C11.9998 7.77596 11.776 8 11.5 8H5.5C5.22399 8 5.00021 7.77596 5 7.5C5 7.22386 5.22386 7 5.5 7H11.5ZM10 1.59961C10 1.32347 10.2239 1.09961 10.5 1.09961C10.7761 1.09961 11 1.32347 11 1.59961V4H13.4004C13.6764 4.00021 13.9004 4.22399 13.9004 4.5C13.9002 4.77583 13.6762 4.99979 13.4004 5H10.5C10.224 5 10.0002 4.77596 10 4.5V1.59961Z" fill="#747474"/></svg>',
  chevron: '<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path fill="#222" d="M2.1 3.6h7.8L6 9.1z"/></svg>',
  up: '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M2.4 7.4 6 3.8l3.6 3.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M2.4 4.6 6 8.2l3.6-3.6" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="#111" d="M8 1.3 9.8 5l4.1.6-3 2.9.7 4.1L8 10.7 4.4 12.6l.7-4.1-3-2.9L6.2 5z"/></svg>',
  collapse: '<svg class="collapse-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 4.1h6.4M1.5 8h4.9M1.5 11.9h3.5" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round"/><g class="chev-down"><path d="M10.5 3.15 12.25 5.05 14 3.15" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></g><g class="chev-up"><path d="M10.5 12.85 12.25 10.95 14 12.85" fill="none" stroke="#222" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
  sidebar: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="1.7" y="2.5" width="12.6" height="11" rx="1.8" fill="none" stroke="#222" stroke-width="1.5"/><path d="M6.1 2.5v11" stroke="#222" stroke-width="1.5"/></svg>',
  close: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8" fill="none" stroke="#222" stroke-width="1.5" stroke-linecap="round"/></svg>',
  tap: '<svg class="tap-hand" viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" fill="none"><path d="M10.4785 11.3076V4.38477C10.4785 4.30987 10.4471 4.21999 10.3613 4.14062C10.2726 4.05869 10.1358 4 9.97852 4C9.82123 4 9.68446 4.05869 9.5957 4.14062C9.50992 4.21999 9.47852 4.30987 9.47852 4.38477V12.2305C9.47852 12.7828 9.0308 13.2305 8.47852 13.2305C7.92623 13.2305 7.47852 12.7828 7.47852 12.2305V4.38477C7.47852 3.72544 7.76287 3.11077 8.23926 2.6709C8.71311 2.2335 9.34016 2 9.97852 2C10.6169 2 11.2439 2.2335 11.7178 2.6709C12.1942 3.11077 12.4785 3.72544 12.4785 4.38477V11.3076C12.4785 11.8599 12.0308 12.3076 11.4785 12.3076C10.9262 12.3076 10.4785 11.8599 10.4785 11.3076Z" fill="#0A0A0A"/><path d="M13.4785 11.3081V9.00049C13.4785 8.92559 13.4471 8.83571 13.3613 8.75635C13.2726 8.67442 13.1358 8.61572 12.9785 8.61572C12.8212 8.61572 12.6845 8.67442 12.5957 8.75635C12.5099 8.83571 12.4785 8.92559 12.4785 9.00049V10.8462C12.4785 11.3985 12.0308 11.8462 11.4785 11.8462C10.9262 11.8462 10.4785 11.3985 10.4785 10.8462V9.00049C10.4785 8.34116 10.7629 7.72649 11.2393 7.28662C11.7131 6.84922 12.3402 6.61572 12.9785 6.61572C13.6169 6.61572 14.2439 6.84922 14.7178 7.28662C15.1942 7.72649 15.4785 8.34116 15.4785 9.00049V11.3081C15.4785 11.8604 15.0308 12.3081 14.4785 12.3081C13.9263 12.3081 13.4786 11.8604 13.4785 11.3081Z" fill="#0A0A0A"/><path d="M16.4785 11.3081V9.92334C16.4785 9.84845 16.4471 9.75856 16.3613 9.6792C16.2726 9.59727 16.1358 9.53857 15.9785 9.53857C15.8212 9.53857 15.6845 9.59727 15.5957 9.6792C15.5099 9.75856 15.4785 9.84844 15.4785 9.92334C15.4784 10.4756 15.0308 10.9233 14.4785 10.9233C13.9263 10.9233 13.4786 10.4756 13.4785 9.92334C13.4785 9.26401 13.7629 8.64934 14.2393 8.20947C14.7131 7.77207 15.3402 7.53857 15.9785 7.53857C16.6169 7.53857 17.2439 7.77207 17.7178 8.20947C18.1942 8.64934 18.4785 9.26401 18.4785 9.92334V11.3081C18.4784 11.8603 18.0307 12.3081 17.4785 12.3081C16.9263 12.3081 16.4787 11.8603 16.4785 11.3081Z" fill="#0A0A0A"/><path d="M6.02928 9.38965C6.64478 9.45942 7.22968 9.71755 7.68651 10.1387V10.1396L9.15721 11.4961C9.56292 11.8706 9.58815 12.5034 9.21385 12.9092C8.83929 13.315 8.20659 13.3403 7.80076 12.9658L6.33006 11.6094V11.6084C6.19817 11.4872 6.01456 11.4009 5.80467 11.377C5.59393 11.3531 5.38422 11.3953 5.21287 11.4902C5.09556 11.5552 5.03415 11.6465 5.0117 11.7246C4.99009 11.7998 4.99839 11.8824 5.04686 11.9619C6.93548 15.0608 8.0063 16.7819 8.2949 17.1914L8.49119 17.4688H8.49022C8.93753 18.0948 9.55259 18.6161 10.2851 18.9805C11.0191 19.3455 11.8447 19.5392 12.6865 19.5391H14.4785C15.8293 19.5391 17.1103 19.0426 18.043 18.1816C18.9729 17.3232 19.4785 16.1766 19.4785 15V10.8467C19.4785 10.7718 19.4472 10.6819 19.3613 10.6025C19.2726 10.5206 19.1358 10.4619 18.9785 10.4619C18.8213 10.462 18.6854 10.5207 18.5967 10.6025C18.5106 10.682 18.4785 10.7717 18.4785 10.8467C18.4784 11.3989 18.0307 11.8467 17.4785 11.8467C16.9263 11.8466 16.4786 11.3988 16.4785 10.8467C16.4785 10.1872 16.7637 9.5727 17.2402 9.13281C17.714 8.69556 18.3403 8.46196 18.9785 8.46191C19.6169 8.46191 20.2439 8.69541 20.7178 9.13281C21.1942 9.57269 21.4785 10.1873 21.4785 10.8467V15C21.4785 16.7611 20.7199 18.4325 19.3994 19.6514C18.0816 20.8677 16.3103 21.5391 14.4785 21.5391H12.4785C12.4341 21.5391 12.3905 21.5339 12.3476 21.5283C11.3189 21.4819 10.3097 21.2266 9.39451 20.7715C8.3788 20.2663 7.50575 19.5316 6.86033 18.627L6.85838 18.624L6.66209 18.3477V18.3457C6.32508 17.8681 5.20565 16.066 3.33885 13.0029C3.00428 12.454 2.91039 11.7946 3.08885 11.1729C3.26656 10.554 3.69157 10.0471 4.24412 9.74121C4.78648 9.44082 5.41389 9.31992 6.02928 9.38965Z" fill="#0A0A0A"/></svg>'
};

const openIds = new Set();
const mobileQuery = window.matchMedia("(max-width: 800px)");
let data = null;
let foldersReady = false;
let paintedOpen = new Set();
let folderAnim = null;
let stageScroll = null;
let pageScroll = null;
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

function mountPageScroll() {
  let root = document.querySelector(".page-scroller");
  if (!root) {
    root = document.createElement("div");
    root.className = "scroller page-scroller";
    root.dataset.axis = "y";
    root.innerHTML = `
      <div class="bar">
        <button class="arrow" type="button" data-dir="-1" aria-label="Scroll up">${ICONS.up}</button>
        <div class="track"><div class="thumb" tabindex="-1"><span class="grip"><i></i><i></i><i></i></span></div></div>
        <button class="arrow" type="button" data-dir="1" aria-label="Scroll down">${ICONS.down}</button>
      </div>
    `;
    document.body.append(root);
  }
  const bar = $(".bar", root);
  const track = $(".track", root);
  const thumb = $(".thumb", root);

  const metrics = () => ({
    size: window.innerHeight,
    scrollSize: document.documentElement.scrollHeight,
    pos: window.scrollY,
    track: track.clientHeight
  });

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
    thumb.style.height = `${thumbSize}px`;
    thumb.style.width = "";
    thumb.style.transform = `translateY(${offset}px)`;
  };

  const step = (direction) => {
    window.scrollBy({ top: window.innerHeight * 0.35 * direction, behavior: "auto" });
  };

  if (!root.dataset.bound) {
    root.dataset.bound = "1";
    bar.addEventListener("click", (event) => {
      const arrow = event.target.closest(".arrow");
      if (arrow) step(Number(arrow.dataset.dir));
    });
    track.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".thumb")) return;
      const rect = track.getBoundingClientRect();
      const box = metrics();
      const ratio = (event.clientY - rect.top) / rect.height;
      window.scrollTo(0, ratio * (box.scrollSize - box.size));
    });
    let drag = null;
    thumb.addEventListener("pointerdown", (event) => {
      drag = { y: event.clientY, pos: window.scrollY };
      thumb.setPointerCapture(event.pointerId);
    });
    thumb.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const box = metrics();
      const thumbSize = thumb.offsetHeight;
      const travel = Math.max(1, box.track - thumbSize);
      const next = drag.pos + ((event.clientY - drag.y) / travel) * (box.scrollSize - box.size);
      window.scrollTo(0, next);
    });
    thumb.addEventListener("pointerup", () => { drag = null; });
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
  }

  const observer = new ResizeObserver(refresh);
  observer.observe(document.documentElement);
  refresh();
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
        <div class="avatar" aria-hidden="true"></div>
        <div class="bio">
          <h1>${escapeHtml(site.name)}</h1>
          <p class="tagline">${escapeHtml(site.tagline)}</p>
          <button class="contact" type="button" data-email="${escapeHtml(site.email)}" data-tip="Copy ${escapeHtml(site.email)}"><span class="contact-icon">${ICONS.copy}${ICONS.check}</span><span class="contact-label"><span class="is-idle">Get in touch</span><span class="is-done" aria-hidden="true">Copied</span></span></button>
        </div>
      </div>
      <div class="stats">
        ${site.points.map((point, index) => {
          const floats = index === 0;
          const tip = floats ? "" : ` data-tip="${escapeHtml(point.tooltip || point.caption || "")}"`;
          const guide = floats
            ? `<span class="tap-guide" aria-hidden="true"><span class="tap-wave"></span><span class="tap-wave"></span><span class="tap-wave"></span><span class="tap-hand-wrap">${ICONS.tap}</span><span class="tap-label">TAP!</span></span>`
            : "";
          return `
          <button class="stat" type="button"${tip}${floats ? ' data-float="true"' : ""}>
            <span class="stat-label">${escapeHtml(point.label)}</span>
            <span class="stat-value">${statValue(point)}</span>
            <span class="stat-caption">${statCaption(point)}</span>
            ${guide}
          </button>`;
        }).join("")}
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
        <div class="panel-body">
          <div class="panel-split" aria-hidden="true"></div>
          <div class="tree" id="tree" role="tree"></div>
        </div>
      </aside>
      <div id="stage"></div>
      </div>
    </div>
  `;
  document.title = site.name;
  bindAvatar();
  bindContact();
  pageScroll = mountPageScroll();
  bindTips();
  bindFloatWindow();
  $("#collapse-folders").addEventListener("click", () => {
    if (anyFolderOpen()) openIds.clear();
    else walk(data.tree, (node) => { if (node.children?.length) openIds.add(node.id); });
    renderTree();
  });
  $("#sidebar-hide").addEventListener("click", () => {
    const open = $(".workspace").classList.contains("sidebar-closed");
    setSidebar(open);
  });
  $("#sidebar-show").addEventListener("click", () => setSidebar(true));
  setSidebar(true);
  mobileQuery.addEventListener("change", () => {
    setSidebar(!$(".workspace").classList.contains("sidebar-closed"));
  });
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
  const workspace = $(".workspace");
  const panel = $(".panel");
  const mobile = mobileQuery.matches;
  let closedHeight = 0;
  if (mobile && panel) {
    const top = parseFloat(getComputedStyle(panel).paddingTop) || 0;
    const headH = $(".panel-head").getBoundingClientRect().height;
    closedHeight = Math.ceil(top + headH);
  }
  workspace.classList.toggle("sidebar-closed", !open);
  if (mobile && panel) panel.style.height = open ? "" : `${closedHeight}px`;
  else if (panel) panel.style.height = "";
  $("#sidebar-show").tabIndex = !open && !mobile ? 0 : -1;
  const hide = $("#sidebar-hide");
  hide.setAttribute("aria-expanded", String(open));
  hide.setAttribute("aria-label", open ? "Hide pages" : "Show pages");
  const collapse = $("#collapse-folders");
  const hideCollapse = mobile && !open;
  collapse.tabIndex = hideCollapse ? -1 : 0;
  collapse.setAttribute("aria-hidden", String(hideCollapse));
}

function bindAvatar() {
  const column = document.querySelector(".bio");
  const avatar = document.querySelector(".avatar");
  const fit = () => {
    const height = Math.round(column.getBoundingClientRect().height);
    if (Math.round(avatar.getBoundingClientRect().height) === height) return;
    avatar.style.width = `${height}px`;
    avatar.style.height = `${height}px`;
  };
  fit();
  new ResizeObserver(fit).observe(column);
}

function bindContact() {
  const button = $(".contact");
  const tip = $("#tip");
  const copyTip = button.dataset.tip;
  let timer = 0;
  let settle = 0;
  const springWidth = (copied) => {
    const from = button.getBoundingClientRect().width;
    button.style.width = `${from}px`;
    button.classList.toggle("is-copied", copied);
    button.style.width = "auto";
    const to = button.getBoundingClientRect().width;
    button.style.width = `${from}px`;
    requestAnimationFrame(() => {
      button.style.width = `${to}px`;
    });
    clearTimeout(settle);
    settle = setTimeout(() => { button.style.width = ""; }, 680);
  };
  button.addEventListener("click", async () => {
    const email = button.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const field = document.createElement("textarea");
      field.value = email;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    tip.hidden = true;
    springWidth(true);
    button.dataset.tip = "Copied";
    button.querySelector(".is-idle").setAttribute("aria-hidden", "true");
    button.querySelector(".is-done").removeAttribute("aria-hidden");
    clearTimeout(timer);
    timer = setTimeout(() => {
      springWidth(false);
      button.dataset.tip = copyTip;
      button.querySelector(".is-done").setAttribute("aria-hidden", "true");
      button.querySelector(".is-idle").removeAttribute("aria-hidden");
    }, 1600);
  });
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
  document.querySelectorAll("[data-tip]").forEach((button) => {
    button.addEventListener("mouseenter", () => show(button));
    button.addEventListener("focus", () => show(button));
    button.addEventListener("mouseleave", hide);
    button.addEventListener("blur", hide);
  });
}

function bindFloatWindow() {
  const trigger = document.querySelector('.stat[data-float]');
  if (!trigger) return;

  let root = document.querySelector(".float-window");
  if (!root) {
    root = document.createElement("div");
    root.className = "float-window";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "false");
    root.innerHTML = `
      <div class="float-chrome">
        <div class="float-titlebar">
          <h2 class="float-title"></h2>
          <button class="icon-button float-close" type="button" aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="float-body"></div>
      </div>
      <div class="float-resize" aria-hidden="true"></div>
    `;
    document.body.append(root);
  }

  const title = $(".float-title", root);
  const body = $(".float-body", root);
  const titlebar = $(".float-titlebar", root);
  const close = $(".float-close", root);
  const handle = $(".float-resize", root);
  const tip = $("#tip");
  const guide = $(".tap-guide", trigger);
  const minW = 280;
  const minH = 200;
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  let pinned = false;
  let leaveTimer = 0;
  let guideTimer = 0;

  const canHover = () => hoverQuery.matches && !mobileQuery.matches;

  const clamp = () => {
    const pad = 12;
    const maxLeft = Math.max(pad, window.innerWidth - root.offsetWidth - pad);
    const maxTop = Math.max(pad, window.innerHeight - root.offsetHeight - pad);
    const left = Math.min(maxLeft, Math.max(pad, parseFloat(root.style.left) || pad));
    const top = Math.min(maxTop, Math.max(pad, parseFloat(root.style.top) || pad));
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
  };

  const placeNearTrigger = () => {
    const width = Math.min(420, window.innerWidth - 32);
    const height = Math.min(320, window.innerHeight - 32);
    const rect = trigger.getBoundingClientRect();
    const pad = 12;
    let left = Math.round(rect.left);
    let top = Math.round(rect.bottom + 12);
    if (top + height > window.innerHeight - pad) {
      top = Math.round(rect.top - height - 12);
    }
    if (top < pad) top = pad;
    if (left + width > window.innerWidth - pad) {
      left = Math.round(window.innerWidth - width - pad);
    }
    if (left < pad) left = pad;
    root.style.width = `${width}px`;
    root.style.height = `${height}px`;
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    const originX = Math.min(width - 8, Math.max(8, rect.left + rect.width / 2 - left));
    const originY = top >= rect.bottom ? 0 : height;
    root.style.transformOrigin = `${Math.round(originX)}px ${Math.round(originY)}px`;
  };

  const dismissGuide = () => {
    clearTimeout(guideTimer);
    guide?.classList.remove("is-live");
  };

  const open = (options = {}) => {
    if (root.classList.contains("is-closing")) return;
    const point = data.site.points[0];
    tip.hidden = true;
    if (options.pin) pinned = true;
    title.textContent = point.label;
    root.setAttribute("aria-label", point.label);
    body.innerHTML = `
      <div class="float-stage">
        <p class="float-kicker">${escapeHtml(point.label)}</p>
        <p class="float-hero">${statValue(point)}</p>
        <div class="float-note">${statCaption(point)}</div>
        ${point.tooltip ? `<p class="float-copy">${escapeHtml(point.tooltip)}</p>` : ""}
      </div>
    `;
    const wasHidden = root.hidden;
    if (wasHidden) {
      placeNearTrigger();
      root.hidden = false;
      root.classList.remove("is-closing");
      root.classList.remove("is-open");
      void root.offsetWidth;
      root.classList.add("is-open");
    } else if (!root.classList.contains("is-open")) {
      root.classList.remove("is-closing");
      root.classList.add("is-open");
    }
    clamp();
    if (options.focusClose) close.focus();
  };

  const shut = () => {
    if (root.hidden || root.classList.contains("is-closing")) return;
    pinned = false;
    clearTimeout(leaveTimer);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.remove("is-open");
    if (reduce) {
      root.hidden = true;
      return;
    }
    root.classList.add("is-closing");
    const done = (event) => {
      if (event && event.target !== root) return;
      root.removeEventListener("animationend", done);
      root.classList.remove("is-closing");
      root.hidden = true;
    };
    root.addEventListener("animationend", done);
  };

  const cancelClose = () => clearTimeout(leaveTimer);

  const scheduleClose = () => {
    if (pinned || !canHover()) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      if (!pinned) shut();
    }, 140);
  };

  trigger.addEventListener("pointerenter", () => {
    if (!canHover()) return;
    cancelClose();
    open();
  });
  trigger.addEventListener("pointerleave", () => {
    if (!canHover()) return;
    scheduleClose();
  });
  root.addEventListener("pointerenter", () => {
    if (!canHover()) return;
    cancelClose();
  });
  root.addEventListener("pointerleave", () => {
    if (!canHover()) return;
    scheduleClose();
  });

  trigger.addEventListener("click", (event) => {
    dismissGuide();
    if (canHover()) {
      open({ pin: true });
      return;
    }
    event.preventDefault();
    if (root.hidden) open({ pin: true, focusClose: true });
    else shut();
  });
  close.addEventListener("click", (event) => {
    event.stopPropagation();
    shut();
  });

  let drag = null;
  titlebar.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".float-close")) return;
    pinned = true;
    drag = {
      x: event.clientX,
      y: event.clientY,
      left: root.offsetLeft,
      top: root.offsetTop
    };
    titlebar.setPointerCapture(event.pointerId);
    root.classList.add("is-dragging");
  });
  titlebar.addEventListener("pointermove", (event) => {
    if (!drag) return;
    root.style.left = `${drag.left + (event.clientX - drag.x)}px`;
    root.style.top = `${drag.top + (event.clientY - drag.y)}px`;
    clamp();
  });
  titlebar.addEventListener("pointerup", () => {
    drag = null;
    root.classList.remove("is-dragging");
  });

  let resize = null;
  handle.addEventListener("pointerdown", (event) => {
    pinned = true;
    resize = {
      x: event.clientX,
      y: event.clientY,
      width: root.offsetWidth,
      height: root.offsetHeight
    };
    handle.setPointerCapture(event.pointerId);
    root.classList.add("is-resizing");
    event.preventDefault();
  });
  handle.addEventListener("pointermove", (event) => {
    if (!resize) return;
    const width = Math.min(window.innerWidth - 24, Math.max(minW, resize.width + (event.clientX - resize.x)));
    const height = Math.min(window.innerHeight - 24, Math.max(minH, resize.height + (event.clientY - resize.y)));
    root.style.width = `${width}px`;
    root.style.height = `${height}px`;
    clamp();
  });
  handle.addEventListener("pointerup", () => {
    resize = null;
    root.classList.remove("is-resizing");
  });

  window.addEventListener("resize", () => {
    if (!root.hidden) clamp();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !root.hidden) shut();
  });

  const startGuide = () => {
    if (!guide || canHover()) return;
    guide.classList.add("is-live");
    clearTimeout(guideTimer);
    guideTimer = setTimeout(dismissGuide, 15000);
  };
  startGuide();
  const syncGuide = () => {
    if (canHover()) dismissGuide();
    else if (!pinned && root.hidden) startGuide();
  };
  hoverQuery.addEventListener("change", syncGuide);
  mobileQuery.addEventListener("change", syncGuide);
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
        ${isBranch ? `<span class="folder" data-open="${folderAnim?.has(node.id) ? !expanded : expanded}">${ICONS.folderClosed}${ICONS.folderOpen}</span>` : ICONS.page}
        <span class="label">${escapeHtml(node.title)}</span>
      </button>
      ${expanded && hasChildren ? node.children.map((child) => rowHtml(child, depth + 1)).join("") : ""}
    </div>
  `;
}

function renderTree() {
  folderAnim = new Set();
  if (foldersReady) {
    walk(data.tree, (node) => {
      const branch = Boolean(node.children && node.children.length) || node.type === "folder" || node.type === "gallery";
      if (branch && paintedOpen.has(node.id) !== openIds.has(node.id)) folderAnim.add(node.id);
    });
  }
  const pending = folderAnim;
  $("#tree").innerHTML = data.tree.map((node) => rowHtml(node, 0)).join("");
  folderAnim = null;
  $("#tree").querySelectorAll(".row").forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.id, { toggle: true }));
  });
  if (pending.size) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pending.forEach((id) => {
          const folder = document.querySelector(`.row[data-id="${CSS.escape(id)}"] .folder`);
          if (folder) folder.dataset.open = String(openIds.has(id));
        });
      });
    });
  }
  paintedOpen = new Set(openIds);
  foldersReady = true;
  syncCollapseIcon();
  pageScroll?.refresh();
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
    pageScroll?.refresh();
    return;
  }

  let inner = "";
  if (node.type === "highlights") {
    const cards = node.cards || [];
    inner = cards.length
      ? `<div class="cards">${cards.map(cardHtml).join("")}</div>`
      : `<p class="empty">Nothing here yet.</p>`;
    stage.innerHTML = `
      <div class="scroller" data-axis="x">
        <div class="scroll-view">${inner}</div>
      </div>
    `;
    stageScroll = mountScroll($(".scroller", stage));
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
    stage.innerHTML = inner;
    stageScroll = null;
  } else if (node.type === "image") {
    stage.innerHTML = `
      <article class="piece-view">
        <h1>${escapeHtml(node.title)}</h1>
        ${node.full ? `<img class="full" src="${escapeHtml(node.full)}" alt="">` : ""}
        ${node.text ? `<p class="text">${escapeHtml(node.text)}</p>` : ""}
      </article>
    `;
    stageScroll = null;
  } else {
    stage.innerHTML = `
      <article class="case">
        <h1>${escapeHtml(node.title)}</h1>
        <div class="prose">${node.body || ""}</div>
      </article>
    `;
    stageScroll = null;
  }

  stage.querySelectorAll(".piece").forEach((button) => {
    button.addEventListener("click", () => select(button.dataset.id));
  });
  stage.querySelectorAll("img").forEach((image) => {
    image.addEventListener("load", () => {
      stageScroll?.refresh();
      pageScroll?.refresh();
    });
  });
  pageScroll?.refresh();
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
  if (mobileQuery.matches && !options.keepOpen) setSidebar(false);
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
  select(initial, { keepOpen: true });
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
