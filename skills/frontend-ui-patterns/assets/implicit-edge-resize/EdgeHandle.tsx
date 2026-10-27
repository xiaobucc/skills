/**
 * 通用隐式边缘：可访问的分隔条 + 拖动 + 键盘 + 双击复位。视觉全部交给 edge-handle.css。
 * 布局组件（SidePane / PageColumn / SplitColumns）负责定位和尺寸计算。
 */
import type { CSSProperties } from "react";
import { useEdgeDrag } from "./use-edge-drag";

export interface EdgeHandleProps {
  label: string;
  /** 当前值与范围，供读屏（px 或百分比，由调用方决定口径） */
  value: number;
  min: number;
  max: number;
  /** 拖动：按下时快照，移动时给 Δx */
  onDragStart: () => void;
  onDrag: (deltaPx: number) => void;
  /** 键盘：按方向/步长调整（direction: -1 左 / +1 右） */
  onStep: (direction: -1 | 1, large: boolean) => void;
  onHome: () => void;
  onEnd: () => void;
  onReset: () => void;
  style?: CSSProperties;
  /** 测试与调试用的稳定标识 */
  testId?: string;
}

export function EdgeHandle(props: EdgeHandleProps) {
  const { dragging, handlers } = useEdgeDrag({ onStart: props.onDragStart, onDrag: props.onDrag });

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") props.onStep(e.key === "ArrowRight" ? 1 : -1, e.shiftKey);
    else if (e.key === "Home") props.onHome();
    else if (e.key === "End") props.onEnd();
    else if (e.key === "Enter") props.onReset();
    else return;
    e.preventDefault();
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`${props.label}（拖动或方向键调整，双击或 Enter 复位）`}
      aria-valuenow={Math.round(props.value)}
      aria-valuemin={Math.round(props.min)}
      aria-valuemax={Math.round(props.max)}
      tabIndex={0}
      title="拖动调整宽度，双击恢复默认"
      className="edge-handle"
      data-edge-handle={props.testId}
      data-dragging={dragging ? "" : undefined}
      style={props.style}
      onDoubleClick={props.onReset}
      onKeyDown={onKeyDown}
      {...handlers}
    />
  );
}
