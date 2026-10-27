# 视觉结论的取证方法

适用：要验证“默认不可见”“悬停才显示”“没有溢出”“没有残留线条”这类视觉结论时。截图预览会缩放和重新编码，肉眼判断容易出错；以下方法按成本从低到高使用。

## 1. 先确认截图是新的

- 看文件修改时间是否晚于本次构建与测试；同名截图可能是几周前的旧文件。
- 两次截图哈希相同 ≠ 没变化被验证，只说明像素完全一致；要结合时间戳和截图前的步骤判断。

## 2. 读计算样式，而不是读类名

```ts
// 伪元素的透明度
await locator.evaluate((el) => getComputedStyle(el, "::after").opacity);
// 等过渡结束再断言，避免读到动画起点
await page.waitForFunction((el) => Number(getComputedStyle(el as Element, "::after").opacity) > 0.9, await locator.elementHandle());
```

“看不见”要用显式 `opacity: 0` 实现；只把背景设为透明，测试和视觉含义都会变得模糊。

## 3. 确认坐标处到底是谁

```ts
await page.evaluate(({ x, y }) =>
  document.elementsFromPoint(x, y).map((el) => {
    const s = getComputedStyle(el);
    return { tag: el.tagName, cls: el.className, bg: s.backgroundColor, border: s.borderLeftWidth, opacity: s.opacity };
  }), { x, y });
```

若隐藏某元素后整页截图逐字节不变，说明可见线条与它无关，去找卡片边框、图表线或相邻元素。

## 4. 像素读回（截图里的颜色到底是什么）

不需要额外依赖，用浏览器自己解码 PNG：

```ts
const png = fs.readFileSync(file).toString("base64");
const page = await browser.newPage();
await page.setContent(`<canvas id="c"></canvas>`);
const columns = await page.evaluate(async ({ b64, x0, x1, y0, y1 }) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const c = document.getElementById("c") as HTMLCanvasElement;
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  const out = [];
  for (let x = x0; x <= x1; x++) {
    let maxBlue = 0;
    for (let y = y0; y <= y1; y++) {
      const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
      maxBlue = Math.max(maxBlue, b - (r + g) / 2); // “偏蓝程度”，强调色线条会显著偏高
    }
    out.push({ x, maxBlue: Math.round(maxBlue) });
  }
  return out;
}, { b64: png, x0, x1, y0, y1 });
```

判读：边框、背景的偏色度很低且整列一致；强调色线条会在少数相邻列出现明显峰值。用“与背景色的差值”扫描则能定位所有非背景像素（边框、文字、线条）。

## 5. 局部裁剪目检

把截图作为背景图放进固定尺寸页面再截一次，即可得到放大的局部，便于确认边缘、留白和对齐：

```ts
await page.setContent(`<img src="data:image/png;base64,${png}" style="position:absolute;left:-${x}px;top:-${y}px">`);
await page.setViewportSize({ width: 120, height: 560 });
await page.screenshot({ path: "crop.png" });
```

## 6. 报告口径

- 写清用了哪种证据（计算样式 / 元素栈 / 像素读回 / 目检），不要只写“截图确认”。
- 预览图和像素读回结论矛盾时，以像素读回为准，并说明预览为什么会误导（缩放、相邻边框、图表线）。
- 诊断脚本和临时截图用完删除，不留在仓库里。
