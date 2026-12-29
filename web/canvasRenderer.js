/**
 * Pure HTML5 Canvas 2D Chart Renderer (zero external chart libraries).
 * Modern analytical style (Observable / Plotly / TradingView inspired): crisp axes,
 * dashed gridlines, clean bars, smooth scatter dots, and live axis coordinate readouts.
 */
class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pad = { top: 18, right: 24, bottom: 84, left: 74 };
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

  niceStep(range, targetTicks = 6) {
    const rough = Math.max(range, 1e-6) / targetTicks;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
    const frac = rough / pow10;
    const nice = frac <= 1.5 ? 1 : frac <= 3 ? 2 : frac <= 7 ? 5 : 10;
    return nice * pow10;
  }

  formatNum(v) {
    if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
    return v < 10 && v % 1 !== 0 ? v.toFixed(1) : Math.round(v).toString();
  }

  drawGroupedBar(barData, startIdx, visibleCount, hoverX) {
    const ctx = this.ctx;
    const { top, right, bottom, left } = this.pad;
    const plotW = this.w - left - right;
    const plotH = this.h - top - bottom;
    this.barHitBoxes = [];

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, this.w, this.h);

    const wards = barData.wards || [];
    const series = barData.activeSeries || [];
    const slice = wards.slice(startIdx, startIdx + visibleCount);
    if (!slice.length) return this.drawEmpty("No wards match the current filter.");

    const showOverall = series.length > 1;
    let yMax = 1;
    for (const w of slice) {
      for (const v of w.seriesValues) if (v > yMax) yMax = v;
      if (showOverall && w.value > yMax) yMax = w.value;
    }
    yMax *= 1.13;

    // Horizontal dashed gridlines & Y ticks
    const yStep = this.niceStep(yMax, 6);
    ctx.font = "500 11.5px Inter, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= yMax; v += yStep) {
      const py = Math.round(top + plotH - (v / yMax) * plotH) + 0.5;
      if (v > 0) {
        ctx.strokeStyle = "#e2e8f0";
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath(); ctx.moveTo(left - 4, py); ctx.lineTo(left, py); ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.fillText(this.formatNum(v), left - 9, py);
    }

    // Grouped vertical bars with subtle 3px top radius
    const groupW = plotW / slice.length;
    const innerPad = Math.min(16, groupW * 0.15);
    const gap = Math.min(4, Math.max(2, groupW * 0.025));
    const usableW = Math.max(6, groupW - innerPad * 2);
    const barW = Math.max(4, (usableW - gap * Math.max(0, series.length - 1)) / Math.max(1, series.length));

    slice.forEach((w, i) => {
      const gx = left + i * groupW;
      const centerX = Math.round(gx + groupW / 2) + 0.5;
      const isHovered = hoverX !== null && hoverX >= gx && hoverX < gx + groupW;

      if (isHovered) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.055)";
        ctx.fillRect(gx + 2, top, groupW - 4, plotH);
      }

      w.seriesValues.forEach((val, sIdx) => {
        if (val <= 0) return;
        const bh = Math.max(2, (val / yMax) * plotH);
        const bx = gx + innerPad + sIdx * (barW + gap);
        const by = top + plotH - bh;
        const r = Math.min(3, barW / 2, bh);

        ctx.fillStyle = series[sIdx]?.color || "#2563eb";
        ctx.globalAlpha = isHovered ? 1 : 0.9;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, bh, [r, r, 0, 0]);
        ctx.fill();

        if ((slice.length <= 8 || isHovered) && bh > 12) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#0f172a";
          ctx.font = "600 10.5px Inter, -apple-system, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(this.formatNum(val), bx + barW / 2, by - 3);
        }
      });
      ctx.globalAlpha = 1;

      this.barHitBoxes.push({ x1: gx, x2: gx + groupW, ward: w, series });

      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath(); ctx.moveTo(centerX, top + plotH); ctx.lineTo(centerX, top + plotH + 4); ctx.stroke();

      ctx.save();
      ctx.translate(centerX, top + plotH + 10);
      ctx.rotate(-Math.PI / 5.4);
      ctx.font = isHovered ? "600 11.5px Inter, -apple-system, sans-serif" : "500 11.5px Inter, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHovered ? "#2563eb" : "#334155";
      ctx.fillText(w.ward, 0, 0);
      ctx.restore();
    });

    // Draw Overall ranking trend line when comparing multiple series
    if (showOverall && slice.length > 1) {
      const pts = slice.map((w, i) => ({
        x: left + i * groupW + groupW / 2,
        y: top + plotH - (w.value / yMax) * plotH
      }));
      ctx.strokeStyle = "rgba(15, 23, 42, 0.72)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();

      for (const p of pts) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }

    this.drawAxes(left, top, plotW, plotH,
      `Wards ${startIdx + 1}–${startIdx + slice.length} of ${wards.length}`,
      `${barData.metricLabel} (${barData.unit})`);
  }

  drawScatter(scatterData, vp, mousePos, hoveredPoint) {
    const ctx = this.ctx;
    const { top, right, bottom, left } = this.pad;
    const plotW = this.w - left - right;
    const plotH = this.h - top - bottom;
    this.scatterHitPoints = [];

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, this.w, this.h);

    const toPx = x => left + ((x - vp.xMin) / (vp.xMax - vp.xMin)) * plotW;
    const toPy = y => top + plotH - ((y - vp.yMin) / (vp.yMax - vp.yMin)) * plotH;

    const xStep = this.niceStep(vp.xMax - vp.xMin, 7);
    const yStep = this.niceStep(vp.yMax - vp.yMin, 6);
    ctx.font = "500 11.5px Inter, -apple-system, sans-serif";

    // Vertical grid & X ticks
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let x = Math.ceil(vp.xMin / xStep) * xStep; x <= vp.xMax; x += xStep) {
      const px = Math.round(toPx(x)) + 0.5;
      ctx.strokeStyle = "#e2e8f0";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, top + plotH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath(); ctx.moveTo(px, top + plotH); ctx.lineTo(px, top + plotH + 4); ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.fillText(this.formatNum(x), px, top + plotH + 8);
    }

    // Horizontal grid & Y ticks
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(vp.yMin / yStep) * yStep; y <= vp.yMax; y += yStep) {
      const py = Math.round(toPy(y)) + 0.5;
      ctx.strokeStyle = "#e2e8f0";
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath(); ctx.moveTo(left - 4, py); ctx.lineTo(left, py); ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.fillText(this.formatNum(y), left - 9, py);
    }

    // Plot dots clipped to frame
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, plotW, plotH); ctx.clip();
    for (const s of (scatterData.series || [])) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.68;
      for (const p of s.points) {
        const px = toPx(p[0]), py = toPy(p[1]);
        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, Math.PI * 2);
        ctx.fill();
        this.scatterHitPoints.push({ px, py, area: p[0], price: p[1], ward: p[2], ppm2: p[3], type: s.name, color: s.color });
      }
    }
    ctx.globalAlpha = 1;

    // Crosshair + live hovered point ring
    const inPlot = mousePos && mousePos.x >= left && mousePos.x <= left + plotW && mousePos.y >= top && mousePos.y <= top + plotH;
    if (inPlot) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.3)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mousePos.x, top); ctx.lineTo(mousePos.x, top + plotH);
      ctx.moveTo(left, mousePos.y); ctx.lineTo(left + plotW, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (hoveredPoint) {
      ctx.beginPath();
      ctx.arc(hoveredPoint.px, hoveredPoint.py, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(37, 99, 235, 0.18)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hoveredPoint.px, hoveredPoint.py, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = hoveredPoint.color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();

    this.drawAxes(left, top, plotW, plotH, "Area (m²)", "Price (B VND)");

    // Live TradingView-style axis coordinate pills on hover
    if (inPlot) {
      const curX = vp.xMin + ((mousePos.x - left) / plotW) * (vp.xMax - vp.xMin);
      const curY = vp.yMin + (1 - (mousePos.y - top) / plotH) * (vp.yMax - vp.yMin);
      this.drawAxisPill(mousePos.x, top + plotH + 14, `${curX.toFixed(0)} m²`);
      this.drawAxisPill(left - 34, mousePos.y, `${curY.toFixed(1)} B`);
    }
  }

  drawAxisPill(cx, cy, label) {
    const ctx = this.ctx;
    ctx.font = "600 10.5px Inter, -apple-system, sans-serif";
    const w = ctx.measureText(label).width + 12;
    const h = 18;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 4);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 0.5);
  }

  drawAxes(left, top, plotW, plotH, xLabel, yLabel) {
    const ctx = this.ctx;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 0.5, top + 0.5, plotW, plotH);

    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(left + 0.5, top);
    ctx.lineTo(left + 0.5, top + plotH + 0.5);
    ctx.lineTo(left + plotW, top + plotH + 0.5);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 12px Inter, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(xLabel, left + plotW / 2, this.h - 10);

    ctx.save();
    ctx.translate(18, top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  drawEmpty(msg) {
    this.ctx.fillStyle = "#64748b";
    this.ctx.font = "500 13.5px Inter, -apple-system, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.fillText(msg, this.w / 2, this.h / 2);
  }
}
