const app = document.querySelector("#app");
const framePath = (id) => `./assets/frames/${id}.svg`;
const preloadImage = (src) => {
  const image = new Image();
  image.src = src;
};

const backgrounds = [
  { id: "green-light", color: "#86ce24", frame: 3, image: "./assets/backgrounds/card-green-light.png" },
  { id: "green", color: "#20a13b", frame: 3, image: "./assets/backgrounds/card-green.png" },
  { id: "blue", color: "#59aef0", frame: 4, image: "./assets/backgrounds/card-blue.png" },
  { id: "red", color: "#f4161f", frame: 3, image: "./assets/backgrounds/card-red.png" },
  { id: "orange", color: "#ff8200", frame: 3, image: "./assets/backgrounds/card-orange.png" },
  { id: "yellow", color: "#fff000", frame: 3, image: "./assets/backgrounds/card-yellow.png" },
  { id: "dark", color: "#323e48", frame: 3, image: "./assets/backgrounds/card-dark.png" },
];

const stickers = [
  { id: "plane", image: "./assets/stickers/sticker-plane.png" },
  { id: "block", image: "./assets/stickers/sticker-block.png" },
  { id: "basketball", image: "./assets/stickers/sticker-basketball.png" },
  { id: "gamepad", image: "./assets/stickers/sticker-gamepad.png" },
  { id: "car", image: "./assets/stickers/sticker-car.png" },
  { id: "bow", image: "./assets/stickers/sticker-bow.png" },
  { id: "star", image: "./assets/stickers/sticker-star.png" },
  { id: "bee", image: "./assets/stickers/sticker-bee.png" },
  { id: "flower-blue", image: "./assets/stickers/sticker-flower-blue.png" },
  { id: "hearts", image: "./assets/stickers/sticker-hearts.png" },
  { id: "cat-1", image: "./assets/stickers/sticker-cat-1.png" },
  { id: "cat-2", image: "./assets/stickers/sticker-cat-2.png" },
  { id: "cat-3", image: "./assets/stickers/sticker-cat-3.png" },
  { id: "cat-4", image: "./assets/stickers/sticker-cat-4.png" },
  { id: "cat-5", image: "./assets/stickers/sticker-cat-5.png" },
  { id: "cat-6", image: "./assets/stickers/sticker-cat-6.png" },
  { id: "space-1", image: "./assets/stickers/sticker-space-1.png" },
  { id: "space-2", image: "./assets/stickers/sticker-space-2.png" },
  { id: "safe", image: "./assets/stickers/sticker-safe.png" },
  { id: "chair", image: "./assets/stickers/sticker-chair.png" },
  { id: "gifts", image: "./assets/stickers/sticker-gifts.png" },
  { id: "phone", image: "./assets/stickers/sticker-phone.png" },
];

[
  ...Array.from({ length: 15 }, (_, index) => framePath(index + 1)),
  ...backgrounds.map((item) => item.image),
  ...stickers.map((item) => item.image),
  "./assets/ui/button.svg",
  "./assets/ui/button_2.svg",
  "./assets/ui/button_3.svg",
  "./assets/ui/status.svg",
  "./assets/ui/tip_1.svg",
  "./assets/ui/tip_2.svg",
].forEach(preloadImage);

const state = {
  startTab: 0,
  finalTab: 0,
  screen: "start",
  mode: "background",
  bg: backgrounds[0],
  bgTouched: true,
  stickerTip: true,
  editTip: true,
  stickers: [],
  selected: null,
  drag: null,
  rotate: null,
  activeSize: 29,
  toast: false,
};

let loadingTimer = null;
let toastTimer = null;

function render() {
  if (loadingTimer && state.screen !== "loading") {
    clearTimeout(loadingTimer);
    loadingTimer = null;
  }

  if (state.screen === "start") renderFrame(state.startTab ? 2 : 1, startHotspots());
  if (state.screen === "editor") renderEditor();
  if (state.screen === "confirm") renderConfirm();
  if (state.screen === "loading") renderLoading();
  if (state.screen === "final") renderFinal();
  if (state.screen === "all") renderAll();
}

function renderFrame(id, extras = "") {
  app.innerHTML = `
    <div class="frame">
      <img class="frame-img" src="${framePath(id)}" alt="" />
      ${extras}
      ${statusToastHtml()}
    </div>
  `;
}

