/**
 * 隐式边缘拖拽的 Playwright 验收示例（node 脚本形式，不依赖 @playwright/test）。
 * 用法：EDGE_DEMO_URL=http://127.0.0.1:5173/ npx tsx edge-resize.e2e.ts
 * 断言的是“行为”而不是“元素存在”：尺寸按预期变化、无关区域不变、刷新保持、键盘、复位、清理、窄屏降级。
 */
import assert from "node:assert/strict";
import { chromium, type Locator, type Page } from "playwright";

const url = process.env.EDGE_DEMO_URL ?? "http://127.0.0.1:5173/";
const width = (l: Locator) => l.evaluate((el) => el.getBoundingClientRect().width);
const glow = (l: Locator) => l.evaluate((el) => Number(getComputedStyle(el, "::after").opacity));

async function drag(page: Page, handle: Locator, dx: number) {
  const box = await handle.boundingBox();
  assert.ok(box, "把手不可见");
  const x = box.x + box.width / 2;
  const y = box.y + Math.min(box.height / 2, 200);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 6 });
  await page.mouse.up();
}

/** 空闲不可见、悬停才显示：等过渡结束再读，避免读到动画起点 */
async function expectHoverOnly(page: Page, handle: Locator, name: string) {
  await page.mouse.move(0, 0);
  await handle.evaluate((el: HTMLElement) => el.blur());
  await page.waitForFunction((el) => getComputedStyle(el as Element, "::after").opacity === "0", await handle.elementHandle());
  assert.equal(await glow(handle), 0, `${name}：空闲时必须不可见`);
  await handle.hover();
  await page.waitForFunction((el) => Number(getComputedStyle(el as Element, "::after").opacity) > 0.9, await handle.elementHandle());
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });

  const nav = page.getByTestId("nav");
  const navEdge = page.locator('[data-edge-handle="demo.nav:right"]');
  const column = page.locator('[data-page-column="demo.page"] > div').first();
  const right = page.locator('[data-edge-handle="demo.page:right"]');
  const left = page.locator('[data-edge-handle="demo.page:left"]');
  const split = page.locator('[data-split-columns="demo.split"]');
  const splitEdge = page.locator('[data-edge-handle="demo.split:0"]');
  const pane = (i: number) => split.locator(":scope > div").nth(i);

  // 单侧栏：Δx
  await expectHoverOnly(page, navEdge, "侧栏边缘");
  const nav0 = await width(nav);
  await drag(page, navEdge, 60);
  assert.ok(Math.abs((await width(nav)) - (nav0 + 60)) < 3, "侧栏应变宽 60");

  // 居中内容列：一侧 Δx → 宽度 2Δx；侧栏不受影响
  await expectHoverOnly(page, right, "内容列右缘");
  const navNow = await width(nav);
  const col0 = await width(column);
  await drag(page, right, -60);
  assert.ok(Math.abs((await width(column)) - (col0 - 120)) < 4, "右缘内收 60，内容列应窄 120");
  await drag(page, left, -30);
  assert.ok(Math.abs((await width(column)) - (col0 - 60)) < 4, "左缘外扩 30，内容列应宽 60");
  assert.ok(Math.abs((await width(nav)) - navNow) < 2, "拖内容列不能改侧栏");

  // 内容分栏：相邻两列一增一减
  await expectHoverOnly(page, splitEdge, "分栏边界");
  const a0 = await width(pane(0));
  const b0 = await width(pane(1));
  await drag(page, splitEdge, -80);
  assert.ok(Math.abs((await width(pane(0))) - (a0 - 80)) < 4, "左列应缩小 80");
  assert.ok(Math.abs((await width(pane(1))) - (b0 + 80)) < 4, "右列应扩展 80");

  // 回收：拖动结束后 body 样式恢复原值
  assert.equal(await page.evaluate(() => document.body.style.cursor), "");
  assert.equal(await page.evaluate(() => document.body.style.userSelect), "");

  // 持久化 + 键盘 + 复位
  const col1 = await width(column);
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(Math.abs((await width(column)) - col1) < 3, "刷新后保持");
  await right.focus();
  await page.keyboard.press("ArrowLeft");
  assert.ok(Math.abs((await width(column)) - (col1 - 32)) < 3, "方向键调整 32px");
  await right.dblclick();
  assert.ok(Math.abs((await width(column)) - col0) < 3, "双击复位");

  // 窄屏降级：分栏变单列、没有分栏把手
  await page.setViewportSize({ width: 700, height: 900 });
  await page.waitForFunction(() => document.querySelector('[data-split-columns="demo.split"]')?.getAttribute("data-columns") === "1");
  assert.equal(await splitEdge.count(), 0, "单列时不应有分栏把手");

  assert.deepEqual(errors, []);
  console.log("PASS implicit-edge-resize: 侧栏 / 居中列 / 分栏 / 回收 / 持久化 / 键盘 / 复位 / 窄屏");
} finally {
  await browser.close();
}
