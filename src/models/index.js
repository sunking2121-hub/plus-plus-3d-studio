import { santaClausModel } from './santaClaus.js';
import { christmasTreeModel } from './christmasTree.js';
import { snowmanModel } from './snowman.js';
import { elfModel } from './elf.js';
import { rudolphModel } from './rudolph.js';
import { miniHeartModel } from './miniHeart.js';

export const BUILTIN_MODELS = [
  santaClausModel,
  christmasTreeModel,
  snowmanModel,
  elfModel,
  rudolphModel,
  miniHeartModel,
];

/**
 * Splits multi-piece steps into smaller micro-steps (max 2 pieces each)
 * so young children can follow along one or two bricks at a time.
 */
export function expandModelSteps(model, maxPerStep = 2) {
  const expanded = [];
  let counter = 1;

  for (const s of model.steps) {
    const pieces = s.pieces || [];
    if (pieces.length <= maxPerStep) {
      expanded.push({ ...s, step: counter++ });
      continue;
    }

    const totalChunks = Math.ceil(pieces.length / maxPerStep);
    for (let c = 0; c < totalChunks; c++) {
      const chunk = pieces.slice(c * maxPerStep, (c + 1) * maxPerStep);
      expanded.push({
        ...s,
        step: counter++,
        tip: `${s.tip}（原第 ${s.step} 步之 ${c + 1}/${totalChunks}）`,
        pieces: chunk,
      });
    }
  }

  return {
    ...model,
    subtitle: `${model.title} · 細分 ${expanded.length} 步驟`,
    steps: expanded,
  };
}

/**
 * Computes color counts for a single step.
 * Returns array of { color, count } sorted by count desc.
 */
export function getStepPartsSummary(stepData) {
  const counts = new Map();
  for (const p of stepData.pieces || []) {
    counts.set(p.color, (counts.get(p.color) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([color, count]) => ({ color, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Computes total pieces needed across the entire model.
 */
export function getTotalModelParts(model) {
  const counts = new Map();
  for (const step of model.steps) {
    for (const p of step.pieces || []) {
      counts.set(p.color, (counts.get(p.color) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([color, count]) => ({ color, count }))
    .sort((a, b) => b.count - a.count);
}