function hotspot(x, y, w, h, attrs = "") {
  return `<button class="hotspot" style="left:${x / 1366 * 100}%;top:${y / frameHeight() * 100}%;width:${w / 1366 * 100}%;height:${h / frameHeight() * 100}%;" ${attrs}></button>`;
}

function inertHotspot(x, y, w, h, attrs = "") {
  return `<button class="hotspot is-disabled" style="left:${x / 1366 * 100}%;top:${y / frameHeight() * 100}%;width:${w / 1366 * 100}%;height:${h / frameHeight() * 100}%;" tabindex="-1" ${attrs}></button>`;
}

function frameHeight() {
  if (state.screen === "start") return state.startTab ? 1038 : 938;
  if (state.screen === "all") return state.finalTab ? 1038 : 938;
  if (state.screen === "editor") {
    if (state.mode === "background") return 836;
    return state.stickers.length > 1 ? 834 : 826;
  }
  if (state.screen === "final") return state.finalTab ? 860 : 792;
  return 768;
}

function startHotspots() {
  const createButton = state.startTab
    ? hotspot(685, 804, 280, 66, `data-action="open-editor" aria-label="Создать свой дизайн"`)
    : hotspot(691, 768, 280, 66, `data-action="open-editor" aria-label="Создать свой дизайн"`);
  const copyButton = state.startTab
    ? hotspot(395, 804, 280, 66, `data-action="copy-link" aria-label="Скопировать ссылку"`)
    : "";
  return [
    createButton,
    copyButton,
    hotspot(547, 188, 136, 60, `data-action="start-tab" data-tab="0" aria-label="Я родитель"`),
    hotspot(683, 188, 136, 60, `data-action="start-tab" data-tab="1" aria-label="Я ребенок"`),
  ].join("");
}

function finalHotspots() {
  const allY = state.finalTab ? 690 : 622;
  const copyButton = state.finalTab
    ? hotspot(468, 690, 235, 66, `data-action="copy-link" aria-label="Скопировать ссылку"`)
    : "";
  return [
    hotspot(547, 64, 136, 60, `data-action="final-tab" data-tab="0"`),
    hotspot(683, 64, 136, 60, `data-action="final-tab" data-tab="1"`),
    copyButton,
    hotspot(700, allY, 245, 66, `data-action="all"`),
  ].join("");
}

function statusToastHtml() {
  if (!state.toast) return "";
  return `
    <div class="status-toast" role="status" aria-live="polite">
      <img src="./assets/ui/status.svg" alt="Ссылка скопирована" />
      <button class="status-toast-close" data-action="close-toast" aria-label="Закрыть уведомление"></button>
    </div>
  `;
}

function renderEditor() {
  const frame = editorFrame();
  const extras = [
    editorHotspots(),
    state.mode === "background" ? bgCheckHtml() : "",
    cardEraserHtml("editor"),
    cardHtml("editor"),
    state.stickers.length ? toolPanelCleaner() : "",
    tipFragment(frame),
    state.stickers.length ? toolPanel() : "",
    state.stickers.length ? readyButton() : "",
  ].join("");

  renderFrame(frame, extras);
  bindSources();
}

function editorFrame() {
  if (state.mode === "background") return state.bg.frame;
  if (state.stickers.length > 1) return 9;
  if (state.stickers.length === 1) return state.editTip ? 7 : 8;
  return state.stickerTip ? 5 : 6;
}

