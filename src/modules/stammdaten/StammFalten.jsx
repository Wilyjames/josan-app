// ============================================================
//  24.12.2026 — STAMMDATEN AU TÉLÉPHONE : UNE LIGNE PAR SECTION, UN TOUCHER L'OUVRE (ordre du Chef, transmis par COORD4 :
//  au plus huit écrans ; la page en faisait plus de deux cent cinquante). « Alle öffnen » les ouvre toutes d'un coup.
//  Avec `nur` (un autre écran), elles sont ouvertes d’elles-mêmes, et un toucher les ferme. Dokumente ne se replie plus du tout (Z5).
//
//  La liste des Mitarbeiter reste ouverte, en haut. Les autres sections montrent leur titre ; leur contenu reste monté
//  (une saisie commencée, une lecture, une ancre : tout est encore là), seulement non affiché. Au-dessus de 620 px et à
//  l'impression : rien ne change. Un geste qui mène DANS une section l'ouvre d'abord : la barre de sauts, `zumAnker`
//  d'App.jsx (registre `faltenOeffnenFuer`), et l'événement `josan:hin` des sauts sur place (hinZu, WasFehlt, Liste einlesen).
//  Aucun <details>, aucun px hors filets et point de rupture. L'en-tête, le menu et la barre ne sont pas touchés.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";

export const SCHMAL = "(max-width:620px)";
export const HIN = "josan:hin";
/** Avant un saut : « je vais à cet élément ». La section repliée qui le porte s'ouvre. */
export const hinMelden = (el) => { try { if (el) el.dispatchEvent(new CustomEvent(HIN, { bubbles: true })); } catch { /* vieux moteur : le saut mène au titre */ } };

export const STAMM_FALTEN_CSS = `.sf-ort{display:none}
@media screen and ${SCHMAL}{
.sec[data-sf]>.sec-h>.sf-ort{display:contents}.sf-alle{min-height:var(--tap);margin-top:var(--sp-2)}
.sf-offen{order:2;flex:none;margin:0 var(--sp-3) var(--sp-3) auto}
.sec[data-sf]>.sec-h{flex-wrap:wrap}.sec[data-sf]>.sec-h>.sec-t{flex:1 1 9rem;min-width:0}
.sec[data-sf]>.sec-h>:not(.sec-n,.sec-t,.sf-ort){order:1;position:relative;z-index:1}
.sf-knopf{display:flex;flex:none;margin:0 0 0 auto;align-items:center;justify-content:center;width:var(--tap);min-height:var(--tap);padding:0;border:0;background:none;color:var(--akzent-tx);cursor:pointer}
.sf-knopf::before{content:"";position:absolute;inset:0}
.sf-knopf:focus-visible{outline:none}.sf-knopf:focus-visible::before{outline:.15rem solid var(--fokus);outline-offset:-.15rem;border-radius:var(--r-m)}
.sf-knopf>i{width:.55rem;height:.55rem;border-right:.14rem solid currentColor;border-bottom:.14rem solid currentColor;transform:translateY(-.12rem) rotate(45deg)}
.sf-knopf[aria-expanded=true]>i{transform:translateY(.12rem) rotate(-135deg)}
.sec[data-sf=zu]>:not(.sec-h){display:none}
.sec[data-sf=zu]>.sec-h{border-bottom-color:transparent}.sec[data-sf=zu]>.sec-h::after{display:none}
.shell .content:has(>.stamm-schirm) .sec[data-sf=zu]{margin-block:0 var(--sp-2)!important;box-shadow:none}
.shell .content>.stamm-schirm>.sec[data-sf=zu]{margin-block:0 calc(-1*var(--sp-2))!important}
.stamm-schirm .block-platzhalter{height:var(--tap)!important}
}`;

const schmal = () => { try { return typeof window !== "undefined" && window.matchMedia(SCHMAL).matches; } catch { return false; } };
const OFFEN_BLEIBT = "stamm-mitarbeiter", BUERO = "lohn.buero-personal";   // le Büro-Personal est DANS la liste, au-dessus des fiches : il se replie aussi
/** Les sections du premier rang de l'écran : pas une section dans une autre, pas la liste des Mitarbeiter ; le Büro-Personal en plus. */
export const abschnitte = (wurzel) => [...wurzel.querySelectorAll(".sec")].filter((s) => s.id !== OFFEN_BLEIBT && s.querySelector(":scope>.sec-h") && (s.getAttribute("data-anker") === BUERO || !(s.parentElement && s.parentElement.closest(".sec"))));

/** Ce qui manque dans une section fermée (COORD4, 24.12.), lu là où l'écran le dit déjà ; rien à faire, ou pas lu : « ». */
export function offenVon(s, ohneTyp = 0) {
  if (s.id === "stamm-kunden") return ohneTyp ? `${ohneTyp} ${tt("ohne LNW-Typ")}` : "";
  if (s.id === "stamm-adressen") {
    if (!s.querySelector('[data-anker="baustellen-adressen.stand"]')) return tt("nicht gelesen");
    const n = s.querySelectorAll('tr[data-status]:not([data-status="vollstaendig"])').length; return n ? `${n} ${tt("unvollständig")}` : "";
  }
  if (s.getAttribute("data-anker") === "stammdaten.was_fehlt_abschnitt") {
    const n = s.querySelectorAll('[data-anker="stammdaten.was_fehlt.zeile"][data-stand="fehlt"]').length; return n ? `${n} ${tt(n === 1 ? "fehlt" : "fehlen")}` : "";
  }
  return "";
}

