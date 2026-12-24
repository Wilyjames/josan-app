// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — COMPTES MITARBEITER SANS FICHE, DOUBLES, FICHES SANS ACCÈS.
//
//  Plainte de la propriétaire : des comptes Mitarbeiter ne tiennent à aucune fiche (sans
//  nom, ne reçoivent pas leurs Schichten). Les comptes de test sont à ignorer.
//
//  LA RÈGLE DE L'APP, UNE SEULE : un compte tient à la fiche que `eigeneAkte` lui donne
//  (lib/profil-laden.js — mitarbeiter_id = id d'une fiche vivante, sinon l'e-mail). C'est
//  elle qui donne le nom et la vue des Schichten (maStartZiel). Tout ce module la lit, rien
//  d'autre : ni `mitarbeiter_uuid` (G11 d'hier le lisait, et signalait à tort les comptes
//  reliés par source_key et les doubles), ni une règle à soi.
//
//  LA RÈGLE DU COMPTE DE TEST, écrite ICI une seule fois (`istTestkonto`) : adresse au
//  domaine de test ET jamais connecté. Il ne compte nulle part dans ces décomptes.
//
//  CLÉ `verwaltung:konten_hotfix_1213` (AUS par défaut) : AUS = l'écran d'hier, à l'octet.
//  Écran : KontenPruefung.jsx · Serveur : 20261213680000_konten_hotfix_akte_verknuepfen.sql
//  Fiche : docs/schalter/verwaltung-konten-hotfix-1213.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";   // le lecteur pur de la carte (backendFlag y pose le sien : mêmes valeurs)
import { eigeneAkte } from "../../lib/profil-laden.js";
import { TESTKONTO_DOMAENE } from "../chat/alleTestkonto.js"; import { stammFehlt } from "../../lib/quellenGelesen1223.js";

export const KONTEN_HOTFIX_1213 = "verwaltung:konten_hotfix_1213";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function kontenHotfixAn() { try { return schalterAn(KONTEN_HOTFIX_1213) === true; } catch { return false; } }

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (x) => (Array.isArray(x) ? x : []);

/** Jamais connecté : l'administration reçoit `last_sign_in_at` ; sinon la liste ne dit que
 *  `confirmed` (premier lien jamais ouvert). */
export function nieAngemeldet(p) {
  if (!p) return true;
  if (Object.prototype.hasOwnProperty.call(p, "last_sign_in_at")) return !p.last_sign_in_at;
  return !p.confirmed;
}

/** LA règle du compte de test (une seule copie) : domaine de test ET jamais connecté. */
export function istTestkonto(p) {
  return !!p && txt(p.email).toLowerCase().endsWith(TESTKONTO_DOMAENE) && nieAngemeldet(p);
}

/** La fiche que l'APP donne à ce compte — `eigeneAkte`, telle quelle. `null` = aucune. */
export function appAkte(p, mitarbeiter) {
  if (!p) return null;
  return eigeneAkte({ mitarbeiterId: p.mitarbeiter_id ?? null, email: p.email || "", mitarbeiter: liste(mitarbeiter) });
}

/** G11 sous la clé : le compte Mitarbeiter que l'app ne relie VRAIMENT à aucune fiche. */
export const appNichtVerknuepft = (a, mitarbeiter) => !!(a && a.role === "mitarbeiter" && !appAkte(a, mitarbeiter));

const aktiv = (p) => p && p.aktiv !== false;
/** Fiche active : ni désactivée ni sortie (Austritt passé, Europe/Berlin : `heute` vient de heuteIso()). */
export function ficheAktiv(m, heute) {
  if (!m || m.aktiv === false) return false;
  const aus = txt(m.austritt);
  return !(/^\d{4}-\d{2}-\d{2}$/.test(aus) && heute && aus < heute);
}

/** Le tableau de contrôle des comptes.
 *  @returns {{verwaist:object[], doppelt:{akte:{id,name},konten:object[]}[], zweitkonto:Map<string,{id,name}>,
 *            ohneZugang:object[], freieAkten:object[]}} */
