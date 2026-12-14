// ============================================================
//  HF1 · LIGNE 26 DU TABLEAU (13.12.2026) — MAILLON 1 DE LA KETTE DER STUNDE : LE SOLL LV PAR PROJET ET PAR FONCTION.
//  Écart Q1 (q1-kapitel-3 › #26) : « Soll par fonction additionné ; la Kette der Stunde prend le maillon 1 sur le plan seul ».
//  Sous `fix:stundenkette_wahrheit_1213`, projets lus : le maillon 1 = le Soll du contrat de chaque projet (au prorata de la
//  période), découpé en postes (pool du LV compté une fois, fonction au Soll propre), en face du plan de la même fonction.
//  Témoins : clé AUS, ou projets non lus → exactement la mesure d'hier (le plan).
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ketteBerechnen, ketteWahrMessen, ketteWahrRechnen, zeitraum } from "../kettePremium/wahrheit.js";
import { vertragFenster, sollPosten, fensterAnteil } from "../kettePremium/vertrag.js";
import VertragListe from "../kettePremium/VertragListe.jsx";

const R1 = (x) => Math.round(x * 10) / 10;
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });

const Z = zeitraum(W.HEUTE);   // 30.11. – 13.12.2026 : 10 jours ouvrés
// Projet A : Zeitraum = la période → part 1 ; Soll 150 = 400 Std., 200 = 20 Std. → 420 Std., plan 356 Std. → 64 Std. « nicht geplant ».
const PA = { id: "pa", titel: "Projekt Nordkopf (erfunden)", baustellen: [W.BAUSTELLEN.A], zeitraum: { von: "2026-11-30", bis: "2026-12-11" }, sollStunden: { 150: 400, 200: 20 } };
// Projet B : Soll 100 Std., plan 240 Std. → 140 Std. « über dem Soll geplant », jamais une perte négative.
const PB = { id: "pb", titel: "Projekt Südbahnhof (erfunden)", baustellen: [W.BAUSTELLEN.B], zeitraum: { von: "2026-11-30", bis: "2026-12-11" }, sollStunden: { 150: 100 } };
// Projet sans Soll : son plan reste le maillon 1.
const PC = { id: "pc", titel: "Projekt ohne Soll (erfunden)", baustellen: [W.BAUSTELLEN.C], zeitraum: { von: "2026-11-30", bis: "2026-12-11" } };
const daten = (projekte) => ({ weeks: W.wochen(), lnState: W.lnState(), ...W.erfasst(), stand: W.JETZT, ...(projekte !== undefined ? { projekte } : {}) });
const planVon = (bst) => {
  const m = ketteWahrMessen(W.wochen(), { von: Z.von, bis: Z.bis });
  return R1(m.jeBaustelle[bst][1].ja);
};

describe("ligne 26 · les postes du Soll", () => {
  it("sans LV : une ligne par fonction de la grille du projet, jamais additionnées en un nombre", () => {
    expect(sollPosten(PA).map((p) => [p.key, p.soll])).toEqual([["fn:150", 400], ["fn:200", 20]]);
    expect(sollPosten(PC)).toEqual([]);
  });
  it("avec LV : un pool dont les fonctions partagent l'enveloppe compte UNE fois", () => {
    const lv = { id: "lv", titel: "LV-Projekt (erfunden)", nachtragModell: true, sollStunden: {},
      lose: [{ positionen: [{ nr: "01.01.0010", einheit: "h", mengeLV: 300, preis: 50, kurztext: "Sicherungsposten (erfunden)" }] }] };
    const p = sollPosten(lv);
    expect(p).toHaveLength(1);
    expect(p[0].key).toBe("pool:01.01");
    expect(p[0].soll).toBe(300);
    expect(p[0].codes).toContain("150");
  });
  it("la part de la période : jours ouvrés du Zeitraum dans la période", () => {
    expect(fensterAnteil(PA, Z.von, Z.bis)).toBe(1);
    const lang = { ...PA, zeitraum: { von: "2026-11-30", bis: "2026-12-25" } };   // 20 jours ouvrés, 10 dans la période
    expect(fensterAnteil(lang, Z.von, Z.bis)).toBe(0.5);
    expect(fensterAnteil({ ...PA, zeitraum: { von: "2027-02-01", bis: "2027-03-01" } }, Z.von, Z.bis)).toBe(null);
    expect(fensterAnteil({ ...PA, zeitraum: {} }, Z.von, Z.bis)).toBe(null);
  });
  it("le plan en face, par fonction (fnCode) ; un projet sans Soll n'apparaît pas", () => {
    const v = vertragFenster(W.wochen(), [PA, PB, PC], { von: Z.von, bis: Z.bis });
    expect(v.projekte.map((p) => p.projekt)).toEqual([PA.titel, PB.titel]);
    const a = v.projekte[0];
    expect(R1(a.plan)).toBe(planVon(W.BAUSTELLEN.A));
    expect(a.posten.find((x) => x.key === "fn:150")).toMatchObject({ soll: 400, plan: planVon(W.BAUSTELLEN.A) });
    expect(a.posten.find((x) => x.key === "fn:200")).toMatchObject({ soll: 20, plan: 0 });
    expect(a.baustelle).toBe(W.BAUSTELLEN.A);
    expect(vertragFenster(W.wochen(), null, { von: Z.von, bis: Z.bis })).toBe(null);
  });
});

