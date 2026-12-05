const { start } = require('./lib.cjs'); const OUT = '/workspace/rds3/current'
;(async () => {
  const theme = process.argv[2] || 'night'
  const { p, tap, go, step, close, wait } = await start({ dist: '/workspace/rds3/dist-v0482', port: 4366, theme })
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}-${theme}.png` })
  const clk = (sel) => p.evaluate((s) => document.querySelector(s).click(), sel)
  await go('#checklist/KGA_Eng_CW')
  if (process.argv[3] !== 'skiphold') await step('hold', async () => {
    await tap('.sw-rows .sw-row[data-roll="3"] .sw-name'); await wait(500); await tap('.ch-skip'); await wait(300); await tap('.ch-x'); await wait(500)
    await tap('.sw-rows .sw-row[data-roll="5"] .sw-check-hit'); await wait(4800)
    const bb = await p.locator('.sw-rows .sw-row[data-roll="7"] .sw-check-hit').first().boundingBox(); const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2
    await p.mouse.move(cx, cy); await p.mouse.down(); await wait(200); await shot('03-hold-ring'); await wait(300); await p.mouse.up(); await wait(350); await shot('03b-hold-done-toast'); await wait(5000)
  })
  await step('two', async () => { await go('#checklist/KGA_Eng_CW'); await tap('.sw-lean-dates'); await wait(500); await p.locator('[aria-label="Dates shown (this device)"] button').nth(1).evaluate((e) => e.click()); await wait(400); await p.keyboard.press('Escape'); await wait(500); await p.mouse.click(180, 640).catch(()=>{}); await shot('04-two-dates'); })
  await step('sub', async () => { await go('#checklist/KGA_Eng_CW'); await tap('.sw-kebab'); await wait(500); await clk('button[data-mode="submitted"]'); await wait(500); await clk('.sw-menu-scrim'); await wait(500); await shot('05-submitted-mode'); await wait(300) })
  await step('qo-set', async () => { await go('#checklist/KGA_Eng_CW'); await p.evaluate(() => window.dispatchEvent(new Event('sow:quick-overview'))); await wait(500); await shot('13-quick-overview') })
  await close()
})()
