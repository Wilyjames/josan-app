// ============================================================
//  PROJEKTIERUNG · BANC — « Heute zu tun »
//
//  Concept d'optimisation, Baustein 5 (17.11.2026).
//    ① la clé : éteinte par défaut ;
//    ② ce qui entre dans la liste : l'écart de personnel, la Schicht vide, le plan à lire,
//       le dossier à finir ou à contrôler, la Schicht sans Sicherungsplan ;
//    ③ l'ordre : la Schicht la plus proche d'abord, la sécurité avant la paperasse ;
//    ④ rien n'est conclu avant que les deux calculs soient rendus ;
//    ⑤ l'écran : une phrase et un bouton par ligne, et « nichts zu tun » seulement quand c'est su.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { heuteZuTunAn } from "../schalter.js";
import { ZU_TUN_ART, ZU_TUN_KNOPF, ZU_TUN_SATZ, ZU_TUN_ZIEL, heuteZuTun } from "../heuteZuTun.js";
import { _abgleichStandLeeren, abgleichErgebnisLesen, abgleichErgebnisSetzen } from "../abgleichStand.js";
import HeuteZuTun from "../components/HeuteZuTun.jsx";

const HEUTE = "2026-03-09";
const ZIEL = { view: "plan", weekTag: "W1", bi: 0 };
const schicht = (stand, datum, schluessel = "W1|0|1") => ({ stand, datum, schluessel, nummer: "XX9-26-00001", baustelle: "Musterstadt km 12,5", ziel: ZIEL });
const plan = (aufgabe, naechste, mehr = {}) => ({ aufgabe, nummer: `XX9-26-0000${aufgabe.length}`, naechste, baustelle: "Musterstadt km 12,5", id: aufgabe === "lesen" ? null : `d-${aufgabe}`, ziel: ZIEL, ...mehr });
const TAFEL = { zeilen: [], ohneSipla: [] };
const ABGLEICH = { schichten: [], zaehler: {} };

afterEach(() => { _readFromFuerBank(null); _abgleichStandLeeren(); });

