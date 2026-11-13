import "../_ln-abgleich-aus.js";
// ============================================================
//  AUDIT MÉTIER 12.11.2026 (M1.ba-15) — FAUTE-DOKU-01 — banc rouge à l'audit (m1/audit-ba15-1112 @9df156ea17), VERT avec la correction.
//  Le Bautagebuch « für den Auftraggeber » (variante kunde, décision ④ : « rien d'interne »)
//  nomme le Mitarbeiter et écrit, dans la colonne Durchführung, le MOTIF de l'Ausfall :
//  « nicht durchgeführt: Krank gemeldet ». Le client reçoit ainsi une donnée de santé
//  rattachée à un nom (et le décompte des motifs sous « Nicht durchgeführt »).
//  Cause : buecher/einsatzleitung.js:56-60 (durchText) n'enlève que notiz et akteur pour
//  le client, pas le grundId ; einsatzleitung.js:527 (kennzahl « Nicht durchgeführt »,
//  sub = motifs) ne regarde pas `kunde`.
//  MONDE INVENTÉ : « Kai Kunz », « Eva Ernst ».
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { periodeSpanne, abteilungVon } from "../../modules/dokumentation/logic.js";
import { buchZuDokument } from "../../modules/dokumentation/buch.js";
import { schwellen } from "../../modules/dokumentation/regeln.js";
import { bautagebuch } from "../../modules/dokumentation/buecher/einsatzleitung.js";

const EL = abteilungVon("einsatzleitung");
const T = "2026-09-11";
const TAG = periodeSpanne({ art: "tag", datum: T });
const JETZT = new Date(2026, 8, 25, 12);
function mkPers() { return { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; }
function welt(grundId) {
  const b = emptyBlock();
  for (let d = 0; d < 7; d++) b.titles[d] = "Baustelle Nord";
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", kunde: "Kunde Muster", anr: "A-1", ln: "", re: "" };
  b.pers = [mkPers()];
  b.pers[0].perDay[4] = { funktion: "100 SI", gemeldet: "Kai Kunz", abgerechnet: "Kai Kunz", auto: "" };
  return {
    weeks: [{ tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] }],
    conf2: {}, durch: { "07.09-13.09.26_kai kunz": { schichten: { "b0:t4:p0": { st: "nicht_durchgefuehrt", grundId, akteur: "Eva Ernst", ts: "2026-09-11T16:00:00.000Z" } } } },
    ist: {}, lnState: {}, fotos: {}, stellungnahmen: [], tausch: [], materialStore: { bewegungen: [] }, fuelreq: { anfragen: [] }, tbZuordnung: {}, fahrten: [], chats: {}, verlauf: [],
  };
}

describe("FAUTE-DOKU-01 · le Bautagebuch pour l'Auftraggeber ne porte aucun motif d'Ausfall", () => {
  it("« Krank gemeldet » n'apparaît nulle part dans la variante kunde (ni à côté du nom, ni dans les chiffres)", () => {
    const { buch } = bautagebuch(welt("krank"), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    const dok = buchZuDokument(buch, { abteilung: EL, spanne: TAG, optionen: { variante: "kunde" } });
    const text = JSON.stringify(dok);
    expect(text, "le nom reste (le client voit qui était prévu)").toContain("Kai Kunz");
    expect(text, "mais jamais le motif de santé").not.toMatch(/Krank gemeldet|krank/i);
  });
  it("aucun motif interne non plus (« Nicht erschienen (ohne Abmeldung) ») : la variante dit seulement « nicht durchgeführt »", () => {
    const { buch } = bautagebuch(welt("nicht_erschienen"), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    const text = JSON.stringify(buchZuDokument(buch, { abteilung: EL, spanne: TAG, optionen: { variante: "kunde" } }));
    expect(text).toContain("nicht durchgeführt");
    expect(text).not.toContain("Nicht erschienen");
  });
  it("la vue INTERNE ne change pas : l'Einsatzleitung lit toujours le motif, à la ligne et dans le chiffre", () => {
    const { buch } = bautagebuch(welt("krank"), { spanne: TAG, jetzt: JETZT, schwellen: schwellen() });
    const text = JSON.stringify(buchZuDokument(buch, { abteilung: EL, spanne: TAG }));
    expect(text).toContain("nicht durchgeführt: Krank gemeldet");
    expect(text).toContain("Krank gemeldet: 1");
    const kennzahl = buch.kennzahlen.find((k) => k.label === "Nicht durchgeführt");
    expect(kennzahl).toEqual({ label: "Nicht durchgeführt", wert: 1, sub: "Krank gemeldet: 1" });
  });
  it("la variante client garde le chiffre « Nicht durchgeführt » (sans motif)", () => {
    const { buch } = bautagebuch(welt("krank"), { spanne: TAG, jetzt: JETZT, schwellen: schwellen(), sicht: "kunde" });
    expect(buch.kennzahlen.find((k) => k.label === "Nicht durchgeführt")).toEqual({ label: "Nicht durchgeführt", wert: 1, sub: "" });
  });
});
