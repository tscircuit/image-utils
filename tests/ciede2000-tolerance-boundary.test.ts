import { expect, test } from "bun:test"
import { encode } from "fast-png"
import looksSame from "../lib/looks-same"

const pixelPng = ([r, g, b]: [number, number, number]) =>
  encode({
    width: 1,
    height: 1,
    channels: 4,
    depth: 8,
    data: new Uint8Array([r, g, b, 255]),
  })

// Both pairs come from issue #87: the old CIE76 shortcut disagreed with the
// CIEDE2000 comparison the library actually reports on.
test("a pair whose CIE76 distance is just under the shortcut bound still fails the tolerance", async () => {
  // CIEDE2000 2.01556 against a tolerance of 2, CIE76 only 1.38579.
  const result = await looksSame(pixelPng([8, 10, 9]), pixelPng([11, 9, 10]), {
    tolerance: 2,
  })
  expect(result.equal).toBe(false)
})

test("a pair whose CIE76 distance is just over the shortcut bound still passes the tolerance", async () => {
  // CIEDE2000 2.21075 against a tolerance of 2.3, CIE76 14.31544.
  const result = await looksSame(
    pixelPng([93, 2, 255]),
    pixelPng([93, 32, 236]),
    { tolerance: 2.3 },
  )
  expect(result.equal).toBe(true)
})
