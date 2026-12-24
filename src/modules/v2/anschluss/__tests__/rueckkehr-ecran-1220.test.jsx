// ============================================================
//  V2 · concept:v2_rueckkehr_ecran_1220 (C3 ordre n°70, lot 3, 20.12.2026) — concept 16.2 l. 1219 (capacités par intervalle,
//  disponibilité après restitution), 16.3 l. 1234 (temps de remise en service), 16.7 l. 1270 (date de réemploi).
//  ① clé AN : rueckkehrErkennen, mitRueckkehr et slotBelegung ont enfin un appelant, sur les données réelles :
//     un véhicule réparé redevient disponible dans l'entrée du moteur à sa date de réemploi ; le matériel dehors revient au
//     Lager après contrôle et transport ; le pic par article sur la semaine ; la Lage le montre (dates TT.MM.JJJJ, aucun id,
//     aucune personne) ; données absentes → « nicht gelesen » ;
//  ② clé AUS (absente, « aus », « AN », « », lecteur qui lève) : la référence = le même calcul / le même écran, clé ABSENTE,
//     dans le même processus (aucun git, aucun fichier) ; égalité À L'OCTET ; identité (toBe) des entrées ; contre-épreuves.
//  Aucune écriture : calcul pur. Données INVENTÉES (_echtWelt.js + Fuhrpark et Material de banc).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { lauf, echterPlan, echterVergleich, echteKrise, _laufLeeren } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { V2_RUECKKEHR_SCHALTER } from "../../ressourcen/rueckkehr.js";
import { V2_RUECKKEHR_ECRAN, rueckkehrEcranAn, rueckkehrLage, weltMitRueckkehr, kapazitaetJeArtikel, rueckkehrErkannt } from "../rueckkehrEcht1220.js";
import { rueckkehrDazu, rueckkehrBlock } from "../../ansicht/lage/RueckkehrBlock.jsx";
import { LageVollAnsicht } from "../../ansicht/lage/V2LageVoll.jsx";
import { tagSegment } from "../../kern/zeit.js";

const K = V2_RUECKKEHR_ECRAN;
const H = "2026-12-16";
const opt = { heute: H };
const RK = { [V2_RUECKKEHR_SCHALTER]: "an" };   // la clé de détection (an en prod)
const AUS = [{ [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
const karte = (k) => schalterLeserSetzen(() => k);
const WIRFT = () => schalterLeserSetzen(() => { throw new Error("x"); });

const FUHRPARK = (ereignisse = [{ id: "P1", fahrzeugId: "F1", typ: "panne", panneStatus: "erledigt" }]) => ({
  fahrzeuge: [
    { id: "F1", kennzeichen: "XX-1", status: "werkstatt", sitze: 5, tuevBis: "2027-06-30", panneWerkstatt: { panneId: "P1" } },
    { id: "F2", kennzeichen: "", status: "werkstatt", sitze: 5, tuevBis: "2027-06-30" },
    { id: "F3", kennzeichen: "XX-3", status: "verfuegbar", sitze: 5, tuevBis: "2027-06-30" },
  ],
  zuordnungen: [{ id: "z1", fahrzeugId: "F3", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }],
  ...(ereignisse ? { ereignisse } : {}),
});
const MATERIAL = { inventar: [{ id: "A1", name: "Funkgerät", bestand: 4 }, { id: "A2", name: "", bestand: 1 }], bewegungen: [] };
const zeile = (dateIso, baustelle, menge, artikelId = "A1") => ({ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso, name: "Funkgerät", menge, artikelId, baustelle });
const WERKZEUGE = {
  materialVerlauf: () => [zeile("2026-12-16", "Nord", 2), zeile("2026-12-17", "Nord", 2), zeile("2026-12-18", "Süd", 3)],
  artikelStand: (a) => (a.id === "A1" ? { imLager: 2, jeBaustelle: { Nord: 2 }, defekt: 0, bestand: 4 } : { imLager: 0, jeBaustelle: { Ost: 1 }, defekt: 0, bestand: 1 }),
  fahrzeugNutzungssperre: () => null,
};
const voll = (o = {}) => echtStand({ fuhrpark: FUHRPARK(), material: MATERIAL, ...o });
const echt = (o = {}) => ({ verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "2026-12-16", kopf: null, quellen: { Wochenplan: "gelesen" }, ...o });
const bild = (k, quelle) => { karte(k); return r(h(LageVollAnsicht, { heute: H, kette: null, quelle })); };
const teil = (k, f) => { karte(k); return r(h(Fragment, null, f())); };
const alles = (S) => { const l = lauf(S, opt); return JSON.stringify({ g: l.g, welt: l.welt, pruef: l.pruef, lage: v2Lage(S, opt), plan: echterPlan(S, opt), vergleich: echterVergleich(S, opt), krise: echteKrise(S, opt) }); };

beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); v2WerkzeugeSetzen(WERKZEUGE); karte({}); });
afterEach(() => { schalterLeserSetzen(null); _werkzeugeLeeren(); _laufLeeren(); });

