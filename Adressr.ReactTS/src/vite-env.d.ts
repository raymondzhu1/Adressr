interface ImportMetaEnv {
    readonly VITE_API_BASE_URL?: string
    readonly VITE_EXPERIENCES_PATH?: string
    readonly VITE_TASKS_PATH?: string
    readonly VITE_SKILLS_PATH?: string
    readonly VITE_PROFILE_PATH?: string
    readonly VITE_PREFERENCE_PATH?: string
    readonly VITE_MY_REGION?: string
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}