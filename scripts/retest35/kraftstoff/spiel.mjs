// Schritte als Argumente: rolle geraet [aktion...]
//  t:Text (klick auf Text) · a:anker (klick [data-anker]) · c:css (klick) · f:css=wert (fill)
//  d (Text-Dump) · s:name (Screenshot) · w:ms · m (Schreib-Marke: Zähler zurücksetzen) · z (Schreibzähler ausgeben)
import { oeffnen, text, SHOTS } from "./lib.mjs";
const [rolle, geraet, ...akt] = process.argv.slice(2);
const s = await oeffnen(rolle, geraet, { mail: process.env.RT_MAIL || undefined });
console.log("offen", s.offen);
let marke = 0;
for (const a of akt) {
  const [k, ...r] = a.split(":"); const v = r.join(":");
  try {
    if (k === "t" || k === "T") {
      const loc = k === "t" ? s.page.getByText(v, { exact: false }).last() : s.page.getByRole("button", { name: v }).first();
      // Das Abzeichen « STAGING · TEST » überdeckt unten rechts Ziele : dann DOM-Klick.
      await loc.click({ timeout: 5000 }).catch(async (e) => { console.log("DOMKLICK", v, e.message.split("\n")[0].slice(0, 80)); await loc.evaluate((el) => el.click(), null, { timeout: 5000 }); });
    }
    else if (k === "bis") { // « Weiter › » bis der Text v sichtbar ist (höchstens 8 Klicks)
      for (let i = 0; i < 8 && !(await s.page.getByText(v).first().isVisible().catch(() => false)); i++) {
        await s.page.getByRole("button", { name: "Weiter ›" }).first().evaluate((el) => el.click()).catch(() => {});
        await s.page.waitForTimeout(2500);
      }
      console.log("BIS", v, await s.page.getByText(v).first().isVisible().catch(() => false));
    }
    else if (k === "a") await s.page.click(`[data-anker="${v}"]`, { timeout: 8000 });
    else if (k === "c") await s.page.click(v, { timeout: 8000 });
    else if (k === "f") { const i = v.includes("|") ? v.indexOf("|") : v.indexOf("="); await s.page.fill(v.slice(0, i), v.slice(i + 1), { timeout: 8000 }); }
    else if (k === "d") console.log("---DUMP---\n" + (await text(s.page, Number(v) || 2500)));
    else if (k === "s") await s.page.screenshot({ path: `${SHOTS}/${v}.png`, fullPage: false });
    else if (k === "w") await s.page.waitForTimeout(Number(v));
    else if (k === "m") marke = s.schreib.length;
    else if (k === "z") console.log("SCHREIB", JSON.stringify(s.schreib.slice(marke).map((x) => [x.m, x.pfad, x.status, x.body.slice(0, 90)])));
    else if (k === "h") console.log("HTML", (await s.page.evaluate((q) => [...document.querySelectorAll(q)].map((e) => e.outerHTML.slice(0, 200)).join("\n"), v)).slice(0, 3000));
    if (["t", "T", "a", "c"].includes(k)) await s.page.waitForTimeout(1200);
  } catch (e) { console.log("FEHLER", a, e.message.split("\n")[0].slice(0, 120)); }
}
console.log("pageerror", s.fehler.length, s.fehler.slice(0, 3));
await s.browser.close();
