// ============================================================
//  14.11.2026 · P1 P54 (a) — le bandeau « Lohn ≈ » du Wochenplan estime l'ÜZ comme la paie.
//  AUS (lohn:uez_je_tag, défaut) : l'estimation d'avant, à l'octet (même expression que App.jsx avant P54).
//  AN : l'ÜZ par JOUR CIVIL (06–12 + 13–19 le même jour) — l'estimation suit la paie.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lohnVoll, statusWirkung, normSd, mitUezTagesVorlauf } from "../../lib/lohn.js";
import { lohnMineurSetzen, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { wochenLohnSchaetzung } from "../../lib/lohnWocheSchaetzung.js";

const sd = normSd({ mitarbeiter: [{ id: "p54", name: "P54 Probe", vertrag: "vollzeit_168" }] });
const montag = new Date("2026-11-16T00:00:00");
const datumVon = (x) => { const d = new Date(montag); d.setDate(d.getDate() + x.tag); return d; };
const istVon = () => undefined;
const EV = [
  { id: "a", name: "P54 Probe", tag: 0, von: "06:00", bis: "12:00", funktion: "Helfer", status: "bestaetigt" },
  { id: "b", name: "P54 Probe", tag: 0, von: "13:00", bis: "19:00", funktion: "Helfer", status: "bestaetigt" },
  { id: "c", name: "P54 Probe", tag: 1, von: "07:00", bis: "15:00", funktion: "Helfer", status: "bestaetigt" },
];
const vorher = () => EV.reduce((s, x) => s + lohnVoll(sd, { ...x, wirk: statusWirkung(x.status) }, datumVon(x), istVon(x), { schaetzung: true }).total, 0);
afterEach(() => lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, null));

describe("P1 P54 (a) · wochenLohnSchaetzung", () => {
  it("AUS (lohn:uez_je_tag éteint) : exactement l'expression d'avant", () => {
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, false);
    expect(wochenLohnSchaetzung(sd, EV, datumVon, istVon)).toBe(vorher());
  });
  it("AN : chaque Einsatz porte la minute déjà travaillée le même jour, comme la paie", () => {
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, true);
    const vorlauf = mitUezTagesVorlauf(EV.map((x) => ({ ...x, date: datumVon(x) })));
    const erwartet = EV.reduce((s, x, i) => s + lohnVoll(sd, { ...x, wirk: statusWirkung(x.status), uezVorlaufMin: vorlauf[i].uezVorlaufMin }, datumVon(x), istVon(x), { schaetzung: true }).total, 0);
    expect(vorlauf.map((v) => v.uezVorlaufMin)).toEqual([0, expect.any(Number), 0]);
    expect(vorlauf[1].uezVorlaufMin).toBeGreaterThan(0);
    expect(wochenLohnSchaetzung(sd, EV, datumVon, istVon)).toBe(erwartet);
  });
  it("une liste vide vaut 0", () => {
    expect(wochenLohnSchaetzung(sd, [], datumVon, istVon)).toBe(0);
  });
});
