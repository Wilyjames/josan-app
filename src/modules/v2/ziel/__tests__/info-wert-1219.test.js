// ============================================================
//  K-INFO-WERT (compte 3, 19.12.2026) — infoWert.js sur l'exercice ENTIÈREMENT FICTIF du concept ch. 09 (_kapitel09.js).
//   ① ordre 8.2 (réserve d'abord) : « Robust » gagne ; chaque confirmation manquante départage : sans lit / location / R / SI
//     pour C → « Bestehende Zusagen halten » (16 Std. de moins) ; sans l'une des deux Verstärkungen → « Sparsam » ;
//   ② ordre choisi « Kosten vor Reserve » : « Sparsam » gagne ; la Verstärkung de A « ändert » (même variante, autre
//     composition), celle de B est « ohne Einfluss » ; la plus utile est classée d'abord (perte de volume) ;
//   ③ prix : un poste sans prix COMMUN aux deux premières ne les sépare pas ; un poste sans prix d'UN seul côté, oui —
//     « Preis nicht festgelegt », aucun prix inventé ;
//   ④ aucun identifiant de ressource dans les textes (rôle + site seulement) ; entrées non modifiées ; zielSuche inchangée ;
//     non lu → « nicht gelesen » ;
//   ⑤ clé AUS concept:v2_info_wert_1219 : aucun fichier de l'app n'importe infoWert.js (app identique) ; code pur ; fiche.
//  DONNÉES INVENTÉES (Testdaten du ch. 09).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { infoWert, infoWertAn, ressourceText, INFO_WERT_SCHALTER } from "../infoWert.js";
import { zielSuche } from "../varianten.js";
import { zustand09, mandat09 } from "./_kapitel09.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const istPaie = (rel) => PAIE_NAME.test(rel) || /lohn/i.test(rel);
//  RÈGLE COORD3 13:18Z (K-REVUE-2, refus léger sur K-INFO-WERT-ECHT) : 2 faux positifs « …lOhn… », liste FERMÉE par égalité EXACTE du
//  chemin relatif (rien d'autre). Sans elle, un import de infoWert.js dans l'un des deux échapperait au parcours de ⑤.
const AUSNAHMEN_1318 = Object.freeze(new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]));
const ueberspringen = (rel) => istPaie(rel) && !AUSNAHMEN_1318.has(rel);
const lies = (rel) => { if (ueberspringen(rel)) throw new Error(`paie : ${rel}`); return fs.readFileSync(path.join(WURZEL, rel), "utf8"); };
const zeilen = (r) => r.fragen.map((f) => [f.wirkung, f.frage]);
const IDS = /\b(R-[ABC]|S[12]|E-[AB]|V-[ABRL]|Bett-C[12])\b/;

describe("① ordre 8.2 (réserve d'abord)", () => {
  const r = infoWert(mandat09(), zustand09());
  it("« Robust » vorne ; six confirmations, toutes décisives, la perte de volume d'abord", () => {
    expect(r.gemessen).toBe(true);
    expect(r.sieger).toEqual({ key: "robust", titel: "Robust" });
    expect(zeilen(r)).toEqual([
      ["entscheidet", "Wird ein Bett für C bestätigt?"],
      ["entscheidet", "Wird ein Mietfahrzeug für C bestätigt?"],
      ["entscheidet", "Wird eine Person (R) für C bestätigt?"],
      ["entscheidet", "Wird eine Person (SI) für C bestätigt?"],
      ["entscheidet", "Wird eine Verstärkung (SI) für A bestätigt?"],
      ["entscheidet", "Wird eine Verstärkung (SI) für B bestätigt?"],
    ]);
    expect(r.fragen[0].text).toBe("Diese Auskunft entscheidet: wenn ja „Robust“, wenn nein „Bestehende Zusagen halten“ (16 Std. weniger).");
    expect(r.fragen[4].text).toBe("Diese Auskunft entscheidet: wenn ja „Robust“, wenn nein „Sparsam“.");
    expect(r.nuetzlichste).toBe(r.fragen[0]);
    expect(r.text).toBe("6 Auskünfte entscheiden zwischen den Varianten; heute vorne: „Robust“.");
  });
});

