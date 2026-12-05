/**
 * v0.48.0 (t216u) F-CF-01: LIVE connection defaults baked in at build time (Steve t216u: "bake-in the token and the
 * urls with the option to override"). The bridge /exec address is baked in src/sync/defaultBridge.ts. The token and
 * sheet link come from the Stable Pages build env (repo secrets SOW_BRIDGE_TOKEN / SOW_SHEET_URL → deploy-pages.yml);
 * v0.48.2 (t237u): the Stable secret is set, so a fresh Stable browser already has the token. Settings › Sync entries override; clearing one falls back
 * here. Only the Stable channel uses them — the Beta site / Beta channel (TEST copy) never sees the LIVE token.
 * v0.48.1 (t236u): the sheet link is ignored while a bridge is set (the bridge's own sheet wins, data/api.ts); it only matters with no bridge.
 * Steve accepted (t216u) that a baked token is readable in the public bundle.
 */
const env: Record<string, unknown> = (typeof import.meta !== 'undefined' ? import.meta.env : undefined) ?? {}

export type Baked = { token: string; sheetUrl: string }
export const BAKED: Baked = {
  token: String(env.VITE_SOW_BRIDGE_TOKEN ?? '').trim(),
  sheetUrl: String(env.VITE_SOW_SHEET_URL ?? '').trim(),
}

/** Settings entry wins; empty → the baked default (Stable only). Pure. */
export function withBaked<S extends { sheetUrl: string; bridgeToken?: string }>(s: S, channel: 'stable' | 'beta', baked: Baked = BAKED): S {
  if (channel !== 'stable') return s
  const token = s.bridgeToken?.trim() || baked.token
  return { ...s, sheetUrl: s.sheetUrl.trim() || baked.sheetUrl, ...(token ? { bridgeToken: token } : {}) }
}
