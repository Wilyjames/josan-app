// ============================================================
//  K-R9 (compte 3, 19.12.2026) — banc du moteur gedaechtnis/lernen1219.js (clé concept:v2_lernen_1219, AUS).
//  Données INVENTÉES. ① rien d'inventé ; ② leçon notée ; ③ proposée dans un cas semblable, sans id ni code ;
//  ④ le Chef décide, rien n'est exécuté ; ⑤ ligne de table aller-retour ; ⑥ AUS : aucun fichier de l'app n'importe le
//  moteur ni ne lit la clé (app identique à l'octet) + contre-épreuve du détecteur.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import * as L from "../lernen1219.js";

const FALL = { engagementId: "eng:baustelle-a|2026-12-14|nacht", vorfall: "fahrer_ausfall", vorfallText: "Fahrer fällt nachts aus",
  bedingungen: { plage: "nacht", ort: "auswärts" }, geprueft: true, ergebnis: "nicht_erfuellt",
  prognose: { text: "Ersatzfahrer bis 20 Uhr bestätigt", wert: 8, einheit: "Std." }, ist: { wert: 5.5, einheit: "Std." },
  quelle: { art: "Tagesbericht", gelesenAm: "2026-12-15" }, am: "2026-12-15" };

describe("① rien d'inventé : pas de leçon sans vérification, résultat, prévision, source ou date", () => {
  for (const [was, aend, grund] of [
    ["non vérifié", { geprueft: false }, "Ergebnis nicht geprüft"],
    ["résultat inconnu", { ergebnis: "vielleicht" }, "Ergebnis nicht gelesen"],
    ["résultat absent", { ergebnis: null }, "Ergebnis nicht gelesen"],
    ["prévision absente", { prognose: { text: "" } }, "Prognose nicht gelesen"],
    ["source absente", { quelle: {} }, "Quelle nicht gelesen"],
    ["date illisible", { am: "15.12.2026" }, "Datum nicht gelesen"],
    ["engagement absent", { engagementId: "" }, "Fall nicht zuordenbar"],
  ]) it(was, () => expect(L.lektionAusEngagement({ ...FALL, ...aend })).toEqual({ lektion: null, grund }));
  it("écart non mesuré si une unité manque ou diffère", () => {
    expect(L.lektionAusEngagement({ ...FALL, ist: { wert: 5 } }).lektion.abweichungStd).toBeNull();
    expect(L.lektionAusEngagement({ ...FALL, ist: { wert: 5, einheit: "Tage" } }).lektion.abweichungStd).toBeNull();
  });
});

describe("② la leçon notée", () => {
  it("quoi, prévision, écart, source ; « offen »", () => {
    const { lektion } = L.lektionAusEngagement(FALL);
    expect(lektion).toEqual({ engagementId: FALL.engagementId, vorfall: "fahrer_ausfall", vorfallText: "Fahrer fällt nachts aus",
      bedingungen: { ort: "auswärts", plage: "nacht" }, ergebnis: "nicht_erfuellt", prognose: { text: "Ersatzfahrer bis 20 Uhr bestätigt", wert: 8, einheit: "Std." },
      abweichungStd: -2.5, quelle: { art: "Tagesbericht", gelesenAm: "2026-12-15" }, am: "2026-12-15", entscheidung: "offen" });
  });
});

