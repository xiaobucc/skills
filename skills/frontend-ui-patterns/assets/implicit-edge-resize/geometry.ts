/**
 * 隐式边缘拖拽的纯几何计算：无 DOM、无框架依赖，可直接单测与跨框架复用。
 * 所有函数对 NaN / 0 / 非法输入都返回可用值，避免首帧测量或坏偏好导致白屏。
 */

/** 钳制到 [min, max]；非有限数回退 fallback。结果取整，避免亚像素抖动写进偏好。 */
export function clampPx(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return Math.round(fallback);
  return Math.round(Math.min(Math.max(value, min), Math.max(min, max)));
}

/** 权重归一化：长度不符、含非正数或非有限数时回退 defaults（defaults 也非法则均分）。 */
export function normalizeWeights(value: unknown, defaults: readonly number[]): number[] {
  const valid = (input: unknown): input is number[] =>
    Array.isArray(input) &&
    input.length === defaults.length &&
    input.every((n) => typeof n === "number" && Number.isFinite(n) && n > 0);
  const source = valid(value) ? value : valid(defaults) ? [...defaults] : defaults.map(() => 1);
  const total = source.reduce((sum, n) => sum + n, 0);
  if (!(total > 0) || !Number.isFinite(total)) return defaults.map(() => 1 / Math.max(1, defaults.length));
  return source.map((n) => n / total);
}

/** 按容器宽度决定实际列数：不超过期望列数与项目数，且每列不低于 minColumn。测量未就绪时为 1。 */
export function columnCountFor(width: number, preferred: number, items: number, minColumn: number, gap: number): number {
  if (![width, preferred, items, minColumn, gap].every(Number.isFinite) || width <= 0) return 1;
  return Math.max(1, Math.min(preferred, items, Math.floor((width + gap) / (minColumn + gap))));
}

/**
 * 把权重拟合到可用宽度：低于最小列宽的列钳到最小值，其余列按原比例分剩余宽度。
 * 只影响本次渲染，不改写偏好——窗口变宽后原比例自然恢复。
 */
export function fitWeights(weights: readonly number[], available: number, minColumn: number): number[] {
  const count = weights.length;
  if (count === 0) return [];
  const normalized = normalizeWeights(weights, weights.map(() => 1));
  if (!(available > minColumn * count)) return weights.map(() => 1 / count);
  const floor = minColumn / available;
  const result = normalized.slice();
  const active = new Set(normalized.map((_, i) => i));
  let rest = 1;
  while (active.size > 0) {
    const total = [...active].reduce((sum, i) => sum + normalized[i], 0);
    const small = [...active].filter((i) => (normalized[i] / total) * rest < floor);
    if (small.length === 0) {
      for (const i of active) result[i] = (normalized[i] / total) * rest;
      break;
    }
    for (const i of small) {
      result[i] = floor;
      rest -= floor;
      active.delete(i);
    }
  }
  return result;
}

/** 拖动第 index 与 index+1 列之间的边界 deltaPx：两列之和不变，两侧都不低于最小列宽。 */
export function resizePair(weights: readonly number[], index: number, deltaPx: number, available: number, minColumn: number): number[] {
  const result = weights.slice();
  if (index < 0 || index >= weights.length - 1 || !(available > 0) || !Number.isFinite(deltaPx)) return result;
  const pair = weights[index] + weights[index + 1];
  const floor = Math.min(minColumn / available, pair / 2);
  result[index] = Math.max(floor, Math.min(pair - floor, weights[index] + deltaPx / available));
  result[index + 1] = pair - result[index];
  return result;
}

/** 第 index 条分隔线中心相对容器左边的像素位置（列宽按权重 × 可用宽度，列间为 gap）。 */
export function dividerLeft(weights: readonly number[], index: number, available: number, gap: number): number {
  const before = weights.slice(0, index + 1).reduce((sum, w) => sum + w, 0);
  return before * available + gap * index + gap / 2;
}

/**
 * 居中内容列：拖动一侧边缘 deltaPx 后的新宽度。
 * 内容列居中，一侧移动 Δx 时两侧各需移动 Δx，宽度变化为 2·Δx，指针才能始终贴住边缘。
 * side=right 时向右为正；side=left 时向左为正。
 */
export function centeredColumnWidth(startWidth: number, deltaPx: number, side: "left" | "right", min: number, max: number): number {
  const signed = side === "right" ? deltaPx : -deltaPx;
  return clampPx(startWidth + signed * 2, min, max, startWidth);
}

/** 单侧栏：拖动后的新宽度。edge=right 表示把手在栏的右侧（向右拖变宽），left 反之。 */
export function sidePaneWidth(startWidth: number, deltaPx: number, edge: "left" | "right", min: number, max: number): number {
  return clampPx(startWidth + (edge === "right" ? deltaPx : -deltaPx), min, max, startWidth);
}
