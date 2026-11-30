import { useEffect, useState, type ReactNode } from 'react'
import { seedIfEmpty } from './data'
import { WorkspaceProvider, useWorkspace } from './demo/WorkspaceContext'
import { PrefsProvider } from './prefs/PrefsContext'
import { AppShell } from './shell/AppShell'

/** v0.47.2: shown when this browser lost the on-device data (marker kept, database empty). Gone once sheet data is back. */
function LostDataBanner() {
  const { fromSheet } = useWorkspace()
  const [hidden, setHidden] = useState(false)
  if (fromSheet || hidden) return null
  return (
    <div role="alert" data-testid="data-lost" onClick={() => setHidden(true)}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, padding: '10px 12px', paddingTop: 'max(10px, env(safe-area-inset-top))', background: 'var(--warn)', color: 'var(--text)', fontSize: 13 }}>
      This browser lost the marks saved on this phone · you are seeing demo data. Don’t tick anything. Settings › Sync: paste the Bridge token (sheet menu SoW › Show app token), then tap Sync now. (Tap to hide.)
    </div>
  )
}

function BootGate({ children }: { children: ReactNode }) {
  const { ready } = useWorkspace()
  if (!ready) {
    return (
      <div
        style={{
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--text-ter)',
          fontSize: 13,
        }}
      >
        Starting…
      </div>
    )
  }
  return children
}

export default function App() {
  const [seeded, setSeeded] = useState(false)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await seedIfEmpty()
        if (!cancelled) setLost(r.lost)
      } finally {
        if (!cancelled) setSeeded(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!seeded) {
    return (
      <div
        style={{
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--text-ter)',
          fontSize: 13,
        }}
      >
        Starting…
      </div>
    )
  }

  return (
    <PrefsProvider>
      <WorkspaceProvider>
        <BootGate>
          {lost ? <LostDataBanner /> : null}
          <AppShell />
        </BootGate>
      </WorkspaceProvider>
    </PrefsProvider>
  )
}
