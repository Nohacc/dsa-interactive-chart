/**
 * Interactive Chart Controller: connects HTML5 Canvas interactions (Zoom, Pan, Hover,
 * Filter, Undo/Redo, Export PNG) with the Java DSA backend APIs.
 */
const canvas = document.getElementById("chartCanvas");
const renderer = new CanvasRenderer(canvas);
const tooltip = document.getElementById("tooltip");

// Map Vietnamese CSV property types to concise English display labels
const TYPE_EN = {
  "Nhà riêng": "Townhouse",
  "Căn hộ chung cư": "Apartment",
  "Đất": "Land",
  "Kho, nhà xưởng": "Warehouse",
  "Nhà trọ": "Boarding House",
  "Khách sạn": "Hotel",
  "Văn phòng": "Office"
};
const enType = raw => TYPE_EN[raw] || raw;

let state = null;
let mode = "bar";
let barData = null;
let scatterData = null;

let barStart = 0;
let barCount = 12;

let dragging = false;
let dragStart = null;
let dragOriginVp = null;
let dragOriginBarStart = 0;
let mousePos = null;
let hoveredScatterPt = null;
let vpCommitTimer = null;

async function api(url, method = "GET", body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  return res.json();
}

async function refreshAll() {
  state = await api("/api/state");
  renderSidebar();
  await refreshChartData();
}

async function refreshChartData() {
  if (mode === "bar") {
    barData = await api("/api/chart/bar");
    barStart = Math.max(0, Math.min(barStart, Math.max(0, barData.wards.length - barCount)));
    renderTable();
    document.getElementById("chartTitle").textContent =
      `Ward Ranking by ${barData.metricLabel}` + (state.wardFilter ? ` (${state.wardFilter})` : "");
    document.getElementById("chartSubtitle").textContent =
      "Scroll to zoom visible wards · Drag horizontally to pan across 167 wards · Hover to inspect";
    renderLegend(barData.activeSeries);
    renderDsaMetrics([
      ["HashTable groups", `${barData.wards.length} wards`],
      ["MergeSort time", `${barData.queryMs} ms`],
      ["Matched rows", barData.matchedCount.toLocaleString("en-US")]
    ]);
  } else {
    scatterData = await api("/api/chart/scatter", "POST", state.viewport);
    document.getElementById("chartTitle").textContent =
      "Area (m²) vs. Price (B VND)" + (state.wardFilter ? ` (${state.wardFilter})` : "");
    document.getElementById("chartSubtitle").textContent =
      "Scroll to zoom at cursor · Drag to pan · Hover any point for listing details";
    renderLegend(scatterData.series);
    renderDsaMetrics([
      ["BinarySearch slice", `${scatterData.binarySearchSlice.toLocaleString("en-US")} rows`],
      ["Matched in view", scatterData.matchedCount.toLocaleString("en-US")],
      ["Query time", `${scatterData.queryMs} ms`]
    ]);
  }
  draw();
}

function draw() {
  renderer.resize();
  if (mode === "bar" && barData) {
    renderer.drawGroupedBar(barData, barStart, barCount, mousePos ? mousePos.x : null);
  } else if (mode === "scatter" && scatterData && state) {
    renderer.drawScatter(scatterData, state.viewport, mousePos, hoveredScatterPt);
  }
}

function renderLegend(series) {
  let html = (series || []).map(s =>
    `<span class="legend-item"><span class="legend-dot" style="background:${s.color}"></span>${enType(s.name)}</span>`
  ).join("");
  if (mode === "bar" && series && series.length > 1) {
    html += `<span class="legend-item"><span style="display:inline-block;width:14px;height:2px;background:#0f172a;vertical-align:middle"></span>Overall (Rank)</span>`;
  }
  document.getElementById("chartLegend").innerHTML = html;
}

function renderDsaMetrics(pairs) {
  document.getElementById("dsaMetrics").innerHTML = pairs.map(([k, v]) =>
    `<div class="metric-row"><dt>${k}</dt><dd>${v}</dd></div>`
  ).join("");
}

