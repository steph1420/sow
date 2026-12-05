const { start } = require('./lib.cjs')
;(async () => { for (const theme of ['night','day']) { const { p, go, close, wait } = await start({ dist: '/workspace/rds3/dist-v0482', port: 4369, theme }); await go('#checklist/KGA_Eng_CW'); await wait(500); await p.screenshot({ path: `/workspace/rds3/current/02-checklist-${theme}.png` }); await close() } })()
