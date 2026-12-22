// ============================================================
//  PLANSPIEL · T5 « Deine Proben aus Einstellen » (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5, carte
//  compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md §3 T5). Chef : « le Planspiel contient TOUT le concept, on doit pouvoir le FAIRE ».
//  Avant : les brouillons (Probe) du tiroir « Einstellen » ne passaient jamais à « Wenn? » (appDaten.jsx appelle alleLesen sans
//  `versuche`) : on ne voyait que les propositions par défaut, jamais SA Probe.
//  Clé planspiel:konzept_versuche_wenn_1222, livrée AUS. Fiche : docs/schalter/planspiel-konzept-versuche-wenn-1222.md.
//  AN : chaque Probe réussie du tiroir « Einstellen » (probeMachen → einstellen/versuchMelden1222.js, fragment ` versuchMelden(zeile, r, e);`) est gardée comme brouillon
//  (au plus 8, la plus récente d'une même ligne remplace l'ancienne). L'onglet « Was wäre, wenn? » montre, en tête, au-dessus de la
//  « Probe auf der echten Woche » (planspiel:wenn_simulation_1221), le bloc « Deine Proben aus Einstellen » : l'effet de chaque
//  brouillon recalculé par le lecteur O4 (lesen/wasWaere.js, quellen.versuche, les fonctions de l'app), et la ville marque
//  l'élément de chaque brouillon (PL.karte.probeZeilen, des mots, jamais une quantité). Rien n'est écrit, rien n'est envoyé :
//  « Ja » reste dans « Einstellen ».
//  AUS : versucheAnlegen rend l'objet tel quel (aucune propriété posée, personne n'écoute la Probe) : la ville d'hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { lesenWasWaere, NICHT_GELESEN, NICHT_GEMESSEN } from "../lesen/wasWaere.js";
import { quellenFuer } from "./quellenLeser.js";
import { versuchHoeren } from "./einstellen/versuchMelden1222.js";

export const VERSUCHE_SCHALTER = "planspiel:konzept_versuche_wenn_1222";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const versucheAn = (an = schalterAn) => { try { return an(VERSUCHE_SCHALTER) === true; } catch { return false; } };

/** Les gestes dont le lecteur O4 sait recalculer l'effet (lesen/wasWaere.js, en-tête « quellen.versuche »). */
export const ARTEN = Object.freeze(["soll", "fristen", "vertretung", "selbst", "netz"]);
export const HOECHSTENS = 8;
export const SATZ = "Nur durchgespielt: nichts wird gespeichert. „Ja“ gibt es nur im Reiter „Einstellen“.";
export const GEMERKT = "Gemerkt unter „Was wäre, wenn?“.";

const liste = (x) => (Array.isArray(x) ? x : []);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const txt = (x) => (x == null || x === "" ? NICHT_GELESEN : typeof x === "object" ? (x.text != null ? String(x.text) : NICHT_GELESEN) : String(x));

/** « TT.MM.JJJJ, HH:MM » (Berlin) ; heure illisible → "". */
export function zeitText(ms) {
  if (!Number.isFinite(ms)) return "";
  try {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(ms));
    const g = (k) => (t.find((p) => p.type === k) || {}).value || "";
    return `${g("day")}.${g("month")}.${g("year")}, ${g("hour")}:${g("minute")}`;
  } catch { return ""; }
}

/** Pur : le brouillon d'une Probe (`zeile` de Einstellen, `r` résultat de probeMachen) ; null si la Probe n'est pas gardée. */
export function versuchAus(zeile, r, { element = null, elementName = "", jetzt = Date.now() } = {}) {
  if (!r || r.ok !== true || r.geschrieben === true) return null;
  if (!ARTEN.includes(r.id) || !r.eingabe || typeof r.eingabe !== "object") return null;
  if (/lohn/i.test(String((zeile && zeile.key) || ""))) return null;   // Lohn bleibt außen
  return { art: r.id, eingabe: r.eingabe, key: String((zeile && zeile.key) || r.id), name: String((zeile && (zeile.name || zeile.key)) || r.id),
    element: typeof element === "string" && element ? element : null, elementName: String(elementName || ""), satz: String(r.satz || ""), am: jetzt };
}

/** Pur : ajoute `v` à `alle` (la même ligne : remplacée ; au plus HOECHSTENS, les plus récents d'abord). */
export function merken(alle, v) {
  if (!v) return liste(alle);
  return [v, ...liste(alle).filter((x) => !(x.key === v.key && x.element === v.element))].slice(0, HOECHSTENS);
}

const INDEX_RE = /^(?:soll|fristen|selbst|netz|vertretung|unbekannt|grau:lohn|grau:machbarkeit):(\d+)$/;

/**
 * Pur : l'effet de chaque brouillon, par le lecteur O4 (les mêmes quellen que l'onglet « Wenn? » d'hier, plus `versuche`).
 * `q` : les lectures de l'app (PL_APP._q) ; sans lecture → chaque brouillon « nicht gelesen ».
 * → [{ versuch, eintraege, nichtGemessen }] dans l'ordre des brouillons (le plus récent d'abord).
 */
