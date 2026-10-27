/** 演示页：三种形态同屏，供 e2e 与人工目检。真实项目里把它们分别接到对应布局即可。 */
import { createRoot } from "react-dom/client";
import "./edge-handle.css";
import { PageColumn, SidePane, SplitColumns } from "./layouts";

const card = { border: "1px solid #dde3ec", borderRadius: 12, background: "#fff", padding: 16, minHeight: 160 } as const;

function Demo() {
  return (
    <div style={{ display: "flex", height: "100vh", background: "#f5f7fa", fontFamily: "system-ui" }}>
      <SidePane storageKey="demo.nav" edge="right" min={180} max={360} defaultWidth={240} label="调整菜单栏宽度">
        <nav style={{ height: "100%", borderRight: "1px solid #dde3ec", padding: 16 }} data-testid="nav">菜单栏</nav>
      </SidePane>
      <main style={{ flex: 1, minWidth: 0, overflowY: "auto" }}>
        <PageColumn storageKey="demo.page" defaultWidth="64rem">
          <div style={{ padding: "28px 32px" }}>
            <h1 style={{ fontSize: 20 }}>演示页</h1>
            <SplitColumns layoutKey="demo.split" defaultWeights={[2, 1]} label="主内容">
              <section key="todo" style={card}>今日待办</section>
              <section key="side" style={card}>节奏 / 水位</section>
            </SplitColumns>
          </div>
        </PageColumn>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
