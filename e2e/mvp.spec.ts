import { expect, test } from "@playwright/test";

for (const locale of ["", "/es"] as const) {
  test(`landing, dashboard and booking render ${locale || "English"}`, async ({ page }) => {
    await page.goto(`${locale}/`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto(`${locale}/dashboard`);
    await expect(page.getByText(locale ? "Pipeline de solicitudes" : "Request pipeline")).toBeVisible();
    await page.goto(`${locale}/artist/alex-ink`);
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
  });
}
