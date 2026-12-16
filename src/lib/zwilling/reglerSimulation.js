// ============================================================
//  ZWILLING · EINEN REGLER TESTEN (M9, 01.12.2026 ; concept Josan-Netz §8 « simulé avant d'être appliqué », §10.2,
//  étape 8). Le jumeau REJOUE les 4 dernières semaines réelles (la RPC netz_motor_verlauf, 20261201003000) avec DEUX
//  réglages — celui en vigueur et le nouveau — et rend la DIFFÉRENCE.
//
//  LES MÊMES RÈGLES QUE LE MOTEUR SERVEUR — le code RÉEL de 20261201001000 / 001100, redéfini par netz-motor-2
//  (20261201001300 R4/R5, 20261201001400 R2/R3 et mineures) puis par netz-motor-3 (001500 / 001600, ci-dessous) —, passage par passage (un passage toutes les
//  `takt` minutes, 15 par défaut, comme pg_cron) :
//   · niveau effectif (netz_motor_stufe) : un 0 quelque part = 0 ; sinon le plus précis (signal > étape > Ablauf ;
//     aktion précise > alle) ; sinon stufen_standard ; plafonné par stufe_max ; ramené à 1 sans la clé netz:stufen_1201
//     (option `stufenSchalter`, VRAIE par défaut : le jumeau montre ce que le niveau ferait une fois permis) ; ramené à
//     1 pour tout GARDE-FOU §7 (catégories rendues par le serveur, + schutz_extra du réglage) — jamais au-dessus ;
//     une ligne de niveau posée sur un élément garde-fou est elle-même ramenée à 1 (le déclencheur du serveur) ;
//   · défaut GLOBAL (stufen_standard) plafonné à 1 (R5) ; 2/3 seulement élément par élément ;
//     M9 (02.12) netz-echt-anwenden : sauf sous la décision écrite appliquée (verlauf.schalter.standard_frei, 20261202000500) — alors jusqu'à 3 ;
//     F2 : pour les seuls gestes sans garde-fou, c.-à-d. classés « frei » (verlauf.schutz rend « neu » pour un élément non classé : ≤ 1) ;
//   · PAIE (dont krank/AU, Überstunden, Vorschuss, Spesen) = niveau 0 : ni proposé, et l'étape n'est pas même suivie ;
//     M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe » (verlauf.schalter.alles, 20261202000520) la paie est
//     suivie au niveau 1 (proposée) et AUCUN autre garde-fou ne plafonne ;
//     « plan » (Wochenplan, Plansperre, KW) et les autres garde-fous : 1 au plus ;
//     M10 (04.12) lot T0 : sous la clé serveur netz:geld_stufe1_1204 (verlauf.geld_stufe1, recopié de netz_zwilling_verlauf,
//     20261204200000), l'ARGENT ≤ 1 — garde-fou « geld » / « kunde », ou un sujet (Ablauf, étape, signal) classé geld / kunde par
//     l'Einstufung (verlauf.geld_stufe1.geld) —, que la décision « tous les Abläufe » soit en vigueur ou non ; absent : le jumeau d'hier ;
//   · 0 = rien ; 1 = vorgeschlagen (un humain confirme) ; 2 = wartet (Einspruch possible pendant einspruch_stunden) ;
//     3 = exécuté au passage ; « nein » d'un humain sur une FERMETURE : l'étape reste ouverte (motor-3, ci-dessous) ;
//   · testmodus (R2) : tout geste naît « simuliert » (même au niveau 1 : il compte comme fait) ; une fermeture simulée
//     ferme l'étape À BLANC ; le relais est simulé (destinataires calculés, l'étape suivante n'est PAS ouverte : le
//     dossier l'est, par l'observation) ; l'escalade simulée monte ; aucune exécution, aucune cloche réelle ;
//   · ⓑ observer les dossiers (une étape n'est suivie que si la précédente est fermée et qu'aucun relais n'attend) ;
//     ⓒ fermeture observée ; ⓓ proposition dont le fait a disparu ; ⓔ démarrage (niveau ≥ 2 seulement ; M10 (04.12) lot S-2 :
//     retenu tant que la proposition est plus jeune que la Schwelle de son signal — verlauf.schwellen, clé AN seulement) ;
//     M10 (04.12) lot G3 : sous verlauf.gleichlauf_signal_weg (clé client zwilling:gleichlauf_signal_weg_1204 AN), une proposition
//     DÉMARRÉE reste ouverte comme au moteur (netz_motor_ausfuehren ne touche pas son stand) : son signal parti, ⓓ propose encore de
//     la fermer (signal_weg) — sans la marque, le jumeau d'hier (le départ la tenait pour close) ;
//     ⓕ escalade par paliers (jours ouvrés RP après max(échéance, début de l'échelle), un palier par étape et par jour ;
//     le palier suivant compté sur les rappels FAITS — ausgefuehrt, kein_empfaenger (personne à ce palier : on monte),
//     simuliert de niveau ≥ 2 — ; un rappel proposé ou en attente bloque la montée ; un Einspruch ou un refus l'arrête ; pas de
//     relance quand une fermeture est déjà calculée) ; ⓖ exécution (hors mode test ; deux tours ; plafonds
//     max_aktionen_pro_lauf gestes / max_glocken_pro_lauf DESTINATAIRES — palier 4 = une unité — comptés AVANT de sonner,
//     max_glocken_pro_empfaenger_tag par destinataire : le reste attend) ;
//   · relais (weitergeben) seulement après un fait observé (erledigt / fakt_da) sur une étape née après le départ ;
//   · point de départ = début de la fenêtre : une proposition née avant n'est jamais fermée ni démarrée ;
//   · Einspruch / refus / « ja » d'un humain : ceux de l'historique, appliqués au même geste (même clé logique) s'il
//     existe dans le rejeu au moment de la décision.
//
//  CE QUE L'HISTORIQUE DONNE (et rien d'autre) : quand une étape suivie a vu son fait (la fermeture calculée, même
//  simulée), quand une proposition a perdu son fait, les dossiers à la date du jour. Une étape ouverte par le rejeu
//  dont la fin est inconnue mais que le dossier montre faite aujourd'hui = « ende_unbekannt » (ni relancée, ni
//  comptée dans les délais). Les conditions schritt_ende NOUVELLES ne sont pas rejouées (aucun historique de faits).
//
//  GLEICHLAUF MIT motor-3 (M9, 01.12 — le code RÉEL de 20261201001500 / 001600 fait foi ; banc
//  netz-zwilling-gleichlauf-1201-pglite, même scénario joué par le moteur PGlite et par le jumeau) :
//   (A) un « nein » sur une fermeture ne ferme PAS l'étape (escalade continue) ; la fermeture n'est reproposée que sur un
//       FAIT NOUVEAU — dans l'historique : la fermeture suivante calculée par le moteur après le refus (clé :<n>) ;
//       nicht_mehr_verfolgen (ligne halt:…) ferme l'étape au nom de la Leitung et fait tomber ses gestes réels en attente ;
//   (B) une coupure ne remet rien à zéro : une seule échelle ; le relais d'une étape herkunft « motor » part même née avant ;
//   (C) plafond PAR DESTINATAIRE ET PAR JOUR (`max_glocken_pro_empfaenger_tag`, 1…50, 3 par défaut ; tenu à l'exécution,
//       moteur ou « ja » humain ; en mode test sur les rappels qui sonneraient) ; le palier 4 (toute la GF) = UNE unité de
//       max_glocken_pro_lauf ; l'arriéré (échéance avant le début) est LISSÉ : début + floor(rang / N) jours ouvrés ;
//   (F) le relais simulé ne compte pas dans le plafond des créations ;
//   (H) en mode test un rappel simulé de niveau 1 (« würde vorgeschlagen ») bloque la montée ; seul un niveau ≥ 2 est fait ;
//       le niveau ne lit pas la clé stufen (p_simulation) ; compteurs vorgeschlagen (gestes de niveau 1 créés),
//       wuerde_laeuten (destinataires qui sonneraient) et gelaeutet (cloches réelles).
//   Limites : le jumeau ne voit pas les personnes (plafond par destinataire = par rôle du jour : porteur, remplaçant,
//   Leitung, GF) ; une étape rouverte (wieder_offen, 001500) n'est pas rejouée ; un palier sans porte (G) non plus.

//  NETZ-STEUERUNG-4 (M9, 01.12 — 20261201003300 / 003600) : (1) le verlauf (format 2) rend quelle / signal / anlass
//   pseudonymisés (jeton « pt_… » stable dans UNE lecture : le rejeu n'y voit que des égalités) et la paie en COMPTE seulement
//   (summe.lohn_nur_gezaehlt) ; (8a) `vorgeschlagen` = gestes de niveau 1 créés par un passage (un relais né d'un « ja »
//   humain n'y entre plus, comme letzte_zaehler) ; (8b) `gekappt` compte un geste retenu une fois par passage ; (8c) ⓖ à
//   égalité suit l'ordre de ⓕ (échéance, id de l'étape) ; (9) summe.glocken.gf : jours où la GF sonne pendant un arriéré,
//   cloches par jour (au plus), jours à la limite par destinataire.

//  NETZ-STEUERUNG-6 (M9, 01.12 — 20261201003900 / 004000) : (1) `einstellungen.werte` du verlauf est pseudonymisé par le
//   même sel (un schutz_extra portant un uuid devient le jeton du signal : schutzVon juge à l'identique) ; (3) 8c — à
//   égalité de temps, ⓒ ⓓ ⓕ ⓖ départagent par un critère SANS uuid, le même que netz_motor_ticken 004000 : Ablauf, étape
//   (nr), anlass (et quelle en ⓓ) sans ses uuid ni ses jetons pt_… (`ohneKennung`), puis en ⓖ aktion et palier ; l'id ne
//   départage plus que deux lignes qui ne diffèrent QUE par un uuid (le jumeau y garde l'ordre de création).

//  NETZ-SIMULATIONSBERICHT (M9, 01.12 — rapport client, aucune décision changée) : `rejoue(…).bericht` = les cloches par jour
//   de Berlin (« YYYY-MM-DD », chaque jour calendaire de la fenêtre von…stichtag, `werktag` marqué) et par destinataire-RÔLE
//   (traeger:<funktion>, vertretung:<funktion>, traeger:<leitung_funktion> = Leitung, gf) — jamais une personne, jamais un
//   uuid (un uuid égaré devient « ? » ; les jetons pt_… restent tels quels). La carte lue suit le mode du rejeu lui-même :
//   mode TEST (le réglage, ou la décision écrite absente) → proEmpfaengerTagSim = « würde läuten » (relais et rappels de
//   niveau ≥ 2 avec destinataire, plafond par destinataire et par jour appliqué aux rappels — le compteur wuerde_laeuten du
//   moteur, par rôle) ; mode RÉEL → proEmpfaengerTag = cloches sonnées par ⓖ ou par un « ja » humain (plafonds tenus).
//   Unité : UNE cloche par geste et par rôle (la GF entière = une, comme le plafond C) ; d'où gesamt ≠ wuerde_laeuten
//   (destinataires) quand gf_anzahl > 1. `simuliereEinstellung(…).bericht` : en vigueur (alt) et proposé (neu) côte à côte.

//  NETZ-SIMULATIONSBERICHT (ECHT) (M9, 01.12 — accord M3) : `simuliereEchtbetrieb(…)` rejoue la fenêtre en RÉEL (`testmodus: "aus"`,
//   les plafonds de netz_motor_ticken tels quels) sous deux hypothèses explicites sur les « ja » humains, option de rejeu
//   `vorschlaege` : "keine" (aucun Vorschlag accepté : les gestes de niveau 1 restent « vorgeschlagen » et bloquent la montée),
//   "alle" (une minute après chaque passage, chaque geste « vorgeschlagen » reçoit un « ja » : netz_motor_entscheiden → ausführen,
//   sans plafond du moteur, comme le serveur). Sous l'une ou l'autre, les « ja » de l'historique sont remplacés par l'hypothèse ;
//   Einspruch, refus et arrêt restent. Option ABSENTE : rien ne change (les décisions de l'historique, comme avant). En mode test
//   l'hypothèse ne joue pas (le serveur refuse tout « ja », 55000). Banc : netz-simulationsbericht-echt-1201-pglite.

//  PUR : ni React, ni I/O, ni horloge (le `stichtag` est passé ; les jours de Berlin par Intl). Ids, dates, nombres.
// ============================================================

export const AKTIONEN = Object.freeze(["starten", "schliessen", "weitergeben", "erinnern"]);
export const PALIER_NAMEN = Object.freeze(["erinnerung", "vertretung", "leitung", "gf"]);
export const SCHUTZ_FOLGE = Object.freeze(["extra", "paie", "plan", "person", "signatur", "kunde", "geld", "irreversibel", "neu"]);   // M9 (02.12) netz-echt-anwenden F2 : « neu » (non classé, 20261202000480 sous la clé AN) en DERNIER — un sujet classé paie ou garde-fou l'emporte, comme netz_schutz_klasse_von (hier : sans « neu », indexOf −1 le faisait passer avant la paie)
/** netz_motor_standard() — le réglage par défaut du serveur, à l'identique. */
export const STANDARD = Object.freeze({
  testmodus: true, einspruch_stunden: 24, stufe_max: 3,
  stufen_standard: Object.freeze({ schliessen: 1, erinnern: 1, starten: 1, weitergeben: 1 }),   // défaut niveau 1 partout : ouverture élément par élément
  paliers: Object.freeze({ erinnerung: 1, vertretung: 2, leitung: 3, gf: 5 }),
  leitung_funktion: "einsatzleitung", max_aktionen_pro_lauf: 25, max_glocken_pro_lauf: 10,
  schritt_ende: Object.freeze({}), schutz_extra: Object.freeze([]),
});
const ZUSTAENDE = Object.freeze(["vorgeschlagen", "wartet", "ausgefuehrt", "eingespruch", "abgelehnt", "simuliert", "hinfaellig", "kein_empfaenger"]);
const GLOCKE = new Set(["starten", "weitergeben", "erinnern"]);
const H = 3_600_000;
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };

/** netz_motor_werte() : défaut, recouvert (stufen_standard et paliers fusionnés un niveau). */
export function werteVon(roh) {
  const w = istObj(roh) ? roh : {};
  return {
    ...STANDARD, ...w,
    stufen_standard: { ...STANDARD.stufen_standard, ...(istObj(w.stufen_standard) ? w.stufen_standard : {}) },
    paliers: { ...STANDARD.paliers, ...(istObj(w.paliers) ? w.paliers : {}) },
  };
}

/** M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » est-elle en vigueur ? (verlauf.schalter.alles, 20261202000520 :
 *  netz_echt_alles_frei) — alors le niveau 3 pour tout élément, la paie ≤ 1 (hier : —) */
export const allesFrei = (verlauf) => !!(verlauf && istObj(verlauf.schalter) && verlauf.schalter.alles === true);

/** M10 (04.12) lot T0 : la clé serveur netz:geld_stufe1_1204 — verlauf.geld_stufe1 { an: true, geld: ["ablauf:…", "schritt:…#n",
 *  "signal:…"] }, que netz_zwilling_verlauf ne rend que sous la clé AN (20261204200000 ⑥). → Set des sujets classés geld / kunde
 *  par l'Einstufung (vide possible), ou null : ABSENT = le jumeau d'hier, à l'octet. Mémorisé par verlauf (stufeVon est appelé
 *  à chaque geste). */
const GELD_MEMO = new WeakMap();
export function geldStufe1Von(verlauf) {
  if (!verlauf || typeof verlauf !== "object") return null;
  if (GELD_MEMO.has(verlauf)) return GELD_MEMO.get(verlauf);
  const g = verlauf.geld_stufe1;
  const r = istObj(g) && g.an === true ? new Set((Array.isArray(g.geld) ? g.geld : []).filter((x) => typeof x === "string")) : null;
  GELD_MEMO.set(verlauf, r);
  return r;
}
/** M40-W2 (06.12) 20261206110300 : sous netz:kunde_stufe3_1204, verlauf.geld_stufe1.kunde_geld = les gestes « kunde » que le
 *  moteur garde ≤ 1 (classe, mot d'argent, racine de facturation, étape d'un Ablauf « paie ») : « ablauf:… », « schritt:…#n »,
 *  « signal:… » (pseudonymisé). → Set, ou null : ABSENT = le jumeau d'hier, à l'octet. Mémorisé par verlauf. */
const KUNDE_GELD_MEMO = new WeakMap();
export function kundeGeldVon(verlauf) {
  if (!verlauf || typeof verlauf !== "object") return null;
  if (KUNDE_GELD_MEMO.has(verlauf)) return KUNDE_GELD_MEMO.get(verlauf);
  const g = verlauf.geld_stufe1;
  const r = istObj(g) && Array.isArray(g.kunde_geld) ? new Set(g.kunde_geld.filter((x) => typeof x === "string")) : null;
  KUNDE_GELD_MEMO.set(verlauf, r);
  return r;
}
/** M10 (04.12) lot T0 : le geste touche-t-il l'argent ? (netz_motor_stufe de 20261204200000 : le juge rend geld / kunde, OU un
 *  sujet est classé geld / kunde par l'Einstufung) — la paie garde sa règle. */
export function geldGeste(geld, schutz, ablauf, nr, signal, kundeFrei = false, kundeGeld = null) {   // M40-T14F (04.12) décision M10 87 : kundeFrei = verlauf.geld_stufe1.kunde_frei === true (clé serveur netz:kunde_stufe3_1204, 20261204200310) (hier : —) · M40-W2 (06.12) kundeGeld = kundeGeldVon(verlauf) (hier : —)
  if (!geld || schutz === "paie") return false;
  if (schutz === "kunde" && kundeFrei && kundeGeld && ((ablauf != null && kundeGeld.has(nr != null ? `schritt:${ablauf}#${nr}` : `ablauf:${ablauf}`)) || (signal != null && kundeGeld.has(`signal:${signal}`)))) return true;   // M40-W2 (06.12) 20261206110300 : le geste « kunde » que le moteur garde ≤ 1 (facturation, étape d'un Ablauf « paie »…) (hier : —)
  return schutz === "geld" || (schutz === "kunde" && !kundeFrei) || (ablauf != null && geld.has(`ablauf:${ablauf}`))
    || (ablauf != null && nr != null && geld.has(`schritt:${ablauf}#${nr}`)) || (signal != null && geld.has(`signal:${signal}`));
}

/** M10 (04.12) lot S-2 : les Schwellen en vigueur, { signal: heures } — verlauf.schwellen, que netz_zwilling_verlauf ne rend que
 *  sous la clé zwilling:signal_schwelle_1204 AN (20261204100000 ⑦ ; signal pseudonymisé comme vorschlaege.quelle). → Map
 *  signal → heures (entiers > 0) ; ABSENT : null — le jumeau d'hier, à l'octet. */
export function schwellenVon(verlauf) {
  const s = verlauf ? verlauf.schwellen : undefined;
  if (!istObj(s)) return null;
  const m = new Map();
  for (const [k, v] of Object.entries(s)) if (Number.isInteger(v) && v > 0) m.set(k, v);
  return m;
}
/** M10 (04.12) lot G2 : les chaînes d'escalade en vigueur, { "ablauf#nr": [{ palier, nach_werktagen }, …] } — verlauf.eskalation,
 *  que netz_zwilling_verlauf ne rend que sous la clé zwilling:eskalation_1204 AN (20261204100050 ⑧ = netz_eskalation_ketten :
 *  chaîne de l'étape, sinon de l'Ablauf, garde-fous appliqués). → Map "ablauf#nr" → [{ p: 1–4, wt }] dans l'ordre de la chaîne
 *  (un palier inconnu est ignoré, comme array_position du moteur rend null) ; ABSENT : null — le jumeau d'hier, à l'octet. */
export function kettenVon(verlauf) {
  const s = verlauf ? verlauf.eskalation : undefined;
  if (!istObj(s)) return null;
  const m = new Map();
  for (const [k, v] of Object.entries(s)) {
    if (!Array.isArray(v)) continue;
    m.set(k, v.map((e) => ({ p: istObj(e) ? PALIER_NAMEN.indexOf(e.palier) + 1 : 0, wt: istObj(e) && Number.isInteger(e.nach_werktagen) ? e.nach_werktagen : null }))
      .filter((e) => e.p > 0));
  }
  return m;
}
/** M10 (04.12) lot G2 : le palier suivant d'une étape selon sa chaîne (ⓕ de netz_motor_ticken, lignes « -- lot G2 ») — le premier
 *  palier de la chaîne au moins égal à `palier` ; → { p, wt } ou null (chaîne épuisée : plus rien). */
export function naechsteStufe(kette, palier) {
  for (const e of kette) if (e.p >= palier) return e;
  return null;
}
/** M10 (04.12) lot T17 : la fonction responsable PAR ABLAUF (palier « Leitung » de l'escalade) — verlauf.eskalation["@verantwortung"]
 *  = { ablauf: funktion }, que netz_eskalation_ketten() (20261204201320 ⑤ = netz_verantwortung_marken) n'ajoute que sous la clé
 *  zwilling:eskalation_verantwortung_1204 AN, le moteur ayant ses trois lignes. → Map ablauf → funktion ; ABSENT (ou vide) : null —
 *  le jumeau d'hier, à l'octet. */
export function verantwortungVon(verlauf) {
  const s = verlauf && istObj(verlauf.eskalation) ? verlauf.eskalation["@verantwortung"] : undefined;
  if (!istObj(s)) return null;
  const m = new Map();
  for (const [k, v] of Object.entries(s)) if (typeof v === "string" && v) m.set(k, v);
  return m.size ? m : null;
}
/** M10 (04.12) lot T17 : QUI sonne au palier 3 d'une étape (netz_verantwortung_empfaenger, 20261204201320 ③) — null : comme hier (la
 *  leitung_funktion globale) ; "gf" : la Geschäftsführung (l'étape est portée par la fonction responsable elle-même) ; sinon
 *  l'id de la fonction responsable (son Träger du jour). */
export function leitungZiel(vt, ablauf, funktion) {
  const r = vt ? vt.get(ablauf) : undefined;
  if (!r) return null;
  return r === funktion ? "gf" : r;
}
/** des chiffres non nuls sous la milliseconde (horodatage PostgreSQL en microsecondes) ? */
const unterMs = (x) => { const m = typeof x === "string" ? /:\d{2}\.(\d+)/.exec(x) : null; return !!m && /[1-9]/.test(m[1].slice(3)); };
/** M10 (04.12) lot S-2 : la porte du moteur (20261204100000 ⑥, netz_motor_aktion_anlegen) — le départ automatique (niveau ≥ 2)
 *  depuis la proposition p est RETENU au passage T si la Schwelle N de son signal (p.quelle, le p_signal du moteur) est > 0 et
 *  p.erstellt_am > T − N h (strict, à la microseconde : `x.erstellt_am > netz_perf_jetzt() - make_interval(hours => v_sw)`) ;
 *  le moteur réessaie au passage suivant. Sans Schwellen (null) : jamais. */
export function schwelleHaelt(schwellen, p, T) {
  if (!schwellen || !p || p.quelle == null) return false;
  const n = schwellen.get(String(p.quelle));
  if (!n) return false;
  const t = ms(p.erstellt_am);
  if (t === null) return false;
  const grenze = T - n * H;
  return t > grenze || (t === grenze && unterMs(p.erstellt_am));
}
/** M10 (04.12) lot G3 : la marque posée sur le verlauf par le client sous la clé zwilling:gleichlauf_signal_weg_1204 AN
 *  (src/modules/tagesbericht/zwillingGleichlaufSignalWeg.js) — VRAIE seulement pour `true`. Alors une proposition démarrée par
 *  le rejeu reste ouverte, comme au moteur (netz_motor_ausfuehren 20261202000400 : « starten » ouvre l'étape 1, le stand de
 *  la proposition ne change pas) : ⓓ de netz_motor_ticken la revoit à chaque passage et, son signal parti, propose de la fermer
 *  (« schliessen:vorschlag:<id> », grund signal_weg), au même passage que le moteur. Marque absente : false — le jumeau d'hier. */
export const signalWegNachStart = (verlauf) => !!verlauf && verlauf.gleichlauf_signal_weg === true;
/** M10 (04.12) lot T1 : les conditions de fin EFFECTIVES par étape (netz_schritt_ende_lesen, 20261204200400 ⑥), que l'écran pose
 *  sous la clé zwilling:schritt_ende_1204 dans verlauf.schritt_ende_1204 ({ schritt_ende: { "ablauf#nr": { quelle, wenn, herkunft,
 *  gilt_fuer, lesbar } } }). ABSENT : null — le jumeau d'hier, à l'octet. Présent : le geste « Erledigt » (erledigt:vorgang:…) est
 *  rejoué comme un geste humain ; les fermetures sur la condition de fin sont celles de l'historique (fin()), comme toute fermeture. */
export const schrittEndeVon = (verlauf) => (verlauf && istObj(verlauf.schritt_ende_1204) ? verlauf.schritt_ende_1204 : null);

