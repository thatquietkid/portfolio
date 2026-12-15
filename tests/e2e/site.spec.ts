import { expect, test as base, type Page } from "@playwright/test";

const LAYERS = 8;
const SCREENS = [
  { width: 2560, height: 1440 },
  { width: 2000, height: 1065 },
  { width: 1440, height: 860 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
  { width: 820, height: 1180 },
  { width: 375, height: 667 },
  { width: 375, height: 812 },
  { width: 844, height: 390 },
];
const name = (s: { width: number; height: number }) => `${s.width}x${s.height}`;

// every test also fails on any uncaught error or console error
const test = base.extend<{ noErrors: void }>({
  noErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await use();
      expect(errors, "browser errors").toEqual([]);
    },
    { auto: true },
  ],
});

const stepBar = (page: Page) => page.getByRole("navigation", { name: "Zoom through the layers" });
const rail = (page: Page) => page.getByRole("navigation", { name: "Layers, by where I learnt them" });

/** Opens the tour and waits until its drawings are laid out. */
async function openTour(page: Page) {
  await page.goto("/");
  await page.waitForFunction((n) => document.querySelectorAll(".stack-fig > *").length > n, LAYERS);
  await page.evaluate(() => document.fonts.ready);
}

test.describe("the tour", () => {
  test("scrolls out layer by layer and lands on the homepage", async ({ page }, info) => {
    await openTour(page);
    const drawnWith = await page.locator(".stack-stage").evaluate((el) => el.tagName);
    info.annotations.push({ type: "zoom drawn with", description: drawnWith });

    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 100);
    await expect(stepBar(page)).toContainText(`2 / ${LAYERS}`);

    await page.keyboard.press("ArrowDown");
    await expect(stepBar(page)).toContainText(`3 / ${LAYERS}`);

    await rail(page).getByRole("button", { name: "agentic AI" }).click();
    await expect(stepBar(page)).toContainText(`${LAYERS} / ${LAYERS}`);

    await stepBar(page).getByRole("button", { name: "homepage" }).click();
    await expect(page).toHaveURL("/home");
    await expect(page.getByRole("button", { name: "tell me your problem" })).toBeVisible();
    await expect(page).toHaveTitle(/AI engineer/);
  });

  test("goes back in from the homepage", async ({ page }) => {
    await openTour(page);
    await page.keyboard.press("End");
    await expect(page).toHaveURL("/home");
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, -100);
    await expect(page).toHaveURL("/");
    await expect(stepBar(page)).toContainText(`${LAYERS} / ${LAYERS}`);
  });

  test("ignores scrolling and arrow keys while a pop-up is open", async ({ page }) => {
    await openTour(page);
    await page.getByRole("button", { name: "résumé" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(rail(page).locator("[aria-current=step]")).toHaveText("circuits");
  });

  for (const screen of SCREENS) {
    test(`fits ${name(screen)}`, async ({ page }) => {
      await page.setViewportSize(screen);
      await openTour(page);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) found.push("page scrolls sideways");
        const stage = document.querySelector<HTMLElement>(".stack-stage")!;
        const W = stage.clientWidth;
        const H = stage.clientHeight;
        for (const card of document.querySelectorAll(".stack-card")) {
          const title = card.querySelector("h2")!.textContent;
          const text = card.querySelector<HTMLElement>(".stack-text")!;
          const fig = card.querySelector<SVGGraphicsElement>(".stack-fig")!.getBBox();
          const above = getComputedStyle(text).transform === "none"; // text above the figure, not beside it
          const top = above ? text.offsetTop : text.offsetTop - text.offsetHeight / 2;
          const bottom = top + text.offsetHeight;
          if (top < -1 || bottom > H + 1) found.push(`${title}: text is cut off`);
          if (fig.x < -1 || fig.y < -1 || fig.x + fig.width > W + 1 || fig.y + fig.height > H + 1)
            found.push(`${title}: drawing is cut off`);
          if (above ? bottom > fig.y + 1 : text.offsetLeft + text.offsetWidth > fig.x + 1)
            found.push(`${title}: text overlaps the drawing`);
        }
        return found;
      });
      expect(problems).toEqual([]);
    });
  }
});

