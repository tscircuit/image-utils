import { expect, test } from "bun:test"
import { decode, encode } from "fast-png"
import looksSame from "../lib/looks-same"

const makeRow = (secondPixel: [number, number, number]) =>
  encode({
    width: 2,
    height: 1,
    channels: 4,
    depth: 8,
    data: new Uint8Array([0, 0, 0, 255, ...secondPixel, 255]),
  })

const reference = makeRow([0, 0, 0])
const current = makeRow([255, 255, 255])

const diffOptions = {
  strict: true,
  ignoreCaret: false,
  ignoreAntialiasing: false,
}

const highlightAt = async (highlightColor?: string) => {
  const out = await looksSame.createDiff({
    reference,
    current,
    highlightColor,
    ...diffOptions,
  })
  const decoded = decode(out)
  const offset = 4 // second pixel, RGBA
  return [
    decoded.data[offset]!,
    decoded.data[offset + 1]!,
    decoded.data[offset + 2]!,
  ]
}

test("createDiff supports 3-digit shorthand hex highlightColor", async () => {
  expect(await highlightAt("#0f0")).toEqual([0, 255, 0])
  expect(await highlightAt("0ff")).toEqual([0, 255, 255])
  expect(await highlightAt("#FA0")).toEqual([255, 170, 0])
})

test("createDiff still supports 6-digit hex and falls back on invalid colors", async () => {
  expect(await highlightAt("#123456")).toEqual([0x12, 0x34, 0x56])
  expect(await highlightAt("123456")).toEqual([0x12, 0x34, 0x56])
  expect(await highlightAt("#12")).toEqual([255, 0, 255])
  expect(await highlightAt(undefined)).toEqual([255, 0, 255])
})