/** La catégorie de garde-fou d'un geste (ablauf, nr, signal) : celle du serveur (verlauf.schutz) + schutz_extra. */
export function schutzVon(verlauf, werte, ablauf, nr, signal) {
  const extra = Array.isArray(werte && werte.schutz_extra) ? werte.schutz_extra : [];
  const s = (verlauf && istObj(verlauf.schutz)) ? verlauf.schutz : {};
  const teile = [nr != null ? s[`schritt:${ablauf}#${nr}`] ?? s[`ablauf:${ablauf}`] : s[`ablauf:${ablauf}`], signal ? s[`signal:${signal}`] : null];
  // M9 (02.12) netz-echt-alles (relecture M3 F1) : sous la décision (schalter.alles), la paie GAGNE TOUJOURS — jugée avant « extra »,
  // comme netz_motor_schutz de 20261202000520 ; la catégorie vient du serveur (verlauf.schutz : table, classe paie gardée malgré
  // l'empreinte — F2 —, mots de paie de la décision) (hier : « extra » rendu avant la paie)
  // M9 (02.12) relecture M3 n° 7 (D1) : sous la décision, chaque sujet lu pour LUI-MÊME — une étape présente dans verlauf.schutz garde sa
  // valeur, même nulle (hier : `??` retombait sur la catégorie de l'Ablauf, « neu » d'un Ablauf dont UNE étape a changé passait aux autres)
  if (allesFrei(verlauf)) {
    const sk = `schritt:${ablauf}#${nr}`; const ak = `ablauf:${ablauf}`; const gk = `signal:${signal}`;
    const eigen = ablauf == null ? null : (nr != null ? (sk in s ? s[sk] : s[ak]) : s[ak]);
    if ([eigen, signal ? s[gk] : null].includes("paie")) return "paie";
    // relecture M3 n° 6 (A) / n° 7 (D1) : le drapeau « non classé » SUJET PAR SUJET — un sujet absent de verlauf.schutz, ou marqué « neu »
    // par le serveur (Ablauf renommé : chacune de ses étapes ; Ablauf : dès qu'une de ses étapes l'est) ⇒ « neu », avant « extra »
    const unklassiert = (k) => !(k in s) || s[k] === "neu";
    if ((ablauf != null && unklassiert(nr != null ? sk : ak)) || (signal && unklassiert(gk)) || (ablauf == null && !signal)) return "neu";
    teile[0] = eigen;   // la valeur PROPRE de l'étape, pas la catégorie de l'Ablauf
  }
  if (extra.some((x) => x != null && (x === ablauf || (nr != null && x === `${ablauf}#${nr}`) || x === signal))) return "extra";
  // M9 (02.12) netz-echt-anwenden F2 : sous la décision (standard_frei, qui exige netz:schutz_erweitert_1202 AN), un sujet ABSENT
  // de verlauf.schutz n'est pas classé : « neu » (≤ 1), comme netz_schutz_klasse_von — jamais le défaut 3 (hier : absent = aucun garde-fou)
  if (verlauf && istObj(verlauf.schalter) && verlauf.schalter.standard_frei === true) {
    if (ablauf != null && !((nr != null && `schritt:${ablauf}#${nr}` in s) || (nr == null && `ablauf:${ablauf}` in s))) teile.push("neu");
    if (signal && !(`signal:${signal}` in s)) teile.push("neu");
    if (ablauf == null && !signal) teile.push("neu");
  }
  let best = null;
  for (const k of teile) if (k && (best === null || SCHUTZ_FOLGE.indexOf(k) < SCHUTZ_FOLGE.indexOf(best))) best = k;
  return best;
}

/** Le garde-fou d'une LIGNE de niveau (netz_motor_schutz_element). */
export function elementSchutz(verlauf, werte, art, element) {
  if (art === "ablauf") return schutzVon(verlauf, werte, element, null, null);
  if (art === "schritt") { const [a, n] = String(element).split("#"); return schutzVon(verlauf, werte, a, /^[1-8]$/.test(n || "") ? Number(n) : null, null); }
  if (art === "signal") return schutzVon(verlauf, werte, null, null, element);
  return null;
}

/** netz_motor_stufe(aktion, ablauf, nr, signal) pour un réglage { werte, stufen }. → { stufe, gewollt, schutz } */
export function stufeVon(verlauf, einstellung, { aktion, ablauf, nr = null, signal = null }, { stufenSchalter = true } = {}) {
  const w = einstellung.werte;
  const passt = (z) => (z.aktion === aktion || z.aktion === "alle")
    && ((z.art === "ablauf" && z.element === ablauf) || (z.art === "schritt" && nr != null && z.element === `${ablauf}#${nr}`)
      || (z.art === "signal" && signal != null && z.element === signal));
  const zeilen = einstellung.stufen.filter(passt);
  let st;
  if (zeilen.some((z) => z.stufe === 0)) st = 0;
  else if (zeilen.length) {
    const rang = { signal: 0, schritt: 1, ablauf: 2 };
    st = [...zeilen].sort((a, b) => rang[a.art] - rang[b.art] || (a.aktion === "alle") - (b.aktion === "alle"))[0].stufe;
  } else {
    const d = zahl(w.stufen_standard && w.stufen_standard[aktion]);
    const deckel = d !== null && Math.round(d) > 1 && !!(verlauf && istObj(verlauf.schalter) && verlauf.schalter.standard_frei === true) ? 3 : 1;   // M9 (02.12) netz-echt-anwenden : le défaut global monte à 3 seulement sous la décision écrite appliquée (schalter.standard_frei, comme netz_echt_standard_frei) (hier : 1 toujours)
    st = d === null ? 1 : Math.max(0, Math.min(deckel, Math.round(d)));   // R5 : le défaut global ne dépasse jamais 1 — sauf la décision du 02.12 (deckel)
  }
  const gewollt = st;
  const max = zahl(w.stufe_max);
  st = Math.min(st, max === null ? 1 : Math.max(0, Math.min(3, Math.round(max))));
  if (!stufenSchalter) st = Math.min(st, 1);
  const schutz = schutzVon(verlauf, w, ablauf, nr, signal);
  if (schutz) st = Math.min(st, schutz === "paie" ? (allesFrei(verlauf) ? 1 : 0) : (allesFrei(verlauf) && schutz !== "neu" ? 3 : 1));   // relecture M3 n° 6 (A) : « neu » ≤ 1 aussi sous la décision   // paie : niveau 0, ni proposé ; les autres garde-fous ≤ 1 — M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe » (schalter.alles), la paie ≤ 1, les autres sans plafond (hier : 0 / 1 toujours)
  if (geldGeste(geldStufe1Von(verlauf), schutz, ablauf, nr, signal, !!(verlauf && istObj(verlauf.geld_stufe1) && verlauf.geld_stufe1.kunde_frei === true), kundeGeldVon(verlauf))) st = Math.min(st, 1);   // M10 (04.12) lot T0 : l'argent ≤ 1 sous netz:geld_stufe1_1204 (verlauf.geld_stufe1), echt_alles ou non (hier : —)
  return { stufe: st, gewollt, schutz };
}

/** Un réglage { werte, stufen } propre : werte fusionnés au défaut ; lignes de niveau valides, plafonnées à 1 si garde-fou. */
export function einstellungVon(verlauf, roh) {
  const r = istObj(roh) ? roh : {};
  const werte = werteVon(r.werte);
  const stufen = (Array.isArray(r.stufen) ? r.stufen : [])
    .filter((z) => istObj(z) && ["ablauf", "schritt", "signal"].includes(z.art) && typeof z.element === "string"
      && Number.isInteger(z.stufe) && z.stufe >= 0 && z.stufe <= 3)
    .map((z) => {
      const aktion = AKTIONEN.includes(z.aktion) ? z.aktion : "alle";
      const schutz = elementSchutz(verlauf, werte, z.art, z.element);
      const max = schutz === "paie" ? (allesFrei(verlauf) ? 1 : 0) : schutz && (!allesFrei(verlauf) || schutz === "neu") ? 1 : 3;   // relecture M3 n° 6 (A) : « neu » ≤ 1   // M9 (02.12) netz-echt-alles : le déclencheur du serveur sous la décision (hier : paie 0, garde-fou 1)
      return { art: z.art, element: z.element, aktion, stufe: Math.min(z.stufe, max), gewollt: z.stufe > max ? z.stufe : null, schutz };
    });
  return { werte, stufen };
}

// ------------------------------------------------------------ les jours de Berlin, ouvrés RP
let fmt = null;
const stundeTag = new Map();
function berlinTeile(t) {
  fmt = fmt || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  const p = {}; for (const x of fmt.formatToParts(new Date(t))) p[x.type] = x.value;
  return { tag: `${p.year}-${p.month}-${p.day}`, stunde: Number(p.hour) % 24 };
}
/** Le jour de Berlin d'un instant (ms). */
export function berlinTag(t) {
  const h = Math.floor(t / H);
  let d = stundeTag.get(h);
  if (d === undefined) { d = berlinTeile(h * H).tag; if (stundeTag.size > 100_000) stundeTag.clear(); stundeTag.set(h, d); }
  return d;
}
const utc = (tag) => { const [y, m, d] = tag.split("-").map(Number); return Date.UTC(y, m - 1, d); };
export const tagPlus = (tag, n) => new Date(utc(tag) + n * 86_400_000).toISOString().slice(0, 10);
/**
 * Z1 V394 (13.12.2026, ligne 394 du concept ; lue par l'écran sous la clé zwilling:verlauf_ehrlich_1213 seulement) — CE QUE LE
 * VERLAUF COUVRE VRAIMENT de la fenêtre « 4 dernières semaines ». Le rejeu ne sait rien d'avant la première trace : l'horloge du
 * moteur (uhr.an_seit), la première étape ouverte, la première proposition, le premier geste. Couverture = de max(von, première
 * trace) au jour du rejeu, en semaines PLEINES (une semaine entamée ne compte pas). Aucune trace : kein. Fonction PURE et NEUVE :
 * aucun calcul existant ne la lit, rejoue() et les simulations rendent ce qu'elles rendaient.
 * → { fenster, wochen, tage, beginn (jour, seulement si après `von`), kein } | null (verlauf illisible)
 */
export function verlaufAbdeckung(verlauf) {
  if (!istObj(verlauf) || !/^\d{4}-\d{2}-\d{2}$/.test(String(verlauf.stichtag || ""))) return null;
  const stichtag = verlauf.stichtag;
  const von = /^\d{4}-\d{2}-\d{2}$/.test(String(verlauf.von || "")) ? verlauf.von : tagPlus(stichtag, -28);
  const tageFenster = Math.max(0, Math.round((utc(stichtag) - utc(von)) / 86_400_000));
  const fenster = Math.max(1, Math.round(tageFenster / 7));
  let erst = null;
  const nimm = (x) => { const t = ms(x); if (t !== null && (erst === null || t < erst)) erst = t; };
  nimm(istObj(verlauf.uhr) ? verlauf.uhr.an_seit : null);
  for (const v of Array.isArray(verlauf.vorgaenge) ? verlauf.vorgaenge : []) if (istObj(v)) nimm(v.eroeffnet_am);
  for (const p of Array.isArray(verlauf.vorschlaege) ? verlauf.vorschlaege : []) if (istObj(p)) nimm(p.erstellt_am);
  for (const a of Array.isArray(verlauf.aktionen) ? verlauf.aktionen : []) if (istObj(a)) nimm(a.erstellt_am);
  if (erst === null) return { fenster, wochen: 0, tage: 0, beginn: null, kein: true };
  const ersterTag = berlinTag(erst);
  const beginn = ersterTag > von ? ersterTag : von;
  const tage = beginn >= stichtag ? 0 : Math.round((utc(stichtag) - utc(beginn)) / 86_400_000);
  return { fenster, wochen: Math.min(fenster, Math.floor(tage / 7)), tage: Math.min(tage, tageFenster), beginn: beginn > von ? beginn : null, kein: false };
}
/** Minuit de Berlin du jour `tag` (ms). */
export function berlinMitternacht(tag) {
  for (const off of [1, 2, 0]) { const t = utc(tag) - off * H; const p = berlinTeile(t); if (p.tag === tag && p.stunde === 0) return t; }
  return utc(tag) - H;
}
function kalender(feiertage) {
  const frei = new Set(Array.isArray(feiertage) ? feiertage : []);
  const werktag = (tag) => { const d = new Date(utc(tag)).getUTCDay(); return d >= 1 && d <= 5 && !frei.has(tag); };
  const plus = (tag, n) => {   // netz_motor_werktage_plus
    let d = tag; let i = 0; let k = Math.max(0, n || 0);
    while (!werktag(d) && i < 30) { d = tagPlus(d, 1); i += 1; }
    while (k > 0 && i < 400) { d = tagPlus(d, 1); i += 1; if (werktag(d)) k -= 1; }
    return d;
  };
  const cache = new Map();
  const seit = (von, bis) => {   // netz_motor_werktage_seit : ]von ; bis]
    if (!von || !bis || bis <= von) return 0;
    const k = `${von}|${bis}`; if (cache.has(k)) return cache.get(k);
    let n = 0; let d = von;
    for (let i = 0; i < 400; i += 1) { d = tagPlus(d, 1); if (d > bis) break; if (werktag(d)) n += 1; }
    cache.set(k, n); return n;
  };
  return { werktag, plus, seit };
}