describe("① clé AN : retour, date de réemploi, capacité par intervalle, sur les données réelles", () => {
  it("clé concept:v2_rueckkehr_ecran_1220, AUS par défaut", () => {
    expect(K).toBe("concept:v2_rueckkehr_ecran_1220");
    expect(rueckkehrEcranAn()).toBe(false);
    for (const k of AUS) { karte(k); expect(rueckkehrEcranAn()).toBe(false); }
    WIRFT(); expect(rueckkehrEcranAn()).toBe(false);
    karte({ [K]: "an" }); expect(rueckkehrEcranAn()).toBe(true);
  });
  it("la Lage : véhicule réparé (date de réemploi), véhicule sans retour lu, matériel de retour, pic par article", () => {
    karte({ ...RK, [K]: "an" });
    const rk = v2Lage(voll(), opt).rueckkehr;
    expect(rk.fahrzeuge).toEqual({ gelesen: true, zeilen: [
      { ab: expect.any(Number), text: "XX-1: wieder einsatzbereit ab 16.12.2026 (Reparatur erledigt, Zustand vor Fahrtantritt prüfen)" },
    ], offen: { satz: "1 Fahrzeug steht in der Werkstatt, ohne Tag der Rückkehr. Der Fuhrpark trägt die Reparatur als erledigt ein.", zeilen: ["ein Fahrzeug"] } });   // LAGE KLAR 23.12 : une cause = une ligne, la liste derrière
    expect(rk.material).toEqual({ gelesen: true, zeilen: [
      { ab: expect.any(Number), text: "2 × Funkgerät von Baustelle Nord: wieder verfügbar ab 19.12.2026 (nach Kontrolle und Transport)" },
    ], offen: { satz: "1 Artikel liegt noch auf 1 Baustelle und ist dort ab heute nicht mehr eingeplant. Das Material-Team holt ihn zurück und trägt die Rückgabe ein.", zeilen: ["1 × ein Artikel auf Baustelle Ost"] } });
    // Nord 16.–17. (2), fin du séjour + 1 jour de contrôle/transport chevauche Süd le 18. (3) : 5 pièces pour 4
    expect(rk.kapazitaet).toEqual({ gelesen: true, zeilen: [
      { name: "Funkgerät", kapazitaet: 4, spitze: 5, ueber: 1, text: "Funkgerät: 5 gleichzeitig gebraucht, 4 im Bestand – 1 fehlt (Kontrolle und Transport eingerechnet)" },
    ] });
    const j = JSON.stringify(rk);
    for (const id of ["F1", "F2", "F3", "P1", "A1", "A2", "e05"]) expect(j).not.toContain(`"${id}"`);
    expect(j).not.toMatch(/\d{4}-\d{2}-\d{2}|wieder da|Abwesen/);
  });
  it("les entrées des moteurs : le véhicule réparé et les pièces de retour sont disponibles à leur date (copie, rien d'écrit)", () => {
    const S = voll(); const vor = JSON.stringify(S);
    karte({ ...RK, [K]: "an" });
    const l = lauf(S, opt);
    const f1 = l.welt.fahrzeug.fahrzeuge.find((f) => f.eigenschaften && f.eigenschaften.rueckkehr);
    expect(f1.eigenschaften.status).toBe("verfuegbar");
    expect(f1.verfuegbar[0].von).toBe(f1.eigenschaften.rueckkehr.ab);
    const a1 = l.welt.material.artikel.find((a) => a.name === "Funkgerät");
    expect(a1.imLager).toBe(4);
    expect(a1.rueckkehr).toEqual([{ ab: expect.any(Number), menge: 2, von: "Nord" }]);
    expect(l.welt.material.reservierungen.some((x) => /^rueckkehr:/.test(x.engagementId))).toBe(true);
    expect(JSON.stringify(S)).toBe(vor);
  });
  it("données absentes → « nicht gelesen », jamais 0 inventé", () => {
    karte({ ...RK, [K]: "an" });
    const ohneEreignisse = v2Lage(voll({ fuhrpark: FUHRPARK(null) }), opt).rueckkehr;
    expect(ohneEreignisse.fahrzeuge).toEqual({ gelesen: false, zeilen: [] });
    _laufLeeren();
    const ohneMaterial = v2Lage(echtStand(), opt).rueckkehr;
    expect(ohneMaterial).toEqual({ fahrzeuge: { gelesen: false, zeilen: [] }, material: { gelesen: false, zeilen: [] }, kapazitaet: { gelesen: false, zeilen: [] } });
    karte({ [K]: "an" }); _laufLeeren();   // la clé de détection éteinte : rien n'est lu
    const rk = v2Lage(voll(), opt).rueckkehr;
    expect(rk.fahrzeuge.gelesen).toBe(false);
    expect(rk.material.gelesen).toBe(false);
    expect(rueckkehrErkannt({ welt: {} }, {}, "")).toBe(null);
    expect(kapazitaetJeArtikel({ artikel: [{ id: "A1", name: "X", bestand: null }], reservierungen: [{ artikelId: "A1", menge: 1, segment: tagSegment("2026-12-15"), baustelle: "N" }] }, "2026-12-14", "2026-12-20"))
      .toEqual([{ name: "X", kapazitaet: null, spitze: null, ueber: null, text: "X: Bestand nicht gelesen" }]);
    expect(kapazitaetJeArtikel(null, "2026-12-14", "2026-12-20")).toBe(null);
  });
  it("l'écran : le bloc « Rückkehr und Kapazität » ; rien lu → « nicht gelesen » ; copie → rien ; aucun id ni date ISO", () => {
    karte({ ...RK, [K]: "an" });
    const rk = v2Lage(voll(), opt).rueckkehr;
    const html = bild({ [K]: "an" }, echt({ rueckkehr: rk }));
    expect(html).toContain("<h3>Rückkehr und Kapazität</h3>");
    expect(html).toContain("<li>XX-1: wieder einsatzbereit ab 16.12.2026 (Reparatur erledigt, Zustand vor Fahrtantritt prüfen)</li>");
    expect(html).toContain("<li>2 × Funkgerät von Baustelle Nord: wieder verfügbar ab 19.12.2026 (nach Kontrolle und Transport)</li>");
    expect(html).toContain("Funkgerät: 5 gleichzeitig gebraucht, 4 im Bestand – 1 fehlt (Kontrolle und Transport eingerechnet)");
    const block = html.slice(html.indexOf("<h3>Rückkehr und Kapazität</h3>"), html.indexOf("<h3>Kette der Stunde</h3>"));
    expect(block.length).toBeGreaterThan(100);
    expect(block).not.toMatch(/F1|F2|F3|P1|A1|A2|e05|\d{4}-\d{2}-\d{2}/);   // le bloc du lot : aucun id, aucune date ISO
    const leer = teil({ [K]: "an" }, () => rueckkehrBlock(echt({ rueckkehr: null })));
    expect(leer.match(/kein Stand vor\./g)).toHaveLength(1);   // trois sources tombées : une phrase
    expect(teil({ [K]: "an" }, () => rueckkehrBlock(echt({ rueckkehr: rk, kopie: true })))).toBe("");
    karte({ [K]: "an" });
    expect(rueckkehrDazu({ rueckkehr: rk })).toEqual({ rueckkehr: rk });
    expect(rueckkehrDazu({})).toEqual({ rueckkehr: null });
  });
});

