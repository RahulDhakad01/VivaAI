import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + process.env.PORT;
const b = await chromium.launch({ channel: "chrome" });
let p;
const errors = [];
const click = async (t) => p.getByText(t, { exact: true }).first().click();
const link = async (name) =>
  p.getByRole("link", { name, exact: true }).first().click();
const snap = async (name) =>
  p.screenshot({ path: "/tmp/viva-" + name + ".png", fullPage: true });
async function account(role) {
  p = await b.newPage({ viewport: { width: 1250, height: 820 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e));
  await p.goto(base + (role === "teacher" ? "#teachers" : "#register"));
  await p
    .getByLabel("Full name")
    .fill(role === "teacher" ? "Asha Rao" : "Ravi Singh");
  await p.getByLabel("Email address").fill(role + "@viva.test");
  await p.getByLabel("Password").fill("viva-test-123");
  await click("Create " + role + " account");
  await p.waitForURL("**/#dashboard");
  return p;
}
try {
  const teacher = await account("teacher");
  await p.getByLabel("Class name").fill("Database systems");
  await click("Create class");
  const code = await p.locator(".classbox .row button").innerText();
  await click("New assignment");
  await p.getByLabel("Subject", { exact: true }).fill("Database systems");
  await p
    .getByLabel("Instructions", { exact: true })
    .fill("Use practical examples.");
  await p.locator("input[type=file]").setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(
      "Primary keys uniquely identify rows in a table and cannot contain null values.",
    ),
  });
  await p.getByText(/Text extracted/).waitFor();
  await p.getByRole("combobox", { name: "Total questions" }).selectOption("1");
  await p.getByLabel("Answer format").selectOption("Short answer");
  if (!process.env.LIVE_GEMINI)
    await p.getByLabel("Marking & release").selectOption("manual");
  await snap("designer");
  if (process.env.LIVE_GEMINI) {
    await click("Generate questions");
  } else {
    await p.locator("summary").click();
    await click("Insert questions");
  }
  await p.getByText(/questions added below/).waitFor({ timeout: 90000 });
  await p.getByLabel("Assignment title").fill("Key concepts");
  await click("Add question");
  await p
    .getByLabel("Prompt", { exact: true })
    .last()
    .fill("What is a database index used for?");
  await p.locator(".distribute input").fill("12");
  await click("Distribute");
  assert.equal(await p.getByLabel("Q1 marks").inputValue(), "6");
  await p.getByLabel("Q2 marks").fill("4");
  await snap("weighted");
  await click("Publish assignment");
  await click("Close submissions");
  await click("Reopen");
  await p.getByText("Close submissions").waitFor();
  const student = await account("student");
  await link("Classes");
  await p.getByLabel("Class code").fill(code);
  await click("Join class");
  await click("Begin");
  await click("Start interview");
  await p
    .locator("textarea")
    .fill("Each row must have a unique key. Null values are not allowed.");
  await click("Submit answer");
  if (process.env.LIVE_GEMINI) {
    await p.getByText("Next question").waitFor({ timeout: 50000 });
    await snap("instant");
    await click("Next question");
  }
  await p.getByText(/Question 2 of 2/).waitFor();
  await p
    .locator("textarea")
    .fill(
      "Index query ko fast banata hai. Database ko har row scan nahi karni padti.",
    );
  await click("Finish interview");
  await p.getByText("Interview report").waitFor({ timeout: 50000 });
  await snap("scored");
  p = teacher;
  await p.reload();
  await snap("teacher");
  await click("Review →");
  await p.getByLabel("Q1 marks out of 6").fill("5.5");
  await p.getByLabel("Q2 marks out of 4").fill("4");
  await p.getByLabel("Feedback for Ravi Singh").fill("Solid explanation.");
  await click("Publish grade");
  await p.getByText("Update grade").waitFor();
  p = student;
  await p.reload();
  await p.getByText("Solid explanation.").waitFor();
  await p.getByText("9.5 / 10", { exact: true }).waitFor();
  await snap("final-grade");
  assert.deepEqual(errors, []);
  console.log(
    "Teacher publishing, class enrollment, review and student report passed",
  );
} catch (e) {
  console.log(errors, await p.locator("body").innerText());
  await snap("teacher-fail");
  throw e;
} finally {
  await b.close();
}
