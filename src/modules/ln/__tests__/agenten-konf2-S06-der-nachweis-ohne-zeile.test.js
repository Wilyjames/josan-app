// ============================================================
//  05.09.2026 (KONF2) · S06 — « DER LEISTUNGSNACHWEIS, DEN DER KUNDE
//  ZURÜCKSCHICKT ». Confirmation d'écran REJUGÉE.
//
//  CE QUE LE MESUREUR A RENDU (S06.confirm.json, voie 2) — verdikt ROUGE,
//  les TROIS lignes `repariert` de S06.fix.json non lues, toutes pour une
//  seule et même raison :
//
//    « Les 3 lignes vivent sur UNE seule surface (une ligne du tableau
//      Leistungsnachweise) qui n'a jamais pu exister […] Table
//      'table.tbl tbody tr' : 0 ligne. Recherche texte 'P-KETTE-V2-S0456' :
//      absente. »
//
//  ET IL LISAIT LE BON ÉCRAN : `select.ln-st`, `table.tbl` — c'est bien la
//  table de `LNView` (App.jsx, onglet « Woche » du LN-Management), la SEULE
//  surface où vivent les trois corrections de S06 (le <select> qui route
//  vers la porte, le dialogue qui nomme le Nachweis, l'escalade au refus).
//
//  ─────────── CE QUE LE ROUGE DISAIT VRAIMENT ───────────
//
//  Le mesureur a attribué son 0 ligne à la porte documentaire de la
//  décision 13 (aucun acteur P-KETTE ne se laisse planifier faute de
//  documents Pflicht, donc aucun Einsatz nommé, donc aucune ligne). La
//  décision 13 est intouchable — et elle n'est PAS la cause.
//
//  LA CAUSE : cette table exigeait une ÉQUIPE NOMMÉE pour former une ligne
//  (`if(!team.length)continue`). Or un Leistungsnachweis n'appartient pas au
//  planning, il appartient à la JOURNÉE DE CHANTIER — et TOUTE la maison le
//  savait déjà, sauf cet écran :
//
//    · la porte de DÉPÔT — `zielBefund` (dateien/logic.js) ne demande qu'un
//      jour actif (`uhrzeit|kunde|anr`), jamais un nom ; le Baustellen-
//      Postfach dépose donc un LN sur un Kasten sans personne ;
//    · la vue MODERNE — `lnManagementListe` (ln/management.js) parcourt les
//      jours avec exactement la même garde, sans un mot sur l'équipe (son
//      propre banc n°50 se joue d'ailleurs sur un bloc `pers: []`) ;
//    · le VERLAUF du même écran — il ne parcourt QUE `lnState`, sans équipe.
//
//  Un Nachweis déposé, le haken du jour posé, la ligne visible au Verlauf —
//  et AUCUNE ligne actionnable : ce LN ne pouvait être ni geprüft, ni
//  abgelehnt, JAMAIS. Le sujet même de S06 (« le client renvoie le LN »)
//  n'avait plus de porte dès que le jour perdait ses noms — nom retiré,
//  homme sorti, équipe pas encore affectée, ou refusée à la porte
//  documentaire. C'est la famille du n°50 : DEUX VUES DU MÊME JOUR.
//
//  LE ROUGE EST DONC JUSTE, ET SON MOTIF SE DÉPLACE : ce n'était pas
//  « pas de sol », c'était un écran qui cachait ce que la maison tient.
//
//  TROIS ÉTAGES :
//   ① PORTE  — le dépôt et la vue moderne acceptent un jour SANS équipe :
//              le Nachweis existe, la maison le tient, sur les portes réelles.
//   ② ÉCRAN  — le dépôt ne peut pas jsdom (le dépôt n'a ni jsdom ni
//              testing-library) : la table de `LNView` se prouve sur la
//              source, comme n°211/n°297. La ligne existe désormais, et les
//              TROIS corrections de S06.fix.json tiennent toujours dessus.
//   ③ REFUS  — l'escalade part d'une ligne ORPHELINE aussi : le déposant est
//              nommé par `rec.wer`, pas par un Sakra du plan.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { MEM, setDemo } from "../../../lib/storage.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { zielBefund } from "../../dateien/logic.js";
import { lnManagementListe } from "../management.js";
import { lnKey } from "../logic.js";
import { lnAblehnungEskalieren, lnManagementRepository } from "../managementRepository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

