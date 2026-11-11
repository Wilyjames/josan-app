// Repris du parcours 002 (a/parcours-002-1111 @c1b97df843), VERT dans la revue ma-design — était : Stunden → Schicht « Ist fehlt » → « Zeiten erfassen » ouvre la feuille de Schicht du Plan EN HAUT, formulaire fermé, section « Nach der Schicht » sous le pli : il faut défiler et retaper « Zeiten erfassen » — à verdir par la correction dans src/modules/maDesign2/stunden/Stunden.jsx (l. 313 : `onZuSchicht({ ...offen.ziel, ...(offen.src === "plan" ? { abschnitt: "ist" } : {}) })`) et src/modules/maDesign2/plan/Plan.jsx (l. 11 : importer `useEffect` ; l. 537 : `const istZiel = !!(k.schichtZiel && k.schichtZiel.abschnitt === "ist" && k.schichtZiel.block === e.block && k.schichtZiel.tag === e.tag); const [istAuf, setIstAuf] = useState(istZiel); useEffect(() => { if (istZiel) { const el = document.querySelector("[data-anker=mitarbeiter-ist-zeit]"); if (el) el.scrollIntoView({ block: "center" }); } }, [istZiel]);`) ; App.jsx l. 19609 `zuSchichtImPlan` : `setSchichtZiel({block:z.block,tag:z.tag,abschnitt:z.abschnitt||null,t:Date.now()})` (remplacement ligne pour ligne)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Stunden → Ist-Zeit, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : tuile « IST-ZEIT FEHLT ·
//  Jetzt nachtragen › » → feuille du jour → « Zeiten erfassen » → la feuille
//  de Schicht du Plan s'ouvre en haut (horaires, Team, PSA…) ; le bouton
//  promettait la saisie, il faut la chercher.
//
//  Ici : le VRAI Stunden puis le VRAI Plan (palettes de la maquette, données
//  inventées) montés dans Chromium ; `onZuSchicht` ouvre le Plan sur la cible
//  comme App.jsx (`zuSchichtImPlan` → `schichtZiel`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { browserStarten } from "./_browser.js";

let b;
beforeAll(async () => { b = await browserStarten({ zeit: new Date("2026-11-10T12:00:00+01:00") }); }, 180000);
afterAll(async () => { if (b) await b.stoppen(); });

describe("Parcours 002 · « Zeiten erfassen » depuis Stunden mène à la saisie", () => {
  it("le geste arrive sur le formulaire d'Ist ouvert et visible", async () => {
    const p = b.page;
    await b.montage("stundenZeigen", null);
    const zeile = p.locator("[data-testid=ma-stunden-tag-zeile]").filter({ hasText: "06.11." });
    await zeile.waitFor({ timeout: 30000 });
    await expect(zeile.innerText()).resolves.toContain("Ist fehlt");
    await zeile.click();
    await p.getByRole("button", { name: "Zeiten erfassen" }).last().click();
    const sec = p.locator("[data-testid=mc-ln-ist]").last();
    await sec.waitFor({ timeout: 15000 });
    const spur = await p.evaluate(() => window.__p002);
    expect(spur.zuSchicht.length, "Stunden a bien demandé la Schicht au Plan").toBe(1);
    const form = sec.locator("[data-anker=mitarbeiter-ist-zeit]");
    expect(await form.count(), "le formulaire d'Ist est ouvert sans second tap").toBe(1);
    const imBild = await form.evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; });
    expect(imBild, "et il est à l'écran").toBe(true);
    expect(b.fehler).toEqual([]);
  }, 120000);
});
