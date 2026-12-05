// Generates the RDs3 static mockups (fake names only). node build.cjs
const fs = require('fs'), path = require('path')
const ICONS = '/tmp/lu/package/icons'
const names = ['check','undo-2','redo-2','ellipsis-vertical','layout-grid','list-checks','ellipsis','search','chevron-right','chevron-left','chevron-down','chevron-up','calendar-days','share','copy','history','x','refresh-cw','palette','book-open','users','timer','message-square','archive','keyboard','code-xml','info','list-filter','minus','rotate-ccw','grip-horizontal','pencil','plus','download','scan-search','layers','send','circle-check','link','key-round','smartphone','qr-code','file-up']
const sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + names.map((n) => {
  const s = fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8'); const inner = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  return `<symbol id="i-${n}" viewBox="0 0 24 24">${inner}</symbol>` }).join('') + '</svg>'
const ic = (n, c = '') => `<svg class="i ${c}"><use href="#i-${n}"/></svg>`
const page = (title, theme, body) => `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><title>${title}</title><meta name="viewport" content="width=360"><link rel="stylesheet" href="rds3.css"></head><body>${sprite}<div class="phone">${body}</div></body></html>`
const R = [[1,'Aaditya Chauhan'],[2,'Aayat Asif'],[3,'Abhinav Verma'],[4,'Aditi Sharma'],[5,'Ananya Iyer'],[6,'Arjun Nair'],[7,'Bhavya Reddy'],[8,'Chaitra Joshi'],[9,'Diya Menon'],[10,'Eshan Kapoor'],[11,'Farhan Khan'],[12,'Gauri Pillai']]
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), AZDIM = new Set(['C','Q','U','W','X','Z'])
const tickEl = (st, sub) => {
  if (st === 'skip') return `<span class="tick skip">${ic('minus')}</span>`
  if (st === 'on') return `<span class="tick on ${sub ? 'sub' : ''}">${ic('check')}</span>`
  if (st === 'late') return `<span class="tick on late ${sub ? 'sub' : ''}">${ic('check')}</span>`
  if (st === 'hold') return `<span class="tick hold">${ic('check')}</span>`
  return `<span class="tick"></span>`
}
const tabbar = (on) => `<nav class="tabbar">` + [['overview','layout-grid','Overview'],['checklist','list-checks','Checklist'],['more','ellipsis','More']].map(([k,i,l]) => `<div class="tab ${on===k?'on':''}"><span class="pill">${ic(i,'s22')}</span>${l}</div>`).join('') + `</nav>`
const toast = (msg, bottom, act = 'Undo') => `<div class="toast" style="bottom:${bottom}px"><span class="msg">${msg}</span>${act ? `<button class="act">${act}</button>` : ''}<span class="x">${ic('x','s16')}</span></div>`
const sheetHead = (t, sub, close = true) => `<div class="grab"></div><div class="sh"><div class="tt"><div class="t-title">${t}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${close ? `<span class="ib">${ic('x')}</span>` : ''}</div>`

// ── main checklist (variant A) ──
function checklist({ theme = 'night', ticks = {}, mode = 'set', two = false, pending = false, overlay = '', toasts = '', ctx, rows = R, pressed = null }) {
  const sub = mode === 'submitted'
  const dd = two ? [['Wed 28', ''], ['Mon 2', '']] : [['Mon 2', '']]
  const modeLbl = sub ? 'Submitted' : 'Set'
  const head = `<div class="hdr-top"><div class="title t-title">KGA · Eng CW</div>
      <span class="ib ${ticks.__canUndo === false ? 'off' : ''}">${ic('undo-2')}</span><span class="ib off">${ic('redo-2')}</span><span class="ib">${ic('ellipsis-vertical')}</span></div>
    <div class="ctx"><span class="ic">${ic('calendar-days','s16')}</span>${ctx || (two ? '<span class="d">28 Oct · 2 Nov</span><span class="dot">·</span><span class="tp">Picture composition</span>' : '<span class="d">Mon 2 Nov</span><span class="dot">·</span><span class="tp">Picture composition</span>')}${pending ? '<span class="pend">Pending only</span>' : ''}<span class="ic">${ic('chevron-down','s16')}</span></div>
    <div class="colhead"><span class="l1 micro">#</span><span class="l2 micro">Name</span>${dd.map(([a]) => `<span class="dc ${sub ? 'sub' : ''}"><b>${a}</b><i>${modeLbl}</i></span>`).join('')}<span class="fold">${ic('chevron-up','s16')}</span></div>`
  const list = rows.map(([n, name]) => {
    const t = ticks[n] || ['off', 'off']
    const cells = (Array.isArray(t) ? t : [t]).slice(two ? 0 : 1, two ? 2 : 2)
    const use = two ? (Array.isArray(t) ? t : [t, t]) : [Array.isArray(t) ? t[1] ?? t[0] : t]
    return `<div class="row ${pressed === n ? 'pressed' : ''}"><span class="roll">${n}</span><span class="nm">${name}</span>${use.map((s) => `<span class="tk">${tickEl(s, sub)}</span>`).join('')}</div>`
  }).join('')
  return page('Checklist', theme, `${head}<div class="list">${list}<div class="az"><span class="grip">${ic('grip-horizontal','s16')}</span>${AZ.map((l) => `<span class="${AZDIM.has(l) ? 'z' : ''}">${l}</span>`).join('')}</div></div>${tabbar('checklist')}${overlay}${toasts}`)
}
const T = {
  normal: { 1: ['off','off'], 2: ['off','on'], 3: ['off','off'], 4: ['off','on'], 5: ['off','off'], 6: ['off','on'], 7: ['off','off'], 8: ['off','on'], 9: ['off','off'], 10: ['off','on'], 11: ['off','off'], 12: ['off','off'] },
  states: { 1: ['off','off'], 2: ['off','on'], 3: ['off','skip'], 4: ['off','on'], 5: ['off','late'], 6: ['off','on'], 7: ['off','skip'], 8: ['off','late'], 9: ['off','off'], 10: ['off','on'], 11: ['off','on'], 12: ['off','off'] },
  hold: { 1: ['off','off'], 2: ['off','on'], 3: ['off','skip'], 4: ['off','on'], 5: ['off','hold'], 6: ['off','on'], 7: ['off','skip'], 8: ['off','late'], 9: ['off','off'], 10: ['off','on'], 11: ['off','on'], 12: ['off','off'] },
  holdDone: { 1: ['off','off'], 2: ['off','on'], 3: ['off','skip'], 4: ['off','on'], 5: ['off','on'], 6: ['off','on'], 7: ['off','skip'], 8: ['off','late'], 9: ['off','off'], 10: ['off','on'], 11: ['off','on'], 12: ['off','off'] },
  two: { 1: ['on','off'], 2: ['on','on'], 3: ['skip','off'], 4: ['on','on'], 5: ['late','on'], 6: ['on','on'], 7: ['off','off'], 8: ['skip','late'], 9: ['on','off'], 10: ['on','on'], 11: ['late','on'], 12: ['off','off'] },
  sub: { 1: ['off','off'], 2: ['off','on'], 3: ['off','off'], 4: ['off','on'], 5: ['off','on'], 6: ['off','on'], 7: ['off','off'], 8: ['off','off'], 9: ['off','off'], 10: ['off','on'], 11: ['off','off'], 12: ['off','off'] },
}

// ── sheets ──
const tcell = (icon, label, on = false) => `<div class="tcell ${on ? 'on' : ''}">${ic(icon, 's22')}${label}</div>`
const toolsSheet = (sub = false, pend = false) => `<div class="scrim"></div><div class="sheet">${sheetHead('Tools', 'KGA · Eng CW · Mon 2 Nov')}
  <div class="body"><div class="micro" style="margin:0 2px 8px">Mark as</div>
    <div class="seg"><button class="${sub ? '' : 'on acc'}">Set</button><button class="${sub ? 'on sub' : ''}">Submitted</button></div>
    <div class="micro" style="margin:18px 2px 8px">Show &amp; find</div>
    <div class="tgrid">${tcell('list-filter', 'Pending only', pend)}${tcell('scan-search', 'Find a pupil')}${tcell('search', 'Filter by name')}</div>
    <div class="micro" style="margin:18px 2px 8px">Class</div>
    <div class="tgrid">${tcell('layers', 'Quick overview')}${tcell('copy', 'Copy marks')}${tcell('share', 'Share')}</div>
    <div class="group" style="margin-top:14px"><div class="gr" style="min-height:52px"><span class="tile">${ic('rotate-ccw')}</span><span class="tx"><b style="font-size:15px">Restore snapshot</b></span><span class="chev">${ic('chevron-right','s16')}</span></div></div>
  </div></div>`
const hrow = (d, m, topic, st, cta) => {
  const skipped = st === 'skip'
  const cell = skipped ? tickEl('skip') : tickEl(st)
  return `<div class="hrow ${skipped ? 'skipped' : ''}"><div class="dt"><b>${d}</b><small>${m}</small></div><div class="tp">${topic}</div><div class="cta">${cta === 'skip' ? '<span class="mini">Skip</span>' : cta === 'skipped' ? '<span class="mini muted">Skipped</span>' : ''}</div><div class="tkslot">${cell}</div></div>`
}
const childSheet = (skipped) => `<div class="scrim"></div><div class="sheet" style="max-height:78%">${sheetHead('Abhinav Verma', 'Roll 3 · KGA · Eng CW')}
  <div class="body"><div class="stats"><div><b>${skipped ? 4 : 4}</b><small>Ticked</small></div><div><b>1</b><small>Late</small></div><div><b>${skipped ? 0 : 1}</b><small>Pending</small></div><div><b>${skipped ? 2 : 1}</b><small>Skipped</small></div></div>
  <div class="micro month">November 2026</div>
  ${hrow('Mon 2', 'Nov', 'Picture composition', skipped ? 'skip' : 'off', skipped ? 'skipped' : 'skip')}
  <div class="micro month">October 2026</div>
  ${hrow('Fri 30', 'Oct', 'Nouns — common &amp; proper', 'late')}
  ${hrow('Wed 28', 'Oct', 'Verbs and tenses', 'on')}
  ${hrow('Mon 26', 'Oct', 'Quiz prep', 'skip', 'skipped')}
  ${hrow('Fri 23', 'Oct', 'Spelling patterns', 'on')}
  </div><div class="foot"><span class="notch-key"></span>Late · ticking here counts on time</div></div>`
const datesSheet = () => `<div class="scrim"></div><div class="sheet">${sheetHead('Dates', 'KGA · Eng CW')}
  <div class="body"><div class="micro" style="margin:0 2px 8px">Show on the checklist</div><div class="seg"><button class="on acc">1 date</button><button>2 dates</button></div>
  <div class="group" style="margin-top:14px">
    ${[['Mon 2 Nov','Picture composition',true],['Fri 30 Oct','Nouns — common &amp; proper',false],['Wed 28 Oct','Verbs and tenses',false],['Mon 26 Oct','Quiz prep',false]].map(([d,t,s]) => `<div class="gr" style="min-height:58px"><span class="tile" style="background:${s?'var(--accent-soft)':'var(--surface-3)'};color:${s?'var(--accent)':'transparent'}">${ic('check')}</span><span class="tx"><b>${d}</b><small>${t}</small></span><span class="ib" style="width:36px;height:36px">${ic('pencil','s16')}</span></div>`).join('')}
  </div>
  <div style="text-align:center;font-size:12px;color:var(--text-ter);margin:10px 0 12px">Tap to open · hold or swipe ← to edit</div>
  <button class="btn-soft accent" style="width:100%;justify-content:center;height:44px">${ic('plus','s16')}Add date</button></div></div>`
const qoSheet = () => `<div class="scrim"></div><div class="sheet">${sheetHead('Quick overview', 'KGA · Eng CW · Set')}
  <div class="body">
   <div class="qo"><div class="r1"><span class="t-head">Wed 28 Oct</span><span class="t-head num" style="color:var(--accent)">18/42 set</span></div><div class="cap" style="margin-top:2px">Nouns — common &amp; proper</div><div class="bar"><i style="width:43%"></i></div><div class="cap">24 pending · 43%</div></div>
   <div class="qo"><div class="r1"><span class="t-head">Mon 2 Nov</span><span class="t-head num" style="color:var(--accent)">15/41 set</span></div><div class="cap" style="margin-top:2px">Picture composition</div><div class="bar"><i style="width:37%"></i></div><div class="cap">26 pending · 37% · 1 skipped</div></div>
  </div><div class="foot" style="gap:10px"><button class="btn-soft accent" style="flex:1;justify-content:center;height:44px">${ic('share','s16')}Share</button><button class="btn-soft" style="flex:1;justify-content:center;height:44px">Close</button></div></div>`

// ── overview ──
const ring = (p, col) => `<div class="ring"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke="var(--surface-3)" stroke-width="3.5"/><circle cx="26" cy="26" r="22" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${(138.2*p/100).toFixed(1)} 200"/></svg><span class="p">${p}%</span></div>`
const card = (eyebrow, title, last, count, topic, p, col) => `<div class="card"><div class="top"><div class="tx"><div class="micro">${eyebrow}</div><div class="t-head">${title}</div><div class="meta"><b>${last}</b> · <span class="num">${count}</span></div><div class="topic">${topic}</div></div>${ring(p, col)}</div>
  <div class="acts"><button class="btn-soft" style="border-color:transparent;background:transparent;color:var(--text-sec)">${ic('share','s16')}Share</button><button class="btn-soft accent">Open${ic('chevron-right','s16')}</button></div></div>`
const overview = (theme) => page('Overview', theme, `<div class="pg-title"><div class="t-display">Overview</div></div>
  <div class="filters"><span class="chip on">All</span><span class="chip">KGA</span><span class="chip">KGB</span><span class="chip">Eng</span><span class="vr"></span><span class="chip on">All</span><span class="chip">Wed</span></div>
  <div class="cards">${card('English · Class work','KGA · Eng CW','Wed 28','18/42','Nouns — common &amp; proper',43,'var(--accent)')}${card('English · Class work','KGB · Eng CW','Wed 28','15/44','Quiz prep',34,'var(--late)')}${card('English · Homework','KGA · Eng HW','Mon 2','38/42','Spelling patterns',90,'var(--accent)')}</div>${tabbar('overview')}`)

// ── settings ──
const gr = (icon, t, s, trail = `<span class="chev">${ic('chevron-right','s16')}</span>`) => `<div class="gr"><span class="tile">${ic(icon)}</span><span class="tx"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${trail}</div>`
const seg3 = (a, on) => `<div class="seg3">${a.map(([l, s], i) => `<button class="${i === on ? 'on' : ''}">${l}<small>${s}</small></button>`).join('')}</div>`
const feel = (icon, t, s, a, on) => `<div class="gr col"><span class="tile">${ic(icon)}</span><span class="tx"><b>${t}</b><small>${s}</small></span>${seg3(a, on)}</div>`
const navbar = (t, right = '') => `<div class="nav"><span class="ib">${ic('chevron-left','s24')}</span><span class="t-title" style="flex:1">${t}</span>${right}</div>`
const settingsTop = (theme) => page('Settings', theme, `${navbar('Settings')}<div class="scroll">
  <div class="group">${gr('refresh-cw','Sync','Sheet · subjects')}${gr('palette','Appearance','Night · Day · colour theme')}${gr('book-open','Subjects &amp; sheets','Tabs on your sheet')}</div>
  <div class="micro glabel">Classroom</div><div class="group">${gr('users','Roster','KGA · KGB · rolls')}${gr('history','History','Past mark sessions')}${gr('share','Sharing','Templates · Copy · WhatsApp')}</div>
  <div class="micro glabel">Marking feel</div><div class="group">${feel('timer','Hold to mark on time','Press a past tick box · counts on time',[['Short','160 ms'],['Medium','300 ms'],['Long','480 ms']],1)}${feel('message-square','Toast time','How long messages stay on screen',[['Short','2.5 s'],['Medium','4 s'],['Long','7 s']],1)}</div>
  </div>${tabbar('more')}`)
const settingsLow = (theme) => page('Settings (lower)', theme, `${navbar('Settings')}<div class="scroll" style="padding-top:12px">
  <div class="micro glabel" style="margin-top:4px">Marking feel</div><div class="group">${feel('timer','Hold to mark on time','Press a past tick box · counts on time',[['Short','160 ms'],['Medium','300 ms'],['Long','480 ms']],1)}${feel('message-square','Toast time','How long messages stay on screen',[['Short','2.5 s'],['Medium','4 s'],['Long','7 s']],1)}</div>
  <div class="micro glabel">Data</div><div class="group">${gr('archive','Backups &amp; restore','Automatic snapshots · On')}</div>
  <div class="micro glabel">App</div><div class="group">${gr('keyboard','Keyboard shortcuts','Press ? anywhere')}${gr('code-xml','Developer options','Demo data · diagnostics')}${gr('info','About','v0.48.0 Stable')}</div>
  </div>${tabbar('more')}`)
const backups = (theme) => page('Backups', theme, `${navbar('Backups &amp; restore')}<div class="scroll">
  <div class="group"><div class="gr col" style="padding:14px 14px 14px"><span class="tx" style="flex:1 0 100%"><b>Automatic snapshots <span style="font-size:12px;font-weight:600;color:var(--accent);background:var(--accent-soft);border-radius:999px;padding:2px 8px;margin-left:6px;vertical-align:2px">On</span></b><small style="margin-top:4px">After each batch of changes, on app open and before every sync or update. Keeps the last 50, plus one a day for 30 days, on this phone.</small></span></div></div>
  <button class="btn-soft accent" style="width:100%;justify-content:center;height:46px;margin-top:12px">Back up now</button>
  <div class="micro glabel">Snapshots · 2</div>
  <div class="group">${[['Today 23:46 IST','Latest','after 2 changes','6 classes · 236 ticks · 12 dates'],['Today 23:46 IST','','app opened','6 classes · 235 ticks · 12 dates']].map(([t,l,w,s]) => `<div class="gr" style="min-height:72px"><span class="tx"><b>${t} ${l ? `<span style="font-size:11px;font-weight:600;color:var(--text-sec);background:var(--surface-3);border-radius:999px;padding:2px 8px;margin-left:4px;vertical-align:2px">${l}</span>` : ''}</b><small>Auto · ${w}</small><small>${s}</small></span><span style="font-size:14px;font-weight:600;color:var(--accent)">Restore</span></div>`).join('')}</div>
  </div>${tabbar('more')}`)


// ── Settings › Sync (v0.48.2 layout: bridge decides the sheet; built-in connection; override) ──
const fieldRow = (label, value, hint = '', trail = '') => `<div class="gr" style="min-height:64px"><span class="tx"><span class="micro" style="display:block;margin-bottom:2px">${label}</span><b style="font-size:15px;font-weight:500;color:${value.startsWith('~') ? 'var(--text-ter)' : 'var(--text)'}">${value.replace(/^~/, '')}</b>${hint ? `<small>${hint}</small>` : ''}</span>${trail}</div>`
const kv = (k, v, sub = '') => `<div class="gr" style="min-height:52px"><span class="tx"><b style="font-size:15px">${k}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="val">${v}</span></div>`
const syncBar = () => `<div style="position:absolute;left:0;right:0;bottom:56px;z-index:25;padding:12px 12px 12px;background:var(--chrome);backdrop-filter:blur(16px);border-top:1px solid var(--hairline);display:flex;gap:8px"><button style="flex:1;height:46px;border-radius:12px;background:var(--accent-soft);box-shadow:inset 0 0 0 1px var(--accent-line);color:var(--accent);font-size:16px;font-weight:650;display:flex;align-items:center;justify-content:center;gap:8px">${ic('refresh-cw','s16')}Sync now</button><button class="btn-soft" style="height:46px;padding:0 16px">Test sheet</button></div>`
const syncTop = (theme) => page('Sync', theme, `${navbar('Sync')}<div class="scroll">
  <div class="micro glabel" style="margin-top:6px">Data source · this device</div>
  <div class="seg"><button class="on acc">Stable · Live sheet</button><button>Beta · TEST copy</button></div>
  <div class="group" style="margin-top:12px">${gr('circle-check','Check connection','Connected · bridge 0.48.2','')}</div>
  <div class="micro glabel">Status</div>
  <div class="group">${kv('Last sync','Today 11:42')}${kv('Local changes','None waiting')}${kv('Sheet','SOW v2 · LIVE')}${kv('Push bridge','Connected')}</div>
  </div>${syncBar()}${tabbar('more')}`)
const syncLow = (theme) => page('Sync (lower)', theme, `${navbar('Sync')}<div class="scroll" style="padding-top:8px">
  <div class="micro glabel" style="margin-top:6px">Connections</div>
  <div class="group">${fieldRow('Sheet','SOW v2 · LIVE','The sheet this bridge is on · tabs and classes come from it',`<span style="font-size:14px;font-weight:600;color:var(--accent)">Open</span>`)}${fieldRow('Sync URL (push)','~Built-in · type to override')}${fieldRow('Bridge token','Hidden','Saved on this device only',`<span class="chev">${ic('chevron-right','s16')}</span>`)}</div>
  <div class="micro glabel">Other devices</div>
  <div class="group">${gr('smartphone','Pair a device','Needs the sync URL and token first')}${gr('qr-code','Join with a code','Enter the 6-digit code from the other phone')}${gr('file-up','Setup file','Export · Import')}</div>
  </div>${syncBar()}${tabbar('more')}`)
const toastSpec = (theme) => page('Toasts', theme, `${navbar('Toasts')}<div class="scroll" style="padding-top:18px">
  <div class="micro" style="margin:0 4px 8px">With Undo · after a tick that skipped earlier dates</div><div style="position:relative;height:56px">${toast('Marked · 2 earlier skipped', 4)}</div>
  <div class="micro" style="margin:18px 4px 8px">With Undo · hold to mark on time</div><div style="position:relative;height:56px">${toast('On time', 4)}</div>
  <div class="micro" style="margin:18px 4px 8px">With Undo · skip from a child's history</div><div style="position:relative;height:56px">${toast('Mon 2 skipped for Abhinav Verma', 4)}</div>
  <div class="micro" style="margin:18px 4px 8px">Plain message · no action</div><div style="position:relative;height:56px">${toast('Copied to clipboard', 4, '')}</div>
  <div class="group" style="margin-top:22px;padding:14px 16px;font-size:13px;line-height:19px;color:var(--text-sec)"><b style="color:var(--text);font-weight:600">Where it sits.</b> Always 12 px above whatever is lowest: the tab bar, or a sheet when one is open. One toast at a time. Swipe sideways or tap × to dismiss. Time follows Settings › Toast time.</div>
  </div>${tabbar('more')}`)

// ── variant B: thumb dock ──
function checklistB(theme = 'night') {
  const rowsHtml = R.map(([n, name]) => { const t = T.states[n][1]; return `<div class="row"><span class="roll">${n}</span><span class="nm">${name}</span><span class="tk">${tickEl(t)}</span></div>` }).join('')
  return page('Checklist B', theme, `<div style="height:60px;display:flex;align-items:center;padding:0 12px 0 16px;flex:none"><div style="flex:1;min-width:0"><div class="t-title">KGA · Eng CW</div><div style="font-size:13px;line-height:18px;color:var(--text-sec);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="color:var(--text);font-weight:600">Mon 2 Nov</b> · Picture composition</div></div><span class="ib">${ic('calendar-days')}</span></div>
   <div class="colhead" style="height:34px"><span class="l1 micro">#</span><span class="l2 micro">Name</span><span class="dc"><b>Mon 2</b><i>Set</i></span><span class="fold" style="height:34px">${ic('chevron-up','s16')}</span></div>
   <div class="list">${rowsHtml}<div class="az"><span class="grip">${ic('grip-horizontal','s16')}</span>${AZ.map((l) => `<span class="${AZDIM.has(l) ? 'z' : ''}">${l}</span>`).join('')}</div></div>
   <div class="dock"><span class="ib">${ic('undo-2')}</span><span class="ib off">${ic('redo-2')}</span><span class="sep"></span><span class="ib">${ic('list-filter')}</span><span class="ib">${ic('search')}</span><span class="ib">${ic('ellipsis-vertical')}</span></div>${tabbar('checklist')}`)
}

const out = {
  '01-checklist-night': checklist({ ticks: T.normal }),
  '02-checklist-states-night': checklist({ ticks: T.states, pressed: null }),
  '03-checklist-hold-night': checklist({ ticks: T.hold, pressed: 5 }),
  '03b-checklist-hold-done-night': checklist({ ticks: T.holdDone, toasts: toast('On time · 2 earlier skipped', 68) }),
  '04-checklist-two-dates-night': checklist({ ticks: T.two, two: true }),
  '05-checklist-submitted-night': checklist({ ticks: T.sub, mode: 'submitted' }),
  '06-tools-sheet-night': checklist({ ticks: T.normal, overlay: toolsSheet() }),
  '07-child-history-night': checklist({ ticks: T.states, overlay: childSheet(false) }),
  '08-child-skip-toast-night': checklist({ ticks: T.states, overlay: childSheet(true), toasts: toast("Mon 2 skipped for Abhinav Verma", 520) }),
  '09-dates-sheet-night': checklist({ ticks: T.normal, overlay: datesSheet() }),
  '10-overview-night': overview('night'),
  '11-settings-night': settingsTop('night'),
  '12-settings-lower-night': settingsLow('night'),
  '13-quick-overview-night': checklist({ ticks: T.normal, overlay: qoSheet() }),
  '14-backups-night': backups('night'),
  '15-checklist-variantB-night': checklistB('night'),
  '16-sync-night': syncTop('night'),
  '16b-sync-lower-night': syncLow('night'),
  '17-toasts-night': toastSpec('night'),
  '20-checklist-states-day': checklist({ theme: 'day', ticks: T.states }),
  '21-child-history-day': checklist({ theme: 'day', ticks: T.states, overlay: childSheet(false) }),
  '22-overview-day': overview('day'),
  '23-settings-day': settingsTop('day'),
  '24-sync-day': syncTop('day'),
}
for (const [k, v] of Object.entries(out)) fs.writeFileSync(path.join(__dirname, k + '.html'), v)
console.log(Object.keys(out).length, 'pages')
