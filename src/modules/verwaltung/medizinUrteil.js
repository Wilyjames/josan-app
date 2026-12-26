// ============================================================
//  DROITS-FUITES B2 (06.11.2026) — LE OUI / NON DU SERVEUR SUR LES PIÈCES
//  MÉDICALES, POUR QUI NE LES LIT PLUS.
//
//  Décision de Proprietaire (06.11.2026, option 3) : un profil sans
//  `dokumente.medizinisch.select` (Lohn, Einsatzleitung, Teamleiter, QM et les
//  autres profils Dispo) ne reçoit plus aucune pièce médicale de
//  state:verwaltung (migration 20261106120500 : la part « dispo » les retire).
//  La planifiabilité qu'elles commandent se demande au serveur,
//  `planbar_medizinisch` : par personne et date, oui / non et des motifs
//  courts (fehlt / abgelaufen / ungeprueft) avec les fonctions fermées — ni type de visite, ni
//  échéance.
//
//  CE MODULE est la mémoire de ces réponses, lue EN SYNCHRONE par
//  `maPlanbar` (verwaltung/logic.js) : une question sans réponse part au
//  serveur (regroupée), et la réponse fait rendre de nouveau la racine Dispo
//  (`useRechteStand(drole)`, lib/rechteLive.js, s'abonne ici).
//
//  FAIL-CLOSED, comme H1/H3 : tant que la réponse manque — en route, refusée,
//  hors ligne — `urteilLesen` rend `null` et `maPlanbar` dit « Prüfung nicht
//  möglich », jamais planbar.
//
//  Module-feuille : il n’importe que des feuilles (rechteSpeicher.js, refusVorab1218.js) ; le client
//  Supabase se charge à la demande (le banc injecte le sien).
// ============================================================
import { rechtOderStandard, serverSagtNein, liveRollen } from "../../lib/rechteSpeicher.js"; import { kontoProfile } from "../../lib/lohnKontoProfile.js";
import { gleicherName } from "../../lib/format.js"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { REGEL, vorabRpc } from "../../lib/refusVorab1218.js";

/** L'identifiant d'une personne pour les appelants qui la tiennent par son NOM
 *  (volets « smart ») : la fiche des Stammdaten d'abord, sinon une de ses
 *  pièces visibles. `null` si rien ne la désigne — la question ne part pas, et
 *  le motif dit « Prüfung nicht möglich » (fail-closed). */
export function maIdVonName(stammdaten, name) {
  // AV-15 (AUDIT-1111) : la règle de schulungPose.js — un nom porté par DEUX fiches ne désigne
  // personne. Sinon le oui/non médical du premier homme jugeait son homonyme ; `null` = fail-closed.
  const gleiche = ((stammdaten && stammdaten.mitarbeiter) || []).filter((m) => m && gleicherName(m.name, name));
  const ma = gleiche.length === 1 ? gleiche[0] : null;
  return ma && ma.id != null && String(ma.id).trim() ? String(ma.id) : null;
}
export const maIdAusDocs = (docs) => {
  const d = (docs || []).find((x) => x && x.mitarbeiterId != null && String(x.mitarbeiterId).trim());
  return d ? String(d.mitarbeiterId) : null;
};

/** Le droit qui ouvre les pièces médicales (role_permissions) ; ses titulaires dans le code (repli
 *  quand la table n'est pas lue) sont la liste passée à rechtOderStandard dans medizinVerdeckt. */
export const MEDIZIN_RECHT = "dokumente.medizinisch.select";

/** Le nom générique d'un motif rendu par le serveur — pas de type de visite. */
export const MEDIZIN_NACHWEIS_TEXT = "Pflichtnachweis";
/** Le motif quand la réponse manque (fail-closed). */
export const PRUEFUNG_NICHT_MOEGLICH = "Prüfung nicht möglich";

/** Combien de temps une réponse sert avant d'être redemandée (elle reste lue
 *  pendant qu'on la redemande) ; et l'attente après un échec. */
