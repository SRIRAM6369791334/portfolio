import { expect, test } from "vitest";
import { z } from "zod";

test("loads Zod through the Vitest runner", () => {
  expect(z.string().parse("kaviarasu-photography")).toBe(
    "kaviarasu-photography",
  );
});
