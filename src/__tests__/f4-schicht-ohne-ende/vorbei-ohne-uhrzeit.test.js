// ============================================================
//  M9 (01.12.2026) · F4 — décision de la propriétaire (30.11) : UNE SCHICHT SANS HEURE DE FIN N'EST PAS
//  « JAMAIS FINIE ». Serveur (trg_15y_conf2_vorbei → conf2_schicht_ende_plan) : sans heure lisible, la Schicht est
//  finie au plus tard le lendemain à minuit (jour + 2, 00:00) — le Mitarbeiter n'y répond plus lui-même (42501).
//  Sous read_from["bestaetigung:schicht_ohne_ende_1201"] = "an", le client applique le même juge ; AUS = comme hier.
//  Repris du patch travail/M3/NUIT-1130/decisions/f4-schicht-ohne-ende.patch (cas du patch inchangés). Cas inventés.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { selbstAntwortErlaubt, selbstAntwortErlaubtAusSnap, rueckwirkendeFaellige, F4_SCHALTER, f4SchichtOhneEndeAn } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const MONTAG = new Date(2026, 10, 23).toISOString();   // lundi 23.11.2026
const e = (tag, von = "", bis = "") => ({ tag, von, bis });
const um = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0);
const an = () => schalterLeserSetzen(() => ({ [F4_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("F4 — sans heure de fin, le juge du serveur (jour + 2, 00:00)", () => {
  it("la clé : absente ou autre que « an » = AUS", () => {
    expect(F4_SCHALTER).toBe("bestaetigung:schicht_ohne_ende_1201");
    expect(f4SchichtOhneEndeAn()).toBe(false);
    schalterLeserSetzen(() => ({ [F4_SCHALTER]: "ein" }));
    expect(f4SchichtOhneEndeAn()).toBe(false);
    an();
    expect(f4SchichtOhneEndeAn()).toBe(true);
  });

  it("AUS : comme hier — sans heure, toujours répondable", () => {
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 12, 20))).toBe(true);
    expect(selbstAntwortErlaubtAusSnap({ d: "2026-11-25", u: "" }, um(2026, 11, 28))).toBe(true);
    expect(rueckwirkendeFaellige([{ schichtKey: "b0:t2:p0", snap: { d: "2026-11-25", u: "" } }], um(2026, 12, 1))).toEqual([]);
  });

  it("AN : mercredi sans heure — encore répondable le jeudi, plus le vendredi", () => {
    an();
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 11, 25))).toBe(true);
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 11, 26, 23))).toBe(true);
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 11, 27, 0))).toBe(true);    // 00:00 pile : la borne (now <= fin)
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 11, 27, 1))).toBe(false);
    expect(selbstAntwortErlaubt(e(2), MONTAG, um(2026, 12, 20))).toBe(false);      // AUS : true, des semaines après
    expect(selbstAntwortErlaubt(e(2), null, um(2026, 12, 20))).toBe(true);         // sans semaine : aucun verdict, comme avant
  });

  it("AN : « Ganze Woche » (porte par snapshot) — le même juge", () => {
    an();
    const snap = { d: "2026-11-25", u: "" };
    expect(selbstAntwortErlaubtAusSnap(snap, um(2026, 11, 26))).toBe(true);
    expect(selbstAntwortErlaubtAusSnap(snap, um(2026, 11, 28))).toBe(false);
    expect(rueckwirkendeFaellige([{ schichtKey: "b0:t2:p0", snap }], um(2026, 12, 1)).length).toBe(1);
  });

  it("témoin, clé ou non : avec une heure de fin, rien ne change", () => {
    for (const k of [false, true]) {
      if (k) an();
      expect(selbstAntwortErlaubt(e(2, "07:00", "15:00"), MONTAG, um(2026, 11, 25, 14))).toBe(true);
      expect(selbstAntwortErlaubt(e(2, "07:00", "15:00"), MONTAG, um(2026, 11, 25, 16))).toBe(false);
      expect(selbstAntwortErlaubt(e(2, "22:00", "06:00"), MONTAG, um(2026, 11, 26, 5))).toBe(true);
      expect(selbstAntwortErlaubtAusSnap({ d: "2026-11-25", u: "07:00-15:00" }, um(2026, 11, 25, 16))).toBe(false);
      expect(selbstAntwortErlaubtAusSnap(null, um(2026, 11, 25))).toBe(true);   // sans snapshot : aucun verdict
    }
  });
});
