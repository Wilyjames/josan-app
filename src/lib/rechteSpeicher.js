// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LA TABLE DES DROITS VIVANTE, côté
//  navigateur. Module-feuille : il n'importe qu'une AUTRE feuille sans import
//  (rechteModulKarte.js) — roles.js l'importe, rien ne boucle (leçon n°98).
//
//  Une seule source : `public.role_permissions` (rolle v2 → permission), lue
//  par `lib/rechte.js` au démarrage et à chaque changement (Realtime). Tant
//  qu'elle n'est pas lue (démo, hors ligne, banc), `liveRollen` rend `null`
//  et chaque porte retombe sur sa règle STANDARD du code — jamais sur
//  « personne » ni sur « tout le monde ».
// ============================================================
import { MODUL_KARTE, KOPPLUNG_NIE_LISTE } from "./rechteModulKarte.js";

/** rolle serveur (enum public.rolle) → drole de l'écran. `einsatzplaner`
 *  (rôle v1 fusionné dans l'Einsatzleitung) n'a pas de profil à l'écran. */
export const ROLLE_ZU_DROLE = Object.freeze({
  administrator: "master", geschaeftsfuehrung: "chefin", teamleiter: "teamleiter",
  einsatzleiter: "einsatzleiter", statistiker: "statistiker", kraftstoff: "kraftstoff",
  fuhrpark: "fuhrpark", verwaltung: "verwaltung", lohn: "lohn", materialwirtschaft: "material",
  ln_manager: "lnb", projektmanager: "projektmanager", unterkunft: "unterkunft",
  fahrgemeinschaft: "fahrgemeinschaft", qualitaetsmanagement: "qm", mitarbeiter: "mitarbeiter",
});
/** drole → rolle serveur (même table que `rolle_aus_drole`, SQL). */
export const DROLE_ZU_ROLLE = Object.freeze(Object.fromEntries(
  Object.entries(ROLLE_ZU_DROLE).map(([r, d]) => [d, r])));

/** 27.10.2026 · Inhaber (via coordination) : « kein sichtbarer Menüpunkt ohne
 *  Recht ». Les droits serveur qu'une vue LIT à l'ouverture — mesurés (porte
 *  serveur nommée), pas devinés. `ansicht.<vue>` sans eux = un menu qui
 *  s'ouvre sur un refus : `rechte_setzen` les couple, l'écran cache la vue. */
// Rollen-Prüfung A7 (coordination 27.10.2026) : « Menü = Recht bitte VOLLSTÄNDIG
// für alle 16 Rollen » — la carte des modules (rechteModulKarte.js) dit ce que
// chaque vue lit ; KOPPLUNG_NIE n'y est jamais couplé (la vue s'ouvre masquée).
export const ANSICHT_BRAUCHT = Object.freeze(Object.fromEntries(Object.entries(MODUL_KARTE)
  .map(([v, m]) => [v, m.liest.filter((p) => !KOPPLUNG_NIE_LISTE.includes(p))]).filter(([, l]) => l.length)));
/** Koordination 27.10.2026 (Fachentscheid « GEBEN », avec exception fixe) : le
 *  couplage menu → droit ne donne JAMAIS ces droits. Un menu de paie ou médical
 *  s'ouvre sans montants / données de santé (projections RLS-Lesen) au lieu
 *  d'élargir le droit. lohn.select / lohnsatz.select : mêmes montants et taux. */
export const KOPPLUNG_NIE = Object.freeze(KOPPLUNG_NIE_LISTE);

let TABELLE = null;            // Map<permission, Set<drole>> | null
let KATALOG = null;            // Set<recht> | null — les droits que le serveur connaît (rechte_katalog)
const HOERER = new Set();

/** K3-D2 · 29.10.2026 (Koordinator 6494162564) : pose le catalogue du serveur
 *  (noms de `rechte_katalog`). Un droit qui y figure ne se juge QUE par la
 *  table : aucune ligne = personne (« niemand » est un état valide). Liste vide
 *  ou illisible = pas de catalogue : comme avant, un droit absent prend le standard. */
