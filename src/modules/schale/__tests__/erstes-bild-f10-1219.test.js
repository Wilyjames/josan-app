// ============================================================
//  F10 · A10 (D5) — banc de concept:v2_erstes_bild_1219 (C3, 19.12.2026). Rejoué en UTC et Europe/Berlin.
//  ① AUS = l'enveloppe startWahl.js identique : la SOURCE (arbre moins une liste FERMÉE de 3 blocs, chacun trouvé
//     exactement 1 fois) = la même source sur la réf NOMMÉE origin/reprise/pose-1218-n-essai, résolue à l'exécution ;
//     et les RÉPONSES = la règle d'avant, pour les 15 profils, KEIN_PROFIL, un inconnu, chaque choix.
//  ② AN sans concept:v2_echte_daten_1217 = AUS.
//  ③ AN (les deux) : Leitung → entscheidungen, Sachbearbeitung → todos (si au menu vivant), coche « Plan » d'abord.
//  ④ contre-épreuves : une source modifiée est vue ; AN ≠ AUS pour la Geschäftsführung.
//  Aucune donnée, aucun réseau, aucune écriture. Les modules de paie importés par roles.js : bouchon vitest (vite.config).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ansichtenVon, startAnsicht, KEIN_PROFIL } from "../../../lib/roles.js";
import { PROFILE } from "../../v2/pilot/plan.js";
import { ARBITRAGE } from "../../v2/zeit/glossar.js";
import { qcmP1SchirmSetzen } from "../qcmP1Schirm.js";
import { startWahlAnsicht, startAnsichtMitWahl, startPlanGewaehlt, startPlanMoeglich, PLAN_ANSICHT } from "../startWahl.js";
import { erstesBildAnsicht, erstesBildAn, erstesBildGruppe, ERSTES_BILD_GRUPPE, ERSTES_BILD_ANSICHT, ERSTES_BILD_SCHALTER, ECHTE_DATEN_SCHALTER } from "../erstesBild.js";

