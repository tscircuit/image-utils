import { expect, test } from "bun:test"
import { decode, encode } from "fast-png"
import looksSame from "../lib/looks-same"

const solidPng = (width: number, height: number, value = 255) => {
  const data = new Uint8Array(width * height * 4)
  for (let i = 0; i < data.length; i += 4) {
    data.set([value, value, value, 255], i)
  }
  return encode({ width, height, data, channels: 4, depth: 8 })
}

test("counts only pixels covered by at least one image", async () => {
  const wide = solidPng(4, 2)
  const tall = solidPng(2, 4)
  const expected = { equal: false, differentPixels: 8, totalPixels: 12 }
  expect(await looksSame(wide, tall)).toEqual(expected)
  expect(await looksSame(tall, wide)).toEqual(expected)
  expect(await looksSame(wide, wide)).toEqual({
    equal: true,
    differentPixels: 0,
    totalPixels: 8,
  })
})

test("leaves pixels outside both images transparent in the diff", async () => {
  const diff = decode(
    await looksSame.createDiff({
      reference: solidPng(4, 2),
      current: solidPng(2, 4),
      highlightColor: "#123456",
    }),
  )
  expect([diff.width, diff.height, diff.channels]).toEqual([4, 4, 4])
  const pixel = (x: number, y: number) =>
    Array.from(diff.data.slice((y * 4 + x) * 4, (y * 4 + x + 1) * 4))
  expect(pixel(0, 0)).toEqual([255, 255, 255, 255])
  expect(pixel(3, 0)).toEqual([0x12, 0x34, 0x56, 255])
  expect(pixel(0, 3)).toEqual([0x12, 0x34, 0x56, 255])
  expect(pixel(3, 3)).toEqual([0, 0, 0, 0])
})

test("counts color differences in the overlap and unmatched pixels", async () => {
  expect(
    await looksSame(solidPng(4, 2, 0), solidPng(2, 4), {
      strict: true,
      ignoreCaret: false,
      ignoreAntialiasing: false,
    }),
  ).toEqual({
    equal: false,
    differentPixels: 12,
    totalPixels: 12,
  })
  expect(await looksSame(solidPng(3, 3), solidPng(2, 2))).toEqual({
    equal: false,
    differentPixels: 5,
    totalPixels: 9,
  })
})