const FRISCH_MS = 60_000;
const FEHLER_PAUSE_MS = 30_000;

let PROFIL = null;
let RPC = null;                     // (fragen) => Promise<antworten[]> ; null = supabase.rpc
const CACHE = new Map();            // schlüssel → { urteil, zeit }
const FEHLER = new Map();           // schlüssel → zeit du dernier échec
const OFFEN = new Map();            // schlüssel → frage en attente d'envoi
const UNTERWEGS = new Set();        // promesses en vol
const IM_FLUG = new Set();          // schlüssel envoyés, sans réponse encore
const HOERER = new Set();
let STAND = 0;
let GEPLANT = false;
let SERVER_URTEIL = false;         // medizinVorfragen : le oui / non est là pour les personnes et les jours demandés

const tag2 = (n) => String(n).padStart(2, "0");
/** Le jour local d'une date (comme `tageBis` : minuit local de `now`). */
export function lokalerTag(now) {
  const d = new Date(now);
  if (isNaN(d)) return null;
  return `${d.getFullYear()}-${tag2(d.getMonth() + 1)}-${tag2(d.getDate())}`;
}

/** Un type dont les pièces sont cachées à ce profil : médical, ou sans
 *  catégorie (même règle que app_state_verwaltung_med_ids, serveur). */
export const serverTyp = (t) => !!t && (!String(t.kategorie == null ? "" : t.kategorie).trim() || t.kategorie === "medizinisch");

/** Le profil de la session Dispo (posé par la racine à chaque rendu). `serverFragen` : posé par le seul moteur du Planspiel (24.12., A4). Avec « alles lesen »
 *  le serveur répond oui / non à tout le bureau (20261223149100), alors que la table des droits dirait non : la question part, le serveur juge. */
export function medizinProfilSetzen(drole, { serverFragen = null } = {}) {
  SERVER_FRAGEN = typeof serverFragen === "function" ? serverFragen : null;
  const p = drole == null || drole === "" ? null : String(drole);
  if (p === PROFIL) return;
  PROFIL = p; SERVER_URTEIL = false;
  CACHE.clear(); FEHLER.clear(); OFFEN.clear(); IM_FLUG.clear(); VERWEIGERT = false;
  // posé pendant le rendu de la racine : les abonnés l'apprennent au tour suivant, jamais pendant ce rendu
  Promise.resolve().then(melden);
}
export const medizinProfil = () => PROFIL;

/** Ce profil ne lit-il pas les pièces médicales ? Faux hors session Dispo
 *  (Mitarbeiter, banc sans profil) : le calcul reste local, comme avant. */
export function medizinVerdeckt() {
  if (!PROFIL) return false;
  return !rechtOderStandard(MEDIZIN_RECHT, PROFIL, ["master", "chefin", "verwaltung"]);
}

/** R6/R8 (23.12.2026) : qui peut DEMANDER le oui / non — la liste même de planbar_medizinisch_berechtigt (20261106120500). */
const FRAGE_RECHTE = ["plan.anlegen", "schreiben.plan", "lohn.write", "schreiben.lohn", "sonder.lohnsperren_baustelle", MEDIZIN_RECHT];
let SERVER_FRAGEN = null; const fragtServer = () => { try { return !!SERVER_FRAGEN && SERVER_FRAGEN() === true; } catch { return false; } };
let VERWEIGERT = false;             // le serveur a répondu « pas le droit » à ce profil
/** Ce profil n'aura JAMAIS de réponse : la table des droits lue le dit, ou le serveur l'a dit. Alors on ne demande plus. */
export function medizinGesperrt() {
  if (!medizinVerdeckt()) return false;
  if (VERWEIGERT) return true;
  const live = FRAGE_RECHTE.map(liveRollen);
  return live.every(Array.isArray) && !live.some((l) => l.includes(PROFIL)) && !fragtServer();
}
/** Pourquoi un jugement manque encore : « gesperrt » (jamais lisible), « laedt » (en route), « fehler » ; null = rien ne manque. */
export const medizinLage = () => (!medizinVerdeckt() ? null : medizinGesperrt() ? "gesperrt" : medizinOffen() ? "laedt" : FEHLER.size ? "fehler" : null);

