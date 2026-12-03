declare const document: { readonly fonts: FontFaceSet }

export const getFonts = (): FontFaceSet => {
  return globalThis.fonts || document.fonts
}
