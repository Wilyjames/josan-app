// ============================================================
//  C25 (18.12.2026) — ERREURS SERVEUR : une LECTURE que le serveur refuserait (42501) ne part plus.
//  Clé `fix:refus_vorab_1218` (fiche docs/schalter/fix-refus-vorab-1218.md), AUS par défaut : AUS = l'appel d'hier, à
//  l'octet, rien n'est retenu.
//  Journaux prod (17–18.12) : bautagebuch_liste 15×, ma_chat_{umfragen,status,termine}_lesen 2× chacun,
//  netz_eskalation_lesen / netz_zwilling_verlauf / netz_profil_verteilung_lesen 1× chacun — tous 403/42501.
//  Les règles sont CELLES DU SERVEUR, relues sur ce que le client sait déjà (aucune lecture de plus) :
//   · LEITUNG (tagesbericht_konto = 'leitung' : hat_recht_fuer(ich, 'sonder.vollzugriff'), 20261124210000) :
//     un profil du compte (drole + droles) porte « sonder.vollzugriff » dans la table vivante des droits ;
//   · BAUTAGEBUCH (bautagebuch_wer = 'buero' : bautagebuch_an ET hat_recht_fuer(ich, 'baustellen.write'),
//     20261113432760) : la règle de projekte/behinderungKandidaten.js#bautagebuchDarf (N2 13.12), sur les mêmes sources ;
//   · MA_KONTO (team_ma_konto : role mitarbeiter, 20261108203000) : la session est celle d'un Mitarbeiter (drole ou
//     rolle « mitarbeiter », la forme que pose App.jsx — même lecture que freigabe1216.js#maSitzung).
//  « Non » SEULEMENT quand on le sait (table des droits lue, acteur connu) ; sinon l'appel part, le serveur juge.
//  Filet : un refus 42501 d'une de ces lectures est retenu pour la session ; elle n'est plus relancée.
//  À la place de l'appel : le MÊME refus que le serveur (code 42501, « Nicht freigegeben. ») — chaque appelant le
//  traite déjà comme un refus ([] , null, « Dafür fehlt die Berechtigung. ») : l'écran ne change pas.
//  Lectures synchrones de modules purs : clé AUS, l'appel part au même tour qu'hier (aucune attente ajoutée).
// ============================================================
import { readFromKarte } from "./schalterKarte.js";
import { liveRollen, rechteGeladen } from "./rechteSpeicher.js";
import { verlaufAkteur } from "./akteurKarte.js";

export const REFUS_VORAB_SCHALTER = "fix:refus_vorab_1218";
export const VORAB_TEXT = "Nicht freigegeben.";
export const BAUTAGEBUCH_KARTE = "doku:bautagebuch";   // bautagebuch_an (20261113432760) : read_from « doku:bautagebuch » = "an"

const ABGELEHNT = new Set();
let quellenBanc = null;

/** Bancs seulement : { an, geladen, rollen(recht), akteur, karte } injectés (ou { bautagebuch } pour forcer cette règle) ;
 *  null = les vrais. Vide la mémoire des refus. */
export function _refusVorabSetzen(q = null) { quellenBanc = q && typeof q === "object" ? q : null; ABGELEHNT.clear(); }

// Modules purs (aucun réseau, aucun magasin) : la carte des clés que backendFlag.js pose (schalterKarte.js), la table
// vivante des droits (rechteSpeicher.js), l'acteur courant (akteurKarte.js). Lus de façon synchrone.
const ECHT = Object.freeze({ an: () => readFromKarte()[REFUS_VORAB_SCHALTER] === "an", geladen: rechteGeladen, rollen: liveRollen,
  akteur: verlaufAkteur, karte: readFromKarte });
const quellen = () => quellenBanc || ECHT;

const profileVon = (a) => [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].map((x) => (x == null ? "" : String(x))).filter(Boolean);
const maSitzung = (a) => !!a && (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter");

/** Un droit de la table vivante porté par un profil du compte : true / false ; null = on ne sait pas. */
function recht(q, name) {
  if (!q.geladen()) return null;
  const r = q.rollen(name); const a = q.akteur();
  if (!Array.isArray(r) || !a || !a.drole) return null;
  return profileVon(a).some((d) => r.includes(d));
}

/** Les règles (même nom que la garde serveur). Chacune rend true / false / null (inconnu). */
export const REGEL = Object.freeze({
  LEITUNG: (q) => recht(q, "sonder.vollzugriff"),
  // même règle que projekte/behinderungKandidaten.js#bautagebuchDarf (N2 13.12), relue ici sur les mêmes sources
  BAUTAGEBUCH: (q) => {
    if (typeof q.bautagebuch === "function") return q.bautagebuch();
    const k = q.karte();
    if (k && typeof k === "object" && Object.keys(k).length && k[BAUTAGEBUCH_KARTE] !== "an") return false;   // carte lue, module éteint
    return recht(q, "baustellen.write");
  },
  MA_KONTO: (q) => { const a = q.akteur(); return a ? maSitzung(a) : null; },
});

const vorabFehler = () => Object.assign(new Error(VORAB_TEXT), { code: "42501", vorab: true });

/** Avant l'appel, SANS attente : lève le refus si la clé est AN et que la règle dit non (ou qu'un refus a été
 *  retenu). → an (bool). Clé AUS : rend false tout de suite (l'appel d'hier part au même tour). */
function pruefen(name, regel) {
  const q = quellen();
  let an = false;
  try { an = q.an() === true; } catch { an = false; }
  if (!an) return false;
  if (ABGELEHNT.has(name)) throw vorabFehler();
  let ja = null;
  try { ja = regel(q); } catch { ja = null; }
  if (ja === false) throw vorabFehler();
  return true;
}

/** Forme « lève » : `ruf()` lève l'erreur du serveur (code 42501). */
export function vorabRuf(name, regel, ruf) {
  let an = false;
  try { an = pruefen(name, regel); } catch (e) { return Promise.reject(e); }
  if (!an) return ruf();   // AUS (ou clé illisible) : la promesse d'hier, telle quelle
  return Promise.resolve(ruf()).catch((e) => { if (e && String(e.code) === "42501") ABGELEHNT.add(name); throw e; });
}

/** Forme « supabase » : `ruf()` = `s.rpc(name, args)`, qui rend { data, error } ; le refus vorab a la même forme. */
export function vorabRpc(name, regel, ruf) {
  let an = false;
  try { an = pruefen(name, regel); } catch (e) { return Promise.resolve({ data: null, error: { code: "42501", message: e.message } }); }
  if (!an) return ruf();   // AUS : l'appel d'hier, tel quel
  return Promise.resolve(ruf()).then((res) => { if (res && res.error && String(res.error.code) === "42501") ABGELEHNT.add(name); return res; });
}