let ROH = { zeilen: null, katalog: null };   // 20-K4 : ce qui a été posé, tel quel (lib/rechte.js le garde dans l'appareil)
export const rechteRoh = () => ROH;
export function setRechteKatalog(rechte) {
  const s = Array.isArray(rechte) ? new Set(rechte.filter((r) => typeof r === "string")) : null;
  ROH = { ...ROH, katalog: s && s.size ? [...s] : null };
  KATALOG = s && s.size ? s : null;
  melden();
  return !!KATALOG;
}

/** Pose la table lue au serveur (lignes { rolle, permission }). Une liste vide
 *  ou illisible n'est PAS une table : on garde le standard du code. */
export function setRechteZeilen(zeilen) {
  if (!Array.isArray(zeilen) || !zeilen.length) { TABELLE = null; ROH = { ...ROH, zeilen: null }; LESUNG_FEHLT = true; melden(); return false; }   // A2-droits-04 : pas de table = le standard d'aujourd'hui, jamais un menu vide
  const m = new Map();
  for (const z of zeilen) {
    const d = z && ROLLE_ZU_DROLE[z.rolle];
    if (!d || typeof z.permission !== "string") continue;
    if (!m.has(z.permission)) m.set(z.permission, new Set());
    m.get(z.permission).add(d);
  }
  TABELLE = m.size ? m : null; LESUNG_FEHLT = !TABELLE;
  ROH = { ...ROH, zeilen: TABELLE ? zeilen : null };
  melden();
  return !!TABELLE;
}
export const rechteGeladen = () => TABELLE !== null;

/** Les profils qui portent ce droit d'après le serveur — ou `null` tant que la
 *  table n'est pas lue, OU que le serveur ne connaît pas encore ce droit
 *  (navigateur déployé avant sa migration) : l'appelant applique alors son
 *  standard. Un droit du catalogue sans ligne a été retiré à TOUTES les rôles
 *  par le propriétaire : `[]`, personne — jamais le standard du code (K3-D2,
 *  29.10.2026 : « es kommt nur zurück, wenn ich es entscheide »). */
export function liveRollen(recht) {
  if (!TABELLE) { if (BEDARF) BEDARF(); return null; }
  const s = TABELLE.get(recht);
  if (s) return [...s];
  return KATALOG && KATALOG.has(recht) ? [] : null;
}

/** Variante à repli : la table si elle est lue, sinon la liste du code. */
export function rechtOderStandard(recht, drole, standardListe) {
  const live = liveRollen(recht);
  const d = String(drole == null ? "" : drole);
  return live ? live.includes(d) : (standardListe || []).includes(d);
}

/** C2-ROLLEN16 · 23.12.2026 — le serveur dira-t-il non ? Vrai seulement si la table est lue et qu'AUCUN des `profile` ne porte
 *  un des `rechte` (ceux que la porte du serveur juge). Table pas lue ou droit inconnu : faux — on ne devine pas, le serveur juge. */
export function serverSagtNein(rechte, profile) {
  if (!TABELLE) return false;
  return rechte.every((r) => { const l = liveRollen(r); return !!l && !profile.some((p) => l.includes(String(p))); });
}
/** Les domaines de paie dont CHAQUE clé est écrite au serveur sous `lohn.write` (app_state_ist_lohn) : `schreiben.<bereich>` seul n'y
 *  suffit pas. Un profil qui n'a que lui (Teamleiter en production) voyait des boutons que le serveur refuse tous. */
export const PAIE_BEREICHE = Object.freeze(["lohn", "buero", "lohn_export"]);
export const paieGesperrt = (bereich, profile) => PAIE_BEREICHE.includes(bereich) && serverSagtNein(["lohn.write"], profile);

export function rechteAbonnieren(fn) { HOERER.add(fn); return () => HOERER.delete(fn); }
/** K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-H1) : un numéro qui change à
 *  chaque pose de la table ou du catalogue — l'instantané de
 *  `useSyncExternalStore(rechteAbonnieren, rechteStand)` (lib/rechteLive.js). */
let STAND = 0;
export const rechteStand = () => STAND;
/** 20-M7 : appelé par `liveRollen` tant que la table n'est pas lue — la session
 *  « Mitarbeiter » (lib/rechte.js) ne lit la table qu'à la première question. */
