// L10 P-V2-ASSISTENT-STIMME · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_assistent_stimme_1221.
//  AUS (absente, « aus », autre valeur, illisible) : le pont des intérieurs rend pour CHAQUE élément de la table exactement ce qu'il
//  rendait, rien n'est chargé. AN : « Stimme » ouvre l'intérieur d'hier (mêmes fils) + le bloc « Josan-Assistent fragen » ; la réponse
//  est celle du lecteur EXISTANT de l'Assistent (V2_DOMAENE.leser), en amont d'AssistentFrage* (épinglé, non touché) ; sa clé aus → la
//  ligne qui le dit. CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS, liste inchangée) : le bloc est hors V2 et passe par la porte
//  des domaines (lib/assistent/wissen/stellen.js, hôte inscrit) ; le cadre « So wurde gerechnet » = les lignes de cadre de la réponse.
//  HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l10_ecrans_v2_1221 AUS = le bloc à l'octet, aucun
//  module V2 chargé ; AN = une réponse qui porte son cadre sans ses lignes → les six lignes de gedaechtnis/rahmenZeilen.js.
//  DONNÉES INVENTÉES. À rejouer en TZ=UTC et TZ=Europe/Berlin.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import * as S from "../assistentStimme1221.js";
import AssistentStimmeAnsicht, { SPRUNG, mitBasis } from "../assistentStimmeAnsicht1221.jsx";
import { AssistentBlock, TEXT, BEISPIELE, BLOCK_ID, weltAusStand, stellenLeser, V2_DOMAENE_ID, V2_ASSISTENT_SCHALTER, ECRANS_V2_SCHALTER, ecransV2An, ecransV2Laden, ecransV2Stand } from "../assistentStimmeBlock1221.jsx";
import { innenMotorBauen } from "../innenMotor.jsx";
import { INNEN_MOTOR_SCHALTER, INNEN_SCHALTER } from "../innen.js";
import { ansichtFuer, ANSICHTEN } from "../innenAnsichten.js";
import { V2_DOMAENE } from "../../../v2/anschluss/assistent.js";
import { V2_ASSISTENT } from "../../../v2/anschluss/schalter.js";
import { FRAGETYPEN, frageTyp, absichtErkennen } from "../../../v2/gedaechtnis/assistent.js";
import { istEinstellenFrage } from "../../../v2/gedaechtnis/einstellen.js";

const K = S.ASSISTENT_STIMME_SCHALTER;
const WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const KO = INNEN_SCHALTER.kommunikation;
const bauen = ({ profil = "chefin", an }) => innenMotorBauen({ app: { _innenQ: {}, _innenMinute: 7 }, profil, heute: "2026-12-21", ansichtLaden: async () => null, an, wurzelBauen: () => ({ render: () => {}, unmount: () => {} }) });
const IDS = Object.keys(ZUORDNUNG.elemente);
const VORHER = ["baustelle", "mitarbeiter", "wochenplan", "profil", "zentrale", "quartiere", "ablauf"];

