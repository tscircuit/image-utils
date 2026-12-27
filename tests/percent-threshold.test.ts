import { expect, test } from "bun:test"
import { encode } from "fast-png"
import looksSame from "../lib/looks-same"

const makeRowPng = (pixels: Array<[number, number, number, number]>) => {
  const data = new Uint8Array(pixels.length * 4)
  pixels.forEach((pixel, i) => data.set(pixel, i * 4))
  return encode({ width: pixels.length, height: 1, data, channels: 4, depth: 8 })
}

const BLACK: [number, number, number, number] = [0, 0, 0, 255]
const WHITE: [number, number, number, number] = [255, 255, 255, 255]

const reference = makeRowPng(Array(10).fill(BLACK) as any)
// one of ten pixels differs: 10% of the image changed
const onePixelDifferent = makeRowPng([BLACK, BLACK, BLACK, WHITE, BLACK, BLACK, BLACK, BLACK, BLACK, BLACK])

test("percentThreshold is honoured instead of being discarded", async () => {
  const exact = await looksSame(reference, onePixelDifferent)
  expect(exact.equal).toBe(false)
  expect(exact.differentPixels).toBe(1)
  expect(exact.totalPixels).toBe(10)

  expect((await looksSame(reference, onePixelDifferent, { percentThreshold: 0 })).equal).toBe(false)
  expect((await looksSame(reference, onePixelDifferent, { percentThreshold: 0.1 })).equal).toBe(false)
  expect((await looksSame(reference, onePixelDifferent, { percentThreshold: 10 })).equal).toBe(true)
  expect((await looksSame(reference, onePixelDifferent, { percentThreshold: 50 })).equal).toBe(true)
  expect((await looksSame(reference, onePixelDifferent, { percentThreshold: 100 })).equal).toBe(true)
})

test("identical images stay equal at any threshold", async () => {
  expect((await looksSame(reference, reference, { percentThreshold: 0 })).equal).toBe(true)
})

test("invalid percentThreshold values still throw", async () => {
  await expect(looksSame(reference, onePixelDifferent, { percentThreshold: -1 })).rejects.toThrow(TypeError)
  await expect(looksSame(reference, onePixelDifferent, { percentThreshold: Number.NaN })).rejects.toThrow(TypeError)
})
