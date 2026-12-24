// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12) — clé concept:v2_dossier_warum_1219 AUS = le Wochenplan réel d'avant, À L'OCTET.
//  C3 (19.12, décision A6/COORD3 13:35Z, option i) : AUCUNE fixture, aucun sha. Le code d'AVANT d'EchtAnsicht.jsx est CALCULÉ
//  (vorher : aujourd'hui moins la liste fermée _echtKomplemente.js, outil K-R8 _komplemente.js, et le diff depuis le point de départ
//  commun avec l'essai ne porte que ces compléments), posé à côté de l'original le temps du banc, importé, puis effacé.
//  Le Wochenplan réel (clés echte_daten + wochenplan AN), quatre profils, avec et sans lien `?v2fall=` (la ligne ouverte, son bloc
//  de verdict) et `?v2dossier=` (l'adresse du dossier, qu'AUS ne lit pas), clé warum AUS puis AN : le code d'aujourd'hui, clé du lot
//  absente, « aus », « AN », « ja », « true », rend le MÊME HTML que le code d'avant. Contre-épreuves : clé « an » → la ligne ouverte
//  change ; un écart de rendu injecté dans le code d'avant → ROUGE. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, beforeAll, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { EchtWochenplan } from "../../../anschluss/EchtAnsicht.jsx";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echterPlan } from "../../../anschluss/echt.js";
import { fallLink } from "../../warum/modell.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { vorher, essaiDiff, diffFremd, ESSAI_REF } from "../../ueberwachung/__tests__/_komplemente.js";   // outil K-R8 (copie à l'octet)
import { ECHT_DATEI, ECHT_KOMPLEMENTE, LOS_KOMPLEMENTE, essaiBasisText, diffListe } from "../../../anschluss/__tests__/_echtKomplemente.js";
// K-TRAIN5-ROUGES (19.12) : K-DOSSIER-WARUM (et mz01/X1, K-R48) peuvent être DANS la base de l'essai ; leurs compléments ne sont plus
// dans ECHT_KOMPLEMENTE. Le code d'avant retire TOUJOURS la liste complète (sinon il garderait useDossierWarum et ne prouverait plus
// CE lot) ; le contrôle du diff porte sur diffListe, dont la base est LUE (basisLage), jamais supposée.
const LOSE = ["mz01", "r48", "dossierWarum"];
const VOLL = Object.freeze([...ECHT_KOMPLEMENTE, ...LOSE.flatMap((l) => LOS_KOMPLEMENTE[l])]);

const WURZEL = path.resolve(__dirname, "../../../../../..");
const KEY = "concept:v2_dossier_warum_1219";
const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
const T = Date.UTC(2026, 11, 15, 7, 30);   // Di 15.12.2026 08:30 Berlin
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(T); });
afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); vi.useRealTimers(); _appStandLeeren(); rechteLeeren(); });
const fenster = (search) => ({ location: { search, origin: "https://app.invalid", pathname: "/plan", href: `https://app.invalid/plan${search}` }, history: { state: null, replaceState: () => {} }, scrollY: 0 });

export function releve(schluessel, Wochenplan = EchtWochenplan) {
  const out = {};
  for (const warum of ["aus", "an"]) {
    for (const profil of ["einsatzleiter", "geschaeftsfuehrung", "disponent", "mitarbeiter"]) {
      schalterLeserSetzen(() => ({ ...schluessel, "concept:v2_warum_1218": warum }));
      alsProfil(profil);
      _appStandLeeren();
      appStandMelden(echtStand());
      const plan = echterPlan(echtStand(), { heute: "2026-12-15" });
      const z = plan.zeilen.find((x) => x.verdikt) || plan.zeilen[0];
      const link = z && z.verdikt ? encodeURIComponent(fallLink(z.verdikt)) : "";
      for (const [n, s] of [["ohne", ""], ["fall", `?v2fall=${link}`], ["dossier", `?v2dossier=${encodeURIComponent(z ? z.id : "")}`], ["beide", `?v2fall=${link}&v2dossier=${encodeURIComponent(z ? z.id : "")}`]]) {
        vi.stubGlobal("window", fenster(s));
        out[`${warum}-${profil}-${n}`] = renderToStaticMarkup(h(Wochenplan));
        vi.unstubAllGlobals();
      }
    }
  }
  return out;
}

