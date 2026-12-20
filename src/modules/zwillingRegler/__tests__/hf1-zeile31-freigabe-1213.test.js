// ============================================================
//  HF1 · LIGNE 31 DU TABLEAU (13.12.2026) — MAILLON 6 « IST-ZEIT FREIGEGEBEN, MONAT ABGESCHLOSSEN » : UNE SEULE VUE.
//  Écart Q1 (q1-kapitel-3 › #31) : « clôture du mois non lue ; deux vues divergentes — statut ok dans wocheMessenVoll ;
//  « ohne_quelle » dans la Kette der Stunde ».
//  Sous `fix:stundenkette_wahrheit_1213` : la Kette der Stunde lit le maillon 6 avec LA règle du Leitstand (freigabeStufe :
//  statut du Zeitbefund « ok » → ja, sinon offen, jamais une perte), et les deux lisent la clôture du mois réduite au statut
//  (`abgeschlossen` : heures freigegeben d'un mois clos). Aucune heure ni aucun montant de la paie n'est gardé.
//  Témoin : clé AUS → la mesure d'hier (le maillon 6 « nicht gemessen » dans la Kette der Stunde).
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as W from "./hotfix-kette-1213.welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { ketteBerechnen, ketteWahrMessen, ketteWahrRechnen, freigabeStufe, nurAbschlussStatus, zeitraum } from "../kettePremium/wahrheit.js";
import { ketteVoll } from "../leitstand/kette.js";
import { nurFreigabeStatus } from "../leitstand/laden.js";

const R1 = (x) => Math.round(x * 10) / 10;
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });
const Z = zeitraum(W.HEUTE);

// Le Zeitbefund : statut « ok » pour toutes les Schichten de la KW 49 (novembre/décembre), rien pour la KW 50.
function istMitFreigabe() {
  const { ist } = W.erfasst();
  const out = { ...ist };
  for (const e of weekEinsaetze(W.wochen()[0])) out[e.id] = { ...(out[e.id] || {}), st: "ok" };
  return out;
}
const ABSCHLUSS_ROH = { "2026-11": { status: "geschlossen", schnappschuss: { summe: 12345 }, akteur: "x" }, "2026-12": { status: "offen" } };

describe("ligne 31 · la règle commune du maillon 6", () => {
  it("freigabeStufe : ok → ja ; autre statut ou rien → offen ; pas arrivé au maillon 5 → rien", () => {
    expect(freigabeStufe("ja", { st: "ok" })).toBe("ja");
    expect(freigabeStufe("offen", { abgleich: "ok" })).toBe("ja");
    expect(freigabeStufe("ja", { st: "abweichung" })).toBe("offen");
    expect(freigabeStufe("ja", null)).toBe("offen");
    expect(freigabeStufe("nein", { st: "ok" })).toBe(null);
    expect(freigabeStufe(null, { st: "ok" })).toBe(null);
  });
  it("la clôture du mois réduite au statut : aucun chiffre gardé", () => {
    expect(nurAbschlussStatus(ABSCHLUSS_ROH)).toEqual({ "2026-11": "geschlossen", "2026-12": "offen" });
    expect(JSON.stringify(nurAbschlussStatus(ABSCHLUSS_ROH))).not.toContain("12345");
    expect(nurAbschlussStatus(null)).toBe(null);
  });
});