describe("ligne 26 · la Kette der Stunde prend le Soll du contrat au maillon 1", () => {
  it("clé AN, projets lus : maillon 1 = Soll (A) + Soll (B) + plan des autres ; l'écart de A perdu au maillon 2", () => {
    schalter(true);
    const alt = ketteBerechnen(daten(), [], W.HEUTE).kette;
    const neu = ketteBerechnen(daten([PA, PB, PC]), [], W.HEUTE).kette;
    const planA = planVon(W.BAUSTELLEN.A), planB = planVon(W.BAUSTELLEN.B);
    expect(neu.glieder[0].wirksam).toBe(R1(alt.glieder[0].wirksam - planA - planB + 420 + 100));
    expect(neu.glieder[0].geschaetzt).toBe(true);
    expect(neu.glieder[0].quelle).toMatch(/Soll des LV je Projekt und Funktion/);
    expect(neu.glieder[1].wirksam).toBe(alt.glieder[1].wirksam);                    // le plan ne bouge pas
    expect(neu.glieder[1].verlust).toBe(R1(alt.glieder[1].verlust + (420 - planA)));
    expect(neu.mehr).toBe(R1(planB - 100));                                         // B : au-delà du Soll, pas une perte
    expect(neu.luecke).toBe(R1(alt.luecke + (420 - planA)));
    // la Lücke reste la somme des pertes affichées ; et beauftragt + mehr − (Ist + offen) du dernier maillon mesuré
    expect(neu.luecke).toBe(R1(neu.glieder.reduce((s, g) => s + g.verlust, 0)));
    const letzte = neu.glieder[neu.letzte - 1];
    expect(neu.luecke).toBe(R1(neu.glieder[0].wirksam + neu.mehr - (letzte.wirksam + letzte.offen)));
    for (const g of neu.glieder) expect(g.verlust).toBeGreaterThanOrEqual(0);
    const v = neu.glieder[0].vertrag;
    expect(v.map((p) => p.projekt)).toEqual([PA.titel, PB.titel]);
    expect(v[0].posten.map((x) => x.key)).toEqual(["fn:150", "fn:200"]);
  });
  it("la perte du maillon 2 se lit sur la Baustelle du projet", () => {
    schalter(true);
    const neu = ketteBerechnen(daten([PA]), [], W.HEUTE).kette;
    const alt = ketteBerechnen(daten(), [], W.HEUTE).kette;
    const t = (k, bst) => k.glieder[1].teile.find((x) => x.projekt === bst) || { verlust: 0 };
    expect(t(neu, W.BAUSTELLEN.A).verlust).toBe(R1(t(alt, W.BAUSTELLEN.A).verlust + 420 - planVon(W.BAUSTELLEN.A)));
  });
  it("témoin : projets non lus (null) → la mesure d'hier, à l'identique", () => {
    schalter(true);
    expect(ketteBerechnen(daten(null), [], W.HEUTE).kette).toEqual(ketteBerechnen(daten(), [], W.HEUTE).kette);
    expect(ketteBerechnen(daten(), [], W.HEUTE).kette.mehr).toBeUndefined();
  });
  it("témoin : aucun projet n'a de Soll → la mesure d'hier", () => {
    schalter(true);
    expect(ketteBerechnen(daten([PC]), [], W.HEUTE).kette).toEqual(ketteBerechnen(daten(), [], W.HEUTE).kette);
  });
  it("témoin, clé AUS : les projets ne changent rien (le plan seul, comme Q1 le fige)", () => {
    schalter(false);
    expect(ketteBerechnen(daten([PA, PB]), [], W.HEUTE)).toEqual(ketteBerechnen(daten(), [], W.HEUTE));
  });
  it("ketteWahrRechnen sans contrat : inchangé", () => {
    const m = ketteWahrMessen(W.wochen(), { von: Z.von, bis: Z.bis });
    expect(ketteWahrRechnen(m, null)).toEqual(ketteWahrRechnen(m));
  });
});

describe("ligne 26 · l'écran : le Soll par projet et par fonction au maillon 1", () => {
  it("la liste nomme chaque projet, chaque poste, Soll et plan ; « über dem Soll » dit sans perte", () => {
    schalter(true);
    const k = ketteBerechnen(daten([PA, PB]), [], W.HEUTE).kette;
    const html = renderToStaticMarkup(<VertragListe g={k.glieder[0]} mehr={k.mehr} />);
    expect(html).toContain("Soll je Projekt und Funktion");
    expect(html).toContain(PA.titel);
    expect(html).toContain('data-posten="fn:150"');
    expect(html).toContain('data-posten="fn:200"');
    expect(html).toContain("Soll 420 Std.");
    expect(html).toContain("Über dem Soll geplant");
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("rien pour un autre maillon ou sans contrat", () => {
    schalter(true);
    const k = ketteBerechnen(daten([PA]), [], W.HEUTE).kette;
    expect(renderToStaticMarkup(<VertragListe g={k.glieder[1]} />)).toBe("");
    expect(renderToStaticMarkup(<VertragListe g={ketteBerechnen(daten(), [], W.HEUTE).kette.glieder[0]} />)).toBe("");
  });
});
