const { chromium } = require('playwright-core'); const fs = require('fs'), path = require('path')
;(async () => {
  const dir = '/workspace/rds3/mock', out = '/workspace/rds3/shots'
  const only = process.argv[2]
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const ctx = await b.newContext({ viewport: { width: 360, height: 652 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  const p = await ctx.newPage(); p.setDefaultTimeout(5000)
  for (const f of fs.readdirSync(dir).filter((x) => /^\d.*\.html$/.test(x) && (!only || x.startsWith(only)))) {
    await p.goto('file://' + path.join(dir, f)); await p.waitForTimeout(150)
    await p.screenshot({ path: path.join(out, 'after-' + f.replace('.html', '.png')) }); console.log(f)
  }
  await b.close()
})()