describe("③ proposée la fois suivante, dans un cas semblable seulement", () => {
  const alt = L.lektionAusEngagement(FALL).lektion;
  const aelter = L.lektionAusEngagement({ ...FALL, engagementId: "eng:b", am: "2026-11-30", ergebnis: "erfuellt" }).lektion;
  const neu = { engagementId: "eng:baustelle-c|2026-12-21|nacht", vorfall: "fahrer_ausfall", bedingungen: { ort: "auswärts", plage: "nacht" } };
  it("« Beim letzten Mal … » : la plus récente, sans id ni code, rien d'exécuté", () => {
    const { vorschlag } = L.vorschlagen(neu, [aelter, alt]);
    expect(vorschlag.text).toBe("Beim letzten Mal (15.12.2026, Fahrer fällt nachts aus): Prognose „Ersatzfahrer bis 20 Uhr bestätigt“ — nicht eingetreten · Abweichung -2,5 Std. · Quelle: Tagesbericht, gelesen am 15.12.2026. Ein Hinweis aus einem früheren Fall, keine Regel: nichts wird automatisch ausgeführt.");
    for (const x of [FALL.engagementId, "eng:", "fahrer_ausfall", "nicht_erfuellt", "plage", "2026-12-15"]) expect(vorschlag.text).not.toContain(x);
    expect(vorschlag).toMatchObject({ ausgefuehrt: false, gesten: ["Übernehmen", "Ablehnen"], frage: "Diesen Hinweis übernehmen?" });
  });
  it("autre type, autre condition, condition en plus ou en moins, même engagement : aucune proposition", () => {
    for (const f of [{ ...neu, vorfall: "panne" }, { ...neu, bedingungen: { ort: "auswärts", plage: "tag" } },
      { ...neu, bedingungen: { plage: "nacht" } }, { ...neu, bedingungen: { ...neu.bedingungen, team: "2" } }, { ...neu, engagementId: FALL.engagementId }, { ...neu, bedingungen: {} }]) {
      expect(L.vorschlagen(f, [alt])).toEqual({ vorschlag: null, grund: "kein ähnlicher Fall gelernt" });
    }
  });
  it("une leçon rejetée n'est plus proposée ; la précédente non rejetée l'est", () => {
    const r = L.vorschlagen(neu, [{ ...alt, entscheidung: "abgelehnt" }, aelter]);
    expect(r.vorschlag.text).toContain("Beim letzten Mal (30.11.2026");
    expect(r.vorschlag.text).toContain("— eingetreten");
  });
  it("sans libellé de cas ni écart mesuré : « ein ähnlicher Fall », « Abweichung nicht gemessen »", () => {
    const l = L.lektionAusEngagement({ ...FALL, vorfallText: "", ist: {}, quelle: { art: "Tagesbericht" } }).lektion;
    expect(L.vorschlagText(l)).toBe("Beim letzten Mal (15.12.2026, ein ähnlicher Fall): Prognose „Ersatzfahrer bis 20 Uhr bestätigt“ — nicht eingetreten · Abweichung nicht gemessen · Quelle: Tagesbericht. Ein Hinweis aus einem früheren Fall, keine Regel: nichts wird automatisch ausgeführt.");
  });
});

describe("④ le Chef décide ; rien n'est exécuté", () => {
  const l = L.lektionAusEngagement(FALL).lektion;
  it("chefin et master : accepté / rejeté, ausgefuehrt false", () => {
    expect(L.entscheiden(l, "angenommen", "chefin")).toEqual({ ok: true, entscheidung: "angenommen", profil: "chefin", ausgefuehrt: false });
    expect(L.entscheiden(l, "abgelehnt", "master")).toEqual({ ok: true, entscheidung: "abgelehnt", profil: "master", ausgefuehrt: false });
  });
  it("autre profil, réponse inconnue, déjà décidé : refus", () => {
    expect(L.entscheiden(l, "angenommen", "einsatzleiter").ok).toBe(false);
    expect(L.entscheiden(l, "später", "chefin")).toEqual({ ok: false, grund: "Antwort nicht gelesen" });
    expect(L.entscheiden({ ...l, entscheidung: "angenommen" }, "abgelehnt", "chefin")).toEqual({ ok: false, grund: "schon entschieden" });
  });
});

describe("⑤ ligne de table v2_lektion", () => {
  it("aller-retour identique ; ligne illisible → null", () => {
    const l = L.lektionAusEngagement(FALL).lektion;
    expect(L.lektionAusZeile({ ...L.lektionZeile(l), entscheidung: "offen" })).toEqual(l);
    expect(L.lektionAusZeile({ ...L.lektionZeile(l), ergebnis: "x" })).toBeNull();
    expect(L.lektionAusZeile({ ...L.lektionZeile(l), quelle: {} })).toBeNull();
    const mig = fs.readFileSync("supabase/migrations/20261219680000_v2_lektion.sql", "utf8");
    for (const k of Object.keys(L.lektionZeile(l))) expect(mig).toMatch(new RegExp(`\\n  ${k}\\s`));
  });
});

