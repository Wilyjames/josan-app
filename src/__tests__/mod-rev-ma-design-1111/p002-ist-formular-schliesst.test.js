// Repris du parcours 002 (a/parcours-002-1111 @c1b97df843), VERT dans la revue ma-design — était : dans la feuille de Schicht, « Zeiten erfassen » → champ « von » vidé → « speichern » : la porte refuse (« Zeiten im Format HH:MM ») mais le formulaire se FERME quand même — à verdir par la correction dans src/modules/maDesign2/plan/Plan.jsx (l. 709 : `Promise.resolve(saveIst(e, dd, von, bis)).then((ok) => { if (ok === false) setIstAuf(true); }).catch((err) => console.warn("[ma] Ist-Zeit", err)); setIstAuf(false);` — forme qui garde vert le banc maDesign2 qui lit ce geste) et saveIst (App.jsx l. 20583) qui rend `false` sur ses refus (remplacement ligne pour ligne)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Ist-Zeit, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : toast « Zeiten im Format
//  HH:MM », formulaire refermé ; il faut rouvrir « Zeiten erfassen » pour
//  corriger. Ici : le VRAI Plan (palette de la maquette, données inventées)
//  monté dans Chromium par un vite local (_browser.js / _montage.jsx), la
//  porte `saveIst` imitée telle qu'App.jsx la joue (refus sur heure illisible).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { browserStarten } from "./_browser.js";

let b;
beforeAll(async () => { b = await browserStarten({ zeit: new Date("2026-11-15T12:00:00+01:00") }); }, 180000);
afterAll(async () => { if (b) await b.stoppen(); });

describe("Parcours 002 · un refus de saisie d'Ist garde le formulaire ouvert", () => {
  it("heure vidée → toast de refus ET formulaire toujours ouvert, valeur saisie conservée", async () => {
    await b.montage("planZeigen", { schichtZiel: { block: 0, tag: 0, t: 1 } });
    const p = b.page;
    const sec = p.locator("[data-testid=mc-ln-ist]").last();
    await sec.waitFor({ timeout: 30000 });
    await sec.getByRole("button", { name: "Zeiten erfassen" }).click();
    const form = sec.locator("[data-anker=mitarbeiter-ist-zeit]");
    await form.waitFor({ timeout: 10000 });
    await form.locator("input").nth(0).fill("");
    await form.locator("input").nth(1).fill("16:30");
    await form.getByRole("button", { name: "speichern" }).click();
    await p.waitForTimeout(400);
    // Depuis le 23.12.2026 (Plan.jsx, saveIst) : l'écran refuse lui-même, en disant quoi faire ; rien ne part vers la porte.
    const spur = await p.evaluate(() => window.__p002);
    expect(spur.toasts).toEqual(["Bitte Beginn und Ende eintragen"]);
    expect(spur.saveIst, "une heure vide ne part pas").toEqual([]);
    expect(await form.count(), "le formulaire doit rester ouvert après un refus").toBe(1);
    expect(await form.locator("input").evaluateAll((l) => l.map((x) => x.value)), "la saisie est conservée").toEqual(["", "16:30"]);
    // la personne complète l'heure : la porte est appelée une fois, avec les deux heures, et le formulaire se ferme
    await form.locator("input").nth(0).fill("07:15");
    await form.getByRole("button", { name: "speichern" }).click();
    await form.waitFor({ state: "detached", timeout: 10000 });
    expect((await p.evaluate(() => window.__p002)).saveIst).toEqual([expect.objectContaining({ von: "07:15", bis: "16:30" })]);
    expect(b.fehler).toEqual([]);
  }, 120000);
});
