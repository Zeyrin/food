const { chromium } = require('playwright');
const fs = require('fs');
const EP = require('./episodes2');
const { slide } = require('./page');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  const only = process.argv[2];
  for (const [n, e] of Object.entries(EP)) {
    if (only && only !== n) continue;
    for (let i = 0; i < e.slides.length; i++) {
      const f = `/tmp/bd/html/${e.slug}-${i + 1}.html`;
      fs.writeFileSync(f, slide({ ep: n, n: i + 1, total: e.slides.length, ...e.slides[i] }));
      await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: `/tmp/bd/png/${e.slug}-${i + 1}.png` });
    }
  }
  await b.close();
})();
