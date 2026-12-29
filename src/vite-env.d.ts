// Makes a misspelled variable name a type error instead of `any`
interface ViteTypeOptions {
    strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
    readonly VITE_MAPBOX_TOKEN?: string;
}
