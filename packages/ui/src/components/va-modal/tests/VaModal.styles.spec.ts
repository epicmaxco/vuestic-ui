import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { compileString } from 'sass'
import { pathToFileURL } from 'url'

describe('VaModal styles', () => {
  it('goes fullscreen up to the sm breakpoint', () => {
    const file = resolve(__dirname, '../VaModal.vue')
    const style = readFileSync(file, 'utf8').match(/<style lang="scss">([\s\S]*)<\/style>/)![1]
    const { css } = compileString(style, { url: pathToFileURL(file), loadPaths: [resolve(__dirname, '..')] })

    expect(css).toMatch(/@media all and \(max-width: 576px\)\s*{\s*\.va-modal--mobile-fullscreen/)
  })
})
