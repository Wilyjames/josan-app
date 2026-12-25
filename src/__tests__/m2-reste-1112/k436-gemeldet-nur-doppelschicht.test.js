// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 436 : « TOUTES LES INDICATIONS
//  SUR LE MITARBEITER PLANIFIÉ SE FONDENT SUR CELUI QUI EST EN « ABGERECHNET
//  ALS » ; SEULE LA DOUBLESCHICHT REGARDE « GEMELDET ALS ». […] Toute lecture
//  directe de « gemeldet » hors Doppelschicht est un défaut à corriger, et le
//  banc le garde. »
//
//  LE BANC QUI GARDE (il n'existait pas : wortlaut-435-436 ③ ne gardait que
//  Vortag et Simulation). Il balaie src/ (hors bancs) et relève chaque lecture
//  de `.gemeldet` qui n'est NI la forme admise « abgerechnet d'abord »
//  (effektiveZelle, `abgerechnet || gemeldet`) NI une écriture. Chaque reste
//  est nommé ci-dessous, fichier par fichier, avec son motif, relu à la main
//  le 12.11 : aucun ne fonde une indication sur « gemeldet ». Une lecture
//  NEUVE (ou un fichier neuf) rougit : on la range dans la forme admise, ou on
//  écrit ici pourquoi elle n'est pas une indication. Aucune donnée.
// ============================================================
import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

//  Paie JAMAIS lue (règle C1 07:44Z, I146e 19.12) : PAIE_AUSSCHLUSS dans git ls-files, PAIE_NAME testé AVANT readFileSync.
//  Listes de C recopiées à l'identique (docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15-18) ; PAIE_NAME est aussi
//  appliqué sans casse, comme le surveillant (paie-garde PAIE_REGEL /i : LohnAusgleichHinweis.jsx…).
export const PAIE_AUSSCHLUSS = [];
export const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
const istPaie = (f) => PAIE_NAME.test(f) || new RegExp(PAIE_NAME.source, "i").test(f);

/** Les lignes qui lisent `.gemeldet` hors forme admise (commentaires et écritures exclus). */
export function treffer(text) {
  const out = [];
  String(text).split("\n").forEach((z, i) => {
    if (!/\.gemeldet\b/.test(z)) return;
    const t = z.trim();
    if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return;
    if (/abgerechnet/.test(z)) return;                                       // forme admise : abgerechnet d'abord (ou effektiveZelle)
    if (/\.gemeldet\s*=[^=]/.test(z)) return;                                // écriture de la colonne, pas une lecture
    out.push(i + 1);
  });
  return out;
}

