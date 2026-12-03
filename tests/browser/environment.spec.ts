import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("serves the React production build with Tailwind and accessible markup", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  const title = page.getByRole("heading", {
    name: "Development environment ready",
  });
  await expect(title).toBeVisible();
  await expect(title).toHaveCSS("font-size", "30px");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
});
