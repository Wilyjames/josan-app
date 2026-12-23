// ============================================================
//  06.09.2026 (00 h) · KONF2 · S24 — « DER ABGELAUFENE SCHEIN SPERRT DIE
//  LOHN-FREIGABE », deuxième confirmation RENDUE ROUGE, réparée ici.
//
//  CE QUE LE MESUREUR A RENDU (S24.confirm.json, voie3, 23 h 46) — verdikt
//  ROUGE, les TROIS lignes `repariert[]` marquées `ecran_manquant:true` :
//    « 1 SEULE ligne au mois entier : "Ionuț Barbu" — non gesperrt … 0 ligne
//      sur 1 porte le jeton 🔒 … constat identique au passage précédent. »
//
//  ① UN FAUX ROUGE, ET IL EST DIT. La sonde `s22-s24-konf2-voie3` ne lit,
//  pour S24, QUE `tr.lm-row` et `.wchip.red` À L'INTÉRIEUR d'une ligne du
//  tableau. Or la réparation de 21 h avait précisément fait parler la surface
//  qui existe SANS ligne de paie — le bandeau `.hint.rot` du Lohn-Monat, qui
//  se rend avant « Keine Einsätze in diesem Monat ». La cellule rouge n°2
//  (« motif du cadenas nommant le type ET la date ») porte elle-même, dans son
//  champ `wo`, le mot « bandeau » : le repère existait, il n'a pas été
//  interrogé. Corrigé DANS LA SONDE (voir le `fix.json`).
//
//  ② UN VRAI ROUGE, QUE PERSONNE N'AVAIT NOMMÉ, ET QUI EST DÉJÀ À L'ÉCRAN
//  AUJOURD'HUI. `maPlanbar` rend un `gruende[]` STRUCTURÉ ; QUATRE lecteurs le
//  remettaient en phrase, chacun à sa façon, et trois disaient moins que la
//  porte :
//
//    · porte de la paie (lohn/repository.js) …… type + état + DATE  ✔ (05.09)
//    · bandeau du Lohn-Monat ………………………………………… type + état + DATE  ✔ (21 h)
//    · « WER IST NICHT PLANBAR » (Verwaltung) …… type + état, SANS DATE   ✘
//    · Lohn-Monat HÉRITÉ, refus « abgerechnet » … LE TYPE SEUL            ✘
//
//  Le troisième est L'ÉCRAN QUE LA MESURE TERRAIN DE S24 A RÉELLEMENT LU le
//  05.09 (24.json, acte 2), mot pour mot :
//      « 🔒 Ausbildungs- & FIT-Zertifikate (abgelaufen) · Bahnarzt-
//        Untersuchung (fehlt) · Aufenthaltstitel (fehlt) · Arbeitserlaubnis
//        (fehlt) · Prüfungsschein (fehlt) · Psychologische Untersuchung
//        (fehlt) »
//  — le type y est, la DATE non, alors que `ablaufAm` voyage dans `gruende`
//  depuis le 04.09. Doctrine S35 : « le motif dit le type ET DEPUIS QUAND ».
//
//  Le quatrième est un REFUS SUR DE L'ARGENT qui ne nommait que le type :
//  « ⛔ … : Bahnarzt-Untersuchung ». Manquant ? périmé ? non contrôlé ? Celui
//  qui le lit ne peut pas le savoir, donc ne sait pas quoi faire.
//
//  CE QUE ÇA CHANGE POUR LA PROCHAINE CONFIRMATION. Le radar « WER IST NICHT
//  PLANBAR » n'a besoin NI d'une ligne de paie, NI d'une écriture : le témoin
//  « P-A2-MA4 (Dorian Frei) » y siège DÉJÀ, avec son exemplaire périmé laissé
//  au sol le 05.09 (24.json, champ `sol`, bis 06.08.26). La cellule « motif du
//  cadenas nommant le type ET la date » se lit donc en LECTURE SEULE, sur deux
//  surfaces indépendantes, sans rejouer quoi que ce soit.
//
//  Une phrase recopiée est une phrase qui divergera (n°321, n°393). Elle se
//  fabrique désormais à UN endroit — `sperrGrundText`, à côté de `maPlanbar`
//  qui produit les `gruende` — et les quatre lecteurs l'appellent.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maPlanbar, sperrGrundText, sperrGruendeText, PRUEF_LABEL } from "../logic.js";
import { lohnSperrGrundText, lohnDokumentSperrText } from "../../lohn/repository.js";

