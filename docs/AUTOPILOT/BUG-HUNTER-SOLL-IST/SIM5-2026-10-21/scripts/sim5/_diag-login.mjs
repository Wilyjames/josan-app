import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const REPO = "C:\\Users\\wilfr\\AppData\\Local\\Temp\\josan-sim5";
const COFFRE = join(process.env.USERPROFILE, "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const ausUmgebung = String(process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "").trim();
  if (ausUmgebung) return ausUmgebung;
  const lire = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  return lire;
}

const basis = "https://josan-app-staging.josan-cockpit.workers.dev";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const reponses = [];
page.on("response", async (r) => {
  const u = r.url();
  if (u.includes("/auth/v1/token")) {
    let corps = null;
    try { corps = await r.json(); } catch { corps = null; }
    reponses.push({ url: u, status: r.status(), method: r.request().method(), erreur: corps && (corps.error || corps.error_description || corps.msg) || null });
  } else if (u.includes("/auth/v1/") || u.includes("/rest/v1/")) {
    reponses.push({ url: u, status: r.status(), method: r.request().method() });
  }
});
page.on("requestfailed", (r) => { console.log("REQUEST FAILED:", r.method(), r.url(), r.failure()?.errorText); });

await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(2000);
await page.screenshot({ path: join(process.env.USERPROFILE, "diag-1-avant.png") });

const forme = await page.evaluate(() => ({
  mails: document.querySelectorAll("form input[type=email]").length,
  pws: document.querySelectorAll("form input[type=password]").length,
  knopf: document.querySelectorAll("form button[type=submit]").length,
  html: document.querySelector("form") ? document.querySelector("form").outerHTML.slice(0, 500) : "AUCUN FORMULAIRE",
}));
console.log("FORME:", JSON.stringify(forme));

const pw = geheimnis();
await page.click("form input[type=email]", { clickCount: 3 });
await page.type("form input[type=email]", "p-rolle-chefin@josan-test.invalid", { delay: 5 });
await page.click("form input[type=password]", { clickCount: 3 });
await page.type("form input[type=password]", pw, { delay: 5 });

const zeichen = await page.evaluate(() => ({
  mail: (document.querySelector("form input[type=email]") || {}).value?.length || 0,
  pw: (document.querySelector("form input[type=password]") || {}).value?.length || 0,
}));
console.log("ZEICHEN (caracteres saisis, jamais la valeur):", JSON.stringify(zeichen));

await page.evaluate(() => {
  const t = document.querySelector('form button[data-welt="disposition"]');
  if (t && t.getAttribute("aria-pressed") !== "true") t.click();
});
await page.waitForTimeout(300);
await page.evaluate(() => { document.querySelector("form button[type=submit]").click(); });
await page.waitForTimeout(8000);
await page.screenshot({ path: join(process.env.USERPROFILE, "diag-2-apres.png") });

const etat = await page.evaluate(() => {
  const t = (document.body && document.body.innerText) || "";
  const err = [...document.querySelectorAll(".jg-err, [role=alert]")].map((e) => (e.innerText || "").trim());
  return { formular: !!document.querySelector("form input[type=password]"), erreurs: err, texte: t.slice(0, 300) };
});
console.log("ETAT APRES SOUMISSION:", JSON.stringify(etat, null, 2));
console.log("REPONSES RESEAU auth/rest (statut seulement) :", JSON.stringify(reponses, null, 2));

await browser.close();
