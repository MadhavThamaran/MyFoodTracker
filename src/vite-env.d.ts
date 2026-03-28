/// <reference types="vite/client" />

interface ImportMetaEnv {
  // No API key required for Open Food Facts
  [key: string]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