/** Le banc (ou un hôte) remplace l'appel réseau ; `null` rétablit Supabase. */
export function medizinRpcSetzen(fn) { RPC = typeof fn === "function" ? fn : null; }

export function medizinAbonnieren(fn) { HOERER.add(fn); return () => HOERER.delete(fn); }
export const medizinStand = () => STAND;
function melden() { STAND += 1; for (const h of [...HOERER]) { try { h(); } catch (e) { console.warn("[medizinUrteil]", e); } } }

/** Remise à zéro (bancs). */
export function medizinZuruecksetzen() {
  PROFIL = null; SERVER_FRAGEN = null; SERVER_URTEIL = false; RPC = null; VERWEIGERT = false; CACHE.clear(); FEHLER.clear(); OFFEN.clear(); UNTERWEGS.clear(); IM_FLUG.clear(); GEPLANT = false; melden();
}

/** L'horizon que le serveur accepte (planbar_medizinisch_fenster) : la paie du
 *  mois précédent — aujourd'hui − 45 j, ou le 1er du mois précédent s'il est
 *  plus loin — jusqu'à + 62 j, en jours de BERLIN comme lui. Le client garde un
 *  jour de marge sur − 45 et + 62 ; jamais sur le 1er du mois précédent (Z4,
 *  23.12.2026 : qui avait travaillé ce jour-là restait « Prüfung nicht möglich »
 *  chez le Lohn, sans que la question parte). Hors de l'horizon elle ne part pas. */
export function medizinFenster(jetzt = new Date()) {
  const heute = berlinTag(jetzt), [j, m] = heute.split("-").map(Number);
  const erster = `${m === 1 ? j - 1 : j}-${tag2(m === 1 ? 12 : m - 1)}-01`, unten = berlinTagPlus(heute, -44);
  return { von: unten < erster ? unten : erster, bis: berlinTagPlus(heute, 61) };
}

const schluessel = (maId, datum) => `${maId}|${datum}`;   // tour 3 : le régime est celui de la maison, fixé au serveur

/**
 *  La réponse du serveur pour (personne, jour) — TOUS les motifs de
 *  la personne ce jour-là, chacun avec les fonctions qu'il ferme (clés
 *  calculées au serveur) ; l'appelant garde ceux de SES fonctions.
 *  Rend `{ urteil, stand }` : stand = "da" | "offen" (question en route) |
 *  "fehler" (refus, hors ligne) | "ausserhalb" (hors de l'horizon, jamais
 *  envoyée) | "ohne" (sans personne). `urteil` est `null` sauf pour "da" (ou
 *  une réponse ancienne gardée pendant qu'on la redemande).
 */
export function urteilLesen({ maId, datum } = {}) {
  const id = String(maId == null ? "" : maId).trim();
  if (!id || !datum) return { urteil: null, stand: "ohne" };
  if (medizinGesperrt()) return { urteil: null, stand: "fehler" };
  const f = medizinFenster();
  if (datum < f.von || datum > f.bis) return { urteil: null, stand: "ausserhalb" };
  const k = schluessel(id, datum);
  const c = CACHE.get(k);
  const jetzt = Date.now();
  if (c && jetzt - c.zeit < FRISCH_MS) return { urteil: c.urteil, stand: "da" };
  const e = FEHLER.get(k);
  if (!(e && jetzt - e < FEHLER_PAUSE_MS)) {
    if (!IM_FLUG.has(k)) { OFFEN.set(k, { maId: id, datum }); planen(); }
    return { urteil: c ? c.urteil : null, stand: c ? "da" : "offen" };
  }
  return { urteil: c ? c.urteil : null, stand: c ? "da" : "fehler" };
}