let BEDARF = null;
export function setRechteBedarf(fn) { BEDARF = typeof fn === "function" ? fn : null; }
/** r3638 TEMPO Folge 3) (01.11.2026) — die schlafende Lesung der « Mitarbeiter »-Sitzung (20-M7)
 *  wecken, OHNE auf die erste Frage zu warten : AuthGate ruft das, wenn das Profil da ist, also
 *  wenn die Daten-Lesungen der Ansicht starten. Gemessen (tempo-messung, mitarbeiter/390) : die
 *  erste Frage kam in JEDEM MA-Start, aber erst nach den Daten — eine Welle mehr vor « bedienbar ».
 *  Dieselbe Lesung, nur parallel zu den Daten ; ohne schlafende Lesung (andere Welt, Tabelle schon
 *  da) tut es nichts. Kein Login-Lesen : vor dem Profil schläft sie weiter. */
export function rechteWecken() { if (TABELLE || !BEDARF) return false; BEDARF(); return true; }
function melden() { STAND++; for (const fn of HOERER) { try { fn(); } catch { /* un abonné ne casse pas les autres */ } } }

/** La table entière (lecture seule) : Map<permission, Set<drole>> ou null. */
export const rechteTabelle = () => TABELLE;

/** La vue est-elle ouvrable par ce profil d'après la table ? `null` = la table
 *  ne dit rien (pas lue, ou droit pas encore semé) : l'appelant garde sa règle. */
export function ansichtOffen(ansicht, drole) {
  const menue = liveRollen("ansicht." + ansicht);
  if (!menue) return !TABELLE && !LESUNG_FEHLT && !rechtOderStandard("sonder.vollzugriff", drole, ["master", "chefin"]) && menueErstNachTabelle() ? false : null;   // A2-droits-04 (AUS rechte:menue_erst_nach_tabelle) : EIN = fermé tant que la table n'est pas lue ; lecture en échec → le standard   /* rollen (39) : l exception de master passe par un DROIT (sonder.vollzugriff), jamais par un nom de rôle ; table pas lue ici → la liste standard ["master"] répond : même comportement */
  if (!menue.includes(drole)) return false;
  return (ANSICHT_BRAUCHT[ansicht] || []).every((p) => { const l = liveRollen(p); return !l || l.includes(drole); });
}

// ============================================================
//  FAUTE-A2-droits-04 (13.11.2026, OUI M1 …6sm4) — LE MENU AVANT LA TABLE.
//  Tant que role_permissions n'est pas lue (premier login sur l'appareil, réseau lent), chaque
//  vue prenait le standard du CODE (celui des migrations, pas celui de la prod) : un QM voyait
//  Lohn, Diagnose … jusqu'à la lecture. C'est un RETRAIT de vue → interrupteur AUS :
//    app_config.read_from["rechte:menue_erst_nach_tabelle"] = "an" → EIN : tant que la table
//    n'est pas lue, `ansichtOffen` dit NON (sauf master ; « Mein Konto » reste, roles.js) ;
//    la lecture ÉCHOUE (sans table gardée) ou rend une table vide → le standard d'aujourd'hui,
//    jamais un menu vide (condition de M1).
//    absent / autre valeur / carte pas encore lue → AUS : comme avant, mot pour mot.
//  Le lecteur de la carte est posé par data/backendFlag.js (ce module n'importe rien d'autre).
//  Fiche : docs/schalter/rechte-menue-erst-nach-tabelle.md. Banc : src/__tests__/m2-a2-droits/a2-droits-04-menue-erst-nach-tabelle.test.js.
// ============================================================
export const MENUE_SCHALTER = "rechte:menue_erst_nach_tabelle";
let MENUE_LESER = null;
let LESUNG_FEHLT = false;
/** Le lecteur de l'interrupteur (nom → vrai si « an »), posé par backendFlag.js ; sans lecteur : AUS. */
export function setMenueSchalterLeser(fn) { MENUE_LESER = typeof fn === "function" ? fn : null; }
export function menueErstNachTabelle() { try { return !!MENUE_LESER && MENUE_LESER(MENUE_SCHALTER) === true; } catch { return false; } }
/** La lecture de la table a échoué (rechte.js) : si aucune table n'est posée, le standard reprend. */
export function rechteLesungFehlt() { if (TABELLE) return false; LESUNG_FEHLT = true; melden(); return true; }
export const rechteLesungGescheitert = () => LESUNG_FEHLT;