describe("ligne 31 · la Kette der Stunde mesure le maillon 6", () => {
  const daten = (extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst(), ist: istMitFreigabe(), stand: W.JETZT, ...extra });
  it("clé AN : maillon 6 gemessen depuis le Zeitbefund ; heures freigegeben = Σ des Schichten « ok » arrivées au maillon 5", () => {
    schalter(true);
    const k = ketteBerechnen(daten(), [], W.HEUTE).kette;
    const g6 = k.glieder[5];
    expect(g6.status).toBe("gemessen");
    expect(g6.quelle).toBe("Zeitbefund (Status der Freigabe)");
    expect(g6.wirksam).toBeGreaterThan(0);
    expect(g6.wirksam).toBeLessThanOrEqual(k.glieder[4].wirksam + k.glieder[4].offen);
    expect(g6.verlust).toBe(0);                                   // offen n'est jamais une perte
    expect(k.luecke).toBe(R1(k.glieder.reduce((s, g) => s + g.verlust, 0)));
  });
  it("clé AN, sans aucun statut : « noch nicht erfasst », pas « nicht gemessen »", () => {
    schalter(true);
    const g6 = ketteBerechnen(daten({ ist: W.erfasst().ist }), [], W.HEUTE).kette.glieder[5];
    expect(g6.status).toBe("nicht_erfasst");
    expect(g6.offen).toBeGreaterThan(0);
  });
  it("le mois clos : les heures freigegeben de novembre sont « abgeschlossen » ; la source le dit", () => {
    schalter(true);
    const k = ketteBerechnen(daten({ abschluss: nurAbschlussStatus(ABSCHLUSS_ROH) }), [], W.HEUTE).kette;
    expect(k.glieder[5].quelle).toBe("Zeitbefund (Status der Freigabe) · Monatsabschluss");
    expect(k.glieder[5].abgeschlossen).toBeGreaterThan(0);                    // le lundi 30.11 est en novembre, clos
    expect(k.glieder[5].abgeschlossen).toBeLessThan(k.glieder[5].wirksam);    // décembre n'est pas clos
    const sansNov = ketteBerechnen(daten({ abschluss: { "2026-12": "geschlossen" } }), [], W.HEUTE).kette.glieder[5];
    expect(R1(sansNov.abgeschlossen + k.glieder[5].abgeschlossen)).toBe(k.glieder[5].wirksam);
  });
  it("témoin, clé AUS : le maillon 6 de la Kette der Stunde reste « nicht gemessen » (la mesure d'hier)", () => {
    schalter(false);
    const g6 = ketteBerechnen(daten(), [], W.HEUTE).kette.glieder.find((g) => g.nr === 6);
    expect(g6.gemessen).toBe(false);
  });
  it("ketteWahrMessen sans `mitFreigabe` : inchangé (les autres appelants)", () => {
    const m = ketteWahrMessen(W.wochen(), { von: Z.von, bis: Z.bis, ist: istMitFreigabe() });
    expect(m.gelesen[6]).toBe(false);
    expect(ketteWahrRechnen(m).glieder[5].status).toBe("ohne_quelle");
  });
});

describe("ligne 31 · une seule vue : Leitstand et Kette der Stunde disent la même chose", () => {
  it("même semaine, mêmes magasins : les heures freigegeben et offen du maillon 6 sont égales", () => {
    schalter(true);
    const ist = istMitFreigabe();
    const kw49 = [W.wochen()[0]];
    const abschluss = nurAbschlussStatus(ABSCHLUSS_ROH);
    const { durch, anwesen } = W.erfasst();
    const ls = ketteVoll(kw49, { lnState: W.lnState(), istState: nurFreigabeStatus(ist), projekte: [], bis: "2026-12-06", stand: W.JETZT,
      wahr: { durch, ist, anwesen, abschluss } }).kette.glieder.find((g) => g.nr === 6);
    const kd = ketteWahrRechnen(ketteWahrMessen(kw49, { von: "2026-11-30", bis: "2026-12-06", durch, ist, anwesen, ln: W.lnState(), abschluss, mitFreigabe: true })).glieder[5];
    expect(ls.gemessen).toBe(true);
    expect(kd.status).toBe("gemessen");
    expect(R1(ls.wirksam ?? ls.stunden)).toBe(kd.wirksam);
    expect(ls.abgeschlossen).toBe(kd.abgeschlossen);
    expect(ls.quelle).toBe(kd.quelle);
  });
});
