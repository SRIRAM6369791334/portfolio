import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { dateCheckMessage, hero, whatsapp } from "../../src/content";

// index.html paints the hero before JavaScript runs and React renders the
// rest of the page into its slots, so the HTML must stay in step with both.
const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8")
  .replace(/\s+/g, " ")
  .replace(/&amp;/g, "&");

test("static hero uses the configured photograph and WhatsApp number", () => {
  expect(html).toContain(hero.alt);
  expect(html).toContain(`src="${hero.image}"`);
  expect(html).toContain(whatsapp(dateCheckMessage));
});

test("index.html has every slot App.tsx renders into", () => {
  const app = readFileSync(
    new URL("../../src/App.tsx", import.meta.url),
    "utf8",
  );
  const slots = [...app.matchAll(/slot\("([\w-]+)"\)/g)].map(([, id]) => id);
  expect(slots.length).toBeGreaterThan(5);
  for (const id of slots) expect(html).toContain(`id="${id}"`);
});

test("prices are written the Indian way", async () => {
  const { formatRupees } = await import("../../src/content");
  expect(formatRupees(85000)).toBe("₹85,000");
  expect(formatRupees(125000)).toBe("₹1,25,000");
});
