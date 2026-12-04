/// <reference types="vite/client" />

/** v0.30.1: injected by vite.config `define` from package.json. */
declare const __APP_VERSION__: string

/** v0.48.0 (t216u) F-CF-01: optional LIVE defaults, set only by the Stable Pages build (src/config/baked.ts). */
interface ImportMetaEnv {
  readonly VITE_SOW_FLAVOR?: string
  readonly VITE_SOW_BRIDGE_TOKEN?: string
  readonly VITE_SOW_SHEET_URL?: string
}