describe("② ordre « Kosten vor Reserve »", () => {
  it("« Sparsam » vorne ; Verstärkung A ändert, Verstärkung B ohne Einfluss", () => {
    const r = infoWert(mandat09(), zustand09(), { vorrang: "kosten" });
    expect(r.sieger.key).toBe("sparsam");
    expect(zeilen(r).slice(4)).toEqual([["aendert", "Wird eine Verstärkung (SI) für A bestätigt?"], ["ohne_einfluss", "Wird eine Verstärkung (SI) für B bestätigt?"]]);
    expect(r.fragen.filter((f) => f.entscheidet).length).toBe(4);
    expect(r.fragen[5].text).toBe("Ohne Einfluss auf die Wahl.");
  });
});

describe("③ prix manquants", () => {
  it("un poste sans prix commun aux deux premières : aucune question de prix", () => {
    const r = infoWert(mandat09(), zustand09({ bett2Preis: null }), { vorrang: "kosten" });
    expect(r.fragen.filter((f) => f.art === "preis")).toEqual([]);
  });
  it("un poste sans prix d'un seul côté départage : « Preis nicht festgelegt », aucun prix inventé", () => {
    const Z = zustand09();
    Z.ressourcen = Z.ressourcen.map((x) => (x.id === "E-A" ? { ...x, eigenschaften: { ...x.eigenschaften, kosten: { betrag: null, quelle: "Testdaten" } } } : x));
    const r = infoWert(mandat09(), Z, { vorrang: "kosten" });
    const p = r.fragen.filter((f) => f.art === "preis");
    expect(p.length).toBe(1);
    expect(p[0].text).toMatch(/^Diese Auskunft entscheidet: der fehlende Preis trennt „.+“ und „.+“ \(Preis nicht festgelegt\)\.$/);
    expect(JSON.stringify(r)).not.toMatch(/\d+ €/);   // aucun montant dans ce résultat
  });
});

describe("④ textes, entrées, non lu", () => {
  it("aucun identifiant de ressource dans les questions et textes ; libellés par rôle et site", () => {
    for (const v of ["reserve", "kosten"]) expect(JSON.stringify(infoWert(mandat09(), zustand09(), { vorrang: v }).fragen)).not.toMatch(IDS);
    expect(ressourceText({ typ: "bett", id: "x", eigenschaften: { zulaessig: ["C"] } })).toBe("ein Bett für C");
    expect(ressourceText({ typ: "fahrzeug", id: "x", eigenschaften: { hebel: "miete", zulaessig: ["C"] } })).toBe("ein Mietfahrzeug für C");
    expect(ressourceText(null)).toBe("eine Ressource");
  });
  it("entrées non modifiées ; zielSuche rend le même résultat avant et après", () => {
    const M = mandat09(); const Z = zustand09();
    const mj = JSON.stringify(M); const zj = JSON.stringify(Z); const vorher = JSON.stringify(zielSuche(M, Z));
    infoWert(M, Z); infoWert(M, Z, { vorrang: "kosten" });
    expect(JSON.stringify(M)).toBe(mj); expect(JSON.stringify(Z)).toBe(zj);
    expect(JSON.stringify(zielSuche(M, Z))).toBe(vorher);
  });
  it("non lu (état absent, vide, sans engagement) → « nicht gelesen », aucune question", () => {
    for (const z of [undefined, null, {}, { engagements: [], ressourcen: [] }, { engagements: "x", ressourcen: [] }]) {
      expect(infoWert(mandat09(), z)).toMatchObject({ gemessen: false, text: "nicht gelesen", fragen: [], nuetzlichste: null });
    }
  });
});

