// ============================================================
//  n°451 (24.09.2026) — UNE FONCTION DE LA MAISON PEUT-ELLE SPERRER ?
//
//  LA QUESTION, posée par le propriétaire le 17.09 en fermant les fonctions réglables :
//  « ein Prüfungsschein-Typ für 450 FLAPO, falls diese Funktion sperren soll ».
//  Autrement dit : maintenant que la maison peut CRÉER une fonction (450
//  FLAPO, Flankenschutzposten), peut-elle aussi exiger un papier pour elle, ou
//  bien la porte ne sait-elle fermer que les treize fonctions du Nachweis ?
//
//  CE QUE CE BANC ÉTABLIT, et c'est la réponse : OUI, le mécanisme est
//  complet, et il ne manque QUE la décision de créer le type.
//    ① les onze Prüfungsscheine STANDARD sont calculés une fois, sur les
//       treize fonctions du Nachweis : une fonction créée après coup n'en
//       reçoit jamais — c'est pour cela que 450 FLAPO ne ferme rien
//       aujourd'hui, et ce n'est pas un défaut, c'est un réglage absent ;
//    ② l'écran des Dokumenttypen propose les fonctions du catalogue VIVANT :
//       dès que la maison a créé 450 FLAPO, la case « 450 FLAPO » existe dans
//       l'éditeur de type, à cocher comme les autres ;
//    ③ un type qui nomme « 450 » ferme la fonction 450 exactement comme les
//       autres : la porte refuse, et le motif NOMME le sigle (« nicht planbar
//       als FLAPO ») ;
//    ④ et il ne ferme QUE celle-là : un homme planifié sur une autre fonction
//       n'est pas touché.
//
//  CE QUI RESTE À LE PROPRIÉTAIRE : créer le type (Verwaltung › Dokumente & Scheine ›
//  Dokumenttyp, sans « Pflicht », en cochant 450 FLAPO). Le banc ne décide pas
//  à sa place — il prouve que le geste suffit.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { FUNKTIONS_KATALOG, EINGEBAUTE_CODES, setEigeneFunktionen,
  funktionsKuerzel } from "../../../lib/funktionen.js";
import { PRUEFUNGSSCHEIN_TYPEN_STANDARD, pruefungsscheinName } from "../repository.js";
import { maPlanbar, sperrGruendeText, istVoraussetzung } from "../logic.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const JETZT = new Date("2026-09-24T08:00:00.000Z");
const EIGEN = { code: "450", kuerzel: "FLAPO", name: "Flankenschutzposten" };
const GEPRUEFT = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };

const typFuer = (code, name) => ({ id: "t-" + code, name, kategorie: "pruefung",
  pflicht: false, voraussetzungFuerFunktionen: [code], warnungTage: [30, 7] });
const dok = (typId, ablauf) => ({ id: "d-" + typId, mitarbeiterId: "m1", typId,
  ausgestelltAm: "2025-01-01", ablaufAm: ablauf, deletedAt: null, pruefung: GEPRUEFT });

afterEach(() => { setEigeneFunktionen([]); });

describe("① pourquoi 450 FLAPO ne ferme rien aujourd'hui", () => {
  it("les Prüfungsscheine standard sont ceux du Nachweis, et eux seuls", () => {
    const codes = PRUEFUNGSSCHEIN_TYPEN_STANDARD
      .flatMap((t) => t.voraussetzungFuerFunktionen);
    for (const c of codes) expect(EINGEBAUTE_CODES).toContain(c);
    expect(codes).not.toContain("450");
  });
  it("créer la fonction ne crée AUCUN papier : le catalogue grandit, le registre des types non", () => {
    const vorher = PRUEFUNGSSCHEIN_TYPEN_STANDARD.length;
    setEigeneFunktionen([EIGEN]);
    expect(FUNKTIONS_KATALOG.some((f) => f.code === "450")).toBe(true);
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD.length, "la liste standard est figée à son calcul")
      .toBe(vorher);
    // Et c'est bien la CAUSE du « FLAPO ne sperrt pas » : sans type, rien à exiger.
    expect(maPlanbar([], PRUEFUNGSSCHEIN_TYPEN_STANDARD, ["450 FLAPO"], JETZT).planbar).toBe(true);
  });
});

