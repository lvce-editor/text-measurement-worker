import { beforeEach, test, expect } from '@jest/globals'
import { mockOffscreenCanvas } from '../src/parts/MockOffscreenCanvas/MockOffscreenCanvas.ts'

beforeEach(() => {
  mockOffscreenCanvas()
})

test('MockOffscreenCanvas constructor sets width and height', () => {
  const canvas = new OffscreenCanvas(100, 200)
  expect(canvas.width).toBe(100)
  expect(canvas.height).toBe(200)
})

test('getContext returns 2d context', () => {
  const canvas = new OffscreenCanvas(100, 200)
  const context = canvas.getContext('2d')
  expect(context).not.toBeNull()
  expect(context?.canvas).toBe(canvas)
})

test('getContext returns same context on multiple calls', () => {
  const canvas = new OffscreenCanvas(100, 200)
  const context1 = canvas.getContext('2d')
  const context2 = canvas.getContext('2d')
  expect(context1).toBe(context2)
})

test.each([
  ['default font', '10px monospace', '0px', 'hello', 30],
  ['custom font size', '400 20px Arial', '0px', 'hello', 60],
  ['letter spacing', '400 10px Arial', '2px', 'hello', 38],
  ['negative letter spacing', '400 10px Arial', '-1px', 'hello', 26],
  ['decimal letter spacing', '400 10px Arial', '1.5px', 'hello', 36],
  ['empty string', '10px monospace', '0px', '', 0],
  ['single character', '400 10px Arial', '2px', 'a', 6],
])('measureText calculates width for %s', (_description, font, letterSpacing, text, width) => {
  const canvas = new OffscreenCanvas(100, 200)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Context should not be null')
  }
  context.font = font
  context.letterSpacing = letterSpacing
  expect(context.measureText(text).width).toBe(width)
})

test('measureText returns correct TextMetrics properties', () => {
  const canvas = new OffscreenCanvas(100, 200)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Context should not be null')
  }

  context.font = '400 20px Arial'
  const metrics = context.measureText('test')
  expect(metrics.actualBoundingBoxAscent).toBe(12.5)
  expect(metrics.actualBoundingBoxDescent).toBe(2.5)
  expect(metrics.actualBoundingBoxLeft).toBe(0)
  expect(metrics.actualBoundingBoxRight).toBe(48)
  expect(metrics.alphabeticBaseline).toBe(10)
  expect(metrics.emHeightAscent).toBe(12.5)
  expect(metrics.emHeightDescent).toBe(2.5)
  expect(metrics.fontBoundingBoxAscent).toBe(12.5)
  expect(metrics.fontBoundingBoxDescent).toBe(2.5)
  expect(metrics.hangingBaseline).toBe(10)
  expect(metrics.ideographicBaseline).toBe(10)
})

test('measureText handles invalid font string gracefully', () => {
  const canvas = new OffscreenCanvas(100, 200)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Context should not be null')
  }

  context.font = 'invalid font string'
  const metrics = context.measureText('hello')
  expect(metrics.width).toBe(30)
})

test('measureText handles invalid letter spacing gracefully', () => {
  const canvas = new OffscreenCanvas(100, 200)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Context should not be null')
  }

  context.font = '400 10px Arial'
  context.letterSpacing = 'invalid'
  const metrics = context.measureText('hello')
  expect(metrics.width).toBe(30)
})
