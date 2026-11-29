import { expect, test } from "bun:test"
import { svgPathToPoints } from "../lib/svg-path-to-points"

test("svgPathToPoints reflects previous control points for smooth quadratic T and cubic S curves", () => {
  const smoothQuadratic = svgPathToPoints("M 0 0 Q 5 10 10 0 T 20 0 T 30 0", 5)
  const explicitQuadratic = svgPathToPoints(
    "M 0 0 Q 5 10 10 0 Q 15 -10 20 0 Q 25 10 30 0",
    5,
  )
  expect(smoothQuadratic).toEqual(explicitQuadratic)
  expect(smoothQuadratic[0]?.some((pt) => pt.y < -4)).toBe(true)

  const smoothCubic = svgPathToPoints(
    "M 0 0 C 0 10 10 10 10 0 S 20 -10 20 0 S 30 10 30 0",
    5,
  )
  const explicitCubic = svgPathToPoints(
    "M 0 0 C 0 10 10 10 10 0 C 10 -10 20 -10 20 0 C 20 10 30 10 30 0",
    5,
  )
  expect(smoothCubic).toEqual(explicitCubic)
  expect(smoothCubic[0]?.some((pt) => pt.y < -6)).toBe(true)

  const standaloneT = svgPathToPoints("M 0 0 T 10 0", 5)
  const explicitFlatQ = svgPathToPoints("M 0 0 Q 0 0 10 0", 5)
  expect(standaloneT).toEqual(explicitFlatQ)
})
