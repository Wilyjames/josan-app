// « Frag Wily » · CE QUE LE CADRE LIT DANS LA CONVERSATION D'ASSISTENTFRAGE — sans toucher à son texte ni à ses gestes, seulement des marques pour le style.
//  ① l'icône d'un fait, l'état d'un ordre, le rôle de ses lignes, un mot plus large que la carte (zeichen.js) ;
//  ② Wily parle-t-il ? — l'état du bouton « Vorlesen » de la réponse (aria-pressed), pour l'en-tête ;
//  ③ la dernière question reste en vue : sa phrase de tête n'est jamais coupée ; un ordre plus haut que l'écran montre ses boutons. Dès que la personne
//     touche la conversation, elle seule la fait bouger.
import { useEffect, useState } from "react";
import { standBreit, standWort, wortWeit, zeichenFuer, zeilenRolle, zustandFuer } from "./zeichen.js";

const LUFT = 20, HAND = ["wheel", "touchstart", "pointerdown"], SAETZE = ".ja-frage-t,.ja-antwort :is(.ja-kopf,.ja-satz),section.jab :is(.jab-t,dd),.ja-hoert>span";
export const LESEN_KNOPF = '[data-anker="assistent.vorlesen"]';
export const letzterLeseKnopf = (wurzel) => { const l = wurzel ? wurzel.querySelectorAll(`.ja-wechsel ${LESEN_KNOPF}`) : []; return l[l.length - 1] || null; };
const letzter = (msgs) => { const l = msgs ? msgs.querySelectorAll(".ja-wechsel") : []; return l[l.length - 1] || null; };
const setz = (el, k, v) => { if (v == null) el.removeAttribute(k); else if (el.getAttribute(k) !== v) el.setAttribute(k, v); };

/** ① : poser les marques (relu à chaque changement, sans effet si rien n'a bougé). */
export function marken(w) {
  for (const el of w.querySelectorAll(SAETZE)) setz(el, "data-weit", wortWeit(el.textContent));
  for (const el of w.querySelectorAll(".ja-antwort .ja-satz")) setz(el, "data-zeichen", zeichenFuer(el.textContent));
  for (const el of w.querySelectorAll(".ja-antwort .ja-block-t")) setz(el, "data-leise", /^Fakten$/.test(el.textContent.trim()) ? "" : null);
  for (const k of w.querySelectorAll("section.jab")) {
    let wort = null;
    for (const z of k.querySelectorAll("dl>div")) { const r = z.firstElementChild ? zeilenRolle(z.firstElementChild.textContent) : "", rolle = r === "wort" && wort ? "" : r; if (rolle === "wort") wort = z; setz(z, "data-rolle", rolle || null); }
    const sub = k.querySelector('[data-anker="assistent.befehl.entwurf"]>.jab-sub'), t = sub ? sub.textContent : "";
    if (sub) setz(sub, "data-wort", standWort(t));
    setz(k, "data-wort", wort ? "" : null); setz(k, "data-zustand", sub ? zustandFuer(t) : null); setz(k, "data-breit", sub && standBreit(t) ? "" : null);
  }
}

/** ③ : la dernière question en haut ; un ordre trop haut pour l'écran : sa fin, là où sont « Ja » et le résultat. */
export function zeigLetzten(msgs) {
  const k = letzter(msgs); if (!k) return;
  const b = k.getBoundingClientRect(), a = msgs.getBoundingClientRect();
  msgs.scrollTop = b.height + 2 * LUFT > msgs.clientHeight && k.querySelector("section.jab") ? msgs.scrollHeight : msgs.scrollTop + b.top - a.top - LUFT;
}

export function useFadenMarken(wurzel) {
  const [spricht, setSpricht] = useState(false);
  useEffect(() => {
    const w = wurzel.current; if (!w || typeof MutationObserver !== "function") return undefined;
    let ziel = null, wuchs = null, war = "";
    const lass = () => { if (wuchs) wuchs.disconnect(); wuchs = null; };
    const folge = (msgs) => {   // tant que personne ne touche : la réponse grandit, la question reste en haut
      const k = letzter(msgs), jetzt = k ? `${msgs.querySelectorAll(".ja-wechsel").length}:${(k.querySelector("section.jab") || k).getAttribute("data-zustand") || ""}` : "";
      if (jetzt === war) return; war = jetzt; lass(); if (!k) return;
      if (ziel !== msgs) { if (ziel) HAND.forEach((h) => ziel.removeEventListener(h, lass)); ziel = msgs; HAND.forEach((h) => msgs.addEventListener(h, lass, { passive: true })); }
      zeigLetzten(msgs); if (typeof ResizeObserver === "function") { wuchs = new ResizeObserver(() => zeigLetzten(msgs)); wuchs.observe(k); }
    };
    const lies = () => { marken(w); folge(w.querySelector(".ja-faden")); setSpricht(!!w.querySelector(`.ja-wechsel ${LESEN_KNOPF}[aria-pressed="true"]`)); };
    lies(); const o = new MutationObserver(lies); o.observe(w, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-pressed"] });
    return () => { o.disconnect(); lass(); if (ziel) HAND.forEach((h) => ziel.removeEventListener(h, lass)); };
  }, [wurzel]);
  return spricht;
}
