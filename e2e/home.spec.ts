import { expect, test } from "@playwright/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("introduces the person with sourced claims", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Sina Hatami"
    );
    await expect(page.getByRole("img", { name: "Sina Hatami" })).toBeVisible();

    const sources = page.getByRole("list", { name: "Sources" });
    await expect(sources.getByRole("listitem")).toHaveCount(3);
    await page.getByRole("link", { name: "Note 3" }).click();
    await expect(page).toHaveURL(/#note-3$/);
  });

  test("sets the photo beside the intro on wide screens", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "On phones the photo sits above the intro");
    const intro = await page
      .getByText("Four years of production software")
      .boundingBox();
    const action = await page
      .locator("#introduction")
      .getByRole("link", { name: "Get in touch" })
      .boundingBox();
    const photo = await page
      .getByRole("img", { name: "Sina Hatami" })
      .boundingBox();
    if (!intro || !action || !photo) throw new Error("Intro is not laid out");

    // Intro and actions share a column to the right of the photo, and the
    // photo sits level with them rather than above or below.
    expect(Math.abs(intro.x - action.x)).toBeLessThan(2);
    expect(intro.x).toBeGreaterThan(photo.x + photo.width);
    expect(photo.y).toBeLessThan(intro.y + intro.height);
    expect(photo.y + photo.height).toBeGreaterThan(intro.y);
  });

  test("draws the night scene and lights the name with the beam", async ({
    page,
  }) => {
    const scene = page.locator("svg[data-scene]");
    await expect(scene.locator("path").first()).toBeAttached();
    expect(await scene.locator("path").count()).toBeGreaterThan(10);
    await expect
      .poll(() =>
        page
          .locator(".name-lit")
          .evaluate((el) =>
            Number(getComputedStyle(el).getPropertyValue("--lit"))
          )
      )
      .toBeGreaterThan(0.1);
  });

  test("opens a project's full story in a sheet", async ({ page }) => {
    const projects = page.locator("#projects");
    await projects.scrollIntoViewIfNeeded();
    await projects.getByRole("button", { name: "HoldsUp" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByRole("heading", { name: "HoldsUp" })).toBeVisible();
    await expect(
      sheet.getByRole("link", { name: /Open the source code/ })
    ).toHaveAttribute("href", "https://github.com/sinahatami/holdsup");
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
  });

  test("renders every main section", async ({ page }) => {
    for (const [id, title] of [
      ["experience", "Work"],
      ["education-unige", "University of Genoa"],
      ["projects", "Projects"],
      ["skills", "Skills"],
      ["recommendations", "References"],
      ["contact", "Get in touch"],
    ] as const) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toBeVisible();
      await expect(section).toContainText(title);
    }
    await expect(page.locator("#contact form")).toBeVisible();
  });

  test("filters projects by area", async ({ page }) => {
    const projects = page.locator("#projects");
    const systems = projects.getByRole("button", { name: "Systems & XR" });
    await systems.click();
    await expect(systems).toHaveAttribute("aria-pressed", "true");
    await expect(
      projects.getByRole("heading", { name: "High Performance Computing" })
    ).toBeVisible();
    await expect(
      projects.getByRole("heading", { name: "HoldsUp" })
    ).toHaveCount(0);
  });

  test("shows the evidence for a chosen skill", async ({ page }) => {
    const skills = page.locator("#skills");
    const react = skills.getByRole("button", { name: /^React, \d+ uses$/ });
    await react.click();
    await expect(react).toHaveAttribute("aria-pressed", "true");
    await expect(skills.getByRole("heading", { level: 3 })).toHaveText("React");
    await expect(
      skills.getByRole("link", { name: "Widecons" })
    ).toHaveAttribute("href", "#experience-widecons");
  });

  test("validates the contact form without sending it", async ({ page }) => {
    const form = page.locator("#contact form");
    await form.scrollIntoViewIfNeeded();
    await form.getByRole("textbox", { name: "Your email" }).fill("nope");
    await form.getByRole("textbox", { name: "Message" }).fill("Hi");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(
      form.getByText("Enter an email address like name@company.com.")
    ).toBeVisible();
    await expect(form.getByText("Write at least 10 characters.")).toBeVisible();
  });

  test("opens and closes the command menu with the keyboard", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Keyboard shortcut is a desktop feature");
    await page.keyboard.press("ControlOrMeta+k");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Print resume");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });
});

test("has no console errors on load", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("blog index lists posts", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main article, main li").first()).toBeVisible();
});

test("an article links back to the index and to more writing", async ({
  page,
}) => {
  await page.goto("/blog");
  await page
    .getByRole("link", { name: "Understanding React Server Components" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Understanding React Server Components"
  );
  await expect(
    page.getByRole("link", { name: "All articles" })
  ).toHaveAttribute("href", "/blog");
  const more = page.getByRole("region", { name: "More writing" });
  await expect(more.getByRole("heading", { level: 3 })).toHaveCount(1);
});

test("a missing page names the address and offers ways on", async ({
  page,
}) => {
  const response = await page.goto("/projects/old-link");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page doesn't exist"
  );
  await expect(page.locator("main code")).toHaveText("/projects/old-link");

  const destinations = page.getByRole("region", {
    name: "Where to go instead",
  });
  await expect(
    destinations.getByRole("link", { name: /^Work/ })
  ).toHaveAttribute("href", "/#experience");

  await page.getByRole("button", { name: "Search the site" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a missing post gets the 404 page inside one site frame", async ({
  page,
}) => {
  const response = await page.goto("/blog/no-such-post");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page doesn't exist"
  );
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
});

test("keeps the content editor closed in production", async ({
  page,
  request,
}) => {
  const editor = await page.goto("/keystatic");
  expect(editor?.status()).toBe(404);
  const api = await request.get("/api/keystatic/tree");
  expect(api.status()).toBe(404);
});

test("serves the social image as a PNG", async ({ request }) => {
  const response = await request.get("/og");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
  expect((await response.body()).byteLength).toBeGreaterThan(10_000);
});

test("serves every icon the manifest and the page point to", async ({
  page,
  request,
}) => {
  const manifest = (await (
    await request.get("/manifest.webmanifest")
  ).json()) as { icons: { src: string; purpose: string }[] };
  expect(manifest.icons.map((icon) => icon.purpose)).toEqual(
    expect.arrayContaining(["any", "maskable"])
  );

  await page.goto("/");
  const linked = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute("href") ?? "")
    );

  for (const src of [...manifest.icons.map((icon) => icon.src), ...linked]) {
    const response = await request.get(src);
    expect(response.status(), src).toBe(200);
    expect((await response.body()).byteLength, src).toBeGreaterThan(500);
  }
});

test("the retired service worker clears caches and removes itself", async ({
  page,
}) => {
  await page.goto("/");
  // What a returning visitor of the old site still has: a cached page and a
  // worker registered at /sw.js.
  await page.evaluate(async () => {
    const cache = await caches.open("portfolio-v1");
    await cache.put("/", new Response("old site"));
    await navigator.serviceWorker.register("/sw.js");
  });

  await expect
    .poll(() =>
      page.evaluate(async () => ({
        registrations: (await navigator.serviceWorker.getRegistrations())
          .length,
        caches: await caches.keys(),
      }))
    )
    .toEqual({ registrations: 0, caches: [] });
});
