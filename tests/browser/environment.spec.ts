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
      name: "Your wedding, the way it felt.",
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
    await page.getByRole("link", { name: "Enter the wedding story" }).click();
  }
  await expect(page).toHaveURL(isMobile ? /#portfolio$/ : /#cinematic-story$/);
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
  await expect(page.locator(".archive-card")).toHaveCount(3);
  const photo = page.getByRole("button", { name: "View The quiet before" });
  await photo.click();
  await expect(page.locator(".pswp")).toBeVisible();
  await expect(page.locator(".gallery-caption")).toContainText(
    "The quiet before",
  );
  await expect(page.locator(".pswp")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".pswp")).toHaveCount(0);
  await expect(photo).toBeFocused();
});

test("plays the studio film showreel and prepares a booking draft", async ({
  page,
}) => {
  await page.goto("/#films");
  await page
    .getByRole("button", { name: /Play.*A day in golden light/ })
    .click();
  await expect(page.locator(".film-dialog video")).toBeVisible();
  await page.getByRole("button", { name: "Close film" }).click();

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
  for (const [category, expectedCount] of [
    ["Rituals", 3],
    ["Portraits", 3],
    ["Celebrations", 3],
  ] as const) {
    await filters.getByRole("button", { name: category, exact: true }).click();
    await expect(page.locator(".archive-card")).toHaveCount(expectedCount);
    await expect(page.locator(".archive-meta span").first()).toHaveText(
      category,
    );
  }
  await filters.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator(".archive-card")).toHaveCount(9);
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

test("wedding chapters, services preview, and FAQ work with keyboard controls", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".evening-sequence h3")).toHaveText([
    "The courtyard at dusk.",
    "As evening falls.",
  ]);

  await page
    .getByRole("button", { name: "Wedding Videography", exact: true })
    .click();
  await expect(page.locator(".service-preview h3")).toHaveText(
    "Wedding Videography",
  );

  const faq = page.getByRole("region", { name: "Before we meet." });
  const first = faq.locator("summary").filter({ hasText: "How do I check" });
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(faq.locator("details[open]")).toHaveCount(1);
  await expect(faq.getByText(/^Send your event date/)).toBeVisible();
});

test("the cinematic story scrubs both ways and offers static scenes with reduced motion", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const story = page.getByRole("region", { name: "Inside the mandapam." });
  const track = story.locator(".cinematic-track");
  const intro = story.getByRole("figure").first();
  const clip = story.locator(".cinematic-reveal-clip");
  await expect(track.getByRole("figure")).toHaveCount(3);
  if (isMobile) {
    await expect(track).not.toHaveClass(/is-scrubbing/);
    await expect(clip).not.toHaveAttribute("src", /.+/);
  } else {
    await expect(track).toHaveClass(/is-scrubbing/);
    const seek = (progress: number) =>
      track.evaluate((element, value) => {
        const distance = element.clientHeight - innerHeight;
        scrollTo({
          top:
            window.scrollY +
            element.getBoundingClientRect().top +
            distance * value,
          behavior: "instant",
        });
      }, progress);
    await seek(0.4);
    await expect(clip).toHaveAttribute("data-ready", "true");
    const time = () =>
      clip.evaluate((video: HTMLVideoElement) => video.currentTime);
    await expect.poll(time).toBeGreaterThan(4);
    await seek(0.78);
    await expect(intro).toHaveCSS("opacity", "0");
    await seek(0);
    await expect(intro).toHaveCSS("opacity", "1");
    await expect.poll(time).toBeLessThan(0.1);
  }
  await expect(
    story.getByRole("button", { name: "Play soundtrack" }),
  ).toBeAttached();
});

test("story navigation tracks the entrance during normal motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("link", { name: "Enter the wedding story" }).click();
  await expect(page.locator("#navigation [aria-current]")).toHaveText(
    "The story",
  );
  const track = page.locator(".cinematic-track");
  const mode = page.locator("#site");
  if ((await mode.getAttribute("data-quality")) === "low") {
    await expect(track.locator("video[controls]")).toBeVisible();
  } else {
    await expect(track).toHaveClass(/is-scrubbing/);
    await track.evaluate((el) =>
      scrollBy(0, el.getBoundingClientRect().top + 300),
    );
    await expect(track.locator(".cinematic-reveal-clip")).toHaveAttribute(
      "data-ready",
      "true",
    );
  }
});