const WURZEL = path.resolve(__dirname, "../../../..");
const DATEI = "src/modules/schale/startWahl.js";
const BASIS_REF = "origin/reprise/pose-1218-n-essai";
// La liste FERMÉE des blocs ajoutés par F10 (chacun doit être trouvé EXACTEMENT 1 fois dans l'arbre).
const BLOECKE = [
  'import { erstesBildAnsicht } from "./erstesBild.js";   // F10 · A10 : concept:v2_erstes_bild_1219 (AUS : null, rien ne change)\n',
  "  if (drole !== undefined && !startPlanGewaehlt(profile, email)) { const eb = erstesBildAnsicht(drole); if (eb) return eb; }   // F10 · A10 : sans coche personnelle, l'écran d'A10 (clé AUS : null)\n",
  "  if (wahl != null && wahl !== PLAN_ANSICHT && wahl === erstesBildAnsicht(drole)) return wahl;   // F10 · A10 (clé AUS : erstesBildAnsicht = null)\n",
];
const zaehlen = (t, b) => t.split(b).length - 1;
const ohneBloecke = (t, streng) => {
  let r = t;
  for (const b of BLOECKE) { const n = zaehlen(r, b); if (streng && n !== 1) return { fehler: `bloc trouvé ${n} fois` }; if (n === 1) r = r.replace(b, ""); }
  return { text: r };
};
const basisText = () => execFileSync("git", ["show", `${BASIS_REF}:${DATEI}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 4 << 20 });

const KARTE = (k) => schalterLeserSetzen(() => k);
const ROLLEN = [...PROFILE, KEIN_PROFIL, "inconnu", "mitarbeiter", "constructor", undefined];
const WAHLEN = [undefined, null, PLAN_ANSICHT, "entscheidungen", "todos", "lage"];
const EMAIL = "x@beispiel.invalid";
const MIT_COCHE = { [EMAIL]: { startPlan: true } };
// La règle d'AVANT (texte de la base, recopié comme spécification) :
const vorherWahlAnsicht = (pr, em, d, qcm) => (!startPlanGewaehlt(pr, em) ? null : (d !== undefined && !startPlanMoeglich(d)) ? null : PLAN_ANSICHT);
const vorherMitWahl = (d, w, qcm) => ((w === PLAN_ANSICHT && qcm && ansichtenVon(d).includes(PLAN_ANSICHT)) ? PLAN_ANSICHT : startAnsicht(d));
const sicher = (f) => { try { return { v: f() }; } catch (e) { return { e: String(e && e.message) }; } };

afterEach(() => { schalterLeserSetzen(null); qcmP1SchirmSetzen(null); });

function vergleicheMitVorher() {
  let n = 0;
  for (const qcm of [true, false]) {
    qcmP1SchirmSetzen(qcm);
    for (const d of ROLLEN) {
      for (const pr of [null, {}, MIT_COCHE]) {
        expect(sicher(() => startWahlAnsicht(pr, EMAIL, d)), `${d}`).toEqual(sicher(() => vorherWahlAnsicht(pr, EMAIL, d, qcm)));
        n++;
      }
      for (const w of WAHLEN) {
        expect(sicher(() => startAnsichtMitWahl(d, w)), `${d}/${w}`).toEqual(sicher(() => vorherMitWahl(d, w, qcm)));
        n++;
      }
    }
  }
  return n;
}

describe("① AUS = identique", () => {
  it("source : arbre moins les 3 blocs = la base nommée (moins ces blocs si elle les porte déjà)", () => {
    const jetzt = fs.readFileSync(path.join(WURZEL, DATEI), "utf8");
    const a = ohneBloecke(jetzt, true);
    expect(a.fehler).toBeUndefined();
    const b = ohneBloecke(basisText(), false);
    expect(a.text).toBe(b.text);
  });
  it("réponses : sans carte, toute réponse = la règle d'avant (15 profils, KEIN_PROFIL, inconnu, chaque choix)", () => {
    schalterLeserSetzen(null);
    expect(erstesBildAn()).toBe(false);
    expect(vergleicheMitVorher()).toBe(2 * ROLLEN.length * (3 + WAHLEN.length));
  });
  it("valeurs ≠ « an » (ein, true, 1, AN) : AUS", () => {
    for (const v of ["ein", true, 1, "AN", "an "]) {
      KARTE({ [ERSTES_BILD_SCHALTER]: v, [ECHTE_DATEN_SCHALTER]: "an" });
      expect(erstesBildAn()).toBe(false);
      for (const d of PROFILE) expect(erstesBildAnsicht(d)).toBeNull();
    }
  });
  it("lecteur de carte qui lève : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(erstesBildAn()).toBe(false);
    expect(vergleicheMitVorher()).toBe(2 * ROLLEN.length * (3 + WAHLEN.length));
  });
});

describe("② AN sans données réelles = AUS", () => {
  it("concept:v2_erstes_bild_1219 an, concept:v2_echte_daten_1217 absente : la règle d'avant", () => {
    KARTE({ [ERSTES_BILD_SCHALTER]: "an" });
    expect(erstesBildAn()).toBe(false);
    expect(vergleicheMitVorher()).toBe(2 * ROLLEN.length * (3 + WAHLEN.length));
  });
  it("données réelles seules : la règle d'avant", () => {
    KARTE({ [ECHTE_DATEN_SCHALTER]: "an" });
    expect(vergleicheMitVorher()).toBe(2 * ROLLEN.length * (3 + WAHLEN.length));
  });
});

describe("③ AN (les deux clés)", () => {
  const an = () => KARTE({ [ERSTES_BILD_SCHALTER]: "an", [ECHTE_DATEN_SCHALTER]: "an" });
  it("ARBITRAGE.erstesBild : chaque libellé mappé vient de la constante ; « nächster Einsatz » (feld) n'ouvre rien ici", () => {
    expect(ARBITRAGE.erstesBild).toEqual({ leitung: "Entscheidungen", feld: "nächster Einsatz", sachbearbeitung: "datierte Pflichten" });
    expect(Object.keys(ERSTES_BILD_ANSICHT).sort()).toEqual([ARBITRAGE.erstesBild.leitung, ARBITRAGE.erstesBild.sachbearbeitung].sort());
    expect(ERSTES_BILD_GRUPPE.feld).toEqual([]);
  });
  it("groupes : aucun profil dans deux groupes ; tous connus ; ni lohn, ni teamleiter, ni einsatzleiter", () => {
    const alle = [...ERSTES_BILD_GRUPPE.leitung, ...ERSTES_BILD_GRUPPE.sachbearbeitung];
    expect(new Set(alle).size).toBe(alle.length);
    for (const p of alle) expect(PROFILE).toContain(p);
    for (const p of ["lohn", "teamleiter", "einsatzleiter"]) expect(erstesBildGruppe(p)).toBeNull();
  });
  it("Leitung → entscheidungen ; Sachbearbeitung → todos si au menu vivant ; les autres : null", () => {
    an();
    expect(erstesBildAnsicht("chefin")).toBe("entscheidungen");
    expect(erstesBildAnsicht("master")).toBe("entscheidungen");
    for (const p of ERSTES_BILD_GRUPPE.sachbearbeitung) expect(erstesBildAnsicht(p), p).toBe(ansichtenVon(p).includes("todos") ? "todos" : null);
    expect(erstesBildAnsicht("verwaltung")).toBe("todos");
    for (const p of ["lohn", "teamleiter", "einsatzleiter", KEIN_PROFIL, "inconnu", "mitarbeiter", "constructor", undefined]) expect(erstesBildAnsicht(p), String(p)).toBeNull();
    for (const p of PROFILE) { const v = erstesBildAnsicht(p); if (v) expect(ansichtenVon(p)).toContain(v); }
  });
  it("enveloppe : sans coche → l'écran d'A10 ; avec la coche Plan → le Plan d'abord ; l'hôte App.jsx l.4036 rejoué", () => {
    an(); qcmP1SchirmSetzen(true);
    expect(startWahlAnsicht(null, EMAIL, "chefin")).toBe("entscheidungen");
    expect(startWahlAnsicht(MIT_COCHE, EMAIL, "chefin")).toBe(startPlanMoeglich("chefin") ? PLAN_ANSICHT : null);
    expect(startWahlAnsicht(null, EMAIL, undefined)).toBeNull();
    expect(startAnsichtMitWahl("chefin", "entscheidungen")).toBe("entscheidungen");
    expect(startAnsichtMitWahl("teamleiter", "entscheidungen")).toBe(startAnsicht("teamleiter"));
    expect(startAnsichtMitWahl("verwaltung", "todos")).toBe("todos");
    // l'effet de l'hôte (App.jsx l.4036), recopié : alt = startAnsicht ; w = startWahlAnsicht ; si w : alt === start ? mitWahl : alt
    const host = (d, pr, alt) => { const w = startWahlAnsicht(pr, EMAIL, d); if (!w) return alt; return alt === startAnsicht(d) ? startAnsichtMitWahl(d, w) : alt; };
    expect(host("chefin", null, startAnsicht("chefin"))).toBe("entscheidungen");
    expect(host("chefin", null, "monat")).toBe("monat");   // un écran déjà quitté à la main n'est jamais repris
    expect(host("verwaltung", null, startAnsicht("verwaltung"))).toBe("todos");
    expect(host("einsatzleiter", null, startAnsicht("einsatzleiter"))).toBe(startAnsicht("einsatzleiter"));
  });
});

describe("③b menu vivant (COORD3 21:29Z) : l'écran visé retiré des droits → le rôle reste inchangé", () => {
  async function frisch() {
    vi.resetModules();
    const sp = await import("../../../lib/rechteSpeicher.js");
    const kat = await import("../../../lib/rechteKatalog.js");
    const roles = await import("../../../lib/roles.js");
    const karte = await import("../../../lib/schalterKarte.js");
    const wahl = await import("../startWahl.js");
    const qcm = await import("../qcmP1Schirm.js");
    const eb = await import("../erstesBild.js");
    const zeilen = [];
    for (const e of kat.rechteKatalog()) for (const d of e.standard) if (sp.DROLE_ZU_ROLLE[d]) zeilen.push({ rolle: sp.DROLE_ZU_ROLLE[d], permission: e.recht });
    karte.schalterLeserSetzen(() => ({ [ERSTES_BILD_SCHALTER]: "an", [ECHTE_DATEN_SCHALTER]: "an" }));
    qcm.qcmP1SchirmSetzen(true);
    return { sp, roles, wahl, eb, zeilen, karte, qcm };
  }
  const ohne = (zeilen, drole, sp, ...rechte) => zeilen.filter((z) => !(z.rolle === sp.DROLE_ZU_ROLLE[drole] && rechte.includes(z.permission)));
  for (const [drole, ziel] of [["verwaltung", "todos"], ["chefin", "entscheidungen"]]) {
    it(`${drole} : témoin (table complète) → ${ziel} ; « ${ziel} » retiré → inchangé`, async () => {
      const { sp, roles, wahl, eb, zeilen, karte, qcm } = await frisch();
      try {
        sp.setRechteZeilen(zeilen);
        expect(roles.ansichtenVon(drole)).toContain(ziel);
        expect(eb.erstesBildAnsicht(drole)).toBe(ziel);
        expect(zeilen.some((z) => z.rolle === sp.DROLE_ZU_ROLLE[drole] && z.permission === `ansicht.${ziel}`), `ansicht.${ziel} semé`).toBe(true);
        sp.setRechteZeilen(ohne(zeilen, drole, sp, `ansicht.${ziel}`));   // le droit de menu de la vue (rechteSpeicher.ansichtOffen)
        expect(roles.ansichtenVon(drole)).not.toContain(ziel);
        expect(eb.erstesBildAnsicht(drole)).toBeNull();
        expect(wahl.startWahlAnsicht(null, EMAIL, drole)).toBeNull();
        expect(wahl.startAnsichtMitWahl(drole, ziel)).toBe(roles.startAnsicht(drole));
      } finally { karte.schalterLeserSetzen(null); qcm.qcmP1SchirmSetzen(null); }
    });
  }
});

describe("④ contre-épreuves", () => {
  it("une source modifiée hors des blocs est vue ; un bloc absent est vu", () => {
    const jetzt = fs.readFileSync(path.join(WURZEL, DATEI), "utf8");
    const b = ohneBloecke(basisText(), false).text;
    expect(ohneBloecke(jetzt.replace("return startAnsicht(drole);", "return startAnsicht(drole) ;"), true).text).not.toBe(b);
    expect(ohneBloecke(jetzt.replace(BLOECKE[1], ""), true).fehler).toBe("bloc trouvé 0 fois");
    expect(ohneBloecke(jetzt + BLOECKE[2], true).fehler).toBe("bloc trouvé 2 fois");
  });
  it("AN ≠ AUS : la comparaison d'AUS n'est pas vide de sens", () => {
    KARTE({ [ERSTES_BILD_SCHALTER]: "an", [ECHTE_DATEN_SCHALTER]: "an" }); qcmP1SchirmSetzen(true);
    expect(startWahlAnsicht(null, EMAIL, "chefin")).not.toEqual(vorherWahlAnsicht(null, EMAIL, "chefin", true));
    expect(() => vergleicheMitVorher()).toThrow();
  });
});