export function kontenPruefung({ konten, mitarbeiter, heute = "" } = {}) {
  if (stammFehlt(mitarbeiter)) return null;   // 24.12.2026 : ohne gelesene Personalakten wäre jedes Konto « ohne Akte » (mit dem Knopf Deaktivieren)
  const ma = liste(mitarbeiter).filter((m) => m && txt(m.id) && txt(m.name));
  const alle = liste(konten).filter(Boolean);
  const echte = alle.filter((p) => !istTestkonto(p));
  const akteVon = new Map(alle.map((p) => [p, appAkte(p, ma)]));

  // 1) compte Mitarbeiter actif que l'app ne relie à aucune fiche
  const verwaist = echte.filter((p) => p.role === "mitarbeiter" && aktiv(p) && !akteVon.get(p));

  // 3) deux comptes Mitarbeiter actifs sur la même fiche
  const jeAkte = new Map();
  for (const p of echte) {
    const a = akteVon.get(p);
    if (!a || p.role !== "mitarbeiter" || !aktiv(p)) continue;
    if (!jeAkte.has(a.id)) jeAkte.set(a.id, { akte: a, konten: [] });
    jeAkte.get(a.id).konten.push(p);
  }
  const doppelt = [...jeAkte.values()].filter((g) => g.konten.length > 1)
    .sort((x, y) => x.akte.name.localeCompare(y.akte.name, "de"));
  const zweitkonto = new Map();
  for (const g of doppelt) for (const p of g.konten) zweitkonto.set(txt(p.id) || txt(p.email), g.akte);

  // 4) fiches actives sans aucun compte (tout rôle, actif ou non ; les comptes de test ne comptent pas)
  const belegtEcht = new Set(echte.map((p) => akteVon.get(p)).filter(Boolean).map((a) => a.id));
  const ohneZugang = ma.filter((m) => ficheAktiv(m, heute) && !belegtEcht.has(txt(m.id)))
    .sort((x, y) => txt(x.name).localeCompare(txt(y.name), "de"));

  // le choix de « Mit Akte verknüpfen » : fiches actives qu'AUCUN compte ne tient (le serveur refuse les autres)
  const belegtAlle = new Set(alle.map((p) => akteVon.get(p)).filter(Boolean).map((a) => a.id));
  const freieAkten = ma.filter((m) => ficheAktiv(m, heute) && !belegtAlle.has(txt(m.id)))
    .sort((x, y) => txt(x.name).localeCompare(txt(y.name), "de"));

  return { verwaist, doppelt, zweitkonto, ohneZugang, freieAkten };
}

/** La recherche de la liste de choix : nom, e-mail, Personalnummer — casse et accents indifférents. */
const flach = (s) => txt(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
export function aktenSuchen(akten, suche) {
  const s = flach(suche);
  if (!s) return liste(akten);
  const teile = s.split(/\s+/).filter(Boolean);
  return liste(akten).filter((m) => {
    const heu = flach([m.name, m.email, m.personalnr].filter(Boolean).join(" "));
    return teile.every((t) => heu.includes(t));
  });
}

/** Le nom à montrer pour un compte sans fiche : jamais un identifiant technique. */
export function kontoAnzeige(p) {
  const n = txt(p && p.name);
  return n || txt(p && p.email) || "Konto ohne Namen";
}

/** Les refus du serveur, en allemand (jamais le message brut). */
const FEHLER = {
  keine_berechtigung: "Für diese Aktion fehlt dir das Recht „Mitarbeiter-Zugang einladen“.",
  schon_verknuepft: "Dieses Konto ist inzwischen schon mit einer Personalakte verknüpft. Die Liste wird neu geladen.",
  akte_hat_konto: "Diese Personalakte hat inzwischen schon ein Konto. Bitte eine andere Personalakte wählen.",
  akte_unbekannt: "Diese Personalakte gibt es nicht mehr. Die Liste wird neu geladen.",
  akte_ausgetreten: "Diese Personalakte ist deaktiviert oder ausgetreten.",
  kein_ma_konto: "Das ist kein Mitarbeiter-Konto.",
  kein_zweitkonto: "Diese Personalakte hat kein weiteres aktives Konto — das letzte Konto bleibt aktiv.",
  schon_inaktiv: "Dieses Konto ist schon deaktiviert.",
  eigenes_konto: "Das eigene Konto kann hier nicht deaktiviert werden.",
};
export const FEHLER_ALLGEMEIN = "Das hat gerade nicht geklappt. Bitte gleich noch einmal versuchen.";
export function kontenFehlerText(e) {
  const roh = txt(e && (e.message || e.details || e.hint));
  const wort = Object.keys(FEHLER).find((k) => roh === k || roh.startsWith(k + " ") || roh.includes(k));
  if (wort) return FEHLER[wort];
  if (txt(e && e.code) === "42501") return FEHLER.keine_berechtigung;
  return FEHLER_ALLGEMEIN;
}
