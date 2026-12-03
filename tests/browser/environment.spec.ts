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
    await page.getByRole("link", { name: "See the work" }).click();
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

test("shows only approved film and testimonial content and prepares a booking draft", async ({
  page,
}) => {
  await page.goto("/#films");
  await expect(page.getByText("Films coming soon")).toBeVisible();
  await expect(page.locator(".testimonials")).toHaveCount(0);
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
  await expect(page.locator("#home + #portfolio")).toHaveCount(1);
  // The camera move is a scroll-scrubbed frame sequence on a canvas.
  const frames = page.locator(".hero-frames");
  await expect(frames).toHaveCount(1);
  // Frames wait for the first scroll so they never compete with first paint.
  expect(
    await page.evaluate(
      () =>
        performance
          .getEntriesByType("resource")
          .filter((entry) => entry.name.includes("/hero-frames/")).length,
    ),
  ).toBe(0);
  const frame = () => frames.evaluate((el) => Number(el.dataset.frame));
  await page.evaluate(() =>
    window.scrollTo({ top: innerHeight * 0.55, behavior: "instant" }),
  );
  await expect(frames).toHaveClass(/is-ready/);
  await expect.poll(frame).toBeGreaterThan(20);
  await expect(page.locator(".hero")).toBeInViewport({ ratio: 0.9 });
  await page.evaluate(() =>
    window.scrollTo({ top: innerHeight, behavior: "instant" }),
  );
  await expect
    .poll(() =>
      page
        .locator(".hero-shade")
        .evaluate(
          (el) => +getComputedStyle(el).getPropertyValue("--scroll-shade"),
        ),
    )
    .toBeGreaterThan(0.17);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(frame).toBeLessThan(3);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".site")).toHaveAttribute("data-quality", "low");
  // Reduced motion keeps the still photograph and no scroll pin.
  await expect(frames).toHaveCount(0);
  await expect(page.locator(".flashlight-photo")).toBeVisible();
});

test("the story flows from the mandapam through films to booking", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }),
  );
  await page.goto("/");
  await expect(page.locator("#home + #portfolio + #films")).toHaveCount(1);
  await expect(page.locator(".story-pillar")).toHaveCount(0);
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
  await expect(page.getByText("Films coming soon")).toBeVisible();
});

test("the wedding photo is visible before the flashlight reveals the visiting card", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const surface = page.locator(".hero-card-layer");
  const card = page.locator(".visiting-card");
  const photo = page.locator(".hero-photo-layer");
  await expect(photo).toHaveCSS("mask-image", "none");
  await expect(photo).toHaveCSS("opacity", "1");
  if (isMobile) {
    // On phones the card covered the couple, so the photo stands alone.
    await expect(card).toBeHidden();
    return;
  }
  await expect(card).toBeAttached();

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

test("featured frames and booking questions work with keyboard controls", async ({
  page,
}) => {
  await page.goto("/");
  const story = page.getByRole("region", {
    name: "A wedding day in three frames.",
  });
  const frame = story.getByRole("button", { name: "A quiet moment" });
  await frame.focus();
  await page.keyboard.press("Enter");
  await expect(frame).toHaveAttribute("aria-pressed", "true");
  await expect(
    story.getByRole("img", {
      name: "Couple leaning close beneath tropical foliage",
    }),
  ).toBeVisible();

  const faq = page.getByRole("region", { name: "Before we meet." });
  const first = faq.locator("summary").filter({ hasText: "How do I check" });
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(faq.locator("details[open]")).toHaveCount(1);
  await expect(faq.getByText(/^Send your event date/)).toBeVisible();
  await faq.locator("summary").filter({ hasText: "Can I enquire" }).click();
  await expect(faq.locator("details[open]")).toHaveCount(1);
  await expect(faq.getByText(/^Send your event date/)).toBeHidden();
});

test("chapters and contact sheet share a keyboard-accessible viewer", async ({
  page,
}) => {
  await page.goto("/");
  const chapters = page.getByRole("navigation", {
    name: "Wedding day chapters",
  });
  await chapters.getByRole("link", { name: "Dawn" }).click();
  await expect(page).toHaveURL(/#chapter-dawn$/);
  const dawn = page.getByRole("button", { name: "Open Dawn photograph" });
  await dawn.click();
  const viewer = page.locator(".pswp");
  await expect(viewer).toBeFocused();
  await expect(page.locator(".gallery-caption")).toHaveText("The quiet before");
  await page.keyboard.press("Escape");
  await expect(dawn).toBeFocused();
  await expect(viewer).toHaveCount(0);

  const sheet = page.getByRole("region", { name: "The contact sheet" });
  const first = sheet.getByRole("button", { name: "Inspect A vow in gold" });
  const second = sheet.getByRole("button", { name: "Inspect In between" });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(second).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".gallery-caption")).toHaveText("In between");
});

test("the booking invitation leaves the form reachable with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  await expect(page.locator("#faq + #contact")).toHaveCount(1);
  await expect(page.locator(".pathirikai-flap").first()).toHaveCSS(
    "visibility",
    "hidden",
  );
  const name = page.getByRole("textbox", { name: "Full name" });
  await name.fill("Kavi");
  await expect(name).toHaveValue("Kavi");
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    )
    .toBe(0);
});