function editorHotspots() {
  const areas = [];
  areas.push(hotspot(103, 158, 206, 42, `data-action="mode" data-mode="background"`));
  areas.push(hotspot(317, 158, 206, 42, `data-action="mode" data-mode="sticker"`));

  if (state.mode === "background") {
    const coords = [
      [99, 228], [171, 228], [243, 228], [315, 228], [387, 228], [459, 228],
      [99, 300],
    ];
    coords.forEach(([x, y], index) => {
      const bg = backgrounds[index] || backgrounds[0];
      areas.push(hotspot(x, y, 64, 64, `data-action="bg" data-id="${bg.id}"`));
    });
    areas.push(hotspot(464, 520, 56, 56, `data-action="noop"`));
  } else {
    if (state.stickerTip && state.stickers.length === 0) areas.push(hotspot(880, 156, 24, 24, `data-action="close-sticker-tip"`));
    if (state.editTip && state.stickers.length > 0) areas.push(hotspot(622, 573, 24, 24, `data-action="close-edit-tip"`));

    const coords = [
      [99, 284], [171, 284], [243, 284], [315, 284], [387, 284], [459, 284],
      [99, 356], [171, 356], [243, 356], [315, 356],
    ];
    coords.forEach(([x, y], index) => {
      const sticker = stickers[index];
      if (!sticker) return;
      areas.push(hotspot(x, y, 64, 64, `draggable="true" data-action="add-sticker" data-id="${sticker.id}"`));
    });
    areas.push(hotspot(95, 205, 95, 42, `data-action="filter"`));
    areas.push(hotspot(196, 205, 95, 42, `data-action="filter"`));
    areas.push(hotspot(297, 205, 95, 42, `data-action="filter"`));
  }

  return areas.join("");
}

function bgCheckHtml() {
  const coords = [
    [146, 225], [218, 225], [290, 225], [362, 225], [434, 225], [506, 225],
    [146, 297],
  ];
  const index = backgrounds.findIndex((bg) => bg.id === state.bg.id);
  const [x, y] = coords[index] || coords[0];
  const covers = coords.map(([coverX, coverY], coverIndex) => {
    const bg = backgrounds[coverIndex] || backgrounds[0];
    if (coverIndex === 0) return "";
    return `<span class="bg-thumb-cover" style="left:${(coverX - 47) / 1366 * 100}%;top:${(coverY + 3) / frameHeight() * 100}%;--thumb-bg:${bg.color};"></span>`;
  }).join("");
  const firstOldCheckCleaner = `<span class="bg-first-cleaner" style="left:${151 / 1366 * 100}%;top:${222 / frameHeight() * 100}%;"></span>`;
  const firstThumb = `<img class="bg-thumb-replacement" src="./assets/ui/fon_1.svg" alt="" style="left:${99 / 1366 * 100}%;top:${228 / frameHeight() * 100}%;" />`;
  const check = state.bgTouched
    ? `<img class="bg-check" src="./assets/ui/icon.svg" alt="" style="left:${x / 1366 * 100}%;top:${y / frameHeight() * 100}%;" />`
    : "";
  return `${covers}${firstOldCheckCleaner}${firstThumb}${check}`;
}

function tipFragment() {
  const shouldShow =
    state.mode === "sticker" &&
    ((state.stickerTip && state.stickers.length === 0) || (state.editTip && state.stickers.length > 0));
  if (!shouldShow) return "";
  if (state.stickers.length) {
    return `<img class="tip-svg tip-svg-edit" src="./assets/ui/tip_2.svg" alt="" />`;
  }
  return `<img class="tip-svg tip-svg-add" src="./assets/ui/tip_1.svg" alt="" />`;
}

function toolPanelCleaner() {
  if (!(state.mode === "sticker" && state.stickers.length > 0)) return "";
  return `<span class="tool-panel-cleaner" style="left:${704 / 1366 * 100}%;top:${584 / frameHeight() * 100}%;width:${455 / 1366 * 100}%;height:${110 / frameHeight() * 100}%;"></span>`;
}

function readyButton() {
  const buttonImage = state.mode === "background"
    ? `<img class="ready-button-img" src="./assets/ui/button_3.svg" alt="" />`
    : "";
  return `<button class="ready-button" style="left:${543 / 1366 * 100}%;top:${704 / frameHeight() * 100}%;width:${280 / 1366 * 100}%;height:${66 / frameHeight() * 100}%;" data-action="confirm" aria-label="Дизайн готов">${buttonImage}</button>`;
}

function cardHtml(kind, editable = true) {
  const pos = cardPosition(kind);
  const attrs = editable ? "data-card" : "";
  const className = `${pos.className} ${editable ? "" : "is-preview"}`.trim();

  return `
    <div class="figma-card ${className}" ${attrs} style="--x:${pos.x};--y:${pos.y};--w:${pos.w};--h:${pos.h};--card-bg:${state.bg.color};--card-image:url('${state.bg.image}')">
      <span class="figma-logo"><img src="./assets/ui/Logo.svg" alt="" /></span>
      <span class="figma-chip"><img src="./assets/ui/Chip.svg" alt="" /></span>
      ${state.stickers.map((item) => stickerHtml(item, editable)).join("")}
    </div>
  `;
}

