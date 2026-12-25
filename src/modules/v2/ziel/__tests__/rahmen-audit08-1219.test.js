// V2 · ZIEL · C2-AUDIT-08 — écarts du chapitre 08 comblés (concept 8.1, concept 8.2, concept 8.3). Données fictives du ch. 09.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { schichtSegment, nacht } from "../../kern/index.js";
import { zielSuche } from "../varianten.js";
import { gewinnRechnen } from "../gewinn.js";
import { betraegeFuer, reserveSollPruefen, aenderungsLast, erwerbWirkung, SCHALTER_RAHMEN, BETRAEGE_STANDARD, RESERVE_SOLL_STANDARD, VERBORGEN } from "../rahmen.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const tief = (o) => { if (o && typeof o === "object") { Object.freeze(o); Object.values(o).forEach(tief); } return o; };
const r = zielSuche(mandat09(), tief(zustand09()));
const euroIn = (o) => JSON.stringify(o).match(/\d\s?€/g) || [];

describe("concept 8.1 · Destinataires : qui voit les montants", () => {
  it("Geschäftsführung (défaut) : le même objet, montants visibles", () => {
    expect(BETRAEGE_STANDARD).toEqual(["chefin", "master"]);
    expect(betraegeFuer(r, { rolle: "chefin" })).toBe(r);
    expect(r.referenz.kosten.text).toBe("320 €");
  });
  it("profil non autorisé : aucun montant, ni nombre ni texte ; couverture et variantes inchangées", () => {
    const m = betraegeFuer(r, { rolle: "disponent" });
    expect(m).not.toBe(r);
    expect(m.betraegeVerborgen).toBe(true);
    expect(euroIn(m)).toEqual([]);
    expect(m.referenz.kosten.summe).toBe(null);
    expect(m.referenz.kosten.text).toBe(VERBORGEN);
    expect(m.sparsam.mehrGegenReferenz).toEqual({ betrag: null, text: VERBORGEN });
    expect(m.varianten.map((v) => v.key)).toEqual(r.varianten.map((v) => v.key));
    expect(m.sparsam.volumen).toEqual(r.sparsam.volumen);
    expect(r.referenz.kosten.text).toBe("320 €");           // l'original n'est pas touché
  });
  it("liste du mandat (betraegeSehen) : elle remplace le défaut", () => {
    expect(betraegeFuer(r, { rolle: "disponent", betraegeSehen: ["disponent"] })).toBe(r);
    expect(betraegeFuer(r, { rolle: "chefin", betraegeSehen: ["disponent"] }).betraegeVerborgen).toBe(true);
  });
});

describe("concept 8.2 ④ · réserve définie par la direction", () => {
  it("défaut 1 (une solution de repli) ; chaque variante est jugée, l'ordre 8.2 reste", () => {
    const p = reserveSollPruefen(r);
    expect(RESERVE_SOLL_STANDARD).toBe(1);
    expect(p.soll).toBe(1);
    expect(p.zeilen.map((z) => z.key)).toEqual(r.varianten.map((v) => v.key));
    for (const z of p.zeilen) expect(z.unterSoll).toBe(z.reserve < 1);
  });
  it("une vorgabe plus haute que toutes les réserves : toutes signalées, avec la source « Vorgabe »", () => {
    const max = Math.max(...r.varianten.map((v) => v.reserve.length));
    const p = reserveSollPruefen(r, { reserveSoll: max + 1 });
    expect(p.unterSoll).toEqual(r.varianten.map((v) => v.key));
    expect(p.quelle).toBe("Vorgabe der Geschäftsführung");
    expect(p.hinweis).toMatch(/ausdrückliche Entscheidung/);
  });
  it("valeur invalide → défaut, jamais un champ vide", () => {
    expect(reserveSollPruefen(r, { reserveSoll: -3 }).soll).toBe(1);
  });
});

describe("concept 8.2 ⑥ · notifications et kilomètres", () => {
  it("référence = plan tenu : 0 personne à prévenir ; une variante qui ajoute C prévient ses nouvelles personnes", () => {
    const bestehend = r.referenz.zuteilungen.map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, rolle: z.rolle }));
    const l = aenderungsLast(r, { bestehend });
    const ref = l.zeilen.find((z) => z.key === "referenz");
    expect(ref.benachrichtigungen).toBe(0);
    const sp = l.zeilen.find((z) => z.key === "sparsam");
    expect(sp.personen).toEqual(["R-C", "S2"]);             // lits et véhicule ne sont pas des personnes
    expect(sp.kilometer).toBe("nicht gemessen");
    expect(sp.text).toBe("„Sparsam“: 2 Personen zu benachrichtigen · Kilometer nicht gemessen.");
  });
});