// ------------------------------------------------------------ l'historique, mis à plat
// M10 (04.12) lot G1-bis (clé zwilling:rejeu_global_1204) : l'historique en générateur, « yield 0 » toutes les HIST_TRANCHE lignes
// (le jumeau rapide le découpe sous la clé, rejoueZerlegt) ; historie() le déroule d'un tenant — MÊME CODE, MÊME RÉSULTAT (hier : une
// fonction d'un bloc).
const HIST_TRANCHE = 250;
/** Un générateur jusqu'au bout. */
const bisZumEnde = (gen) => { for (;;) { const r = gen.next(); if (r.done) return r.value; } };
function historie(verlauf) { return bisZumEnde(historieSchritte(verlauf)); }
function* historieSchritte(verlauf) {
  const v = istObj(verlauf) ? verlauf : {};
  const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
  const vorgaenge = liste(v.vorgaenge); const aktionen = liste(v.aktionen); const vorschlaege = liste(v.vorschlaege);
  yield 0;
  const fruehste = function* (arr, key, pred) {
    const m = new Map();
    let i = 0;
    for (const a of arr) {
      if (++i % HIST_TRANCHE === 0) yield 0;
      if (!pred(a) || a[key] == null) continue;
      const t = ms(a.erstellt_am); if (t === null) continue;
      const alt = m.get(a[key]); if (!alt || t < alt.t) m.set(a[key], { t, grund: a.grund || null });
    }
    return m;
  };
  const halt = (a) => String(a.schluessel || "").startsWith("halt:");   // M9 (01.12) gleichlauf motor-3 A : la ligne de journal de nicht_mehr_verfolgen n'est pas une fermeture observée (hier : comptée comme la première fermeture)
  const vorschlagWeg = yield* fruehste(aktionen, "vorschlag_id", (a) => a.aktion === "schliessen");
  const erledigtZeile = schrittEndeVon(v) ? (a) => String(a.schluessel || "").startsWith("erledigt:") : () => false;   // M10 (04.12) lot T1 : le geste « Erledigt » (netz_schritt_erledigt) n'est pas une fermeture observée — rejoué à part (erledigte) (hier : —)
  const schliessenListe = yield* beobachtungen(aktionen, (a) => a.aktion === "schliessen" && !halt(a) && !erledigtZeile(a));   // M9 (01.12) gleichlauf motor-3 A : chaque fermeture calculée = une observation du fait (la reproposition sur fait nouveau), sans la ligne d'arrêt (hier : schliessenVorgang = fruehste(…), la première fermeture, arrêt compris)
  const halts = aktionen.filter((a) => halt(a) && a.vorgang_id && ms(a.erledigt_am) !== null).map((a) => ({ vorgang: a.vorgang_id, t: ms(a.erledigt_am) }));   // M9 (01.12) gleichlauf motor-3 A (hier : sans)
  const erledigte = aktionen.filter((a) => erledigtZeile(a) && a.vorgang_id && ms(a.erledigt_am) !== null).map((a) => ({ vorgang: a.vorgang_id, t: ms(a.erledigt_am), schluessel: String(a.schluessel) }));   // M10 (04.12) lot T1 (hier : —)
  yield 0;
  const entscheid = new Map();   // clé logique → { t, ja }
  let i = 0;
  for (const a of aktionen) {
    if (++i % HIST_TRANCHE === 0) yield 0;
    if (!a.durch_mensch || !a.schluessel || halt(a) || erledigtZeile(a)) continue;   // M9 (01.12) gleichlauf motor-3 A : l'arrêt est rejoué à part (halts) (hier : « ja » sur une clé inconnue)
    const t = ms(a.erledigt_am); if (t === null) continue;
    const k = String(a.schluessel).replace(/^sim:/, "").replace(/^(erinnern:[^:]+:\d)(:\d+)$/, "$1");   // R3a : la clé du rappel porte l'échelle ; le rejeu n'en a qu'une
    const ja = a.zustand === "ausgefuehrt" || a.zustand === "kein_empfaenger" || a.zustand === "hinfaellig";
    if (["eingespruch", "abgelehnt"].includes(a.zustand) || ja) entscheid.set(k, { t, ja });
  }
  const schritte = new Map();
  for (const a of liste(v.ablaeufe)) {
    for (const s of Array.isArray(a.schritte) ? a.schritte : []) {
      if (istObj(s) && Number.isInteger(s.nr)) schritte.set(`${a.id}#${s.nr}`, { funktion: s.funktion_id || null, frist: zahl(s.frist_werktage) ?? 0 });
    }
  }
  yield 0;
  const dossier = new Map();
  for (const d of liste(v.dossiers)) { dossier.set(`${d.modell}|${d.anlass}`, d); if (++i % HIST_TRANCHE === 0) yield 0; }
  const funktionen = new Map();
  for (const f of liste(v.funktionen)) {
    funktionen.set(f.id, { ohneTraeger: new Set(f.ohne_traeger || []), ohneVertretung: new Set(f.ohne_vertretung || []) });
  }
  const gfAnzahl = Number.isInteger(v.gf_anzahl) ? Math.max(0, v.gf_anzahl) : (v.gf_da === false ? 0 : 1);
  return { vorgaenge, aktionen, vorschlaege, schliessenListe, halts, erledigte, vorschlagWeg, entscheid, schritte, dossier, funktionen, gfAnzahl };   // M10 (04.12) lot T1 : + erledigte   // M9 (01.12) gleichlauf motor-3 A (hier : schliessenVorgang, sans halts)
}

const leer = () => ({ starten: 0, schliessen: 0, weitergeben: 0, erinnern: 0 });

