// JEDER KNOPF DES RADARS, GEDRÜCKT (Z4, 26.12.2026) — je Profil, je Zeile, je Knopf : frische Lage, ein Druck ; was ändert sich (Adresse, Fenster, Text) ? Nichts geändert = « TOT ».   KARTE=… DIST=… BANK_TMP=… [BREITE=390] node scripts/radar-1226/knoepfe.mjs [profil,profil]
import { radarWelt, radarOeffnen } from "./welt.mjs";
const [wer = "qm,chefin"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, w = await radarWelt(), pause = (ms) => new Promise((r) => setTimeout(r, ms)); let tot = 0, ok = 0;
const bild = (s) => s.page.evaluate(() => ({ ort: location.pathname + location.search + location.hash, kopf: ([...document.querySelectorAll("[role=dialog],dialog[open]")].at(-1) || document.querySelector("main h1,main h2,h1") || { innerText: "" }).innerText.replace(/\s+/g, " ").slice(0, 110), n: document.querySelectorAll("[role=dialog],dialog[open]").length, text: document.body.innerText.length }));
for (const d of wer.split(",")) {
  const s = await w.auf({ drole: d, breite: B }), knoepfe = async () => { await radarOeffnen(s); return s.page.evaluate(() => [...document.querySelectorAll("details[data-dimension=radar] li.lgn-ursache")].flatMap((li) => [...li.querySelectorAll("button,a[href]")].map((b, i) => [li.dataset.eintrag, i, li.querySelector("strong").innerText, b.innerText.replace(/\s+/g, " ").trim(), b.disabled === true]))); };
  const liste = await knoepfe(); console.log(`== ${d} ${B} : ${liste.length} Knöpfe`); for (const z of await s.page.evaluate(() => [...document.querySelectorAll("details[data-dimension=radar] summary, details[data-dimension=radar] li.lgn-ursache, details[data-dimension=radar] p")].filter((x) => !x.closest("li.lgn-ursache") || x.matches("li")).map((x) => x.innerText.replace(/\s+/g, " ").trim()))) console.log("    ", z.slice(0, 260)); const breit = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (breit > 1) { tot += 1; console.log("BREIT", breit); }
  if (process.env.BILD) await s.page.locator("details[data-dimension=radar]").first().screenshot({ path: `${process.env.BILD}/radar-${d}-${B}.png` }).catch(() => {});
  // « Mehr dazu » zuerst, auf demselben Schirm ; was wegführt, danach, mit dem Zurück des Browsers (steht die Lage dann nicht wieder da, wird sie neu geladen)
  for (const [id, i, was, name, aus] of [...liste.filter((x) => /dazu$/.test(x[3])), ...liste.filter((x) => !/dazu$/.test(x[3]))]) {
    if (aus) { console.log("aus  ", was, "→", name); continue; }
    const el = s.page.locator(`details[data-dimension=radar] li.lgn-ursache[data-eintrag="${id}"]`).first().locator("button,a[href]").nth(i); if (!(await el.isVisible().catch(() => false))) await radarOeffnen(s); if (!(await el.count())) { console.log("weg  ", was, "→", name); continue; }
    const vor = await bild(s); await el.click({ timeout: 5000 }).catch((e) => console.log("KLICK", e.message.split("\n")[0])); await w.warte(async () => { const n = await bild(s).catch(() => null); return !!n && (n.ort !== vor.ort || n.n !== vor.n || Math.abs(n.text - vor.text) > 3); }, 3000); await pause(700);
    const nach = await bild(s), anders = vor.ort !== nach.ort || vor.n !== nach.n || Math.abs(vor.text - nach.text) > 3;
    if (anders) ok += 1; else tot += 1; console.log(anders ? "ok   " : "TOT  ", was, "→", name, "→", nach.ort, "|", nach.n ? "Fenster:" : "", nach.kopf);
    if (/dazu$/.test(name)) await el.click().catch(() => {}); else if (nach.n && nach.ort === vor.ort) await s.page.keyboard.press("Escape"); else if (nach.ort !== vor.ort) { await s.page.goBack().catch(() => {}); await pause(800); await s.page.evaluate(() => document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; })).catch(() => {}); await pause(300); await s.page.evaluate(() => document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; })).catch(() => {}); }
  }
  await s.ab();
}
console.log(`Knöpfe : ${ok} ok, ${tot} tot`); await w.zu(); process.exit(tot ? 1 : 0);