/** Des questions restent-elles sans réponse ? (l'écran dit « wird geprüft ») */
export const medizinOffen = () => OFFEN.size > 0 || IM_FLUG.size > 0 || GEPLANT;

function planen() {
  if (GEPLANT) return;
  GEPLANT = true;
  Promise.resolve().then(() => { GEPLANT = false; senden(); });
}

/** C2-ROLLEN16 · 23.12.2026 — la liste de planbar_medizinisch_berechtigt() : sans un de ces droits le serveur répond 403 à chaque
 *  ouverture du plan (LN-Management, Material …). La question n'est alors pas envoyée ; l'écran dit la même chose qu'avant. */
export const MEDIZIN_FRAGE_RECHTE = Object.freeze(["plan.anlegen", "schreiben.plan", "lohn.write", "schreiben.lohn", "sonder.lohnsperren_baustelle", MEDIZIN_RECHT]);

async function rufen(fragen) {
  if (PROFIL && !fragtServer() && serverSagtNein(MEDIZIN_FRAGE_RECHTE, kontoProfile(PROFIL))) return null;
  if (RPC) return RPC(fragen);
  const { supabase } = await import("../../supabase.js");
  // C2-PROFILE13 (23.12.) : sans aucun des droits que lit le serveur, la question ne part plus (même refus 42501, sans l'appel)
  const { data, error } = await vorabRpc("planbar_medizinisch", REGEL.PLANBAR_MEDIZIN, () => supabase.rpc("planbar_medizinisch", { p_fragen: fragen }));
  if (error) throw error;
  return data;
}

/** SRV2 (23.12.2026) : 500 questions par demande, une demande APRÈS l'autre. Hier jusqu'à 2 000 d'un coup, et le reste au même instant : l'Einsatzleitung
 *  et le Lohn dépassaient le délai du serveur, et TOUTES les personnes restaient « Prüfung nicht möglich ». Les réponses
 *  s'affichent au fur et à mesure si c'est long (une fois par seconde au plus), sinon en une fois à la fin. */
export const MEDIZIN_PAKET = 500;

function senden() {
  if (!OFFEN.size) return null;
  const alle = [...OFFEN.entries()], profil = PROFIL;
  for (const [k] of alle) { OFFEN.delete(k); IM_FLUG.add(k); }   // en route : la même question ne repart pas, même si son paquet attend son tour
  const lauf = (async () => {
    let gesperrt = false, gemeldet = Date.now();
    for (let i = 0; i < alle.length; i += MEDIZIN_PAKET) {
      const paket = alle.slice(i, i + MEDIZIN_PAKET);
      if (PROFIL !== profil) break;                              // un autre compte : ses questions à lui repartiront ; celles-ci n'ont plus de destinataire
      if (gesperrt) { const zeit = Date.now(); for (const [k] of paket) { FEHLER.set(k, zeit); IM_FLUG.delete(k); } continue; }
      gesperrt = await paketSenden(paket, profil);
      if (Date.now() - gemeldet >= 1000 && i + MEDIZIN_PAKET < alle.length) { gemeldet = Date.now(); melden(); }
    }
    melden();
  })();
  UNTERWEGS.add(lauf);
  lauf.finally(() => UNTERWEGS.delete(lauf));
  return lauf;
}

