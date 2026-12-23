// ============================================================
//  PLANSPIEL 1222 · K10 — LE DESSIN dans les fiches de la ville : mêmes lignes et mêmes marques que « Einsatzzusagen »
//  (docs/planspiel-1215/plan/p9-engagement.js). Rend du texte HTML ; tout texte lu est échappé. PUR.
// ============================================================
import { LAGEN } from "./dienst.js";

export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const marke = (farbe, zeichen, wort) => `<em class="pl-bau-st pl-eng-st ${esc(farbe)}"><i aria-hidden="true">${esc(zeichen)}</i>${esc(wort)}</em>`;
export const zeile = (haupt, unter, rechts = "") => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(haupt)}</b>${unter ? `<small>${esc(unter)}</small>` : ""}</span>${rechts}</div>`;
export const knopf = (tat, wort, { an = null, klein = "" } = {}) => `<button type="button" class="k10-k" data-k10-tat="${esc(tat)}"${an == null ? "" : ` aria-pressed="${an ? "true" : "false"}"`}>${esc(wort)}${klein ? `<small>${esc(klein)}</small>` : ""}</button>`;
/** Un volet : `key` garde son état ouvert quand la ville se repeint. */
export const klappe = (key, auf, kopf, inhalt) => `<details data-k10-auf="${esc(key)}"${auf.has(key) ? " open" : ""}><summary>${kopf}</summary>${inhalt}</details>`;
export const kopf = (haupt, unter, m = "") => `<span class="pl-bau-n"><b>${esc(haupt)}</b><small>${esc(unter)}</small></span>${m}`;
export const h4 = (t) => `<h4 class="pl-h4">${esc(t)}</h4>`;
export const satz = (t, klasse = "pl-satz") => `<p class="${klasse}">${esc(t)}</p>`;

export const STIL = `
.k10 details{margin:0 0 .5rem}.k10 summary{cursor:pointer;min-height:2.75rem;display:flex;align-items:center;gap:.5rem;justify-content:space-between}
.k10 summary{list-style:none}.k10 summary::-webkit-details-marker{display:none}.k10 details{overflow-x:clip}.k10 summary::after{content:"›";flex:none;width:1.25rem;height:1.25rem;line-height:1.25rem;text-align:center;font-size:var(--fs-2xl,1.25rem);color:var(--tx-muted);transform:rotate(90deg)}.k10 details[open]>summary::after{transform:rotate(-90deg)}.k10 summary>.pl-bau-n{flex:1}
.k10 .pl-eng-st.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.k10 .k10-innen{padding:0 0 .25rem .75rem;border-left:1px solid var(--linie)}
.k10 .k10-reihe{display:flex;flex-wrap:wrap;gap:.5rem;margin:.375rem 0 .75rem}
.k10 .k10-k{min-height:2.75rem;padding:.375rem .875rem;border:1px solid var(--linie);border-radius:.75rem;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md,.875rem);text-align:left;cursor:pointer}
.k10 .k10-k small{display:block;color:var(--tx-muted);font-size:var(--fs-xs,.75rem)}
.k10 .k10-k[aria-pressed=true]{border-color:var(--akzent);font-weight:700}
.k10 .k10-k:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.k10 .k10-zahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(7.5rem,1fr));gap:.5rem;margin:.5rem 0}
.k10 .k10-zahl span{display:block;padding:.5rem .625rem;border:1px solid var(--linie);border-radius:.75rem;font-size:var(--fs-sm,.8125rem);color:var(--tx-muted)}
.k10 .k10-zahl b{display:block;font-size:var(--fs-2xl,1.25rem);color:var(--tinte)}
.k10 .k10-schritt{display:flex;align-items:center;gap:.5rem}.k10 .k10-schritt .k10-k{min-width:2.75rem;text-align:center}.k10 .k10-schritt output{min-width:1.5rem;text-align:center;font-weight:700}
.k10 .pl-bau-st.pl-eng-st{text-align:left;max-width:none}
.k10 .k10-wege{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.75rem}.k10 .k10-weg .pl-h4{margin-top:0}.k10 .k10-weg{border:1px solid var(--linie);border-radius:.75rem;padding:.625rem;min-width:0}
.k10 small{overflow-wrap:anywhere}`;

const DOM = { ok: ["ok", "✓", "geprüft"], offen: ["offen", "!", "offen"], fehlt: ["rot", "✕", "fehlt"], kein: ["ruhig", "–", "nicht nötig"], ungelesen: ["ruhig", "?", "nicht gelesen"] };
function postenZeile(p, zi, pi) {
  const wer = p.planWer ? `${p.planWer} steht im Plan, kann so aber nicht arbeiten. ${p.wer ? `Vorschlag: ${p.wer}` : "Kein Vorschlag"}` : !p.wer ? "nicht besetzt" : p.fest ? `${p.wer} · im Plan` : `${p.wer} · Vorschlag, noch nicht im Plan`;
  const reserve = p.wer ? (p.freiSicher ? `Ersatz: ${p.freiSicher} ${p.freiSicher === 1 ? "Person ist" : "Personen sind"} sicher frei` : p.frei ? `Ersatz: ${p.frei} möglich, noch ohne Zusage` : "Kein Ersatz frei") : `Frei und passend: ${p.frei}${p.ohneNachweis ? `, frei ohne Nachweis: ${p.ohneNachweis}` : ""}`;
  return zeile(p.funktion, `${wer}. ${reserve}.`, marke(!p.wer ? "rot" : p.sicher && p.fest ? "ok" : "offen", !p.wer ? "✕" : p.sicher && p.fest ? "✓" : "!", !p.wer ? "offen" : !p.fest ? "Vorschlag" : p.sicher ? "steht" : "zu bestätigen"))
    + (p.wer && !p.sicher && p.antwort ? `<div class="k10-innen">${satz(p.antwort.zusage)}${satz(p.antwort.absage)}</div>` : p.wer && !p.sicher && p.fragbar ? `<div class="k10-reihe">${knopf(`antwort:${zi}:${pi}`, "Zusage und Absage durchspielen")}</div>` : "");
}
/** Un Einsatz : la preuve de l'équipe, la certitude, les obligations et le chemin. */
export function dienstZeile(z, zi, auf, { ort = true, praefix = "" } = {}) {
  const l = LAGEN[z.lage], g = z.gewissheit;
  return klappe(`${praefix}${z.id}`, auf, kopf(ort ? `${z.baustelle} · ${z.wann}` : z.wann, `${z.stunden} · ${z.lageSatz}`, marke(l.farbe, l.zeichen, l.wort)), `<div class="k10-innen">`
    + h4("Das ganze Team") + `<div class="pl-liste">${z.posten.map((p, i) => postenZeile(p, zi, i)).join("")}</div>`
    + z.planGrund.map((t) => satz(t, "pl-hinweis")).join("")
    + h4("Wie sicher ist das?") + `<div>${marke(g.farbe, g.zeichen, g.wort)}</div>` + satz(g.satz)
    + (z.weg.length ? h4("Was du tun kannst") + `<div class="pl-liste">${z.weg.map((s) => zeile(s.was, "")).join("")}</div><div class="k10-reihe">${[...new Map(z.weg.map((s) => [s.ansicht, s])).values()].map((s) => knopf(`auf:${s.ansicht}`, `${s.wort} öffnen`)).join("")}</div>` : "")
    + h4("Pflichten") + `<div class="pl-liste">${zeile("Personal", "Eignung, Abwesenheit, Doppelbelegung und 11 Std. Ruhe", marke(...(z.posten.some((p) => !p.wer) ? DOM.fehlt : z.posten.every((p) => p.sicher && p.fest) ? DOM.ok : DOM.offen)))}${z.domaenen.map((d) => zeile(d.name, d.satz, marke(...DOM[d.stand]))).join("")}</div>`
    + satz("Wünsche wie gleiches Team, kurze Wege oder weniger Wechsel ordnen nur Lösungen, die alle Pflichten erfüllen.", "pl-hinweis") + `</div>`);
}
const zahl = (n, wort) => `<span><b>${esc(n)}</b>${esc(wort)}</span>`;
export function dienstBlock(m, auf, { bau = null } = {}) {
  const Z = m.zeilen.map((z, i) => [z, i]).filter(([z]) => bau == null || z.baustelle === bau);
  if (bau != null) return Z.length ? satz("Eine Bestätigung der Eingeteilten reicht nicht: hier zählt das ganze Team mit Nachweis, Zusage und Ruhezeit.", "pl-hinweis") + Z.map(([z, i]) => dienstZeile(z, i, auf, { ort: false, praefix: "bau:" })).join("") : satz("Kein Einsatz mehr in dieser Woche.");
  const k = m.kontrolle, eng = Z.filter(([z]) => z.lage !== "bereit"), rest = Z.filter(([z]) => z.lage === "bereit");
  const gruppe = (key, wort, L) => (L.length ? klappe(key, auf, kopf(wort, `${L.length} ${L.length === 1 ? "Einsatz" : "Einsätze"}`), L.map(([z, i]) => dienstZeile(z, i, auf)).join("")) : "");
  return `<div class="k10-zahl">${Object.entries(LAGEN).map(([a, l]) => zahl(m.zahl[a], l.wort)).join("")}</div>`
    + satz(`${m.stundenBereit} von ${m.stundenAlle} stehen bereit. Gezählt werden nur ganze Teams.${m.vorbei ? ` ${m.vorbei} ${m.vorbei === 1 ? "Einsatz ist" : "Einsätze sind"} schon vorbei und zählt hier nicht mit.`.replace(/sind (.*) zählt/, "sind $1 zählen") : ""}`)
    + (Z.length ? "" : satz("In dieser Woche steht kein Einsatz mehr bevor."))
    + eng.slice(0, 5).map(([z, i]) => dienstZeile(z, i, auf)).join("") + gruppe("mehr-eng", "Weitere offene Einsätze", eng.slice(5)) + gruppe("bereit", "Bereit", rest)
    + klappe("beweis", auf, kopf("Beweis: jede Person zählt nur einmal", `${k.teamsVoll} von ${k.teams} Teams vollständig besetzbar`), `<div class="k10-innen"><div class="pl-liste">${[
      ["Verlangte Posten", k.posten], ["Im Plan und einsetzbar", k.imPlan], ["Im Plan, aber so nicht einsetzbar", k.gesperrt], ["Vorschlag, noch nicht im Plan", k.vorgeschlagen], ["Ohne Lösung", k.ohne], ["Bestätigung fehlt", k.bestaetigung]].map(([a, b]) => zeile(a, "", `<em>${esc(b)}</em>`)).join("")}</div>`
      + satz(m.suche) + (m.doppelt.length ? satz(`Im Plan doppelt eingeteilt, hier nur einmal gezählt: ${m.doppelt.join("; ")}.`) : satz("Im Plan ist niemand doppelt eingeteilt."))
      + m.maengel.map((x) => zeile(x.satz, `${x.wo.join(" · ")}${x.wer.length ? `. Möglich: ${x.wer.join(", ")}` : ""}`)).join("") + `</div>`);
}
