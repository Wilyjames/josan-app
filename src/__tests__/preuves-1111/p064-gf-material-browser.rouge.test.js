// ROUGE VOULU : quatre fautes du parcours Geschäftsführung · Material (1366 × 768), jouées dans le vrai build — à
// verdir par les corrections dans src/modules/material/components/MaterialMiete.jsx (P064-01),
// src/modules/material/components/MaterialVerfolgung.jsx (P064-04, P064-06) et
// src/modules/material/components/MaterialBaustellen.jsx (P064-05) — détail : docs/PARCOURS-1111/064.md.
// ============================================================
//  PARCOURS 064 (11.11.2026) — Geschäftsführung · Material et Mietmaterial.
//  Chaque `it` est un geste réel, dans Chromium, sur le build de production
//  (harnisch.mjs : monde PGlite de la boot-bank, compte p-rolle-chefin, réseau
//  coupé hors 127.0.0.1). On lit l'écran et le magasin, pas la source.
//    P064-01  Mietmaterial › « ✎ Bearbeiten » sur une carte : le formulaire s'ouvre HORS de l'écran (en haut), rien ne bouge.
//    P064-04  QR-Zentrale : « 🤖 1 Vorschläge » (singulier attendu : « 1 Vorschlag »).
//    P064-05  QR-Zentrale › Material je Baustelle : « seit 40 Tage » (datif : « seit 40 Tagen »).
//    P064-06  Prüfung › « Entscheidung ändern » : la boîte dit « Dorian Hellmann · 2 · Baustelle Nord » — ni article, ni unité.
//  Sans Chromium, le harnais rend null et les bancs se taisent (it.skipIf).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./p064-harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);
afterEach(async () => { if (h) for (const p of h.ctx.pages()) await p.close().catch(() => {}); }, 60000);

const T = 300000;
const tag = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
function welt() {
  const w = materialWelt();
  w.rueckgaben = [{ id: "rg-1", artikelId: "art-gitter", baustelle: "Baustelle Nord", menge: 2, maId: "dorian-hellmann", maName: "Dorian Hellmann",
    fotoId: "foto-x", fotoName: "r.jpg", notiz: null, zustand: "einsatzbereit", status: "pruefung", createdAt: new Date().toISOString() }];
  w.miete = [
    { id: "mi-1", bezeichnung: "Rüttelplatte", menge: 1, vermieter: { name: "Verleih Nord" }, baustelle: "Baustelle Nord", beginn: tag(-10),
      rueckgabeGeplant: tag(0), preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz", statusAuto: true, archiv: null, verlauf: [] },
    { id: "mi-2", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Baumaschinen Süd" }, baustelle: "Baustelle Süd", beginn: tag(-40),
      rueckgabeGeplant: tag(-5), preisArt: "woche", preis: 600, nebenkosten: [], status: "im_einsatz", statusAuto: true, archiv: null, verlauf: [] },
  ];
  return w;
}
const klick = (page, re, sel = "button,a") => page.evaluate(([src, s]) => {
  const r = new RegExp(src); const el = [...document.querySelectorAll(s)].filter((b) => b.offsetParent !== null).find((b) => r.test(b.innerText.trim()));
  if (!el) throw new Error("introuvable : " + src); el.click();
}, [re.source, sel]);
async function zuMaterial(page, glied) {
  await klick(page, /^Material\s*\d*$/); await warten(1500);
  await klick(page, new RegExp("^" + glied + "$"), ".zentrale-glied"); await warten(1500);
}

describe("PARCOURS 064 · Geschäftsführung · Material (1366 × 768)", () => {
  it.skipIf(!CHROME)("P064-01 · « Bearbeiten » sur une location montre le formulaire à l'écran", async () => {
    await h.saeen(welt());
    const page = await h.seite();
    await zuMaterial(page, "Material");
    await klick(page, /^Mietmaterial/); await warten(1200);
    await page.locator("[data-anker=material-miete-offen] [data-anker=material-miete-karte]", { hasText: "Minibagger" })
      .locator("button", { hasText: "Bearbeiten" }).click();
    await warten(1200);
    const r = await page.locator("[data-anker=material-miete-formular]").evaluate((e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; });
    // Le haut du formulaire (titre « MIETVORGANG BEARBEITEN ») doit être dans la fenêtre après le clic.
    expect({ sichtbar: r.top >= 0 && r.top < r.h }).toEqual({ sichtbar: true });
  }, T);

  it.skipIf(!CHROME)("P064-04 · « 1 Vorschlag » au singulier dans l'en-tête de la QR-Zentrale", async () => {
    await h.saeen(welt());
    const page = await h.seite();
    await zuMaterial(page, "Material-QR");
    const texte = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((t) => /\d+\s+Vorschl/.test(t)));
    expect(texte.length).toBeGreaterThan(0);
    for (const t of texte) {
      const [, n, wort] = /(\d+)\s+(Vorschl\S*)/.exec(t);
      expect(wort, t).toBe(Number(n) === 1 ? "Vorschlag" : "Vorschläge");
    }
  }, T);

  it.skipIf(!CHROME)("P064-05 · « seit 40 Tagen » (datif) sur les cartes de Baustelle", async () => {
    await h.saeen(welt());
    const page = await h.seite();
    await zuMaterial(page, "Material-QR");
    const chips = await page.evaluate(() => [...document.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()).filter((t) => /^seit \d+/.test(t)));
    expect(chips.length).toBeGreaterThan(0);
    expect(chips.filter((t) => !/^seit 1 Tag$|^seit \d+ Tagen$/.test(t))).toEqual([]);
  }, T);

  it.skipIf(!CHROME)("P064-06 · « Entscheidung ändern » nomme l'article et l'unité qu'elle engage", async () => {
    await h.saeen(welt());
    const page = await h.seite();
    await zuMaterial(page, "Material-QR");
    await klick(page, /^Prüfen & Entscheiden/); await warten(1200);
    await klick(page, /^✓ Freigeben/); await warten(2000);
    await klick(page, /Entscheidung ändern/); await warten(800);
    const box = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog]")].pop(); return d ? d.innerText : ""; });
    expect(box).toMatch(/Freigabe zurücknehmen/);
    expect(box).toMatch(/Absperrgitter/);
    expect(box).toMatch(/2 Stk/);
  }, T);
});
