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
