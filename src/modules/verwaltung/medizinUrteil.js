// ============================================================
//  DROITS-FUITES B2 (06.11.2026) — LE OUI / NON DU SERVEUR SUR LES PIÈCES
//  MÉDICALES, POUR QUI NE LES LIT PLUS.
//
//  Décision de Wilfrid (06.11.2026, option 3) : un profil sans
//  `dokumente.medizinisch.select` (Lohn, Einsatzleitung, Teamleiter, QM et les
//  autres profils Dispo) ne reçoit plus aucune pièce médicale de
//  state:verwaltung (migration 20261106120500 : la part « dispo » les retire).
//  La planifiabilité qu'elles commandent se demande au serveur,
//  `planbar_medizinisch` : par personne, date et fonctions, oui / non et un
//  motif court (fehlt / abgelaufen / ungeprueft) — ni type de visite, ni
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
//  Module-feuille : il n'importe que rechteSpeicher.js (feuille) ; le client
//  Supabase se charge à la demande (le banc injecte le sien).
// ============================================================
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

/** Le droit qui ouvre les pièces médicales (role_permissions) et ses
 *  titulaires dans le code (repli quand la table n'est pas lue). */
export const MEDIZIN_RECHT = "dokumente.medizinisch.select";
export const MEDIZIN_RECHT_STANDARD = Object.freeze(["master", "chefin", "verwaltung"]);

/** Le nom générique d'un motif rendu par le serveur — pas de type de visite. */
export const MEDIZIN_NACHWEIS_TEXT = "Pflichtnachweis";
/** Le motif quand la réponse manque (fail-closed). */
export const PRUEFUNG_NICHT_MOEGLICH = "Prüfung nicht möglich";

/** Combien de temps une réponse sert avant d'être redemandée (elle reste lue
 *  pendant qu'on la redemande) ; et l'attente après un échec. */
const FRISCH_MS = 60_000;
const FEHLER_PAUSE_MS = 30_000;

let PROFIL = null;
let RPC = null;                     // (fragen, typSchluessel) => Promise<antworten[]> ; null = supabase.rpc
const CACHE = new Map();            // schlüssel → { urteil, zeit }
const FEHLER = new Map();           // schlüssel → zeit du dernier échec
const OFFEN = new Map();            // schlüssel → { frage, typSchluessel } en attente d'envoi
const UNTERWEGS = new Set();        // promesses en vol
const HOERER = new Set();
let STAND = 0;
let GEPLANT = false;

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

/** Le profil de la session Dispo (posé par la racine à chaque rendu). */
export function medizinProfilSetzen(drole) {
  const p = drole == null || drole === "" ? null : String(drole);
  if (p === PROFIL) return;
  PROFIL = p;
  CACHE.clear(); FEHLER.clear(); OFFEN.clear();
  // posé pendant le rendu de la racine : les abonnés l'apprennent au tour suivant, jamais pendant ce rendu
  Promise.resolve().then(melden);
}
export const medizinProfil = () => PROFIL;

/** Ce profil ne lit-il pas les pièces médicales ? Faux hors session Dispo
 *  (Mitarbeiter, banc sans profil) : le calcul reste local, comme avant. */
export function medizinVerdeckt() {
  if (!PROFIL) return false;
  return !rechtOderStandard(MEDIZIN_RECHT, PROFIL, MEDIZIN_RECHT_STANDARD);
}

/** Le banc (ou un hôte) remplace l'appel réseau ; `null` rétablit Supabase. */
export function medizinRpcSetzen(fn) { RPC = typeof fn === "function" ? fn : null; }

export function medizinAbonnieren(fn) { HOERER.add(fn); return () => HOERER.delete(fn); }
export const medizinStand = () => STAND;
function melden() { STAND += 1; for (const h of [...HOERER]) { try { h(); } catch (e) { console.warn("[medizinUrteil]", e); } } }

/** Remise à zéro (bancs). */
export function medizinZuruecksetzen() {
  PROFIL = null; RPC = null; CACHE.clear(); FEHLER.clear(); OFFEN.clear(); UNTERWEGS.clear(); GEPLANT = false; melden();
}

const schluessel = (maId, datum, funktionen) =>
  `${maId}|${datum}|${funktionen == null ? "*" : [...funktionen].sort().join(",")}`;

/**
 *  La réponse du serveur pour (personne, jour, fonctions), ou `null` si elle
 *  manque — la question part alors (regroupée au prochain tour).
 *  `funktionen` : clés normalisées (verwaltung/logic.js funktionsSchluessel),
 *  ou `null` pour « pour quelqu'un ». `typSchluessel` : id de type → clés.
 */
