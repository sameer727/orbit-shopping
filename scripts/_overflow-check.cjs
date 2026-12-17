const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.goto('http://localhost:4173/');
  await p.waitForTimeout(1200);
  const res = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right > window.innerWidth + 1 || r.left < -1) {
        out.push({ tag: el.tagName, cls: (el.className && el.className.toString().slice(0, 90)) || '', left: Math.round(r.left), right: Math.round(r.right) });
      }
    });
    return { scroll: document.body.scrollWidth, inner: window.innerWidth, out: out.slice(0, 25) };
  });
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