describe("② clé AUS = la référence (clé ABSENTE), à l'octet", () => {
  const ref = (f) => { karte(RK); _laufLeeren(); return f(); };
  const unter = (k, f) => { karte({ ...RK, ...k }); _laufLeeren(); return f(); };
  it("lauf, v2Lage, Wochenplan, Vergleich, Krise : AUS = référence (avec et sans données de retour)", () => {
    for (const S of [() => voll(), () => echtStand(), () => voll({ fuhrpark: FUHRPARK(null) })]) {
      const R = ref(() => alles(S()));
      for (const k of AUS) expect(unter(k, () => alles(S()))).toBe(R);
      WIRFT(); _laufLeeren();
      expect(alles(S())).toBe(R);   // lecteur de clés qui lève
    }
  });
  it("identité : AUS → weltMitRueckkehr rend l'objet lui-même ; rueckkehrLage null ; aides vides", () => {
    const w = { engagements: [], fahrzeug: { fahrzeuge: [] }, material: { artikel: [] } };
    for (const k of [{}, ...AUS]) {
      karte({ ...RK, ...k });
      expect(weltMitRueckkehr(w, { welt: {} }, voll(), H)).toBe(w);
      expect(rueckkehrLage({ a: { welt: {} } }, voll(), H)).toBe(null);
      expect(rueckkehrDazu({ rueckkehr: { x: 1 } })).toEqual({});
      expect(rueckkehrBlock(echt({ rueckkehr: { x: 1 } }))).toBe(null);
    }
  });
  it("l'écran (LageVollAnsicht) : AUS = référence à l'octet, même si la source portait un retour", () => {
    karte({ ...RK, [K]: "an" });
    const rk = v2Lage(voll(), opt).rueckkehr;
    const R = bild(RK, echt());
    for (const k of AUS) {
      expect(bild({ ...RK, ...k }, echt())).toBe(R);
      expect(bild({ ...RK, ...k }, echt({ ...rueckkehrDazu({ rueckkehr: rk }) }))).toBe(R);
    }
  });
  it("contre-épreuves : AN ≠ référence ; un octet changé rougit", () => {
    const R = ref(() => alles(voll()));
    expect(unter({ [K]: "an" }, () => alles(voll()))).not.toBe(R);
    expect(R + " ").not.toBe(R);
    expect(bild({ [K]: "an" }, echt())).not.toBe(bild({}, echt()));
  });
});
