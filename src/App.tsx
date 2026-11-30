import { useEffect, useState, type ReactNode } from 'react'
import { seedIfEmpty } from './data'
import { WorkspaceProvider, useWorkspace } from './demo/WorkspaceContext'
import { PrefsProvider } from './prefs/PrefsContext'
import { AppShell } from './shell/AppShell'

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
          {lost ? (
            <div role="alert" data-testid="data-lost" style={{ padding: '8px 12px', background: 'var(--warn)', color: 'var(--text)', fontSize: 13 }}>
              This browser lost the marks saved on this phone. You are seeing demo data. Don't tick anything; pair again in Settings › Sync to reload your marks from the sheet.
            </div>
          ) : null}
          <AppShell />
        </BootGate>
      </WorkspaceProvider>
    </PrefsProvider>
  )
}