export function versucheLesen(versuche, q, { profil = null, heute = null } = {}, { lesen = lesenWasWaere, fuer = quellenFuer } = {}) {
  const V = liste(versuche);
  if (!V.length) return [];
  if (!q || typeof q !== "object") return V.map((v) => ({ versuch: v, eintraege: [], nichtGemessen: [{ id: "quellen", was: "Lesungen der App", grund: NICHT_GELESEN }] }));
  let r = null;
  try {
    const je = fuer(q, { heute, karte: q.karte || null, versuche: V.map((v) => ({ art: v.art, eingabe: v.eingabe })), profil });
    r = lesen(je && je.wasWaere ? je.wasWaere : {}, { profil, heute });
  } catch { r = null; }
  if (!r || !Array.isArray(r.eintraege)) return V.map((v) => ({ versuch: v, eintraege: [], nichtGemessen: [{ id: "wasWaere", was: "Was wäre, wenn?", grund: NICHT_GEMESSEN }] }));
  const ng = liste(r.nichtGemessen);
  return V.map((v, i) => ({
    versuch: v,
    eintraege: r.eintraege.filter((e) => { const m = INDEX_RE.exec(String(e && e.id)); return !!m && Number(m[1]) === i; }),
    nichtGemessen: ng.filter((x) => new RegExp(`^[a-z]+:${i}(?::|$)`).test(String(x && x.id))),
  }));
}

/** Pur : le mot de la ville pour un brouillon (jamais une quantité : la ville ne dessine pas un chiffre non lu). */
export function stadtWort(g) {
  const e = liste(g && g.eintraege);
  if (!e.length || liste(g.nichtGemessen).length) return "Probe: Wirkung nicht gemessen";
  if (e.some((x) => x.nein || x.grau)) return "Probe: so nicht möglich";
  return "Probe: durchgespielt";
}

/** Pur : { elementId: texte } pour PL.karte.probeZeilen (le brouillon le plus récent d'un élément gagne). */
export function stadtZeilen(gruppen) {
  const aus = {};
  for (const g of liste(gruppen)) {
    const id = g && g.versuch && g.versuch.element;
    if (!id || id === "prof.lohn" || Object.prototype.hasOwnProperty.call(aus, id)) continue;
    const en = String(g.versuch.elementName || ""), n = String(g.versuch.name || "").split(" · ").filter((t) => t && t !== en).join(" · ");   // la maison porte déjà son nom
    aus[id] = `${stadtWort(g)}${n && !/\d/.test(n) ? ` · ${n}` : ""}`;
  }
  return aus;
}

/** Pur : le bloc HTML de l'onglet « Wenn? » (mêmes classes que la liste d'hier : .pl-wenn-k, .pl-liste, .pl-wenn-z). */
export function blockHtml(gruppen) {
  const G = liste(gruppen);
  const kopf = `<div class="pl-wenn-k" data-versuche-kopf=""><b>Deine Proben aus „Einstellen“</b><p>${esc(G.length ? SATZ : "Noch keine Probe. Im Reiter „Einstellen“ eines Hauses einen Wert wählen und „Probe“ drücken: die Wirkung erscheint hier und in der Stadt.")}</p>${G.length ? `<div class="pl-liste"><button type="button" class="pl-z" data-versuch-weg="alle"><span>Alle Proben verwerfen</span><em>${G.length === 1 ? "1 Probe" : `${G.length} Proben`}</em></button></div>` : ""}</div>`;
  const teile = G.map((g, i) => {
    const v = g.versuch, wann = zeitText(v.am);
    const ein = liste(g.eintraege).map((e) => `${e.satz ? `<p>${esc(e.satz)}</p>` : ""}${liste(e.zeilen).length ? `<div class="pl-liste">${e.zeilen.map((z) => `<div class="pl-z pl-wenn-z"><span>${esc(z.text || "")}</span>${z.vorher != null || z.nachher != null ? `<p class="pl-wenn-w" aria-label="vorher ${esc(txt(z.vorher))}, nachher ${esc(txt(z.nachher))}"><s>${esc(txt(z.vorher))}</s><i aria-hidden="true">→</i><b>${esc(txt(z.nachher))}</b></p>` : ""}</div>`).join("")}</div>` : ""}${e.grau ? `<p class="pl-schutz">${esc(e.grau === true ? "Bleibt grau." : e.grau)}</p>` : ""}`).join("");
    const ng = liste(g.nichtGemessen).map((x) => `${x.was}: ${x.grund}`).join(" · ");
    return `<div class="pl-wenn-k" data-versuch="${i}" data-versuch-art="${esc(v.art)}"><b>${esc(v.name)}${v.elementName && !String(v.name).includes(v.elementName) ? ` · ${esc(v.elementName)}` : ""}</b>${v.satz ? `<p>${esc(/^Probe\b/.test(v.satz) ? v.satz : `Probe: ${v.satz}`)}</p>` : ""}${ein || `<p>${esc(`Wirkung: ${NICHT_GEMESSEN}.`)}</p>`}${ng ? `<p class="pl-hinweis">${esc(ng)}</p>` : ""}<div class="pl-liste"><button type="button" class="pl-z" data-versuch-weg="${i}"><span>Diese Probe verwerfen</span><em>${esc(wann ? `gemerkt ${wann}` : "gemerkt")}</em></button></div></div>`;
  });
  return `<div class="pl-versuche" data-planspiel-versuche="" data-anzahl="${G.length}">${kopf}${teile.join("")}</div>`;
}