const AUTRE_SENS = "autre « gemeldet » : quantités du LN, compteur de cloches ou booléen — pas la cellule du plan";
const ERLAUBT = {
  //  Entrée du 23.12 (S2-HANDELN) : tauschPlaetze cherche la place d'une personne ; les DEUX colonnes sont lues à égalité, jamais une indication fondée sur « gemeldet » seul.
  "src/lib/assistent/planRaus1224.js": [1, "rausPlatz : wem die Zelle gehört (gemeldet → maId, und die Person der ganzen Zelle) — Identität wie planTausch.js, keine Anzeige (S5 24.12)"],
  "src/lib/assistent/planEntfernen.js": [1, "à qui est la place (gemeldet → maId, et la personne de la case entière) — identité comme planTausch.js, pas une indication (A5 24.12)"],
  "src/lib/assistent/planTausch.js": [1, "tauschPlaetze : à qui est la case (gemeldet → maId, et la personne de la case entière) — identité, pas une indication"],
  "src/components/UnterwegsLeiste.jsx": [2, "compteur de notifications envoyées (number)"],
  "src/legacy/App.jsx": [7, "2 × Doppelschicht (dayCount, la seule exception admise) ; 3 × « vorher » du Verlauf d'une écriture de la colonne gemeldet ; 2 × le champ de saisie « gemeldet als » lui-même"],
  "src/lib/assistent/planOrdre1224.js": [1, "l’empreinte de la carte confirmée (bild) : les lignes NEUVES que le geste écrirait, comparées à elles-mêmes juste avant d’écrire ; aucune indication (25.12)"],
  "src/lib/assistent/planTuer.js": [1, "« vorher » du Verlauf d'une écriture de la colonne"],
  "src/lib/assistent/veille.js": [1, AUTRE_SENS],
  "src/lib/demo/zwillingKette.demodata.js": [1, "données de démonstration"],
  "src/lib/demoData.js": [2, "données de démonstration"],
  "src/lib/demoWeltRest.js": [2, "données de démonstration"],
  "src/lib/dokument/ablage.js": [2, AUTRE_SENS],
  //  Entrée du 22.12 (hotfix h93c, AU-8.2, 95c68090306) : ersatzZelleUebernehmen (planErsatz.js:231) compare `quelle.gemeldet` et
  //  `ziel.gemeldet` — le nom ANNONCÉ de la case, dans la réponse de la porte et à l'écran. Avec le sid de la Schicht, c'est
  //  l'IDENTITÉ de la case : quand un collègue a ajouté un Kasten ou une ligne, la case du même rang est celle d'un autre et rien
  //  ne se recopie. « abgerechnet » ne peut pas servir ici : c'est la colonne que le geste vient d'écrire (le remplaçant), elle
  //  diffère par construction entre la réponse et l'écran. Aucune indication, aucun calcul, aucune heure n'en dépend.
  "src/modules/abwesenheit/ersatzSchichten.js": [1, "ersatz_oben_1223 (Z5, 23.12) : la ligne de la personne absente dans SA Schicht (gemeldet = le nom de l'Antrag), pour ouvrir la Ersatzkette de cette case ; aucune indication affichée, ligne pas sûre : rien"],
  "src/lib/ketten/planErsatz.js": [1, "ersatzZelleUebernehmen : la case du même rang est-elle la MÊME case ? le nom annoncé (gemeldet) des deux côtés, réponse de la porte et écran, avec le sid de la Schicht — identité de la case avant de recopier, pas une indication"],
  "src/lib/kopieTuer.js": [1, "contrôle de la colonne gemeldet elle-même, après abgerechnet (copie d'une cellule)"],
  "src/lib/lnwPlanEingaben.js": [1, AUTRE_SENS],
  "src/lib/nachweis.js": [4, AUTRE_SENS],
  //  Entrée du 20.11 (hotfix 19.11, 8f5491bb67, planung:bestaetigte_schicht_schutz_1119) :
  //  zellPerson (l.178) est effektiveZelle (woche.js) écrite sur deux lignes : `ab = clean(z.abgerechnet)`
  //  à la ligne au-dessus, puis `ab ? abgerechnet : gemeldet`. Le repli APRÈS abgerechnet, la règle
  //  même ; le détecteur, ligne à ligne, ne voit pas `abgerechnet` sur la ligne du repli.
  "src/lib/planung/bestaetigteSchichtSchutz.js": [1, "zellPerson : le repli sur « gemeldet » APRÈS abgerechnet (ab ? … : …), la règle d'effektiveZelle — la personne effective d'une case pour la question de protection"],
  "src/lib/planung/wochenVorschlag.js": [2, AUTRE_SENS],
  //  src/lib/woche.js (effektiveZelle, le repli APRÈS abgerechnet) : paie, plus jamais lu ici (I146e 19.12, règle C1 07:44Z).
  //  Entrée du 21.12 (C2-ROUGES-SUITE) : effektiveZelle a quitté woche.js pour lib/schichtKern.js (7c42b5186aa, L9 ; woche.js la
  //  réexporte) — le même repli sur « gemeldet » APRÈS abgerechnet (l.62-64), la règle de la personne effective.
  //  Entrée du 24.12 (zug25) : une Massnahme de Nichtkonformität annoncée (gemeldetAm), pas la colonne du plan.
  "src/lib/assistent/wissen/fragen/leser/frei.js": [1, AUTRE_SENS + " (Nichtkonformitäten : la mesure annoncée)"],
  "src/lib/schichtKern.js": [1, "effektiveZelle : le repli sur « gemeldet » APRÈS abgerechnet, la personne effective d'une case (déplacée de woche.js, 7c42b5186aa)"],
  "src/modules/assistent/voll1224/gruppen1225.js": [1, "25.12. : wer in den nächsten Tagen als Sakra geplant ist (Name der Schicht → Person), als Empfänger einer Nachricht ; Identität, keine Anzeige"],
  "src/modules/assistent/voll1224/geldNamen.js": [2, "24.12. (JOSAN HANDELN, sys-a4) : attribue un nom inconnu d'un import à une personne et le retire ; aucune indication"],
  "src/modules/assistent/voll1224/gruppen1225.js": [1, "25.12. (Wily, Gruppen) : trouve les Sakras planifiés pour leur écrire ; aucune indication"],
  "src/modules/assistent/voll1224/geldPersonen.js": [1, "24.12. (JOSAN HANDELN, pers-a2) : avant de reprendre une fiche neuve, cherche si le nom est déjà au plan ; aucune indication"],
  "src/modules/antraege/logic.js": [2, "Tausch (écriture de la colonne : vorher) ; checkinPlanName après abMaId/abgerechnet"],
  "src/modules/dateien/components/DokumentAnsicht.jsx": [2, AUTRE_SENS],
  //  Entrées du 15.11 (plan-b, commit 695dfa59b7 au 41) — L'ÉCRAN « ERSATZ ».
  //  C'est le seul écran dont le SUJET est l'écart entre les deux colonnes :
  //  qui était planifié, et qui a réellement fait la Schicht. `istErsatz`
  //  (ersatzListe.js:41) exige les deux noms ET qu'ils diffèrent — la ligne
  //  n'existe que pour cette différence. Lire « gemeldet » ici n'est donc pas
  //  fonder une indication dessus : c'est nommer la personne REMPLACÉE, à côté
  //  d'« abgerechnet », qui reste celle qui compte. Le composant le dit
  //  lui-même en tête (ErsatzListe.jsx:8) : « ER RECHNET NICHTS ».
  "src/modules/einsatzsteuerung/components/ErsatzListe.jsx": [1, "la colonne « gemeldet » de la table « wer für wen eingesprungen ist » : la personne PLANIFIÉE, affichée à côté d'abgerechnet, qui est en gras parce que c'est elle qui compte — aucun calcul, aucune heure, aucun paiement"],
  "src/modules/einsatzsteuerung/components/NachweisPanel.jsx": [2, AUTRE_SENS],
  "src/modules/einsatzsteuerung/ersatzListe.js": [1, "le compteur « für N Kollegen » de la phrase au-dessus de la liste (ersatzSatz) : COMBIEN de personnes planifiées ont été remplacées. Un dénombrement pour une phrase, rien d'autre n'en dépend"],
  "src/modules/einsatzsteuerung/logic.js": [1, "la personne de la colonne gemeldet quand on ÉCRIT cette colonne"],
  //  Entrée du 10.12 (rot-g ; M3 konto-fix 1208 B4, 00452f902d) : weltFuerMa, `fremd` (planSenden.js:249) lit
  //  `n === z.gemeldet ? z.maId : z.abMaId` — l'appariement nom → maId de la MÊME colonne (gemeldet ↔ maId,
  //  abgerechnet ↔ abMaId) pour écarter la case d'un HOMONYME. Le nom `n` vient de [gemeldet, abgerechnet] (l.267),
  //  les deux colonnes sont lues à égalité : aucune indication n'est fondée sur « gemeldet » seul.
  "src/modules/einsatzsteuerung/planSenden.js": [1, "weltFuerMa/fremd : quelle maId va avec quel nom (gemeldet → maId, abgerechnet → abMaId) — identité de la case, pas une indication"],
  "src/modules/einsatzsteuerung/saat.js": [1, "semis de démonstration"],
  //  Entrée du 15.11 (ee0ba7a072, GF-21 K23.7) : faktenVerlauf.js:49 lit `alt.gemeldet`,
  //  la LISTE DATÉE des signalements d'un fait (tableau de dates, l.41) — rien de la cellule du plan.
  "src/modules/koordination/faktenVerlauf.js": [1, AUTRE_SENS + " (GF-21 ee0ba7a072 : dates des signalements d'un fait)"],
  "src/modules/koordination/wiederkehrSammel.js": [1, AUTRE_SENS + " (K7 24.12 : les mêmes dates de faktenVerlauf.js, pour une seule Aufgabe)"],
  "src/modules/ln/components/LnwVorbereitung.jsx": [2, AUTRE_SENS],
  "src/modules/maDesign2/stunden/Stunden.jsx": [1, AUTRE_SENS],
  "src/modules/material/nichterhalten.js": [1, AUTRE_SENS],
  //  Entrées du 20.12 (K-CORR-PREEX-A) — PLANSPIEL, lecture seule des cellules du plan : le Planspiel ne lit JAMAIS perDay.abgerechnet
  //  (liste blanche en tête de wochenplan.js et _schichten.js : colonne de paie). « gemeldet » y est le NOM de la personne planifiée,
  //  repli de l'identifiant quand maId manque (9f6a7ec25c PLANSPIEL-2 C2-SICHT-MA ; 5b91f0027e F43 B4 homonymes).
  //  Entrée du 22.12 (K8, compte 4, planspiel:ville_terrain_1222 AUS) : `schicht.gemeldet` = le Sakra a-t-il déjà dit qui était là ?
  "src/modules/planspiel1215/host/plan1222/ville-terrain/wege.js": [1, AUTRE_SENS + " (vrai/faux : « Team gemeldet » du chemin du Sakra)"],
  "src/modules/planspiel1215/host/innenModellW2Lesen1222.js": [1, "nom de la personne planifiée → identifiant (maId d'abord), abgerechnet jamais lu (paie)"],
  "src/modules/planspielFassung/direkt/bauer/zeit.js": [1, AUTRE_SENS + " (roh.gemeldet : les heures déclarées que rend la fonction planspiel_zeit_lesen_1223, pas la colonne)"],
  "src/modules/planspielFassung/direkt/faelle/auftrag.js": [1, AUTRE_SENS + " (H.gemeldet(fall) : les événements écrits d’un Fall, une fonction, pas la colonne)"],
  "src/modules/planspielFassung/direkt/faelle/betrieb.js": [3, AUTRE_SENS + " (H.gemeldet(fall) : les événements écrits d’un Fall, une fonction, pas la colonne)"],
  "src/modules/planspielFassung/direkt/faelle/buero.js": [4, AUTRE_SENS + " (H.gemeldet(fall) : les événements écrits d’un Fall, une fonction, pas la colonne)"],
  "src/modules/planspielFassung/direkt/faelle/nachlauf.js": [6, AUTRE_SENS + " (H.gemeldet(fall) : les événements écrits d’un Fall, une fonction, pas la colonne)"],
  "src/modules/planspiel1215/lesen/innen/_schichten.js": [1, "nom de la personne planifiée → identifiant (maId d'abord), abgerechnet jamais lu (paie)"],
  "src/modules/planspiel1215/lesen/innen/wochenplan.js": [2, "nom de la personne planifiée → identifiant (maId d'abord) et libellé, abgerechnet jamais lu (paie)"],
  "src/modules/smart/gedaechtnisRepository.js": [1, AUTRE_SENS + " (josan-g18 : la cloche de la veille ne sonne qu'une fois ; OUI M1 10:01Z)"],
};

