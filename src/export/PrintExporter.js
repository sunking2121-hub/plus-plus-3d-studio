import { renderStepSnapshot } from '../three/SceneViewer.js';
import { BRICK_COLORS, drawPlusPlusIcon2D } from '../three/PlusPlusBrick.js';
import { getStepPartsSummary } from '../models/index.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a high-resolution (3508x2480, 300 DPI A4 Landscape)
 * single-step printable JPG card.
 */
export async function generateSingleStepJpg(model, stepIndex) {
  const W = 3508;
  const H = 2480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const stepData = model.steps[stepIndex];
  const parts = getStepPartsSummary(stepData);

  // Pure white ink-saving background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Clean ink-saving header with bottom border
  ctx.strokeStyle = '#2b2d42';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(90, 220);
  ctx.lineTo(W - 90, 220);
  ctx.stroke();

  // Header text
  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 92px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${model.emoji || '🧱'} ${model.title} — 積木步驟教學卡`, 100, 118);

  // Step pill on top right (outlined, ink-saving)
  drawRoundedRect(ctx, W - 560, 44, 460, 140, 70);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#2b2d42';
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 74px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `第 ${stepData.step} / ${model.steps.length} 步`,
    W - 330,
    116
  );
  ctx.textAlign = 'left';

  // Main 3D Snapshot Card
  const cardX = 90;
  const cardY = 270;
  const cardW = 2280;
  const cardH = 1810;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#4a4e69';
  ctx.stroke();

  const snapshotUrl = renderStepSnapshot(model, stepIndex, 1800, 1400);
  const snapshotImg = await loadImage(snapshotUrl);
  ctx.save();
  drawRoundedRect(ctx, cardX + 20, cardY + 20, cardW - 40, cardH - 40, 34);
  ctx.clip();
  ctx.drawImage(snapshotImg, cardX + 40, cardY + 40, cardW - 80, cardH - 80);
  ctx.restore();

  // Big Step Number badge inside snapshot corner (outlined)
  drawRoundedRect(ctx, cardX + 48, cardY + 48, 176, 176, 38);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#2b2d42';
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 104px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${stepData.step}`, cardX + 136, cardY + 140);
  ctx.textAlign = 'left';

  // Right Panel: Parts Needed
  const sideX = 2430;
  const sideY = 270;
  const sideW = W - sideX - 90;
  const sideH = 1810;
  drawRoundedRect(ctx, sideX, sideY, sideW, sideH, 44);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#4a4e69';
  ctx.stroke();

  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 68px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.fillText('本步驟需要積木', sideX + 70, sideY + 110);

  ctx.strokeStyle = '#cccccc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sideX + 60, sideY + 175);
  ctx.lineTo(sideX + sideW - 60, sideY + 175);
  ctx.stroke();

  if (parts.length === 0) {
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 64px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.fillText('🎉 組合步驟', sideX + 70, sideY + 320);
    ctx.fillStyle = '#444444';
    ctx.font = '50px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.fillText('把前面做好的部分', sideX + 70, sideY + 430);
    ctx.fillText('合體在一起就完成！', sideX + 70, sideY + 510);
  } else {
    let py = sideY + 300;
    for (const part of parts) {
      const palette = BRICK_COLORS[part.color] || BRICK_COLORS.red;
      drawRoundedRect(ctx, sideX + 60, py - 85, sideW - 120, 190, 32);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#bbbbbb';
      ctx.stroke();

      drawPlusPlusIcon2D(ctx, sideX + 200, py + 10, 42, part.color);

      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 62px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      ctx.fillText(palette.label, sideX + 350, py + 12);

      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 84px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`× ${part.count}`, sideX + sideW - 100, py + 14);
      ctx.textAlign = 'left';

      py += 230;
    }
  }

  // Bottom Tip Bar (white + clean border)
  const tipY = 2140;
  const tipH = 250;
  drawRoundedRect(ctx, 90, tipY, W - 180, tipH, 40);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#4a4e69';
  ctx.stroke();

  ctx.fillStyle = '#1a1a1a';
  ctx.font = 'bold 56px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.fillText(`💡 小提示：${stepData.tip}`, 150, tipY + 128);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  return {
    dataUrl,
    filename: `${model.id}-step-${String(stepData.step).padStart(2, '0')}.jpg`,
  };
}

/**
 * Generates high-resolution (3508x2480, 300 DPI A4 Landscape)
 * multi-step instruction sheet pages (8 steps per page in a 4x2 grid).
 */
export async function generateA4SheetPages(model, stepsPerPage = 8) {
  const W = 3508;
  const H = 2480;
  const totalPages = Math.ceil(model.steps.length / stepsPerPage);
  const pages = [];

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Pure white ink-saving background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Header bar
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'bold 74px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${model.emoji || '🧱'} ${model.title} — 3D 積木列印說明卡`,
      90,
      96
    );

    ctx.textAlign = 'right';
    ctx.font = 'bold 54px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#444444';
    ctx.fillText(
      `第 ${pageIdx + 1} / ${totalPages} 頁`,
      W - 90,
      96
    );
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(80, 156);
    ctx.lineTo(W - 80, 156);
    ctx.stroke();

    const cols = 4;
    const rows = 2;
    const marginX = 80;
    const startY = 195;
    const gapX = 48;
    const gapY = 48;
    const cellW = (W - marginX * 2 - gapX * (cols - 1)) / cols;
    const cellH = (H - startY - 80 - gapY * (rows - 1)) / rows;

    const startStep = pageIdx * stepsPerPage;
    const endStep = Math.min(startStep + stepsPerPage, model.steps.length);

    for (let sIdx = startStep; sIdx < endStep; sIdx++) {
      const localIdx = sIdx - startStep;
      const col = localIdx % cols;
      const row = Math.floor(localIdx / cols);
      const x = marginX + col * (cellW + gapX);
      const y = startY + row * (cellH + gapY);

      const stepData = model.steps[sIdx];
      const parts = getStepPartsSummary(stepData);

      // Cell card (white background + crisp border for ink saving)
      drawRoundedRect(ctx, x, y, cellW, cellH, 36);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#4a4e69';
      ctx.stroke();

      // Step number
      ctx.fillStyle = '#222222';
      ctx.font = 'bold 72px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      ctx.fillText(`${stepData.step}`, x + 38, y + 66);

      // Parts mini-list in top-right of cell
      let py = y + 50;
      for (const part of parts.slice(0, 4)) {
        ctx.fillStyle = '#222222';
        ctx.font = 'bold 42px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`${part.count}`, x + cellW - 140, py + 4);
        ctx.textAlign = 'left';
        drawPlusPlusIcon2D(ctx, x + cellW - 76, py, 20, part.color);
        py += 64;
      }

      // 3D Render inside cell
      const snapUrl = renderStepSnapshot(model, sIdx, 820, 740);
      const snapImg = await loadImage(snapUrl);
      const imgAreaY = y + 135;
      const imgAreaH = cellH - 165;
      ctx.save();
      drawRoundedRect(ctx, x + 20, imgAreaY, cellW - 40, imgAreaH, 28);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 20, imgAreaY, cellW - 40, imgAreaH);
      ctx.drawImage(snapImg, x + 24, imgAreaY + 4, cellW - 48, imgAreaH - 8);
      ctx.restore();
    }

    pages.push({
      pageNumber: pageIdx + 1,
      totalPages,
      dataUrl: canvas.toDataURL('image/jpeg', 0.95),
      filename: `${model.id}-A4-sheet-p${pageIdx + 1}.jpg`,
    });
  }

  return pages;
}

export function triggerDownload(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
