// ROUGE VOULU : le Cockpit de la Disposition montre une Schicht « Storniert » comme « heute im Einsatz », compte 1 Schicht / 7:30 h là où la Wochenbilanz de la même semaine dit 7 / 53:00, et affiche une clé interne brute à la place d'une Schicht — à verdir par la correction dans src/legacy/App.jsx (Cockpit, l.6232, l.6234 et l.6425)
//
// Parcours 021 (Einsatzleiter, bureau 1366×768, monde de banc local, mercredi
// 11.11.2026, KW 46) : Lage dit « Heute ist niemand eingeplant » (dispoHeute
// filtre par geplanteSchicht) ; Disposition → Cockpit dit « EINSÄTZE HEUTE 1 »
// et liste « 08:00 – 16:00 Dorian Hellmann · Karlsruhe Gbf », une Schicht
// annulée (Storniert). Cockpit « SCHICHTEN WOCHE 1 · NETTO-H WOCHE 7:30 »
// (computeWeek sans base : le Bestätigungs-Tor ne laisse que l'Ausfall bezahlt)
// contre Wochenbilanz « 7 SCHICHTEN · 53:00 NETTO-STUNDEN » (base « geplant »).
// « Ist-Zeiten bestätigen » montre « 09.11-15.11.26_1_1_0 » quand la Schicht
// de l'Ist n'existe plus dans le plan.
// RÉÉCRITURE DÉCLARÉE n°2 (M2.chef-preuves, 12.11.2026, ordre de M2 07:33Z, règle A …dvpj) : le banc n'appelle
//  plus `node p021-_bank021.mjs` par execFileSync. Il importe le module et joue le scénario DANS vitest, où la garde
//  setupFiles voit Chromium. TZ=UTC est posé pour le monde de banc pendant le scénario, comme le faisait l'ancien
//  processus enfant, puis rendu. Mêmes assertions (8).
import { describe, it, expect, beforeAll } from "vitest";
import { lauf } from "./p021-_bank021.mjs";

let r = null;
beforeAll(async () => {
  const tzAvant = process.env.TZ; process.env.TZ = "UTC";
  try { r = await lauf("cockpit"); }
  finally { if (tzAvant === undefined) delete process.env.TZ; else process.env.TZ = tzAvant; }
}, 600000);

describe("Parcours 021 · Cockpit ⇄ Lage ⇄ Wochenbilanz (même semaine, même jour)", () => {
  it("témoin : la Lage ne voit personne aujourd'hui, la Wochenbilanz compte 7 Schichten", () => {
    expect(r.lage).toMatch(/niemand eingeplant/);
    expect(r.bilanz.schichten).toBe("7");
    expect(r.pageerror).toEqual([]);
  });
  it("une Schicht stornierte n'est pas « heute im Einsatz » dans le Cockpit", () => {
    expect(r.kpis["EINSÄTZE HEUTE"]).toBe("0");
    expect(r.heuteListe).not.toMatch(/Dorian Hellmann/);
  });
  it("« Schichten Woche » et « Netto-h Woche » du Cockpit = Wochenbilanz", () => {
    expect(r.kpis["SCHICHTEN WOCHE"]).toBe(r.bilanz.schichten);
    expect(r.kpis["NETTO-H WOCHE"]).toBe(r.bilanz.netto);
  });
  it("aucune clé interne (woche_block_tag_person) affichée à l'écran", () => {
    expect(r.roheIds).toEqual([]);
  });
});
