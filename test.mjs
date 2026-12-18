import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + process.env.PORT;
const browser = await chromium.launch({
  channel: "chrome",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--use-file-for-fake-audio-capture=" + process.argv[2] + "%noloop",
  ],
});
const page = await browser.newPage({ viewport: { width: 1320, height: 830 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e));
page.setDefaultTimeout(6500);
const click = (t) => page.getByText(t, { exact: true }).first().click();
const shot = async (name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "/tmp/viva-" + name + ".png" });
};
try {
  await page.goto(base);
  await page.locator("h1").waitFor();
  await shot("desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("phone");
  for (const width of [320, 375, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const denied = await browser.newPage();
  await denied.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
  await denied.goto(base + "/#mic");
  await denied.getByText("Start recording").click();
  await denied.getByText(/Allow microphone access in/).waitFor();
  await denied.close();
  console.log("Responsive widths and denied microphone passed");
  await page.locator(".micpill").click();
  await click("Start recording");
  await page.getByText(/Stop · 6s/).waitFor({ timeout: 12000 });
  await page.getByText(/Stop ·/).click();
  await page.getByText("Recognized speech").waitFor({ timeout: 60000 });
  console.log(await page.locator(".inset").innerText());
  assert.match(await page.locator(".inset").innerText(), /primary key/i);
  await click("Browse practice topics →");
  await click("Databases");
  assert.equal(await page.getByText(/Get AI marks/).count(), 0);
  await click("Start interview");
  await page.locator("textarea").fill("I am unsure");
  await click("Submit answer");
  await click("Next question");
  await page.getByText(/This time/).waitFor();
  await shot("turn");
  await page.locator("textarea").fill("draft words");
  await click("Save & exit");
  await click("Resume");
  assert.equal(await page.locator("textarea").inputValue(), "draft words");
  for (let i = 1; i < 5; i++) {
    await page
      .locator("textarea")
      .fill("A unique row can never contain a null key in a table.");
    await click(i === 4 ? "Finish interview" : "Submit answer");
    if (i < 4) await click("Next question");
  }
  await page.getByText("Interview report").waitFor();
  await shot("report");
  const pdf = await page.pdf({ format: "A4" });
  const extract = await page.request.post(base + "/api/extract", {
    headers: { "x-viva": "1" },
    multipart: {
      file: { name: "report.pdf", mimeType: "application/pdf", buffer: pdf },
    },
  });
  assert.match((await extract.json()).text, /Interview report/i);
  console.log("PDF export and extraction passed");
  if (process.env.LIVE_GEMINI) {
    await click("Get coaching feedback");
    await page.getByText("What to revisit").waitFor({ timeout: 90000 });
    console.log("Coaching feedback received");
  }
  assert.equal(await page.locator(".review").count(), 5);
  console.log("Practice complete");
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(errors, await page.locator("body").innerText());
  await shot("fail");
  throw e;
} finally {
  await browser.close();
}