/** Rejoue la fenêtre avec UN réglage. → { summe, aktionen } */
export function rejoue(verlauf, einstellungRoh, { stichtag, stufenSchalter = true, testmodus = "einstellung", takt = 15, vorschlaege: jaAnnahme } = {}) {   // M9 (01.12) netz-simulationsbericht (echt) : + vorschlaege ("keine" | "alle" ; absent = les décisions de l'historique, comme avant) (hier : sans)
  const ein = einstellungVon(verlauf, einstellungRoh);
  const w = ein.werte;
  const hist = historie(verlauf);
  const nrGrenze = (ab) => { const m = verlauf && verlauf.nr_max; const n = m && typeof m === "object" ? Number(m[ab]) : NaN; return Number.isInteger(n) && n > 8 ? n : 8; };   // ADAPT-JUMEAU-2 lot 5 : la borne du relais — verlauf.nr_max (katalogTor.jumeauVerlauf, clé concept:jumeau_ablaeufe_1216 AN) ; absent : 8, comme hier
  const kal = kalender(verlauf && verlauf.feiertage);
  const von = String((verlauf && verlauf.von) || tagPlus(stichtag, -28));
  const startMs = berlinMitternacht(von);
  const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  const test = testmodus === "aus" ? false : (w.testmodus !== false || echtbetriebVerweigert(verlauf));   // M9 (01.12) netz-steuerung-6 (1') : sans la décision écrite (schalter.echtbetrieb_freigabe), test comme netz_motor_testmodus() de 004100 (hier : le réglage seul)
  const maxA = zahl(w.max_aktionen_pro_lauf) === null ? 25 : Math.max(0, Math.min(500, Math.round(w.max_aktionen_pro_lauf)));
  const maxG = zahl(w.max_glocken_pro_lauf) === null ? 10 : Math.max(0, Math.min(200, Math.round(w.max_glocken_pro_lauf)));
  const maxE = zahl(w.max_glocken_pro_empfaenger_tag) === null ? 3 : Math.max(1, Math.min(50, Math.round(w.max_glocken_pro_empfaenger_tag)));   // M9 (01.12) gleichlauf motor-3 C : greatest(1, least(50, …)) comme netz_motor_ticken (hier : Math.max(0, …))
  const proEmpfaengerTag = new Map();   // « tag|destinataire » → cloches sonnées ce jour
  const proEmpfaengerTagSim = new Map();   // M9 (01.12) gleichlauf motor-3 C/H : « tag|destinataire » → cloches qui SONNERAIENT (mode test, niveau ≥ 2) (hier : sans)
  const einspruchH = zahl(w.einspruch_stunden) === null ? 24 : Math.max(1, Math.min(168, Math.round(w.einspruch_stunden)));
  const schritt = (a, n) => hist.schritte.get(`${a}#${n}`) || null;
  const stufe = (aktion, ablauf, nr, signal) => stufeVon(verlauf, ein, { aktion, ablauf, nr, signal }, { stufenSchalter: stufenSchalter || test });   // M9 (01.12) gleichlauf motor-3 H : en mode test le niveau ne lit pas la clé stufen (netz_motor_stufe p_simulation) (hier : { stufenSchalter })
  const schw = schwellenVon(verlauf);   // M10 (04.12) lot S-2 : null sans verlauf.schwellen (clé AUS) — hier
  const ket = kettenVon(verlauf);   // M10 (04.12) lot G2 : null sans verlauf.eskalation (clé AUS) — hier
  const vt = verantwortungVon(verlauf);   // M10 (04.12) lot T17 : null sans la marque (clé AUS, ou rien de réglé) — hier
  const swg = signalWegNachStart(verlauf);   // M10 (04.12) lot G3 : false sans la marque (clé AUS) — hier

  // ---- l'état du rejeu
  const steps = new Map();      // clé (ablauf|anlass|nr) → étape
  const aktionen = [];          // les gestes du rejeu
  const proKey = new Map();     // clé logique → geste
  const vorschlagZu = new Set();
  const nullStufe = new Set();
  const z = { gekappt: 0, mensch_geschlossen: 0, pro_empfaenger: 0 };
  const skey = (a, an, n) => `${a}|${an}|${n}`;

  // les étapes de l'historique : observables (dossier) ; l'arriéré (ouvert avant le départ) est suivi dès le départ
  const histStep = new Map();
  for (const v of hist.vorgaenge) histStep.set(skey(v.ablauf_id, v.anlass, v.nr), v);
  const fin = (key, sig, vorschlagId) => {   // l'observation de fin d'une étape : { t, grund } | { unbekannt } | null
    const h = histStep.get(key);
    if (h) {
      const s = hist.schliessenListe.has(h.id) ? { ...hist.schliessenListe.get(h.id)[0], weitere: hist.schliessenListe.get(h.id).slice(1) } : null;   // M9 (01.12) gleichlauf motor-3 A : la première observation, et les suivantes (hier : hist.schliessenVorgang.get(h.id))
      if (s) return { t: s.t, grund: s.grund || "erledigt", weitere: s.weitere };   // M9 (01.12) gleichlauf motor-3 A (hier : sans weitere)
      if (h.stand === "geschlossen" && ms(h.geschlossen_am) !== null) return { t: ms(h.geschlossen_am), grund: h.durch_motor ? (h.grund || "erledigt") : "mensch" };
    }
    if (sig && vorschlagId && hist.vorschlagWeg.has(vorschlagId)) return { t: hist.vorschlagWeg.get(vorschlagId).t, grund: "signal_weg" };
    const [a, an, n] = key.split("|");
    const d = hist.dossier.get(`${a}|${an}`);
    if (d && (d.abgebrochen || (Array.isArray(d.schritte) && d.schritte.some((x) => String(x.nr) === n && x.stand === "erledigt")))) return { unbekannt: true };
    return null;
  };
  const oeffnen = (o) => {
    const key = skey(o.ablauf, o.anlass, o.nr);
    if (steps.has(key)) return null;
    if (schutzVon(verlauf, w, o.ablauf, o.nr, o.signal) === "paie" && !allesFrei(verlauf)) return null;   // R4 : une étape de paie n'est pas même suivie — M9 (02.12) netz-echt-alles : sauf sous la décision (suivie, proposée au niveau 1) (hier : jamais)
    const h = histStep.get(key);
    const st = { id: (h && h.id) || `rejeu:${key}`, key, ...o, offen: true, geschlossenAm: null };
    st.ende = fin(key, o.signal, o.vorschlagId);
    steps.set(key, st);
    return st;
  };
  for (const v of hist.vorgaenge) {
    const auf = ms(v.eroeffnet_am); if (auf === null || auf >= startMs) continue;
    const zu = v.stand === "geschlossen" ? ms(v.geschlossen_am) : null;
    if (zu !== null && zu < startMs) continue;
    oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: v.signal || null, funktion: v.funktion_id || null,
      frist: v.frist || null, eroeffnet: startMs, herkunft: v.herkunft, vorschlagId: v.vorschlag_id || null, vorStart: true });
  }
  const beobachtbar = hist.vorgaenge.filter((v) => v.herkunft === "dossier" && ms(v.eroeffnet_am) !== null && ms(v.eroeffnet_am) >= startMs)
    .sort((a, b) => ms(a.eroeffnet_am) - ms(b.eroeffnet_am) || String(a.id).localeCompare(String(b.id)));
  const vorschlaege = hist.vorschlaege.filter((p) => ms(p.erstellt_am) !== null && ms(p.erstellt_am) >= startMs)
    .sort((a, b) => ms(a.erstellt_am) - ms(b.erstellt_am) || ohneUuid(a, b, "ablauf_id", "nr", "anlass", "quelle") || String(a.id).localeCompare(String(b.id)));   // M9 (01.12) netz-steuerung-6 (3) : comme ⓓ de netz_motor_ticken 004000 (hier : l'id seul à égalité)

  const empfaengerDa = (palier, funktion, tag, ablauf) => {   // M10 (04.12) lot T17 : + ablauf (hier : sans)
    const f = hist.funktionen.get(funktion);
    if (palier === 1) return !!f && !f.ohneTraeger.has(tag);
    if (palier === 2) return !!f && !f.ohneVertretung.has(tag);
    if (palier === 3 && vt) { const zl = leitungZiel(vt, ablauf, funktion); if (zl === "gf") return hist.gfAnzahl > 0; if (zl) { const l = hist.funktionen.get(zl); return !!l && !l.ohneTraeger.has(tag); } }   // M10 (04.12) lot T17 : la fonction responsable de l'Ablauf, ou la GF (hier : —)
    if (palier === 3) { const l = hist.funktionen.get(w.leitung_funktion); return !!l && !l.ohneTraeger.has(tag); }
    return hist.gfAnzahl > 0;
  };
  /** QUI sonne (sans identité de personne : le rôle du jour) — pour le plafond par destinataire et par jour (C) */
  const empfaengerKey = (a) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    return rolleVon(p, f, a.ablauf);   // M9 (01.12) gleichlauf motor-3 C : la même clé que le plafond simulé (hier : la règle écrite ici)   // M10 (04.12) lot T17 : + a.ablauf
  };
  /** le nombre de destinataires d'un geste qui sonne (netz_motor_empfaenger, compté AVANT de sonner : R3e) */
  const empfaengerZahl = (a, tag) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    if (p === 4) return hist.gfAnzahl;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    if (p === 3 && vt && leitungZiel(vt, a.ablauf, f) === "gf") return hist.gfAnzahl;   // M10 (04.12) lot T17 : le palier 3 rendu à la GF compte ses destinataires (cardinality, comme le moteur) (hier : —)
    return empfaengerDa(p, f, tag, a.ablauf) ? 1 : 0;   // M10 (04.12) lot T17 : + a.ablauf
  };
  /** le rôle qui sonne pour un palier (sans identité de personne) — la clé du plafond par destinataire et par jour */
  const rolleVon = (p, f, ablauf) => { const zl = p === 3 && vt ? leitungZiel(vt, ablauf, f) : null; if (zl) return zl === "gf" ? "gf" : `traeger:${zl}`;   // M10 (04.12) lot T17 : le rôle de la fonction responsable de l'Ablauf, ou la GF (hier : —)
    return p === 4 ? "gf" : p === 3 ? `traeger:${w.leitung_funktion}` : `${p === 2 ? "vertretung" : "traeger"}:${f}`; };   // M9 (01.12) gleichlauf motor-3 C (hier : dans empfaengerKey)
  const anlegen = (schluessel, aktion, o, T) => {
    if (proKey.has(schluessel)) return null;
    if (aktion === "weitergeben" && schrittEndeVon(verlauf) && !hist.schritte.has(`${o.ablauf}#${o.nr}`)) return null;   // M40-T1G (04.12) lot T1-greffe, décision M10 n° 2 : sous la marque schritt_ende_1204 (le serveur sous netz:schritt_ende_1204), comme netz_motor_aktion_anlegen (201990) : aucun relais vers une étape absente du modèle ; sans la marque : le relais d'hier
    const st = stufe(aktion, o.ablauf, o.nr, o.signal);
    if (st.stufe === 0) { nullStufe.add(`${aktion}:${schluessel}`); return null; }
    const a = { schluessel, aktion, ...o, stufe: st.stufe, gewollt: st.gewollt !== st.stufe ? st.gewollt : null, schutz: st.schutz,
      angelegtStufe: st.stufe, erstellt: T, erledigt: null,
      zustand: test ? "simuliert" : st.stufe === 1 ? "vorgeschlagen" : "wartet",
      faellig: test || st.stufe === 1 ? null : st.stufe === 2 ? T + einspruchH * H : T, empfaenger: false, gekappt: 0 };
    aktionen.push(a); proKey.set(schluessel, a);
    if (test) aBlanc(a, T);
    return a;
  };
  // R2 : en mode test, le geste simulé EST l'état simulé — fermeture à blanc, relais et rappels simulés (destinataires
  // calculés, aucune cloche) ; un départ ou une proposition fermée restent sans effet (rien n'est exécuté)
  const aBlanc = (a, T) => {
    const tag = berlinTag(T);
    a.erledigt = T;
    if (a.aktion === "schliessen" && a.vorgangKey) {
      const st = steps.get(a.vorgangKey);
      if (!st || !st.offen) return;
      st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor";
      const folge = schritt(st.ablauf, st.nr + 1);
      if (["erledigt", "fakt_da"].includes(a.grund) && ((!st.vorStart && st.eroeffnet >= startMs) || st.herkunft === "motor") && st.nr < nrGrenze(st.ablauf) && folge) {   // M9 (01.12) gleichlauf motor-3 B : « or r.herkunft = 'motor' » comme 001600 ⓒ (hier : née après le départ seulement)
        const r = anlegen(`weitergeben:${st.id}`, "weitergeben", { ablauf: st.ablauf, nr: st.nr + 1, anlass: st.anlass, signal: st.signal,
          vorgangKey: null, vorschlagId: st.vorschlagId, von: st.key }, T);
        if (r) a.relais = true;
      }
    } else if (a.aktion === "weitergeben" || a.aktion === "erinnern") {
      const n = empfaengerZahl(a, tag);
      if (n > 0) { a.empfaenger = true; a.empfaengerZahl = n; const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
        a.glockeFunktion = (st && st.funktion) || (schritt(a.ablauf, a.nr ?? 1) || {}).funktion || "?"; a.rolle = empfaengerKey(a); }
      if (a.stufe >= 2) {   // M9 (01.12) gleichlauf motor-3 C/H : « würde läuten » (n_wuerde += cardinality(v_vorab)) ; glocken_tag simulé posé si niveau ≥ 2 et destinataires (hier : sans)
        a.wuerde = n;
        if (n > 0) { const k = `${tag}|${empfaengerKey(a)}`; proEmpfaengerTagSim.set(k, (proEmpfaengerTagSim.get(k) || 0) + 1); }
      }
    }
  };
  const vorschlagOffen = (p, T) => {
    if (vorschlagZu.has(p.id)) return false;
    const e = ms(p.entschieden_am);
    return !(p.stand !== "offen" && e !== null && e <= T);
  };
  const faktWeg = (p, T) => { const x = hist.vorschlagWeg.get(p.id); return !!x && x.t <= T; };

  const ausfuehren = (a, T, wer) => {
    const tag = berlinTag(T);
    let erg = "ausgefuehrt"; let funktion = null; let palier = 1;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    if (a.aktion === "schliessen" && a.vorgangKey) {
      if (!st || !st.offen) erg = "hinfaellig";
      else {
        st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor";
        if (["erledigt", "fakt_da"].includes(a.grund) && ((!st.vorStart && st.eroeffnet >= startMs) || st.herkunft === "motor") && st.nr < nrGrenze(st.ablauf)) {   // M9 (01.12) gleichlauf motor-3 B : « or v.herkunft = 'motor' » comme 001600 ausfuehren (hier : née après le départ seulement)
          const r = anlegen(`weitergeben:${st.id}`, "weitergeben", { ablauf: st.ablauf, nr: st.nr + 1, anlass: st.anlass, signal: st.signal,
            vorgangKey: null, vorschlagId: st.vorschlagId, von: st.key }, T);
          if (r && wer !== "motor") r.vonMensch = true;   // M9 (01.12) netz-steuerung-4 (8a) : né d'un « ja » humain, hors passage — aucun passage du moteur ne le compte dans vorgeschlagen (hier : compté)
        }
      }
    } else if (a.aktion === "schliessen") {
      const p = vorschlaege.find((x) => x.id === a.vorschlagId);
      if (!p || !vorschlagOffen(p, T)) erg = "hinfaellig"; else vorschlagZu.add(p.id);
    } else if (a.aktion === "starten") {
      const p = vorschlaege.find((x) => x.id === a.vorschlagId);
      const s1 = schritt(a.ablauf, 1);
      if (!p || !vorschlagOffen(p, T) || faktWeg(p, T) || !s1 || steps.has(skey(a.ablauf, a.anlass, 1))) erg = "hinfaellig";
      else {
        const neu = oeffnen({ ablauf: a.ablauf, anlass: a.anlass, nr: 1, signal: a.signal, funktion: s1.funktion,
          frist: kal.plus(tag, s1.frist), eroeffnet: T, herkunft: "motor", vorschlagId: p.id, vorStart: false });
        if (!neu) erg = "hinfaellig"; else { if (!swg) vorschlagZu.add(p.id); funktion = neu.funktion; }   // M10 (04.12) lot G3 : sous la marque, la proposition démarrée reste ouverte (stand inchangé au moteur) — ⓓ la ferme si son signal part (hier : vorschlagZu.add toujours)
      }
    } else if (a.aktion === "weitergeben") {
      const s = schritt(a.ablauf, a.nr);
      const vorher = a.von ? steps.get(a.von) : null;
      if (!s || steps.has(skey(a.ablauf, a.anlass, a.nr))) erg = "hinfaellig";
      else {
        const neu = oeffnen({ ablauf: a.ablauf, anlass: a.anlass, nr: a.nr, signal: a.signal, funktion: s.funktion,
          frist: kal.plus(tag, s.frist), eroeffnet: T, herkunft: (vorher && vorher.herkunft) || "motor", vorschlagId: a.vorschlagId, vorStart: false });
        if (!neu) erg = "hinfaellig"; else funktion = neu.funktion;
      }
    } else if (a.aktion === "erinnern") {
      if (!st || !st.offen) erg = "hinfaellig"; else { funktion = st.funktion; palier = a.palier; }
    }
    if (erg === "ausgefuehrt" && GLOCKE.has(a.aktion)) {
      const n = palier === 4 || (palier === 3 && vt && leitungZiel(vt, a.ablauf, funktion) === "gf") ? hist.gfAnzahl : empfaengerDa(palier, funktion, tag, a.ablauf) ? 1 : 0;   // M10 (04.12) lot T17 : le palier 3 rendu à la GF, + a.ablauf (hier : palier === 4 seul)
      if (n === 0) erg = "kein_empfaenger";
      else {
        a.empfaenger = true; a.empfaengerZahl = n; a.glockeFunktion = (st && st.funktion) || funktion || "?"; a.rolle = empfaengerKey(a);
        const k = `${tag}|${a.rolle}`; proEmpfaengerTag.set(k, (proEmpfaengerTag.get(k) || 0) + 1);   // M9 (01.12) gleichlauf motor-3 C : glocken_tag est posé par ausfuehren, pour le moteur COMME pour un « ja » humain (hier : compté dans ⓖ seulement)
      }
    }
    a.zustand = erg; a.erledigt = T; a.durch = wer;
    return erg;
  };

  const entscheidungen = [...hist.halts.map((h) => ({ halt: h.vorgang, t: h.t, vor: 0 })), ...hist.erledigte.map((h) => ({ erledigt: h.vorgang, schluessel: h.schluessel, t: h.t, vor: 0 })),   // M10 (04.12) lot T1 : + le geste « Erledigt » (vide sans la clé) (hier : —)
    ...[...hist.entscheid.entries()].map(([k, e]) => ({ k, ...e, vor: 1 }))]
    .sort((a, b) => a.t - b.t || a.vor - b.vor);   // M9 (01.12) gleichlauf motor-3 A : l'arrêt (nicht_mehr_verfolgen) d'abord, ses gestes tombés ensuite (hier : les décisions seules)
  let ei = 0; let bi = 0;
  const schrittMs = Math.max(1, takt) * 60_000;
  for (let T = startMs; T < endeMs; T += schrittMs) {
    const heute = berlinTag(T);
    let nNeu = 0; let nExec = 0; let nGl = 0;
    // les décisions humaines de l'historique, au même geste
    while (ei < entscheidungen.length && entscheidungen[ei].t <= T) {
      const e = entscheidungen[ei]; ei += 1;
      if (e.halt) {   // M9 (01.12) gleichlauf motor-3 A : netz_motor_entscheiden(…, 'nicht_mehr_verfolgen') — permis même en mode test : étape fermée, gestes réels en attente → hinfaellig (hier : non rejoué)
        const st = [...steps.values()].find((x) => x.id === e.halt);
        if (st && st.offen) {
          st.offen = false; st.geschlossenAm = e.t; st.geschlossenVon = "mensch"; st.halt = true; z.mensch_geschlossen += 1;
          if (!test) for (const a of aktionen) if (a.vorgangKey === st.key && ["vorgeschlagen", "wartet"].includes(a.zustand)) { a.zustand = "hinfaellig"; a.erledigt = e.t; a.durch = "mensch"; }
        }
        continue;
      }
      if (e.erledigt) {   // M10 (04.12) lot T1 : netz_schritt_erledigt — le porteur ferme l'étape par netz_motor_ausfuehren (relais au niveau du moteur) ; 55000 en mode test (hier : —)
        const st = test ? null : [...steps.values()].find((x) => x.id === e.erledigt);
        if (st && st.offen) {
          const a = { schluessel: e.schluessel, aktion: "schliessen", ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, vorgangKey: st.key, vorschlagId: null,
            grund: "erledigt", stufe: 1, gewollt: null, schutz: null, angelegtStufe: 1, erstellt: e.t, erledigt: null, zustand: "vorgeschlagen", faellig: null, empfaenger: false, gekappt: 0, vonMensch: true };
          aktionen.push(a); proKey.set(a.schluessel, a);
          ausfuehren(a, e.t, "mensch");
          st.geschlossenVon = "mensch"; z.mensch_geschlossen += 1;
        }
        continue;
      }
      if (test) continue;   // en mode test, aucun humain ne décide (55000 au serveur)
      if (e.ja && annahme(jaAnnahme)) continue;   // M9 (01.12) netz-simulationsbericht (echt) : sous une hypothèse, les « ja » de l'historique sont remplacés par l'hypothèse (Einspruch, refus et arrêt restent) (hier : tous rejoués)
      const a = proKey.get(e.k);
      if (!a || !["vorgeschlagen", "wartet"].includes(a.zustand)) continue;
      if (e.ja) ausfuehren(a, e.t, "mensch");
      else {
        a.zustand = a.zustand === "wartet" ? "eingespruch" : "abgelehnt"; a.erledigt = e.t; a.durch = "mensch";
        // cible motor-3 (A) : la fermeture refusée NE ferme PAS l'étape ; elle reste suivie (hier, motor-2 : fermée « abgelehnt »)
      }
    }
    // les fermetures humaines hors geste
    for (const st of steps.values()) {
      if (st.offen && st.ende && st.ende.grund === "mensch" && st.ende.t <= T) { st.offen = false; st.geschlossenAm = st.ende.t; st.geschlossenVon = "mensch"; z.mensch_geschlossen += 1; }
    }
    // ⓑ observer les dossiers
    for (; bi < beobachtbar.length && ms(beobachtbar[bi].eroeffnet_am) <= T; bi += 1) { /* avance le curseur */ }
    for (let i = 0; i < bi; i += 1) {
      const v = beobachtbar[i];
      const key = skey(v.ablauf_id, v.anlass, v.nr);
      if (steps.has(key)) continue;
      const e = fin(key, null, null);
      if (e && e.t != null && e.t <= T) continue;   // la fenêtre où le dossier montrait cette étape est passée
      const vorher = [...steps.values()].some((s) => s.offen && s.ablauf === v.ablauf_id && s.anlass === v.anlass && s.nr < v.nr);
      const relais = aktionen.some((a) => a.aktion === "weitergeben" && a.ablauf === v.ablauf_id && a.anlass === v.anlass && a.nr === v.nr
        && ["wartet", "vorgeschlagen"].includes(a.zustand));
      if (vorher || relais) continue;
      const s = schritt(v.ablauf_id, v.nr);
      oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: null, funktion: (s && s.funktion) || v.funktion_id || null,
        frist: kal.plus(heute, s ? s.frist : 0), eroeffnet: T, herkunft: "dossier", vorschlagId: null, vorStart: false });
    }
    // ⓒ fermeture observée
    const offen = [...steps.values()].filter((s) => s.offen).sort((a, b) => a.eroeffnet - b.eroeffnet || ohneUuid(a, b, "ablauf", "nr", "anlass") || a.id.localeCompare(b.id));   // M9 (01.12) netz-steuerung-6 (3) : comme ⓒ de netz_motor_ticken 004000 (hier : l'id seul à égalité)
    for (const st of offen) {
      if (!st.ende || st.ende.unbekannt || st.ende.grund === "mensch") continue;
      // M9 (01.12) gleichlauf motor-3 A : une fermeture refusée laisse l'étape ouverte ; elle n'est reproposée que sur un FAIT NOUVEAU —
      // dans l'historique, la fermeture suivante calculée par le moteur après le refus ; clé :<n> (hier : une fermeture par étape)
      const schl = aktionen.filter((a) => a.aktion === "schliessen" && a.vorgangKey === st.key);
      if (schl.some((a) => !["eingespruch", "abgelehnt"].includes(a.zustand))) continue;   // déjà calculée
      const seit = schl.reduce((m, a) => Math.max(m, a.erledigt ?? a.erstellt), -Infinity);
      const obs = schl.length ? [st.ende, ...(st.ende.weitere || [])].find((x) => x.t > seit) : st.ende;
      if (!obs || obs.t > T) continue;
      const k = `schliessen:vorgang:${st.id}${schl.length ? `:${schl.length}` : ""}`;
      if (proKey.has(k)) continue;
      if (nNeu >= maxA) { z.gekappt += 1; continue; }
      const a = anlegen(k, "schliessen", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, grund: obs.grund, vorgangKey: st.key }, T);
      if (a) nNeu += 1;   // M9 (01.12) gleichlauf motor-3 F : le relais simulé hors de n_neu (hier : a.relais ? 2 : 1)
    }
    // ⓓ / ⓔ propositions (nées après le départ)
    for (const p of vorschlaege) {
      if (ms(p.erstellt_am) > T || !vorschlagOffen(p, T)) continue;
      if (faktWeg(p, T)) {
        const k = `schliessen:vorschlag:${p.id}`;
        if (proKey.has(k)) continue;
        if (nNeu >= maxA) { z.gekappt += 1; continue; }
        if (anlegen(k, "schliessen", { ablauf: p.ablauf_id, nr: p.nr ?? null, anlass: p.anlass, signal: p.quelle, grund: "signal_weg", vorschlagId: p.id }, T)) nNeu += 1;
      } else if (p.tun === "starten" && stufe("starten", p.ablauf_id, 1, p.quelle).stufe >= 2
        && !steps.has(skey(p.ablauf_id, p.anlass, 1)) && !proKey.has(`starten:vorschlag:${p.id}`)) {
        if (nNeu >= maxA) { z.gekappt += 1; continue; }
        if (schwelleHaelt(schw, p, T)) continue;   // M10 (04.12) lot S-2 : trop jeune pour sa Schwelle — netz_motor_aktion_anlegen rend null, rien n'est compté ; réessayé au passage suivant (hier : —)
        if (anlegen(`starten:vorschlag:${p.id}`, "starten", { ablauf: p.ablauf_id, nr: 1, anlass: p.anlass, signal: p.quelle, vorschlagId: p.id }, T)) nNeu += 1;
      }
    }
    // ⓕ escalade
    const mitFrist = [...steps.values()].filter((s) => s.offen && s.frist)   // M9 (01.12) gleichlauf motor-3 C : le rang de l'arriéré se compte sur TOUTES les étapes ouvertes (hier : sans les « ende_unbekannt »)
      .sort((a, b) => (a.frist < b.frist ? -1 : a.frist > b.frist ? 1 : ohneUuid(a, b, "ablauf", "nr", "anlass") || a.id.localeCompare(b.id)));   // M9 (01.12) netz-steuerung-6 (3) : comme ⓕ de netz_motor_ticken 004000 — le rang du lissage C en dépend (hier : l'id seul à égalité)
    let rang = 0;   // M9 (01.12) gleichlauf motor-3 C : v_rang (hier : sans)
    for (const st of mitFrist) {
      // M9 (01.12) gleichlauf motor-3 C : LISSAGE — une étape de l'arriéré (échéance avant le début de l'échelle) part de
      // début + floor(rang / max_glocken_pro_empfaenger_tag) jours ouvrés (hier : greatest(échéance, début) pour toutes)
      let ab = st.frist > von ? st.frist : von;
      if (st.frist < von) { const n = Math.floor(rang / maxE); if (n > 0) ab = kal.plus(von, n); rang += 1; }
      if (st.ende && st.ende.unbekannt) continue;
      if (aktionen.some((a) => a.aktion === "schliessen" && a.vorgangKey === st.key && ["vorgeschlagen", "wartet"].includes(a.zustand))) continue;
      const er = aktionen.filter((a) => a.aktion === "erinnern" && a.vorgangKey === st.key);
      if (er.some((a) => ["vorgeschlagen", "wartet", "eingespruch", "abgelehnt"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe < 2))) continue;   // R3b/R3d : en attente bloque, Einspruch arrête ; M9 (01.12) gleichlauf motor-3 H : un « würde vorgeschlagen » simulé (niveau 1) bloque (hier : sans)
      const fait = er.filter((a) => ["ausgefuehrt", "kein_empfaenger"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe >= 2));   // R3b : kein_empfaenger = personne, on monte ; M9 (01.12) gleichlauf motor-3 H : seul un simulé de niveau ≥ 2 est fait (hier : tout simulé)
      let palier = fait.reduce((m, a) => Math.max(m, a.palier), 0) + 1;   // M10 (04.12) lot G2 : let (hier : const)
      const kette = ket ? ket.get(`${st.ablauf}#${st.nr}`) : undefined;   // M10 (04.12) lot G2 : la chaîne de l'étape (hier : —)
      const naechste = kette ? naechsteStufe(kette, palier) : null;   // M10 (04.12) lot G2
      if (kette && !naechste) continue;   // M10 (04.12) lot G2 : chaîne épuisée
      if (naechste) palier = naechste.p;   // M10 (04.12) lot G2 : un palier absent de la chaîne est sauté
      if (palier > 4) continue;
      const letzt = fait.reduce((m, a) => Math.max(m, a.erledigt ?? a.erstellt), -Infinity);
      if (letzt > -Infinity && berlinTag(letzt) >= heute) continue;
      const schwelle = naechste ? naechste.wt : zahl(w.paliers && w.paliers[PALIER_NAMEN[palier - 1]]);   // M10 (04.12) lot G2 : les jours de la chaîne (hier : w.paliers seul)
      if (schwelle === null || schwelle < 1) continue;
      if (kal.seit(ab, heute) < schwelle) continue;
      if (test && stufe("erinnern", st.ablauf, st.nr, st.signal).stufe >= 2 && empfaengerDa(palier, st.funktion, heute, st.ablauf)   // M10 (04.12) lot T17 : + st.ablauf (ici et à la ligne suivante)
        && (proEmpfaengerTagSim.get(`${heute}|${rolleVon(palier, st.funktion, st.ablauf)}`) || 0) >= maxE) { z.gekappt += 1; z.pro_empfaenger += 1; continue; }   // M9 (01.12) gleichlauf motor-3 C : la simulation applique le plafond par destinataire et par jour (hier : sans)
      const k = `erinnern:${st.id}:${palier}`;
      if (proKey.has(k)) continue;
      if (nNeu >= maxA) { z.gekappt += 1; continue; }
      if (anlegen(k, "erinnern", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, palier, vorgangKey: st.key }, T)) nNeu += 1;
    }
    // ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours ; plafond des cloches en DESTINATAIRES, comptés avant
    if (!test) {
      const gekapptHier = new Set();   // M9 (01.12) netz-steuerung-4 (8b) : un geste retenu compte UNE fois par passage (hier : une fois par tour, deux tours)
      const kappen = (a, proEmpf) => { if (gekapptHier.has(a)) return; gekapptHier.add(a); z.gekappt += 1; if (proEmpf) z.pro_empfaenger += 1; a.gekappt += 1; };
      for (let tour = 0; tour < 2; tour += 1) {
        const faellig = aktionen.filter((a) => a.zustand === "wartet" && a.faellig <= T).sort((a, b) => a.faellig - b.faellig || a.erstellt - b.erstellt || reihe(steps, a, b));   // M9 (01.12) netz-steuerung-4 (8c) : à égalité, l'ordre de ⓕ — échéance de l'étape, puis son id —, comme netz_motor_ticken 003600 (hier : l'ordre de création seul)
        for (const a of faellig) {
          if (nExec >= maxA) { kappen(a, false); break; }   // M9 (01.12) netz-steuerung-4 (8b) (hier : z.gekappt += 1 à chaque tour)
          let einheit = 0;
          if (GLOCKE.has(a.aktion)) {
            const n = empfaengerZahl(a, heute);
            einheit = a.aktion === "erinnern" && a.palier === 4 ? Math.min(1, n) : n;   // M9 (01.12) gleichlauf motor-3 C : le palier 4 (toute la GF) = UNE unité (hier : n, et « un palier GF trop grand sonne seul »)
            if (nGl + einheit > maxG) { kappen(a, false); continue; }   // M9 (01.12) netz-steuerung-4 (8b) (hier : z.gekappt += 1 à chaque tour)
            const wer = empfaengerKey(a);
            if (n > 0 && (proEmpfaengerTag.get(`${heute}|${wer}`) || 0) >= maxE) { kappen(a, true); continue; }   // (C) ; M9 (01.12) netz-steuerung-4 (8b) (hier : compté à chaque tour)
          }
          const r = ausfuehren(a, T, "motor");
          nExec += 1;
          if (r === "ausgefuehrt" && GLOCKE.has(a.aktion)) nGl += einheit;   // M9 (01.12) gleichlauf motor-3 C : n_einheiten ; le compte par destinataire est tenu par ausfuehren (hier : nGl += destinataires, compte ici)
        }
      }
    }
    if (!test && annahme(jaAnnahme) === "alle") jederVorschlagJa(aktionen, (a) => ausfuehren(a, T + 60_000, "mensch"));   // M9 (01.12) netz-simulationsbericht (echt) : hypothèse « jeder Vorschlag angenommen » — une minute après le passage, chaque geste « vorgeschlagen » reçoit un « ja » humain : netz_motor_entscheiden(…, 'ja') → netz_motor_ausfuehren (aucun plafond du moteur sur un « ja » ; la cloche compte au plafond par destinataire et par jour des passages suivants) (hier : sans)
  }
  return { summe: summieren({ aktionen, steps, nullStufe, z, kal, stichtag, endeMs, startMs, maxE, lohn: lohnGezaehlt(verlauf) }), aktionen: aktionen.map(aktionAus),   // M9 (01.12) netz-steuerung-4 (9)/(1) : + maxE, lohn (hier : sans)
    bericht: glockenBericht(test ? proEmpfaengerTagSim : proEmpfaengerTag, { test, von, stichtag, kal, maxE, leitung: w.leitung_funktion }) };   // M9 (01.12) netz-simulationsbericht : les cloches par jour × rôle, lues APRÈS le rejeu (hier : sans bericht)
}

