// V2 · ZIEL · C2-AUDIT-08 — écarts du chapitre 08 comblés (concept 8.1, concept 8.2, concept 8.3). Données fictives du ch. 09.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { schichtSegment, nacht } from "../../kern/index.js";
import { zielSuche } from "../varianten.js";
import { gewinnRechnen } from "../gewinn.js";
import { betraegeFuer, reserveSollPruefen, aenderungsLast, erwerbWirkung, SCHALTER_RAHMEN, BETRAEGE_STANDARD, RESERVE_SOLL_STANDARD, VERBORGEN } from "../rahmen.js";
import { zustand09, mandat09 } from "./_kapitel09.js";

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

// C2-RAHMEN-IMPORTEUR (I133, 19.12) : depuis C2-INVERSE-REEL, Ziel suchen auf dem echten Plan (inverse/reelSchalter.js,
// inverse/reelWelt.js, sous concept:v2_inverse_reel_1219) lit betraegeFuer / BETRAEGE_STANDARD ; ce sont les seuls importeurs.
// La clé concept:v2_ziel_rahmen_1219 elle-même n'est lue par aucun fichier de src : an ou AUS, l'app est identique à l'octet.
describe("clé AUS : rahmen.js importé seulement par Ziel suchen réel (clé inverse_reel), la clé ziel_rahmen lue nulle part", () => {
  it("clé, importeurs = inverse/reelSchalter.js et inverse/reelWelt.js, aucun lecteur de la clé", () => {
    expect(SCHALTER_RAHMEN).toBe("concept:v2_ziel_rahmen_1219");
    const SRC = resolve(__dirname, "../../../..");
    const alle = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? (n === "node_modules" ? [] : alle(f)) : /\.(m?jsx?)$/.test(n) ? [f] : []; });
    const importeure = alle(SRC).filter((f) => !f.includes("__tests__") && !f.endsWith("/ziel/rahmen.js") && /ziel\/rahmen(\.js)?["']|\.\/rahmen(\.js)?["']/.test(readFileSync(f, "utf8")));
    const rel = (f) => f.slice(SRC.length + 1).split("\\").join("/");
    expect(importeure.map(rel).sort()).toEqual(["modules/v2/ansicht/inverse/reelSchalter.js", "modules/v2/ansicht/inverse/reelWelt.js"]);
    for (const f of importeure) expect(readFileSync(f, "utf8"), rel(f)).not.toMatch(/SCHALTER_RAHMEN|v2_ziel_rahmen_1219/);
    expect(readFileSync(join(SRC, "modules/v2/ansicht/inverse/reelSchalter.js"), "utf8")).toMatch(/concept:v2_inverse_reel_1219/);
    const leser = alle(SRC).filter((f) => !f.includes("__tests__") && !f.endsWith("/ziel/rahmen.js") && /SCHALTER_RAHMEN|v2_ziel_rahmen_1219/.test(readFileSync(f, "utf8")));
    expect(leser.map(rel)).toEqual([]);
  });
});
