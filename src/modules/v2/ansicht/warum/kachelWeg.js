// ============================================================
//  V2-MZ · LOT C · A (concept l. 280, E1-155) — warum/kachelWeg.js : la tuile du Leitstand qui ouvre un module transmet
//  la PÉRIODE lue et ramène à la LISTE d'où l'on vient.
//  « La présence d'une tuile cliquable ne garantit pas la transmission du dossier, de la période et du retour à la liste. »
//  Avant : `onGehZu({ view })` ouvrait le module sur la semaine de la coque, sans retour ; le Leitstand remonté repartait de
//  « Diese Woche », en haut de page, la tuile perdue.
//  Clé concept:v2_warum_1218 (AUS : `kachelGehZu` rend la porte de l'hôte ELLE-MÊME, `kachelRueckZeitraum` rend null —
//  le Leitstand d'hier à l'octet). AN :
//   · le module s'ouvre par l'adresse de la maison (lib/navigation/adresse.js : /<vue>/kw<s>-<année>[/<chose>]), avec la
//     semaine du Leitstand ; la coque relit l'adresse (popstate) et JUGE (une adresse n'est pas un droit) ; un `?v2fall=`
//     présent est gardé (le cas d'origine suit) ;
//   · le point de départ (adresse, période choisie, tuile, défilement) est gardé EN MÉMOIRE de l'onglet ; au retour
//     (bouton Retour du navigateur ou du téléphone), le Leitstand reprend la période, la position et le focus sur la tuile.
//  Rien n'est écrit (ni base, ni stockage du navigateur), aucun second stockage de dossier. `fenster` : injectable (bancs).
// ============================================================
import { warumAn } from "./schalter.js";
import { FALL_PARAM } from "./adresse.js";
import { adresseBauen } from "../../../../lib/navigation/adresse.js";

const fensterStd = () => (typeof window !== "undefined" ? window : null);
let punkt = null;   // { von, zeitraum, titel, scrollY, zurueckAm } — un seul retour en attente : le dernier parcours
const FRIST_MS = 5000;   // la période n'est rendue qu'au remontage qui SUIT le retour (pas à une visite ultérieure)

const hier = (f) => { try { return `${f.location.pathname}${f.location.search || ""}`; } catch { return ""; } };
const ohneFall = (s) => { try { const q = new URLSearchParams(s || ""); const v = q.get(FALL_PARAM); const t = v ? q.get("v2tag") : null; return v ? `?${FALL_PARAM}=${encodeURIComponent(v)}${t ? `&v2tag=${encodeURIComponent(t)}` : ""}` : ""; } catch { return ""; } };   // audit 10.4 E-7 : le jour du cas suit (posé seulement sous concept:v2_audit_10_4_1219)

/** Le chemin du module avec la période (et le cas d'origine s'il y en a un) ; "" si la vue ne se lit pas. */
export function kachelPfad({ view, montag = null, objekt = null } = {}, search = "") {
  const p = adresseBauen({ view, montag, objekt });
  return p === "/" ? "" : p + ohneFall(search);
}

