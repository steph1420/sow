const { start } = require('./lib.cjs'); const OUT = '/workspace/rds3/current'
;(async () => {
  const theme = process.argv[2] || 'night'
  const { p, tap, go, step, close, wait } = await start({ dist: '/workspace/rds3/dist-v0482', port: 4363, theme })
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}-${theme}.png` })
  await go('#checklist/KGA_Eng_CW')
  await step('kebab', async () => { await tap('.sw-kebab'); await wait(); await shot('05-tools-menu') })
  await step('submitted', async () => { await tap('[data-mode=submitted]'); await wait(400); await shot('06-submitted-mode'); await tap('.sw-kebab'); await wait(300); await tap('[data-mode=set]'); await wait(300) })
  await step('datepill', async () => { await tap('.sw-lean-dates'); await wait(); await shot('07-date-popover'); console.log('POP', (await p.locator('body').innerText()).replace(/\n/g,' | ').slice(0,300)); await p.keyboard.press('Escape'); await wait(300) })
  await step('twocol', async () => { console.log('cols', await p.locator('.sw-colhead').getAttribute('class')) })
  await step('child', async () => { await tap('.sw-rows .sw-row[data-roll="3"] .sw-name'); await wait(600); await shot('08-child-history'); await tap('.ch-skip'); await wait(400); await shot('09-child-skip-toast'); await tap('.ch-x'); await wait(600) })
  await step('grid-skip', async () => { await shot('10-grid-skip-dash') })
  await step('late', async () => { await tap('.sw-rows .sw-row[data-roll="5"] .sw-check-hit'); await wait(600); await shot('11-late-notch-toast') })
  await step('qo', async () => { await p.evaluate(() => window.dispatchEvent(new Event('sow:quick-overview'))); await wait(500); await shot('12-quick-overview'); await tap('.qo-close'); await wait(300) })
  await step('search', async () => { await tap('.sw-kebab'); await wait(300); await tap('[data-item=pending]'); await wait(500); await shot('13-pending-only') })
  await step('share', async () => { await tap('.sw-kebab'); await wait(300); await tap('.sw-menu-row.share'); await wait(600); await shot('14-share-sheet') ; await p.keyboard.press('Escape'); await wait(300) })
  await close()
})()