function aktionAus(a) {
  return { schluessel: a.schluessel, aktion: a.aktion, ablauf_id: a.ablauf, nr: a.nr ?? null, signal: a.signal ?? null, palier: a.palier ?? null,
    stufe: a.stufe, gewollt: a.gewollt, schutz: a.schutz || null, zustand: a.zustand, empfaenger: a.empfaenger ? a.empfaengerZahl || 0 : 0,
    rolle: a.empfaenger ? a.rolle || null : null,   // M9 (01.12) gleichlauf motor-3 C : QUI sonne (rôle du jour, sans personne) (hier : sans)
    erstellt_am: new Date(a.erstellt).toISOString(), erledigt_am: a.erledigt == null ? null : new Date(a.erledigt).toISOString() };
}

// M10 (04.12) lot G1-bis : les sommes en générateur (« yield 0 » toutes les HIST_TRANCHE lignes) ; summieren() les déroule d'un tenant —
// même code, même résultat (hier : une fonction d'un bloc).
function summieren(x) { return bisZumEnde(summierenSchritte(x)); }
function* summierenSchritte({ aktionen, steps, nullStufe, z, kal, stichtag, maxE = 3, lohn = 0 }) {   // M9 (01.12) netz-steuerung-4 (9)/(1) (hier : sans maxE, lohn)
  const zustand = Object.fromEntries(ZUSTAENDE.map((k) => [k, 0]));
  const proAktion = Object.fromEntries(AKTIONEN.map((k) => [k, Object.fromEntries(ZUSTAENDE.map((x) => [x, 0]))]));
  const angelegt = { 1: 0, 2: 0, 3: 0 };
  const glocken = { gesamt: 0, empfaenger: 0, simuliert: 0, pro_palier: { 1: 0, 2: 0, 3: 0, 4: 0 }, pro_art: { starten: 0, weitergeben: 0, erinnern: 0 }, pro_funktion: {} };
  let schutz = 0;
  let wuerdeLaeuten = 0;   // M9 (01.12) gleichlauf motor-3 H (hier : sans)
  let vorgeschlagenLauf = 0;   // M9 (01.12) netz-steuerung-4 (8a) : niveau 1 créé par un passage (hier : angelegt[1], « ja » humain compris)
  const gfTag = new Map();   // M9 (01.12) netz-steuerung-4 (9) : jour de Berlin → cloches de la GF (palier 4) ce jour, réelles ou qui sonneraient
  let i = 0;
  for (const a of aktionen) {
    if (++i % HIST_TRANCHE === 0) yield 0;
    if (a.angelegtStufe === 1 && !a.vonMensch) vorgeschlagenLauf += 1;
    if (a.aktion === "erinnern" && (a.palier === 4 || (a.palier === 3 && a.rolle === "gf"))) {   // M10 (04.12) lot T17 : un palier 3 rendu à la GF est une cloche de la GF (rôle « gf », jamais sans la marque) (hier : palier 4 seul)
      const t = a.zustand === "ausgefuehrt" && a.empfaenger ? a.erledigt : a.zustand === "simuliert" && a.angelegtStufe >= 2 && (a.wuerde || 0) > 0 ? a.erstellt : null;
      if (t != null) { const d = berlinTag(t); gfTag.set(d, (gfTag.get(d) || 0) + 1); }
    }
    wuerdeLaeuten += a.wuerde || 0;   // M9 (01.12) gleichlauf motor-3 H : n_wuerde — destinataires qui SERAIENT sonnés (mode test, niveau ≥ 2)
    zustand[a.zustand] += 1; proAktion[a.aktion][a.zustand] += 1;
    angelegt[a.angelegtStufe] = (angelegt[a.angelegtStufe] || 0) + 1;
    if (a.schutz && a.gewollt != null && a.gewollt > a.stufe) schutz += 1;
    if (a.zustand === "simuliert" && a.empfaenger && a.angelegtStufe >= 2) glocken.simuliert += 1;   // au niveau 1, rien ne sonnerait : « würde vorgeschlagen »
    if (a.zustand === "ausgefuehrt" && a.empfaenger) {
      glocken.gesamt += 1; glocken.empfaenger += a.empfaengerZahl || 1; glocken.pro_art[a.aktion] += 1;
      if (a.aktion === "erinnern") glocken.pro_palier[a.palier] += 1;
      const f = a.glockeFunktion || "?"; glocken.pro_funktion[f] = (glocken.pro_funktion[f] || 0) + 1;
    }
  }
  const nullProAktion = leer();
  for (const k of nullStufe) { nullProAktion[k.split(":")[0]] += 1; if (++i % HIST_TRANCHE === 0) yield 0; }
  const sch = { geoeffnet: 0, auto_geschlossen: 0, mensch_geschlossen: z.mensch_geschlossen, offen_am_ende: 0, ueberfaellig_am_ende: 0, ende_unbekannt: 0 };
  const dauer = { n: 0, summe: 0, pro_funktion: {} };
  for (const s of steps.values()) {
    if (++i % HIST_TRANCHE === 0) yield 0;
    if (!s.vorStart) sch.geoeffnet += 1;
    if (s.ende && s.ende.unbekannt && s.offen) { sch.ende_unbekannt += 1; continue; }
    if (s.offen) { sch.offen_am_ende += 1; if (s.frist && kal.seit(s.frist, stichtag) > 0) sch.ueberfaellig_am_ende += 1; continue; }
    if (s.geschlossenVon === "motor") sch.auto_geschlossen += 1;   // à blanc en mode test (comptées de même)
    if (!s.vorStart) {
      const h = (s.geschlossenAm - s.eroeffnet) / H;
      dauer.n += 1; dauer.summe += h;
      const f = s.funktion || "?"; const pf = dauer.pro_funktion[f] || (dauer.pro_funktion[f] = { n: 0, summe: 0 });
      pf.n += 1; pf.summe += h;
    }
  }
  const rund = (x) => Math.round(x * 10) / 10;
  return {
    gesten: aktionen.length,
    ausgefuehrt: zustand.ausgefuehrt,
    vorgeschlagen: vorgeschlagenLauf,   // M9 (01.12) netz-steuerung-4 (8a) : comme letzte_zaehler.vorgeschlagen — créés par un passage (hier : angelegt[1])
    wuerde_vorgeschlagen: angelegt[1],   // niveau 1 : un humain clique (aucune cloche du moteur)
    gelaeutet: glocken.empfaenger,       // cloches réellement sonnées (destinataires)
    wuerde_laeuten: wuerdeLaeuten,       // M9 (01.12) gleichlauf motor-3 H : le compteur wuerde_laeuten de netz_motor_ticken (hier : sans)
    mit_einspruch: angelegt[2],
    sofort: angelegt[3],
    simuliert: zustand.simuliert,
    offen_am_ende: zustand.vorgeschlagen + zustand.wartet,
    blockiert: { aus: nullStufe.size, schutz, einspruch: zustand.eingespruch + zustand.abgelehnt, kein_empfaenger: zustand.kein_empfaenger,
      hinfaellig: zustand.hinfaellig, gekappt: z.gekappt, pro_empfaenger: z.pro_empfaenger },
    aus_pro_aktion: nullProAktion,
    pro_aktion: proAktion,
    glocken: { ...glocken, gf: { tage: gfTag.size, max_pro_tag: gfTag.size ? Math.max(...gfTag.values()) : 0,
      tage_am_limit: [...gfTag.values()].filter((n) => n >= maxE).length, limit: maxE } },   // M9 (01.12) netz-steuerung-4 (9) : le régime de la GF pendant un arriéré (hier : sans)
    lohn_nur_gezaehlt: lohn,   // M9 (01.12) netz-steuerung-4 (1) : lignes de paie que le verlauf ne rend qu'en compte (jamais rejouées)
    schritte: sch,
    dauer: { geschlossen: dauer.n, mittel_stunden: dauer.n ? rund(dauer.summe / dauer.n) : null,
      pro_funktion: Object.fromEntries(Object.entries(dauer.pro_funktion).map(([f, x]) => [f, { geschlossen: x.n, mittel_stunden: rund(x.summe / x.n) }])) },
  };
}

