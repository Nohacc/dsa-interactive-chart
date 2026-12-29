/**
 * Pure HTML5 Canvas 2D Chart Renderer (zero external chart libraries).
 * Supports Grouped Multi-Series Bar Chart and Multi-Series Scatter Plot with Zoom/Pan & Hover.
 */
class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pad = { top: 30, right: 24, bottom: 72, left: 68 };
    this.barHitBoxes = [];
    this.scatterHitPoints = [];
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.max(1, Math.floor(this.w * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Adaptive 1-2-5 tick spacing for crisp axis grids at any zoom level. */
  niceStep(range, targetTicks = 6) {
    const rough = Math.max(range, 1e-6) / targetTicks;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
    const frac = rough / pow10;
    const nice = frac <= 1.5 ? 1 : frac <= 3 ? 2 : frac <= 7 ? 5 : 10;
    return nice * pow10;
  }

  drawGroupedBar(barData, startIdx, visibleCount, hoverX) {
    const ctx = this.ctx;
    const { top, right, bottom, left } = this.pad;
    const plotW = this.w - left - right;
    const plotH = this.h - top - bottom;
    this.barHitBoxes = [];

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, this.w, this.h);

    const wards = barData.wards || [];
    const series = barData.activeSeries || [];
    const slice = wards.slice(startIdx, startIdx + visibleCount);
    if (!slice.length) return this.drawEmpty("No matching wards for current filter");

    // Compute Y-axis max across all visible ward series bars
    let yMax = 1;
    for (const w of slice) {
      for (const v of w.seriesValues) if (v > yMax) yMax = v;
    }
    yMax *= 1.12;

    // Horizontal grid & Y labels
    const yStep = this.niceStep(yMax, 6);
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= yMax; v += yStep) {
      const py = top + plotH - (v / yMax) * plotH;
      ctx.strokeStyle = "#1e293b";
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(v >= 1000 ? (v / 1000).toFixed(1) + "k" : v.toFixed(v < 10 ? 1 : 0), left - 8, py);
    }

    // Draw grouped bars for each ward
    const groupW = plotW / slice.length;
    const innerPad = Math.min(12, groupW * 0.14);
    const barW = Math.max(3, (groupW - innerPad * 2) / Math.max(1, series.length));

    slice.forEach((w, i) => {
      const gx = left + i * groupW;
      const isHovered = hoverX !== null && hoverX >= gx && hoverX < gx + groupW;
      if (isHovered) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
        ctx.fillRect(gx, top, groupW, plotH);
      }

      w.seriesValues.forEach((val, sIdx) => {
        const bh = (val / yMax) * plotH;
        const bx = gx + innerPad + sIdx * barW;
        const by = top + plotH - bh;
        ctx.fillStyle = series[sIdx]?.color || "#38bdf8";
        ctx.fillRect(bx, by, Math.max(2, barW - 2), bh);
      });

      this.barHitBoxes.push({ x1: gx, x2: gx + groupW, ward: w, series });

      // Tilted ward label
      ctx.save();
      ctx.translate(gx + groupW / 2, top + plotH + 10);
      ctx.rotate(-Math.PI / 5);
      ctx.textAlign = "right";
      ctx.fillStyle = isHovered ? "#38bdf8" : "#cbd5e1";
      ctx.fillText(w.ward, 0, 0);
      ctx.restore();
    });

    // Axes & titles
    this.drawAxes(left, top, plotW, plotH,
      `Wards ${startIdx + 1}–${startIdx + slice.length} of ${wards.length} (Scroll to Zoom, Drag to Pan)`,
      `${barData.metricLabel} (${barData.unit})`);
  }

  drawScatter(scatterData, vp, mousePos) {
    const ctx = this.ctx;
    const { top, right, bottom, left } = this.pad;
    const plotW = this.w - left - right;
    const plotH = this.h - top - bottom;
    this.scatterHitPoints = [];

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, this.w, this.h);

    const toPx = x => left + ((x - vp.xMin) / (vp.xMax - vp.xMin)) * plotW;
    const toPy = y => top + plotH - ((y - vp.yMin) / (vp.yMax - vp.yMin)) * plotH;

    // Adaptive X & Y grid
    const xStep = this.niceStep(vp.xMax - vp.xMin, 7);
    const yStep = this.niceStep(vp.yMax - vp.yMin, 6);
    ctx.font = "11px sans-serif";

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let x = Math.ceil(vp.xMin / xStep) * xStep; x <= vp.xMax; x += xStep) {
      const px = toPx(x);
      ctx.strokeStyle = "#1e293b";
      ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, top + plotH); ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(x.toFixed(xStep < 1 ? 1 : 0), px, top + plotH + 8);
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(vp.yMin / yStep) * yStep; y <= vp.yMax; y += yStep) {
      const py = toPy(y);
      ctx.strokeStyle = "#1e293b";
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(y.toFixed(yStep < 1 ? 1 : 0), left - 8, py);
    }

    // Plot points clipped to plot area
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, plotW, plotH); ctx.clip();
    for (const s of (scatterData.series || [])) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.78;
      for (const p of s.points) {
        const px = toPx(p[0]), py = toPy(p[1]);
        ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
        this.scatterHitPoints.push({ px, py, area: p[0], price: p[1], ward: p[2], ppm2: p[3], type: s.name, color: s.color });
      }
    }
    ctx.globalAlpha = 1;

    // Live hover crosshair
    if (mousePos && mousePos.x >= left && mousePos.x <= left + plotW && mousePos.y >= top && mousePos.y <= top + plotH) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(mousePos.x, top); ctx.lineTo(mousePos.x, top + plotH);
      ctx.moveTo(left, mousePos.y); ctx.lineTo(left + plotW, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    this.drawAxes(left, top, plotW, plotH, "Area (m²)", "Price (Tỷ VNĐ)");
  }

  drawAxes(left, top, plotW, plotH, xLabel, yLabel) {
    const ctx = this.ctx;
    ctx.strokeStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(left, top); ctx.lineTo(left, top + plotH); ctx.lineTo(left + plotW, top + plotH);
    ctx.stroke();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(xLabel, left + plotW / 2, this.h - 14);

    ctx.save();
    ctx.translate(16, top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  drawEmpty(msg) {
    this.ctx.fillStyle = "#94a3b8";
    this.ctx.font = "14px sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.fillText(msg, this.w / 2, this.h / 2);
  }
}