test.describe("the homepage", () => {
  for (const screen of SCREENS) {
    test(`fits ${name(screen)}`, async ({ page }) => {
      await page.setViewportSize(screen);
      await page.goto("/home");
      await page.evaluate(() => document.fonts.ready);
      const { sideways, footer } = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth - innerWidth,
        footer: document.querySelector("footer")!.getBoundingClientRect().bottom - innerHeight,
      }));
      expect(sideways, "sideways scroll").toBeLessThanOrEqual(0);
      if (screen.width >= 1024) expect(footer, "footer below the screen").toBeLessThanOrEqual(1);
    });
  }

  test("answers questions about a project", async ({ page }) => {
    await page.goto("/home");
    await page.getByRole("button", { name: "Explore Motor insurance AI" }).click();
    await page.getByRole("button", { name: "why not let the model decide?" }).click();
    await expect(page.getByText(/insurance decisions have to be consistent/)).toBeVisible();
    await page.getByRole("button", { name: "Close terminal" }).click();
    await expect(page.getByRole("button", { name: "Explore Island" })).toBeVisible();
  });

  test("sends a problem brief", async ({ page }) => {
    let sent: Record<string, string> = {};
    await page.route("/api/intake", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto("/home");
    await page.getByRole("button", { name: "tell me your problem" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "building something" }).click();
    await dialog.getByRole("textbox").fill("Our team tags support tickets by hand.");
    await page.keyboard.press("Enter");
    await dialog.getByRole("button", { name: "send me your booking link" }).click();
    await dialog.getByRole("textbox").fill("Test Visitor");
    await page.keyboard.press("Enter");
    await dialog.locator("input[type=email]").fill("visitor@example.com");
    await page.keyboard.press("Enter");
    await dialog.getByRole("button", { name: "send to Nitin" }).click();
    await expect(dialog.getByText("delivered to Nitin")).toBeVisible();
    expect(sent).toMatchObject({ path: "building", meet: "link", name: "Test Visitor", email: "visitor@example.com" });
  });
});

test("the résumé is ready before anyone clicks, and its links work", async ({ page }) => {
  const image = page.waitForResponse((r) => /\/resume-.*\.webp$/.test(r.url()));
  await page.goto("/home");
  expect((await image).ok()).toBe(true);
  await page.getByRole("button", { name: "read résumé" }).click();
  const picture = page.getByRole("img", { name: /Résumé page 1/ });
  await expect(picture).toBeVisible();
  await expect.poll(() => picture.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(1000);
  await expect(page.getByRole("link", { name: "github.com/thatquietkid", exact: true })).toHaveAttribute("href", "https://github.com/thatquietkid");
});

test("the top bar is in the same place on both pages", async ({ page }) => {
  const positions = async (path: string) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    return page
      .locator("header a, header button")
      .evaluateAll((els) => els.map((e) => `${e.textContent} ${Math.round(e.getBoundingClientRect().x)}`));
  };
  expect(await positions("/home")).toEqual(await positions("/"));
});

test("visitors who prefer reduced motion get a plain list", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".stack-list .stack-card")).toHaveCount(LAYERS);
  await page.getByRole("link", { name: "continue to the homepage" }).click();
  await expect(page).toHaveURL("/home");
});

test("old links, the résumé and the icons work", async ({ page, request }) => {
  await page.goto("/stack");
  await expect(page).toHaveURL("/");
  for (const file of ["/nitin-chauhan-resume.pdf", "/icon.svg", "/favicon.ico", "/apple-icon.png", "/icon-192.png"]) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test("the intake rejects incomplete briefs", async ({ request }) => {
  const res = await request.post("/api/intake", { data: { problem: "short" } });
  expect(res.status()).toBe(400);
});
