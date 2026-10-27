/**
 * 一键跑演示页验收：同进程启动 Vite → 异步子进程跑 e2e → 无论成败都关闭 Vite。
 * 用法（在装好依赖、能解析到 vite / playwright / tsx 的目录里）：
 *   node <本目录>/run-demo-e2e.mjs
 * 可选环境变量：EDGE_DEMO_PORT（默认 5199）、PLAYWRIGHT_BROWSERS_PATH。
 *
 * 为什么不用 `vite &` + `pkill`：后台启动的服务容易成为孤儿进程占着端口，
 * 下次运行报 “Port is already in use”；按名字 pkill 还可能误杀执行它的 shell。
 * 为什么不用 spawnSync：它会阻塞事件循环，同进程里的 Vite 无法响应页面请求，页面只会一直超时。
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.EDGE_DEMO_PORT ?? 5199);
const server = await createServer({
  root: here,
  configFile: false,
  plugins: [react()],
  logLevel: "error",
  server: { host: "127.0.0.1", port, strictPort: true },
});
await server.listen();

let code = 1;
try {
  const child = spawn(process.execPath, ["--import", "tsx", path.join(here, "edge-resize.e2e.ts")], {
    stdio: "inherit",
    env: { ...process.env, EDGE_DEMO_URL: `http://127.0.0.1:${port}/` },
  });
  code = await new Promise((resolve) => child.on("exit", (c) => resolve(c ?? 1)));
} finally {
  await server.close();
}
process.exit(code);
