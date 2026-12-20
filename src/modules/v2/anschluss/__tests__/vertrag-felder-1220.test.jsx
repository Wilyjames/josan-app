// ============================================================
//  V2 · concept:v2_vertrag_felder_1220 (C3 ordre n°70, lot 1, 20.12.2026) — concept 16.2 l. 1217 + 16.3 l. 1233 :
//  l'identité stable du besoin, le volume ferme, la période, la validité et la nature de la source, lus dans ce que l'app
//  porte DÉJÀ (Wochenplan : clé du Kasten, Sollbesetzung ou « aus dem Plan », Fassung lue). Priorité, état commercial,
//  échéance : « nicht erfasst ». Projekte n'est jamais lu.
//  ① clé AN : le contrat « Engagement » reçoit les champs portés ; les autres restent manquants ; résumé sans nom ni id ;
//     données absentes → « nicht gelesen » ; la ligne du volet Experte de la Lage ;
//  ② clé AUS (absente, « aus », « AN », « ») : la référence = le même calcul / le même écran, clé ABSENTE, dans le même
//     processus (aucun git, aucun fichier) ; égalité À L'OCTET ; contre-épreuves (AN ≠ référence, un octet changé rougit).
//  Aucune écriture : le module est pur. Données INVENTÉES (_echtWelt.js).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { _laufLeeren, lauf } from "../echt.js";
import { v2Lage } from "../lage.js";
import { V2_VERTRAEGE_ECHT, V2_VERTRAG_FELDER, vertragFelderAn, lageVertrag, engagementAlsVertrag, NICHT_ERFASST } from "../vertragEcht.js";
import { vertragFelderDazu, vertragFelderZeile } from "../../ansicht/lage/VertragFelder.jsx";
import { LageVollAnsicht } from "../../ansicht/lage/V2LageVoll.jsx";