function renderSidebar() {
  document.getElementById("datasetBadge").textContent =
    `${state.totalListings.toLocaleString("en-US")} listings · ${state.totalWards} wards · MergeSort ${state.startupSortMs} ms`;

  const list = document.getElementById("seriesList");
  list.innerHTML = "";
  for (const s of state.allSeries) {
    const label = document.createElement("label");
    label.className = "series-item" + (s.active ? " active" : "");
    label.innerHTML = `<input type="checkbox" ${s.active ? "checked" : ""}>
      <span class="swatch" style="background:${s.color}"></span><span>${enType(s.name)}</span>`;
    label.querySelector("input").onchange = async () => {
      state = await api("/api/series/toggle", "POST", { name: s.name });
      renderSidebar();
      await refreshChartData();
    };
    list.appendChild(label);
  }

  document.getElementById("metricSelect").value = state.metric;
  document.getElementById("sortBtn").textContent =
    state.sortDesc ? "Order: High to Low" : "Order: Low to High";
  document.getElementById("wardInput").value = state.wardFilter || "";

  const undoBtn = document.getElementById("undoBtn");
  const redoBtn = document.getElementById("redoBtn");
  undoBtn.disabled = !state.canUndo;
  redoBtn.disabled = !state.canRedo;
  undoBtn.title = state.undoLabel || "Nothing to undo";
  redoBtn.title = state.redoLabel || "Nothing to redo";

  document.getElementById("drawerLogs").innerHTML =
    state.logs.slice().reverse().map(line => `<div class="log-line">${line}</div>`).join("") ||
    `<div class="log-line">No events recorded yet.</div>`;
}

