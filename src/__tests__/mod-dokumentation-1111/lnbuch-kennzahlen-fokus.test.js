// ============================================================
//  mod-dokumentation 8 (11.11.2026) — DEUX KENNZAHLEN DU LN-BUCH IGNORAIENT
//  LE FOKUS.
//
//  « Anforderungen offen » et « Klärungsfälle offen » comptaient toute la
//  maison pendant que les six autres Kennzahlen, les pages et la liste
//  « Offene Posten » ne portent que la Baustelle du Fokus. Même faute que F13
//  (Statistik) et S114-1 (Projekte). Sans Fokus, rien ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import { lnbuch } from "../../modules/dokumentation/buecher/ln.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
import { KW37, kz } from "./_welt.js";

const TAG = periodeSpanne({ art: "tag", datum: "2026-09-11" });
const JETZT = new Date(2026, 8, 25, 12);
const welt = () => ({
  weeks: [KW37([{ titel: "Alpha Hbf", schichten: [{ d: 4, name: "Mia Muster" }] }, { titel: "Beta Nord", schichten: [{ d: 4, name: "Ben Beispiel" }] }])],
  lnState: {}, rechnungZuordnung: {}, verlauf: [],
  anfragen: [
    { id: "q1", titel: "Alpha Hbf", status: "offen", createdAt: "2026-09-11T10:00:00" },
    { id: "q2", titel: "Beta Nord", status: "angefordert", createdAt: "2026-09-11T11:00:00" },
  ],
  klaerung: [{ id: "k1", key: "07.09-13.09.26|1|4", status: "offen", ts: "2026-09-11T12:00:00", frage: "Uhrzeit unklar" }],
});

describe("LN-Buch — les Kennzahlen « offen » suivent le Fokus", () => {
  it("sans Fokus : toute la maison", () => {
    const k = kz(lnbuch(welt(), { spanne: TAG, jetzt: JETZT }).buch);
    expect(k["Anforderungen offen"]).toBe(2);
    expect(k["Klärungsfälle offen"]).toBe(1);
  });

  it("Fokus « Alpha » : son Anforderung seulement, et aucun Klärungsfall (il est à Beta)", () => {
    const { buch } = lnbuch(welt(), { spanne: TAG, jetzt: JETZT, fokus: "Alpha" });
    const k = kz(buch);
    expect(k["Baustellen"]).toBe(1);
    expect(k["Anforderungen offen"]).toBe(1);
    expect(k["Klärungsfälle offen"]).toBe(0);
    // les Kennzahlen disent ce que la liste « Offene Posten » montre
    expect(buch.offen.filter((o) => o.was === "Anforderung ohne Antwort").length).toBe(1);
    expect(buch.offen.filter((o) => o.was === "Klärungsfall offen").length).toBe(0);
  });

  it("Fokus « Beta » : une Anforderung, un Klärungsfall", () => {
    const k = kz(lnbuch(welt(), { spanne: TAG, jetzt: JETZT, fokus: "Beta" }).buch);
    expect(k["Anforderungen offen"]).toBe(1);
    expect(k["Klärungsfälle offen"]).toBe(1);
  });
});
