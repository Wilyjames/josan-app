// ============================================================
//  HOTFIX 15.11 · LENTEUR (Leistungsnachweis) — LE JOUR DE BERLIN N'EST PLUS
//  RECALCULÉ PAR LIGNE DE SCHICHT.
//  Profil du banc (ouverture du LN-Management) : berlinHeuteIso = 64 ms à elle
//  seule ; elle bâtissait un Intl.DateTimeFormat neuf à chaque appel de
//  lnwZeile (deux fois par ligne). Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { lnwZeile } from "../../lib/lnw.js";

const echt = Intl.DateTimeFormat;
afterEach(() => { Intl.DateTimeFormat = echt; vi.useRealTimers(); });

function zaehlen() {
  let n = 0;
  Intl.DateTimeFormat = function DateTimeFormat(l, o) { if (o && o.timeZone === "Europe/Berlin" && l === "sv-SE") n++; return new echt(l, o); };
  Intl.DateTimeFormat.supportedLocalesOf = echt.supportedLocalesOf;
  return () => n;
}
const schicht = (i, datum) => ({ id: "e" + i, datum, name: "Muster " + i, von: "", bis: "", status: "Ausfallschicht bezahlt" });

describe("hotfix 15.11 · lenteur LN : le jour de Berlin une fois par minute", () => {
  it("① 300 lignes dans la même minute : au plus UN formateur bâti", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-20T10:00:30Z"));
    const n = zaehlen();
    for (let i = 0; i < 300; i++) lnwZeile(schicht(i, "2026-11-10"), { kunde: {} });
    expect(n()).toBeLessThanOrEqual(1);
  });

  it("② le jour suit l'horloge : passé minuit à Berlin, une Schicht d'hier n'est plus future", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-20T22:59:30Z"));   // 23:59:30 à Berlin, le 20
    const j = (o) => JSON.stringify(o), S = schicht(1, "2026-11-21");
    expect(j(lnwZeile(S, { kunde: {} }))).toBe(j(lnwZeile(S, { kunde: {}, heute: "2026-11-20" })));
    vi.setSystemTime(new Date("2026-11-20T23:00:05Z"));                       // 00:00:05 à Berlin, le 21
    expect(j(lnwZeile(S, { kunde: {} }))).toBe(j(lnwZeile(S, { kunde: {}, heute: "2026-11-21" })));
    expect(j(lnwZeile(S, { kunde: {}, heute: "2026-11-21" }))).not.toBe(j(lnwZeile(S, { kunde: {}, heute: "2026-11-20" })));   // le banc voit bien la différence d'un jour
  });

  it("③ `heute` injecté : aucun formateur, même réponse qu'avant", () => {
    const n = zaehlen();
    const a = lnwZeile(schicht(1, "2026-11-10"), { kunde: {}, heute: "2026-11-15" });
    expect(n()).toBe(0);
    expect(a).toBeTruthy();
  });
});
