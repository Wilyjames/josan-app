// C2-LERNEN (compte 2, lot 10, 18.12.2026) — concept 15.1 et concept 15.2 : valeurs par défaut réelles et sourcées (§2bis),
// clé concept:v2_gedaechtnis_1216 AUS = sortie identique. Données inventées, aucun nom réel.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";
import {
  VOREINSTELLUNG, revisionVon, reihenBegrenzen, lastKontrolleEingestellt, lektionAnlegenEingestellt,
  nachtAbfahrtLektionEingestellt, lektionenFaellig, LEKTION_SIGNAL,
} from "../voreinstellung.js";
import { lastKontrolle, nachtAbfahrtLektion } from "../lektionPruefung.js";
import { lektionAnlegen } from "../lektion.js";
import { berlinMinuten, berlinTeile } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
// PAIE (V2-RECETTE 19.12, ordre COORD) : git grep n'ouvre JAMAIS un fichier de paie — tout chemin contenant « lohn » (casse ignorée :
// LohnAusgleichHinweis.jsx, app-audit-lohn-*) et les noms de PAIE_NAME sont exclus par pathspec, AVANT toute lecture.
const __PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;   // B (pose n, 19.12) : copie EXACTE de PAIE_NAME de C (d2-alt-spuren.mjs : /i, dossiers src/__tests__/*lohn*/), en ligne — vague 2 de gedaechtnis/reinheit (aucun import hors v2) ; _paieSpur.js est plus faible (casse, extensions)
import { execFileSync as __execFile } from "node:child_process";
const __OHNE_PAIE = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,icase,glob)**/lohn*", ":(exclude)src/modules/lohn", ":!src/lib/woche.js", ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js"];

const RACINE = resolve(__dirname, "../../../../..");
const lire = (p) => readFileSync(resolve(RACINE, p), "utf8");
const n = (tag, uhr) => berlinMinuten(tag, uhr);

describe("concept 15.1 — les valeurs par défaut suivent leur source", () => {
  it("MIN_PAARE, SCHWELLE, 12 semaines : q6/wirkung.js", () => {
    const q6 = lire("src/modules/zwillingRegler/q6/wirkung.js");
    expect(q6).toMatch(new RegExp(`MIN_WOCHEN = ${VOREINSTELLUNG.minPaare.wert};`));
    expect(q6).toMatch(new RegExp(`SCHWELLE = ${VOREINSTELLUNG.schwelle.wert}`));
    expect(q6).toContain(`slice(-${VOREINSTELLUNG.verlaufWochen.wert})`);
  });
  it("früh = 24 Std. (bestaetigung/rueck.js), Toleranz = 0.05 (q1Konzept.js), Frist 5 Werktage (signalPlan.js)", () => {
    expect(lire("src/modules/bestaetigung/rueck.js")).toContain(`BESTAETIGUNG_FRIST_H = ${VOREINSTELLUNG.fruehMin.wert / 60};`);
    expect(lire("src/modules/zwillingRegler/q1Konzept/q1Konzept.js")).toContain(`BILANZ_TOLERANZ = ${VOREINSTELLUNG.lastToleranz.wert};`);
    expect(lire("src/modules/signale1216/signalPlan.js")).toMatch(/stufen: \[1, 2, 3, 5\]/);
    expect(LEKTION_SIGNAL.frist).toEqual({ wt: 5 });
  });
  it("aucune valeur vide, chacune a sa source", () => {
    for (const [k, v] of Object.entries(VOREINSTELLUNG)) {
      expect(v.wert, k).not.toBeNull();
      expect(v.quelle.length, k).toBeGreaterThan(10);
    }
  });
  it("historique limité aux 12 dernières semaines (lundis), zéro mesuré gardé", () => {
    const montage = Array.from({ length: 14 }, (_, i) => new Date(Date.UTC(2026, 8, 7 + 7 * i)).toISOString().slice(0, 10));
    const r = reihenBegrenzen({ 3: montage.map((m, i) => ({ montag: m, wert: i === 13 ? 0 : 50, umfang: "betrieb" })) });
    expect(r[3]).toHaveLength(12);
    expect(r[3][0].montag).toBe(montage[2]);
    expect(r[3][11]).toEqual({ montag: montage[13], wert: 0, umfang: "betrieb" });
  });
});

