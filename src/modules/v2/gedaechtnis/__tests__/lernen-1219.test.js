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

const PAIE = /(^|\/)lohn|woche\.js$|AbwesenheitenView\.jsx$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$/i;
/** Les fichiers de l'app (hors bancs, hors paie PAR NOM avant lecture) qui importent le moteur ou lisent la clé. */
function nutzer(wurzel = "src") {
  const dateien = execFileSync("git", ["ls-files", wurzel], { encoding: "utf8" }).split("\n")
    .filter((f) => /\.(m?js|jsx)$/.test(f) && !/__tests__|\.test\./.test(f) && !PAIE.test(f) && f !== "src/modules/v2/gedaechtnis/lernen1219.js");
  return dateien.filter((f) => { const s = fs.readFileSync(path.join(process.cwd(), f), "utf8"); return /lernen1219|v2_lernen_1219/.test(s); });
}

describe("⑥ clé AUS : l'app ne change pas", () => {
  it("aucun fichier de l'app n'importe lernen1219.js ni ne lit concept:v2_lernen_1219 — sauf la LISTE FERMÉE de l'écran K-LERNEN-ECRAN (sous sa clé AUS, prouvée par lernen-ecran-1219.test.jsx)", () => {
    expect(nutzer()).toEqual(["src/modules/v2/anschluss/LernenKarte.jsx", "src/modules/v2/gedaechtnis/lernenEcran1219.js", "src/modules/v2/pilot/plan.js"]);   // plan.js : la clé NOMMÉE dans le plan de déploiement (donnée, aucune lecture)
  });
  it("contre-épreuve : le détecteur trouve bien un importeur quand il y en a un (le banc lui-même, compté à part)", () => {
    const s = fs.readFileSync("src/modules/v2/gedaechtnis/__tests__/lernen-1219.test.js", "utf8");
    expect(/lernen1219/.test(s)).toBe(true);
    expect(L.LERNEN_SCHALTER).toBe("concept:v2_lernen_1219");
  });
});