test("phones get a WhatsApp date check once the hero scrolls away", async ({
  page,
  isMobile,
}) => {
  const float = page.locator(".whatsapp-float");
  await page.goto("/");
  if (!isMobile) {
    await expect(float).toBeHidden();
    return;
  }
  await expect(float).toBeHidden();
  await page.evaluate(() =>
    scrollTo({ top: innerHeight * 3, behavior: "instant" }),
  );
  await expect(float).toBeVisible();
  await expect(float).toHaveAttribute("href", /wa\.me\/919566475518/);
  await page
    .locator("#contact")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(float).toBeHidden();
});

test("the invitation opens by itself on arrival and only then enables the form", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Phones use reduced motion here, so it starts open.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const invitation = page.locator(".pathirikai");
  const form = page.locator(".enquiry");
  await expect(invitation).toHaveAttribute("data-open", "false");
  await expect(form).toHaveJSProperty("inert", true);
  const before = await page.evaluate(() => scrollY);
  await page.locator(".invitation-stage").evaluate((el) =>
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 120,
      behavior: "instant",
    }),
  );
  await expect(invitation).toHaveAttribute("data-open", "true");
  await expect(form).toHaveJSProperty("inert", false);
  await page.getByRole("textbox", { name: "Full name" }).fill("Kavi");
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(before);
});

test("opens the wedding edit and routes coverage enquiries to the booking form", async ({
  page,
}) => {
  await page.goto("/");
  const gallery = page.getByRole("region", { name: "The wedding edit." });
  await expect(gallery.getByRole("button")).toHaveCount(3);
  await gallery
    .getByRole("button", { name: "Open Under the mandapam" })
    .click();
  const viewer = page.locator(".pswp");
  await expect(viewer).toBeFocused();
  await expect(viewer.locator(".gallery-caption")).toHaveText(
    "Under the mandapam",
  );
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await page.getByRole("link", { name: "Explore wedding services" }).click();
  await page
    .getByRole("link", {
      name: "Enquire about Wedding Photography",
      exact: true,
    })
    .click();
  await expect(page.getByRole("combobox")).toHaveValue("Wedding Photography");
});

test("reveals wedding backdrop with a fluid pointer trail and keeps the footer usable", async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#services");
  await expect(page.locator("#home .wedding-backdrop")).toHaveCount(0);
  const services = page.locator("#services");
  const heading = services.getByRole("heading", { name: "Made for your day." });
  await heading.scrollIntoViewIfNeeded();
  const image = services.locator(".wedding-backdrop-reveal");
  await expect(image).toHaveAttribute("href", "/images/backdrop-mandapam.webp");
  const mask = services.locator("mask path");
  if (isMobile) {
    await expect(image).toHaveCSS("display", "none");
  } else {
    await heading.hover();
    await expect(mask).toHaveAttribute("d", /^M/);
    await page.mouse.move(3, 3);
    await expect(mask).toHaveAttribute("d", "");
  }
  const footer = page.getByRole("contentinfo");
  await expect(
    footer.getByRole("link", { name: "Chat on WhatsApp" }),
  ).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await footer.getByRole("link", { name: "Wedding Edit" }).click();
  await expect(page).toHaveURL(/#wedding-edit$/);
});

test("turns album pages, changes service scenes, and opens the invitation", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(".story-description h3")).toHaveText(
    "A quiet moment",
  );
  await page.getByRole("button", { name: "Previous page" }).click();
  await expect(page.locator(".story-description h3")).toHaveText(
    "The ceremony",
  );
  await page
    .getByRole("button", { name: "Wedding Videography", exact: true })
    .click();
  await expect(page.locator(".service-preview figcaption")).toHaveText(
    "Wedding Videography",
  );
  await expect(
    page.locator("#services .wedding-backdrop-reveal"),
  ).toHaveAttribute("href", "/images/backdrop-reception.webp");
  const seal = page.getByRole("button", { name: "Open invitation" });
  if (isMobile) {
    await expect(seal).toHaveCount(0);
  } else {
    await seal.click();
    await expect(page.locator(".pathirikai")).toHaveAttribute(
      "data-open",
      "true",
    );
    await expect(page.locator("#enquiry-title")).toBeFocused();
  }
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Explore the muhurtham" })
    .click();
  await expect(page).toHaveURL(/#chapter-muhurtham$/);
});

test("dissolves the incoming section edge as scrolling advances", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const section = page.locator("#services");
  const edge = section.locator(":scope > .section-reveal");
  if (isMobile) {
    await expect(edge).toHaveCSS("display", "none");
    return;
  }
  const position = (fraction: number) =>
    section.evaluate((element, offset) => {
      window.scrollTo({
        top:
          element.getBoundingClientRect().top + scrollY - innerHeight * offset,
        behavior: "instant",
      });
    }, fraction);
  const opacity = () =>
    edge.evaluate((element) => Number(getComputedStyle(element).opacity));
  await position(0.89);
  await expect.poll(opacity).toBeGreaterThan(0.55);
  await position(0.48);
  await expect.poll(opacity).toBe(0);
  await position(0.89);
  await expect.poll(opacity).toBeGreaterThan(0.55);
});