/** Un paquet : ses réponses rangées, ou son échec. → true : le serveur refuse ce compte (42501), les paquets suivants ne partent pas. */
async function paketSenden(paket, profil) {
  let gesperrt = false;
  try {
    const antworten = await rufen(paket.map(([, v]) => v));
    if (PROFIL !== profil) return false;                         // le compte a changé pendant la réponse : jamais la réponse de l'un chez l'autre
    const zeit = Date.now();
    paket.forEach(([k], i) => {
      const a = Array.isArray(antworten) ? antworten[i] : null;
      if (a && typeof a.planbar === "boolean") {
        CACHE.set(k, { urteil: Object.freeze({ planbar: a.planbar,
          gruende: Object.freeze((a.gruende || []).map((g) => Object.freeze({ motiv: String(g.motiv || ""),
            funktionen: Object.freeze(Array.isArray(g.funktionen) ? g.funktionen.map(String) : []),
            // Hotfix Sperre 10.11.2026 : `ausser` (migration 20261110111100) — les fonctions que ce motif Pflicht NE ferme PAS
            ...(Array.isArray(g.ausser) && g.ausser.length ? { ausser: Object.freeze(g.ausser.map(String)) } : {}) }))) }), zeit });
        FEHLER.delete(k);
      } else FEHLER.set(k, zeit);
    });
  } catch (e) {
    console.warn("[medizinUrteil] planbar_medizinisch", e && (e.message || e));
    if (PROFIL !== profil) return false;
    const zeit = Date.now(); if (e && String(e.code) === "42501") { VERWEIGERT = true; gesperrt = true; }
    for (const [k] of paket) FEHLER.set(k, zeit);
  } finally {
    if (PROFIL === profil) for (const [k] of paket) IM_FLUG.delete(k);
  }
  return gesperrt;
}

/** Attend que les questions posées jusqu'ici aient leur réponse (ou leur
 *  échec) — pour les portes asynchrones (paie) qui jugent puis écrivent. */
export async function medizinAbwarten() {
  for (let i = 0; i < 5 && (OFFEN.size || UNTERWEGS.size || GEPLANT); i += 1) {
    if (OFFEN.size && !GEPLANT) senden();
    await Promise.resolve();
    await Promise.all([...UNTERWEGS]);
  }
}

/** C2-PROFILE13 (23.12.2026) — demander d'avance (personnes × jours), pour qui calcule sans écran (moteur du Planspiel).
 *  → true : ce profil lit les pièces lui-même, ou CHAQUE question a sa réponse. Sinon false : le dossier reste « nicht gelesen ». */
export async function medizinVorfragen(fragen) {
  if (!medizinVerdeckt()) return true;
  const l = (Array.isArray(fragen) ? fragen : []).filter((f) => urteilLesen(f).stand !== "ausserhalb");
  await medizinAbwarten();
  SERVER_URTEIL = l.length > 0 && l.every((f) => !!urteilLesen(f).urteil);
  return SERVER_URTEIL;
}
export const medizinServerUrteil = () => SERVER_URTEIL;
/** 26.12.2026 : die Antworten für einen Rechner nebenan (besterPlan/rechnen.worker.js), der selbst nichts fragt. Eine fehlende bleibt « Prüfung nicht möglich ». */
export const medizinAntworten = () => [...CACHE].map(([k, c]) => [k, c.urteil]);
export function medizinAntwortenSetzen(liste) { RPC = () => Promise.resolve(null); const zeit = Date.now(); for (const [k, urteil] of liste) CACHE.set(k, { urteil, zeit }); }

/** Juger APRÈS les réponses (tour 2, ⑦) : un calcul synchrone qui pose des
 *  questions (proposition de semaine, assistant, porte de paie) se joue une
 *  première fois pour les poser, on attend, puis il se rejoue et c'est ce
 *  second résultat qui compte. Hors profil masqué : une seule fois. */
export async function medizinVorab(fn) {
  if (!medizinVerdeckt()) return fn();
  const erst = fn(); if (!medizinOffen() && !UNTERWEGS.size) return erst;   // rien demandé : déjà jugé
  await medizinAbwarten();
  return fn();
}