describe("concept 15.2 — la fiche d'une leçon, eingestellt", () => {
  it("révision = jour Berlin + 12 semaines, 00:00 Berlin, aussi à travers le changement d'heure", () => {
    expect(berlinTeile(revisionVon(n("2026-12-18", "10:00")))).toMatchObject({ tag: "2027-03-12", uhr: "00:00" });
    expect(berlinTeile(revisionVon(n("2027-03-01", "23:30")))).toMatchObject({ tag: "2027-05-24", uhr: "00:00" });
    expect(revisionVon(null)).toBeNull();
  });
  it("contrôle de charge : 5 % par défaut ; une tolérance donnée garde exactement l'ancien résultat", () => {
    const vorher = [{ last: 40 }], leicht = [{ last: 41 }], mehr = [{ last: 43 }];
    expect(lastKontrolleEingestellt({ vorher, nachher: leicht })).toMatchObject({ zustand: "vergleichbar", voreingestellt: ["lastToleranz"] });
    expect(lastKontrolleEingestellt({ vorher, nachher: mehr }).zustand).toBe("belasteter");
    const alt = lastKontrolle({ vorher, nachher: mehr, toleranz: 0.1 });
    expect(lastKontrolleEingestellt({ vorher, nachher: mehr, toleranz: 0.1 })).toEqual({ ...alt, voreingestellt: [] });
    expect(lastKontrolleEingestellt({ vorher, nachher: [{}] }).zustand).toBe("nicht_gemessen");
  });
  it("leçon : responsable einsatzleiter et révision posés ; sans instant, la révision manque (jamais inventée)", () => {
    const e = { frage: "F", vorfall: "V", bedingungen: ["B"], aktion: "A",
      faelle: [{ id: "1", abgeschlossen: true, guenstig: true }, { id: "2", abgeschlossen: false, guenstig: true }] };
    const l = lektionAnlegenEingestellt(e, { jetzt: n("2026-12-18", "10:00") });
    expect(l).toMatchObject({ verantwortlich: "einsatzleiter", revisionAm: n("2027-03-12", "00:00"), auswertbar: 1 });
    expect(l.voreingestellt).toEqual(["verantwortlich", "revisionAm"]);
    expect(l.fehlt).toEqual([]);
    expect(lektionAnlegenEingestellt(e).fehlt).toEqual(["revisionAm"]);
    const gegeben = { ...e, verantwortlich: "statistiker", revisionAm: 5 };
    expect(lektionAnlegenEingestellt(gegeben)).toEqual({ ...lektionAnlegen(gegeben), voreingestellt: [] });
  });
  it("départs de nuit : « früh » = 24 Std. par défaut ; données non lues → « nicht gelesen »", () => {
    const A = [
      { id: "a", abfahrt: n("2026-12-14", "22:00"), bestaetigtVorMin: 1500, umgeplant: false, abgeschlossen: true, ortTyp: "Strecke", transport: "Bus" },
      { id: "b", abfahrt: n("2026-12-15", "22:00"), bestaetigtVorMin: 600, umgeplant: true, abgeschlossen: true, ortTyp: "Strecke", transport: "Bus" },
    ];
    const r = nachtAbfahrtLektionEingestellt(A, { jetzt: n("2026-12-18", "10:00") });
    expect(r.voreingestellt).toEqual(["fruehMin", "revisionAm"]);
    expect(r.gruppen[0].frueh.auswertbar).toBe(1);
    expect(r.gruppen[0].spaet.auswertbar).toBe(1);
    expect(r.gruppen[0].frueh.aktion).toBe("Transport mindestens 1440 Min. vor Abfahrt bestätigt");
    expect(nachtAbfahrtLektionEingestellt(null)).toMatchObject({ gelesen: false, text: "Transportdaten nicht gelesen – keine Lektion" });
    const o = { fruehMin: 120, revisionAm: 7, verantwortlich: "einsatzleiter" };
    expect(nachtAbfahrtLektionEingestellt(A, o)).toEqual({ ...nachtAbfahrtLektion(A, o), voreingestellt: [] });
  });
  it("signal « Lektion zur Prüfung fällig » : due seulement si la date est passée ; sans date → à part", () => {
    const jetzt = n("2027-03-12", "08:00");
    const r = lektionenFaellig([{ revisionAm: n("2027-03-12", "00:00") }, { revisionAm: n("2027-04-01", "00:00") }, { revisionAm: null }], jetzt);
    expect(r.faellig).toHaveLength(1);
    expect(r.ohneDatum).toHaveLength(1);
    expect(r.text).toBe("1 Lektion zur Prüfung fällig");
    expect(lektionenFaellig([], null).text).toBe("Zeitpunkt nicht gelesen");
    expect(LEKTION_SIGNAL.an).toEqual(["einsatzleiter", "statistiker"]);
  });
});

describe("concept 15.1 / 15.2 — clé AUS = app identique, fiche, pureté", () => {
  it("aucun fichier de l'app n'importe voreinstellung.js (clé AUS : rien ne change à l'octet)", () => {
    const treffer = (() => { try { return __execFile("git", ["grep", "-l", "voreinstellung", "--", "src", ...__OHNE_PAIE], { cwd: RACINE, encoding: "utf8" }); } catch (e) { if (e.status === 1) return ""; throw e; } })()   // argv sans guillemets : la garde de C lit les pathspecs d'exclusion
      .split("\n").filter((f) => f && f.includes("gedaechtnis") && !f.includes("__tests__") && !f.endsWith("voreinstellung.js"));
    expect(treffer).toEqual([]);
  });
  it("fiche docs/schalter : clé, Profil, Empfehlung an, Lohn/Projekte manuell", () => {
    const p = resolve(RACINE, "docs/schalter/concept-v2-gedaechtnis-1216.md");
    expect(existsSync(p)).toBe(true);
    const f = readFileSync(p, "utf8");
    expect(f).toContain("concept:v2_gedaechtnis_1216");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toContain("Empfehlung: an");
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
  });
  it("pur", () => expect(reinheit(resolve(__dirname, "../voreinstellung.js"), { erlaubtUnter: resolve(__dirname, "../..") }).verboten).toEqual([]));
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les git grep de ce banc ne parcourent aucun fichier de paie", () => {
  it("git ls-files (suivis + non suivis) avec les mêmes pathspecs : des NOMS seulement, rien n'est ouvert", () => {
    const ls = (...spec) => __execFile("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...spec], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n").filter(Boolean);
    const istPaie = (f) => /lohn/i.test(f) || __PAIE_NAME.test(f);
    const gesucht = ls("src", ...__OHNE_PAIE);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);
    expect(ls("src").filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers
    const alle = ls("src");   // la liste complète (des noms) ; aucun chemin de paie n'est nommé à git
    for (const f of ["src/lib/woche.js", "src/components/LohnAusgleichHinweis.jsx", "src/modules/zeitbefund/maLohnSicht.js"]) if (alle.includes(f)) expect(gesucht, f).not.toContain(f);
  });
});
