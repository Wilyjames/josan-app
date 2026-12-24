// ============================================================
//  C3 (19.12.2026, remarque K-VERIF) — la LISTE FERMÉE des compléments de ligne d'EchtAnsicht.jsx, partagée par les bancs
//  bestand-r48-r49-1219 ④ et dossier-warum-1219 ④. Format de l'outil K-R8 (`ueberwachung/__tests__/_komplemente.js`) :
//  [aujourd'hui, avant] ; « avant » = "" (lignes complétées, aucune ligne ajoutée). Aucun sha : le code d'avant est calculé
//  (vorher) et le diff vient du point de départ commun avec l'essai (essaiDiff), réf absente → NON PROUVÉ.
//  K-R48 (stock commun, concept:v2_bestand_gemeinsam_1219) et K-DOSSIER-WARUM (concept:v2_dossier_warum_1219) ; AUS : null.
// ============================================================
const P3_BUERO = " if (d.buero && !d.buero.gelesen && (Object.prototype.hasOwnProperty.call(d.buero, \"p3Text\") || vertretungErlaubtAn())) { if (!Object.prototype.hasOwnProperty.call(d.buero, \"p3Text\")) Object.defineProperty(d.buero, \"p3Text\", { value: d.buero.text }); d.buero.text = bueroTextFuer(d.buero.p3Text); }   // fix:v2_vertretung_nicht_erlaubt_1221 : « Büro: … nicht erlaubt » sous refus (AUS : rien touché)";
export const ECHT_DATEI = "src/modules/v2/anschluss/EchtAnsicht.jsx";
export const ECHT_KOMPLEMENTE = Object.freeze([
  // WILY-1224 (ordre du Chef, 24.12.) : l'assistant s'appelle Wily.
  ["nie geschätzt. Wily bucht und teilt nie selbst ein.", "nie geschätzt. Josan bucht und teilt nie selbst ein."],
  // 19.12 train 5 (base essai 8246c9bf7d) : mz01/X1, K-R48 (bestand) et K-DOSSIER-WARUM sont DANS l'essai : leurs compléments ne sont plus des compléments.
  // K-EXPERTE (c3/experte-1219, concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé) — 2 lignes complétées, 0 ajoutée.
  [' import { v2ExperteAn } from "../ansicht/experte/schalter.js"; import { Experte } from "../ansicht/experte/Experte.jsx"; import { lauf } from "./echt.js";', ""],
  ["   // K-EXPERTE (concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé)", ""],
  ["{v2ExperteAn() ? <Experte l={lauf(stand, { heute: heuteIso() })} engagementId={z.id} zeiten={appStandZeiten()} jetzt={Math.floor(Date.now() / 60000)} L={L} funktion={funktionR2} /> : null}", ""],
  // K-TEAM-ECRAN (c3/team-ecran-1219, concept:v2_team_ecran_1219 ; AUS : null) — croisement c3/croisement-r48-team-v2-1219
  [' import NeueBaustelleKarte from "../ansicht/teamEcran1219/NeueBaustelleKarte.jsx";   // K-TEAM-ECRAN (C3 19.12) : concept:v2_team_ecran_1219 AUS → null, rien calculé ni rendu', ""],
  ["<NeueBaustelleKarte stand={stand} L={L} />{/* K-TEAM-ECRAN (C3 19.12) : AUS → null */}", ""],
  // C2-QUELLEN-UNTEN (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) — 5 lignes complétées, 0 ajoutée.
  [' import { quellenUnten } from "../ansicht/quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l\'élément tel quel) */', ""],
  ["{quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 1/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}", "<QuellenBand />"],
  ["{quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 2/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}", "<QuellenBand />"],
  ["{quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 3/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}", "<QuellenBand />"],
  ["{quellenUnten(<QuellenBand />)}{/* C2-QUELLEN-UNTEN 4/4 (css:v2_quellen_unten_1221 ; AUS : l'élément tel quel) */}", "<QuellenBand />"],
  // C2-NICHT-GELESEN P3 (fix:v2_vertretung_nicht_erlaubt_1221 ; AUS : le texte tel quel) — 3 lignes complétées, 0 ajoutée.
  [' import { bueroTextFuer, vertretungHoeren, vertretungStand, vertretungErlaubtAn } from "./vertretungErlaubt1221.js"; import { useSyncExternalStore as p3Abo } from "react";   /* fix:v2_vertretung_nicht_erlaubt_1221 (AUS : le texte tel quel) */', ""],
  [" p3Abo(vertretungHoeren, vertretungStand, vertretungStand);   // fix:v2_vertretung_nicht_erlaubt_1221 : la ligne du Büro suit le refus du serveur", ""],
  [P3_BUERO, ""],
].map((p) => Object.freeze(p)));

