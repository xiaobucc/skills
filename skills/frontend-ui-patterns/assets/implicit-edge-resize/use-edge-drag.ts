/**
 * 边缘拖拽的事件状态机（React hook）。
 * 负责：指针捕获、拖动起点快照、只认发起拖动的指针、--edge-y 跟随指针、
 * body 光标/选中状态“先存后恢复”、所有退出路径（up / cancel / lostpointercapture / 窗口失焦 / 卸载）回收。
 * 尺寸怎么算交给调用方的 onDrag(deltaPx)，本 hook 不关心布局形态。
 */
import { useCallback, useEffect, useRef, useState } from "react";

export interface EdgeDragOptions {
  /** 拖动中每次 pointermove 调用，deltaPx = 当前 clientX − 按下时 clientX */
  onDrag: (deltaPx: number) => void;
  /** 按下时调用，用于快照起始尺寸；返回 false 可取消本次拖动 */
  onStart?: () => boolean | void;
  /** 拖动结束（任何原因）时调用 */
  onEnd?: () => void;
}

interface DragSession {
  x: number;
  pointerId: number;
  target: HTMLElement;
  cursor: string;
  userSelect: string;
}

export function useEdgeDrag({ onDrag, onStart, onEnd }: EdgeDragOptions) {
  const session = useRef<DragSession | null>(null);
  const [dragging, setDragging] = useState(false);
  // 回调放进 ref：拖动中父组件重渲染不会让监听器拿到旧闭包
  const callbacks = useRef({ onDrag, onStart, onEnd });
  callbacks.current = { onDrag, onStart, onEnd };

  /** 幂等：重复调用无副作用；恢复拖动前保存的样式，而不是一律清空 */
  const release = useCallback(() => {
    const s = session.current;
    if (!s) return;
    session.current = null;
    document.body.style.cursor = s.cursor;
    document.body.style.userSelect = s.userSelect;
    if (s.target.hasPointerCapture(s.pointerId)) s.target.releasePointerCapture(s.pointerId);
    setDragging(false);
    callbacks.current.onEnd?.();
  }, []);

  useEffect(() => {
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("blur", release);
      release();
    };
  }, [release]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || session.current) return;
    if (callbacks.current.onStart?.() === false) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    session.current = {
      x: e.clientX,
      pointerId: e.pointerId,
      target: e.currentTarget,
      cursor: document.body.style.cursor,
      userSelect: document.body.style.userSelect,
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    setDragging(true);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    // 悬停时也更新，柔光线才能跟着指针上下移动
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--edge-y", `${e.clientY - rect.top}px`);
    const s = session.current;
    if (!s || e.pointerId !== s.pointerId) return;
    callbacks.current.onDrag(e.clientX - s.x);
  }, []);

  return {
    dragging,
    /** 布局几何变化（列数、容器宽度）时调用，中止基于旧几何的拖动 */
    cancel: release,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
    },
  };
}