// Le code d'avant, CALCULÉ, posé à côté de l'original (mêmes imports relatifs), importé puis effacé.
const gesetzt = [];
async function vorherLaden(text, name) {
  const datei = path.join(WURZEL, path.dirname(ECHT_DATEI), `.EchtAnsicht.vorher-${name}-${process.pid}.jsx`);
  writeFileSync(datei, text); gesetzt.push(datei);
  try { return (await import(/* @vite-ignore */ pathToFileURL(datei).href)).EchtWochenplan; } finally { rmSync(datei, { force: true }); }
}
afterAll(() => { for (const d of gesetzt) rmSync(d, { force: true }); });

describe("concept:v2_dossier_warum_1219 AUS : le Wochenplan réel rend comme le code d'avant (calculé), à l'octet", () => {
  let Vorher, REF;
  beforeAll(async () => {
    // remarque A6 : tout reste d'une passe interrompue est effacé AVANT (motif exact, dossier de l'hôte seulement ; aussi dans .gitignore)
    const dossier = path.join(WURZEL, path.dirname(ECHT_DATEI));
    for (const f of readdirSync(dossier)) if (/^\.EchtAnsicht\.vorher-[a-z]+-\d+\.jsx$/.test(f)) rmSync(path.join(dossier, f), { force: true });
    const neu = readFileSync(path.join(WURZEL, ECHT_DATEI), "utf8");
    const d = essaiDiff(WURZEL, ECHT_DATEI);
    if (d === null) throw new Error(`NON PROUVÉ : ${ESSAI_REF} absente`);
    if (diffFremd(d, diffListe(essaiBasisText(WURZEL, ECHT_DATEI), LOSE)).length) throw new Error("EchtAnsicht.jsx porte un écart hors de la liste fermée : le code d'avant ne peut pas être calculé");
    const altText = vorher(neu, VOLL, "EchtAnsicht.jsx");
    if (/useDossierWarum|DossierWarum/.test(altText)) throw new Error("NON PROUVÉ : le code d'avant garde du code de K-DOSSIER-WARUM");
    Vorher = await vorherLaden(altText, "alt");
    REF = releve(BASIS, Vorher);
  });
  it("le relevé couvre 2 × 4 profils × 4 adresses, et la ligne du lien est bien ouverte (bloc de verdict)", () => {
    expect(Object.keys(REF)).toHaveLength(32);
    const r = releve(BASIS);
    // le bloc du verdict ouvert (Teile.jsx VerdiktBlock : class « v2e-block ») — par sa structure, pas par un texte que l'essai change (R2)
    expect(r["an-einsatzleiter-fall"]).toContain('class="v2e-block"');
    expect(r["an-einsatzleiter-ohne"]).not.toContain('class="v2e-block"');
  });
  for (const [name, k] of [["absente", BASIS], ["aus", { ...BASIS, [KEY]: "aus" }], ["AN", { ...BASIS, [KEY]: "AN" }], ["ja", { ...BASIS, [KEY]: "ja" }], ["true", { ...BASIS, [KEY]: "true" }]]) {
    it(`clé ${name} → le même HTML que le code d'avant`, () => { expect(releve(k)).toEqual(releve(k, Vorher)); });
  }
  it("contre-épreuve : clé « an » → le rendu de la ligne ouverte change (le banc voit le lot)", () => {
    const an = releve({ ...BASIS, [KEY]: "an" });
    expect(an["an-einsatzleiter-fall"]).not.toEqual(REF["an-einsatzleiter-fall"]);
    expect(an["an-einsatzleiter-ohne"]).toEqual(REF["an-einsatzleiter-ohne"]);   // rien d'ouvert : rien de plus
  });
  it("contre-épreuve : un écart de rendu injecté dans le code d'avant → la comparaison est ROUGE", async () => {
    const neu = readFileSync(path.join(WURZEL, ECHT_DATEI), "utf8");
    const alt = vorher(neu, VOLL, "EchtAnsicht.jsx");
    // la phrase du Wochenplan (le premier texte tt("Tippe …") du code d'avant), lue — pas écrite en dur : elle suit l'essai
    const satz = (alt.match(/tt\("(Tippe ein Verdikt an[^"]*)"\)/) || [])[1];
    expect(satz, "phrase « Tippe ein Verdikt an » absente du code d'avant").toBeTruthy();
    expect(alt.split(satz).length - 1).toBe(1);
    const Falsch = await vorherLaden(alt.replace(satz, `${satz} X`), "falsch");
    expect(releve(BASIS, Falsch)).not.toEqual(releve(BASIS));
  });
});