describe("la clé, le plan, la fiche", () => {
  it("littéral, une ligne plan.js, une fiche docs/schalter livrée AUS", () => {
    expect(K).toBe("planspiel:v2_assistent_stimme_1221");
    const plan = fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${K}"`)).length).toBe(1);
    expect(fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-v2-assistent-stimme-1221.md"), "utf8")).toMatch(/livrée AUS/);
  });
});

describe("AUS : le pont des intérieurs d'hier, pour chaque élément", () => {
  const basis = new Set([INNEN_MOTOR_SCHALTER, KO]);
  const faelle = {
    absent: (k) => basis.has(k), aus: (k) => basis.has(k) || (k === K ? "aus" : false) === true,
    wahr: (k) => basis.has(k) || (k === K ? "true" : false) === true, illisible: (k) => { if (k === K) throw new Error("x"); return basis.has(k); },
  };
  const ref = bauen({ an: (k) => basis.has(k) });
  for (const [name, an] of Object.entries(faelle)) {
    it(`clé ${name} : was(id) identique sur les ${IDS.length} éléments ; lesen("org.stimme") identique`, async () => {
      const I = bauen({ an });
      for (const id of IDS) expect(I.was(id)).toEqual(ref.was(id));
      expect(S.assistentStimmeWas("org.stimme", { an })).toBe(null);
      expect(await I.lesen("org.stimme")).toEqual(await ref.lesen("org.stimme"));
    });
  }
  it("les vues d'hier : chaque domaine garde son chargeur ; le morceau n'est chargé que par son domaine", async () => {
    for (const d of VORHER) expect(Object.keys(ANSICHTEN)).toContain(d);
    expect(Object.keys(ANSICHTEN)).toContain("assistent_stimme");
    const A = await ansichtFuer("assistent_stimme");
    expect(A).toBe(mitBasis(await ansichtFuer("kommunikation")));   // la vue d'hier du lieu (le même composant), enveloppée
    expect(mitBasis(null)).toBe(AssistentStimmeAnsicht);
  });
});

describe("AN : le lieu « Stimme » avec le Josan-Assistent", () => {
  const an = (k) => [INNEN_MOTOR_SCHALTER, KO, K].includes(k);
  it("org.stimme seulement ; les autres lieux comme hier ; tous les profils qui l'ouvrent", () => {
    const I = bauen({ an }), R = bauen({ an: (k) => k !== K && an(k) });
    expect(I.was("org.stimme")).toEqual({ art: "innen", ref: { domaene: "assistent_stimme", ziel: "org.stimme" } });
    for (const id of IDS.filter((x) => x !== "org.stimme")) expect(I.was(id)).toEqual(R.was(id));
    for (const profil of ["einsatzleiter", "kraftstoff", null]) expect(bauen({ profil, an }).was("org.stimme").ref.domaene).toBe("assistent_stimme");
  });
  it("lesen : l'intérieur d'hier (mêmes fils), profil passé à la vue ; un lien « org.stimme » mène au même lieu", async () => {
    const I = bauen({ an }), R = bauen({ an: (k) => k !== K && an(k) });
    const alt = await R.lesen("org.stimme");
    const r = await I.lesen(I.was("org.stimme").ref);
    expect(await I.lesen("org.stimme")).toEqual(r);
    expect(alt.art).toBe("innen");
    expect(r.art).toBe("innen");
    expect(r.domaene).toBe("assistent_stimme");
    const { v2Assistent, ...rest } = r.modell;
    expect(rest).toEqual(alt.modell);
    expect(v2Assistent).toEqual({ profil: "chefin" });
  });
  it("lieu d'hier aus, refusé ou tombé : rendu tel quel (l'Assistent n'ouvre pas plus que le lieu)", async () => {
    expect(await S.assistentStimmeLesen({ ziel: "org.stimme" }, { basisLesen: async () => ({ art: "aus", domaene: "kommunikation" }) })).toEqual({ art: "aus", domaene: "kommunikation" });
    expect(await S.assistentStimmeLesen({}, { basisLesen: async () => { throw new Error("x"); } })).toEqual({ art: "fehler", domaene: "assistent_stimme" });
    const r = await bauen({ an: (k) => [INNEN_MOTOR_SCHALTER, K].includes(k) }).lesen("org.stimme");   // Kommunikation aus
    expect(r.art).not.toBe("innen");
  });
  it("la vue : la vue d'hier du lieu, puis le bloc ; bouton « Josan-Assistent ↓ » dans la barre du haut", async () => {
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    const r = await bauen({ an }).lesen("org.stimme");
    const html = renderToStaticMarkup(<AssistentStimmeAnsicht innen={r.modell} pfad={[{ titel: "Stadt" }, { titel: "Stimme" }]} onZiel={() => {}} onZurueck={() => {}} nacht thema="dunkel" />);
    expect(html).toContain('data-ps-assistent=""');
    expect(html).toContain(`id="${BLOCK_ID}"`);
    expect(html).toContain(SPRUNG);
    expect(html).toContain(TEXT.titel);
    expect(html.indexOf('data-ps-assistent=""')).toBeGreaterThan(html.indexOf(SPRUNG));
    for (const b of BEISPIELE) expect(html).toContain(`data-typ="${b.typ}"`);
    expect(html).toContain(TEXT.leer);
    expect(html).not.toContain("Ausgeschaltet");
  });
  it("les exemples couvrent les types de question du concept 15.3 (+ einstellen, + une demande d'action)", () => {
    const typen = BEISPIELE.map((b) => b.typ);
    for (const t of FRAGETYPEN.map((f) => f.typ)) expect(typen).toContain(t);
    for (const b of BEISPIELE.filter((x) => FRAGETYPEN.some((f) => f.typ === x.typ))) { expect((frageTyp(b.frage) || {}).typ, b.frage).toBe(b.typ); expect(absichtErkennen(b.frage)).toBe("frage"); }   // le lecteur de l'Assistent reconnaît chaque exemple
    expect(istEinstellenFrage(BEISPIELE.find((b) => b.typ === "einstellen").frage)).toBe(true);
    expect(absichtErkennen(BEISPIELE.find((b) => b.typ === "anwendung").frage)).toBe("anwendung");
  });
  it("la réponse est CELLE du lecteur de l'Assistent (même objet), sur l'état déjà chargé", () => {
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    const gesehen = [];
    const leser = (p, welt) => { gesehen.push([p, welt]); return { gemessen: true, kopf: "Kopf (erfunden)", zeilen: [{ text: "Zeile (erfunden)" }, { text: "R", rahmen: true }], grenze: "Grenze (erfunden)", rahmen: { umfang: "Woche" } }; };
    const jetzt = new Date("2026-12-21T09:00:00Z");
    const stand = { weeks: [], sd: { x: 1 }, verf: null, antraege: [], qualis: null };
    const html = renderToStaticMarkup(<AssistentBlock leser={leser} stand={() => stand} jetzt={() => jetzt} anfang="Warum sinken die Bestätigungen?" />);
    expect(gesehen[0][0]).toEqual({ text: "Warum sinken die Bestätigungen?" });
    expect(gesehen[0][1]).toEqual({ data: { weeks: [], stammdaten: { x: 1 } }, verfuegbarkeit: null, antraege: [], qualis: null, jetzt });
    expect(html).toContain("Kopf (erfunden)");
    expect(html).toContain("Zeile (erfunden)");
    expect(html).toContain("Grenze (erfunden)");
    expect(html).toContain(TEXT.rahmen);   // « So wurde gerechnet » : les lignes de cadre que porte la réponse
    expect(html).toContain('data-ps-rahmen=""><li>R</li>');
    expect(html).toContain('data-gemessen="ja"');
  });
  it("rien de chargé : le vrai lecteur répond sans inventer (« nicht gemessen »), sans exécuter", () => {
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    expect(weltAusStand(null, 1)).toEqual({ jetzt: 1 });
    const html = renderToStaticMarkup(<AssistentBlock leser={V2_DOMAENE.leser} stand={() => null} anfang="Können wir die neue Baustelle annehmen?" />);
    expect(html).toContain('data-gemessen="nein"');
    const tot = renderToStaticMarkup(<AssistentBlock leser={() => { throw new Error("x"); }} stand={() => null} anfang="x" />);
    expect(tot).toContain("Antwort nicht gelesen");
  });
  it("la voie : la porte des domaines (stellen.js) rend la réponse du MÊME lecteur V2_DOMAENE.leser, avec le droit du profil", () => {
    expect(V2_DOMAENE_ID).toBe(V2_DOMAENE.id);
    expect(V2_ASSISTENT_SCHALTER).toBe(V2_ASSISTENT);
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    const welt = weltAusStand(null, new Date("2026-12-21T09:00:00Z"));
    const frage = "Welche Schichten sind diese Woche nicht möglich?";
    const a = stellenLeser("chefin")({ text: frage }, welt), b = V2_DOMAENE.leser({ text: frage }, welt);
    expect(a.kopf).toBe(b.kopf);
    expect(a.zeilen).toEqual(b.zeilen);
    expect(a.domain).toBe("v2_verdikte");
    expect(stellenLeser(null)({ text: frage }, welt).verweigert).toBe(true);   // sans profil, donc sans la vue « plan » : le refus de la porte
    schalterLeserSetzen(() => ({}));
    expect(stellenLeser("chefin")({ text: frage }, welt)).toBe(null);   // clé de l'Assistent aus : le domaine n'est pas là
  });
  it("garde zeit V2_HOSTS : la vue, le bloc et la logique du lieu n'importent RIEN de src/modules/v2", () => {
    for (const f of ["../assistentStimmeAnsicht1221.jsx", "../assistentStimme1221.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      const ziele = [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => path.resolve(path.join(__dirname, ".."), m[1]));
      expect(ziele.filter((z) => z.includes(`${path.sep}modules${path.sep}v2${path.sep}`)), f).toEqual([]);
    }
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : le bloc est un hôte inscrit — aucun import statique, import() de SA cible seulement
    const b = fs.readFileSync(path.join(__dirname, "../assistentStimmeBlock1221.jsx"), "utf8");
    expect(b).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...b.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../v2/gedaechtnis/rahmenZeilen.js"]);
  });
  it("clé de l'Assistent aus : la ligne le dit, aucun champ", () => {
    schalterLeserSetzen(() => ({}));
    const html = renderToStaticMarkup(<AssistentBlock />);
    expect(html).toContain(TEXT.aus(V2_ASSISTENT));
    expect(html).not.toContain("<input");
  });
  it("épinglés intacts : rien n'importe AssistentFrage* ; règles d'écran (rem, var(--fs-*), 1px ; aucun <select>)", () => {
    const src = ["../assistentStimmeAnsicht1221.jsx", "../assistentStimme1221.js", "../assistentStimmeBlock1221.jsx"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(src).not.toMatch(/from\s*["'][^"']*AssistentFrage/);
    expect(src.replace(/1px/g, "")).not.toMatch(/\d+px/);
    expect(src).not.toMatch(/<select/);
    expect(src).toMatch(/var\(--fs-/);
  });
});

describe("HÔTES : « So wurde gerechnet » (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const FIX = "fix:planspiel_l10_ecrans_v2_1221";
  const jetzt = new Date("2026-12-21T09:00:00Z");
  const leser = () => ({ gemessen: true, kopf: "Kopf (erfunden)", zeilen: [{ text: "Zeile (erfunden)" }], grenze: "Grenze (erfunden)", rahmen: { umfang: "Woche (erfunden)", quelle: "Wochenplan (erfunden)", rechnung: "Deckung (erfunden)", fehlendeDaten: [], aktion: null } });
  const malen = () => renderToStaticMarkup(<AssistentBlock leser={leser} stand={() => null} jetzt={() => jetzt} anfang="Warum sinken die Bestätigungen?" />);
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(ECRANS_V2_SCHALTER).toBe(FIX);
    expect(ecransV2An((k) => k === FIX)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8")).not.toContain(FIX);
  });
  it("AUS : aucun module chargé ; cadre sans lignes → « hier nicht verfügbar » ; même HTML avant et après un chargement", async () => {
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an" }));
    const vor = malen();
    expect(ecransV2Stand()).toBeNull();
    expect(vor).toContain('data-ps-rahmen-aus=""');
    expect(vor).toContain(TEXT.rahmenAus);
    await ecransV2Laden();
    expect(malen()).toBe(vor);
  });
  it("AN : les six lignes du cadre (rahmenZeilen) sous « So wurde gerechnet » ; rien d'inventé (« nicht gelesen », « keine »)", async () => {
    await ecransV2Laden();
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an", [FIX]: "an" }));
    const html = malen();
    expect(html).not.toContain(TEXT.rahmenAus);
    expect(html).toContain(TEXT.rahmen);
    for (const z of ["Stand: nicht gelesen", "Umfang: Woche (erfunden)", "Quelle: Wochenplan (erfunden)", "Rechnung: Deckung (erfunden)", "Fehlende Daten: keine", "Vorgeschlagene Aktion: keine"]) expect(html).toContain(`<li>${z}</li>`);
    const mitZeilen = renderToStaticMarkup(<AssistentBlock leser={() => ({ ...leser(), zeilen: [{ text: "R", rahmen: true }] })} stand={() => null} jetzt={() => jetzt} anfang="x" />);
    expect(mitZeilen).toContain('data-ps-rahmen=""><li>R</li></ul>');   // les lignes que la réponse porte déjà : telles quelles
  });
  it("AN : « Stand » en TT.MM.JJJJ (Europe/Berlin), même en UTC ; une autre ligne ou une date complète : inchangée", async () => {
    const { standMitJahr } = await import("../assistentStimmeBlock1221.jsx");
    const datum = Math.floor(Date.parse("2026-12-31T23:30:00Z") / 60000);   // à Berlin : 01.01.2027 00:30
    expect(standMitJahr("Stand: Fr 01.01. 00:30", datum)).toBe("Stand: Fr 01.01.2027 00:30");
    expect(standMitJahr("Stand: Fr 01.01.2027 00:30", datum)).toBe("Stand: Fr 01.01.2027 00:30");
    expect(standMitJahr("Umfang: Woche", datum)).toBe("Umfang: Woche");
    expect(standMitJahr("Stand: nicht gelesen", null)).toBe("Stand: nicht gelesen");
    await ecransV2Laden();
    schalterLeserSetzen(() => ({ [V2_ASSISTENT]: "an", [FIX]: "an" }));
    const html = renderToStaticMarkup(<AssistentBlock leser={() => ({ ...leser(), rahmen: { ...leser().rahmen, datum } })} stand={() => null} jetzt={() => jetzt} anfang="x" />);
    expect(html).toMatch(/<li>Stand: \S+ 01\.01\.2027 00:30<\/li>/);
  });
});
