// ============================================================
//  E2 · U2.3 — LA RÈGLE DE COUVERTURE. GARDE G2.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §7 D1-③, verbatim —
//
//      « `zuverlaessigkeitWert` part de 100. Sans événement, tout le monde
//        est à 100 — donc celui dont on n'a rien enregistré passerait DEVANT
//        celui qui a un incident documenté. C'est le retournement le plus
//        dangereux de toute cette refonte : ne rien savoir de quelqu'un
//        deviendrait un avantage.
//
//        Si moins de la moitié des candidats d'une Schicht portent au moins
//        un événement de notation, LA DIMENSION EST ÉTEINTE pour cette
//        comparaison, et le tiroir le dit : "Zuverlässigkeit nicht
//        berücksichtigt — für 5 von 7 Kandidaten keine Daten". Quand elle est
//        active, un candidat sans événement est affiché ❓ unbekannt et
//        reçoit LA VALEUR MÉDIANE DU GROUPE COMPARÉ, jamais 100. »
//
//  D'OÙ VIENT CETTE RÈGLE. Elle n'est pas inventée : c'est la garde déjà
//  écrite pour les Scheine (`planungsAssistent.js:72-79`) — « si personne
//  n'a le titre enregistré, on garde tout le monde et on dit que le fichier
//  est muet ». Même situation, même réponse : quand la donnée est trop
//  rare pour départager, on ne départage pas, et on l'annonce.
//
//  CE BANC DOIT RENDRE FAUX CE QUE U2.2/F5 A MESURÉ VRAI.
//  F5 de U2.2 constate qu'un inconnu (40 pts) bat un dossier documenté
//  (38 pts). F4 ci-dessous vérifie que ce n'est PLUS le cas. Si F4 passe
//  pendant que U2.2/F5 passe encore, les deux bancs se contredisent et l'un
//  des deux ment — c'est voulu : ils encadrent la bascule.
//
//   F1  couverture < 50 % → dimension ÉTEINTE, et elle le DIT en nombres.
//   F2  couverture ≥ 50 % → dimension active.
//   F3  active : un candidat sans événement prend la MÉDIANE, jamais 100.
//   F4  GARDE G2 : ne rien savoir ne bat plus un dossier documenté.
//   F5  le motif compte en NOMBRES (« 5 von 7 »), jamais en pourcentage.
//   F6  cas limites : aucun candidat, tous documentés, un seul candidat.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  zuverlaessigkeitsDimension, ABDECKUNG_SCHWELLE, notenBeitrag,
} from "../logic.js";

const ev = (delta) => ({ quelle: "stellungnahme", delta, ts: "2026-08-01T08:00:00Z" });

/** Sept candidats, deux seulement portent un événement → couverture 2/7. */
const SCHWACH = [
  { maId: "a", ereignisse: [ev(-5)] },
  { maId: "b", ereignisse: [ev(-12)] },
  { maId: "c", ereignisse: [] }, { maId: "d", ereignisse: [] },
  { maId: "e", ereignisse: [] }, { maId: "f", ereignisse: [] },
  { maId: "g", ereignisse: [] },
];

/** Quatre candidats, trois documentés → couverture 3/4. */
const STARK = [
  { maId: "a", ereignisse: [ev(-5)] },     // 95
  { maId: "b", ereignisse: [ev(-15)] },    // 85
  { maId: "c", ereignisse: [ev(-25)] },    // 75
  { maId: "d", ereignisse: [] },           // inconnu
];

describe("U2.3 — la règle de couverture (garde G2)", () => {
  it("F1 · couverture < 50 % → dimension éteinte, et elle le dit", () => {
    const d = zuverlaessigkeitsDimension(SCHWACH);
    expect(d.aktiv, "2 sur 7 : on ne departage pas").toBe(false);
    expect(d.mitDaten).toBe(2);
    expect(d.gesamt).toBe(7);
    expect(d.text, "un silence sans motif serait pire").toBeTruthy();
  });

  it("F2 · couverture ≥ 50 % → dimension active", () => {
    const d = zuverlaessigkeitsDimension(STARK);
    expect(d.aktiv).toBe(true);
    expect(d.mitDaten).toBe(3);
    expect(d.gesamt).toBe(4);
    expect(ABDECKUNG_SCHWELLE).toBe(0.5);
  });

  it("F3 · active : un candidat sans événement prend la MÉDIANE, jamais 100", () => {
    const d = zuverlaessigkeitsDimension(STARK);
    const inconnu = d.werte.get("d");
    expect(inconnu.unbekannt, "il est marque comme inconnu").toBe(true);
    // mediane de {95, 85, 75} = 85 — surtout PAS 100
    expect(inconnu.wert).toBe(85);
    expect(inconnu.wert).not.toBe(100);
    // et les autres gardent leur vraie note
    expect(d.werte.get("a").wert).toBe(95);
    expect(d.werte.get("a").unbekannt).toBe(false);
  });

  it("F4 · GARDE G2 — ne rien savoir ne bat plus un dossier documenté", () => {
    // U2.2/F5 mesurait : inconnu 100 -> 40 pts, documente 95 -> 38 pts.
    // Ne rien savoir rapportait 2 points de PLUS. Ici, ce doit etre faux.
    const d = zuverlaessigkeitsDimension(STARK);
    const inconnu = notenBeitrag(d.werte.get("d").wert);      // mediane 85 -> 34
    const documenteBon = notenBeitrag(d.werte.get("a").wert); // 95 -> 38
    expect(inconnu).toBeLessThan(documenteBon);

    // et il ne bat pas non plus le PIRE dossier documente par le seul fait
    // d'etre inconnu : il se place AU MILIEU du groupe, ce qui est la seule
    // position honnete quand on ne sait pas.
    const documenteMauvais = notenBeitrag(d.werte.get("c").wert); // 75 -> 30
    expect(inconnu).toBeGreaterThan(documenteMauvais);
    expect(inconnu).toBeLessThan(documenteBon);
  });

  it("F5 · le motif compte en NOMBRES, jamais en pourcentage", () => {
    const d = zuverlaessigkeitsDimension(SCHWACH);
    expect(JSON.stringify(d)).not.toContain("%");
    expect(d.ohneDaten).toBe(5);
    expect(d.gesamt).toBe(7);
    // « fuer 5 von 7 Kandidaten keine Daten » se compose de ces deux nombres
    expect(Number.isInteger(d.ohneDaten) && Number.isInteger(d.gesamt)).toBe(true);
  });

  it("F6 · cas limites", () => {
    // aucun candidat : rien a comparer, dimension eteinte, pas d'exception
    const leer = zuverlaessigkeitsDimension([]);
    expect(leer.aktiv).toBe(false);
    expect(leer.gesamt).toBe(0);

    // tous documentes : active, aucun inconnu
    const alle = zuverlaessigkeitsDimension([
      { maId: "x", ereignisse: [ev(-5)] }, { maId: "y", ereignisse: [ev(-10)] },
    ]);
    expect(alle.aktiv).toBe(true);
    expect([...alle.werte.values()].every((v) => !v.unbekannt)).toBe(true);

    // un seul candidat documente : couverture 1/1, mais rien a departager —
    // la dimension reste active, elle ne sert simplement a rien.
    const einer = zuverlaessigkeitsDimension([{ maId: "z", ereignisse: [ev(-5)] }]);
    expect(einer.aktiv).toBe(true);
    expect(einer.werte.get("z").wert).toBe(95);
  });
});