function cardPosition(kind) {
  if (kind === "editor") {
    return { x: 587 / 1366, y: 156 / frameHeight(), w: 680 / 1366, h: 424 / frameHeight(), className: "editor-card" };
  }
  if (kind === "confirm") {
    return { x: 429 / 1366, y: 220 / 768, w: 508 / 1366, h: 316 / 768, className: "confirm-preview" };
  }
  if (kind === "final") {
    return state.finalTab
      ? { x: 434 / 1366, y: 338 / 860, w: 498 / 1366, h: 312 / 860, className: "final-preview" }
      : { x: 434 / 1366, y: 270 / 792, w: 498 / 1366, h: 312 / 792, className: "final-preview" };
  }
  if (kind === "all") {
    return state.finalTab
      ? { x: 344 / 1366, y: 452 / 1038, w: 498 / 1366, h: 312 / 1038, className: "all-preview" }
      : { x: 344 / 1366, y: 416 / 938, w: 498 / 1366, h: 312 / 938, className: "all-preview" };
  }
  return { x: 0, y: 0, w: 0, h: 0, className: "" };
}

function cardEraserHtml(kind) {
  const pos = kind === "editor"
    ? { x: 587 / 1366, y: 156 / frameHeight(), w: 680 / 1366, h: 424 / frameHeight(), className: "editor-eraser" }
    : cardPosition(kind);
  return `<div class="card-eraser ${pos.className}" style="--x:${pos.x};--y:${pos.y};--w:${pos.w};--h:${pos.h};"></div>`;
}

function stickerHtml(item, editable = true) {
  const source = stickers.find((sticker) => sticker.id === item.source) || stickers[0];
  const selected = editable && state.selected === item.id;
  return `
    <div class="sticker ${selected ? "selected" : ""}" data-sticker-id="${item.id}" style="--sx:${item.x}%;--sy:${item.y}%;--rot:${item.rot}deg;--size:${item.size};--z:${item.z}">
      <img src="${source.image}" alt="" />
      ${selected ? rotateHandlesHtml() : ""}
    </div>
  `;
}

function rotateHandlesHtml() {
  return ["nw", "ne", "se", "sw"]
    .map((handle) => `<span class="rotate-handle" data-handle="${handle}" aria-hidden="true"></span>`)
    .join("");
}

function toolPanel() {
  const panel = state.activeSize === 17 ? "S" : state.activeSize === 46 ? "L" : "M";
  const layer = layerState();
  const layerOverlay = layer.panel
    ? `<img class="layer-panel-img" src="./assets/ui/${layer.panel}.svg" alt="" />`
    : "";
  return `
    <div class="tool-panel" style="--panel-x:${718 / 1366};--panel-y:${594 / frameHeight()};--panel-w:${419 / 1366};--panel-h:${83 / frameHeight()};">
      <img class="tool-panel-img" src="./assets/ui/${panel}.svg" alt="" />
      ${layerOverlay}
      <button data-action="size" data-size="17" aria-label="Размер S"></button>
      <button data-action="size" data-size="29" aria-label="Размер M"></button>
      <button data-action="size" data-size="46" aria-label="Размер L"></button>
      <button data-action="rotate" data-value="-15" aria-label="Повернуть влево"></button>
      <button data-action="rotate" data-value="15" aria-label="Повернуть вправо"></button>
      <button data-action="layer" data-value="1" ${layer.canUp ? "" : "disabled"} aria-label="Выше"></button>
      <button data-action="layer" data-value="-1" ${layer.canDown ? "" : "disabled"} aria-label="Ниже"></button>
      <button data-action="delete" aria-label="Удалить"></button>
    </div>
  `;
}

