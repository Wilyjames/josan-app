// ============================================================
//  ST-18 (train 42, C2b Statistik) — le bandeau « Lohn ≈ » estime l'ÜZ comme la paie (par jour civil).
//  Le banc refait le calcul du bandeau (somme de lohnVoll(…, { schaetzung: true }).total) sur les Einsätze
//  passés par schaetzungsEinsaetze, et le compare à la paie (berechneLohnMonat), sous `lohn:uez_je_tag` AUS et EIN.
//  MONDE INVENTÉ (modules/lohn/__tests__/audit/_audit-welt.js : 20 €/h, ÜZ 25 % au-delà de 8 h).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { lohnMineurSetzen, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { lohnVoll } from "../../lib/lohn.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { schaetzungsEinsaetze } from "../../modules/statistik/wochenLohnSchaetzung.js";
import { sdMit, schicht } from "../../modules/lohn/__tests__/audit/_audit-welt.js";

const SD = sdMit();
const MONAT = "2026-10";
/** Le bandeau, ligne pour ligne : la date passée à lohnVoll est celle du jour, l'Einsatz garde ce qu'il porte. */
const bandeau = (ev) => schaetzungsEinsaetze(ev, (x) => x.date)
  .reduce((s, x) => s + lohnVoll(SD, x, x.date, undefined, { schaetzung: true }).total, 0);
const paie = (ev) => berechneLohnMonat({ einsaetze: ev, sd: SD, konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];
const uezEur = (row) => Object.values(row.zuschlaege || {}).filter((z) => /Überstunden|ÜZ/i.test(z.name)).reduce((s, z) => s + (+z.eur || 0), 0);
const ZWEI = () => [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 6), "13:00", "19:00")];   // 6 h + 6 h le même jour

afterEach(() => { lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, null); });

describe("ST-18 · le bandeau « Lohn ≈ » et l'ÜZ", () => {
  it("AUS (défaut, comme la paie) : les Einsätze reviennent tels quels — le bandeau ne change pas d'un centime", () => {
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, false);
    const ev = ZWEI();
    expect(schaetzungsEinsaetze(ev, (x) => x.date)).toBe(ev);
    expect(uezEur(paie(ev))).toBe(0);
  });

  it("EIN : deux Schichten de 6 h le même jour → le bandeau compte les 4 h d'ÜZ (20 €), comme la paie", () => {
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, false);
    const vorher = bandeau(ZWEI());
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, true);
    const nachher = bandeau(ZWEI());
    expect(uezEur(paie(ZWEI()))).toBe(20);
    expect(Math.round((nachher - vorher) * 100) / 100).toBe(20);
  });

  it("EIN : témoins — un Einsatz de 11 h (déjà juste par Schicht) et deux jours de 6 h : rien ne bouge", () => {
    const lang = () => [schicht(new Date(2026, 9, 7), "06:00", "17:00")];
    const zweiTage = () => [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "06:00", "12:00")];
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, false);
    const a = [bandeau(lang()), bandeau(zweiTage())];
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, true);
    expect([bandeau(lang()), bandeau(zweiTage())]).toEqual(a);
  });

  it("EIN : un Einsatz sans date reçoit celle du jour par datumVon (le bandeau n'en porte pas)", () => {
    lohnMineurSetzen(LOHN_MINEURS.UEZ_JE_TAG, true);
    const tag = new Date(2026, 9, 6);
    const ohne = ZWEI().map(({ date, ...x }) => x);
    const r = schaetzungsEinsaetze(ohne, () => tag);
    expect(r.map((x) => x.uezVorlaufMin).sort((a, b) => a - b)).toEqual([0, 360]);
  });
});
