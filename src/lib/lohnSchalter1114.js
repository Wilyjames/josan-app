// ============================================================
//  14.11.2026 · TRAIN 41, couloir LM — les interrupteurs des items P1 P21 et P1 P22.
//  Même mécanisme que lohnEntscheide1111.js : app_config.read_from["<clé>"] = "an" allume ;
//  absent / autre valeur = AUS = la rechnung du gel 39, à l'octet. Seul M4 allume (train 43).
//   P1 P21 lohn-algo-okt        : lohn:algo_okt_1114  — Büro avec la règle de pause DU JOUR (netMinutes
//                                  reçoit la date), Schulung d'un seul jour de week-end comptée, Feiertag
//                                  hors Eintritt/Austritt non compté.
//   P1 P22 lignes propres        : lohn:nachweis_eigene_zeilen_1114 — Urlaub/Krank/UP/Feiertag sur leur
//                                  propre ligne du Nachweis ; somme des lignes = total.
//  En banc : lohnEntscheidSetzen(clé, true|false|null).
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";

export const LOHN_SCHALTER_1114 = Object.freeze({
  algoOkt: "lohn:algo_okt_1114",
  nachweisEigeneZeilen: "lohn:nachweis_eigene_zeilen_1114",
  zfMineurs: "zeit:zf_mineurs",
  bueroUeberlappung: "lohn:buero_ueberlappung_server",   // P1 P23 : la même clé que P08 (le serveur) — l'écran et la porte refusent ensemble
  bueroEinsatzRueckfrage: "lohn:buero_einsatz_rueckfrage_1114",   // P1 P23 : W1D.3, question « déjà planifié sur un chantier ce jour-là »   // P1 P17 (couloir LZ, rech) : sa part de nachweis.js, écrite ici par LM ; clé de rech (nom à confirmer par M4)
});

/** P1 P21 : la règle d'octobre est-elle allumée ? AUS par défaut. */
export function algoOktAn() { return lohnEntscheidAn(LOHN_SCHALTER_1114.algoOkt); }

/** P1 P22 : les lignes propres du Nachweis sont-elles allumées ? AUS par défaut. */
export function nachweisEigeneZeilenAn() { return lohnEntscheidAn(LOHN_SCHALTER_1114.nachweisEigeneZeilen); }

/** P1 P17 (LZ, écrit par LM) : un Krank sur un samedi/dimanche PLANIFIÉ se paie (ZF-m2). AUS par défaut. */
export function zfMineursAn() { return lohnEntscheidAn(LOHN_SCHALTER_1114.zfMineurs); }

/** P1 P23 (W1D.1) : la porte et l'écran Büro refusent une ligne qui en chevauche une autre. AUS = la question d'aujourd'hui. */
export function bueroUeberlappungAn() { return lohnEntscheidAn(LOHN_SCHALTER_1114.bueroUeberlappung); }

/** P1 P23 (W1D.3) : question « am selben Tag auf einer Baustelle eingeplant ». AUS par défaut. */
export function bueroEinsatzRueckfrageAn() { return lohnEntscheidAn(LOHN_SCHALTER_1114.bueroEinsatzRueckfrage); }
