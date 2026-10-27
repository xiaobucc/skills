import { describe, expect, it } from "vitest";
import {
  centeredColumnWidth,
  clampPx,
  columnCountFor,
  dividerLeft,
  fitWeights,
  normalizeWeights,
  resizePair,
  sidePaneWidth,
} from "./geometry";

describe("clampPx", () => {
  it("钳制、取整，非法值回退", () => {
    expect(clampPx(10, 180, 360, 240)).toBe(180);
    expect(clampPx(999, 180, 360, 240)).toBe(360);
    expect(clampPx(240.6, 180, 360, 240)).toBe(241);
    expect(clampPx(Number.NaN, 180, 360, 240)).toBe(240);
  });
});

describe("normalizeWeights", () => {
  it("归一化；长度不符、非正、非数回退默认", () => {
    expect(normalizeWeights([2, 1], [1, 1])).toEqual([2 / 3, 1 / 3]);
    expect(normalizeWeights([2], [1, 1])).toEqual([0.5, 0.5]);
    expect(normalizeWeights([0, 1], [1, 1])).toEqual([0.5, 0.5]);
    expect(normalizeWeights("bad", [3, 1])).toEqual([0.75, 0.25]);
  });
});

describe("columnCountFor", () => {
  it("按容器宽度减列，测量未就绪时为 1", () => {
    expect(columnCountFor(1000, 3, 3, 260, 16)).toBe(3);
    expect(columnCountFor(800, 3, 3, 260, 16)).toBe(2);
    expect(columnCountFor(400, 3, 3, 260, 16)).toBe(1);
    expect(columnCountFor(1200, 3, 2, 260, 16)).toBe(2);
    expect(columnCountFor(0, 3, 3, 260, 16)).toBe(1);
    expect(columnCountFor(Number.NaN, 3, 3, 260, 16)).toBe(1);
  });
});

describe("fitWeights / resizePair", () => {
  it("拟合后总和为 1 且每列不低于最小宽度", () => {
    const fitted = fitWeights([0.7, 0.2, 0.1], 900, 260);
    expect(fitted.reduce((s, v) => s + v, 0)).toBeCloseTo(1);
    expect(fitted.every((v) => v >= 260 / 900 - 1e-9)).toBe(true);
    expect(fitWeights([0.7, 0.3], 0, 260)).toEqual([0.5, 0.5]);
    expect(fitWeights([], 900, 260)).toEqual([]);
  });

  it("只改相邻两列，极限停在最小宽度，非法增量不变", () => {
    const next = resizePair([0.5, 0.3, 0.2], 0, 100, 1000, 260);
    expect(next[0] + next[1]).toBeCloseTo(0.8);
    expect(next[2]).toBe(0.2);
    expect(resizePair([0.5, 0.5], 0, -9999, 1000, 260)).toEqual([0.26, 0.74]);
    expect(resizePair([0.5, 0.5], 0, 9999, 1000, 260)).toEqual([0.74, 0.26]);
    expect(resizePair([0.5, 0.5], 0, Number.NaN, 1000, 260)).toEqual([0.5, 0.5]);
    expect(resizePair([0.5, 0.5], 5, 10, 1000, 260)).toEqual([0.5, 0.5]);
  });

  it("分隔线位于两列间隙中心", () => {
    expect(dividerLeft([0.5, 0.5], 0, 984, 16)).toBe(0.5 * 984 + 8);
  });
});

describe("居中内容列 / 单侧栏", () => {
  it("居中列一侧拖 Δx，宽度变化 2Δx；左缘向左为正", () => {
    expect(centeredColumnWidth(900, 30, "right", 560, 1400)).toBe(960);
    expect(centeredColumnWidth(900, -30, "left", 560, 1400)).toBe(960);
    expect(centeredColumnWidth(900, -9999, "right", 560, 1400)).toBe(560);
  });

  it("单侧栏方向随把手位置", () => {
    expect(sidePaneWidth(240, 40, "right", 180, 360)).toBe(280);
    expect(sidePaneWidth(384, 40, "left", 300, 720)).toBe(344);
  });
});