// ============================================================
//  K-TRAIN5-ROUGES (19.12) — les compléments des lots qui peuvent être DANS la base de l'essai (mz01/X1, K-R48, K-DOSSIER-WARUM).
//  Ils ne sont plus dans ECHT_KOMPLEMENTE (le diff depuis l'essai ne les porte plus), mais un banc de CE lot les retire quand même
//  pour calculer SON code d'avant. Leur présence dans la base n'est jamais supposée : basisLage() la LIT (le fichier au point de
//  départ commun avec l'essai, réf par son nom) : chaque complément 1 fois → « basis », 0 fois → « diff », autre chose → throw NON PROUVÉ.
// ============================================================
export const LOS_KOMPLEMENTE = Object.freeze({
  mz01: Object.freeze([
  [' import { mitRechten } from "../ansicht/mzRechte/rechteUngelesen.js";   // c3 mz01 (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : droits non lus → « nicht gelesen », hors V2MeinZwilling (épinglé)', ""],
  ["voll ? (w2 && w2.daten != null ? mitRechten(w2, L) : w2) : w2.daten", "voll ? w2 : w2.daten"],
  ].map((p) => Object.freeze(p))),
  r48: Object.freeze([
  [' import { bestandDazu } from "./bestandHost.jsx";   /* K-R48 : stock commun (concept:v2_bestand_gemeinsam_1219, AUS : null) */', ""],
  ["{bestandDazu()}", ""],
  ].map((p) => Object.freeze(p))),
  dossierWarum: Object.freeze([
  [' import { useDossierWarum } from "../ansicht/dossierwarum/useDossierWarum.jsx";   // K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null, le Wochenplan d\'avant)', ""],
  [" const D = useDossierWarum({ zeilen: d.zeilen || [], auf, setAuf, von: d.von, bis: d.bis });", ""],
  [" ; K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null)", ""],
  ["{D ? D.knopf(z) : null}", ""],
  ["{D ? D.ansicht : null}", ""],
  ].map((p) => Object.freeze(p))),
});
import { execFileSync } from "node:child_process";
import { ESSAI_REF } from "../../ansicht/ueberwachung/__tests__/_komplemente.js";
/** Le fichier au point de départ commun avec l'essai ; null si la réf est absente (→ le banc dit NON PROUVÉ). */
export function essaiBasisText(wurzel, datei) {
  const opt = { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 };
  let mb;
  try { execFileSync("git", ["rev-parse", "--verify", "-q", `${ESSAI_REF}^{commit}`], opt); mb = execFileSync("git", ["merge-base", "HEAD", ESSAI_REF], opt).trim(); } catch { return null; }
  return execFileSync("git", ["show", `${mb}:${datei}`], opt);
}
/** « basis » si chaque complément de `liste` est EXACTEMENT 1 fois dans `basis` ; « diff » si aucun n'y est ; sinon throw NON PROUVÉ. */
export function basisLage(basis, liste, name = "?") {
  if (basis == null) throw new Error(`NON PROUVÉ : ${ESSAI_REF} absente`);
  const n = liste.map(([neu]) => basis.split(neu).length - 1);
  if (n.every((x) => x === 1)) return "basis";
  if (n.every((x) => x === 0)) return "diff";
  throw new Error(`NON PROUVÉ : ${name} : compléments dans la base de l'essai ${JSON.stringify(n)} (attendu tous 1 ou tous 0)`);
}
/** La liste du contrôle du diff (diffFremd) : la liste partagée + les compléments des lots qui ne sont PAS dans la base. */
export function diffListe(basis, lose) {
  return Object.freeze([...ECHT_KOMPLEMENTE, ...lose.flatMap((l) => (basisLage(basis, LOS_KOMPLEMENTE[l], l) === "diff" ? LOS_KOMPLEMENTE[l] : []))]);
}