describe("⑤ clé, app inchangée, code, fiche", () => {
  it("clé : « an » strict, carte passée par l'appelant ; sans carte ou carte en panne → AUS", () => {
    expect(infoWertAn((k) => k === INFO_WERT_SCHALTER)).toBe(true);
    for (const k of [undefined, null, "an", () => false, () => "an", () => { throw new Error("x"); }]) expect(infoWertAn(k)).toBe(false);
  });
  //  K-INFO-WERT-ECHT (c3, 19.12, déclaré) : UN importeur, en liste FERMÉE — l'écran szenarien-echt, derrière sa propre clé AUS
  //  concept:v2_info_wert_echt_1219 (AUS = octet prouvé par src/__tests__/c3-info-wert-echt-1219, ②). Tout autre importeur reste rouge.
  it("aucun fichier de src (hors bancs) n'importe infoWert.js, sauf l'écran szenarien-echt derrière sa clé AUS : clé AUS = app identique", () => {
    const treffer = [];
    const lauf = (dir) => {
      for (const e of fs.readdirSync(path.join(WURZEL, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (ueberspringen(rel)) continue;   // paie : écartée par le chemin entier AVANT lecture (sauf les 2 exceptions exactes 13:18Z)
        if (e.isDirectory()) { if (e.name !== "__tests__") lauf(rel); }
        else if (/\.(js|jsx|mjs)$/.test(e.name) && rel !== "src/modules/v2/ziel/infoWert.js" && /infoWert(\.js)?["']/.test(lies(rel))) treffer.push(rel);
      }
    };
    lauf("src");
    expect(treffer).toEqual(["src/modules/v2/ansicht/szenarienEcht/infoWertEcht.js"]);
  });
  it("contre-épreuve du parcours : les 2 exceptions 13:18Z sont LUES (égalité exacte), tout autre chemin « lohn » est écarté", () => {
    const exakt = ["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"];   // écrits en dur : la liste n'est pas sa propre preuve
    expect([...AUSNAHMEN_1318].sort()).toEqual([...exakt].sort());
    for (const rel of exakt) { expect(ueberspringen(rel), rel).toBe(false); expect(typeof lies(rel), rel).toBe("string"); }
    for (const rel of ["src/modules/ln/xdigitalOhneDokument.js", "src/a/bLohnC.js", "SRC/modules/ln/digitalOhneDokument.js", "x/src/modules/ln/digitalOhneDokument.js", "src/modules/ln/digitalOhneDokument.jsx"]) {
      expect(ueberspringen(rel), rel).toBe(true);
      expect(() => lies(rel), rel).toThrow(/paie/);
    }
  });
  it("pur : imports du lot ziel seulement ; aucune écriture, aucune paie, aucun lookbehind, aucun px", () => {
    const s = lies("src/modules/v2/ziel/infoWert.js");
    expect([...s.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["./varianten.js", "./abwaegung.js"]);
    expect(s).not.toMatch(/\brpc\(|supabase|\.insert\(|\.update\(|\.delete\(|\.upsert\(|lohn|gehalt|\(\?<[=!]|\d+px|<select/i);
  });
  it("fiche : titre « # `clé` — », Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", () => {
    const t = lies("docs/schalter/concept-v2-info-wert-1219.md");
    expect(t.split("\n")[0]).toMatch(/^# `concept:v2_info_wert_1219` — /);
    for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(t, m).toContain(m);
  });
});

describe("⑥ porte ziel-haus-1219 : la recherche est reçue (option `suche`), défaut zielSuche = octet identique", () => {
  it("sans option : même sortie qu'avec zielSuche passé à la main ; avec un espion : il est appelé (1 + une fois par dépendance)", () => {
    const a = infoWert(mandat09(), zustand09());
    expect(JSON.stringify(infoWert(mandat09(), zustand09(), { suche: zielSuche }))).toBe(JSON.stringify(a));
    let n = 0;
    const b = infoWert(mandat09(), zustand09(), { suche: (...x) => { n += 1; return zielSuche(...x); } });
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(n).toBeGreaterThan(1);
  });
});