/** `marke` : la référence d'un élément que l'APPELANT rend (la barre de sauts). Un crochet, pas un composant enfant : les effets
 *  d'un enfant passent avant que la référence de son parent soit posée, et rien ne se repliait. Rend ce que l'appelant affiche. */
/*  24.12 : `nur` = { in, was } replie de même, ailleurs que dans Stammdaten, les seules sections nommées par le sélecteur `was` sous l'ancêtre `in`. */
export function useStammFalten(marke, ohneTyp = 0, nur = null) {
  const wurzelVon = () => { const m = marke.current; if (nur) return m && m.closest(nur.in); const schirm = m && m.closest(".stamm-schirm"); return schirm && schirm.parentElement; };
  const typ = useRef(ohneTyp), lies = useRef(null); typ.current = ohneTyp;
  const stand = useRef(new WeakMap()), istAuf = (s) => stand.current.get(s) ?? !!nur;   // ce que la personne a touché ; sinon fermée dans Stammdaten, ouverte ailleurs
  const [koepfe, setKoepfe] = useState([]);
  const [, neu] = useState(0);
  const setzen = (s, auf) => { stand.current.set(s, auf); s.setAttribute("data-sf", auf ? "auf" : "zu"); neu((n) => n + 1); };

  useLayoutEffect(() => {
    const wurzel = wurzelVon();
    if (!wurzel) return undefined;
    const orte = new Map();   // section → l'élément où se pose son bouton
    const lesen = () => {
      let anders = false;
      const da = !schmal() ? [] : nur ? [...wurzel.querySelectorAll(nur.was)] : abschnitte(wurzel);
      for (const [s, ort] of orte) if (!da.includes(s) || !ort.isConnected) { ort.remove(); s.removeAttribute("data-sf"); orte.delete(s); anders = true; }
      for (const s of da) if (!orte.has(s)) {
        const ort = document.createElement("span"); ort.className = "sf-ort no-print";
        s.querySelector(":scope>.sec-h").appendChild(ort); s.setAttribute("data-sf", istAuf(s) ? "auf" : "zu"); orte.set(s, ort); anders = true;
      }
      const l = [...orte].map(([s, ort], i) => ({ s, ort, k: `${i}-${s.id || s.getAttribute("data-anker") || ""}`, offen: offenVon(s, typ.current) }));
      setKoepfe((alt) => (!anders && alt.length === l.length && alt.every((x, i) => x.offen === l[i].offen) ? alt : l));
    };
    lies.current = lesen; lesen();
    const mo = typeof MutationObserver === "function" ? new MutationObserver(lesen) : null;
    if (mo) mo.observe(wurzel, { childList: true, subtree: true });
    const mq = window.matchMedia ? window.matchMedia(SCHMAL) : null;
    if (mq && mq.addEventListener) mq.addEventListener("change", lesen);
    return () => { if (mo) mo.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener("change", lesen); for (const [s, ort] of orte) { ort.remove(); s.removeAttribute("data-sf"); } };
  }, []);

  useEffect(() => { if (lies.current) lies.current(); }, [ohneTyp]);

  useEffect(() => {
    const wurzel = wurzelVon();
    if (!wurzel) return undefined;
    const zuVon = (el) => { const s = el && el.closest && el.closest('.sec[data-sf="zu"]'); return s && wurzel.contains(s) ? s : null; };
    const auf = (el) => { const s = zuVon(el); if (s) setzen(s, true); };
    const finde = (a) => { try { const q = CSS.escape(a); return wurzel.querySelector(`[data-anker="${q}"]`) || wurzel.querySelector(`#${q}`); } catch { return null; } };
    const hin = (e) => auf(e.target);
    wurzel.addEventListener(HIN, hin);
    let ziel = null;
    const ab = falteAnmelden({ enthaelt: (a) => { ziel = finde(a); return !!zuVon(ziel); }, oeffnen: () => auf(ziel) });
    return () => { wurzel.removeEventListener(HIN, hin); ab(); };
  }, []);

  const alleAuf = koepfe.every(({ s }) => istAuf(s));
  return <>{koepfe.length ? <style data-stamm-falten="">{STAMM_FALTEN_CSS}</style> : null}{koepfe.length > 1 && !nur ? <button type="button" className="btn-ghost sf-alle" data-anker="stamm.falte.alle" onClick={() => koepfe.forEach(({ s }) => setzen(s, !alleAuf))}>{tt(alleAuf ? "Alle schließen" : "Alle öffnen")}</button> : null}{koepfe.map(({ s, ort, k, offen: fehlt }) => {
    const auf = s.getAttribute("data-sf") === "auf"; const t = s.querySelector(":scope>.sec-h>.sec-t");
    return createPortal(<><button type="button" className="sf-knopf" data-anker="stamm.falte" aria-expanded={auf} aria-label={`${(t && t.textContent) || tt("Abschnitt")}${fehlt ? ` · ${fehlt}` : ""} — ${tt(auf ? "Weniger" : "Mehr anzeigen")}`} onClick={() => setzen(s, !auf)}><i aria-hidden="true" /></button>{fehlt && !auf ? <span className="wchip amber sf-offen" data-anker="stamm.falte.offen">{fehlt}</span> : null}</>, ort, k);
  })}</>;
}
