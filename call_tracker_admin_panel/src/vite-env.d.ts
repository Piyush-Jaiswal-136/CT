/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_BASE_URL: string
    readonly VITE_API_TIMEOUT: string
    readonly VITE_APP_ENV: string
    readonly VITE_TOKEN_KEY: string
    readonly VITE_REFRESH_TOKEN_KEY: string
    readonly VITE_WS_URL: string
    readonly VITE_WS_PATH: string
    readonly VITE_ENABLE_SOUND_NOTIFICATIONS: string
    readonly VITE_ENABLE_DESKTOP_NOTIFICATIONS: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
