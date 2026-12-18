// ============================================================
//  V2 · LOT C — LES LIENS DU DOSSIER (PUR, sauf le stockage injecté). Étude V2·1 §16 lot C (E1-155, 179, 360, 361, 376, 398).
//  · Le lien profond : « ?v2dossier=1&tag=…&baustelle=…&schicht=…&v=… » rouvre le dossier sur la date, la Baustelle et la
//    Schicht ; `v` = la version (empreinte des éléments utilisés, nachweis.js fingerabdruck).
//  · Le lien périmé : sa version ≠ la version courante → on propose la version courante AVEC le résumé des changements
//    (anschluss/neuberechnen.js aenderungenErkennen, sur l'instantané gardé à la création du lien) ; sans instantané :
//    « Änderungen nicht gelesen », jamais une liste inventée.
//  · Le retour : la vue d'origine, la sélection et la position de lecture, dans le sessionStorage de l'onglet (jamais en base).
// ============================================================
import { aenderungenErkennen } from "../../anschluss/neuberechnen.js";
import { eingabe, VERSTAERKUNG } from "../tranche172.js";
import { version172 } from "./modell.js";

export const PARAM = "v2dossier";
export const RUECK_SCHLUESSEL = "v2:warum:rueck";
export const STAND_PRAEFIX = "v2:warum:stand:";
const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const SZENARIO = Object.freeze({ normal: 1, tausch: 1, sonntag: 1, quelle: 1 });

/** Le lien d'un dossier ouvert : { tag, baustelle, schicht, szenario, mitY } → « ?v2dossier=1&… ». */
export function linkBauen({ tag, baustelle, schicht, szenario = "normal", mitY = false }) {
  const q = new URLSearchParams({ [PARAM]: "1", tag: String(tag || ""), baustelle: String(baustelle || ""), schicht: String(schicht || ""), sz: SZENARIO[szenario] ? szenario : "normal", y: mitY ? "1" : "0", v: version172({ szenario, mitY }) });
  return `?${q.toString()}`;
}

/** Lit un lien (la partie « search » d'une adresse) ; null si ce n'est pas un lien de dossier ou s'il est mal formé. */
export function linkLesen(search) {
  let q;
  try { q = new URLSearchParams(String(search || "").replace(/^[^?]*\?/, "")); } catch { return null; }
  if (q.get(PARAM) !== "1") return null;
  const tag = q.get("tag") || "", baustelle = q.get("baustelle") || "", schicht = q.get("schicht") || "", v = q.get("v") || "";
  if (!TAG_RE.test(tag) || !/^[A-Z]$/.test(baustelle) || !/^v2-[0-9a-f]{16}$/.test(schicht) || !/^[0-9a-f]{16}$/.test(v)) return null;
  const sz = q.get("sz");
  return { tag, baustelle, schicht, szenario: SZENARIO[sz] ? sz : "normal", mitY: q.get("y") === "1", version: v };
}

export const anschlussVon = ({ szenario, mitY }) => {
  const e = eingabe(szenario);
  return { quellen: { ...e.quellen, Stammdaten: "gelesen" }, eingabe: { ...e, ressourcen: mitY ? [...e.ressourcen, VERSTAERKUNG] : e.ressourcen } };
};
const WAS = (a) => {
  const [art, id] = String(a.objekt).split(":");
  const wer = art === "person" ? `Person ${id}` : art === "engagement" ? `Baustelle ${id}` : a.objekt;
  return `${wer}: ${a.was}`;
};

/** Garde l'instantané d'une version (le monde lu, pour dire plus tard ce qui a changé) ; `speicher` : sessionStorage ou un banc. */
export function standMerken(speicher, zustand, { anschluss = null, version = null } = {}) {
  try { speicher.setItem(STAND_PRAEFIX + (version || version172(zustand)), JSON.stringify(anschluss || anschlussVon(zustand))); return true; } catch { return false; }
}

/** Le lien est-il périmé ? On recalcule la version de l'état qu'il nomme (szenario, mitY) : différente → le monde a changé
 *  depuis la création du lien. → { veraltet, aenderungen: [texte] | null (instantané absent : non lues) }. */
export function linkPruefen(link, speicher = null) {
  if (!link) return { veraltet: false, aenderungen: [] };
  const jetzt = { szenario: link.szenario, mitY: link.mitY };
  if (link.version === version172(jetzt)) return { veraltet: false, aenderungen: [] };
  let alt = null;
  try { const s = speicher && speicher.getItem(STAND_PRAEFIX + link.version); alt = s ? JSON.parse(s) : null; } catch { alt = null; }
  if (!alt || !alt.quellen || !alt.eingabe) return { veraltet: true, aenderungen: null };
  const liste = aenderungenErkennen(alt, anschlussVon(jetzt));
  return { veraltet: true, aenderungen: [...new Set(liste.map(WAS))] };
}

/** Le retour : { von, auswahl, scrollY } gardé pour l'onglet ; lu une fois puis effacé. */
export function rueckMerken(speicher, r) {
  try { speicher.setItem(RUECK_SCHLUESSEL, JSON.stringify({ von: String(r.von || ""), auswahl: r.auswahl == null ? null : String(r.auswahl), scrollY: Number.isFinite(r.scrollY) ? r.scrollY : 0 })); return true; } catch { return false; }
}
export function rueckLesen(speicher, { loeschen = true } = {}) {
  try {
    const s = speicher && speicher.getItem(RUECK_SCHLUESSEL);
    if (!s) return null;
    if (loeschen) speicher.removeItem(RUECK_SCHLUESSEL);
    const r = JSON.parse(s);
    return r && typeof r === "object" ? r : null;
  } catch { return null; }
}