describe("concept 8.3 · effet d'une acquisition : heures rendues possibles et coût restant à instruire", () => {
  const seg = schichtSegment("2026-12-14", "22:00", "06:00");
  const e = { engagementId: "T", baustelle: "T", segment: seg, fest: false, posten: [{ funktion: "SI", anzahl: 2, pflicht: true }], betten: [{ nacht: "2026-12-15", anzahl: 1 }] };
  const p = (id) => ({ typ: "person", id, verfuegbar: [seg], eigenschaften: { funktionen: ["SI"], hebel: "intern", bestaetigt: true } });
  const bett = (k) => ({ typ: "bett", id: "Bett-T", verfuegbar: [nacht("2026-12-15").segment], eigenschaften: { hebel: "bett_zukauf", bestaetigt: false, ...(k ? { kosten: k } : {}) } });
  const o = (k) => ({ mandat: { ziel: { neue: ["T"] }, geschuetzt: [] }, zustand: { engagements: [e], ressourcen: [p("X"), p("Y")], quellen: {} },
    aktionen: [{ id: "bett", label: "Bett besorgen", ressourcen: [bett(k)] }] });
  it("même gain que gewinnRechnen (+16 Std.) ; sans prix : « nicht gemessen, noch zu prüfen »", () => {
    const w = erwerbWirkung(o(null));
    expect(w.einzeln[0].gewinn).toBe(gewinnRechnen(o(null)).einzeln[0].gewinn);
    expect(w.einzeln[0].gewinn).toBe(16 * 60);
    expect(w.einzeln[0].kosten).toEqual({ betrag: null, quellen: [], vollstaendig: false, text: "Kosten nicht gemessen, noch zu prüfen" });
  });
  it("prix avec sa source : montant et source", () => {
    const w = erwerbWirkung(o({ betrag: 55, quelle: "Testdaten" }));
    expect(w.einzeln[0].kosten.text).toBe("55 € (Quelle: Testdaten)");
    expect(w.einzeln[0].text).toBe("Bett besorgen: 16 Std. mehr Dienst · 55 € (Quelle: Testdaten)");
  });
});