function layerState() {
  const item = selectedSticker();
  if (!item || state.stickers.length < 2 || !hasOverlappingSticker(item)) {
    return { canUp: false, canDown: false, panel: "" };
  }
  const ordered = state.stickers
    .filter((entry) => entry.id === item.id || stickersOverlap(item, entry))
    .sort((a, b) => a.z - b.z);
  const index = ordered.findIndex((entry) => entry.id === item.id);
  if (index === 0) return { canUp: true, canDown: false, panel: "Down" };
  if (index === ordered.length - 1) return { canUp: false, canDown: true, panel: "Up" };
  return { canUp: true, canDown: true, panel: "Middle" };
}

function hasOverlappingSticker(item) {
  return state.stickers.some((other) => other.id !== item.id && stickersOverlap(item, other));
}

function stickersOverlap(a, b) {
  const aHalf = a.size / 2;
  const bHalf = b.size / 2;
  return Math.abs(a.x - b.x) < aHalf + bHalf && Math.abs(a.y - b.y) < aHalf + bHalf;
}

function renderConfirm() {
  renderFrame(10, `
    ${cardEraserHtml("confirm")}
    ${cardHtml("confirm", false)}
    ${hotspot(346, 593, 230, 60, `data-action="back-editor"`)}
    ${hotspot(608, 593, 230, 60, `data-action="save"`)}
  `);
}

function renderLoading() {
  renderFrame(11);
  loadingTimer = setTimeout(() => {
    state.screen = "final";
    render();
  }, 5000);
}

function renderFinal() {
  const frame = state.finalTab ? 12 : 13;
  renderFrame(frame, `
    ${cardEraserHtml("final")}
    ${cardHtml("final", false)}
    ${finalHotspots()}
  `);
}

function renderAll() {
  const frame = state.finalTab ? 15 : 14;
  renderFrame(frame, `
    ${cardHtml("all", false)}
    ${roundCardThumb()}
    ${newDesignButton()}
    ${allHotspots()}
  `);
}

function newDesignButton() {
  const y = state.finalTab ? 804.5 : 768.5;
  const button = state.finalTab ? "button_2.svg" : "button.svg";
  return `<img class="new-design-button-img" src="./assets/ui/${button}" alt="" style="left:${691.5 / 1366 * 100}%;top:${y / frameHeight() * 100}%;" />`;
}

function roundCardThumb() {
  const y = state.finalTab ? 698 : 662;
  return `
    <div class="round-card-thumb" style="--x:${956 / 1366};--y:${y / frameHeight()};--card-bg:${state.bg.color};--card-image:url('${state.bg.image}')">
      <div class="round-card-inner">
        <div class="round-card-preview">
          <span class="round-card-logo"><img src="./assets/ui/Logo.svg" alt="" /></span>
          <span class="round-card-chip"><img src="./assets/ui/Chip.svg" alt="" /></span>
          ${state.stickers.map((item) => stickerHtml(item, false)).join("")}
        </div>
      </div>
      <img class="round-card-check" src="./assets/ui/icon.svg" alt="" />
    </div>
  `;
}

function allHotspots() {
  const copyButton = state.finalTab
    ? hotspot(395, 804, 280, 66, `data-action="copy-link" aria-label="Скопировать ссылку"`)
    : "";
  return [
    hotspot(547, 188, 136, 60, `data-action="final-tab" data-tab="0"`),
    hotspot(683, 188, 136, 60, `data-action="final-tab" data-tab="1"`),
    copyButton,
  ].join("");
}

function selectedSticker() {
  return state.stickers.find((item) => item.id === state.selected);
}

function addSticker(source, x = 50, y = 50) {
  const maxZ = state.stickers.reduce((max, item) => Math.max(max, item.z), 0);
  const id = `${source}-${Date.now()}`;
  state.stickers.push({ id, source, x, y, rot: 0, size: 29, z: maxZ + 1 });
  state.selected = id;
  state.activeSize = 29;
  state.stickerTip = false;
  render();
}

