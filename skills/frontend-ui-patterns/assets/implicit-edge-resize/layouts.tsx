/**
 * 三种形态的最小实现：单侧栏 SidePane、居中内容列 PageColumn、内容分栏 SplitColumns。
 * 都复用 EdgeHandle（交互 + 无障碍）与 geometry（计算），只负责测量、定位和持久化。
 * 使用前确保已引入 edge-handle.css。
 */
import { Children, isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { EdgeHandle } from "./EdgeHandle";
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
import { isFiniteNumber, isNumberArray, useStoredValue } from "./use-stored-value";

/** 观察元素内容区宽度；首帧可能为 0，调用方需兜底。deps 变化（如内容从无到有）时重新观察。 */
function useElementWidth<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return [ref, width] as const;
}

/* ---------------------------------------------------------------- 单侧栏 */

export function SidePane({
  storageKey, edge, min, max, defaultWidth, label, className, children,
}: {
  storageKey: string;
  /** 把手在栏的哪一侧：左侧栏用 right（向右拖变宽），右侧栏用 left */
  edge: "left" | "right";
  min: number;
  max: number;
  defaultWidth: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const [stored, setStored] = useStoredValue(storageKey, isFiniteNumber);
  const width = clampPx(stored ?? defaultWidth, min, max, defaultWidth);
  const start = useRef(width);
  const set = (px: number) => setStored(clampPx(px, min, max, defaultWidth));
  return (
    <aside className={className} style={{ position: "relative", width, flexShrink: 0 }} data-side-pane={storageKey}>
      {children}
      <EdgeHandle
        label={label}
        testId={`${storageKey}:${edge}`}
        value={width}
        min={min}
        max={max}
        // 把手一半伸进相邻区域：相邻区域里 DOM 更靠后的定位元素会盖住它，必须给 z-index
        style={{ [edge]: -6, zIndex: 30 }}
        onDragStart={() => { start.current = width; }}
        onDrag={(dx) => set(sidePaneWidth(start.current, dx, edge, min, max))}
        onStep={(dir, large) => set(width + dir * (large ? 64 : 16) * (edge === "right" ? 1 : -1))}
        onHome={() => set(min)}
        onEnd={() => set(max)}
        onReset={() => setStored(undefined)}
      />
    </aside>
  );
}

/* ---------------------------------------------------------------- 居中内容列 */

export function PageColumn({
  storageKey, defaultWidth, minWidth = 560, label = "调整内容宽度", className, children,
}: {
  storageKey: string;
  /** 默认最大宽度（CSS 值，推荐 rem 以跟随界面缩放） */
  defaultWidth: string;
  minWidth?: number;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const HANDLE = 12;
  const [stored, setStored] = useStoredValue(storageKey, isFiniteNumber);
  const [outerRef, outer] = useElementWidth<HTMLDivElement>();
  const [columnRef, column] = useElementWidth<HTMLDivElement>();
  const start = useRef(0);
  const max = Math.max(minWidth, outer);
  const set = (px: number) => setStored(clampPx(px, minWidth, max, column));
  const gutter = Math.max(0, (outer - column) / 2);
  const showHandles = outer >= minWidth + HANDLE * 2 && column > 0;

  return (
    <div ref={outerRef} style={{ position: "relative" }} data-page-column={storageKey}>
      <div ref={columnRef} className={className} style={{ marginInline: "auto", maxWidth: stored ? `${stored}px` : defaultWidth }}>
        {children}
      </div>
      {showHandles && (["left", "right"] as const).map((side) => (
        <EdgeHandle
          key={side}
          label={`${label}（${side === "left" ? "左" : "右"}缘）`}
          testId={`${storageKey}:${side}`}
          value={column}
          min={minWidth}
          max={max}
          // 满宽页面没有留白时内缩，避免与侧栏把手重叠
          style={{ [side]: Math.max(8, gutter - HANDLE / 2), zIndex: 20 }}
          onDragStart={() => { start.current = column; }}
          onDrag={(dx) => set(centeredColumnWidth(start.current, dx, side, minWidth, max))}
          onStep={(dir, large) => set(column + dir * (large ? 96 : 32) * (side === "right" ? 1 : -1))}
          onHome={() => set(minWidth)}
          onEnd={() => set(max)}
          onReset={() => setStored(undefined)}
        />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- 内容分栏 */

export function SplitColumns({
  layoutKey, columnCount, defaultWeights, minColumnWidth = 260, gap = 16, label = "内容分栏", className, children,
}: {
  layoutKey: string;
  /** 期望列数，缺省为子元素个数；容器窄时自动减少 */
  columnCount?: number;
  defaultWeights?: readonly number[];
  minColumnWidth?: number;
  gap?: number;
  label?: string;
  /** 注意：不要在这里加 padding（会让分隔线偏离真实间隙），内边距放外层 */
  className?: string;
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  const [rootRef, width] = useElementWidth<HTMLDivElement>([items.length > 0]);
  const preferred = Math.max(1, Math.min(columnCount ?? items.length, items.length));
  const count = columnCountFor(width, preferred, items.length, minColumnWidth, gap);
  // 偏好按“布局 + 当前列数”分开存，宽屏三列的比例不会套到中屏两列上
  const [stored, setStored] = useStoredValue(`${layoutKey}:${count}`, isNumberArray);
  const defaults = useMemo(
    () => (count === preferred && defaultWeights?.length === count ? defaultWeights : Array<number>(count).fill(1)),
    [count, preferred, defaultWeights],
  );
  const available = Math.max(0, width - gap * (count - 1));
  const weights = count > 1 ? fitWeights(normalizeWeights(stored, defaults), available, minColumnWidth) : [1];
  const start = useRef<number[]>(weights);

  if (items.length === 0) return null;
  return (
    <div
      ref={rootRef}
      className={className}
      style={{ position: "relative", display: "grid", gap, gridTemplateColumns: weights.map((w) => `minmax(0, ${w}fr)`).join(" ") }}
      data-split-columns={layoutKey}
      data-columns={count}
    >
      {items.map((child, index) => (
        // 沿用子元素自身 key：增删项目时不重建其它卡片
        <div key={isValidElement(child) && child.key != null ? child.key : index} style={{ minWidth: 0 }}>
          {child}
        </div>
      ))}
      {count > 1 && Array.from({ length: count - 1 }, (_, index) => {
        const floor = minColumnWidth / Math.max(1, available);
        const pair = weights[index] + weights[index + 1];
        return (
          <EdgeHandle
            key={`${count}-${index}`}
            label={`调整${label}第 ${index + 1} 列宽度`}
            testId={`${layoutKey}:${index}`}
            value={weights[index] * 100}
            min={floor * 100}
            max={(pair - floor) * 100}
            style={{ left: dividerLeft(weights, index, available, gap), transform: "translateX(-50%)", zIndex: 10 }}
            onDragStart={() => { start.current = weights.slice(); }}
            onDrag={(dx) => setStored(resizePair(start.current, index, dx, available, minColumnWidth))}
            onStep={(dir, large) => setStored(resizePair(weights, index, dir * (large ? 64 : 16), available, minColumnWidth))}
            onHome={() => setStored(resizePair(weights, index, -available, available, minColumnWidth))}
            onEnd={() => setStored(resizePair(weights, index, available, available, minColumnWidth))}
            onReset={() => setStored(undefined)}
          />
        );
      })}
    </div>
  );
}
