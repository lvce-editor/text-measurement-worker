declare const document: { readonly fonts: FontFaceSet }

export const getFonts = (): FontFaceSet => {
  // `fonts` only exists on worker globals; the main thread falls back to document.fonts
  const runtime: { readonly fonts?: FontFaceSet } = globalThis
  return runtime.fonts || document.fonts
}
