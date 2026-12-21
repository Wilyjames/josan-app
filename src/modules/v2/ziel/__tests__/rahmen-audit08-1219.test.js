// V2 · ZIEL · C2-AUDIT-08 — écarts du chapitre 08 comblés (concept 8.1, concept 8.2, concept 8.3). Données fictives du ch. 09.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { schichtSegment, nacht } from "../../kern/index.js";
import { zielSuche } from "../varianten.js";
import { gewinnRechnen } from "../gewinn.js";
import { betraegeFuer, reserveSollPruefen, aenderungsLast, erwerbWirkung, SCHALTER_RAHMEN, BETRAEGE_STANDARD, RESERVE_SOLL_STANDARD, VERBORGEN } from "../rahmen.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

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
  "modules/v2/ansicht/inverse/reelSchalter.js": ["BETRAEGE_STANDARD"],
  "modules/v2/ansicht/inverse/reelWelt.js": ["BETRAEGE_STANDARD", "betraegeFuer"],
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
    expect(importeure.map(rel).sort()).toEqual([...INVERSE, ...TAFEL].sort());
    const vonInverse = alle(SRC).filter((f) => !f.includes("__tests__") && /inverse\/reel(Schalter|Welt)(\.js)?["']|\.\/reel(Schalter|Welt)(\.js)?["']/.test(readFileSync(f, "utf8"))).map(rel).sort();
    expect(vonInverse).toEqual(["src/modules/planspiel1215/host/KonzeptInverse1221.jsx", "src/modules/planspiel1215/host/KonzeptKrise1221.jsx", "src/modules/planspiel1215/host/konzeptInverseModell1221.js", "src/modules/planspiel1215/host/konzeptKriseModell1221.js", "src/modules/v2/ansicht/inverse/InverseEcht.jsx", "src/modules/v2/ansicht/inverse/reelWelt.js"]);   // + C2-PS-KONZEPT-KRISE P1 et P3 (21.12) : la crise et le jumeau inversé du Planspiel lisent zielEcht / strategieReal / betragRolle (clés planspiel:konzept_krise_1221, planspiel:konzept_inverse_1221 AUS)
    expect(readFileSync(join(SRC, "modules/v2/ansicht/inverse/InverseEcht.jsx"), "utf8")).toMatch(/v2InverseReelAn\(\)/);
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
