// ============================================================
//  V2 · PILOT (AUDIT §17, 18.12.2026) — banc de concept:v2_pilot_1218 : AUS = rien (personne n'importe le module),
//  P1 fiche d'une différence (17.4), P2 différences V1/V2 (17.3), P3 suspension (17.3), P4 passage (17.4).
// ============================================================
import { execFileSync } from "node:child_process";
import fs from "node:fs";
// RACCORD (19.12, COORD) : `git grep` ne parcourt JAMAIS le contenu de la paie — pathspecs :(exclude) de C, mot pour mot ceux de
// PAIE_AUSSCHLUSS (docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs), concordance vérifiée par le banc.
const PAIE_AUSSCHLUSS = [":(exclude,glob)**/lohn*", ":(exclude,glob)**/lohnsaetze*", ":(exclude)src/modules/lohn", ":(exclude,glob)src/lib/lohn*",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js",
  ":(exclude,glob)**/maLohnSicht.js", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/lib/woche.js"];   // = d2-alt-spuren.mjs (garde resserrée, c3/rouges-preex2-ab-1220)
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import {
  V2_PILOT, pilotAn, PHASEN, GRUENDE, abweichungenFinden, abweichungPruefen, aussetzenPruefen, passageEntscheiden, pilotStand,
} from "../pilot1218.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));

const voll = (x = {}) => ({
  id: "A", vorschlagV1: "SI · X", varianteV2: "SI · offen", versionen: { Wochenplan: "v7" },
  entscheidung: { grund: "konflikt", begruendung: "X kann nicht zwei Nächte", wer: "Disposition" }, ...x,
});

describe("V2 · PILOT · clé AUS", () => {
  it("la clé est AUS par défaut et pilotStand ne calcule rien", () => {
    expect(V2_PILOT).toBe("concept:v2_pilot_1218");
    expect(pilotAn()).toBe(false);
    expect(pilotStand({ zeilen: [{ id: "A", v1: "gedeckt", v2: "nicht_moeglich" }] })).toBe(null);
  });
  it("seuls les fichiers du branchement C2-PILOT-BRANCHE importent le module (hors bancs) : AUS = app identique", () => {
    // C2-PILOT-BRANCHE (F36) : la carte de l'écran Pilot (porte pilotAn, AUS → null) et son modèle pur ; personne d'autre.
    let out = "";
    try { out = execFileSync("git", ["grep", "-l", "pilot1218", "--", "src", ...PAIE_AUSSCHLUSS, ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { cwd: WURZEL, encoding: "utf8" }); } catch { out = ""; }
    const nutzer = out.split("\n").filter(Boolean).filter((f) => !f.includes("/__tests__/") && f !== "src/modules/v2/pilot/pilot1218.js");
    expect(nutzer.sort()).toEqual(["src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx", "src/modules/v2/pilot/branche.js", "src/modules/v2/pilot/passage1220.js"]);   // + passage1220.js : lot 26 n°105 (concept:v2_pilot_passage_1220, AUS ; cause 212bfc1e392) — le cite en commentaire seulement (l. 4), ne l'importe pas
  });
  it("contre-épreuve paie : le parcours de `git grep` exclut tous les fichiers de paie (noms seulement, aucun contenu lu)", () => {
    const quelle = fs.readFileSync(path.join(WURZEL, "docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"), "utf8");
    expect(quelle.replace(/\s+/g, " ")).toContain(`export const PAIE_AUSSCHLUSS = ${JSON.stringify(PAIE_AUSSCHLUSS).replace(/","/g, '", "')};`);
    expect(quelle).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
    const namen = (spec) => execFileSync("git", ["ls-files", "--", ...spec], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean);   // noms, jamais le contenu ; ALLUMAGE n°116 (20.12) : ENOBUFS — tampon 64 Mio (la liste de src dépasse 1 Mio)
    const alle = namen(["src"]); const geprueft = namen(["src", ...PAIE_AUSSCHLUSS]);
    for (const n of ["src/lib/woche.js", "src/modules/lohn"]) { expect(PAIE_NAME.test(n) || PAIE_NAME.test(n + "/x.js"), n).toBe(true); expect(fs.existsSync(path.join(WURZEL, n)), n).toBe(true); }   // il y a bien de la paie sous src/ (existsSync sur des noms connus : la garde de suite tait la paie dans ls-files — COORD 09:16Z (b)) …
    expect(geprueft.filter((f) => PAIE_NAME.test(f))).toEqual([]);              // … et le parcours n'en voit aucune
    expect(geprueft).toContain("src/modules/v2/pilot/branche.js");               // le reste est toujours parcouru
    expect(geprueft.length).toBe(alle.length - alle.filter((f) => PAIE_NAME.test(f) || /(^|\/)[^/]*lohn[^/]*\//i.test(f)).length);   // C2 22.12 : + les dossiers « …lohn…/ » à toute profondeur (src/__tests__/vt-lns/lohn/), que le filtre « **/*lohn*/** » exclut aussi
  });
  it("AN : le bilan est rendu", () => {
    const s = pilotStand({ zeilen: [{ id: "A", v1: "gedeckt", v2: "bereit" }], befunde: {} }, { an: () => true });
    expect(s.vergleich.gleich).toBe(1);
    expect(s.aussetzen.urteil).toBe("unklar");
    expect(s.passage.naechste).toBe("lesepilot");
  });
});

describe("V2 · PILOT · 17.3 phases et différences V1/V2", () => {
  it("cinq phases, dans l'ordre du concept", () => {
    expect(PHASEN.map((p) => p.key)).toEqual(["referenz", "vergleich", "lesepilot", "vorbereitung", "ausweitung"]);
  });
  it("même cran = égal ; V2 plus strict ou plus doux est dit ; « nicht beurteilbar » à part, jamais égal", () => {
    const r = abweichungenFinden([
      { id: "A", v1: "gedeckt", v2: "bereit" },
      { id: "B", v1: "gedeckt", v2: "nicht_moeglich" },
      { id: "C", v1: "luecke", v2: "zu_bestaetigen" },
      { id: "D", v1: "nicht_beurteilbar", v2: "bereit" },
      { id: "E", v1: "zu_bestaetigen", v2: "bereit", wichtig: false },
    ]);
    expect(r.gleich).toBe(1);
    expect(r.nichtVergleichbar).toEqual(["D"]);
    expect(r.abweichungen).toEqual([
      { id: "B", v1: "gedeckt", v2: "nicht_moeglich", richtung: "v2_strenger", wichtig: true },
      { id: "C", v1: "luecke", v2: "zu_bestaetigen", richtung: "v2_milder", wichtig: true },
      { id: "E", v1: "zu_bestaetigen", v2: "bereit", richtung: "v2_milder", wichtig: false },
    ]);
  });
});

describe("V2 · PILOT · 17.4 fiche d'une différence", () => {
  it("les six motifs du concept", () => {
    expect(Object.keys(GRUENDE)).toEqual(["umfang", "daten", "regel", "konflikt", "loesung", "erklaerung"]);
  });
  it("fiche complète (conflit réel : pas de correction à rejouer)", () => {
    expect(abweichungPruefen(voll())).toEqual({ id: "A", vollstaendig: true, fehlt: [], grund: "Echter Konflikt", motiv: "echter_konflikt", korrektur: false, nachgespielt: "nicht noetig" });
  });
  it("ce qui manque est nommé, rien n'est complété", () => {
    const r = abweichungPruefen({ id: "B", entscheidung: { grund: "irgendwas" } });
    expect(r.vollstaendig).toBe(false);
    expect(r.fehlt).toEqual(["Heutiger Vorschlag fehlt", "V2-Variante fehlt", "Gelesene Versionen fehlen", "Grund nicht eingeordnet", "Begründung fehlt", "Verantwortliche Person fehlt"]);
  });
  it("une correction se rejoue avec le cas qui l'a révélée : absent ou rouge → incomplet", () => {
    const regel = voll({ entscheidung: { grund: "regel", begruendung: "Ruhezeit falsch", wer: "Disposition" } });
    expect(abweichungPruefen(regel).fehlt).toEqual(["Korrektur nicht mit dem auslösenden Fall nachgespielt"]);
    expect(abweichungPruefen({ ...regel, nachgespielt: { fall: "R04", ergebnis: "rot" } }).nachgespielt).toBe("rot");
    expect(abweichungPruefen({ ...regel, nachgespielt: { fall: "R04", ergebnis: "gruen" } }).vollstaendig).toBe(true);
  });
});

describe("V2 · PILOT · 17.3 suspension et 17.4 passage", () => {
  it("un seul cas constaté suspend ; cinq zéros lus → weiter ; une mesure absente → unklar, jamais 0", () => {
    const null5 = { geschuetztVerschoben: 0, doppelteWirkung: 0, vertraulichSichtbar: 0, simulationSchreibt: 0, pilotErzeugtAkt: 0 };
    expect(aussetzenPruefen({ ...null5, doppelteWirkung: 1 }))
      .toEqual({ aussetzen: true, gruende: ["Eine Anfrage hat zwei Wirkungen erzeugt (1×)"], nichtGemessen: [], urteil: "aussetzen" });
    expect(aussetzenPruefen(null5).urteil).toBe("weiter");
    expect(aussetzenPruefen({ ...null5, pilotErzeugtAkt: 2 }).urteil).toBe("aussetzen");   // 17.4 : le pilote ne crée aucun acte
    const u = aussetzenPruefen({ geschuetztVerschoben: 0, doppelteWirkung: 0, vertraulichSichtbar: null, simulationSchreibt: 0 });
    expect(u.urteil).toBe("unklar");
    expect(u.nichtGemessen).toEqual(["Ein vertrauliches Dossier war ohne Recht sichtbar: nicht gemessen", "Der Pilot hat eine Zuteilung, Buchung oder Nachricht erzeugt: nicht gemessen"]);
  });
  const ROLLEN = { disposition_geprueft: true, ressourcen_bestaetigt: true, fach_validiert: true, direktion_entscheidet: true };
  it("préparation seulement si cas critiques expliqués, recettes vertes, arrêt testé ET les quatre rôles (plan.js)", () => {
    const ok = passageEntscheiden({ abweichungen: [voll()], recetteGruen: true, stoppGetestet: true, rollen: ROLLEN });
    expect([ok.naechste, ok.gruende, ok.offen, ok.uebergang.entscheidung]).toEqual(["vorbereitung", [], 0, "Vorbereitung"]);
    const ohneRollen = passageEntscheiden({ abweichungen: [voll()], recetteGruen: true, stoppGetestet: true });
    expect(ohneRollen.naechste).toBe("lesepilot");
    expect(ohneRollen.gruende).toEqual([
      "Disposition hat Zuteilungen und Alternativen geprüft: nicht gemessen", "Ressourcen haben die Kapazitäten bestätigt: nicht gemessen",
      "Fachverantwortlicher hat Einheiten und Rechte validiert: nicht gemessen", "Geschäftsführung entscheidet über den nächsten Schritt: nicht gemessen"]);
    const r = passageEntscheiden({ abweichungen: [{ id: "X" }, { id: "Y", wichtig: false }], recetteGruen: false, rollen: { ...ROLLEN, fach_validiert: false } });
    expect([r.naechste, r.offen]).toEqual(["lesepilot", 1]);
    expect(r.gruende).toEqual(["1 wichtige Abweichung nicht erklärt", "Tests des Umfangs nicht grün", "Stopp-Test: nicht gemessen",
      "Fachverantwortlicher hat Einheiten und Rechte validiert: nein"]);
  });
});

// ------------------------------------------------------------
//  COHÉRENCE avec plan.js (compte 2, C2-PILOT) : mêmes listes du concept, même ordre, mêmes verdicts.
// ------------------------------------------------------------
import { PHASEN as PLAN_PHASEN, MOTIVE, ANHALTEN, anhaltenPruefen, uebergangPruefen, abweichungAnlegen } from "../plan.js";
import { PHASE_ZU_PLAN, GRUND_ZU_MOTIV, AUSSETZ_ZU_ANHALTEN, AUSSETZ_GRUENDE, ROLLEN_PASSAGE } from "../pilot1218.js";
import { UEBERGANG } from "../plan.js";

const ROLLEN = { disposition_geprueft: true, ressourcen_bestaetigt: true, fach_validiert: true, direktion_entscheidet: true };
describe("V2 · PILOT · cohérence avec plan.js (compte 2)", () => {
  it("les cinq phases : même ordre", () => {
    expect(PHASEN.map((p) => PHASE_ZU_PLAN[p.key])).toEqual(PLAN_PHASEN.map((p) => p.key));
  });
  it("les six motifs : même ordre, correspondance un pour un", () => {
    expect(Object.keys(GRUENDE).map((g) => GRUND_ZU_MOTIV[g])).toEqual(MOTIVE.map((m) => m.key));
    for (const m of MOTIVE) expect(abweichungPruefen(voll({ entscheidung: { grund: m.key, begruendung: "b", wer: "Disposition" }, nachgespielt: { fall: "F", ergebnis: "gruen" } })).motiv).toBe(m.key);
  });
  it("les motifs de suspension : les cinq de plan.js, même ordre, même verdict", () => {
    expect(AUSSETZ_GRUENDE.map((g) => AUSSETZ_ZU_ANHALTEN[g.key])).toEqual(ANHALTEN.map((a) => a.key));
    const wort = { aussetzen: "anhalten", weiter: "weiter", unklar: "nicht gemessen" };
    for (const werte of [[0, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 3], [0, null, 0, 0, 0], [null, null, null, null, null], [2, null, 0, 0, 0]]) {
      const mein = {}, sein = {};
      AUSSETZ_GRUENDE.forEach((g, i) => { mein[g.key] = werte[i]; sein[AUSSETZ_ZU_ANHALTEN[g.key]] = werte[i]; });
      expect(wort[aussetzenPruefen(mein).urteil], JSON.stringify(werte)).toBe(anhaltenPruefen(sein).zustand);
    }
  });
  it("le passage : les rôles de plan.js, et la même décision que uebergangPruefen", () => {
    expect(UEBERGANG.filter((u) => u.wer).map((u) => u.key).sort()).toEqual([...ROLLEN_PASSAGE].sort());
    for (const recette of [true, false, null]) for (const stopp of [true, null]) for (const fach of [true, false, null]) {
      const r = passageEntscheiden({ abweichungen: [voll()], recetteGruen: recette, stoppGetestet: stopp, rollen: { ...ROLLEN, fach_validiert: fach } });
      const u = uebergangPruefen({ kritische_erklaert: true, rezepte_ok: recette, stopp_getestet: stopp, disposition_geprueft: true, ressourcen_bestaetigt: true, fach_validiert: fach, direktion_entscheidet: true });
      expect(r.naechste === "vorbereitung", `${recette}/${stopp}/${fach}`).toBe(u.entscheidung === "Vorbereitung");
    }
  });
  it("écart FERMÉ (A27) : la fiche de plan.js refuse aussi une correction sans rejeu — une seule règle", () => {
    const sans = { aktuell: "SI · X", v2: "SI · offen", versionen: { Wochenplan: "v7" }, entscheidung: "korrigiert", begruendung: "Ruhezeit", motiv: "regel_falsch" };
    expect(abweichungAnlegen(sans)).toEqual({ fehler: true, fehlt: ["fall"] });   // plan.js : refusée (A27)
    expect(abweichungPruefen(voll({ entscheidung: { grund: "regel_falsch", begruendung: "Ruhezeit", wer: "Disposition" } })).vollstaendig).toBe(false);   // concept 17.4 : « rejouer chaque correction »
  });
});
