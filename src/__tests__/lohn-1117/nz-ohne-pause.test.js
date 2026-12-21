// 17.11.2026 · décision du propriétaire (QCM) : « Pause non retirée du NZ ». Le Nachtzuschlag compte les heures
// entre 23:00 et 06:00, au plus 6 h, sans retirer la pause — comme les Nachweise d'octobre 2026.
// Clé lohn:nz_ohne_pause_1117, à partir du 01.10.2026 — AUS = le calcul d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, netMinutes, zuschlaegeFuer } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { NZ_OHNE_PAUSE_SCHALTER } from "../../lib/lnOptimierung.js";

const sd = normSd({});
const nz = (tag, von, bis) => { const date = new Date(tag + "T00:00:00"); const net = netMinutes(von, bis, date);
  const zu = zuschlaegeFuer(sd, { von, bis, net, date, name: "Bank Nora" }, date, 20);
  const l = zu.list.find((x) => x.name === "Nachtzuschlag"); return l ? { h: l.h, eur: l.eur } : { h: 0, eur: 0 }; };

afterEach(() => lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, null));

describe("NZ sans retrait de la pause, plafond 6 h", () => {
  it("AN : 20:00–05:00 (30 min de pause) → 6 h de NZ, 30,00 € à 20 €/h", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, true);
    expect(nz("2026-10-13", "20:00", "05:00")).toEqual({ h: 6, eur: 30 });
  });
  it("AN : 05:00–13:30 → 1 h (la pause du matin ne mange pas l'heure de nuit)", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, true);
    expect(nz("2026-10-13", "05:00", "13:30").h).toBe(1);
  });
  it("AN : 22:00–06:30 → 7 h dans la fenêtre, plafonnées à 6 h", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, true);
    expect(nz("2026-10-13", "22:00", "06:30").h).toBe(6);
  });
  it("AN : un poste de jour 08:00–16:30 n'a pas de NZ", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, true);
    expect(nz("2026-10-13", "08:00", "16:30").h).toBe(0);
  });
  it("AN mais avant le 01.10.2026 : septembre ne bouge pas", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, false); const avant = nz("2026-09-15", "20:00", "05:00");
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, true);
    expect(nz("2026-09-15", "20:00", "05:00")).toEqual(avant);
  });
  it("AUS (défaut) : 20:00–05:00 reste à 5,5 h, 05:00–13:30 à 0,5 h", () => {
    lohnEntscheidSetzen(NZ_OHNE_PAUSE_SCHALTER, false);
    expect(nz("2026-10-13", "20:00", "05:00").h).toBe(5.5);
    expect(nz("2026-10-13", "05:00", "13:30").h).toBe(0.5);
  });
});
