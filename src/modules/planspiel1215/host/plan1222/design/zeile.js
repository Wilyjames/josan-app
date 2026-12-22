// ============================================================
//  PLANSPIEL · PLAN 1222 · DESIGN — LA LIGNE FIXE DU HAUT (audit du Chef §3 et §3.5, AU-3.1 / AU-3.11 ; clé AN seulement).
//  « Unternehmen » ou la Baustelle · la semaine · le mode et l'heure des données · les sources qui manquent. Une ligne, à la même
//  place dans la ville, dans un bâtiment et en plein écran. La toucher ouvre « Stand der Daten » : tout ce que la ligne résume.
//  Rien n'est lu ni calculé ici : la semaine vient de app.zeit, l'heure du pouls (PL_PULS), le mode de leben/modus.js, les sources
//  de quellen/halten.js, l'alarme de sa propre ligne. Ce qui n'est pas connu s'écrit « nicht gelesen ».
//  Places offertes aux autres morceaux, dans l'en-tête : [data-platz="modus"] (leben/), [data-platz="sicht"] (K12, ville-modi).
// ============================================================
import { modusLage, modusHoeren, MODI } from "../leben/modus.js";
import { quellenStand, quellenStandAbonnieren } from "../quellen/halten.js";
import { quelleZeile, RANG } from "../quellen/leisteText.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const WARTET = new Set(["nicht_gelesen", "teilweise", "gehalten"]);

/** Le mode à montrer : celui du contrat commun ; au repos, une autre semaine choisie se dit déjà passée ou à venir. PUR. */
export function modusVon(lage, zeit) {
  if (lage && !lage.ruhe) return lage;
  if (zeit && zeit.jetzt === false) return zeit.art === "vergangenheit" ? MODI.verlauf : MODI.vorschau;
  return MODI.jetzt;
}
/** L'heure des données : { uhr, wort } depuis l'état du pouls ({ art, wort, text }). `wort` seulement si le direct ne tient pas. PUR. */
export function standVon(puls) {
  const m = /Stand (\d{1,2}:\d{2})/.exec((puls && puls.text) || "");
  return { uhr: m ? m[1] : null, wort: puls && (puls.art === "unterbrochen" || puls.art === "offline") ? puls.wort : null };
}
/** Les sources qui manquent : { n, laedt, namen, zeilen }. Une source sans droit ou éteinte n'est pas en attente. PUR. */
export function wartende({ quellen = [], alarm = null, geladen = true, jetzt = new Date() }) {
  const offen = quellen.filter((q) => WARTET.has(q.zustand)).sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || a.name.localeCompare(b.name, "de"));
  const zeilen = offen.map((q) => { const z = quelleZeile(q, jetzt); return { name: q.name, wort: z.wort, satz: z.satz }; });
  if (alarm) zeilen.unshift({ name: "Alarmkanal", wort: "nicht ganz gelesen", satz: alarm });
  return { n: zeilen.length, laedt: !geladen, bekannt: quellen.length > 0 || !!alarm, zeilen };
}
/** Le mot de la case des sources (le mot « Quelle » est traduit ailleurs dans l'app : « Teil »). PUR. */
export const quellenWort = (w) => (w.n ? `${w.n} ${w.n === 1 ? "Teil fehlt" : "Teile fehlen"}` : w.laedt ? "wird gelesen …" : w.bekannt ? "vollständig gelesen" : "nicht gemessen");

/** Où l'on est : le bâtiment ou la Baustelle où l'on est entré (son titre), la fiche d'une Baustelle, sinon l'entreprise. PUR. */
export function ortVon({ innen = null, karte = null, name = () => null }) {
  if (innen) return { art: "innen", text: innen };
  if (karte && /^bau\./.test(karte)) return { art: "baustelle", text: name(karte) || "Baustelle" };
  return { art: "unternehmen", text: "Unter\u00ADnehmen" };
}