const PAIE = /lohn|woche\.js$|AbwesenheitenView\.jsx$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$/i;   // « lohn » N'IMPORTE OÙ dans le chemin, sans casse (relecture A6/A9 19.12)
// plan.js est admis pour SA SEULE ligne exacte (pilot-173-174 ① : chaque fiche concept-v2 a sa ligne du plan) : une seule ligne y porte
// la clé ou le moteur, et elle est égale à PLAN_LIGNE (copie à l'octet). Toute autre mention dans plan.js le rend importeur.
const PLAN = "src/modules/v2/pilot/plan.js";
const PLAN_LIGNE = "  { key: \"concept:v2_lernen_1219\", phase: \"vorbereitung\", sieht: MOTOR, was: \"Lektionen aus geprüften Fällen (r9), Motor und Tabelle\" },   // K-LERNEN-ECRAN : fiche r9 (merge cf92b3c0eb) absente du plan → pilot-173-174 ① rouge sur essai+r9";
const MOTOR = /lernen1219|v2_lernen_1219/;
// K-LERNEN-ECRAN : liste fermée de l'écran (chemins EXACTS). Le même banc vit sur croisement-r9-r4 (sans l'écran) et sur lernen-ecran :
// la liste ne retient que ceux de ces deux chemins qui existent — leur usage sous clé AUS est prouvé par lernen-ecran-1219.test.jsx.
const ECRAN = ["src/modules/v2/anschluss/LernenKarte.jsx", "src/modules/v2/gedaechtnis/lernenEcran1219.js"].filter((f) => fs.existsSync(path.join(process.cwd(), f)));
const planNurZeile = (s) => { const z = s.split("\n").filter((l) => MOTOR.test(l)); return z.length === 1 && z[0] === PLAN_LIGNE; };
/** Les fichiers de l'app (hors bancs, hors paie PAR NOM avant lecture) qui importent le moteur ou lisent la clé.
 *  PAIE (COORD3 13:10Z) : la liste vient de `git ls-files` avec la pathspec 12:06Z complète, PUIS chaque chemin est testé par
 *  /lohn/i sur le chemin ENTIER (\ → /) AVANT toute lecture ; `lesen` refuse lui-même un tel chemin (jamais une lecture silencieuse). */