// Même façon de lire une source que le banc KETTE voisin (agenten-hundert-s08-
// s24) : une URL relative au fichier, jamais le répertoire de travail.
const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// ---- Le sol EXACT de la mesure terrain du 05.09 (24.json, acte 2) ----------
const T_ZERT = { id: "t-zert", name: "Ausbildungs- & FIT-Zertifikate", pflicht: true };
const T_BAHN = { id: "t-bahn", name: "Bahnarzt-Untersuchung", pflicht: true };
const T_AUFE = { id: "t-aufe", name: "Aufenthaltstitel", pflicht: true };
const T_ARBE = { id: "t-arbe", name: "Arbeitserlaubnis", pflicht: true };
const T_PRUE = { id: "t-prue", name: "Prüfungsschein", pflicht: true };
const T_PSYC = { id: "t-psyc", name: "Psychologische Untersuchung", pflicht: true };
const TYPEN = [T_ZERT, T_BAHN, T_AUFE, T_ARBE, T_PRUE, T_PSYC];
// L'exemplaire LAISSÉ AU SOL le 05.09 sur le dossier de P-A2-MA4 (Dorian Frei).
const ZERT_PERIME = {
  id: "d-zert-1", mitarbeiterId: "ma-frei", typId: "t-zert", ablaufAm: "2026-08-06",
  createdAt: "2026-09-05T09:00:00.000Z", pruefung: { status: "geprueft" },
};
// Décision 13 : la maison tourne en `auch_fehlend` — c'est ce que la mesure
// terrain PROUVE (cinq motifs « fehlt » lus à l'écran sur un seul homme).
const SD_STRENG = { dokumentRegel: "auch_fehlend" };
const JETZT = new Date("2026-09-05T20:00:00.000Z");

describe("① S24 · LA PHRASE DU MOTIF — une seule autorité, quatre lecteurs", () => {
  it("SIGNATURE DU ROUGE : le motif d'un exemplaire périmé NOMME LA DATE", () => {
    // Doctrine S35, mot pour mot : « le motif dit le type ET depuis quand ».
    expect(sperrGrundText({ typName: T_ZERT.name, ablaufAm: "2026-08-06" }))
      .toBe("Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026)");
  });

  it("les quatre états gardent leur mot — et « ungueltig » ne sort pas en CODE", () => {
    expect(sperrGrundText({ typName: T_BAHN.name, fehlt: true }))
      .toBe("Bahnarzt-Untersuchung (fehlt)");
    expect(sperrGrundText({ typName: T_BAHN.name, pruef: "ungeprueft" }))
      .toBe("Bahnarzt-Untersuchung (liegt vor, noch nicht geprüft)");   // 23.12. : la pièce est là, la phrase le dit
    const ung = sperrGrundText({ typName: T_BAHN.name, pruef: "ungueltig" });
    expect(ung).toBe("Bahnarzt-Untersuchung (ungültig)");
    expect(ung).not.toMatch(/ungueltig/);
    // Un exemplaire périmé SANS date reste lisible : on n'invente rien.
    expect(sperrGrundText({ typName: T_BAHN.name })).toBe("Bahnarzt-Untersuchung (abgelaufen)");
    // Un motif sans type ne rend pas « undefined » à l'écran.
    expect(sperrGrundText({ fehlt: true })).toBe("Dokument (fehlt)");
    expect(sperrGrundText(null)).toBe("Dokument (abgelaufen)");
  });

  it("LA PORTE DE LA PAIE ET LA RÈGLE DISENT LA MÊME PHRASE — la même fonction", () => {
    // Le nom d'origine ne bouge pas (LohnBereich.jsx et les bancs S24
    // l'importent) : c'est la MÊME fonction, pas une seconde copie.
    expect(lohnSperrGrundText).toBe(sperrGrundText);
    expect(lohnDokumentSperrText("P-A2-MA4 (Dorian Frei)", [{ typName: T_ZERT.name, ablaufAm: "2026-08-06" }]))
      .toContain("Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026)");
  });

  it("le séparateur suit la surface : « · » pour une liste, « , » pour un refus", () => {
    const g = [{ typName: T_ZERT.name, ablaufAm: "2026-08-06" }, { typName: T_BAHN.name, fehlt: true }];
    expect(sperrGruendeText(g))
      .toBe("Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026) · Bahnarzt-Untersuchung (fehlt)");
    expect(sperrGruendeText(g, ", "))
      .toBe("Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026), Bahnarzt-Untersuchung (fehlt)");
    expect(sperrGruendeText(null)).toBe("");
    expect(sperrGruendeText([])).toBe("");
  });
});