function renderTable() {
  if (!barData) return;
  const rows = barData.wards.slice(0, 30).map((w, i) => `<tr>
    <td>${i + 1}</td><td><strong>${w.ward}</strong></td>
    <td class="num">${w.count.toLocaleString("en-US")}</td>
    <td class="num">${w.avgPricePerM2}</td>
    <td class="num">${w.avgPrice}</td>
    <td class="num">${w.avgArea}</td>
  </tr>`).join("");
  document.getElementById("drawerTable").innerHTML = `<table>
    <thead><tr><th>#</th><th>Ward (New 2025)</th><th class="num">Listings</th><th class="num">Avg Price/m² (M VND)</th><th class="num">Avg Price (B VND)</th><th class="num">Avg Area (m²)</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

function applyZoom(factor, pivotPx = null) {
  if (mode === "bar") {
    barCount = Math.max(4, Math.min(35, Math.round(barCount * factor)));
    const maxStart = Math.max(0, (barData?.wards.length || 0) - barCount);
    barStart = Math.max(0, Math.min(barStart, maxStart));
    draw();
    return;
  }
  const vp = state.viewport;
  const { left, top, right, bottom } = renderer.pad;
  const plotW = renderer.w - left - right;
  const plotH = renderer.h - top - bottom;
  const rx = pivotPx ? Math.max(0, Math.min(1, (pivotPx.x - left) / plotW)) : 0.5;
  const ry = pivotPx ? Math.max(0, Math.min(1, 1 - (pivotPx.y - top) / plotH)) : 0.5;

  const cx = vp.xMin + rx * (vp.xMax - vp.xMin);
  const cy = vp.yMin + ry * (vp.yMax - vp.yMin);
  const newW = Math.max(5, (vp.xMax - vp.xMin) * factor);
  const newH = Math.max(1, (vp.yMax - vp.yMin) * factor);

  state.viewport = {
    xMin: Math.max(0, cx - rx * newW),
    xMax: Math.max(0, cx - rx * newW) + newW,
    yMin: Math.max(0, cy - ry * newH),
    yMax: Math.max(0, cy - ry * newH) + newH
  };
  scheduleViewportSync();
}

function scheduleViewportSync() {
  refreshChartData();
  clearTimeout(vpCommitTimer);
  vpCommitTimer = setTimeout(async () => {
    state = await api("/api/viewport", "POST", { ...state.viewport, recordHistory: true });
    renderSidebar();
  }, 280);
}

canvas.addEventListener("wheel", e => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  applyZoom(e.deltaY > 0 ? 1.2 : 0.82, { x: e.clientX - rect.left, y: e.clientY - rect.top });
}, { passive: false });

canvas.addEventListener("mousedown", e => {
  dragging = true;
  dragStart = { x: e.clientX, y: e.clientY };
  dragOriginVp = { ...state.viewport };
  dragOriginBarStart = barStart;
});

window.addEventListener("mouseup", () => {
  if (dragging && mode === "scatter") scheduleViewportSync();
  dragging = false;
});

canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  mousePos = { x: e.clientX - rect.left, y: e.clientY - rect.top };

  if (dragging) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (mode === "bar" && barData) {
      const plotW = renderer.w - renderer.pad.left - renderer.pad.right;
      const shift = Math.round((-dx / plotW) * barCount);
      barStart = Math.max(0, Math.min(Math.max(0, barData.wards.length - barCount), dragOriginBarStart + shift));
      draw();
    } else if (mode === "scatter") {
      const plotW = renderer.w - renderer.pad.left - renderer.pad.right;
      const plotH = renderer.h - renderer.pad.top - renderer.pad.bottom;
      const xSpan = dragOriginVp.xMax - dragOriginVp.xMin;
      const ySpan = dragOriginVp.yMax - dragOriginVp.yMin;
      const nxMin = Math.max(0, dragOriginVp.xMin - (dx / plotW) * xSpan);
      const nyMin = Math.max(0, dragOriginVp.yMin + (dy / plotH) * ySpan);
      state.viewport = { xMin: nxMin, xMax: nxMin + xSpan, yMin: nyMin, yMax: nyMin + ySpan };
      refreshChartData();
    }
    return;
  }

  hoveredScatterPt = findNearestScatterPoint();
  draw();
  updateTooltip();
});

canvas.addEventListener("mouseleave", () => {
  mousePos = null;
  hoveredScatterPt = null;
  tooltip.classList.add("hidden");
  draw();
});

function findNearestScatterPoint() {
  if (mode !== "scatter" || !mousePos) return null;
  let best = null, bestDist = 14;
  for (const p of renderer.scatterHitPoints) {
    const d = Math.hypot(p.px - mousePos.x, p.py - mousePos.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return best;
}

function updateTooltip() {
  if (!mousePos) return;
  if (mode === "bar") {
    const hit = renderer.barHitBoxes.find(b => mousePos.x >= b.x1 && mousePos.x < b.x2);
    if (!hit) { tooltip.classList.add("hidden"); return; }
    const rows = hit.series.map((s, idx) =>
      `<div class="tooltip-row"><span><span style="color:${s.color}">■</span> ${enType(s.name)}</span><b>${hit.ward.seriesValues[idx]}</b></div>`
    ).join("");
    tooltip.innerHTML = `<div class="tooltip-title">${hit.ward.ward} (${hit.ward.count} listings)</div>
      <div class="tooltip-row"><span>Overall</span><b>${hit.ward.value} ${barData.unit}</b></div>${rows}`;
  } else {
    if (!hoveredScatterPt) { tooltip.classList.add("hidden"); return; }
    const p = hoveredScatterPt;
    tooltip.innerHTML = `<div class="tooltip-title"><span style="color:${p.color}">■</span> ${enType(p.type)}</div>
      <div class="tooltip-row"><span>Ward</span><b>${p.ward}</b></div>
      <div class="tooltip-row"><span>Area</span><b>${p.area} m²</b></div>
      <div class="tooltip-row"><span>Price</span><b>${p.price} B VND</b></div>
      <div class="tooltip-row"><span>Unit Price</span><b>${p.ppm2} M VND/m²</b></div>`;
  }
  tooltip.style.left = Math.min(renderer.w - 220, Math.max(10, mousePos.x + 14)) + "px";
  tooltip.style.top = Math.max(10, mousePos.y - 12) + "px";
  tooltip.classList.remove("hidden");
}

document.getElementById("modeBar").onclick = () => switchMode("bar");
document.getElementById("modeScatter").onclick = () => switchMode("scatter");

function switchMode(next) {
  mode = next;
  hoveredScatterPt = null;
  tooltip.classList.add("hidden");
  document.getElementById("modeBar").classList.toggle("active", mode === "bar");
  document.getElementById("modeScatter").classList.toggle("active", mode === "scatter");
  document.getElementById("metricSection").style.display = mode === "bar" ? "flex" : "none";
  refreshChartData();
}

document.getElementById("metricSelect").onchange = async e => {
  state = await api("/api/filter", "POST", { metric: e.target.value, ward: state.wardFilter, sortDesc: state.sortDesc });
  renderSidebar(); await refreshChartData();
};

document.getElementById("sortBtn").onclick = async () => {
  state = await api("/api/filter", "POST", { metric: state.metric, ward: state.wardFilter, sortDesc: !state.sortDesc });
  renderSidebar(); await refreshChartData();
};

const wardInput = document.getElementById("wardInput");
const sugBox = document.getElementById("wardSuggestions");
wardInput.oninput = async () => {
  const q = wardInput.value.trim();
  if (!q) { sugBox.classList.remove("open"); return; }
  const res = await api("/api/wards?q=" + encodeURIComponent(q));
  sugBox.innerHTML = res.wards.map(w =>
    `<div class="sug-item" data-ward="${w.ward}"><span>${w.ward}</span><small>${w.count}</small></div>`
  ).join("");
  sugBox.classList.toggle("open", res.wards.length > 0);
  sugBox.querySelectorAll(".sug-item").forEach(el => {
    el.onclick = async () => {
      sugBox.classList.remove("open");
      state = await api("/api/filter", "POST", { metric: state.metric, ward: el.dataset.ward, sortDesc: state.sortDesc });
      renderSidebar(); await refreshChartData();
    };
  });
};

document.getElementById("clearWardBtn").onclick = async () => {
  sugBox.classList.remove("open");
  state = await api("/api/filter", "POST", { metric: state.metric, ward: "", sortDesc: state.sortDesc });
  renderSidebar(); await refreshChartData();
};

document.getElementById("zoomInBtn").onclick = () => applyZoom(0.75);
document.getElementById("zoomOutBtn").onclick = () => applyZoom(1.35);
document.getElementById("resetBtn").onclick = async () => { barStart = 0; barCount = 12; await api("/api/reset", "POST"); await refreshAll(); };
document.getElementById("undoBtn").onclick = async () => { await api("/api/undo", "POST"); await refreshAll(); };
document.getElementById("redoBtn").onclick = async () => { await api("/api/redo", "POST"); await refreshAll(); };

const drawer = document.getElementById("drawer");
const drawerBtn = document.getElementById("drawerBtn");
function toggleDrawer(forceOpen = null) {
  const isHidden = forceOpen === null ? drawer.classList.toggle("hidden") : (drawer.classList.toggle("hidden", !forceOpen), !forceOpen);
  drawerBtn.classList.toggle("active", !isHidden);
  draw();
}
drawerBtn.onclick = () => toggleDrawer();
document.getElementById("closeDrawerBtn").onclick = () => toggleDrawer(false);

document.getElementById("tabTable").onclick = () => {
  document.getElementById("tabTable").classList.add("active");
  document.getElementById("tabLogs").classList.remove("active");
  document.getElementById("drawerTable").classList.remove("hidden");
  document.getElementById("drawerLogs").classList.add("hidden");
};
document.getElementById("tabLogs").onclick = () => {
  document.getElementById("tabLogs").classList.add("active");
  document.getElementById("tabTable").classList.remove("active");
  document.getElementById("drawerLogs").classList.remove("hidden");
  document.getElementById("drawerTable").classList.add("hidden");
};

document.getElementById("exportBtn").onclick = () => {
  const link = document.createElement("a");
  link.download = `hcmc-interactive-chart-${mode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
};

window.addEventListener("resize", draw);
if (new URLSearchParams(location.search).get("mode") === "scatter") {
  mode = "scatter";
  document.getElementById("modeBar").classList.remove("active");
  document.getElementById("modeScatter").classList.add("active");
  document.getElementById("metricSection").style.display = "none";
}
if (location.hash === "#drawer") toggleDrawer(true);
refreshAll();