describe("① la clé", () => {
  it("éteinte par défaut ; le module seul ne l'allume pas", () => {
    expect(heuteZuTunAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(heuteZuTunAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:heute_zu_tun": "an" });
    expect(heuteZuTunAn()).toBe(true);
  });
});

describe("② ce qui entre dans la liste", () => {
  it("l'écart et la Schicht vide entrent ; « passt » et « offen » n'y sont pas", () => {
    const r = heuteZuTun({ tafel: TAFEL, heute: HEUTE, abgleich: { schichten: [schicht("abweichung", "2026-03-10", "W1|0|1"), schicht("nicht_besetzt", "2026-03-11", "W1|0|2"), schicht("passt", "2026-03-12", "W1|0|3"), schicht("offen", "2026-03-13", "W1|0|4")] } });
    expect(r.zeilen.map((z) => z.art)).toEqual([ZU_TUN_ART.ABWEICHUNG, ZU_TUN_ART.UNBESETZT]);
    expect(r.zeilen[0]).toMatchObject({ tageBis: 1, nummer: "XX9-26-00001", knopf: "Im Wochenplan klären", ziel: { typ: ZU_TUN_ZIEL.PLAN, ziel: ZIEL } });
  });
  it("le plan à lire mène à la lecture, le dossier à finir ou à contrôler mène au dossier", () => {
    const r = heuteZuTun({ abgleich: ABGLEICH, heute: HEUTE, tafel: { ohneSipla: [], zeilen: [plan("lesen", "2026-03-12"), plan("projektieren", "2026-03-13"), plan("pruefen", "2026-03-14"), { ...plan("projektieren", null), aufgabe: null }] } });
    expect(r.zeilen.map((z) => [z.art, z.ziel.typ])).toEqual([["lesen", ZU_TUN_ZIEL.LESEN], ["projektieren", ZU_TUN_ZIEL.DOSSIER], ["pruefen", ZU_TUN_ZIEL.DOSSIER]]);
  });
  it("la Schicht sans Sicherungsplan mène à la Schicht", () => {
    const r = heuteZuTun({ abgleich: ABGLEICH, heute: HEUTE, tafel: { zeilen: [], ohneSipla: [{ schluessel: "W1|2|3", weekTag: "W1", bi: 2, tag: 3, datum: "2026-03-12", baustelle: "Musterstadt" }] } });
    expect(r.zeilen).toHaveLength(1);
    expect(r.zeilen[0]).toMatchObject({ art: ZU_TUN_ART.OHNE_SIPLA, ziel: { typ: ZU_TUN_ZIEL.PLAN, ziel: { view: "plan", weekTag: "W1", bi: 2 } } });
  });
  it("chaque sorte de tâche a sa phrase et son bouton", () => {
    for (const art of Object.values(ZU_TUN_ART)) { expect(ZU_TUN_SATZ[art], art).toBeTruthy(); expect(ZU_TUN_KNOPF[art], art).toBeTruthy(); }
  });
});

describe("③ l'ordre", () => {
  it("la Schicht la plus proche d'abord ; à date égale l'écart avant le reste ; sans date à la fin", () => {
    const r = heuteZuTun({ heute: HEUTE,
      abgleich: { schichten: [schicht("nicht_besetzt", "2026-03-10", "W1|0|1"), schicht("abweichung", "2026-03-10", "W1|1|1")] },
      tafel: { ohneSipla: [], zeilen: [plan("pruefen", null), plan("lesen", "2026-03-10"), plan("projektieren", "2026-03-09")] } });
    expect(r.zeilen.map((z) => z.art)).toEqual(["projektieren", "besetzung_abweichung", "lesen", "besetzung_leer", "pruefen"]);
    expect(r.zeilen.map((z) => z.tageBis)).toEqual([0, 1, 1, 1, null]);
  });
});

describe("③bis plusieurs Schichten, une ligne", () => {
  it("les Schichten vides d'un même plan tiennent en une ligne : la plus proche, leur nombre, la dernière date", () => {
    const r = heuteZuTun({ tafel: TAFEL, heute: HEUTE, abgleich: { schichten: [schicht("nicht_besetzt", "2026-03-10", "W1|0|1"), schicht("nicht_besetzt", "2026-03-11", "W1|0|2"), schicht("nicht_besetzt", "2026-03-13", "W1|0|4"), schicht("abweichung", "2026-03-12", "W1|0|3")] } });
    expect(r.zahl).toBe(2);
    expect(r.zeilen[0]).toMatchObject({ art: "besetzung_leer", datum: "2026-03-10", anzahl: 3, bis: "2026-03-13", satz: "Schichten sind noch nicht besetzt." });
    expect(r.zeilen[1]).toMatchObject({ art: "besetzung_abweichung", anzahl: 1, satz: "Die Besetzung weicht vom Sicherungsplan ab." });
  });
  it("les Schichten sans Sicherungsplan d'un même Kasten aussi ; deux Kästen restent deux lignes", () => {
    const o = (bi, tag, datum) => ({ schluessel: `W1|${bi}|${tag}`, weekTag: "W1", bi, tag, datum, baustelle: `Musterstadt ${bi}` });
    const r = heuteZuTun({ abgleich: ABGLEICH, heute: HEUTE, tafel: { zeilen: [], ohneSipla: [o(0, 1, "2026-03-10"), o(0, 2, "2026-03-11"), o(1, 1, "2026-03-10")] } });
    expect(r.zeilen.map((z) => [z.baustelle, z.anzahl])).toEqual([["Musterstadt 0", 2], ["Musterstadt 1", 1]]);
  });
});

describe("④ rien n'est conclu trop tôt", () => {
  it("un calcul pas encore rendu : la liste n'est pas « bereit »", () => {
    expect(heuteZuTun({ tafel: TAFEL, abgleich: null, heute: HEUTE })).toMatchObject({ bereit: false, zahl: 0 });
    expect(heuteZuTun({ tafel: null, abgleich: ABGLEICH, heute: HEUTE })).toMatchObject({ bereit: false, zahl: 0 });
    expect(heuteZuTun({ tafel: TAFEL, abgleich: ABGLEICH, heute: HEUTE })).toMatchObject({ bereit: true, zahl: 0 });
  });
  it("le verdict de l'écran Abgleich se dépose et se relit ; autre chose qu'un verdict = rien", () => {
    expect(abgleichErgebnisLesen()).toBe(null);
    abgleichErgebnisSetzen(ABGLEICH);
    expect(abgleichErgebnisLesen()).toBe(ABGLEICH);
    abgleichErgebnisSetzen({});
    expect(abgleichErgebnisLesen()).toBe(null);
  });
});

describe("⑤ l'écran", () => {
  const data = { weeks: [] };
  const bild = (p = {}) => renderToStaticMarkup(createElement(HeuteZuTun, { data, eintraege: [], heute: HEUTE, oeffneZiel: () => {}, onOeffnen: () => {}, onLesen: () => {}, ...p }));
  it("l'Abgleich se calcule encore : l'écran ne dit pas « nichts zu tun »", () => {
    const html = bild();
    expect(html).toContain('data-bereit="nein"');
    expect(html).toContain("Wochenplan und Besetzung werden geprüft …");
    expect(html).not.toContain("Nichts zu tun");
  });
  it("tout est su et rien n'attend : c'est dit", () => {
    const html = bild({ ohneDossiers: true });
    expect(html).toContain('data-bereit="ja"');
    expect(html).toContain("Nichts zu tun: Jede kommende Schicht mit Sicherungsplan ist projektiert, geprüft und nach Plan besetzt.");
  });
  it("un écart déposé : une ligne, sa phrase, son bouton, pas de pastille", () => {
    abgleichErgebnisSetzen({ schichten: [schicht("abweichung", "2026-03-10")], zaehler: {} });
    const html = bild();
    expect(html).toContain('data-zahl="1"');
    expect(html).toContain("Die Besetzung weicht vom Sicherungsplan ab.");
    expect(html).toContain("Im Wochenplan klären");
    expect(html).toContain("morgen");
    expect(html).toContain("Sicherungsplan XX9-26-00001");
    expect(html).not.toContain("kf-chip");
  });
  it("sans Wochenplan lu : rien n'est conclu", () => {
    expect(bild({ data: {}, ohneDossiers: true })).toContain('data-bereit="nein"');
  });
});