const PATHSPEC_1206 = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"];   // pathspec 12:06Z EXACTE (K-REVUE-2)
// RÈGLE COORD3 13:18Z : deux faux positifs (« l·Ohne ») LUS par chemin EXACT (relatif, \ → /, casse comprise), rien d'autre.
const AUSNAHMEN = Object.freeze(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const paie = (f) => { const n = String(f).split("\\").join("/"); return PAIE.test(n) && !AUSNAHMEN.includes(n); };
const lesen = (f) => { if (paie(f)) throw new Error(`banc : lecture de paie refusée (${f})`); return fs.readFileSync(path.join(process.cwd(), f), "utf8"); };
// la liste = git ls-files avec la pathspec 12:06Z exacte (aucun nom « lohn » où que ce soit) + les 2 exceptions 13:18Z par un
// git ls-files SÉPARÉ sur leur chemin exact (la pathspec les ôte : « l·Ohne »).
const lsFiles = (...spec) => execFileSync("git", ["ls-files", "--", ...spec], { encoding: "utf8" }).split("\n").filter(Boolean);
const appDateien = (wurzel = "src") => [...new Set([...lsFiles(wurzel, ...PATHSPEC_1206), ...lsFiles(...AUSNAHMEN)])].sort();
function nutzer(lies = lesen, dateien = appDateien()) {
  return dateien
    .filter((f) => f && !paie(f) && /\.(m?js|jsx)$/.test(f) && !/__tests__|\.test\./.test(f) && f !== "src/modules/v2/gedaechtnis/lernen1219.js")
    .filter((f) => { const s = lies(f); if (!MOTOR.test(s)) return false; return !(f === PLAN && planNurZeile(s)); });
}

describe("⑥ clé AUS : l'app ne change pas", () => {
  it("aucun fichier de l'app n'importe lernen1219.js ni ne lit concept:v2_lernen_1219 — sauf la LISTE FERMÉE de l'écran K-LERNEN-ECRAN (sous sa clé AUS, prouvée par lernen-ecran-1219.test.jsx) ; plan.js admis pour sa seule ligne", () => {
    expect(nutzer()).toEqual(ECRAN);
    expect(planNurZeile(lesen(PLAN))).toBe(true);   // la ligne du plan est là, exacte et seule
  });
  it("contre-épreuve plan.js : une 2e mention, une ligne altérée ou un import dans plan.js le rendent importeur", () => {
    const echt = lesen(PLAN);
    const mit = (neu) => nutzer((f) => (f === PLAN ? neu : lesen(f)));
    expect(mit(`${echt}\nimport { lektionAusEngagement } from "../gedaechtnis/lernen1219.js";\n`)).toEqual([...ECRAN, PLAN]);
    expect(mit(`${echt}\n// concept:v2_lernen_1219\n`)).toEqual([...ECRAN, PLAN]);
    expect(mit(echt.replace(PLAN_LIGNE, PLAN_LIGNE.replace("vorbereitung", "pilot")))).toEqual([...ECRAN, PLAN]);
    expect(mit(echt.replace(`${PLAN_LIGNE}\n`, ""))).toEqual(ECRAN);   // sans la ligne : aucun importeur (pilot-173-174 ① la réclame, pas ce banc)
    expect(PAIE.test("src/modules/x/app-audit-lohn-1.js") && PAIE.test("src/a/LohnAusgleichHinweis.jsx") && !PAIE.test("src/modules/v2/pilot/plan.js")).toBe(true);
  });
  it("contre-épreuve PAIE : un nom fabriqué « src/a/bLohnC.js » n'est jamais lu (espion, aucun vrai fichier ouvert), lesen le refuse", () => {
    const gelesen = [];
    const spion = (f) => { gelesen.push(f); return f === "src/a/sauber.js" ? 'import "./lernen1219.js";' : ""; };
    expect(nutzer(spion, ["src/a/bLohnC.js", "src\\a\\xlohny.jsx", "src/a/sauber.js"])).toEqual(["src/a/sauber.js"]);
    expect(gelesen).toEqual(["src/a/sauber.js"]);   // le nom de paie est écarté AVANT la lecture
    expect(() => lesen("src/a/bLohnC.js")).toThrow(/paie refusée/);
    expect(appDateien().filter((f) => /lohn/i.test(f) && !AUSNAHMEN.includes(f))).toEqual([]);   // pathspec 12:06Z : aucun nom « lohn », où que ce soit, hors les 2 exceptions exactes
  });
  it("contre-épreuve EXCEPTIONS 13:18Z : les 2 chemins exacts sont LUS (un import de lernen1219 y serait vu) ; tout voisin reste refusé", () => {
    for (const a of AUSNAHMEN) expect(appDateien(), a).toContain(a);   // présents dans la liste de git (pathspec 12:06Z)
    const gelesen = [];
    const spion = (f) => { gelesen.push(f); return 'import { vorschlagen } from "../../v2/gedaechtnis/lernen1219.js";'; };
    const liste = [...AUSNAHMEN, "src/modules/ln/xdigitalOhneDokument.js", "src/modules/LN/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.jsx", "src/a/bLohnC.js"];
    expect(nutzer(spion, liste)).toEqual([...AUSNAHMEN]);
    expect(gelesen).toEqual([...AUSNAHMEN]);
    expect(() => lesen("src/modules/ln/xdigitalOhneDokument.js")).toThrow(/paie refusée/);
  });
  it("contre-épreuve : le détecteur trouve bien un importeur quand il y en a un (le banc lui-même, compté à part)", () => {
    const s = fs.readFileSync("src/modules/v2/gedaechtnis/__tests__/lernen-1219.test.js", "utf8");
    expect(/lernen1219/.test(s)).toBe(true);
    expect(L.LERNEN_SCHALTER).toBe("concept:v2_lernen_1219");
  });
});
