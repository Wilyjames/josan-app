// ROUGE VOULU : le Teamleiter (lecture seule du Material depuis l'ordre du 24.10, roles.js:930 MATERIAL_SCHREIBT) voit « ✕ Ganze Position stornieren », « ⇄ Transferieren », « ↩ Zurücknehmen / Details » et « Sammel-Rückgabe » dans la QR-Verfolgung, remplit tout, puis reçoit « Keine Berechtigung » — à verdir par la correction dans
// src/modules/material/components/MaterialVerfolgung.jsx (l. 905, 1069, 1079, 1084 : gardés par `darfIchSchreiben`, l. 97).
// ============================================================
//  PARCOURS 034 (11.11.2026) · P034-01 — LE GESTE OFFERT, PUIS REFUSÉ.
//  Mesuré au navigateur (compte Disposition à double profil, profil
//  « Teamleiter », 1366 × 768 et 390 × 844) : Material › Material-QR ›
//  « RÜCKGABEN OFFEN ». La même page MASQUE déjà « ↗ Ausgabe » / « ↩ Rückgabe »
//  par Baustelle au Teamleiter (darfIchSchreiben) ; mais chaque position
//  offre encore Stornieren / Transferieren / Zurücknehmen, et la liste offre la
//  Sammel-Rückgabe. Stornieren fait taper un motif ET le mot « STORNIEREN »,
//  Transferieren fait remplir Ziel, Empfänger, Grund — puis le toast
//  « Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Material“ nicht
//  schreiben ». Rien n'est écrit (la porte tient) : la faute est l'écran.
//  Témoin : l'Einsatzleitung (MATERIAL_SCHREIBT) garde ces gestes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, CHROME } from "./harnisch.mjs";

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

const sichtbar = (page) => page.evaluate(() => {
  const sec = document.querySelector("[data-anker='material-rueckgaben-offen']");
  const txt = [...sec.querySelectorAll("button, [data-anker]")].filter((e) => e.offsetParent).map((e) => e.innerText || "");
  return {
    storno: sec.querySelectorAll("[data-anker='material.material.ausgabe-stornieren']").length,
    transfer: sec.querySelectorAll("[data-anker='material-transferieren']").length,
    zuruecknehmen: txt.filter((t) => /Zurücknehmen \/ Details/.test(t)).length,
    sammel: txt.filter((t) => /Sammel-Rückgabe/.test(t)).length,
  };
});

describe("PARCOURS 034 · Disposition · Material-QR · Rückgaben offen (1366 × 768)", () => {
  it.skipIf(!CHROME)("P034-01 · Teamleiter : aucun geste d'écriture n'est offert", async () => {
    const page = await h.seite("Teamleiter");
    const s = await sichtbar(page);
    expect(s).toEqual({ storno: 0, transfer: 0, zuruecknehmen: 0, sammel: 0 });
    await page.context().close();
  }, 300000);

  it.skipIf(!CHROME)("témoin : l'Einsatzleitung garde Stornieren, Transferieren, Zurücknehmen", async () => {
    const page = await h.seite("Einsatzleitung");
    const s = await sichtbar(page);
    expect(s.storno).toBeGreaterThan(0);
    expect(s.transfer).toBeGreaterThan(0);
    expect(s.zuruecknehmen).toBeGreaterThan(0);
    expect(h.fremd).toEqual([]);
    await page.context().close();
  }, 300000);
});
