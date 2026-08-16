// ============================================================
//  16.08 · TEST 23 · DÉFAUT n°189 — « TEAM VOM VORTAG » ÉCARTAIT
//  QUELQU'UN SANS JAMAIS DIRE QUI, NI POURQUOI.
//
//  Le TEST 23, mot pour mot : « Utilise la reprise du team de la veille.
//  Vérifie : qui est repris, QUI NE L'EST PAS ; malade, congé, storniert ;
//  rien n'est repris en silence. »
//
//  Joué en production le 16.08, KW 34, bloc `P-TEST17-STORNO`, preuve
//  DIFFÉRENTIELLE (P5) — même geste, une seule condition retournée :
//
//    A. T4-MA-STORNO disponible  -> « übernommen (2) », les 2 lignes remplies
//    B. T4-MA-STORNO « nicht verfügbar » le jeudi (réglé par le vrai chemin
//       de l'app : Mitarbeiter-Ansicht > Profil > MEINE VERFÜGBARKEIT,
//       ✓ -> ✚ -> ✕, vérifié après rechargement complet)
//       -> ligne 1 : « Name … » VIDE
//          ligne 2 : T14-MA-B
//          et AUCUNE trace de T4-MA-STORNO nulle part.
//
//  Le plus dur est là : tant que la personne est PLANIFIÉE, l'écran la nomme
//  et la motive — mesuré :
//        ⛔ NICHT MÖGLICH (1)
//        T4-MA-STORNO   NICHT VERFÜGBAR   → Verfügbarkeit klären
//  Ce panneau ne liste que les gens POSÉS sur le jour. La reprise, en ne la
//  posant pas, efface le seul endroit qui l'aurait nommée. Plus la personne
//  est écartée, moins l'app en parle.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. La porte motive
//  depuis toujours ; son propre commentaire le dit : « Rend
//  `{erlaubt, gruende[]}` — et jamais un refus sans motif : "un refus exige
//  son motif" est une décision de cette maison (09.08) ». L'appelant prenait
//  `tuerFuerName(...).erlaubt` et jetait `gruende` ; `teamVomVortagAnwenden`
//  ne collectait que les REPRIS. Le motif existait, il n'avait aucun chemin
//  jusqu'à l'écran. Aucun calcul n'était faux : c'est un défaut d'ADRESSAGE,
//  le huitième de cette campagne (n°177, 180, 182, 183, 185, 186, 188).
//
//  LE VOISIN QUI FAIT DÉJÀ BIEN (la convention de la maison décide) :
//    · `zellenRefusText` compose « ⛔ <nom> kann nicht eingeplant werden —
//      <motifs> », et son commentaire dit « pour que les SIX ÉCRANS qui
//      écrivent disent tous la même chose ». Team vom Vortag est le
//      septième — et il se taisait. On réutilise sa phrase, donc AUCUNE
//      chaîne nouvelle, donc aucune traduction à produire (I6).
//    · le dialogue « Tag deaktivieren ? » NOMME les partants :
//      « 2 eingeplante Person(en) werden von diesem Tag entfernt.
//        T4-MA-STORNO, T14-MA-B » — mesuré à l'écran le même jour.
//
//  BALAYAGE DU MOTIF, pas du fichier. `.erlaubt` apparaît 13 fois. Trois
//  seulement lisent la porte sans son motif, et elles ne posent PAS la même
//  question — le tri est le vrai travail :
//    · `teamVomVortag`            — le défaut : une personne DÉSIGNÉE par le
//      jour source, que l'utilisateur s'attend à retrouver, disparaît.
//    · la liste « qui pourrait remplacer » (App.jsx) et `planungsAssistent`
//      — des FILTRES DE SUGGESTIONS : personne n'y était nommément attendu.
//      Énumérer tous les non-proposés avec leurs motifs y serait du bruit,
//      et le commentaire de l'assistant revendique l'exclusion silencieuse.
//      NON TOUCHÉS — même tri qu'au n°186 sur les 26 `=== "Storniert"`.
//
//  PISTE OUVERTE, NON ÉTABLIE (P4) : `copyWeek` (App.jsx) recopie une
//  semaine entière +7 jours sans consulter la porte UNE SEULE FOIS. Ce
//  serait la famille (iii), un déclencheur absent. Lu dans le code, JAMAIS
//  joué à l'écran : ce n'est donc pas un verdict, et rien n'a été corrigé
//  là-bas à l'aveugle. Inscrit au ledger pour être joué.
// ============================================================
import { describe, it, expect } from "vitest";
import { teamVomVortagAnwenden, letzterTagMitTeam } from "../lib/vortag.js";
import { darfEingeplantWerden, sperrText, SPERRE,
  personDerZelle } from "../modules/einsatzsteuerung/logic.js";