describe("436 · « gemeldet » ne fonde aucune indication hors Doppelschicht", () => {
  it("① le détecteur mord : une lecture nue est vue ; la forme admise, l'écriture et le commentaire ne le sont pas", () => {
    expect(treffer("const n = zelle.gemeldet;")).toEqual([1]);
    expect(treffer("const n = pd.abgerechnet || pd.gemeldet;\nzelle.gemeldet = name;\n// pd.gemeldet\n * pd.gemeldet")).toEqual([]);
    expect(treffer("if (z.gemeldet === name) x();")).toEqual([1]);
  });
  // 22.12 (C2-GARDES-RETRAIT-4) : contre-épreuve de la garde de paie retirée.
  it("② src/ ne porte que les lectures nommées ici, au même nombre", () => {
    const spec = ["src/*.js", "src/*.jsx", ...PAIE_AUSSCHLUSS].map((x) => `'${x}'`).join(" ");
    // 22.12 (C4-PLAN-SOFORT) : la liste de src/ dépasse 1 Mio (le tampon par défaut, ENOBUFS) — le tampon, pas la mesure.
    const files = execSync(`git ls-files -- ${spec}`, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n")
      .filter((f) => f && !istPaie(f) && !f.includes("__tests__") && !/\.test\./.test(f));
    const ist = {};
    for (const f of files) { const n = treffer(readFileSync(f, "utf8")).length; if (n) ist[f] = n; }
    const soll = Object.fromEntries(Object.entries(ERLAUBT).map(([f, [n]]) => [f, n]));
    expect(ist).toEqual(soll);
  });
});
