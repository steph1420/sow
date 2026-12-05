const http = require('http'), fs = require('fs'), path = require('path')
const { chromium } = require('playwright-core')
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' }
exports.start = async ({ dist, port, theme = 'night', hash = '' }) => {
  const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]).replace(/^\/sow\/?/, ''); f = path.join(dist, f || 'index.html'); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html'); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) })
  await new Promise((r) => srv.listen(port, r))
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
  const ctx = await b.newContext({ viewport: { width: 360, height: 652 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'dark' })
  if (theme === 'day') await ctx.addInitScript(() => { try { const k = 'sow-app.prefs.v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.theme = 'day'; o['theme.followSystem'] = false; localStorage.setItem(k, JSON.stringify(o)) } catch (e) {} })
  const p = await ctx.newPage(); p.setDefaultTimeout(4000)
  await ctx.route((u) => !/^(http:\/\/localhost|data:|blob:)/.test(u.toString()), (r) => r.abort())
  const U = `http://localhost:${port}/sow/`
  await p.goto(U, { waitUntil: 'networkidle' })
  if (theme === 'day') await p.evaluate(() => { const k = 'sow-app.prefs.v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); o.theme = 'day'; localStorage.setItem(k, JSON.stringify(o)) })
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1000)
  const nudge = p.getByRole('button', { name: 'Not now', exact: true }); if (await nudge.count()) await nudge.first().click().catch(() => {})
  const tap = async (sel) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded().catch(()=>{}); const bb = await l.boundingBox(); if (!bb) throw new Error('no box ' + sel); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2) }
  const go = async (h) => { await p.goto(U + h); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1000) }
  const step = async (name, fn) => { try { await fn() } catch (e) { console.log('STEP FAIL', name, String(e).split('\n')[0]) } }
  return { p, U, tap, go, step, close: async () => { await b.close(); srv.close() }, wait: (ms = 500) => p.waitForTimeout(ms) }
}
