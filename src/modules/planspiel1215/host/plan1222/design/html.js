// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — les composants pour la ville et les panneaux écrits en HTML (chaînes). PUR.
//  Tout texte reçu est échappé. Les mêmes composants en React : Bauteile.jsx (mêmes classes, même ordre).
// ============================================================
import { zustandVon, zustandWort } from "./jetons.js";

export const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Attributs data-* et aria-* d'un bouton ou d'une ligne : { "data-geste": "x" } ; les autres noms sont refusés. */
const attribute = (o) => Object.entries(o || {}).filter(([k, v]) => /^(data|aria)-[a-z0-9-]+$/.test(k) && v != null && v !== false).map(([k, v]) => ` ${k}="${esc(v === true ? "true" : v)}"`).join("");

export const zeichen = (zustand) => `<span class="psd-zeichen" data-psd-zustand="${zustandVon(zustand)}" aria-hidden="true"></span>`;
export const zustand = (z, wort) => { const k = zustandVon(z); return `<span class="psd-zustand" data-psd-zustand="${k}">${zeichen(k)}${esc(wort || zustandWort(z))}</span>`; };
export const etikett = (text, z = "neutral") => `<span class="psd-etikett" data-psd-zustand="${zustandVon(z)}">${esc(text)}</span>`;
/** art : "haupt" | "neben" | "still" | "gefahr" | "zeichen". gesperrt : la raison (écrite, jamais un bouton muet). */
export const knopf = ({ text, art = "neben", name, gesperrt, attr } = {}) => `<button type="button" class="psd-knopf" data-art="${esc(art)}"${name ? ` aria-label="${esc(name)}"` : ""}${gesperrt ? ` aria-disabled="true" title="${esc(gesperrt)}"` : ""}${attribute(attr)}>${esc(text)}</button>`;
export const zeile = ({ name, neben, wert, zustand: z, gewaehlt, attr } = {}) => { const tag = attr ? "button" : "div"; return `<li><${tag}${attr ? ' type="button"' : ""} class="psd-zeile"${gewaehlt ? ' aria-current="true"' : ""}${attribute(attr)}>${z === undefined ? "" : zeichen(z)}<span class="psd-zeile-text"><span class="psd-zeile-name">${esc(name)}</span>${neben ? `<span class="psd-zeile-neben">${esc(neben)}</span>` : ""}</span>${wert == null ? "" : `<span class="psd-zeile-wert">${esc(wert)}</span>`}</${tag}></li>`; };
export const liste = (zeilen, name) => `<ul class="psd-liste"${name ? ` aria-label="${esc(name)}"` : ""}>${(zeilen || []).map(zeile).join("")}</ul>`;
export const werte = (paare) => `<dl class="psd-werte">${(paare || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v == null || v === "" ? zustand("ungelesen") : esc(v)}</dd>`).join("")}</dl>`;
/** wert null = « nicht gelesen » (jamais 0). quelle : d'où vient le chiffre, et à quelle heure. */
export const zahl = ({ name, wert, einheit, quelle, zustand: z } = {}) => { const fehlt = wert == null || wert === ""; return `<div class="psd-zahl"${fehlt ? ' data-psd-zustand="ungelesen"' : z ? ` data-psd-zustand="${zustandVon(z)}"` : ""}><span class="psd-zahl-name">${esc(name)}</span><span class="psd-zahl-wert">${fehlt ? "nicht gelesen" : esc(wert)}${!fehlt && einheit ? ` <small>${esc(einheit)}</small>` : ""}</span>${quelle ? `<span class="psd-quelle">${esc(quelle)}</span>` : ""}</div>`; };
/** ist et soll dans la même unité ; l'un des deux non lu = la barre pointillée. */
export function balken({ name, ist, soll } = {}) {
  const gut = Number.isFinite(ist) && Number.isFinite(soll) && soll > 0, max = gut ? Math.max(ist, soll, 0) : 1;
  const r = (x) => Math.round(Math.max(0, x) * 1000) / 1000;
  return `<div class="psd-balken" role="img" aria-label="${esc(`${name || "Ist und Soll"}: ${gut ? `${String(ist).replace(".", ",")} von ${String(soll).replace(".", ",")}` : "nicht gelesen"}`)}"${gut ? ` style="--ist:${r(ist / max)};--soll:${r(soll / max)}"` : ' data-psd-zustand="ungelesen"'}><i></i><b></b></div>`;
}
/** Onglets : [{ id, name }], le choisi ; attr(id) donne les data-* que l'hôte écoute. */
export const reiter = (liste0, an, name, attr) => `<div class="psd-reiter" role="tablist" aria-label="${esc(name)}">${(liste0 || []).map((r) => `<button type="button" role="tab" aria-selected="${r.id === an}" tabindex="${r.id === an ? 0 : -1}"${attribute(attr ? attr(r.id) : { "data-reiter": r.id })}>${esc(r.name)}</button>`).join("")}</div>`;
export const leer = ({ titel, text, geste } = {}) => `<div class="psd-leer"><strong>${esc(titel)}</strong>${text ? `<p>${esc(text)}</p>` : ""}${geste ? knopf(geste) : ""}</div>`;
export const fehler = ({ titel, text, geste } = {}) => `<div class="psd-fehler" role="alert"><strong>${esc(titel)}</strong>${text ? `<p>${esc(text)}</p>` : ""}${geste ? knopf(geste) : ""}</div>`;
export const laden = (text) => `<div class="psd-laden" role="status">${esc(text || "Wird gelesen …")}</div>`;
export const teil = (titel, innen) => `<section class="psd-teil">${titel ? `<h3 class="psd-teil-titel">${esc(titel)}</h3>` : ""}${innen || ""}</section>`;
/** La fiche. innen et fuss : HTML déjà construit avec ces composants. zuAttr : les data-* du bouton « schließen ». */
export const blatt = ({ titel, unter, zustand: z, wort, innen = "", fuss = "", zuAttr, eingebettet } = {}) => `<article class="psd-blatt"${eingebettet ? " data-eingebettet" : ""}><header class="psd-blatt-kopf"><h2 class="psd-blatt-titel">${esc(titel)}</h2>${zuAttr ? knopf({ text: "×", name: "Schließen", art: "zeichen", attr: zuAttr }) : ""}${z || unter ? `<p class="psd-blatt-unter">${z ? `${zustand(z, wort)} ` : ""}${esc(unter || "")}</p>` : ""}</header><div class="psd-blatt-inhalt">${innen}</div>${fuss ? `<footer class="psd-blatt-fuss">${fuss}</footer>` : ""}</article>`;
