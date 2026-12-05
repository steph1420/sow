const { start } = require('./lib.cjs'); const OUT = '/workspace/rds3/current'
;(async () => {
  const theme = process.argv[2] || 'night'
  const { p, tap, go, step, close, wait } = await start({ dist: '/workspace/rds3/dist-v0482', port: 4368, theme })
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}-${theme}.png` })
  await step('ov', async () => { await wait(500); await shot('01-overview') })
  await step('sync', async () => { await go('#settings/sync'); await wait(500); await shot('17-sync'); await p.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 50 && ['auto','scroll'].includes(getComputedStyle(e).overflowY)) e.scrollTop = 520 }); await wait(400); await shot('17b-sync-lower') })
  await step('toast', async () => { await go('#checklist/KGA_Eng_CW'); await tap('.sw-rows .sw-row[data-roll="1"] .sw-check-hit'); await wait(450); await shot('18-toast-marked') })
  await close()
})()
