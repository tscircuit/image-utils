import { expect, test } from "bun:test"
import { identity } from "transformation-matrix"
import { getSvgBRepShapes, getTransformedSvgPathRoutes } from "../index"

const input = (svg: string) => ({
  svg,
  width: 10,
  height: 10,
  transform: identity(),
})

test("a commented example cannot change the drawing's viewBox", () => {
  const drawing = '<svg viewBox="0 0 10 10"><path d="M0 0H10V10Z"/></svg>'
  const example = '<!-- Example: <svg viewBox="0 0 100 100"/> -->'
  expect(getTransformedSvgPathRoutes(input(example + drawing))).toEqual(
    getTransformedSvgPathRoutes(input(drawing)),
  )
})

test("paths in XML comments and CDATA do not create geometry", () => {
  const svg = `<svg viewBox="0 0 10 10">
    <!--
      <path d="M0 0H2V2Z"/>
    -->
    <path d="M4 4H6V6Z"/>
    <desc><![CDATA[<path d="M7 7H9V9Z"/>]]></desc>
    <!-- <path d="M0 7H2V9Z"/> -->
  </svg>`
  expect(getTransformedSvgPathRoutes(input(svg))).toHaveLength(1)
  expect(getSvgBRepShapes(input(svg))).toHaveLength(1)
})
