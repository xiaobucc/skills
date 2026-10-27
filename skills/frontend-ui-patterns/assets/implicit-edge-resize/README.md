# implicit-edge-resize 示例代码

隐式边缘拖拽调宽的参考实现。说明与经验见 [`references/patterns/implicit-edge-resize.md`](../../references/patterns/implicit-edge-resize.md)。

| 文件 | 作用 | 可复用程度 |
| --- | --- | --- |
| `geometry.ts` | 纯函数：钳制、权重归一与拟合、按容器定列数、相邻列调整、居中列/侧栏换算、分隔线位置 | 框架无关，直接复制 |
| `geometry.test.ts` | 上述函数的边界单测（NaN、0、极值、坏输入） | 随 `geometry.ts` 一起复制 |
| `edge-handle.css` | 隐式视觉：透明命中区 + `::after` 柔光线，悬停才显示 | 框架无关；把 `--edge-line` / `--edge-accent` 映射到项目令牌 |
| `use-edge-drag.ts` | React hook：指针捕获、Δx、`--edge-y`、body 样式保存/恢复、全部退出路径回收 | React；其它框架照事件序列改写 |
| `EdgeHandle.tsx` | 通用分隔条：`role="separator"`、aria、键盘、双击复位 | React |
| `use-stored-value.ts` | 最小 localStorage 持久化（带读取校验） | 示例用；项目里换成已有偏好 store |
| `layouts.tsx` | 三种形态：`SidePane` / `PageColumn` / `SplitColumns` | React；按项目样式方案调整 |
| `demo.tsx` + `index.html` | 三种形态同屏的演示页 | 仅演示 |
| `edge-resize.e2e.ts` | Playwright 行为验收（node 脚本，不依赖 `@playwright/test`） | 改选择器后可复用到项目 |
| `run-demo-e2e.mjs` | 一键验收：同进程起 Vite → 异步子进程跑 e2e → 关闭 Vite，不留孤儿进程 | 可改成项目自己的“起服务 + 跑浏览器用例”入口 |

## 接入步骤（React 项目）

1. 复制 `geometry.ts`、`edge-handle.css`、`use-edge-drag.ts`、`EdgeHandle.tsx`，以及需要的 `layouts.tsx` 形态。
2. 全局引入 `edge-handle.css`，把颜色变量映射到项目令牌，例如 `:root { --edge-line: var(--c-line-strong); --edge-accent: var(--c-accent); }`。
3. 用项目已有的偏好 store 替换 `use-stored-value.ts`（保留读取校验与回退）。
4. 按形态接入：单列页面的 `mx-auto max-w-*` 根容器换成 `PageColumn`；并排面板换成 `SplitColumns`；侧栏外包 `SidePane`。表单字段网格、卡片内部小格不要接入。
5. 区域内有图表/画布时，确认它监听自身容器的 `ResizeObserver`。
6. 把 `edge-resize.e2e.ts` 的选择器改成项目实际页面，逐个页面跑。

## 本地验证示例

需要 Node 20+。在任意临时目录：

```bash
npm init -y >/dev/null
npm i -D react@19 react-dom@19 @types/react@19 @types/react-dom@19 typescript@5 vite@6 @vitejs/plugin-react@4 vitest@3 playwright@1 tsx@4
npx playwright install chromium
cp -r <skills>/skills/frontend-ui-patterns/assets/implicit-edge-resize ./demo
npm i -D @types/node@22
npx tsc --noEmit --strict --jsx react-jsx --module esnext --moduleResolution bundler --target es2022 --lib es2022,dom,dom.iterable --types vite/client,node --skipLibCheck demo/*.ts demo/*.tsx
npx vitest run demo/geometry.test.ts
node demo/run-demo-e2e.mjs   # 自动起演示页 → 跑浏览器验收 → 关闭服务
```

人工目检：`npx vite demo` 后打开终端里打印的地址，把鼠标移到菜单栏右缘、内容列左右缘、两张卡片之间。

版本号是示例写作时验证过的主版本；项目里请用项目已锁定的版本。
