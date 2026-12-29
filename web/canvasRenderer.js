/**
 * Pure HTML5 Canvas 2D Chart Renderer (zero external chart libraries).
 * Classic Matplotlib / Google Charts analytical style: sharp axes, outward tick marks,
 * dashed gridlines, square-topped grouped bars, and crisp scatter points.
 */
class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pad = { top: 18, right: 24, bottom: 86, left: 70 };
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
    if (!slice.length) return this.drawEmpty("No matching wards.");

    let yMax = 1;
    for (const w of slice) {
      for (const v of w.seriesValues) if (v > yMax) yMax = v;
    }
    yMax *= 1.12;

    // Horizontal dashed grid + Y ticks
    const yStep = this.niceStep(yMax, 6);
    ctx.font = "11.5px -apple-system, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v <= yMax; v += yStep) {
      const py = Math.round(top + plotH - (v / yMax) * plotH) + 0.5;
      if (v > 0) {
        ctx.strokeStyle = "#e5e7eb";
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
        ctx.setLineDash([]);
      }
      // Outward Y tick mark
      ctx.strokeStyle = "#333333";
      ctx.beginPath(); ctx.moveTo(left - 5, py); ctx.lineTo(left, py); ctx.stroke();
      ctx.fillStyle = "#333333";
      ctx.fillText(this.formatNum(v), left - 9, py);
    }

    // Crisp rectangular bars
    const groupW = plotW / slice.length;
    const innerPad = Math.min(14, groupW * 0.14);
    const gap = Math.min(3, Math.max(1, groupW * 0.02));
    const usableW = Math.max(6, groupW - innerPad * 2);
    const barW = Math.max(3, (usableW - gap * Math.max(0, series.length - 1)) / Math.max(1, series.length));

    slice.forEach((w, i) => {
      const gx = left + i * groupW;
      const centerX = Math.round(gx + groupW / 2) + 0.5;
      const isHovered = hoverX !== null && hoverX >= gx && hoverX < gx + groupW;

      if (isHovered) {
        ctx.fillStyle = "rgba(26, 115, 232, 0.07)";
        ctx.fillRect(gx, top, groupW, plotH);
      }

      w.seriesValues.forEach((val, sIdx) => {
        if (val <= 0) return;
        const bh = Math.max(1, (val / yMax) * plotH);
        const bx = gx + innerPad + sIdx * (barW + gap);
        const by = top + plotH - bh;
        ctx.fillStyle = series[sIdx]?.color || "#1f77b4";
        ctx.fillRect(bx, by, barW, bh);

        // Show numeric bar value when zoomed in or hovered
        if ((slice.length <= 8 || isHovered) && bh > 12) {
          ctx.fillStyle = "#333333";
          ctx.font = "10.5px -apple-system, Arial, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText(this.formatNum(val), bx + barW / 2, by - 3);
        }
      });

      this.barHitBoxes.push({ x1: gx, x2: gx + groupW, ward: w, series });

      // Outward X tick mark
      ctx.strokeStyle = "#333333";
      ctx.beginPath(); ctx.moveTo(centerX, top + plotH); ctx.lineTo(centerX, top + plotH + 5); ctx.stroke();

      // Angled ward label
      ctx.save();
      ctx.translate(centerX, top + plotH + 10);
      ctx.rotate(-Math.PI / 5.2);
      ctx.font = isHovered ? "bold 11.5px -apple-system, Arial, sans-serif" : "11.5px -apple-system, Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHovered ? "#1a73e8" : "#222222";
      ctx.fillText(w.ward, 0, 0);
      ctx.restore();
    });

    this.drawPlotBox(left, top, plotW, plotH,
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
    ctx.font = "11.5px -apple-system, Arial, sans-serif";

    // Vertical grid & X ticks
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let x = Math.ceil(vp.xMin / xStep) * xStep; x <= vp.xMax; x += xStep) {
      const px = Math.round(toPx(x)) + 0.5;
      ctx.strokeStyle = "#e5e7eb";
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, top + plotH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#333333";
      ctx.beginPath(); ctx.moveTo(px, top + plotH); ctx.lineTo(px, top + plotH + 5); ctx.stroke();
      ctx.fillStyle = "#333333";
      ctx.fillText(this.formatNum(x), px, top + plotH + 8);
    }

    // Horizontal grid & Y ticks
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(vp.yMin / yStep) * yStep; y <= vp.yMax; y += yStep) {
      const py = Math.round(toPy(y)) + 0.5;
      ctx.strokeStyle = "#e5e7eb";
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(left + plotW, py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#333333";
      ctx.beginPath(); ctx.moveTo(left - 5, py); ctx.lineTo(left, py); ctx.stroke();
      ctx.fillStyle = "#333333";
      ctx.fillText(this.formatNum(y), left - 9, py);
    }

    // Plot scatter points (clean classic Matplotlib dots)
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, plotW, plotH); ctx.clip();
    for (const s of (scatterData.series || [])) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.62;
      for (const p of s.points) {
        const px = toPx(p[0]), py = toPy(p[1]);
        ctx.beginPath();
        ctx.arc(px, py, 3.0, 0, Math.PI * 2);
        ctx.fill();
        this.scatterHitPoints.push({ px, py, area: p[0], price: p[1], ward: p[2], ppm2: p[3], type: s.name, color: s.color });
      }
    }
    ctx.globalAlpha = 1;

    // Hairline crosshair
    if (mousePos && mousePos.x >= left && mousePos.x <= left + plotW && mousePos.y >= top && mousePos.y <= top + plotH) {
      ctx.strokeStyle = "#888888";
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(mousePos.x, top); ctx.lineTo(mousePos.x, top + plotH);
      ctx.moveTo(left, mousePos.y); ctx.lineTo(left + plotW, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (hoveredPoint) {
      ctx.beginPath();
      ctx.arc(hoveredPoint.px, hoveredPoint.py, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = hoveredPoint.color;
      ctx.fill();
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    this.drawPlotBox(left, top, plotW, plotH, "Area (m²)", "Price (Tỷ VNĐ)");
  }

  /** Draws full 4-sided scientific plot frame with crisp dark left/bottom axes. */
  drawPlotBox(left, top, plotW, plotH, xLabel, yLabel) {
    const ctx = this.ctx;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 0.5, top + 0.5, plotW, plotH);

    ctx.strokeStyle = "#333333";
    ctx.beginPath();
    ctx.moveTo(left + 0.5, top);
    ctx.lineTo(left + 0.5, top + plotH + 0.5);
    ctx.lineTo(left + plotW, top + plotH + 0.5);
    ctx.stroke();

    ctx.fillStyle = "#222222";
    ctx.font = "600 12px -apple-system, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(xLabel, left + plotW / 2, this.h - 10);

    ctx.save();
    ctx.translate(16, top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  drawEmpty(msg) {
    this.ctx.fillStyle = "#5f6368";
    this.ctx.font = "13px -apple-system, Arial, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.fillText(msg, this.w / 2, this.h / 2);
  }
}