const K = V2_VERTRAG_FELDER;
const HEUTE = "2026-12-15";
const AUS = [{ [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
const karte = (k) => schalterLeserSetzen(() => k);
const MIT = (k = {}) => ({ [V2_VERTRAEGE_ECHT]: "an", ...k });
beforeEach(() => { _laufLeeren(); karte({}); });
afterEach(() => schalterLeserSetzen(null));

const E1 = { engagementId: "w|0|1", baustelle: "Nord", segment: { von: 0, bis: 60 }, posten: [{ funktion: "SIPO", anzahl: 2, pflicht: true }, { funktion: "SAKRA", anzahl: 1, pflicht: true }] };
const E2 = { engagementId: "w|1|1", baustelle: "Süd", segment: { von: 0, bis: 60 }, posten: [{ funktion: "SIPO", anzahl: 1, pflicht: true }] };
const E3 = { engagementId: "w|2|1", baustelle: "Ost", segment: { von: 0, bis: 60 }, posten: [{ funktion: "SIPO" }] };   // sans nombre : pas de volume
const L = (o = {}) => ({ a: { welt: { engagements: [E1, E2, E3] }, stand: [{ quelle: "Wochenplan", stand: "gelesen", herkunft: "x", version: "f1" }],
  eingabe: { hinweise: [{ code: "BEDARF_AUS_PLAN", engagementId: "w|1|1" }, { code: "UHRZEIT_FEHLT", engagementId: "w|0|1" }] }, ...o }, woche: null });
const echt = (o = {}) => ({ verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "2026-12-15", kopf: null, quellen: { Wochenplan: "gelesen" }, ...o });
const bild = (k, quelle) => { karte(k); return r(h(LageVollAnsicht, { heute: HEUTE, kette: null, quelle })); };
const teil = (k, f) => { karte(k); return r(h(Fragment, null, f())); };

describe("① clé AN : les champs du besoin, lus, jamais inventés", () => {
  it("clé concept:v2_vertrag_felder_1220, AUS par défaut", () => {
    expect(K).toBe("concept:v2_vertrag_felder_1220");
    expect(vertragFelderAn()).toBe(false);
    for (const k of AUS) { karte(k); expect(vertragFelderAn()).toBe(false); }
    karte({ [K]: "an" }); expect(vertragFelderAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(vertragFelderAn()).toBe(false);
  });
  it("un engagement : identité stable, volume ferme en personnes, nature de la source, validité ; rien d'autre", () => {
    const k = { ausPlan: new Set(["w|1|1"]), fassung: "f1" };
    expect(engagementAlsVertrag(E1, k)).toEqual({ id: "w|0|1", baustelle: "Nord", segment: { von: 0, bis: 60 }, posten: ["SIPO", "SAKRA"],
      nachfrage: "w|0|1", einheit: "Personen", volumenFest: 3, quelleArt: "Sollbesetzung", gueltig: "f1" });
    expect(engagementAlsVertrag(E2, k)).toMatchObject({ volumenFest: 1, quelleArt: "aus dem Plan" });
    const v3 = engagementAlsVertrag(E3, { ausPlan: null, fassung: null });
    expect(v3).toEqual({ id: "w|2|1", baustelle: "Ost", segment: { von: 0, bis: 60 }, posten: ["SIPO"], nachfrage: "w|2|1" });
    for (const f of ["prioritaet", "kommerziell", "frist", "projekt", "volumenErkundung"]) expect(engagementAlsVertrag(E1, k)).not.toHaveProperty(f);
  });
  it("lageVertrag : les manques réels restent comptés (priorité, état commercial, échéance, projet) ; le résumé en une phrase", () => {
    karte({ [K]: "an" });
    const v = lageVertrag(L());
    expect(v.engagement.geprueft).toBe(3);
    for (const f of ["prioritaet", "kommerziell", "frist", "projekt"]) expect(v.engagement.fehlt[f], f).toBe(3);
    expect(v.engagement.fehlt.nachfrage || 0).toBe(0);
    expect(v.engagement.fehlt.einheit).toBe(1);
    expect(v.engagement.fehlt.volumen).toBe(1);
    expect(v.bedarf).toEqual({ bedarfe: 3, mitKennung: 3, volumenFest: 4, mitVolumen: 2, sollbesetzung: 2, ausPlan: 1, fassungGelesen: true, nichtErfasst: [...NICHT_ERFASST],
      text: "Bedarfe 16.3: 3 Einsätze · Bedarf mit fester Kennung: 3 von 3 · fester Umfang: 4 Personen (2 von 3) · Zeitraum: 3 von 3 · Herkunft: 2 Sollbesetzung · 1 aus dem Plan · Gültig für die gelesene Fassung des Wochenplans · Priorität, kaufmännischer Stand, Frist: nicht erfasst" });
  });
  it("données absentes → « nicht gelesen » (jamais 0 inventé)", () => {
    karte({ [K]: "an" });
    expect(lageVertrag(null)).toEqual({ engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen", bedarf: null });
    const b = lageVertrag(L({ stand: [], eingabe: {} })).bedarf;
    expect(b).toMatchObject({ sollbesetzung: null, ausPlan: null, fassungGelesen: false });
    expect(b.text).toContain("Herkunft: nicht gelesen");
    expect(b.text).toContain("Gültigkeit: nicht gelesen");
    const ohneZahl = lageVertrag(L({ welt: { engagements: [E3] } })).bedarf;
    expect(ohneZahl.volumenFest).toBe(null);
    expect(ohneZahl.text).toContain("fester Umfang: nicht gelesen");
  });
  it("sur la semaine réelle (v2Lage) : chaque engagement a son identité stable ; aucun nom, aucun id de personne, aucun montant", () => {
    karte(MIT({ [K]: "an" }));
    const s = echtStand();
    const lage = v2Lage(s, { heute: HEUTE });
    const l = lauf(s, { heute: HEUTE });
    expect(lage.vertrag.bedarf.bedarfe).toBe(l.woche.size);
    expect(lage.vertrag.bedarf.mitKennung).toBe(l.woche.size);
    expect(lage.vertrag.engagement.fehlt.nachfrage || 0).toBe(0);
    const j = JSON.stringify(lage.vertrag.bedarf);
    for (const [name, id] of PERSONEN) { expect(j).not.toContain(name); expect(j).not.toContain(`"${id}"`); }
    expect(j).not.toMatch(/€|EUR|betrag|kosten|projekt/i);
    expect(lage.vertrag.bedarf.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("la ligne du volet Experte : le résumé ; résumé absent → « nicht gelesen » ; copie ou simulation → rien", () => {
    const bedarf16 = { text: "Bedarfe 16.3: 2 Einsätze · Priorität, kaufmännischer Stand, Frist: nicht erfasst" };
    expect(teil({ [K]: "an" }, () => vertragFelderZeile(echt({ bedarf16 })))).toBe('<p class="v2e-leise" data-v2l-bedarf="">Bedarfe 16.3: 2 Einsätze · Priorität, kaufmännischer Stand, Frist: nicht erfasst</p>');
    expect(teil({ [K]: "an" }, () => vertragFelderZeile(echt({ bedarf16: null })))).toBe('<p class="v2e-leise" data-v2l-bedarf="">Bedarfe 16.3: nicht gelesen</p>');
    expect(teil({ [K]: "an" }, () => vertragFelderZeile(echt({ bedarf16, kopie: true })))).toBe("");
    const html = bild({ [K]: "an" }, echt({ bedarf16 }));
    expect(html).toContain('data-v2l-bedarf="">Bedarfe 16.3: 2 Einsätze');
    karte({ [K]: "an" });
    expect(vertragFelderDazu({ vertrag: { bedarf: bedarf16 } })).toEqual({ bedarf16 });
    expect(vertragFelderDazu({})).toEqual({ bedarf16: null });
  });
});

describe("② clé AUS = la référence (clé ABSENTE), à l'octet", () => {
  const ref = (f) => { karte({}); _laufLeeren(); return f(); };
  const unter = (k, f) => { karte(k); _laufLeeren(); return f(); };
  it("lageVertrag et engagementAlsVertrag : AUS = référence (JSON identique, champs et ordre)", () => {
    for (const fall of [() => lageVertrag(L()), () => lageVertrag(null), () => lageVertrag(L({ stand: [], eingabe: {} })), () => engagementAlsVertrag(E1), () => [E1, E2, E3].map((e) => engagementAlsVertrag(e))]) {
      const R = JSON.stringify(ref(fall));
      for (const k of AUS) expect(JSON.stringify(unter(k, fall))).toBe(R);
      schalterLeserSetzen(() => { throw new Error("x"); }); _laufLeeren();
      expect(JSON.stringify(fall())).toBe(R);   // un lecteur de clés qui lève : la référence
    }
  });
  it("v2Lage sur la semaine réelle (clé vertraege_echt AN, hôte en prod) : AUS = référence à l'octet", () => {
    const s = echtStand();
    const R = JSON.stringify(ref(() => { karte(MIT()); return v2Lage(s, { heute: HEUTE }); }));
    for (const k of AUS) expect(JSON.stringify(unter(MIT(k), () => v2Lage(s, { heute: HEUTE })))).toBe(R);
  });
  it("l'écran (LageVollAnsicht) : AUS = référence à l'octet, même si la source portait un résumé", () => {
    const q = echt();
    const R = bild({}, q);
    for (const k of AUS) {
      expect(bild(k, q)).toBe(R);
      karte(k);
      expect(bild(k, { ...q, ...vertragFelderDazu({ vertrag: { bedarf: { text: "x" } } }) })).toBe(R);
      expect(vertragFelderZeile(echt({ bedarf16: { text: "x" } }))).toBe(null);
      expect(Object.keys(vertragFelderDazu({ vertrag: { bedarf: { text: "x" } } }))).toEqual([]);
    }
  });
  it("contre-épreuves : AN ≠ référence ; un octet changé rougit", () => {
    const R = bild({}, echt());
    expect(bild({ [K]: "an" }, echt())).not.toBe(R);
    expect(R + " ").not.toBe(R);
    const Rv = JSON.stringify(ref(() => lageVertrag(L())));
    expect(JSON.stringify(unter({ [K]: "an" }, () => lageVertrag(L())))).not.toBe(Rv);
  });
});
