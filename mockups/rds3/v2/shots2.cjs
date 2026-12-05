const { chromium } = require('playwright-core'); const fs = require('fs'), path = require('path')
;(async () => {
  const root = '/workspace/rds3/v2', out = root + '/shots'
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const ctx = await b.newContext({ viewport: { width: 360, height: 652 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  const p = await ctx.newPage()
  for (const c of ['c1', 'c2', 'c3']) for (const f of fs.readdirSync(path.join(root, c)).filter((x) => x.endsWith('.html')).sort()) {
    await p.goto('file://' + path.join(root, c, f)); await p.waitForTimeout(120)
    await p.screenshot({ path: path.join(out, `${c}-${f.replace('.html', '.png')}`) })
  }
  await b.close()
})()