// ============================================================
//  LA MÊME QUESTION QUE `maPlanbar` (verwaltung/logic.js), QUAND LE DOSSIER
//  REÇU N'A PLUS SES PIÈCES MÉDICALES.
//
//  Les types dont les pièces sont cachées (`serverTyp`) se jugent au serveur ;
//  les autres, par `maPlanbar` lui-même (opt.lokal), comme avant. La question
//  part par (personne, jour, régime) : le serveur rend TOUS les motifs de ce
//  jour, chacun avec les fonctions qu'il ferme (clés calculées chez lui, tour 2
//  ③a) ; on garde ceux des fonctions demandées — c'est `istVoraussetzung` /
//  `betroffeneFunktionen` appliqués à sa réponse (un Pflicht ferme tout et ne
//  nomme rien). Le motif ne nomme ni le type ni l'échéance : « Pflichtnachweis
//  (fehlt | abgelaufen | noch nicht kontrolliert) ». Sans réponse :
//  « Pflichtnachweis (wird geprüft) » tant qu'elle est en route, « (Prüfung
//  nicht möglich) » si elle manque — jamais planbar.
//  `h` : les fonctions de logic.js (passées par l'appelant : pas de cycle).
// ============================================================
export const WIRD_GEPRUEFT = "wird geprüft";

export function maPlanbarVerdeckt(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt, h) {
  const alle = dokumentTypen || [];
  const lokal = h.maPlanbar(maDokumente, alle.filter((t) => !serverTyp(t)), funktionen, now, einstellungen, { lokal: true });
  const rel = alle.filter(serverTyp).filter((t) => h.istVoraussetzung(t, funktionen));
  if (!rel.length) return lokal;
  const { urteil, stand } = urteilLesen({ maId: opt && opt.maId, datum: lokalerTag(now) });   // le régime : celui de la maison, au serveur (tour 3)
  const nachweis = { dokumentId: null, typId: null, typName: MEDIZIN_NACHWEIS_TEXT, maskiert: true };
  let extra;
  if (urteil) {
    const keys = funktionen == null ? null : h.funktionsSchluessel(funktionen);
    const gesehen = new Set();
    extra = [];
    for (const g of urteil.gruende) {
      // Hotfix Sperre 10.11.2026 (ordre du propriétaire) : un motif Pflicht qui porte `ausser` (Bahnarzt, Psycho) ne ferme
      // pas ces fonctions-là (Helfer, BAE, SAS). Fonctions demandées toutes exemptées : le motif tombe ; sinon il NOMME
      // les autres. Sans `ausser` (serveur d'avant la migration), ou question « pour quelqu'un » (fonctions absentes) : il ferme tout.
      const aKeys = keys && !keys.length && h.ausnahmeSchluessel ? h.ausnahmeSchluessel(funktionen) : keys;   // LOT I (11.11.2026) : sans fonction, l'homme se lit Helfer POUR `ausser` seulement
      const aus = !g.funktionen.length && aKeys && aKeys.length && g.ausser && g.ausser.length ? g.ausser : null; const rest = aus ? aKeys.filter((k) => !aus.includes(k)) : null;
      if (aus && !rest.length) continue;                        // Helfer / BAE / SAS seulement : ce Pflicht ne les ferme pas
      const fn = aus ? rest : !g.funktionen.length ? [] : (keys == null ? [...g.funktionen] : g.funktionen.filter((k) => keys.includes(k)));
      if (g.funktionen.length && !fn.length) continue;          // ce motif ne touche pas ces fonctions
      const sig = `${g.motiv}|${fn.join(",")}`;
      if (gesehen.has(sig)) continue;
      gesehen.add(sig);
      extra.push({ ...nachweis, motiv: g.motiv, funktionen: fn,
        ...(g.motiv === "fehlt" ? { fehlt: true } : {}), ...(g.motiv === "ungeprueft" ? { pruef: "ungeprueft" } : {}) });
    }
  } else {
    extra = [{ ...nachweis, nichtMoeglich: true, ...(stand === "offen" ? { ausstehend: true } : {}),
      pruef: stand === "offen" ? WIRD_GEPRUEFT : PRUEFUNG_NICHT_MOEGLICH,
      // Hotfix Sperre 10.11.2026 : un Pflicht exempté (Bahnarzt, Psycho) ne ferme que les fonctions qu'il nomme
      funktionen: rel.some((t) => !!t.pflicht && !h.betroffeneFunktionen(t, funktionen).length) ? [] : [...new Set(rel.flatMap((t) => h.betroffeneFunktionen(t, funktionen)))] }];
  }
  const gruende = [...lokal.gruende, ...extra];
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  const gesperrteFunktionen = alleFunktionen ? [] : [...new Set(gruende.flatMap((g) => g.funktionen || []))];
  return { planbar: gruende.length === 0, gruende, gesperrteFunktionen, alleFunktionen, ...(lokal.hinweise ? { hinweise: lokal.hinweise } : {}) };   // HOTFIX PLANSPERRE 11.11.2026 : les Hinweise des types jugés ici (jamais un serverTyp)
}

