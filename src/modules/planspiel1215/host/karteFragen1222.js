// ============================================================
//  PLANSPIEL · DIE KARTE ANTWORTET (compte 2, 22.12.2026, clé planspiel:karte_fuenf_fragen_1222, livrée AUS) — l'hôte.
//  Fiche : docs/schalter/planspiel-karte-fuenf-fragen-1222.md. La ville (docs/planspiel-1215/plan/p9-fragen.js) lit
//  window.PL_KARTE_FRAGEN : { an, fragen, schicht, ablaeufe, weg }. Clé AUS : `an()` rend false, la ville d'hier.
//  `weg` ouvre le VRAI écran par l'adresse de la maison (lib/navigation/adresse.js : /<vue>/kw<s>-<année>/kasten-<n>) ; la
//  coque juge les droits (une adresse n'est pas un droit). Le Retour du navigateur ramène au même endroit : l'onglet
//  « Planspiel » est rouvert, la ville a gardé sa fiche (son conteneur vit hors de React), la position de lecture est rendue.
//  Rien n'est écrit : ni base, ni stockage du navigateur.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { adresseBauen, kwSegment } from "../../../lib/navigation/adresse.js";
import { karteFragen, schichtFragen, ablaeufeBei, montagVon } from "../lesen/karteFragen1222.js";
import { josanFragen, josanSchicht } from "../lesen/karteJosan1222.js";
import { startFrageLegen } from "../../assistent/startFrage.js";
import { lesenEngagement1221 } from "../lesen/engagement1221.js";
import { engagementQuellen } from "./engagement1221.js";
import { ketteAus } from "./quellenLeser.js";

export const KARTE_FRAGEN_SCHALTER = "planspiel:karte_fuenf_fragen_1222";
/** `an` : la porte des bancs. Toute erreur : AUS. */
/** « Frage an Josan » sur la fiche (T9, konzept §7) : sa propre clé, livrée AUS ; AN seulement avec la carte qui répond. */
export const KARTE_JOSAN_SCHALTER = "planspiel:karte_josan_frage_1222";
export const karteJosanAn = (an = schalterAn) => { try { return an(KARTE_JOSAN_SCHALTER) === true && karteFragenAn(an); } catch { return false; } };
export const karteFragenAn = (an = schalterAn) => { try { return an(KARTE_FRAGEN_SCHALTER) === true; } catch { return false; } };

/**
 * Les Schichten de TOUTE la semaine en cours (lundi → dimanche), depuis le Leitstand déjà lu. Le Leitstand, lui, ne mesure que
 * les jours clos : sans ceci, une Schicht de demain — celle où l'on peut encore agir — manquerait sur la carte. Les 7 maillons
 * restent les siens (`glieder`, `kettenKw`), et `ketteEngagements` sont les Schichten de SON ensemble. Pas lu → null.
 */
export function karteEngagement(daten, heute, { kette = ketteAus, ...o } = {}) {
  const r = kette(daten, heute); if (!r) return null;
  const montag = montagVon(heute); if (!montag) return null;
  const eng = (quelle) => { const q = engagementQuellen(daten, heute, { ...o, kette: () => quelle }); return q ? lesenEngagement1221(q, { heute }) : null; };
  const wie = eng(r), woche = eng({ ...r, fenster: { montag, bis: null, vorschau: false } });
  if (!wie || !woche) return null;
  const kw = /^kw(\d+)-/.exec(kwSegment(montag));
  return { ...woche, glieder: wie.glieder, kettenKw: wie.kw, ketteEngagements: wie.engagements, kw: kw ? `KW ${Number(kw[1])}` : null };
}
/** Le même, gardé tant que la lecture de la ville n'a pas changé. */
let zuvor = null, wert = null;
export function engagementVon(app) {
  const d = app && app._q ? app._q.leitstand : null, h = (app && app._heute) || "";
  if (!d) return null;
  if (!zuvor || zuvor.d !== d || zuvor.h !== h) { zuvor = { d, h }; try { wert = karteEngagement(d, h); } catch { wert = null; } }
  return wert;
}

const fensterStd = () => (typeof window !== "undefined" ? window : null);
const REITER = '[data-geste="planspiel-reiter-planspiel"]';
const FRIST_MS = 8000;
let wartend = null;   // un seul retour en attente : le dernier parcours

/** Ouvre l'écran { view, montag, objekt } ; `danach` est appelé au retour, la ville remontée. → true si le chemin est pris. */
export function karteWeg(ziel, { danach = null, fenster = fensterStd() } = {}) {
  const f = fenster;
  if (!ziel || !ziel.view || !f || !f.history || typeof f.history.pushState !== "function") return false;
  const pfad = adresseBauen({ view: ziel.view, montag: ziel.montag || null, objekt: ziel.objekt || null });
  if (pfad === "/") return false;
  const von = f.location.pathname, scrollY = Number.isFinite(f.scrollY) ? f.scrollY : 0;
  if (wartend) f.removeEventListener("popstate", wartend);
  const zurueck = () => {
    if (f.location.pathname !== von) return;
    f.removeEventListener("popstate", zurueck); wartend = null;
    const bis = Date.now() + FRIST_MS;
    const versuch = () => {
      const knopf = f.document.querySelector(REITER);
      if (!knopf) { if (Date.now() < bis) f.setTimeout(versuch, 60); return; }
      if (knopf.getAttribute("aria-selected") !== "true") knopf.click();
      const da = () => {
        if (!f.document.querySelector(".ps1215 .pl")) { if (Date.now() < bis) f.setTimeout(da, 60); return; }
        try { f.scrollTo({ top: scrollY }); } catch { /* sans défilement */ }
        if (typeof danach === "function") { try { danach(); } catch { /* la ville reste ouverte */ } }
      };
      f.setTimeout(da, 60);
    };
    f.setTimeout(versuch, 0);
  };
  try { f.history.pushState(f.history.state, "", pfad); } catch { return false; }
  // le popstate qui SUIT est celui de l'aller (la coque relit l'adresse) : l'écoute du retour se pose après lui
  f.dispatchEvent(new f.PopStateEvent("popstate", { state: null }));
  wartend = zurueck; f.addEventListener("popstate", zurueck);
  return true;
}

/** Ouvre le vrai assistant, la phrase écrite dans son champ ; la personne la relit et l'envoie. Le Retour ramène à la fiche. */
export function josanOeffnen(text, o = {}) {
  if (!startFrageLegen(text)) return false;
  if (karteWeg({ view: "assistent" }, o)) return true;
  startFrageLegen(""); return false;
}

/** Pose la porte lue par la ville. Appelée au chargement du module paresseux ; sans fenêtre : rien. */
export function karteFragenPosen(fenster = fensterStd(), an = karteFragenAn) {
  if (!fenster) return null;
  fenster.PL_KARTE_FRAGEN = Object.freeze({ an: () => an(), fragen: karteFragen, schicht: schichtFragen, engagement: engagementVon, ablaeufe: ablaeufeBei, weg: karteWeg,
    josan: Object.freeze({ an: () => karteJosanAn(), fragen: (ort, schichten, s) => (s ? josanSchicht(s) : josanFragen(ort, schichten)), oeffnen: josanOeffnen }) });
  return fenster.PL_KARTE_FRAGEN;
}
karteFragenPosen();
