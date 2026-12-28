// lz-string is a CommonJS module: named imports fail when the docs are prerendered
import lzString from 'lz-string'

type SandboxFiles = Record<string, { content: string, isBinary: boolean }>

/** Encodes files the way CodeSandbox's "define" API expects them */
export const getParameters = (parameters: { files: SandboxFiles }) =>
  lzString.compressToBase64(JSON.stringify(parameters))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
