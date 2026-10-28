// RETEST 3.5.4 scroll · Trockenlauf : Client prüfen, master anmelden, eine Seite öffnen und nur
// Reiter/Knöpfe MIT data-anker oder role=tab listen (keine Personennamen aus den Stammdaten ausgeben).
import { oeffnen, STAGING } from "./tuer.mjs";
const html = await (await fetch(STAGING + "/")).text();
console.log("Client:", (html.match(/index-[A-Za-z0-9_-]+\.js/) || ["?"])[0]);
const [geraet = "desktop", menue = "stamm"] = process.argv.slice(2);
const { browser, page } = await oeffnen("master", geraet);
await page.evaluate((id) => document.querySelector(`[data-anker="menue-eintrag-${id}"]`)?.click(), menue);
await page.waitForTimeout(4000);
const m = await page.evaluate(() => [...document.querySelectorAll("main [data-anker], .main [data-anker], [role=tab]")]
  .filter((b) => /^(BUTTON|A)$/.test(b.tagName) || b.getAttribute("role") === "tab")
  .filter((b) => !b.closest(".side"))
  .map((b) => `${b.dataset.anker || "-"} | ${(b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40)}`));
console.log([...new Set(m)].join("\n"));
await browser.close();
