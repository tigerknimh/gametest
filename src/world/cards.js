// Which trees and soft filler cards of a tile model never stand ("thinning", gold pass / shortfall pass).
// One rule for the two places that must agree: world.js (the card stays down) and book.js (its flat print is left out
// of the folded-flat twin, so no print lies on the page with nothing rising from it).
import { CONFIG } from '../core/config.js';

/** Soft fillers only: they never block. */
export const THIN_RX = /^(bush|tuft|flowers|fern|desert_flowers|thorn|snowbush|mushrooms)/;

export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/**
 * true: the top-level flap `name` ('bush_g10', loader prefix already stripped) of tile model `model` stays down in every
 * cell. Share = CONFIG.world.cards.thin for undergrowth and treeThin for trees.
 * Fixed per model + name (it was seeded per cell, which no baked print could follow).
 */
export function isThinned(model, name) {
  const C = CONFIG.world.cards;
  if (!C || C.enabled === false) return false;
  name = name.replace(/_x[bf]$/, '');
  const tree = /^(tree|birch|pear|pine|dead_tree|palm)/.test(name);
  if (!tree && !THIN_RX.test(name)) return false;
  const rate = (tree ? C.treeThin : C.thin) * 100;
  if (!(rate > 0)) return false;
  const k = Math.imul(hashStr(model + '/' + name) ^ 0x9e3779b9, 2654435761) >>> 0;
  return (k >>> 8) % 100 < Math.round(rate);
}