// M2 (C4-ABNAHME-3, 23.12.2026) — CE QUE CE PROFIL NE LIT PAS, IL NE LE JUGE PAS. Le serveur lui retire les pièces médicales mais lui laisse
// les types : tout calcul « exigé − présent » disait « fehlt » pour chacun, et le publiait pour tous les profils.
/** Les types que le poste peut juger avec les pièces reçues. Avec le droit (ou hors session Dispo) : la liste même. */
export const beurteilbareTypen = (typen) => (Array.isArray(typen) && medizinVerdeckt() ? typen.filter((t) => !serverTyp(t)) : typen);
/** COORD4, 24.12.2026 (Wochenplan : 58 « Konflikte » au lieu de 8 pour sept profils) : « pas de réponse » n'est pas un conflit. Les motifs SÛRS d'un
 *  refus ; ce qui n'a pas pu être vérifié n'entre dans aucun compte et se dit par UNE phrase (`nachweiseOffenText`). La porte, elle, reste fermée. */
export const sichereGruende = (gruende) => (Array.isArray(gruende) ? gruende.filter((g) => g && !g.nichtMoeglich) : []);
/** La réponse de la porte POUR L'AFFICHAGE d'une personne déjà au plan : sans motif sûr, rien à dire. Jamais pour décider. */
export const nurSicher = (u) => { const alle = (u && u.gruende) || [], g = sichereGruende(alle); return g.length === alle.length ? u : { ...u, gruende: g, erlaubt: !g.length }; };
/** `nichtPlanbar` réduit à ce qui est jugé : `{ liste, offen }`, offen = les personnes dont une réponse manque. */
export function nurGeurteilt(liste) {
  const l = Array.isArray(liste) ? liste : [], offen = l.filter((x) => (x.gruende || []).some((g) => g && g.nichtMoeglich)).length;
  if (!offen) return { liste: l, offen: 0 };
  return { offen, liste: l.map((x) => {
    const g = sichereGruende(x.gruende); if (g.length === (x.gruende || []).length) return x; if (!g.length) return null;
    const alle = g.some((y) => !(y.funktionen || []).length); return { ...x, gruende: g, alleFunktionen: alle, gesperrteFunktionen: alle ? [] : [...new Set(g.flatMap((y) => y.funktionen || []))] };
  }).filter(Boolean) };
}
export const nachweiseOffenText = (lage = medizinLage()) => (lage === "gesperrt" ? "Pflichtnachweise: nur für Einsatzleitung und Verwaltung" : lage === "laedt" ? "Pflichtnachweise: werden geprüft" : "Pflichtnachweise: nicht gelesen");
/** `liste` : ce que rend `nichtPlanbar`. Une seule personne sans réponse (en route, refusée, tombée) : le nombre n'est pas mesuré → `undefined`, jamais « alle ». */
export const nurBeantwortet = (liste) => (Array.isArray(liste) && liste.some((x) => x && (x.gruende || []).some((g) => g && g.nichtMoeglich)) ? undefined : liste);