export function urteilLesen({ maId, datum, funktionen = null, typSchluessel = {} } = {}) {
  const id = String(maId == null ? "" : maId).trim();
  if (!id || !datum) return null;
  const k = schluessel(id, datum, funktionen);
  const c = CACHE.get(k);
  const jetzt = Date.now();
  if (c && jetzt - c.zeit < FRISCH_MS) return c.urteil;
  const f = FEHLER.get(k);
  if (!(f && jetzt - f < FEHLER_PAUSE_MS)) {
    OFFEN.set(k, { frage: { maId: id, datum, funktionen: funktionen == null ? null : [...funktionen] }, typSchluessel });
    planen();
  }
  return c ? c.urteil : null;
}

function planen() {
  if (GEPLANT) return;
  GEPLANT = true;
  Promise.resolve().then(() => { GEPLANT = false; senden(); });
}

async function rufen(fragen, typSchluessel) {
  if (RPC) return RPC(fragen, typSchluessel);
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("planbar_medizinisch", { p_fragen: fragen, p_typ_schluessel: typSchluessel });
  if (error) throw error;
  return data;
}

function senden() {
  if (!OFFEN.size) return null;
  const paket = [...OFFEN.entries()].slice(0, 2000);
  for (const [k] of paket) OFFEN.delete(k);
  const typSchluessel = Object.assign({}, ...paket.map(([, v]) => v.typSchluessel || {}));
  const fragen = paket.map(([, v]) => v.frage);
  const lauf = (async () => {
    try {
      const antworten = await rufen(fragen, typSchluessel);
      const zeit = Date.now();
      paket.forEach(([k], i) => {
        const a = Array.isArray(antworten) ? antworten[i] : null;
        if (a && typeof a.planbar === "boolean") {
          CACHE.set(k, { urteil: Object.freeze({ planbar: a.planbar,
            gruende: Object.freeze((a.gruende || []).map((g) => Object.freeze({ motiv: String(g.motiv || ""),
              funktionen: Object.freeze(Array.isArray(g.funktionen) ? g.funktionen.map(String) : []) }))) }), zeit });
          FEHLER.delete(k);
        } else FEHLER.set(k, zeit);
      });
    } catch (e) {
      console.warn("[medizinUrteil] planbar_medizinisch", e && (e.message || e));
      const zeit = Date.now();
      for (const [k] of paket) FEHLER.set(k, zeit);
    }
    melden();
  })();
  UNTERWEGS.add(lauf);
  lauf.finally(() => UNTERWEGS.delete(lauf));
  if (OFFEN.size) planen();
  return lauf;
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

// ============================================================
//  LA MÊME QUESTION QUE `maPlanbar` (verwaltung/logic.js), QUAND LE DOSSIER
//  REÇU N'A PLUS SES PIÈCES MÉDICALES.
//
//  Les types dont les pièces sont cachées (`serverTyp`) se jugent au serveur ;
//  les autres, par `maPlanbar` lui-même (opt.lokal), comme avant. Le motif du
//  serveur ne nomme ni le type ni l'échéance : « Pflichtnachweis (fehlt |
//  abgelaufen | noch nicht kontrolliert) » et les fonctions fermées. Sans
//  réponse : « Pflichtnachweis (Prüfung nicht möglich) » — jamais planbar.
//  `h` : les fonctions de logic.js (passées par l'appelant : pas de cycle).
// ============================================================
export function maPlanbarVerdeckt(maDokumente, dokumentTypen, funktionen, now, einstellungen, opt, h) {
  const alle = dokumentTypen || [];
  const lokal = h.maPlanbar(maDokumente, alle.filter((t) => !serverTyp(t)), funktionen, now, einstellungen, { lokal: true });
  const med = alle.filter(serverTyp);
  const rel = med.filter((t) => h.istVoraussetzung(t, funktionen));
  if (!rel.length) return lokal;
  const urteil = urteilLesen({ maId: opt && opt.maId, datum: lokalerTag(now),
    funktionen: funktionen == null ? null : h.funktionsSchluessel(funktionen),
    typSchluessel: Object.fromEntries(med.map((t) => [t.id, h.voraussetzungsFunktionen(t)])) });
  const nachweis = { dokumentId: null, typId: null, typName: MEDIZIN_NACHWEIS_TEXT, maskiert: true };
  const extra = urteil
    ? urteil.gruende.map((g) => ({ ...nachweis, motiv: g.motiv, funktionen: [...g.funktionen],
      ...(g.motiv === "fehlt" ? { fehlt: true } : {}), ...(g.motiv === "ungeprueft" ? { pruef: "ungeprueft" } : {}) }))
    : [{ ...nachweis, nichtMoeglich: true, pruef: PRUEFUNG_NICHT_MOEGLICH,
      funktionen: rel.some((t) => !!t.pflicht) ? [] : [...new Set(rel.flatMap((t) => h.betroffeneFunktionen(t, funktionen)))] }];
  const gruende = [...lokal.gruende, ...extra];
  const alleFunktionen = gruende.some((g) => !(g.funktionen || []).length);
  const gesperrteFunktionen = alleFunktionen ? [] : [...new Set(gruende.flatMap((g) => g.funktionen || []))];
  return { planbar: gruende.length === 0, gruende, gesperrteFunktionen, alleFunktionen };
}