/** Rend la position et le focus du point de départ, une fois le Leitstand remonté. Ne lève jamais. */
function anwenden(p, f) {
  try {
    if (typeof f.scrollTo === "function") f.scrollTo({ top: p.scrollY || 0 });
    const doc = f.document;
    if (p.titel && doc) {
      const geste = String(p.geste || "kachel-oeffnen").replace(/"/g, "");
      const el = [...doc.querySelectorAll(`[data-geste="${geste}"]`)].find((x) => x.getAttribute("title") === p.titel);
      if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
    }
  } catch { /* rien */ }
}

/**
 * Ouvre le module d'une tuile par l'adresse. → true si le chemin a été pris (sinon l'appelant garde sa porte d'hier).
 * @param o     { view, objekt? } — ce que la tuile demandait à `onGehZu`
 * @param lage  { montag, zeitraum } — la semaine lue et la période choisie au Leitstand
 */
export function kachelWeg(o, lage = {}, fenster = fensterStd()) {
  const f = fenster;
  if (!o || !o.view || !f || !f.history || typeof f.history.pushState !== "function") return false;
  lage = lageLesen(lage, f);
  const pfad = kachelPfad({ view: o.view, montag: lage.montag || null, objekt: o.objekt || null }, f.location ? f.location.search : "");
  if (!pfad) return false;
  const von = hier(f);
  const ae = f.document ? f.document.activeElement : null;
  punkt = { zurueckAm: null, von, zeitraum: lage.zeitraum == null ? null : lage.zeitraum, titel: ae && ae.getAttribute ? ae.getAttribute("title") || "" : "", geste: ae && ae.getAttribute ? ae.getAttribute("data-geste") || "" : "", scrollY: Number.isFinite(f.scrollY) ? f.scrollY : 0 };
  const merk = punkt;
  const zurueck = () => {
    if (hier(f) !== von) return;
    f.removeEventListener("popstate", zurueck);
    const spaeter = typeof f.requestAnimationFrame === "function" ? (fn) => f.requestAnimationFrame(() => f.requestAnimationFrame(fn)) : (fn) => f.setTimeout(fn, 0);
    merk.zurueckAm = Date.now();   // la coque remonte le Leitstand dans son propre rendu : la période se lit jusqu'à FRIST_MS
    spaeter(() => anwenden(merk, f));
  };
  f.addEventListener("popstate", zurueck);
  try { f.history.pushState(f.history.state, "", pfad); } catch { f.removeEventListener("popstate", zurueck); punkt = null; return false; }
  try { f.dispatchEvent(new f.PopStateEvent("popstate", { state: null })); } catch { /* la coque relira au prochain rendu */ }
  return true;
}

const WOCHE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Le lundi de `heute` décalé de `n` semaines (« AAAA-MM-JJ »), arithmétique en UTC (seule la date compte). */
export function montagVersetzt(heute, n = 0) {
  const m = WOCHE_RE.exec(String(heute || "").slice(0, 10));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7 * (Number(n) || 0));
  return d.toISOString().slice(0, 10);
}
/** Le décalage choisi au curseur de semaine du Leitstand (`.zqz[data-versatz]`, q6/Zeitregler.jsx), lu AU CLIC ; 0 sans curseur. */
export function versatzLesen(f) {
  try { const el = f && f.document ? f.document.querySelector(".zqz[data-versatz]") : null; const n = el ? Number(el.getAttribute("data-versatz")) : 0; return Number.isInteger(n) ? n : 0; } catch { return 0; }
}
const zeitraumVon = (n) => (n === 0 ? "woche" : n === -1 ? "vorwoche" : n === 1 ? "naechste" : `w:${n}`);
/** { heute } (l'hôte) → { montag, zeitraum } : la semaine et la période que l'écran montre au moment du clic. */
function lageLesen(lage, f) {
  const l = typeof lage === "function" ? lage() || {} : lage || {};
  if (l.montag || l.zeitraum != null || !l.heute) return l;
  const n = versatzLesen(f);
  return { montag: montagVersetzt(l.heute, n), zeitraum: zeitraumVon(n) };
}

/** La porte des tuiles du Leitstand. AUS : la porte de l'hôte elle-même (même fonction). */
export function kachelGehZu(onGehZu, lage = {}, fenster = fensterStd()) {
  if (!warumAn() || typeof onGehZu !== "function") return onGehZu;
  return (o) => { if ((onGehZu.nenntFall && onGehZu.nenntFall(o)) || !kachelWeg(o, lage, fenster)) onGehZu(o); };   // FONCTIONS-1 24.12 : « Jetzt lösen » nennt einen Fall : seine Woche, sein Kasten (smart/fallOeffnen1224.js)
}

/** Au remontage du Leitstand par le retour : la période choisie au départ, sinon null (la période d'hier). */
export function kachelRueckZeitraum(fenster = fensterStd()) {
  if (!warumAn() || !punkt || !fenster) return null;
  if (punkt.zurueckAm == null || Date.now() - punkt.zurueckAm > FRIST_MS) return null;
  return hier(fenster) === punkt.von ? punkt.zeitraum : null;
}

/** Bancs seulement. */
export const _kachelPunkt = () => punkt;
export function _kachelLeeren() { punkt = null; }
