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
/* global process */
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

let r = null;
beforeAll(() => {
  const aus = execFileSync(process.execPath, [path.join("src", "__tests__", "parcours-021-1111", "_bank021.mjs"), "cockpit"],
    { env: { ...process.env, TZ: "UTC" }, encoding: "utf8", timeout: 600000, maxBuffer: 1 << 26 });
  const zeile = aus.split("\n").find((z) => z.startsWith("ERGEBNIS "));
  r = JSON.parse(zeile.slice("ERGEBNIS ".length));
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