const PLW = () => { try { return typeof window !== "undefined" ? window.PL || null : null; } catch { return null; } };

/**
 * Pose sur PL_APP l'accesseur NON énumérable `versucheWenn` (Object.keys inchangé), clé AN seulement, et s'abonne à la Probe
 * du tiroir « Einstellen ». L'onglet « Wenn? » : enveloppe `app.wennSim.montieren` (P1) ; sans P1, pose un `wennSim` non
 * énumérable qui ne monte que ce bloc (la ville lui laisse alors le même conteneur). AUS : rien.
 */
export function versucheAnlegen(app, { an = versucheAn, jetzt = () => Date.now() } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "versucheWenn")) return app;
  if (!an()) return app;
  let alle = [], box = null, markiert = false;
  const gruppen = () => versucheLesen(alle, app._q || null, { profil: app._profil || null, heute: app._heute || null });
  const markieren = (G) => {
    const PL = PLW(); if (!PL || !PL.karte || typeof PL.karte.probeZeilen !== "function") return;
    try { const z = G ? stadtZeilen(G) : {}; if (Object.keys(z).length) { PL.karte.probeZeilen(z); markiert = true; if (typeof PL.karte.zeigen === "function") PL.karte.zeigen(Object.keys(z), { nurWennNoetig: true, kMax: 1.1, rand: 120 }); }   /* de loin, la ville efface les lignes : la caméra s'approche, comme P1 */ else if (markiert) { PL.karte.probeZeilen(null); markiert = false; } } catch { /* ville pas prête */ }
  };
  const malen = () => {
    if (!box || !box.isConnected) { box = null; return; }
    const G = gruppen();
    box.innerHTML = blockHtml(G);
    markieren(G);
  };
  const klick = (ev) => {
    const t = ev.target && ev.target.closest ? ev.target.closest("[data-versuch-weg]") : null; if (!t) return;
    const w = t.getAttribute("data-versuch-weg");
    alle = w === "alle" ? [] : alle.filter((_, i) => String(i) !== w);
    malen();
  };
  const eigen = (el) => {
    if (!el) { if (box) { box.remove(); box = null; } markieren(null); return; }
    const nach = app.plan1222 === true, vor = nach ? el.nextElementSibling : el.previousElementSibling;   // PLAN 1222 : ce qu'ajoute une clé va en bas, la simulation d'abord
    if (vor && vor.hasAttribute && vor.hasAttribute("data-versuche-box")) box = vor;
    else { box = el.ownerDocument.createElement("div"); box.setAttribute("data-versuche-box", "1"); box.addEventListener("click", klick); el.parentNode.insertBefore(box, nach ? el.nextSibling : el); }
    malen();
  };
  const versucheWenn = {
    liste: () => alle.slice(),
    gruppen,
    merken: (v) => { alle = merken(alle, v); malen(); return alle.length; },
    leeren: () => { alle = []; malen(); },
    montieren: eigen,
  };
  Object.defineProperty(app, "versucheWenn", { enumerable: false, configurable: true, value: versucheWenn });
  versuchHoeren((zeile, r, e) => {
    const PL = PLW(); let element = null, elementName = "";
    try { element = PL && PL.blatt && typeof PL.blatt.id === "function" ? PL.blatt.id() || null : null; const i = element && PL.info ? PL.info(element) : null; elementName = i && i.name ? String(i.name) : ""; } catch { element = null; }
    const v = versuchAus(zeile, { ok: !!(r && r.ok === true), id: e && e.id, eingabe: e && e.eingabe, satz: r ? r.satz || r.nein || "" : "" }, { element, elementName, jetzt: jetzt() });
    if (!v) return;
    versucheWenn.merken(v);
    r.satz = r.satz ? `${r.satz} ${GEMERKT}` : r.nein ? `${r.nein} ${GEMERKT}` : GEMERKT;   // le tiroir dit où la Probe est passée (probeMachen rend r.satz)
  });
  const ws = Object.getOwnPropertyDescriptor(app, "wennSim") ? app.wennSim : null;
  if (ws && typeof ws.montieren === "function") {
    const alt = ws.montieren;
    ws.montieren = function montieren(el) { try { eigen(el || null); } catch { /* le bloc tombe : la simulation reste */ } return alt.call(this, el); };
  } else if (!Object.getOwnPropertyDescriptor(app, "wennSim")) {
    Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: { merk: {}, montieren: (el) => { try { eigen(el || null); } catch { /* rien */ } } } });
  }
  return app;
}