// ---------------------------------------------------------------
//  LE SOL DU SCÉNARIO, À LA FORME EXACTE DE LA MESURE : un Kasten réel
//  (nom, horaire, client) dont AUCUNE ligne de personnel ne porte de nom —
//  l'état où la porte documentaire de la décision 13 laisse le mesureur.
// ---------------------------------------------------------------
const TAG = "31.08-06.09.26";                       // KW 36, la semaine lue
const MONTAG = new Date("2026-08-31T00:00:00.000Z").toISOString();
const BAUSTELLE = "P-KETTE-V2-S0456";
const DO = 3;                                        // Donnerstag
const KEY = lnKey(TAG, 0, DO);
const MOTIF = "Donnerstag: nur 9,00 h gemeldet";     // le motif DU CLIENT
const DEPOSANT = "Tobias Lang";

/** `mitNamen` : la même semaine avec un Einsatz nommé — pour prouver que
 *  rien de ce qui marchait avant ne change. */
function woche({ mitNamen = false } = {}) {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", re: "", status: "" }));
  days[DO] = { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "AU-2026-0912", ln: "", re: "", status: "" };
  const titles = Array.from({ length: 7 }, () => BAUSTELLE);
  const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  const perDay = Array.from({ length: 7 }, () => ({ ...leer }));
  if (mitNamen) perDay[DO] = { funktion: "100 SI", gemeldet: "Marek Nowak", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [{ titles, days, pers: [{ perDay }], mat: [] }] };
}

let gesendet;
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return n; });
});
const todos = async () => (await koordinationRepository.uebersicht()).todos;
const anEmpfaenger = (rolle) => gesendet.filter((n) => n.an === "dispo:" + rolle);