describe("② l'éditeur de type propose les fonctions du catalogue VIVANT", () => {
  const VW = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
  it("les cases à cocher viennent de FUNKTIONS_KATALOG, pas d'une liste recopiée", () => {
    expect(VW).toContain("{FUNKTIONS_KATALOG.map((f) => (");
    expect(VW).toContain('data-testid={"dokumenttyp-funktion-" + f.code}');
  });
  it("une fonction créée par la maison y apparaît donc, avec son code et son sigle", () => {
    setEigeneFunktionen([EIGEN]);
    const eintrag = FUNKTIONS_KATALOG.find((f) => f.code === "450");
    expect(eintrag).toBeTruthy();
    expect(`${eintrag.code} ${eintrag.kuerzel}`).toBe("450 FLAPO");
    expect(pruefungsscheinName(eintrag)).toBe("Prüfungsschein 450 FLAPO Flankenschutzposten");
  });
});

describe("③ un type qui nomme 450 ferme la fonction 450, comme n'importe quelle autre", () => {
  it("papier manquant sous le régime strict : la porte refuse et nomme FLAPO", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = typFuer("450", pruefungsscheinName(EIGEN));
    expect(istVoraussetzung(typ, ["450 FLAPO"]), "le type se reconnaît comme condition").toBe(true);
    const p = maPlanbar([], [typ], ["450 FLAPO"], JETZT, { dokumentRegel: "auch_fehlend" });
    expect(p.planbar).toBe(false);
    expect(sperrGruendeText(p.gruende)).toContain("Prüfungsschein 450 FLAPO Flankenschutzposten");
    expect(sperrGruendeText(p.gruende)).toContain("nicht planbar als FLAPO");
    expect(funktionsKuerzel("450")).toBe("FLAPO");
  });
  it("papier périmé : même refus, et la date part avec le motif", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = typFuer("450", pruefungsscheinName(EIGEN));
    const p = maPlanbar([dok("t-450", "2026-08-31")], [typ], ["450 FLAPO"], JETZT);
    expect(p.planbar).toBe(false);
    expect(sperrGruendeText(p.gruende)).toContain("abgelaufen");
  });
  it("papier valide et contrôlé : la porte s'ouvre", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = typFuer("450", pruefungsscheinName(EIGEN));
    expect(maPlanbar([dok("t-450", "2027-12-31")], [typ], ["450 FLAPO"], JETZT).planbar).toBe(true);
  });
});

describe("④ et il ne ferme QUE la fonction qu'il nomme", () => {
  it("le même homme, planifié en 100 SI, n'est pas touché par le papier du FLAPO", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = typFuer("450", pruefungsscheinName(EIGEN));
    expect(maPlanbar([], [typ], ["100 SI"], JETZT, { dokumentRegel: "auch_fehlend" }).planbar).toBe(true);
    expect(maPlanbar([], [typ], ["450 FLAPO"], JETZT, { dokumentRegel: "auch_fehlend" }).planbar).toBe(false);
  });
  it("en Doppelfunktion « SI/FLAPO », la porte ferme sur la seconde aussi", () => {
    setEigeneFunktionen([EIGEN]);
    const typ = typFuer("450", pruefungsscheinName(EIGEN));
    // La porte juge la PAIRE depuis le 17.09 : la seconde fonction compte.
    const p = maPlanbar([], [typ], ["100 SI", "450 FLAPO"], JETZT, { dokumentRegel: "auch_fehlend" });
    expect(p.planbar).toBe(false);
    expect(sperrGruendeText(p.gruende)).toContain("nicht planbar als FLAPO");
  });
});