describe("② S24 · LE SOL DE LA MESURE TERRAIN, REJOUÉ AU BANC", () => {
  const bloc = () => maPlanbar([ZERT_PERIME], TYPEN, [], JETZT, SD_STRENG);

  it("l'homme est bloqué : sans fonction il se lit Helfer (restes 2 A, 10.11.2026) — QUATRE motifs ; Sipo, les SIX lus à l'écran le 05.09", () => {
    const p = bloc();
    expect(p.planbar).toBe(false);
    const noms = p.gruende.map((g) => g.typName);
    expect(noms).toEqual(["Ausbildungs- & FIT-Zertifikate", "Aufenthaltstitel", "Arbeitserlaubnis", "Prüfungsschein"]);
    expect(maPlanbar([ZERT_PERIME], TYPEN, ["100 SI"], JETZT, SD_STRENG).gruende.map((g) => g.typName)).toEqual([
      "Ausbildungs- & FIT-Zertifikate", "Bahnarzt-Untersuchung", "Aufenthaltstitel",
      "Arbeitserlaubnis", "Prüfungsschein", "Psychologische Untersuchung"]);
    // Décision 13 : `auch_fehlend` RESTE — trois « fehlt » plus le périmé (Bahnarzt / Psycho ne sont pas dus à un Helfer).
    expect(p.gruende.filter((g) => g.fehlt)).toHaveLength(3);
    expect(p.gruende[0].ablaufAm).toBe("2026-08-06");
  });

  it("SIGNATURE DU ROUGE : la ligne rendue au radar porte la DATE", () => {
    const ligne = sperrGruendeText(bloc().gruende);
    // Ce que la mesure a lu le 05.09 — plus la date, qui manquait.
    expect(ligne).toBe(
      "Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026) · "   // restes 2 A : ni Bahnarzt ni Psycho pour un homme lu Helfer
      + "Aufenthaltstitel (fehlt) · Arbeitserlaubnis (fehlt) · Prüfungsschein (fehlt)"
      + "");
    expect(ligne).toContain("06.08.2026");
  });

  it("MESURE AVANT/APRÈS — les deux anciennes formules PERDENT ce qui manquait", () => {
    const g = bloc().gruende;
    // La formule du radar Verwaltung, telle qu'elle était (sans date).
    const ancienRadar = g.map((x) => x.typName
      + (x.fehlt ? " (fehlt)" : x.pruef ? ` (${PRUEF_LABEL[x.pruef] || x.pruef})` : " (abgelaufen)")).join(" · ");
    expect(ancienRadar).not.toContain("06.08.2026");
    expect(sperrGruendeText(g)).toContain("06.08.2026");
    // La formule du Lohn-Monat hérité, telle qu'elle était (le type seul).
    const ancienRefus = g.map((x) => x.typName).join(", ");
    expect(ancienRefus).not.toMatch(/abgelaufen|fehlt|06\.08\.2026/);
    const refus = sperrGruendeText(g, ", ");
    expect(refus).toContain("(abgelaufen 06.08.2026)");
    expect(refus).toContain("(fehlt)");
  });

  it("le régime lâche (`nur_abgelaufen`) reste ce qu'il est — un seul motif, daté", () => {
    const p = maPlanbar([ZERT_PERIME], TYPEN, [], JETZT, { dokumentRegel: "nur_abgelaufen" });
    expect(p.planbar).toBe(false);
    expect(sperrGruendeText(p.gruende))
      .toBe("Ausbildungs- & FIT-Zertifikate (abgelaufen 06.08.2026)");
  });

  it("dossier fermé — aucun motif, aucune phrase", () => {
    const complet = TYPEN.map((t, i) => ({
      id: `d-${i}`, mitarbeiterId: "ma-frei", typId: t.id, ablaufAm: "2029-01-01",
      createdAt: "2026-09-05T09:00:00.000Z", pruefung: { status: "geprueft" },
    }));
    const p = maPlanbar(complet, TYPEN, [], JETZT, SD_STRENG);
    expect(p.planbar).toBe(true);
    expect(sperrGruendeText(p.gruende)).toBe("");
  });
});

describe("③ S24 · KETTE — aucune des quatre surfaces ne recopie plus la phrase", () => {
  const VW = "../components/VerwaltungBereich.jsx";
  const LEG = "../../../legacy/App.jsx";
  const REP = "../../lohn/repository.js";
  const LOHN = "../../lohn/components/LohnBereich.jsx";

  it("« WER IST NICHT PLANBAR » appelle la règle, et ne la réécrit plus", () => {
    const t = src(VW);
    expect(t).toContain("sperrGruendeText(m.gruende)");
    expect(t).not.toContain("m.gruende.map((g) => g.typName");
  });

  it("le refus du Lohn-Monat HÉRITÉ nomme l'état, pas seulement le type", () => {
    const t = src(LEG);
    expect(t).toContain('sperrGruendeText(gesperrt.gruende,", ")');
    expect(t).not.toContain("gruende.map(g=>g.typName)");
  });

  it("la porte de la paie ne garde qu'un NOM, plus une seconde copie du texte", () => {
    const t = src(REP);
    expect(t).toContain("export const lohnSperrGrundText = sperrGrundText;");
    // La règle documentaire n'est plus recopiée de ce côté-ci.
    expect(t).not.toContain('return `${typ} (${tt("fehlt")})`;');
  });

  it("le bandeau du Lohn-Monat reste branché sur la même autorité (21 h)", () => {
    const t = src(LOHN);
    expect(t).toContain("lohnSperrGrundText");
    expect(t).toContain("lohnSperren.get(maIdVon(name, A))");   // M3.w9 : + la ligne A (lohn:gruppe_maid_1122)
  });
});
