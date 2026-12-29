/**
 * Interactive Chart Controller: connects HTML5 Canvas interactions (Zoom, Pan, Hover,
 * Filter, Undo/Redo, Export PNG) with the Java DSA backend APIs.
 */
const canvas = document.getElementById("chartCanvas");
const renderer = new CanvasRenderer(canvas);
const tooltip = document.getElementById("tooltip");

let state = null;
let mode = "bar"; // "bar" or "scatter"
let barData = null;
let scatterData = null;

// Bar-mode zoom/pan state (window of ranked wards)
let barStart = 0;
let barCount = 12;

// Drag/pan & hover tracking
let dragging = false;
let dragStart = null;
let dragOriginVp = null;
let dragOriginBarStart = 0;
let mousePos = null;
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
    updateDsaMetrics(`CustomHashTable: ${barData.wards.length} wards\nMergeSort: ${barData.queryMs} ms\nMatched: ${barData.matchedCount.toLocaleString()} rows`);
  } else {
    const vp = state.viewport;
    scatterData = await api("/api/chart/scatter", "POST", vp);
    updateDsaMetrics(`BinarySearch slice: ${scatterData.binarySearchSlice.toLocaleString()} rows\nMatched in view: ${scatterData.matchedCount.toLocaleString()}\nQuery time: ${scatterData.queryMs} ms`);
  }
  draw();
}

function draw() {
  renderer.resize();
  if (mode === "bar" && barData) {
    renderer.drawGroupedBar(barData, barStart, barCount, mousePos ? mousePos.x : null);
  } else if (mode === "scatter" && scatterData && state) {
    renderer.drawScatter(scatterData, state.viewport, mousePos);
  }
}

function renderSidebar() {
  document.getElementById("datasetBadge").textContent =
    `${state.totalListings.toLocaleString()} listings • ${state.totalWards} wards (Startup MergeSort: ${state.startupSortMs} ms)`;

  const list = document.getElementById("seriesList");
  list.innerHTML = "";
  for (const s of state.allSeries) {
    const div = document.createElement("label");
    div.className = "series-item";
    div.innerHTML = `<input type="checkbox" ${s.active ? "checked" : ""}>
      <span class="swatch" style="background:${s.color}"></span><span>${s.name}</span>`;
    div.querySelector("input").onchange = async () => {
      state = await api("/api/series/toggle", "POST", { name: s.name });
      renderSidebar();
      await refreshChartData();
    };
    list.appendChild(div);
  }

  document.getElementById("metricSelect").value = state.metric;
  document.getElementById("sortBtn").textContent = state.sortDesc ? "DESC" : "ASC";
  document.getElementById("wardInput").value = state.wardFilter || "";

  const undoBtn = document.getElementById("undoBtn");
  const redoBtn = document.getElementById("redoBtn");
  undoBtn.disabled = !state.canUndo;
  redoBtn.disabled = !state.canRedo;
  undoBtn.title = state.undoLabel || "Nothing to undo";
  redoBtn.title = state.redoLabel || "Nothing to redo";

  // Observer log queue
  const logEl = document.getElementById("drawerLogs");
  logEl.innerHTML = state.logs.slice().reverse().map(l => `<div class="log-line">${l}</div>`).join("") || "<p>No events yet.</p>";
}

function renderTable() {
  if (!barData) return;
  const rows = barData.wards.slice(0, 30).map((w, i) => `<tr>
    <td>${i + 1}</td><td>${w.ward}</td><td>${w.count}</td>
    <td>${w.avgPricePerM2}</td><td>${w.avgPrice}</td><td>${w.avgArea}</td>
  </tr>`).join("");
  document.getElementById("drawerTable").innerHTML = `<table>
    <thead><tr><th>#</th><th>Phường/Xã Mới</th><th>Count</th><th>Price/m² (Tr)</th><th>Avg Price (Tỷ)</th><th>Avg Area (m²)</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
}

function updateDsaMetrics(text) {
  document.getElementById("dsaMetrics").textContent = text;
}

// --- Zoom & Pan Controls ---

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
  }, 300);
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
  draw();
  updateTooltip();
});

canvas.addEventListener("mouseleave", () => {
  mousePos = null;
  tooltip.classList.add("hidden");
  draw();
});

function updateTooltip() {
  if (!mousePos) return;
  if (mode === "bar") {
    const hit = renderer.barHitBoxes.find(b => mousePos.x >= b.x1 && mousePos.x < b.x2);
    if (!hit) { tooltip.classList.add("hidden"); return; }
    const lines = hit.series.map((s, idx) =>
      `<span style="color:${s.color}">●</span> ${s.name}: <b>${hit.ward.seriesValues[idx]}</b>`
    ).join("<br>");
    tooltip.innerHTML = `<b>${hit.ward.ward}</b> (${hit.ward.count} tin)<br>Overall: <b>${hit.ward.value} ${barData.unit}</b><br>${lines}`;
  } else {
    let best = null, bestDist = 14;
    for (const p of renderer.scatterHitPoints) {
      const d = Math.hypot(p.px - mousePos.x, p.py - mousePos.y);
      if (d < bestDist) { bestDist = d; best = p; }
    }
    if (!best) { tooltip.classList.add("hidden"); return; }
    tooltip.innerHTML = `<span style="color:${best.color}">●</span> <b>${best.type}</b><br>
      Phường: <b>${best.ward}</b><br>Area: <b>${best.area} m²</b> • Price: <b>${best.price} Tỷ</b><br>Price/m²: <b>${best.ppm2} Tr/m²</b>`;
  }
  tooltip.style.left = Math.min(renderer.w - 230, mousePos.x + 14) + "px";
  tooltip.style.top = Math.max(10, mousePos.y - 10) + "px";
  tooltip.classList.remove("hidden");
}

// --- Toolbar & Filter Event Listeners ---

document.getElementById("modeBar").onclick = () => switchMode("bar");
document.getElementById("modeScatter").onclick = () => switchMode("scatter");

function switchMode(next) {
  mode = next;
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

// BST Ward Search autocomplete
const wardInput = document.getElementById("wardInput");
const sugBox = document.getElementById("wardSuggestions");
wardInput.oninput = async () => {
  const q = wardInput.value.trim();
  if (!q) { sugBox.classList.remove("open"); return; }
  const res = await api("/api/wards?q=" + encodeURIComponent(q));
  sugBox.innerHTML = res.wards.map(w =>
    `<div class="sug-item" data-ward="${w.ward}"><span>${w.ward}</span><small>${w.count} tin</small></div>`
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

document.getElementById("drawerBtn").onclick = () => {
  document.getElementById("drawer").classList.toggle("hidden");
  draw();
};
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
refreshAll();
