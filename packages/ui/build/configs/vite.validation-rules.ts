import { defineConfig } from 'vite'
import { resolve } from 'path'

/** Validation rules do not depend on Vue or components, so they are built as a single file, separately from the main bundle. */
export default () => defineConfig({
  build: {
    outDir: 'dist/validation-rules',

    sourcemap: true,

    minify: false,

    lib: {
      entry: resolve(process.cwd(), 'src/validation-rules/index.ts'),
      fileName: (format) => format === 'es' ? 'index.mjs' : 'index.cjs',
      formats: ['es', 'cjs'],
    },
  },
})