// ---------------------------------------------------------------
//  ÉTAGE 1 — LA PORTE : la maison TIENT un Nachweis sur un jour sans équipe.
// ---------------------------------------------------------------
describe("KONF2 · S06 ① la cause mesurée : le jour existe, l'équipe non", () => {
  it("le sol du mesureur, reproduit : le Kasten est réel, et weekEinsaetze n'en tire AUCUN Einsatz", () => {
    // C'est exactement ce que la porte documentaire (décision 13) laisse
    // derrière elle : un Kasten planifié dont aucun nom n'a pu s'écrire.
    expect(weekEinsaetze(woche()), "un nom serait passé — le sol ne serait plus celui de la mesure").toHaveLength(0);
    expect(weekEinsaetze(woche({ mitNamen: true })), "…et le même Kasten nommé porte bien son Einsatz").toHaveLength(1);
  });

  it("la porte de DÉPÔT ne demande aucun nom : le Postfach vise ce Kasten", () => {
    const { ziele } = zielBefund([woche()], {
      name: BAUSTELLE, anr: "", vonISO: "2026-09-03", bisISO: "2026-09-03",
    });
    expect(ziele, "le Baustellen-Postfach ne trouve plus sa cible").toHaveLength(1);
    expect(ziele[0].tage, "la journée visée n'est pas le Donnerstag").toEqual([DO]);
    // La clé que le Postfach écrira — celle que la table doit savoir montrer.
    expect(`${ziele[0].weekTag}|${ziele[0].bi}|${ziele[0].tage[0]}`).toBe(KEY);
  });

  it("le LN déposé EXISTE dans le magasin, et il nomme son déposant", async () => {
    await lnManagementRepository.lnHochladen({
      key: KEY, fileId: "f-s06", fname: "LN-KW36.pdf", akteur: DEPOSANT,
      baustelle: BAUSTELLE, von: "2026-09-03", bis: "2026-09-03", tage: [DO],
    });
    const ln = await lnManagementRepository.list();
    expect(ln[KEY], "le dépôt n'a rien écrit sur un Kasten sans équipe").toBeTruthy();
    expect(ln[KEY].st).toBe("hochgeladen");
    // `r.sak` est vide sur une ligne orpheline : c'est `wer` qui nomme l'homme.
    expect(ln[KEY].wer).toBe(DEPOSANT);
  });

  it("la vue MODERNE forme sa ligne sans équipe — l'écran classique était SEUL à ne pas la former", async () => {
    await lnManagementRepository.lnHochladen({
      key: KEY, fileId: "f-s06", fname: "LN-KW36.pdf", akteur: DEPOSANT, baustelle: BAUSTELLE, tage: [DO],
    });
    const liste = lnManagementListe(woche(), await lnManagementRepository.list());
    const jour = liste.find((e) => e.d === DO);
    expect(jour, "lnManagementListe perd la journée — les deux vues se contrediraient dans l'autre sens").toBeTruthy();
    expect(jour.lnStatus, "un LN déposé est « eingereicht » : à prüfen").toBe("eingereicht");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — L'ÉCRAN : la table de LNView, prouvée sur la source.
// ---------------------------------------------------------------
describe("KONF2 · S06 ② l'écran qui rendait 0 ligne", () => {
  const APP = sansCommentaires(join("legacy", "App.jsx"));
  const debut = APP.indexOf("function LNView(");
  // TRAIN 41, 14.11.2026 — POURQUOI CETTE FENÊTRE A CHANGÉ DE BORNE DROITE.
  // Elle finissait sur `indexOf("function SpeicherView(")`. Le commit bf3d9a1ad9 (« t41 5C-R1 ·
  // VERLAUF », bloc App.jsx l.14839–14976) a SORTI SpeicherView d'App.jsx : la l.14839 est
  // maintenant `import { SpeicherView } from "../modules/dateien/SpeicherView.jsx"`, et la chaîne
  // `function SpeicherView(` n'existe plus nulle part dans le fichier. `indexOf` rendait donc -1,
  // et `slice(debut, -1)` étendait la fenêtre de LNView JUSQU'À LA FIN DU FICHIER : 343 076
  // caractères au lieu de 20 627, seize fois trop. Le rouge visible était `repariert③` (deux
  // occurrences de `r.baustelle` / `r.datum` ramassées aux l.15194 et 15581, loin de LNView) ;
  // le vrai danger était muet — les assertions POSITIVES de ce banc balayaient tout App.jsx
  // après LNView et pouvaient être vertes sur du code étranger.
  // La borne droite est donc retrouvée PAR LA FORME — la première fonction de premier niveau
  // après LNView, aujourd'hui LnDossierMontage — et non plus par un nom qui peut déménager.
  // Les trois gardes du premier cas interdisent désormais à cette fenêtre de s'élargir en silence.
  const fin = APP.indexOf("\nfunction ", debut + 10);
  const LNVIEW = APP.slice(debut, fin);

  it("le morceau lu est bien celui que le mesureur a lu (select.ln-st, table.tbl)", () => {
    expect(debut, "LNView a disparu — l'ancrage de ce banc est faux").toBeGreaterThan(0);
    expect(fin, "ancre de fin perdue : sans elle la fenêtre irait jusqu'à la fin du fichier")
      .toBeGreaterThan(debut);
    expect(APP.slice(fin + 1, fin + 60), "la fonction qui suit LNView a changé de nom — à relire")
      .toContain("function LnDossierMontage(");
    expect(LNVIEW.includes("\nfunction "), "la fenêtre déborde sur la fonction suivante").toBe(false);
    expect(LNVIEW).toContain('className="inp cell ln-st"');
  });

  it("la garde qui rendait 0 ligne EST PARTIE", () => {
    expect(LNVIEW, "l'équipe nommée décide encore de l'existence du Nachweis")
      .not.toContain("if(!team.length)continue;");
  });

  it("…et ce qui la remplace n'ouvre la table qu'à ce que la maison TIENT déjà", () => {
    expect(LNVIEW).toContain("if(!team.length&&!rec0&&!isX(D.ln))continue;");
    // Un jour sans équipe, sans rec et sans haken reste dehors : on ne
    // fabrique aucune ligne « fehlt » qui n'existait pas avant.
    const g = LNVIEW.indexOf("if(!team.length&&!rec0&&!isX(D.ln))continue;");
    // 05.11.2026 : la coquille {} gardée de phaseZuruecknehmen n'est pas un
    // rec qu'on TIENT — rec0 se lit par lnRecMitInhalt (coquille-app-lnview.test.jsx).
    const r = LNVIEW.indexOf("const rec0=lnRecMitInhalt(lnState[lnKey(week.tag,bi,d)]);");
    expect(r, "rec0 doit être lu AVANT la garde, sinon la garde lit undefined").toBeGreaterThan(0);
    expect(r).toBeLessThan(g);
  });

  
  it("« Fehlende anmahnen » n'annonce que les lettres qu'il peut écrire", () => {
    expect(LNVIEW).toContain('const off=rows.filter(r=>(!r.rec||r.rec.st==="abgelehnt")&&(r.sak||r.team.length));');
  });

  // --- Les TROIS lignes `repariert` de S06.fix.json, sur la surface qui
  //     existe enfin. Elles n'avaient jamais pu être lues à l'écran.
  it("repariert② — le <select> ne décide plus un refus : il passe par la porte qui parle", () => {
    expect(LNVIEW).toContain('if(st==="abgelehnt"){ablehnen(r)');
    expect(LNVIEW, "le motif inventé est revenu dans l'écran")
      .not.toMatch(/motiv\s*[:=]\s*"unleserlich/);
  });

  it("repariert③ — le dialogue de refus NOMME le Nachweis (title + date), jamais deux champs absents", () => {
    expect(LNVIEW).toContain('titel:tt("Leistungsnachweis ablehnen?")');
    expect(LNVIEW).toContain('text:`${r.title||"—"}${r.dd?" · "+dateLabel(r.dd):""}`');
    expect(LNVIEW, "les rows ne portent ni baustelle ni datum — le dialogue afficherait « — »")
      .not.toMatch(/r\.(baustelle|datum)\b/);
    expect(LNVIEW).toContain("pflicht:true");     // le motif reste obligatoire
  });

  it("repariert① — le refus escalade depuis CET écran, et il sait nommer un déposant sans Sakra", () => {
    expect(LNVIEW).toContain("lnAblehnungEskalieren({");
    // `r.sak` est vide sur une ligne orpheline : `rec.wer` passe en premier.
    expect(LNVIEW).toMatch(/wer:\(r\.rec&&r\.rec\.wer\)\|\|r\.sak\|\|""/);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — LE REFUS, DEPUIS UNE LIGNE SANS ÉQUIPE.
// ---------------------------------------------------------------
describe("KONF2 · S06 ③ l'escalade d'une ligne orpheline", () => {
  it("deux cloches + UNE proposition de Koordination, avec le déposant nommé par rec.wer", async () => {
    const res = await lnAblehnungEskalieren({
      key: KEY, baustelle: BAUSTELLE, wer: DEPOSANT, motiv: MOTIF,
      anzahl: 1, akteur: DEPOSANT, datum: "03.09.2026",
    });
    expect(anEmpfaenger("einsatzleiter")).toHaveLength(1);
    expect(anEmpfaenger("projektmanager")).toHaveLength(1);
    const n = anEmpfaenger("einsatzleiter")[0];
    expect(n.titel).toContain(BAUSTELLE);
    expect(n.titel).toContain("03.09.2026");
    expect(n.text, "le motif du client manque à la cloche").toContain(MOTIF);
    expect(n.text, "sans Sakra au plan, la cloche doit nommer le déposant").toContain(DEPOSANT);
    const t = await todos();
    expect(t).toHaveLength(1);
    expect(t[0].quelle, "une décision automatique au lieu d'une proposition").toBe("auto_vorschlag");
    expect(t[0].besitzerRolle).toBe("einsatzleiter");
    expect(t[0].refId).toBe(KEY);
    expect(res.empfaenger).toEqual(["einsatzleiter", "projektmanager"]);
  });

  it("la porte complète : refuser le LN déposé sur ce Kasten l'écrit ET escalade", async () => {
    await lnManagementRepository.lnHochladen({
      key: KEY, fileId: "f-s06", fname: "LN-KW36.pdf", akteur: DEPOSANT, baustelle: BAUSTELLE, tage: [DO],
    });
    const rec = (await lnManagementRepository.list())[KEY];
    const res = await lnManagementRepository.ablehnen({
      key: KEY, rec, grundId: "", note: MOTIF, akteur: DEPOSANT,
      baustelle: BAUSTELLE, wer: rec.wer, maId: null, sprache: "de", datum: "03.09.2026",
    });
    expect(res.rec.st).toBe("abgelehnt");
    expect(anEmpfaenger("einsatzleiter")).toHaveLength(1);
    expect(anEmpfaenger("projektmanager")).toHaveLength(1);
    expect(await todos()).toHaveLength(1);
    // …et la vue moderne le dit tout de suite : « abgelehnt », à relancer.
    const jour = lnManagementListe(woche(), await lnManagementRepository.list()).find((e) => e.d === DO);
    expect(jour.lnStatus).toBe("abgelehnt");
  });
});