/** Le jeudi 20.08.2026 — le jour cible mesuré en production. */
const DONNERSTAG = new Date(2026, 7, 20);
const leerPd = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** Le bloc `P-TEST17-STORNO` tel qu'il vit en production : le mercredi
 *  (source) porte les deux personnes, le jeudi (cible) est vide. */
function block() {
  const b = {
    titles: ["", "", "P-TEST17-STORNO", "P-TEST17-STORNO", "", "", ""],
    days: Array(7).fill(null).map(() => ({})),
    pers: [{ perDay: Array(7).fill(null).map(leerPd) },
      { perDay: Array(7).fill(null).map(leerPd) }],
  };
  b.days[2] = { uhrzeit: "07:00-15:00", status: "Storniert" };
  b.days[3] = { uhrzeit: "07:00-15:00", status: "" };
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "", maId: "74mhuf0" };
  b.pers[1].perDay[2] = { funktion: "100 SI", gemeldet: "T14-MA-B", abgerechnet: "", auto: "", maId: "3r9br6e" };
  return b;
}

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la reprise seule, par sa surface exportée.
// ------------------------------------------------------------
describe("n°189 · UNIT — qui est repris, qui ne l'est pas", () => {
  it("① sans aucune porte, les deux passent — le cas ordinaire n'a pas bougé", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3);
    expect(r.namen.sort()).toEqual(["T14-MA-B", "T4-MA-STORNO"]);
    expect(r.abgelehnt).toEqual([]);
  });

  it("② ⭐ un refus rend le NOM de l'écarté — c'était le trou", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n) => ({ erlaubt: n !== "T4-MA-STORNO", gruende: [] }) });
    expect(r.namen).toEqual(["T14-MA-B"]);
    expect(r.abgelehnt.map((a) => a.name)).toEqual(["T4-MA-STORNO"]);
  });

  it("③ ⭐ et il rend le MOTIF avec — un refus sans motif n'en est pas un", () => {
    const gruende = [{ code: SPERRE.NICHT_VERFUEGBAR, text: "nicht verfügbar" }];
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n) => ({ erlaubt: n !== "T4-MA-STORNO", gruende }) });
    expect(r.abgelehnt[0].gruende).toEqual(gruende);
  });

  it("④ ⭐ le défaut d'origine, REJOUÉ : l'ancien prédicat booléen ne portait "
    + "AUCUN motif — l'écran ne pouvait rien dire même en le voulant", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n) => n !== "T4-MA-STORNO" });   // l'ancienne forme, `.erlaubt`
    expect(r.namen, "le refus lui-même marchait déjà").toEqual(["T14-MA-B"]);
    expect(r.abgelehnt[0].name, "le nom, lui, est désormais là").toBe("T4-MA-STORNO");
    expect(r.abgelehnt[0].gruende,
      "mais un booléen ne transporte aucun motif : voilà pourquoi l'appelant "
      + "doit passer le VERDICT COMPLET, et pas `.erlaubt`").toEqual([]);
  });

  it("⑤ la ligne déjà pourvue n'est pas un refus — personne à nommer", () => {
    const b = block();
    b.pers[0].perDay[3] = { funktion: "300 SAS", gemeldet: "Teddy", abgerechnet: "", auto: "" };
    const r = teamVomVortagAnwenden(b, 2, 3,
      { darfName: () => ({ erlaubt: false, gruende: [{ code: SPERRE.NICHT_VERFUEGBAR, text: "x" }] }) });
    expect(b.pers[0].perDay[3].gemeldet, "la saisie de l'utilisateur reste").toBe("Teddy");
    expect(r.abgelehnt.map((a) => a.name),
      "la porte n'est même pas consultée sur une ligne prise").toEqual(["T14-MA-B"]);
  });

  it("⑥ un refus laisse la FONCTION posée — la ligne reste à pourvoir", () => {
    const b = block();
    teamVomVortagAnwenden(b, 2, 3, { darfName: () => ({ erlaubt: false, gruende: [] }) });
    expect(b.pers[0].perDay[3].funktion, "sinon le poste disparaît du plan").toBe("100 SI");
    expect(b.pers[0].perDay[3].gemeldet, "mais sans le nom").toBe("");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la chaîne RÉELLE, sans un seul substitut.
//    personDerZelle + darfEingeplantWerden  (einsatzsteuerung)
//        -> teamVomVortagAnwenden           (lib/vortag)
//            -> sperrText                   (einsatzsteuerung)
//  Sens 1 (porte -> reprise)  : le verdict de la VRAIE porte décide qui reste.
//  Sens 2 (reprise -> écran)  : les `gruende` transportés produisent, par le
//    VRAI formateur, la phrase que l'Einsatzleiter lit.
//  Rien n'est simulé : ces trois modules sont purs, il n'y a aucune I/O à
//  neutraliser — donc aucune excuse pour jouer autre chose que le vrai.
// ------------------------------------------------------------
describe("n°189 · KETTE — de la porte jusqu'à la phrase lue à l'écran", () => {
  const stammdaten = { mitarbeiter: [
    { id: "74mhuf0", name: "T4-MA-STORNO" },
    { id: "3r9br6e", name: "T14-MA-B" }] };

  /** Le contexte de la porte, réduit à ce que la mesure a réellement posé :
   *  T4-MA-STORNO « nicht verfügbar » le jeudi 20.08, personne d'autre. */
  const kontext = { stammdaten, verfuegbarkeit: { "74mhuf0": { "2026-08-20": "nein" } } };

  /** `tuerFuerName` d'App.jsx, à l'identique : nom -> personne résolue -> porte. */
  const tuerFuerName = (name, dd, funktion) =>
    darfEingeplantWerden(personDerZelle(stammdaten, { gemeldet: name }).ma,
      { datum: dd, funktion }, kontext);

  it("⑦ la source est bien le mercredi — la reprise part du dernier jour tenu", () => {
    expect(letzterTagMitTeam(block(), 3)).toBe(2);
  });

  it("⑧ ⭐ SENS 1 — la vraie porte écarte T4-MA-STORNO et garde T14-MA-B", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => tuerFuerName(n, DONNERSTAG, fn) });
    expect(r.namen, "mesuré à l'écran : une seule ligne remplie").toEqual(["T14-MA-B"]);
    expect(r.abgelehnt.map((a) => a.name)).toEqual(["T4-MA-STORNO"]);
  });

  it("⑨ ⭐ SENS 2 — le motif arrive intact jusqu'au formateur des six écrans", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => tuerFuerName(n, DONNERSTAG, fn) });
    const txt = sperrText(r.abgelehnt[0].gruende, (x) => x);
    // La phrase mesurée à l'écran dans le panneau « NICHT MÖGLICH », celle-là
    // même qui disparaissait quand la reprise n'osait pas poser la personne.
    expect(txt).toBe("nicht verfügbar");
  });

  it("⑩ ⭐ la phrase complète nomme ET motive — les deux, jamais l'un sans "
    + "l'autre : « qui ne l'est pas » exige le nom, « rien en silence » le motif", () => {
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => tuerFuerName(n, DONNERSTAG, fn) });
    const a = r.abgelehnt[0];
    const phrase = "⛔ " + a.name + " kann nicht eingeplant werden — "
      + sperrText(a.gruende, (x) => x);
    expect(phrase).toContain("T4-MA-STORNO");
    expect(phrase).toContain("nicht verfügbar");
  });

  it("⑪ ⭐ P5 — condition retournée, mesure retournée : disponible, il revient", () => {
    // Le même geste, le même code, la seule différence est le fait métier.
    const offen = { stammdaten, verfuegbarkeit: {} };
    const tuerOffen = (name, dd, funktion) =>
      darfEingeplantWerden(personDerZelle(stammdaten, { gemeldet: name }).ma,
        { datum: dd, funktion }, offen);
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => tuerOffen(n, DONNERSTAG, fn) });
    expect(r.namen.sort(), "la mesure A : « übernommen (2) »")
      .toEqual(["T14-MA-B", "T4-MA-STORNO"]);
    expect(r.abgelehnt, "et personne à signaler").toEqual([]);
  });

  it("⑫ ⭐ le ciblage du jour est exact — l'indisponibilité du jeudi ne "
    + "condamne pas le vendredi (le piège de date payé au n°188)", () => {
    const FREITAG = new Date(2026, 7, 21);
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => tuerFuerName(n, FREITAG, fn) });
    expect(r.namen.sort()).toEqual(["T14-MA-B", "T4-MA-STORNO"]);
  });

  it("⑬ un congé approuvé donne un motif DATÉ — le refus apprend quelque chose", () => {
    // « malade, congé » sont nommés par le TEST 23 au même titre que storniert.
    // La clé est `antraege` — mesurée dans `abwesenheitAm`, pas devinée. Écrite
    // d'abord `abwesenheiten`, ce banc passait au vert sur un payload de sa
    // propre invention : c'est le piège du n°187, et il ne se paie qu'une fois.
    const krank = { stammdaten, antraege: [{ mitarbeiterId: "74mhuf0",
      typ: "krank", von: "2026-08-19", bis: "2026-08-21", status: "genehmigt" }] };
    const r = teamVomVortagAnwenden(block(), 2, 3,
      { darfName: (n, fn) => darfEingeplantWerden(
        personDerZelle(stammdaten, { gemeldet: n }).ma,
        { datum: DONNERSTAG, funktion: fn }, krank) });
    expect(r.abgelehnt.map((a) => a.name)).toEqual(["T4-MA-STORNO"]);
    expect(sperrText(r.abgelehnt[0].gruende, (x) => x)).toContain("Krank");
  });
});
