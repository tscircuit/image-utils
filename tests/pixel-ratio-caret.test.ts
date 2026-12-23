import { expect, test } from "bun:test"
import { encode } from "fast-png"
import looksSame from "../lib/looks-same"

const makeImageWithVerticalBar = (bar: boolean) => {
  const size = 5
  const data = new Uint8Array(size * size * 4).fill(255)
  if (bar) {
    for (let y = 0; y < 5; y++) {
      const i = (y * size + 1) * 4
      data[i] = 0
      data[i + 1] = 0
      data[i + 2] = 0
    }
  }
  return encode({ width: size, height: size, channels: 4, depth: 8, data })
}

test("fractional pixelRatio below 1 still detects a one-pixel caret", async () => {
  const reference = makeImageWithVerticalBar(false)
  const current = makeImageWithVerticalBar(true)

  const result = await looksSame(reference, current, {
    strict: true,
    ignoreAntialiasing: false,
    ignoreCaret: true,
    pixelRatio: 0.5,
  })

  expect(result.differentPixels).toBe(0)
  expect(result.equal).toBe(true)
})