/** La différence neu − alt, nombre par nombre (les objets imbriqués de même forme ; une clé absente vaut 0). */
export function differenz(alt, neu) {
  if (typeof alt === "number" || typeof neu === "number" || alt === null || neu === null) {
    const a = typeof alt === "number" ? alt : 0; const b = typeof neu === "number" ? neu : 0;
    return Math.round((b - a) * 10) / 10;
  }
  const out = {};
  for (const k of new Set([...Object.keys(alt || {}), ...Object.keys(neu || {})])) out[k] = differenz(alt ? alt[k] ?? null : null, neu ? neu[k] ?? null : null);
  return out;
}

/** Les éléments dont le niveau effectif change entre les deux réglages (par geste) : ceux qui passent au niveau 2/3
 *  (`hoch`), ceux qui en redescendent (`runter`), ceux qu'un garde-fou retient à 1 malgré la demande (`geschuetzt`). */
export function stufenWechsel(verlauf, altRoh, neuRoh, { stufenSchalter = true, gesten = [] } = {}) {
  const alt = einstellungVon(verlauf, altRoh); const neu = einstellungVon(verlauf, neuRoh);
  const ziele = new Map();
  const add = (aktion, ablauf, nr, signal, art, element) => { const k = `${aktion}|${art}|${element}`; if (!ziele.has(k)) ziele.set(k, { aktion, ablauf, nr, signal, art, element }); };
  for (const a of Array.isArray(verlauf && verlauf.ablaeufe) ? verlauf.ablaeufe : []) {
    for (const s of Array.isArray(a.schritte) ? a.schritte : []) for (const ak of AKTIONEN) add(ak, a.id, s.nr, null, "schritt", `${a.id}#${s.nr}`);
  }
  for (const g of gesten) if (g && g.signal) add(g.aktion, g.ablauf_id, g.nr, g.signal, "signal", g.signal);
  for (const z of [...alt.stufen, ...neu.stufen]) {
    const aks = z.aktion === "alle" ? AKTIONEN : [z.aktion];
    for (const ak of aks) {
      if (z.art === "signal") add(ak, null, null, z.element, "signal", z.element);
      else if (z.art === "ablauf") add(ak, z.element, null, null, "ablauf", z.element);
    }
  }
  const hoch = []; const runter = []; const geschuetzt = [];
  for (const z of neu.stufen) if (z.gewollt != null) geschuetzt.push({ art: z.art, element: z.element, aktion: z.aktion, alt: null, neu: z.stufe, schutz: z.schutz, gewollt: z.gewollt });
  for (const t of ziele.values()) {
    const a = stufeVon(verlauf, alt, t, { stufenSchalter }); const b = stufeVon(verlauf, neu, t, { stufenSchalter });
    const zeile = { art: t.art, element: t.element, aktion: t.aktion, alt: a.stufe, neu: b.stufe, schutz: b.schutz || null };
    if (a.stufe < 2 && b.stufe >= 2) hoch.push(zeile);
    else if (a.stufe >= 2 && b.stufe < 2) runter.push(zeile);
    if (b.schutz && b.gewollt >= 2 && (a.gewollt !== b.gewollt || a.stufe !== b.stufe || !a.schutz)) geschuetzt.push({ ...zeile, gewollt: b.gewollt });
  }
  const ord = (x, y) => x.art.localeCompare(y.art) || x.element.localeCompare(y.element) || x.aktion.localeCompare(y.aktion);
  return { hoch: hoch.sort(ord), runter: runter.sort(ord), geschuetzt: geschuetzt.sort(ord) };
}

/** LE JUMEAU : rejoue la fenêtre de `verlauf` avec le réglage en vigueur et avec le nouveau, et rend la différence.
 *  `aktuelleEinstellung` / `neueEinstellung` : { werte, stufen } (sans `aktuelleEinstellung` : celui du verlauf).
 *  Options : stichtag (OBLIGATOIRE, « YYYY-MM-DD »), stufenSchalter (vrai), testmodus ("einstellung" | "aus"), takt (15). */
export function simuliereEinstellung(verlauf, aktuelleEinstellung, neueEinstellung, { stichtag, stufenSchalter = true, testmodus = "einstellung", takt = 15 } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(stichtag || ""))) throw new TypeError("simuliereEinstellung: stichtag (JJJJ-MM-TT) fehlt");
  const v = istObj(verlauf) ? verlauf : {};
  const basis = aktuelleEinstellung || { werte: v.einstellungen && v.einstellungen.werte, stufen: v.stufen };
  const opts = { stichtag, stufenSchalter, testmodus, takt };
  const a = rejoue(v, basis, opts); const n = rejoue(v, neueEinstellung || basis, opts);
  const geaendert = [];
  const alt = new Map(a.aktionen.map((x) => [x.schluessel, x]));
  for (const x of n.aktionen) {
    const y = alt.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) geaendert.push({ schluessel: x.schluessel, aktion: x.aktion, ablauf_id: x.ablauf_id, nr: x.nr, alt: y ? y.zustand : null, neu: x.zustand, stufe_alt: y ? y.stufe : null, stufe_neu: x.stufe });
    alt.delete(x.schluessel);
  }
  for (const y of alt.values()) geaendert.push({ schluessel: y.schluessel, aktion: y.aktion, ablauf_id: y.ablauf_id, nr: y.nr, alt: y.zustand, neu: null, stufe_alt: y.stufe, stufe_neu: null });
  return {
    stichtag, von: String(v.von || tagPlus(stichtag, -28)), annahmen: { stufenSchalter, testmodus, takt },
    alt: a.summe, neu: n.summe, differenz: differenz(a.summe, n.summe),
    stufen: stufenWechsel(v, basis, neueEinstellung || basis, { stufenSchalter, gesten: [...a.aktionen, ...n.aktionen] }),
    geaendert: geaendert.sort((x, y) => x.schluessel.localeCompare(y.schluessel)),
    aktionen: { alt: a.aktionen, neu: n.aktionen },
    bericht: berichtVergleich(a.bericht, n.bericht),   // M9 (01.12) netz-simulationsbericht : en vigueur et proposé, côte à côte (hier : sans)
  };
}

/** M9 (01.12) gleichlauf motor-3 A : par clé (vorgang_id), les observations { t, grund } triées — chaque fermeture calculée par
 *  le moteur est une observation du fait. */
