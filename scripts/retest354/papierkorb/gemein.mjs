// Gemeinsame Schritte der Stufen: KW 48 öffnen, Zeilen-Fingerabdrücke, Dialog, Toasts.
import crypto from "node:crypto";
import { geh } from "./tuer.mjs";
export async function kw48(page) {
  await geh(page, "Wochenplan"); await page.waitForTimeout(3000);
  for (let i = 0; i < 3; i++) { await page.locator("button", { hasText: /^›$/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(3000); }
  const kw = (await page.locator("button", { hasText: /^KW \d+/ }).first().innerText()).split("\n")[0];
  if (!/^KW 48/.test(kw)) throw new Error("nicht KW 48: " + kw);
}
// Zeilen des Rasters: Titel (nur VT2609 im Klartext) + Hash des Zeileninhalts (keine Namen im Log).
export const zeilen = (page) => page.evaluate(() => [...document.querySelectorAll("[data-anker='wochenplan.raster'] .wm-band")].map((b) => {
  const z = b.querySelector(".wm-zl"); return { titel: z ? z.title : "", text: b.innerText };
})).then((l) => l.map((x) => ({ titel: /^VT2609/.test(x.titel) ? x.titel : "(andere)", h: crypto.createHash("sha1").update(x.text).digest("hex").slice(0, 10) })));
export const dialog = (page) => page.evaluate(() => { const d = document.querySelector(".frage-bg, [role=dialog]"); return d ? d.innerText.replace(/\n+/g, " | ").slice(0, 700) : ""; });
export const toasts = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts > *")].map((e) => ({ cls: e.className, t: e.innerText.replace(/\n+/g, " ").slice(0, 200) })));
export const dlgKnopf = (page, re) => page.locator(".frage-bg button").filter({ hasText: re }).first();
// Die Kopie: die LETZTE Zeile « VT2609-B07 Kaiserslautern » (das Original steht weiter oben) → Kasten 17 (Staging legt die Kopie ans Ende, siehe #19).
export async function kopieOeffnen(page) {
  const z = page.locator("[data-anker='wochenplan.raster'] .wm-zl[title='VT2609-B07 Kaiserslautern']");
  if ((await z.count()) !== 2) throw new Error("B07-Zeilen ≠ 2: " + (await z.count()));
  await z.last().click(); await page.waitForTimeout(2500);
  const bi = await page.locator("[data-anker='kasten.duplizieren']").getAttribute("data-id");
  if (bi !== "17") throw new Error("Kopie ist nicht Kasten 17: " + bi);
  return bi;
}
export async function postfach(page) {
  await page.locator(".k2-hbtns button[title^='Baustellen-Postfach']").click(); await page.waitForTimeout(3000);
}
