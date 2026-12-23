// ============================================================
//  PLANSPIEL 1215 (concept:planspiel_1215) — le Planspiel du Zwilling dans « Mein Zwilling », pour chaque profil du bureau.
//  Clé absente ou ≠ "an" = AUS : « Mein Zwilling » d'hier, rien d'autre ne se monte, rien ne s'exécute.
//  Fiche : docs/schalter/concept-planspiel-1215.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { perfSchalterAn } from "../../../lib/imLeerlauf.js";   // perf:planspiel_ouverture_1219 (la porte, plus bas)

export const PLANSPIEL_SCHALTER = "concept:planspiel_1215"; import { perfSchalterAn as perfAnBlatt1219 } from "../../../lib/imLeerlauf.js"; export const BLATT_LAYOUT_SCHALTER = "perf:planspiel_blatt_layout_1219"; export const blattLayoutAn = () => perfAnBlatt1219(BLATT_LAYOUT_SCHALTER); if (typeof window !== "undefined" && typeof window.PL_BLATT_LAYOUT_1219 !== "function") window.PL_BLATT_LAYOUT_1219 = blattLayoutAn;   // perf:planspiel_blatt_layout_1219 : la porte que lit la ville (p6-seite) ; AUS : false, comme avant
// Les 15 profils du bureau (roles.js DROLE_ORDER + master) : chacun a son bâtiment dans la ville. Le Mitarbeiter : pas à l'étape 1.
export const PLANSPIEL_PROFILE = Object.freeze(["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]);
// Régler : la Geschäftsführung et l'Administrator seulement (le serveur garde ses propres droits pour chaque geste).
export const PLANSPIEL_LEITUNG = Object.freeze(["chefin", "master"]); export const OUVERTURE_SCHALTER = "perf:planspiel_ouverture_1219"; export const ouvertureAn = () => perfSchalterAn(OUVERTURE_SCHALTER); if (typeof window !== "undefined" && typeof window.PL_OUVERTURE_1219 !== "function") window.PL_OUVERTURE_1219 = ouvertureAn;   // perf:planspiel_ouverture_1219 : la porte que lit la ville (p3-karte, p1-daten), posée avant son démarrage ; AUS : false, la ville démarre comme avant

/** La clé, lue comme toutes les autres (read_from). */
export function planspielAn(an = schalterAn) {
  try { return an(PLANSPIEL_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  ABLÄUFE V2-1216 (concept:ablaeufe_v2_1216) — le catalogue retravaillé (ABL-AUDIT, docs/ablaeufe-1216/PROPOSITION.md) :
//  seulement ce qui se fait dans l'app, découpé par geste et par profil, Fristen et signaux corrigés.
//  Clé absente ou ≠ "an" = AUS : le Planspiel lit la v2 d'aujourd'hui, à l'octet. Fiche : docs/schalter/concept-ablaeufe-v2-1216.md.
//  Aucune lecture de plus : le catalogue est un fichier statique (lesen/ablaeufeV2_1216.gen.json, généré par script).
// ============================================================
export const ABLAEUFE_V2_SCHALTER = "concept:ablaeufe_v2_1216";

/** La clé, lue dans la carte read_from déjà lue par l'hôte (aucune lecture de plus). Seul « an » allume. */
export function ablaeufeV2An(karte) {
  try { return !!karte && typeof karte === "object" && karte[ABLAEUFE_V2_SCHALTER] === "an"; } catch { return false; }
}

// ============================================================
//  PUPITRE 1217 (planspiel:pupitre_1217) — le « Steuerpult » du Zwilling sous la ville (fenêtre P, ordre de la Chefin) :
//  voir et régler l'autonomie de chaque Ablauf, sauf la paie (« Lohn: manuell »). Clé absente ou ≠ "an" = AUS : rien ne se
//  monte, rien n'est lu, l'onglet Planspiel d'hier à l'octet. Fiche : docs/schalter/planspiel-pupitre-1217.md.
// ============================================================
export const PUPITRE_SCHALTER = "planspiel:pupitre_1217";
/** La clé, lue comme toutes les autres (read_from). */
export function pupitreAn(an = schalterAn) {
  try { return an(PUPITRE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  PUPITRE 1217 · P2 RÉGLER (planspiel:pupitre_regeln_1217) — depuis le Steuerpult, la Geschäftsführung SEULE règle
//  l'autonomie : par Ablauf (0 … plafond du code), par Bereich, « Alles auf Maximum » (Lohn: manuell, jamais réglé), avec
//  Rückgängig. Par les portes serveur EXISTANTES (zwilling_ablauf_stufe_setzen, zwilling_selbststaendigkeit_setzen).
//  N'agit que si planspiel:pupitre_1217 est AN. Clé absente ou ≠ "an" = AUS : le Steuerpult de P1, à l'octet (rendu).
//  Fiche : docs/schalter/planspiel-pupitre-regeln-1217.md.
// ============================================================
export const PUPITRE_REGELN_SCHALTER = "planspiel:pupitre_regeln_1217";
/** La clé, lue comme toutes les autres (read_from). */
export function pupitreRegelnAn(an = schalterAn) {
  try { return an(PUPITRE_REGELN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  PUPITRE 1217 · P3 MOTEUR (planspiel:pupitre_motor_1217) — depuis le Steuerpult, la Geschäftsführung SEULE règle le moteur :
//  le Netz-Motor (Testmodus, höchste Stufe, Einspruchsfrist, Stufe de chaque signal déclencheur : Grund → Probe → Übernehmen,
//  le geste « netz » existant ; Rückgängig = retour à la version d'avant, netz_steuerung_zurueck) et les Ketten (enchaînements :
//  zwilling_kette_stufe_setzen). Lohn jamais. N'agit que si planspiel:pupitre_1217 est AN. AUS : le Steuerpult d'avant, à l'octet.
//  Fiche : docs/schalter/planspiel-pupitre-motor-1217.md.
// ============================================================
export const PUPITRE_MOTOR_SCHALTER = "planspiel:pupitre_motor_1217";
/** La clé, lue comme toutes les autres (read_from). */
export function pupitreMotorAn(an = schalterAn) {
  try { return an(PUPITRE_MOTOR_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  PUPITRE 1217 · LOT 4 STOPP (planspiel:pupitre_stopp_1217) — « Stopp je Bereich » dans le Steuerpult (décision de la Chefin :
//  Geschäftsführung seule). Par les portes existantes : chaque Ablauf du Bereich à 0, la Selbstständigkeit du Bereich à 1 ;
//  « Wieder starten ». Lohn jamais. N'agit que si planspiel:pupitre_1217 est AN. AUS : le Steuerpult d'avant, à l'octet.
//  Fiche : docs/schalter/planspiel-pupitre-stopp-1217.md.
// ============================================================
export const PUPITRE_STOPP_SCHALTER = "planspiel:pupitre_stopp_1217";
/** La clé, lue comme toutes les autres (read_from). */
export function pupitreStoppAn(an = schalterAn) {
  try { return an(PUPITRE_STOPP_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  RUNDGANG RECETTE 1221 (planspiel:rundgang_recette_1221) — lot L12 de la carte du concept (ordre n°138) : le « Rundgang der
//  Prüfungen » sous le Steuerpult (concept §3.3, §3.4, §18.1–18.5, §20.1–20.7) : les essais rejoués sur une copie (règle commune
//  V2, données fictives), le dernier lauf de recette enregistré, les références du chapitre 20. Rien n'est lu ni écrit.
//  N'agit que si planspiel:pupitre_1217 est AN. Clé absente, illisible ou ≠ "an" = AUS : le Steuerpult d'avant, à l'octet.
//  Fiche : docs/schalter/planspiel-rundgang-recette-1221.md.
// ============================================================
export const RUNDGANG_RECETTE_SCHALTER = "planspiel:rundgang_recette_1221";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function rundgangRecetteAn(an = schalterAn) {
  try { return an(RUNDGANG_RECETTE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  JUMEAU LIVE 1218 (planspiel:jumeau_live_1218) — la ville en temps réel (étude V2·3, lots E1-E2) : le « pouls » (host/puls.js)
//  écoute les sonnettes qui sonnent déjà dans l'app et ne relit que ce qui a bougé. Clé absente, illisible ou ≠ "an" = AUS :
//  aucun abonnement, aucune minuterie, aucun import, la ville d'aujourd'hui à l'octet. Fiche : docs/schalter/planspiel-jumeau-live-1218.md.
// ============================================================
export const JUMEAU_LIVE_SCHALTER = "planspiel:jumeau_live_1218";
/** La clé, lue comme toutes les autres (read_from). */
export function jumeauLiveAn(an = schalterAn) {
  try { return an(JUMEAU_LIVE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  BAUSTELLEN 1218 (planspiel:baustellen_1218) — toutes les Baustellen réelles dans la ville, KW par KW (demande du Chef,
//  18.12. : « montre-moi toutes les Baustellen … le Planspiel s'adapte en fonction du Kalenderwoche »). Remplace les 3
//  « Projekte der Woche » (tronqués à 3, aucune Baustelle) par le quartier des Baustellen et la liste complète, avec un curseur
//  de KW sur les semaines lues par le Leitstand. Clé absente, illisible ou ≠ "an" = AUS : rien n'est lu, rien n'est dessiné,
//  la ville d'aujourd'hui à l'octet. Fiche : docs/schalter/planspiel-baustellen-1218.md.
// ============================================================
export const BAUSTELLEN_SCHALTER = "planspiel:baustellen_1218";
/** La clé, lue comme toutes les autres (read_from). */
export function baustellenAn(an = schalterAn) {
  try { return an(BAUSTELLEN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  DESIGN PREMIUM 1218 (planspiel:design_premium_1218) — la ville prend toute la carte de la porte (demande du Chef,
//  18.12. : « ultra premium, technologique, beau, raffiné … ça ressemble à un voile … ne prend pas toute la longueur, la
//  largeur, la potentialité de la fenêtre »). FORME SEULEMENT : aucune donnée, aucun texte, aucun geste ne change.
//  Clé absente, illisible ou ≠ "an" = AUS : aucune feuille posée, la ville d'aujourd'hui à l'octet.
//  Fiche : docs/schalter/planspiel-design-premium-1218.md.
// ============================================================
export const DESIGN_SCHALTER = "planspiel:design_premium_1218";
/** La clé, lue comme toutes les autres (read_from). */
export function designAn(an = schalterAn) {
  try { return an(DESIGN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  D1 1218 (planspiel:katalog_1217_1218, PLANSPIEL-2, décision COORD 18.12. 21:55) — un seul catalogue d'Abläufe pour la ville, les
//  intérieurs et le Steuerpult : le 1217 (700). Clé absente, illisible ou ≠ "an" = AUS : la ville lit le catalogue d'aujourd'hui
//  (quellenLeser.js : même référence) et les intérieurs ne reçoivent pas le champ katalog1217 (innen.js : sortie à l'octet).
//  Fiche : docs/schalter/planspiel-katalog-1217-1218.md (PLANSPIEL-2) ; le littéral est aussi exporté par lesen/katalog1217.js.
// ============================================================
export const KATALOG_1217_SCHALTER = "planspiel:katalog_1217_1218";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function katalog1217An(an = schalterAn) {
  try { return an(KATALOG_1217_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  HOTFIX 19.12. · fix:planspiel_keine_fakezahlen_1219 — LA FENÊTRE DE CHARGEMENT (relevé PLANSPIEL 07:27Z). La ville est
//  peinte AVANT les lectures (PlanspielTor : planspielStarten, puis appDatenLaden) ; la clé, posée par leser.js dans
//  PL_APP.lesen, n'arrivait qu'à la fin de TOUTES les lectures : un clic pendant ce temps montrait encore les nombres du monde
//  factice (daten.json : « 7 offen », « 280,5 Std. »), et une lecture tombée (quellen = null) ne la posait jamais. Ici, la même
//  clé dans la même carte (quellenLesen : karte = readFromKarte), lue par appDatenLaden AVANT `await laden` et posée sur
//  PL_APP.ohneFakezahlen. Clé absente, illisible ou ≠ "an" = AUS : rien. Fiche : docs/schalter/fix-planspiel-keine-fakezahlen-1219.md.
// ============================================================
export const FAKEZAHLEN_SCHALTER = "fix:planspiel_keine_fakezahlen_1219";
/** La clé, lue comme toutes les autres (read_from). */
export function ohneFakezahlenAn(an = schalterAn) {
  try { return an(FAKEZAHLEN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  HOTFIX 20.12. · fix:planspiel_max_ohne_projekte_1220 (ordre n°68, ORDRE DU CHEF) — les gestes « … auf Maximum » du Steuerpult
//  (« Alles auf Maximum », « <Bereich>: auf Maximum », « Alle Ketten auf Maximum ») montent aussi les Abläufe du Bereich Projekte :
//  or Projekte reste manuel, comme la paie. Clé AN : ces gestes excluent Projekte (aperçu ET pose : « außer Lohn und Projekte »).
//  Un Ablauf de Projekte se règle toujours un par un, Geschäftsführung seule, avec la Probe. Clé absente, illisible ou ≠ "an" = AUS :
//  les gestes d'avant, à l'octet. Fiche : docs/schalter/fix-planspiel-max-ohne-projekte-1220.md.
// ============================================================
export const MAX_OHNE_PROJEKTE_SCHALTER = "fix:planspiel_max_ohne_projekte_1220";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function maxOhneProjekteAn(an = schalterAn) {
  try { return an(MAX_OHNE_PROJEKTE_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  PS-C3 1220 · fix:planspiel_innen_kommunikation_lesen_1220 — l'intérieur « Kommunikation » reçoit la LECTURE des Nachrichten et
//  des Fäden (host/kommunikationQuelle.js) : EN-TÊTES SEULEMENT (art, Datum, dringend, Aufgabe offen/erledigt, Zahl), jamais le
//  corps ; seulement les fils de la personne connectée. N'agit que si planspiel:innen_quellen_1218 est AN. Clé absente, illisible ou
//  ≠ "an" = AUS : innenQuellenJe rend l'objet reçu tel quel, l'intérieur d'avant, à l'octet. Aucune écriture.
//  Fiche : docs/schalter/fix-planspiel-innen-kommunikation-lesen-1220.md.
// ============================================================
export const KOMMUNIKATION_LESEN_SCHALTER = "fix:planspiel_innen_kommunikation_lesen_1220";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function kommunikationLesenAn(an = schalterAn) {
  try { return an(KOMMUNIKATION_LESEN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  HOTFIX 20.12. · fix:planspiel_ketten_einzeln_1220 (ordres n°68 et n°72, ORDRE DU CHEF) — suite de fix:planspiel_max_ohne_projekte_1220.
//  « Motor einstellen » : une ligne de Kette qui compte un Ablauf du Bereich bleibt sans bouton de Stufe (le serveur règle la Kette
//  entière, membres compris) ; le Bereich se lit dans le fichier généré du Steuerpult, un membre inconnu compte comme fermé ;
//  les textes de « … auf Maximum » disent la vérité. N'agit que si fix:planspiel_max_ohne_projekte_1220 est AUSSI « an ».
//  Clé absente, illisible ou ≠ "an" = AUS : le Steuerpult du hotfix, à l'octet. Fiche : docs/schalter/fix-planspiel-ketten-einzeln-1220.md.
// ============================================================
export const KETTEN_EINZELN_SCHALTER = "fix:planspiel_ketten_einzeln_1220";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function kettenEinzelnAn(an = schalterAn) {
  try { return an(KETTEN_EINZELN_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  V2 PILOT PULT 1221 (planspiel:v2_pilot_pult_1221) — lot L11 de la carte du concept (ordre n°138) : le plan du pilote V2
//  (concept 17.1 ordre L0–L7, 17.3 phases, 17.4 déroulé) monté EN BAS du Steuerpult. Aucun écran réécrit : l'écran « Pilot »
//  de la Zwilling-Steuerung (v2/ansicht/pilot/V2Pilot.jsx) est monté tel quel, chargé par import() seulement clé AN.
//  N'agit que si planspiel:pupitre_1217 est AN. Clé absente, illisible ou ≠ "an" = AUS : le Steuerpult d'avant, à l'octet.
//  Fiche : docs/schalter/planspiel-v2-pilot-pult-1221.md.
// ============================================================
export const V2_PILOT_PULT_SCHALTER = "planspiel:v2_pilot_pult_1221";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function v2PilotPultAn(an = schalterAn) {
  try { return an(V2_PILOT_PULT_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  23.12.2026 · planspiel:fassung_1223 — LA NOUVELLE FASSUNG DU PLANSPIEL (ordre du Chef, 23.12.).
//  Clé AN ET profil de la Leitung (chefin, master) : l'écran « Mein Zwilling | Planspiel » montre le bouton
//  « Neue Fassung des Planspiels öffnen », qui ouvre la page statique /planspiel-fassung/ (public/planspiel-fassung/).
//  Les données de cette page ne sont PAS dans les fichiers publics : table public.planspiel_fassung, Leitung seule (RLS),
//  lues par le passage /planspiel-fassung-laden (modules/planspielFassung). Clé absente, illisible ou ≠ "an" = AUS : aucun
//  bouton, l'écran d'avant à l'octet. Fiche : docs/schalter/planspiel-fassung-1223.md.
// ============================================================
export const FASSUNG_SCHALTER = "planspiel:fassung_1223";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function fassungAn(an = schalterAn) {
  try { return an(FASSUNG_SCHALTER) === true; } catch { return false; }
}
