/* eslint-disable unicorn/no-negated-condition */
interface MockFontFaceCall {
  readonly name: string
  readonly options?: FontFaceDescriptors
  readonly url: string
}

interface MockFontsOptions {
  readonly FontFaceConstructor?: typeof FontFace
  readonly fonts?: FontFaceSet
  readonly mockType?: 'document' | 'global'
  readonly onLoad?: (fontFace: FontFace) => Promise<FontFace> | FontFace
}

export interface MockFontsReturn {
  readonly getAddedFonts: () => readonly FontFace[]
  readonly getFontFaceCalls: () => readonly MockFontFaceCall[]
  readonly getLoadCalls: () => readonly FontFace[]
  readonly [Symbol.dispose]: () => void
  readonly wasFontFaceCreated: (name: string, url: string) => boolean
  readonly wasLoadCalled: (fontFace: FontFace) => boolean
}

export function mockFonts(options: MockFontsOptions = {}): MockFontsReturn {
  const { FontFaceConstructor, fonts, mockType = 'global', onLoad } = options
  const useGlobalFonts = mockType === 'global'
  const mockDocument = mockType === 'document'

  const runtime = globalThis as {
    document?: { fonts?: FontFaceSet }
    fonts?: FontFaceSet
    FontFace?: typeof FontFace
  }

  // Store original values for cleanup
  const originalFonts = runtime.fonts
  const originalDocumentFonts = runtime.document?.fonts
  const originalFontFace = runtime.FontFace
  const documentCreated = mockDocument && !('document' in globalThis)
  const fontFaceWasSet = FontFaceConstructor !== undefined || !('FontFace' in globalThis)

  // Track state for query methods
  const addedFonts: FontFace[] = []
  const fontFaceCalls: MockFontFaceCall[] = []
  const loadCalls: FontFace[] = []

  const fontsToUse =
    fonts ??
    ({
      add: (fontFace: FontFace): void => {
        addedFonts.push(fontFace)
      },
    } as unknown as FontFaceSet)

  if (mockDocument && !('document' in globalThis)) {
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      enumerable: true,
      value: {
        fonts: fontsToUse,
      },
      writable: true,
    })
  }

  if (useGlobalFonts) {
    runtime.fonts = fontsToUse
  } else {
    if (runtime.document) {
      runtime.document.fonts = fontsToUse
    }
  }

  if (FontFaceConstructor !== undefined) {
    runtime.FontFace = FontFaceConstructor
  } else if (!('FontFace' in globalThis)) {
    // Default mock FontFace constructor
    runtime.FontFace = function (name: string, url: string, options?: FontFaceDescriptors): FontFace {
      fontFaceCalls.push(options !== undefined ? { name, options, url } : { name, url })
      const mockFontFace = {
        load: async (): Promise<FontFace> => {
          loadCalls.push(mockFontFace)
          if (onLoad) {
            return await onLoad(mockFontFace)
          }
          return mockFontFace
        },
      } as FontFace
      return mockFontFace
    } as unknown as typeof FontFace
  }

  return {
    getAddedFonts: (): readonly FontFace[] => {
      return addedFonts
    },
    getFontFaceCalls: (): readonly MockFontFaceCall[] => {
      return fontFaceCalls
    },
    getLoadCalls: (): readonly FontFace[] => {
      return loadCalls
    },
    [Symbol.dispose]: (): void => {
      // Restore original fonts
      if (useGlobalFonts) {
        if (originalFonts === undefined) {
          delete runtime.fonts
        } else {
          runtime.fonts = originalFonts
        }
      } else {
        if (runtime.document) {
          if (originalDocumentFonts === undefined) {
            delete runtime.document.fonts
          } else {
            runtime.document.fonts = originalDocumentFonts
          }
        }
      }

      // Restore original FontFace
      if (fontFaceWasSet) {
        if (originalFontFace === undefined) {
          delete runtime.FontFace
        } else {
          runtime.FontFace = originalFontFace
        }
      }

      // Remove document if we created it
      if (documentCreated) {
        delete runtime.document
      }
    },
    wasFontFaceCreated: (name: string, url: string): boolean => {
      return fontFaceCalls.some((call) => call.name === name && call.url === url)
    },
    wasLoadCalled: (fontFace: FontFace): boolean => {
      return loadCalls.includes(fontFace)
    },
  }
}