// RÉÉPINGLÉ (V2, 19.12, sur la prod 3da90656fb + l'essai 99059646f0) : depuis C2-INVERSE-REEL (3809d328b4, #163), deux
// fichiers de ansicht/inverse lisent rahmen.js, sous leur propre clé concept:v2_inverse_reel_1219 (AUS) : la liste EXACTE des
// importeurs et des noms importés est épinglée ; tout autre importeur, ou tout autre nom, est rouge (rien n'est assoupli).
const IMPORTEURE_ERLAUBT = Object.freeze({
  "modules/planspiel1215/host/wirtschaftGeld1222.js": ["BETRAEGE_STANDARD", "betraegeFuer"],   // 22.12 M.7 : planspiel:wirtschaft_1222 et planspiel:innen_modell_1222 AUS
  "modules/v2/ansicht/inverse/reelSchalter.js": ["BETRAEGE_STANDARD"],
  "modules/v2/ansicht/inverse/reelWelt.js": ["BETRAEGE_STANDARD", "betraegeFuer"],
  "modules/zielPlan1224/dreiPlaene.js": ["betraegeFuer"],   // ZWILLING-SMART-4, 24.12 : zwilling:ziel_drei_plaene_1224 AUS (« Ein Ziel, drei Pläne » : les montants seulement pour qui les voit)
  "modules/v2/ansicht/tafelZusatz/rahmenTafel.js": ["RESERVE_SOLL_STANDARD", "aenderungsLast", "erwerbWirkung", "reserveSollPruefen"],   // 80cd546ff22 (train 6, K-CONCEPT-TAFEL T3) : concept:v2_reserve_soll_1220 AUS
});
describe("clé AUS : rahmen.js n'est importé que par ses bancs et les deux lecteurs nommés d'inverse-reel", () => {
  it("clé et liste exacte des importeurs dans src, avec les noms importés", () => {
    expect(SCHALTER_RAHMEN).toBe("concept:v2_ziel_rahmen_1219");
    const SRC = resolve(__dirname, "../../../..");
    const alle = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? (n === "node_modules" ? [] : alle(f)) : /\.(m?jsx?)$/.test(n) ? [f] : []; });
    const importeure = alle(SRC).filter((f) => !f.includes("__tests__") && !f.endsWith("/ziel/rahmen.js") && /ziel\/rahmen(\.js)?["']|\.\/rahmen(\.js)?["']/.test(readFileSync(f, "utf8")));
    expect(importeure.map((f) => f.slice(SRC.length + 1)).sort()).toEqual(Object.keys(IMPORTEURE_ERLAUBT).sort());
    for (const [f, namen] of Object.entries(IMPORTEURE_ERLAUBT)) {
      const s = readFileSync(join(SRC, f), "utf8");
      const zeilen = [...s.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']*ziel\/rahmen(?:\.js)?)["']/g)];
      expect(zeilen.length, f).toBe(1);
      expect(zeilen[0][1].split(",").map((x) => x.trim()).filter(Boolean).sort(), f).toEqual([...namen].sort());
      expect(s, f).not.toMatch(/import\(\s*["'][^"']*ziel\/rahmen/);   // aucun import dynamique en plus
    }
    // 19.12 (COORD 04:05Z) : le lot inverse-reel (concept:v2_inverse_reel_1219, AUS) lit betraegeFuer / BETRAEGE_STANDARD.
    //  Seuls ces deux fichiers, joints SEULEMENT par l'écran InverseEcht.jsx, qui ne rend rien sans sa clé : AUS → app identique.
    const INVERSE = ["src/modules/v2/ansicht/inverse/reelSchalter.js", "src/modules/v2/ansicht/inverse/reelWelt.js"];
    const rel = (f) => f.slice(SRC.length - "src".length);
    const TAFEL = ["src/modules/v2/ansicht/tafelZusatz/rahmenTafel.js"];   // 80cd546ff22 (train 6) : concept:v2_reserve_soll_1220 AUS — LISTE EXACTE
    expect(importeure.map(rel).sort()).toEqual([...INVERSE, ...TAFEL, "src/modules/planspiel1215/host/wirtschaftGeld1222.js", "src/modules/zielPlan1224/dreiPlaene.js"].sort());
    const vonInverse = alle(SRC).filter((f) => !f.includes("__tests__") && /inverse\/reel(Schalter|Welt)(\.js)?["']|\.\/reel(Schalter|Welt)(\.js)?["']/.test(readFileSync(f, "utf8"))).map(rel).sort();
    expect(vonInverse).toEqual(["src/modules/planspiel1215/host/KonzeptInverse1221.jsx", "src/modules/planspiel1215/host/KonzeptKrise1221.jsx", "src/modules/planspiel1215/host/konzeptInverseModell1221.js", "src/modules/planspiel1215/host/konzeptKriseModell1221.js", "src/modules/planspiel1215/host/plan1222/ville-entscheidungen/verbessern.js", /* K10, 22.12 : planspiel:ville_entscheidungen_1222 (AUS : non chargé), strategieReal seul */ "src/modules/v2/ansicht/inverse/InverseEcht.jsx", /* JUMEAU-3, 24.12 : zwilling:ruhe_1224 (AUS : rien de plus au rendu), la carte « Ziel, Abstand, bester Schritt » lit zielEcht / strategieReal */ "src/modules/v2/ansicht/inverse/VergleichRuhe1224.jsx", "src/modules/v2/ansicht/inverse/reelWelt.js", /* ZWILLING-SMART-4, 24.12 : zwilling:ziel_drei_plaene_1224 (AUS : null), betraegeDarf et betragRolle */ "src/modules/zielPlan1224/ZielPlanHost.jsx", "src/modules/zielPlan1224/dreiPlaene.js", /* T4, 24.12 : le même calcul hors du fil, betraegeDarf seul */ "src/modules/zielPlan1224/hintergrund.js"]);   // + C2-PS-KONZEPT-KRISE P1 et P3 (21.12) : la crise et le jumeau inversé du Planspiel lisent zielEcht / strategieReal / betragRolle (clés planspiel:konzept_krise_1221, planspiel:konzept_inverse_1221 AUS)
    expect(readFileSync(join(SRC, "modules/v2/ansicht/inverse/InverseEcht.jsx"), "utf8")).toMatch(/v2InverseReelAn\(\)/);
  });
});