function bindSources() {
  document.querySelectorAll("[draggable='true']").forEach((node) => {
    node.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/sticker", node.dataset.id);
      const source = stickers.find((sticker) => sticker.id === node.dataset.id);
      if (!source) return;
      const preview = document.createElement("img");
      preview.className = "drag-preview";
      preview.src = source.image;
      document.body.appendChild(preview);
      event.dataTransfer.setDragImage(preview, 36, 36);
      node.addEventListener("dragend", () => preview.remove(), { once: true });
    });
  });

  const card = document.querySelector("[data-card]");
  if (!card) return;
  card.addEventListener("dragover", (event) => event.preventDefault());
  card.addEventListener("drop", (event) => {
    event.preventDefault();
    const source = event.dataTransfer.getData("text/sticker");
    if (!source) return;
    const point = pointOnCard(card, event.clientX, event.clientY);
    addSticker(source, point.x, point.y);
  });

  card.querySelectorAll(".sticker").forEach((node) => {
    node.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".rotate-handle")) return;
      event.preventDefault();
      state.selected = node.dataset.stickerId;
      state.activeSize = selectedSticker()?.size || state.activeSize;
      state.drag = state.selected;
      node.setPointerCapture(event.pointerId);
      render();
    });
  });

  card.querySelectorAll(".rotate-handle").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const node = event.target.closest(".sticker");
      const item = state.stickers.find((entry) => entry.id === node.dataset.stickerId);
      if (!item) return;
      state.selected = item.id;
      const rect = node.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      state.rotate = {
        id: item.id,
        centerX,
        centerY,
        startAngle: Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180 / Math.PI,
        startRot: item.rot,
      };
      handle.setPointerCapture(event.pointerId);
    });
  });
}

window.addEventListener("pointermove", (event) => {
  if (state.rotate) {
    const item = selectedSticker();
    if (!item) return;
    const angle = Math.atan2(event.clientY - state.rotate.centerY, event.clientX - state.rotate.centerX) * 180 / Math.PI;
    item.rot = state.rotate.startRot + angle - state.rotate.startAngle;
    const node = document.querySelector(`[data-sticker-id="${item.id}"]`);
    if (node) node.style.setProperty("--rot", `${item.rot}deg`);
    return;
  }

  if (!state.drag) return;
  const card = document.querySelector("[data-card]");
  const item = selectedSticker();
  if (!card || !item) return;
  const point = pointOnCard(card, event.clientX, event.clientY);
  item.x = point.x;
  item.y = point.y;
  const node = document.querySelector(`[data-sticker-id="${item.id}"]`);
  if (node) {
    node.style.setProperty("--sx", `${item.x}%`);
    node.style.setProperty("--sy", `${item.y}%`);
  }
});

window.addEventListener("pointerup", () => {
  state.drag = null;
  state.rotate = null;
});

function pointOnCard(card, clientX, clientY) {
  const rect = card.getBoundingClientRect();
  return {
    x: clamp(((clientX - rect.left) / rect.width) * 100, 8, 92),
    y: clamp(((clientY - rect.top) / rect.height) * 100, 12, 88),
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action], .sticker");
  if (!target) return;

  if (target.classList.contains("sticker")) {
    state.selected = target.dataset.stickerId;
    state.activeSize = selectedSticker()?.size || state.activeSize;
    render();
    return;
  }

  const action = target.dataset.action;
  if (action === "open-editor") {
    state.finalTab = state.startTab;
    state.screen = "editor";
    render();
  }
  if (action === "copy-link") {
    showStatusToast();
  }
  if (action === "close-toast") {
    hideStatusToast();
  }
  if (action === "start-tab") {
    state.startTab = Number(target.dataset.tab);
    render();
  }
  if (action === "mode") {
    state.mode = target.dataset.mode;
    render();
  }
  if (action === "bg") {
    state.bg = backgrounds.find((bg) => bg.id === target.dataset.id) || state.bg;
    state.bgTouched = true;
    render();
  }
  if (action === "add-sticker") addSticker(target.dataset.id);
  if (action === "close-sticker-tip") {
    state.stickerTip = false;
    render();
  }
  if (action === "close-edit-tip") {
    state.editTip = false;
    render();
  }
  if (action === "size") {
    const item = selectedSticker();
    if (!item) return;
    item.size = Number(target.dataset.size);
    state.activeSize = item.size;
    render();
  }
  if (action === "rotate") {
    const item = selectedSticker();
    if (!item) return;
    item.rot += Number(target.dataset.value);
    render();
  }
  if (action === "layer") {
    moveLayer(Number(target.dataset.value));
    render();
  }
  if (action === "delete") {
    state.stickers = state.stickers.filter((item) => item.id !== state.selected);
    state.selected = state.stickers.at(-1)?.id || null;
    render();
  }
  if (action === "confirm") {
    state.screen = "confirm";
    render();
  }
  if (action === "back-editor") {
    state.screen = "editor";
    render();
  }
  if (action === "save") {
    state.screen = "loading";
    render();
  }
  if (action === "final-tab") {
    state.finalTab = Number(target.dataset.tab);
    render();
  }
  if (action === "all") {
    state.screen = "all";
    render();
  }
});

