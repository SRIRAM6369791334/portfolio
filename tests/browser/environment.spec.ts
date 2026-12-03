import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("serves a usable portfolio with accessible markup and photography", async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Capturing Moments. Preserving Emotions.",
    }),
  ).toBeVisible();
  await expect(page.locator(".flashlight-photo")).toHaveJSProperty(
    "complete",
    true,
  );
  expect(
    await page
      .locator(".flashlight-photo")
      .evaluate((element: HTMLImageElement) => element.naturalWidth),
  ).toBeGreaterThan(0);
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Portfolio" })
      .click();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  } else {
    await page.getByRole("link", { name: "Explore Portfolio" }).click();
  }
  await expect(page).toHaveURL(/#portfolio$/);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
});

test("filters photographs and opens the keyboard-accessible lightbox", async ({
  page,
}) => {
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: "Portraits", exact: true }).click();
  await expect(page.locator(".gallery-card")).toHaveCount(1);
  const photo = page.getByRole("button", { name: "View The quiet before" });
  await photo.click();
  await expect(page.locator(".pswp")).toBeVisible();
  await expect(page.locator(".gallery-caption")).toHaveText("The quiet before");
  await expect(page.locator(".pswp")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".pswp")).toHaveCount(0);
  await expect(photo).toBeFocused();
});

test("opens the film, turns an album page, and prepares a booking draft", async ({
  page,
}) => {
  await page.goto("/#films");
  await page
    .getByRole("button", { name: /Play.*A day in golden light/i })
    .click();
  const dialog = page.getByRole("dialog", { name: "A day in golden light" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("video")).toHaveAttribute("src", /studio-reel/);
  await dialog.getByRole("button", { name: "Close film" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Next album page" }).click();
  await expect(
    page.getByText("Sample couple B", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("link", {
      name: "Enquire about Wedding Photography",
      exact: true,
    })
    .click();
  await expect(page.getByLabel("Event type")).toHaveValue(
    "Wedding Photography",
  );
  const form = page.locator("form");
  await form.getByRole("button", { name: "Prepare enquiry" }).click();
  await expect(form.getByText("Enter your full name.")).toBeVisible();
  await form.getByLabel("Full name").fill("Ananya K");
  await form.getByLabel("Phone number").fill("9876543210");
  await form.getByLabel("Email address").fill("ananya@example.com");
  await form.getByLabel("Event date").fill("2090-04-22");
  await form.getByLabel("Event location").fill("Madurai");
  await form.getByRole("button", { name: "Prepare enquiry" }).click();
  await expect(
    form.getByRole("link", { name: "Open WhatsApp" }),
  ).toHaveAttribute("href", /wa\.me.*Madurai/);
  await expect(form.getByRole("link", { name: "Open email" })).toHaveAttribute(
    "href",
    /^mailto:/,
  );
});

test("each gallery category selects the matching photograph", async ({
  page,
}) => {
  await page.goto("/#portfolio");
  const filters = page.getByRole("group", { name: "Filter photographs" });
  for (const category of [
    "Wedding",
    "Engagement",
    "Pre-Wedding",
    "Candid Photography",
    "Events",
    "Portraits",
  ]) {
    await filters.getByRole("button", { name: category, exact: true }).click();
    await expect(page.locator(".gallery-card")).toHaveCount(1);
    await expect(page.locator(".photo-caption p")).toHaveText(category);
  }
  await filters.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".gallery-card")).toHaveCount(6);
});

test("reduced motion retains the hero photograph and persists the manual setting", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const site = page.locator(".site");
  await expect(site).toHaveAttribute("data-quality", "low");
  await expect(page.locator(".flashlight-photo")).toBeVisible();
  await expect(page.locator(".hero-card-layer")).toHaveCSS(
    "mask-image",
    "none",
  );
  await page
    .getByRole("button", { name: "Reduce motion", exact: true })
    .click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Reduced motion on" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(site).toHaveAttribute("data-quality", "low");
});

test("the hero camera follows scroll in both directions and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }),
  );
  await page.goto("/");
  const scene = page.locator(".hero-scene");
  const foreground = page.locator(".hero-foreground");
  await expect(page.locator("#home + #portfolio")).toHaveCount(1);
  const scale = () =>
    scene.evaluate((element) => {
      const transform = getComputedStyle(element).transform;
      return transform === "none" ? 1 : new DOMMatrixReadOnly(transform).a;
    });
  await page.evaluate(() =>
    window.scrollTo({ top: innerHeight * 0.55, behavior: "instant" }),
  );
  await expect.poll(scale).toBeGreaterThan(1.015);
  if (await page.evaluate(() => innerWidth >= 761))
    await expect
      .poll(() => foreground.evaluate((el) => +getComputedStyle(el).opacity))
      .toBeGreaterThan(0.1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(scale).toBeLessThan(1.005);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".site")).toHaveAttribute("data-quality", "low");
  await page.evaluate(() =>
    window.scrollTo({ top: innerHeight * 0.55, behavior: "instant" }),
  );
  await expect.poll(scale).toBe(1);
});

test("the story flows from the mandapam through the film and album to booking", async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }),
  );
  await page.goto("/");
  await expect(
    page.locator("#home + #portfolio + #films + .testimonials + #contact"),
  ).toHaveCount(1);
  if (!isMobile) {
    await expect(page.locator(".hero")).toHaveCSS("position", "sticky");
    await page.evaluate(() =>
      scrollTo({ top: 0.9 * innerHeight, behavior: "instant" }),
    );
    await expect
      .poll(() =>
        page
          .locator(".hero-pillar")
          .evaluate((el) => Number(getComputedStyle(el).opacity)),
      )
      .toBeGreaterThan(0.05);
  }
  const curtainProgress = () =>
    page
      .locator(".film-poster")
      .evaluate((el) =>
        Number(getComputedStyle(el).getPropertyValue("--curtain")),
      );
  await page.locator(".film-poster").evaluate((el) => {
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top - innerHeight * 0.8, behavior: "instant" });
  });
  await expect.poll(curtainProgress).toBeLessThan(0.45);
  await page
    .locator(".film-poster")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await expect.poll(curtainProgress).toBeGreaterThan(0.75);
  await page
    .getByRole("button", { name: /Play.*A day in golden light/i })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close film" }).click();
  await page.getByRole("button", { name: "Next album page" }).click();
  await expect(
    page.getByText("Sample couple B", { exact: false }),
  ).toBeVisible();
});

test("the wedding photo is visible before the flashlight reveals the visiting card", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const surface = page.locator(".hero-card-layer");
  const card = page.locator(".visiting-card");
  await expect(card).toBeVisible();
  const photo = page.locator(".hero-photo-layer");
  await expect(photo).toHaveCSS("mask-image", "none");
  await expect(photo).toHaveCSS("opacity", "1");
  if (isMobile) {
    await expect(surface).toHaveCSS("mask-image", "none");
    return;
  }

  await expect(surface).toHaveCSS("opacity", "0");
  await page.mouse.move(235, 240);
  await expect(surface).toHaveCSS("opacity", "1");
  const firstMask = await surface.evaluate(
    (element) => getComputedStyle(element).maskImage,
  );
  await page.mouse.move(840, 440);
  await expect
    .poll(() =>
      surface.evaluate((element) => getComputedStyle(element).maskImage),
    )
    .not.toBe(firstMask);

  await page.getByRole("button", { name: "Reveal visiting card" }).click();
  await expect(surface).toHaveCSS("mask-image", "none");
  await expect(
    page.getByRole("button", { name: "Hide visiting card" }),
  ).toHaveAttribute("aria-pressed", "true");
});
