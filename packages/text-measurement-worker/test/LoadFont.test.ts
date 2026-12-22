import { expect, test } from '@jest/globals'
import * as LoadFont from '../src/parts/LoadFont/LoadFont.ts'
import { mockFonts } from '../src/parts/MockFonts/MockFonts.ts'

test('loadFont - success', async () => {
  const fontName = 'TestFont'
  const fontUrl = 'url(./test-font.woff2)'
  using fontMocks = mockFonts()

  await LoadFont.loadFont(fontName, fontUrl)

  expect(fontMocks.getFontFaceCalls()).toStrictEqual([{ name: fontName, options: {}, url: fontUrl }])
  expect(fontMocks.getAddedFonts()).toStrictEqual(fontMocks.getLoadCalls())
  expect(fontMocks.getAddedFonts()).toHaveLength(1)
})

test('loadFont - throws error when fontName is not a string', async () => {
  const fontName = 123
  const fontUrl = 'url(./test-font.woff2)'

  // @ts-expect-error Confirm invalid arguments from JavaScript callers fail at runtime.
  await expect(LoadFont.loadFont(fontName, fontUrl)).rejects.toThrow('expected value to be of type string')
})

test('loadFont - throws error when fontUrl is not a string', async () => {
  const fontName = 'TestFont'
  const fontUrl = 123

  // @ts-expect-error Confirm invalid arguments from JavaScript callers fail at runtime.
  await expect(LoadFont.loadFont(fontName, fontUrl)).rejects.toThrow('expected value to be of type string')
})

test('loadFont - throws error when fontName starts with quotes', async () => {
  const fontName = "'TestFont"
  const fontUrl = 'url(./test-font.woff2)'

  await expect(LoadFont.loadFont(fontName, fontUrl)).rejects.toThrow('font name is not allowed start with quotes')
})

test('loadFont - throws VError when FontFace.load fails', async () => {
  const fontName = 'TestFont'
  const fontUrl = 'url(./test-font.woff2)'
  const loadError = new Error('Failed to load font file')
  using fontMocks = mockFonts({
    onLoad() {
      throw loadError
    },
  })

  await expect(LoadFont.loadFont(fontName, fontUrl)).rejects.toThrow('Failed to load font TestFont')
  expect(fontMocks.getLoadCalls()).toHaveLength(1)
  expect(fontMocks.getAddedFonts()).toStrictEqual([])
})