function showStatusToast() {
  state.toast = true;
  if (toastTimer) clearTimeout(toastTimer);
  render();
  toastTimer = setTimeout(() => {
    state.toast = false;
    toastTimer = null;
    render();
  }, 5000);
}

function hideStatusToast() {
  state.toast = false;
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  render();
}

function moveLayer(dir) {
  const item = selectedSticker();
  if (!item || state.stickers.length < 2 || !hasOverlappingSticker(item)) return;
  const ordered = state.stickers
    .filter((entry) => entry.id === item.id || stickersOverlap(item, entry))
    .sort((a, b) => a.z - b.z);
  const index = ordered.findIndex((entry) => entry.id === item.id);
  const next = clamp(index + dir, 0, ordered.length - 1);
  if (next === index) return;
  const other = ordered[next];
  const z = item.z;
  item.z = other.z;
  other.z = z;
}

function svgWrap(inner, color) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${inner(color)}</svg>`;
}

function rocketSvg(color) {
  return svgWrap((c) => `<path d="M56 7c18 10 24 33 14 52L49 80 27 58 48 37C49 25 51 14 56 7Z" fill="${c}"/><circle cx="59" cy="32" r="9" fill="#fff"/><path d="M32 63 19 78l1-21Z" fill="#ff8a00"/><path d="M43 74 28 88l4-21Z" fill="#ffca28"/>`, color);
}

function starSvg(color) {
  return svgWrap((c) => `<path d="m50 7 12 28 31 3-23 20 7 30-27-16-27 16 7-30L7 38l31-3Z" fill="${c}"/>`, color);
}

function planetSvg(color) {
  return svgWrap((c) => `<circle cx="50" cy="50" r="27" fill="${c}"/><path d="M10 58c18 12 59 18 80-10" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M15 64c24 8 55 9 75-8" fill="none" stroke="#7342b8" stroke-width="5" stroke-linecap="round"/>`, color);
}

function heartSvg(color) {
  return svgWrap((c) => `<path d="M50 86C20 62 10 47 16 29c5-15 24-20 34-7 10-13 29-8 34 7 6 18-4 33-34 57Z" fill="${c}"/>`, color);
}

function smileSvg(color) {
  return svgWrap((c) => `<circle cx="50" cy="50" r="39" fill="${c}"/><circle cx="37" cy="42" r="6" fill="#1f1f22"/><circle cx="63" cy="42" r="6" fill="#1f1f22"/><path d="M32 61c10 14 27 15 37 0" fill="none" stroke="#1f1f22" stroke-width="6" stroke-linecap="round"/>`, color);
}

function boltSvg(color) {
  return svgWrap((c) => `<path d="M57 5 18 56h27L38 95l44-56H55Z" fill="${c}"/>`, color);
}

function ballSvg(color) {
  return svgWrap((c) => `<circle cx="50" cy="50" r="39" fill="#fff" stroke="${c}" stroke-width="7"/><path d="M50 12v76M12 50h76M25 23c17 13 33 13 50 0M25 77c17-13 33-13 50 0" fill="none" stroke="${c}" stroke-width="6"/>`, color);
}

function crownSvg(color) {
  return svgWrap((c) => `<path d="M13 36 34 56 50 20l16 36 21-20-8 46H21Z" fill="${c}"/><path d="M24 82h52" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, color);
}

function rainbowSvg(color) {
  return svgWrap(() => `<path d="M17 70a33 33 0 0 1 66 0" fill="none" stroke="#eb5757" stroke-width="12" stroke-linecap="round"/><path d="M29 70a21 21 0 0 1 42 0" fill="none" stroke="#f2c94c" stroke-width="12" stroke-linecap="round"/><path d="M41 70a9 9 0 0 1 18 0" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round"/>`, color);
}

render();
