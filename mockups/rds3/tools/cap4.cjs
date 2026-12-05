const { start } = require('./lib.cjs'); const OUT = '/workspace/rds3/current'
;(async () => {
  const theme = process.argv[2] || 'night'
  const { p, tap, go, step, close, wait } = await start({ dist: '/workspace/rds3/dist-v0482', port: 4364, theme })
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}-${theme}.png` })
  await go('#checklist/KGA_Eng_CW')
  await step('grid-states', async () => {
    await tap('.sw-rows .sw-row[data-roll="3"] .sw-name'); await wait(500); await tap('.ch-skip'); await wait(300); await tap('.ch-x'); await wait(500)
    await tap('.sw-rows .sw-row[data-roll="5"] .sw-check-hit'); await wait(4800)
    await shot('10-grid-skip-late')
  })
  await step('submitted', async () => { await tap('.sw-kebab'); await wait(300); await tap('[data-mode=submitted]'); await wait(300); await shot('06a-menu-submitted'); await p.mouse.click(300, 500).catch(()=>{}); await wait(300); await shot('06-submitted-mode'); await tap('.sw-kebab'); await wait(300); await tap('[data-mode=set]'); await p.keyboard.press('Escape'); await wait(300) })
  await step('more', async () => { await tap('.tabbar .tab:nth-child(3)'); await wait(500); await shot('15-more-popup'); console.log('MORE', (await p.locator('body').innerText()).replace(/\n/g,' | ').slice(-200)) })
  await step('settings', async () => { await go('#settings'); await shot('16-settings'); await p.locator('.app-shell').evaluate(() => {}); })
  await step('settings-scroll', async () => { await p.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 50 && ['auto','scroll'].includes(getComputedStyle(e).overflowY)) { e.scrollTop = 600; } }); await wait(400); await shot('16b-settings-scrolled') })
  for (const r of ['sync', 'appearance', 'subjects', 'roster', 'history', 'sharing', 'about', 'dev']) {
    await step(r, async () => { await go('#settings/' + r); await shot('17-' + r) })
  }
  await step('alldates', async () => { await go(''); await tap('.ov-card .top'); await wait(700); await shot('18-all-dates') })
  await close()
})()
