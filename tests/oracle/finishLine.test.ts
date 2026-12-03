import { describe, expect, test } from "vitest";
import { formatFinishTokens } from "../../src/oracle/finishLine.js";

describe("formatFinishTokens", () => {
  test("labels compact and estimated token counts without reformatting them", () => {
    expect(formatFinishTokens("1.2k*/23/0/1.22k*")).toBe("↑1.2k* ↓23 ↻0 Δ1.22k*");
  });

  test("keeps empty fields when there are four parts", () => {
    expect(formatFinishTokens("///")).toBe("↑ ↓ ↻ Δ");
  });

  test.each(["", "1/2/3", "1/2/3/4/5"])("leaves unexpected shapes unchanged: %j", (display) => {
    expect(formatFinishTokens(display)).toBe(display);
  });
});
