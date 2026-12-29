/**
 * Pure HTML5 Canvas 2D Chart Renderer (zero external chart libraries).
 * Architectural light theme: top-rounded grouped bars, crisp scatter points, 1-2-5 adaptive grids.
 */
class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pad = { top: 20, right: 24, bottom: 84, left: 72 };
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

  /** Adaptive 1-2-5 tick spacing for clean axis labels at any zoom level. */
  niceStep(range, targetTicks = 6) {
    const rough = Math.max(range, 1e-6) / targetTicks;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
    const frac = rough / pow10;
    const nice = frac <= 1.5 ? 1 : frac <= 3 ? 2 : frac <= 7 ? 5 : 10;
    return nice * pow10;
  }

  formatNum(v) {
    if (v >= 1000) return (v / 1000).toFixed(1) + "k";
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

    let yMax = 1;
    for (const w of slice) {
      for (const v of w.seriesValues) if (v > yMax) yMax = v;
    }
    yMax *= 1.14;

    // Horizontal hairline grid & Y labels
    const yStep = this.niceStep(yMax, 6);
    ctx.font = "500 12px Inter, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= yMax; v += yStep) {
      const py = Math.round(top + plotH - (v / yMax) * plotH) + 0.5;
      ctx.strokeStyle = v === 0 ? "#d0d5dd" : "#eef0f4";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.fillStyle = "#667085";
      ctx.fillText(this.formatNum(v), left - 10, py);
    }

    // Grouped bars with top-rounded corners
    const groupW = plotW / slice.length;
    const innerPad = Math.min(16, groupW * 0.16);
    const gap = Math.min(4, Math.max(2, groupW * 0.03));
    const usableW = Math.max(6, groupW - innerPad * 2);
    const barW = Math.max(4, (usableW - gap * Math.max(0, series.length - 1)) / Math.max(1, series.length));

    slice.forEach((w, i) => {
      const gx = left + i * groupW;
      const isHovered = hoverX !== null && hoverX >= gx && hoverX < gx + groupW;

      if (isHovered) {
        ctx.fillStyle = "rgba(15, 118, 110, 0.06)";
        ctx.beginPath();
        ctx.roundRect(gx + 3, top, groupW - 6, plotH, 6);
        ctx.fill();
      }

      w.seriesValues.forEach((val, sIdx) => {
        if (val <= 0) return;
        const bh = Math.max(2, (val / yMax) * plotH);
        const bx = gx + innerPad + sIdx * (barW + gap);
        const by = top + plotH - bh;
        const radius = Math.min(5, barW / 2, bh);

        ctx.fillStyle = series[sIdx]?.color || "#0f766e";
        ctx.globalAlpha = isHovered ? 1 : 0.88;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, bh, [radius, radius, 0, 0]);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      this.barHitBoxes.push({ x1: gx, x2: gx + groupW, ward: w, series });

      // Tilted ward label
      ctx.save();
      ctx.translate(gx + groupW / 2, top + plotH + 12);
      ctx.rotate(-Math.PI / 5.5);
      ctx.font = isHovered ? "600 12px Inter, -apple-system, sans-serif" : "500 12px Inter, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHovered ? "#0f766e" : "#344054";
      ctx.fillText(w.ward, 0, 0);
      ctx.restore();
    });

    this.drawAxes(left, top, plotW, plotH,
      `Showing wards ${startIdx + 1} to ${startIdx + slice.length} of ${wards.length}`,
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
    ctx.font = "500 12px Inter, -apple-system, sans-serif";

    // Vertical grid & X ticks
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let x = Math.ceil(vp.xMin / xStep) * xStep; x <= vp.xMax; x += xStep) {
      const px = Math.round(toPx(x)) + 0.5;
      ctx.strokeStyle = "#eef0f4";
      ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, top + plotH); ctx.stroke();
      ctx.fillStyle = "#667085";
      ctx.fillText(this.formatNum(x), px, top + plotH + 10);
    }

    // Horizontal grid & Y ticks
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(vp.yMin / yStep) * yStep; y <= vp.yMax; y += yStep) {
      const py = Math.round(toPy(y)) + 0.5;
      ctx.strokeStyle = "#eef0f4";
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.fillStyle = "#667085";
      ctx.fillText(this.formatNum(y), left - 10, py);
    }

    // Plot points clipped cleanly inside chart frame
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, plotW, plotH); ctx.clip();

    for (const s of (scatterData.series || [])) {
      ctx.fillStyle = s.color;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.8;
      for (const p of s.points) {
        const px = toPx(p[0]), py = toPy(p[1]);
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(px, py, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        this.scatterHitPoints.push({ px, py, area: p[0], price: p[1], ward: p[2], ppm2: p[3], type: s.name, color: s.color });
      }
    }
    ctx.globalAlpha = 1;

    // Crosshair & active point highlight ring
    if (mousePos && mousePos.x >= left && mousePos.x <= left + plotW && mousePos.y >= top && mousePos.y <= top + plotH) {
      ctx.strokeStyle = "rgba(15, 118, 110, 0.25)";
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
      ctx.fillStyle = "rgba(15, 118, 110, 0.16)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hoveredPoint.px, hoveredPoint.py, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = hoveredPoint.color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();

    this.drawAxes(left, top, plotW, plotH, "Area (m²)", "Price (Tỷ VNĐ)");
  }

  drawAxes(left, top, plotW, plotH, xLabel, yLabel) {
    const ctx = this.ctx;
    ctx.strokeStyle = "#d0d5dd";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left + 0.5, top);
    ctx.lineTo(left + 0.5, top + plotH + 0.5);
    ctx.lineTo(left + plotW, top + plotH + 0.5);
    ctx.stroke();

    ctx.fillStyle = "#475467";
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
    this.ctx.fillStyle = "#667085";
    this.ctx.font = "500 14px Inter, -apple-system, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.fillText(msg, this.w / 2, this.h / 2);
  }
}