function* beobachtungen(aktionen, pred) {   // M10 (04.12) lot G1-bis : générateur (« yield 0 » toutes les HIST_TRANCHE lignes ; hier : une fonction)
  const m = new Map();
  let i = 0;
  for (const a of aktionen) {
    if (++i % HIST_TRANCHE === 0) yield 0;
    if (!pred(a) || a.vorgang_id == null) continue;
    const t = ms(a.erstellt_am); if (t === null) continue;
    if (!m.has(a.vorgang_id)) m.set(a.vorgang_id, []);
    m.get(a.vorgang_id).push({ t, grund: a.grund || "erledigt" });
  }
  for (const l of m.values()) { l.sort((x, y) => x.t - y.t); if (++i % HIST_TRANCHE === 0) yield 0; }
  return m;
}

/** M9 (01.12) netz-steuerung-4 (1) : le nombre de lignes de paie que le verlauf ne rend qu'en compte (format 2). */
function lohnGezaehlt(verlauf) {
  const p = verlauf && istObj(verlauf.paie) ? verlauf.paie : {};
  return ["vorschlaege", "vorgaenge", "aktionen"].reduce((n, k) => n + (Number.isInteger(p[k]) ? p[k] : 0), 0);
}

/** M9 (01.12) netz-steuerung-4 (8c) : l'ordre de ⓖ à égalité (netz_motor_ticken, 20261201003600) — l'étape du geste (celle qu'il
 *  ferme, rappelle, ou dont il relaie : vorgang_id), par échéance (absente ou sans échéance : en dernier) ; puis
 *  M9 (01.12) netz-steuerung-6 (3) : un critère SANS uuid, comme 20261201004000 — Ablauf, étape (nr), anlass sans ses uuid, aktion,
 *  palier — ; l'étape (id) ne départage plus que deux gestes qui ne diffèrent QUE par un uuid ; sinon 0 (ordre de création)
 *  (hier : échéance puis id de l'étape, une étape absente en dernier). */
function reihe(steps, a, b) {
  const st = (x) => { const k = x.vorgangKey || (x.aktion === "weitergeben" ? x.von : null); return k ? steps.get(k) || null : null; };
  const sa = st(a); const sb = st(b);
  const fa = (sa && sa.frist) || null; const fb = (sb && sb.frist) || null;   // M9 (01.12) netz-steuerung-6 (3) : « frist nulls last » comme le serveur (hier : une étape absente avant tout le reste)
  if (fa !== fb) return fa === null ? 1 : fb === null ? -1 : fa < fb ? -1 : 1;
  const r = ohneUuid(a, b, "ablauf", "nr", "anlass", "aktion", "palier");   // M9 (01.12) netz-steuerung-6 (3) (hier : l'id de l'étape)
  if (r) return r;
  const ia = sa ? String(sa.id) : null; const ib = sb ? String(sb.id) : null;
  if (ia === ib) return 0;
  return ia === null ? 1 : ib === null ? -1 : ia < ib ? -1 : 1;
}

/** M9 (01.12) netz-steuerung-6 (3) : un texte SANS ses uuid (8-4-4-4-12 ou 32 hex, la forme de netz_zwilling_pseudo) ni ses jetons
 *  pt_<12 hex> — le serveur voit l'anlass en clair, le jumeau pseudonymisé : les deux comparent la même chaîne. */
export function ohneKennung(s) {
  return s == null ? null : String(s).replace(/[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}/g, "");
}

/** M9 (01.12) netz-steuerung-6 (3) : compare champ par champ comme un « order by … » de Postgres (collate "C" = `<` sur ces
 *  caractères ASCII ; nombres ; null en dernier) ; les textes sans leurs uuid. */
function ohneUuid(a, b, ...felder) {
  for (const f of felder) {
    let x = a[f] ?? null; let y = b[f] ?? null;
    if (typeof x === "string" || typeof y === "string") { x = ohneKennung(x); y = ohneKennung(y); }
    if (x === y) continue;
    if (x === null) return 1;
    if (y === null) return -1;
    return x < y ? -1 : 1;
  }
  return 0;
}

// M9 (01.12) netz-steuerung-6 (1') : la décision écrite (read_from « netz:echtbetrieb_freigabe ») telle que le verlauf la
// rend (schalter.echtbetrieb_freigabe, 004100 l'émet toujours). FALSE = non posée : le jumeau rejoue en test, comme
// netz_motor_testmodus(). Absente (verlauf d'avant 004100, jeu de banc) : le réglage décide seul, comme avant.
function echtbetriebVerweigert(verlauf) {
  return !!(verlauf && verlauf.schalter && verlauf.schalter.echtbetrieb_freigabe === false);
}

// M9 (01.12) netz-simulationsbericht : un uuid (forme de netz_zwilling_pseudo) n'entre jamais dans le rapport ; pt_… gardé.
const UUID_IM_TEXT = /[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}/g;
const RANG_ART = Object.freeze({ traeger: 0, vertretung: 1, leitung: 2, gf: 3 });

/** M9 (01.12) netz-simulationsbericht : la carte « tag|rôle » → cloches d'UN rejeu, en rapport lisible (jours × rôles). */
function glockenBericht(karte, { test, von, stichtag, kal, maxE, leitung }) {
  const proTag = new Map();
  for (let d = von, i = 0; d <= stichtag && i < 400; d = tagPlus(d, 1), i += 1) proTag.set(d, {});
  const emp = new Map();
  let gesamt = 0;
  for (const [k, n] of karte) {
    const i = k.indexOf("|"); const tag = k.slice(0, i);
    const rolle = k.slice(i + 1).replace(UUID_IM_TEXT, "?");
    if (!proTag.has(tag)) proTag.set(tag, {});
    const t = proTag.get(tag); t[rolle] = (t[rolle] || 0) + n;
    if (!emp.has(rolle)) emp.set(rolle, { ...rolleTeile(rolle, leitung), summe: 0, max_pro_tag: 0, tage_am_limit: 0 });
    gesamt += n;
  }
  const tage = [...proTag.keys()].sort().map((tag) => {
    const pro = proTag.get(tag);
    let summe = 0;
    for (const [rolle, n] of Object.entries(pro)) {
      const e = emp.get(rolle); e.summe += n; e.max_pro_tag = Math.max(e.max_pro_tag, n); if (n >= maxE) e.tage_am_limit += 1;
      summe += n;
    }
    return { tag, werktag: kal.werktag(tag), pro_empfaenger: pro, summe };
  });
  const empfaenger = [...emp.values()].sort(rolleOrd);
  for (const t of tage) t.pro_empfaenger = Object.fromEntries(empfaenger.filter((e) => e.rolle in t.pro_empfaenger).map((e) => [e.rolle, t.pro_empfaenger[e.rolle]]));   // ordre stable : celui des rôles
  return { modus: test ? "test" : "echt", zaehlt: test ? "wuerde_laeuten" : "gelaeutet", einheit: "glocke_je_rolle", limit: maxE,
    von, bis: stichtag, empfaenger, glockenProTag: tage, gesamt };
}

/** M9 (01.12) netz-simulationsbericht : rôle → { rolle, art (traeger | vertretung | leitung | gf), funktion }. */
function rolleTeile(rolle, leitung) {
  if (rolle === "gf") return { rolle, art: "gf", funktion: null };
  const l = String(leitung ?? "").replace(UUID_IM_TEXT, "?");
  if (rolle === `traeger:${l}`) return { rolle, art: "leitung", funktion: l };
  const i = rolle.indexOf(":");
  return { rolle, art: rolle.slice(0, i), funktion: rolle.slice(i + 1) };
}
function rolleOrd(a, b) {
  return (RANG_ART[a.art] ?? 9) - (RANG_ART[b.art] ?? 9) || (a.funktion || "").localeCompare(b.funktion || "") || a.rolle.localeCompare(b.rolle);
}

/** M9 (01.12) netz-simulationsbericht : le réglage en vigueur (alt) et le proposé (neu), jour par jour et rôle par rôle. */
function berichtVergleich(alt, neu) {
  const rollen = new Map();
  for (const e of [...alt.empfaenger, ...neu.empfaenger]) if (!rollen.has(e.rolle)) rollen.set(e.rolle, { rolle: e.rolle, art: e.art, funktion: e.funktion });
  const summeVon = (b, rolle) => { const e = b.empfaenger.find((x) => x.rolle === rolle); return e ? e.summe : 0; };
  const empfaenger = [...rollen.values()].sort(rolleOrd).map((r) => {
    const a = summeVon(alt, r.rolle); const n = summeVon(neu, r.rolle);
    return { ...r, alt: a, neu: n, diff: n - a };
  });
  const aTag = new Map(alt.glockenProTag.map((t) => [t.tag, t])); const nTag = new Map(neu.glockenProTag.map((t) => [t.tag, t]));
  const glockenProTag = [...new Set([...aTag.keys(), ...nTag.keys()])].sort().map((tag) => {
    const a = aTag.get(tag); const n = nTag.get(tag);
    const sa = a ? a.summe : 0; const sn = n ? n.summe : 0;
    return { tag, werktag: (n || a).werktag, alt: a ? a.pro_empfaenger : {}, neu: n ? n.pro_empfaenger : {}, summe: { alt: sa, neu: sn, diff: sn - sa } };
  });
  const kopf = (b) => ({ modus: b.modus, zaehlt: b.zaehlt, limit: b.limit, gesamt: b.gesamt });
  return { von: neu.von, bis: neu.bis, einheit: neu.einheit, alt: kopf(alt), neu: kopf(neu), empfaenger, glockenProTag,
    gesamt: { alt: alt.gesamt, neu: neu.gesamt, diff: neu.gesamt - alt.gesamt } };
}

// M9 (01.12) netz-simulationsbericht (echt) : l'hypothèse sur les « ja » humains — "keine" (aucun Vorschlag accepté) ou
// "alle" (chacun accepté) ; toute autre valeur (absente) = null : les décisions de l'historique, comme avant.
function annahme(x) {
  return x === "keine" || x === "alle" ? x : null;
}

/** M9 (01.12) netz-simulationsbericht (echt) : « jeder Vorschlag angenommen » — chaque geste « vorgeschlagen » (niveau 1, et ceux
 *  qu'un « ja » attend) reçoit un « ja », dans l'ordre de création ; un relais de niveau 1 né d'un « ja » est accepté au tour suivant
 *  (le banc PGlite rappelle netz_motor_entscheiden jusqu'à ce qu'il n'en reste aucun). */
function jederVorschlagJa(aktionen, ja) {
  for (let runde = 0; runde < 20; runde += 1) {
    const offen = aktionen.filter((a) => a.zustand === "vorgeschlagen");
    if (!offen.length) return;
    for (const a of offen) if (a.zustand === "vorgeschlagen") ja(a);
  }
}

/** M9 (01.12) netz-simulationsbericht (echt) : « Echtbetrieb (simuliert) » — la fenêtre rejouée en RÉEL (`testmodus: "aus"` : les
 *  mêmes plafonds que netz_motor_ticken — max_aktionen_pro_lauf, max_glocken_pro_lauf (relais compris), max_glocken_pro_empfaenger_tag)
 *  sous DEUX hypothèses explicites sur les « ja » humains : `keine` (aucun Vorschlag accepté) et `alle` (chacun accepté). Pour chacune,
 *  le réglage en vigueur (alt) et le proposé (neu) côte à côte, jours × rôles (berichtVergleich), et les Vorschläge restés sans
 *  réponse. Rien n'est écrit, rien n'est envoyé : un calcul du navigateur.
 *  Options : stichtag (OBLIGATOIRE), stufenSchalter (vrai), takt (15). */
export function simuliereEchtbetrieb(verlauf, aktuelleEinstellung, neueEinstellung, { stichtag, stufenSchalter = true, takt = 15 } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(stichtag || ""))) throw new TypeError("simuliereEchtbetrieb: stichtag (JJJJ-MM-TT) fehlt");
  const v = istObj(verlauf) ? verlauf : {};
  const basis = aktuelleEinstellung || { werte: v.einstellungen && v.einstellungen.werte, stufen: v.stufen };
  const szenario = (vorschlaege) => {
    const o = { stichtag, stufenSchalter, testmodus: "aus", takt, vorschlaege };
    const a = rejoue(v, basis, o); const n = rejoue(v, neueEinstellung || basis, o);
    const offen = (r) => r.aktionen.filter((x) => x.zustand === "vorgeschlagen").length;
    return { ...berichtVergleich(a.bericht, n.bericht), vorschlaege, offen_vorschlaege: { alt: offen(a), neu: offen(n) } };
  };
  return { stichtag, von: String(v.von || tagPlus(stichtag, -28)), annahmen: { testmodus: "aus", stufenSchalter, takt },
    keine: szenario("keine"), alle: szenario("alle") };
}

/** M10 (04.12) lot P « Steuerung schnell » (clé zwilling:steuerung_tempo_1204) : les pièces internes, RELUES telles quelles par
 *  reglerSimulationSchnell.js (même historique, même calendrier, mêmes sommes et rapports : un seul code pour ces parties) (hier : sans). */
export const _intern = Object.freeze({ historie, historieSchritte, kalender, summieren, summierenSchritte, aktionAus, glockenBericht, berichtVergleich, lohnGezaehlt, echtbetriebVerweigert, annahme });