let FERTIG = false;
export function zeileSetzen(win = window) {
  const dok = win.document, PL = win.PL, pl = dok.querySelector(".ps1215 .pl.pl-in-app"), kopf = pl && pl.querySelector(".pl-kopf"), S = win.PL_SEITE;
  if (!kopf || !S || FERTIG) return false;
  FERTIG = true;
  const bau = (html) => { const t = dok.createElement("template"); t.innerHTML = html; return t.content.firstChild; };
  const ort = bau('<button type="button" class="psz-ort" data-geste="planspiel-zeile-ort" aria-expanded="false" aria-controls="psz-blatt"></button>');
  const stand = bau('<div class="psz-stand" data-platz="modus"><button type="button" class="psz-modus" data-geste="planspiel-zeile-stand" aria-expanded="false" aria-controls="psz-blatt"></button></div>');
  const quellen = bau('<button type="button" class="psz-quellen" data-geste="planspiel-zeile-quellen" aria-expanded="false" aria-controls="psz-blatt"></button>');
  const sicht = bau('<div class="psz-sicht" data-platz="sicht"></div>');
  const blatt = bau('<section class="psz-blatt" id="psz-blatt" aria-label="Stand der Daten" tabindex="-1" hidden></section>');
  const kopfzeile = bau('<header><h2>Stand der Daten</h2><button type="button" class="psz-zu" aria-label="Schließen">×</button></header>'), inhalt = bau('<div></div>'); blatt.append(kopfzeile, inhalt);
  kopf.prepend(ort); kopf.append(stand, quellen, sicht); pl.append(blatt); pl.setAttribute("data-zeile", "");
  const knoepfe = [ort, stand.firstChild, quellen];

  const app = () => win.PL_APP || {};
  const name = (id) => { try { const i = PL.info(id); return i ? i.name : null; } catch { return null; } };
  const alarmEl = () => dok.querySelector('.ps1215-platz .ps-motor[data-motor-kopf="ungelesen"] .pm-alarm');
  const innenName = () => { const h = pl.hasAttribute("data-innen") ? pl.querySelector(".pl-innen :is(.pi-pfad,.pli-pfad) [aria-current]") : null; return h ? h.textContent.trim() || null : null; };
  const lage = () => {
    const st = S.stand() || {}, a = alarmEl(), an = pl.hasAttribute("data-vm") && !pl.hasAttribute("data-innen") ? sicht.querySelector('[aria-pressed="true"]') : null;
    return { sicht: an ? an.textContent.trim() : null, ort: ortVon({ innen: innenName(), karte: st.karte, name }), modus: modusVon(modusLage(), app().zeit),
      stand: standVon(win.PL_PULS && win.PL_PULS.stand ? win.PL_PULS.stand() : null), warten: wartende({ quellen: quellenStand(), alarm: a ? [...(a.querySelector(".pm-alarm-kopf") || a).childNodes].filter((n) => n.nodeName !== "B").map((n) => n.textContent).join("").trim() || a.textContent.trim() : null, geladen: !!app()._q }) };
  };
  let bild = "";
  const malen = () => {
    if (!pl.isConnected) return;
    const l = lage(), neu = JSON.stringify([l, (pl.querySelector(".zqz-woche") || {}).textContent]); if (neu === bild) return; bild = neu;
    ort.dataset.art = l.ort.art; ort.innerHTML = `<span lang="de">${esc(l.ort.text)}</span>${l.sicht ? `<small>${esc(l.sicht)}</small>` : ""}`;
    const uhr = l.stand.uhr ? `Stand ${l.stand.uhr}` : "Stand nicht gelesen";
    stand.firstChild.dataset.modus = l.modus.id; stand.firstChild.dataset.unterbrochen = l.stand.wort ? "ja" : "nein";
    stand.firstChild.innerHTML = `<b><i aria-hidden="true">${esc(l.modus.zeichen)}</i>${esc(l.modus.name)}</b><small>${esc(l.stand.wort ? `${l.stand.wort} · ${uhr}` : uhr)}</small>`;
    quellen.hidden = !l.warten.n && !l.warten.laedt && !l.warten.bekannt; quellen.dataset.fehlt = l.warten.n ? "ja" : "nein"; quellen.setAttribute("aria-label", quellenWort(l.warten));
    quellen.innerHTML = `<i aria-hidden="true">${l.warten.n ? "" : l.warten.laedt ? "…" : l.warten.bekannt ? "✓" : "○"}</i><span class="psz-quellen-w">${esc(quellenWort(l.warten))}</span>`;
    const w = pl.querySelector(".zqz-woche b"), kw = w && /KW \d+/.exec(w.textContent); pl.style.setProperty("--psz-kw", `"${kw ? kw[0] : ""}"`);
    if (!blatt.hidden) blattMalen(l);
  };
  function blattMalen(l) {
    const w = pl.querySelector(".zqz-woche"), du = pl.querySelector(".pl-titel .pl-du"), titel = pl.querySelector(".pl-titel b"), leiste = dok.querySelector('[data-geste="planspiel-quellen-auf"]');
    const woche = w ? [...w.children].map((x) => x.textContent.trim()).filter(Boolean).join(" · ") : "";
    const z = (k, v, satz) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}${satz ? `<small>${esc(satz)}</small>` : ""}</dd></div>`;
    inhalt.innerHTML = `<p>${esc([titel && titel.textContent.trim(), du && du.textContent.trim()].filter(Boolean).join(". "))}</p>
<dl>${z("Du siehst", l.ort.text.replace(/\u00AD/g, ""))}${woche ? z("Woche", woche) : ""}${z("Modus", l.modus.name, `${l.modus.satz || ""} ${l.modus.legende || ""}`.trim())}${z("Daten", l.stand.uhr ? `gelesen um ${l.stand.uhr} Uhr` : "nicht gelesen", l.stand.wort || "")}</dl>
<h3>${esc(l.warten.n ? "Das fehlt noch" : quellenWort(l.warten).replace(/^./, (c) => c.toUpperCase()))}</h3>
${l.warten.n ? `<ul>${l.warten.zeilen.map((q) => `<li><b>${esc(q.name)}</b>: ${esc(q.wort)}${q.satz ? `<small>${esc(q.satz)}</small>` : ""}</li>`).join("")}</ul>` : ""}
${leiste ? '<button type="button" class="psz-alle" data-geste="planspiel-zeile-alle-quellen">Alle Daten ansehen</button>' : ""}`;
  }
  let von = null;
  const zu = (fokus) => { if (blatt.hidden) return; blatt.hidden = true; knoepfe.forEach((k) => k.setAttribute("aria-expanded", "false")); if (fokus && von) von.focus(); };
  const auf = (k) => { const l = lage(); blattMalen(l); blatt.hidden = false; von = k; k.setAttribute("aria-expanded", "true"); blatt.focus({ preventScroll: true }); };
  knoepfe.forEach((k) => k.addEventListener("click", () => { const offen = !blatt.hidden && von === k; zu(); if (!offen) auf(k); }));
  blatt.addEventListener("click", (e) => {
    if (e.target.closest(".psz-zu")) { zu(true); return; }
    if (!e.target.closest(".psz-alle")) return;
    const b = dok.querySelector('[data-geste="planspiel-quellen-auf"]'); zu(); if (!b) return;
    if (b.getAttribute("aria-expanded") !== "true") b.click(); b.scrollIntoView({ block: "center" }); b.focus({ preventScroll: true });
  });
  pl.addEventListener("keydown", (e) => { if (e.key === "Escape" && !blatt.hidden) { e.stopPropagation(); zu(true); } }, true);
  pl.addEventListener("pointerdown", (e) => { if (!blatt.hidden && !blatt.contains(e.target) && !knoepfe.some((k) => k.contains(e.target))) zu(); }, true);

  const folgen = () => { for (const el of [kopf.querySelector(".pl-titel"), kopf.querySelector(".pl-zeit"), pl.querySelector(".pl-seite")].filter(Boolean)) tief.observe(el, { childList: true, subtree: true, characterData: true }); };   // la semaine arrive après la ville
  // les ansichten (K12) : dans la ligne quand elle est large ; sinon dans la feuille, un toucher sur le lieu l'ouvre
  const breite = () => { const rem = parseFloat(win.getComputedStyle(dok.documentElement).fontSize) || 16, ziel = pl.clientWidth / rem >= 64 ? kopf : blatt; if (sicht.parentNode !== ziel) { if (ziel === blatt) inhalt.before(sicht); else kopf.append(sicht); } };
  if (typeof win.ResizeObserver === "function") new win.ResizeObserver(breite).observe(pl);
  sicht.addEventListener("click", (e) => { if (e.target.closest("button") && sicht.parentNode === blatt) zu(); });
  // la barre de K12 (Lage, Unternehmen, Karte …) se range ici dès qu'il est posé dans l'en-tête
  const einraeumen = () => { const v = kopf.querySelector(":scope>.vm-leiste"); if (v) sicht.append(v); folgen(); breite(); };
  let geplant = false;
  function planen() { if (geplant) return; geplant = true; win.requestAnimationFrame(() => { geplant = false; malen(); }); }
  modusHoeren(planen); quellenStandAbonnieren(planen);
  const tief = new win.MutationObserver(planen);
  const beob = new win.MutationObserver(() => { einraeumen(); const i = pl.querySelector(".pl-innen"); if (i) tief.observe(i, { childList: true, subtree: true, characterData: true }); planen(); });
  beob.observe(kopf, { childList: true }); beob.observe(pl, { attributes: true, attributeFilter: ["data-innen", "data-seite", "data-vm"] });
  // l'alarme est posée à côté de la ville, parfois bien après elle ; la ville elle-même n'est pas observée
  const platz = dok.querySelector(".ps1215-platz"), neben = () => { for (const k of platz.children) if (!k.classList.contains("ps1215")) tief.observe(k, { childList: true, subtree: true }); planen(); };
  if (platz) { new win.MutationObserver(neben).observe(platz, { childList: true }); neben(); }
  einraeumen(); malen();
  return true;
}
