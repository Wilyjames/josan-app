#!/usr/bin/env node
// ============================================================
//  PLANSPIEL 1215 · O11 — LE BANC DE BOUT EN BOUT DE L'APP INTÉGRÉE (clé concept:planspiel_1215).
//  Porté du banc de la maquette (scripts/planspiel-1215/plan-pruefen.cjs, branche reprise/planspiel-maquette-1215) : les
//  mêmes mesures, mais sur l'APP réelle — le serveur vite de l'app donnée en argument, l'app entière (?dev=dispo : le compte
//  de recette, monde de démo, AUCUNE session, AUCUNE base), profil choisi à l'écran, menu « Mein digitaler Zwilling »,
//  onglet « Planspiel ». Aucun réseau : toute requête vers un autre hôte que 127.0.0.1 est coupée (page.route) et comptée ;
//  fetch / XHR / WebSocket / sendBeacon sont comptés dans la page ; le pont des gestes (PL_APP.einstellen.ja) est remplacé
//  par un témoin qui refuse et compte. Données : celles du monde de démo de l'app et de l'Übungswelt de la ville (INVENTÉES).
//
//  Usage :
//    node scripts/planspiel-1215/app-pruefen.mjs <dossier-app> [--basis <dossier-app-base>] [--aus <dossier>] [--schnell]
//    node scripts/planspiel-1215/app-pruefen.mjs --soll <dossier-maquette>   (régénère maquette-soll.json)
//  <dossier-app>   : un checkout de l'app AVEC node_modules (npm ci), par ex. reprise/planspiel-prod-1215.
//  --basis <dir>   : un checkout de la base (sans le module) : le rendu AUS de l'app est comparé au sien (DOM + capture).
//  --aus <dir>     : où écrire ERGEBNIS.md, ergebnis.json et les captures (défaut : un dossier temporaire).
//  --schnell       : sans les histoires (le plus long) ni la passe complète en 390.
//  --nur-aus       : seulement la partie A (AUS contre la base).
//  --ohne-geschichten / --nur-geschichten : les histoires (≈ 16 min dans l'app) dans une tournée à part, côte à côte.
//  --groesse 1440|390 : une seule taille (deux tournées peuvent alors tourner côte à côte) ; l'Einsatzleitung va avec 1440.
//  --tel-premium : la clé hotfix:telefon_premium_1215 allumée (attribut data-tel-premium posé) ; sans elle, éteinte.
//  Sortie 1 s'il y a du rouge, 2 si le banc n'a pas pu tourner.
//
//  Mesures (chacune en 1440 × 900 ET en 390 × 760, sauf mention) :
//   A · AUS : « Mein digitaler Zwilling » d'hier — aucun onglet, aucun style .ps1215, aucune variable de la ville, et
//       (avec --basis) le même DOM normalisé que la base ; capture comparée pixel à pixel (informatif).
//   B · AN, Geschäftsführung : la ville, chaque lieu (× 4 onglets), chaque élément, chaque ligne du catalogue, chaque réglage
//       à son lieu essayé en Probe PUIS REJETÉ (« Nein ») : 0 valeur gardée, 0 appel au geste, 0 requête, 0 écriture de
//       magasin ; les cinq questions, une fiche, une histoire (toutes en 1440), « Alles finden », Échap, la paie grise.
//   C · AN, Einsatzleitung : voit tout, ne règle rien (refus « nur Geschäftsführung »), aucun « Ich bin ».
//   D · Couverture contre la maquette : lieux, onglets, éléments, lignes, réglages (maquette-soll.json).
//   Partout : 0 erreur de console, 0 requête sortante, page ≤ fenêtre.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const SOLL_DATEI = path.resolve(HIER, "../../src/modules/planspiel1215/__tests__/pruefung/maquette-soll.json");
export const SCHALTER = "concept:planspiel_1215";
// les clés sans lesquelles « Mein digitaler Zwilling » n'est pas au menu (tagesbericht/schalter.js meinZwillingAn)
export const KARTE_GRUND = Object.freeze({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" });
export const PROFIL_KNOPF = Object.freeze({ chefin: "Geschäftsführung", master: "Administrator", einsatzleiter: "Einsatzleitung", kraftstoff: "Kraftstoff" });
export const REITER = Object.freeze(["was", "passiert", "stellen", "wenn"]);
export const GROESSEN = Object.freeze([["1440", 1440, 900], ["390", 390, 760]]);
const GR = GROESSEN;
// mots interdits dans ce qui se lit (repris tel quel de plan-pruefen.cjs) ; ce qui ressemble à du code
// ROUGES 19.12 (COORD) : une phrase de Probe qui dit que la Steuerung n'a pas pu être lue n'est PAS une Probe réussie (faux vert).
export const PROBE_KAPUTT = "nicht geladen|konnte nicht";
/** La phrase d'une Probe : « kaputt » (rien n'a pu être essayé), « nein » (refus nommé), sinon « ok ». */
export function probeSatzUrteil(t) { const x = String(t || ""); if (new RegExp(PROBE_KAPUTT, "i").test(x)) return "kaputt"; if (/nicht gespeichert|nicht möglich|Bitte/i.test(x) && !/nichts wird gespeichert/.test(x)) return "nein"; return "ok"; }
export const VERBOTEN = "\\b(Glied(?:er|ern|s)?|Totzeit|Lücke|Regelkreis|Engpass|Quelle|Soll|Median|Beobachter)\\b";
export const CODE = "[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\\b[A-Z]{2,}(?:_[A-Z0-9]+)+\\b|\\b[a-z]{3,}:[a-z][a-z_0-9#.*]+|\\.(?:jsx?|mjs|sql)\\b";

// ---------------------------------------------------------------- pur (bancs vitest : __tests__/pruefung/)
// KORREKTUR 16.12 (audit 4 §3.1, §6.1, §6.2) : ce que la ville de l'app ne montre VOLONTAIREMENT plus — l'histoire du chantier
//  (éléments des groupes Phasen, Korrekturen, Audit, Umsetzungsschritte, Umsetzung, Schalter, Anschlüsse : p1-daten.js
//  ENTWICKLUNG_GRUPPEN) et les réglages « prog:false » ou de ces groupes (app-bauen.mjs stellFuerApp). Lus dans les sources.
export const ENTWICKLUNG_ID = /^(phase\.|korr\.|audit\.|schritt\.|basis\.|grenze\.|schalter\.|anschl\.|boulevard$)/;
export const ENTWICKLUNG_STELL_GRUPPEN = Object.freeze(["Korrekturen", "Umsetzung", "Schalter", "Anschlüsse"]);
export function entwicklungStellen(quelle = path.resolve(HIER, "../../docs/planspiel-1215/stadt/schicht-stell.js")) {
  try { return JSON.parse(/window\.ZS_STELL = (\[[\s\S]*\]);/.exec(fs.readFileSync(quelle, "utf8"))[1]).filter((e) => e.prog === false || ENTWICKLUNG_STELL_GRUPPEN.includes(e.g)).map((e) => e.k); } catch { return []; }
}
/** La référence de la maquette sans ce que l'app retire volontairement. */
export function sollFuerApp(soll) {
  if (!soll) return soll; const weg = new Set(entwicklungStellen());
  return { ...soll, elemente: (soll.elemente || []).filter((id) => !ENTWICKLUNG_ID.test(String(id))), stellen: (soll.stellen || []).filter((k) => !weg.has(String(k).split("@")[0])) };
}
/** Couverture : ce que la maquette a (soll) contre ce que l'app montre (ist). Listes d'identifiants. */
export function abdeckung(soll = {}, ist = {}) {
  const aus = {};
  for (const k of ["orte", "reiter", "elemente", "zeilen", "stellen"]) {
    const s = Array.isArray(soll[k]) ? soll[k].map(String) : [], i = new Set(Array.isArray(ist[k]) ? ist[k].map(String) : []), ss = new Set(s);
    aus[k] = { soll: s.length, ist: i.size, fehlt: s.filter((x) => !i.has(x)), extra: [...i].filter((x) => !ss.has(x)) };
  }
  aus.ok = Object.values(aus).every((x) => !x.fehlt || x.fehlt.length === 0);
  return aus;
}
/** Un DOM sérialisé (liste de lignes) rendu comparable : chiffres → 0, espaces tassés, identifiants aléatoires retirés. */
export function normalisieren(zeilen = []) {
  return (zeilen || []).map((z) => String(z).replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{14,}\b/gi, "<id>").replace(/\d+/g, "0").replace(/\s+/g, " ").trim()).filter(Boolean);
}
/** Les lignes qui diffèrent (au plus n), dans l'ordre : [{ n, a, b }]. */
export function unterschiede(a = [], b = [], n = 12) {
  const out = []; const m = Math.max(a.length, b.length);
  for (let i = 0; i < m && out.length < n; i += 1) if (a[i] !== b[i]) out.push({ n: i, a: a[i] ?? "∅", b: b[i] ?? "∅" });
  return out;
}
/** Le verdict d'une mesure : vrai = tient. Les rouges sont gardés avec leur texte. */
export function richter() {
  const rot = [], zeilen = [];
  const pruef = (ok, mesure, wert, erwartet, warum = "") => { zeilen.push({ mesure, wert: String(wert), erwartet: String(erwartet), ok: !!ok }); if (!ok) rot.push(`${mesure}${warum ? ` — ${warum}` : ""}`); return !!ok; };
  return { pruef, rot, zeilen };
}
/** Les arguments de la ligne de commande. */
export function argumente(argv = []) {
  const a = { app: null, basis: null, aus: null, schnell: false, soll: null, nurAus: false, groesse: null, geschichten: "mit", telPremium: false };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--basis") a.basis = argv[++i] || null; else if (x === "--aus") a.aus = argv[++i] || null; else if (x === "--soll") a.soll = argv[++i] || null;
    else if (x === "--schnell") a.schnell = true; else if (x === "--nur-aus") a.nurAus = true; else if (x === "--groesse") a.groesse = argv[++i] || null; else if (x === "--ohne-geschichten") a.geschichten = "ohne"; else if (x === "--nur-geschichten") a.geschichten = "nur"; else if (x === "--tel-premium") a.telPremium = true; else if (!x.startsWith("--") && !a.app) a.app = x;
  }
  return a;
}
/** Une erreur de console avec sa place (url:ligne → chemin du dépôt:ligne). */
/** Une adresse quitte-t-elle la machine ? (relative, 127.0.0.1, localhost : non) */
export function fremd(u, basis = "http://127.0.0.1/") {
  try { const h = new URL(String(u), basis).hostname; return !(h === "127.0.0.1" || h === "localhost"); } catch { return true; }
}
export function fehlerOrt(text, ort) {
  const u = ort && ort.url ? String(ort.url).replace(/^https?:\/\/127\.0\.0\.1:\d+\//, "").replace(/\?.*$/, "") : "";
  return u ? `${text} (${u}:${(ort.lineNumber ?? 0) + 1})` : String(text);
}

// ---------------------------------------------------------------- dans la page
// Témoins posés AVANT l'app : tout appel réseau compté (méthode, adresse) ; WebSocket refusé ; sendBeacon refusé.
const ZEUGEN = `(() => { const Z = window.__PR = { netz: [], ws: 0, beacon: 0, speicher: [], ja: [] };
  const f0 = window.fetch; window.fetch = function (input, init) { try { const u = typeof input === "string" ? input : (input && input.url) || String(input); const m = (init && init.method) || (input && input.method) || "GET"; Z.netz.push([String(m).toUpperCase(), String(u).slice(0, 200)]); } catch (e) { /* témoin */ } return f0.apply(this, arguments); };
  const o0 = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u) { try { Z.netz.push([String(m).toUpperCase(), String(u).slice(0, 200)]); } catch (e) { /* témoin */ } return o0.apply(this, arguments); };
  const W0 = window.WebSocket; window.WebSocket = function (u, p) { let h = ""; try { h = new URL(String(u), location.href).hostname; } catch (e) { /* adresse illisible */ } if (h === "127.0.0.1" || h === "localhost") return new W0(u, p); Z.ws += 1; Z.netz.push(["WS", String(u).slice(0, 200)]); throw new Error("WebSocket im Prüfstand gesperrt"); }; window.WebSocket.prototype = W0.prototype; Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  if (navigator.sendBeacon) navigator.sendBeacon = function (u) { Z.beacon += 1; Z.netz.push(["BEACON", String(u).slice(0, 200)]); return false; };
})();`;

// le magasin de l'app (window.storage) : chaque écriture comptée pendant les essais ; le pont des gestes : témoin qui refuse
const WAECHTER = `(() => { const Z = window.__PR;
  const st = window.storage; if (st && !st.__pr) { for (const k of Object.keys(st)) { if (typeof st[k] === "function" && /set|put|write|del|remove|clear/i.test(k)) { const f = st[k]; st[k] = function () { Z.speicher.push([k, String(arguments[0]).slice(0, 80)]); return f.apply(this, arguments); }; } } st.__pr = true; }
  const A = window.PL_APP; if (A && A.einstellen && !A.einstellen.__pr) { A.einstellen.ja = async (k, v) => { Z.ja.push([k, v]); return { ok: false, satz: "Prüfstand: nicht gespeichert." }; }; A.einstellen.__pr = true; }
  return { speicher: !!(st && st.__pr), ja: !!(A && A.einstellen && A.einstellen.__pr) }; })()`;

export const vorspann = (vq, cq) => `window.__B = (() => { const VERB = new RegExp(${JSON.stringify(vq)}), CODE = new RegExp(${JSON.stringify(cq)}, "g"); const probeUrteil = ${probeSatzUrteil.toString().replace("PROBE_KAPUTT", JSON.stringify(PROBE_KAPUTT))};
  const erlaubt = (t) => String(t || "").replace(/(Der|Den|den|der|Im|im|zum|Zum) Regelkreis(?: ansehen)?/g, "").replace(/› Regelkreis[^\\n]*/g, "");
  const schlecht = (t) => { const s = erlaubt(t); const out = []; const m = VERB.exec(s); if (m) out.push("mot: " + m[0] + " … " + s.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\\s+/g, " ")); const h = /\\d\\s?h\\b/.exec(s); if (h) out.push("h: " + s.slice(Math.max(0, h.index - 20), h.index + 12).replace(/\\s+/g, " ")); return out; };
  const code = (t) => { const s = String(t || ""); const m = s.match(CODE); return m ? [...new Set(m)].slice(0, 3).map((x) => "code: " + x + " … " + s.slice(Math.max(0, s.indexOf(x) - 30), s.indexOf(x) + 50).replace(/\\s+/g, " ")) : []; };
  const kaputt = (t) => /undefined|\\bNaN\\b|\\[object |\\bnull\\b/.test(String(t || ""));
  return { schlecht, code, kaputt, probeUrteil }; })();`;

// ---------- la ville et la page (repris de plan-pruefen.cjs « stadt », sans « Ich bin ») ----------
async function stadt(page) {
  return page.evaluate(async (vq) => {
    const VERB = new RegExp(vq), K = PL.karte, O = K.ORT, ids = Object.keys(O), svg = K.svg(), H = K.haeuser(), zone = (i, j) => (i >= 23 && j >= 23 ? "feld" : i < j ? "west" : "ost");
    const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), elemente = PL.ids().filter((id) => !PL.ORT.has(id) && PL.info(id)), q = (id) => (window.CSS && CSS.escape ? CSS.escape(id) : id), aus = {};
    aus.orte = ids.length; aus.ortePL = PL.ORTE().length; aus.orteNichtImPlan = PL.ORTE().map((o) => o.id).filter((id) => !O[id]);
    aus.ohneBild = ids.filter((id) => !svg.querySelector(`.orte .o[data-o="${q(id)}"]`)); aus.ohneChip = ids.filter((id) => !svg.querySelector(`.chips .o[data-o="${q(id)}"]`));
    aus.haeuser = H.length; aus.elemente = elemente.length; aus.zeilen = PL.kat().length; aus.elementeOhneHaus = elemente.filter((id) => !K.haus(id)).length;
    aus.zeilenMitHaus = new Set(H.filter((z) => z.zeile != null).map((z) => z.zeile)).size; aus.doppelt = H.length - new Set(H.map((z) => z.i * 1000 + z.j)).size;
    aus.fremd = H.filter((z) => { const o = O[z.ort]; return !/^(org|zw|bed)/.test(z.ort) && zone(Math.floor(o.i), Math.floor(o.j)) !== zone(z.i, z.j); }).length;
    aus.lohn = H.filter((z) => z.lohn).length; aus.ohneName = H.filter((z) => !K.hausName(z)).length;
    { const st = document.querySelector(".ps1215 .pl-start"); aus.start = !!st && !st.hidden; const r = st && !st.hidden ? st.getBoundingClientRect() : null, k = document.querySelector(".ps1215 .pl-karte").getBoundingClientRect(); aus.startDeckt = r ? Math.round(Math.max(0, Math.min(r.right, k.right) - Math.max(r.left, k.left)) * Math.max(0, Math.min(r.bottom, k.bottom) - Math.max(r.top, k.top)) / (k.width * k.height) * 100) : 0; const zu = st && st.querySelector("[data-zu]"); if (zu) zu.click(); await warte(60); aus.startZu = !st || st.hidden; }
    const lohnT = new Set(), lohnLesen = () => { const t = [...svg.querySelectorAll('.chips .o[data-o="prof.lohn"] text')].map((x) => x.textContent).join(" · "); if (t) lohnT.add(t); };
    const chipTexte = () => [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent).join(" · "));
    const texte = new Set(); K.anfang(); await warte(120); chipTexte().forEach((t) => texte.add(t)); lohnLesen();
    const boxen = [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [g.dataset.o, g.getBoundingClientRect()]); const ueber = [];
    for (let i = 0; i < boxen.length; i += 1) for (let j = i + 1; j < boxen.length; j += 1) { const p = boxen[i][1], r = boxen[j][1], bx = Math.min(p.right, r.right) - Math.max(p.left, r.left), by = Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top); if (bx > 3 && by > 3) ueber.push(`${boxen[i][0]}×${boxen[j][0]}`); }
    aus.chipsSichtbar = boxen.length; aus.chipsUeber = ueber; { const n = svg.querySelector(".chips .chip-n"); aus.chipSchrift = n ? Math.round(+n.getAttribute("font-size") * (n.getBoundingClientRect().height / n.getBBox().height) * 10) / 10 : 0; }
    K.ganz(0); await warte(80); chipTexte().forEach((t) => texte.add(t)); lohnLesen();
    for (const k of [0.8, 1.3, 2.2]) { K.fliegen({ x: K.W / 2, y: K.H / 2, k }, 0); await warte(80); chipTexte().forEach((t) => texte.add(t)); lohnLesen(); }
    const zeichen = document.querySelector(".ps1215 .pl-zeichen"); if (zeichen) zeichen.open = true;
    const sicht = [(document.querySelector(".ps1215 .pl-kopf") || {}).innerText || "", zeichen ? zeichen.innerText : "", ...texte, ...[...svg.querySelectorAll(".t-boden")].map((t) => t.textContent)]; if (zeichen) zeichen.open = false;
    const hausNamen = H.map((z) => K.hausName(z));
    aus.verbotenSicht = sicht.filter((t) => VERB.test(t || "") || /\d\s?h\b/.test(t || "")).slice(0, 12); aus.verbotenHaus = [...new Set(hausNamen.filter((t) => VERB.test(t) || /\d\s?h\b/.test(t)))].slice(0, 12);
    // toucher une maison (60 essais)
    let treffer = 0, davor = 0, daneben = 0, held = 0, ohneKarte = 0; const proben = []; for (let n = 0; n < 60; n += 1) proben.push(H[Math.floor((n + 0.5) * (H.length / 60))]);
    const gehoert = []; K.an("haus", (z) => gehoert.push(z)); K.an("klick", (id) => gehoert.push({ held: id }));
    for (const z of proben) { PL.blatt.schliessen(); K.fliegen({ x: z.x, y: z.y - z.h / 2, k: 3 }, 0); await warte(30); const s = K.zuSchirm(z.x, z.y - z.h), r = document.querySelector(".ps1215 .pl-karte").getBoundingClientRect(), x = r.left + s.x, y = r.top + s.y, n0 = gehoert.length;
      const ziel = document.elementFromPoint(x, y); if (ziel && ziel.closest(".pl-karte")) { ziel.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); ziel.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); }
      const g = gehoert[n0]; if (!g) daneben += 1; else if (g.held) held += 1; else if (g === z) treffer += 1; else if (g.i + g.j > z.i + z.j) davor += 1; else daneben += 1;
      if (g && !PL.blatt.id() && PL.blatt.zeile() == null) ohneKarte += 1; }
    aus.klick = { proben: proben.length, treffer, davor, held, daneben, ohneKarte }; PL.blatt.schliessen();
    // un grand bâtiment : fiche à 4 onglets + liens
    K.anfang(); await warte(100); { const g = svg.querySelector('.orte .o[data-o="prof.einsatzleiter"]'), r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.45; g.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 9, pointerType: "mouse", bubbles: true, isPrimary: true })); g.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: y, pointerId: 9, pointerType: "mouse", bubbles: true, isPrimary: true })); await warte(150);
      const bl = document.querySelector(".ps1215 .pl-blatt"); aus.fiche = { name: (bl.querySelector("h2") || {}).textContent || "", reiter: bl.querySelectorAll(".pl-reiter button").length, reiterIds: [...bl.querySelectorAll(".pl-reiter button")].map((b) => b.dataset.reiter || ""), boegen: svg.querySelectorAll(".bezuege .bz").length, id: PL.blatt.id() }; }
    { const s = document.querySelector(".ps1215 .pl-seite").getBoundingClientRect(); aus.seiteIn = s.left >= -1 && s.right <= window.innerWidth + 1 && s.bottom <= window.innerHeight + 1 && s.top >= -1; aus.breitMitKarte = document.documentElement.scrollWidth; }
    PL.blatt.schliessen();
    aus.fragen = []; for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { PL_SEITE.frage(f, true); await warte(60); const el = document.querySelector(".ps1215 .pl-frage"); aus.fragen.push([f, !el.hidden && el.innerText.length > 120, (el.querySelector("h2") || {}).textContent || ""]); }
    aus.fragenKnopf = document.querySelectorAll(".ps1215 .pl-fragen button").length; PL_SEITE.frage(null);
    PL.ruf("spiel", "ev:krank"); await warte(60); { const sp = document.querySelector(".ps1215 .pl-spiel"); let n = 1; aus.spiel = { sichtbar: !sp.hidden, text: sp.innerText.length > 40 }; while (PL.spiel.aktiv() && n < 60 && sp.querySelector('[data-sp="weiter"]')) { const ja = sp.querySelector('[data-sp="ja"]'); if (ja) ja.click(); PL.spiel.taste({ key: "ArrowRight" }); n += 1; } aus.spiel.schritte = n; PL.spiel.ende(); aus.spielZu = sp.hidden; }
    aus.lohnBild = !!svg.querySelector('.orte .o.o-lohn[data-o="prof.lohn"]'); aus.lohnText = [...lohnT].join(" ¦ ");
    aus.dom = { select: document.querySelectorAll("select").length, selectStadt: document.querySelectorAll(".ps1215 select").length, datum: document.querySelectorAll('.ps1215 input[type="date"],.ps1215 input[type="time"],.ps1215 input[type="datetime-local"]').length };
    aus.breit = { doc: document.documentElement.scrollWidth, fenster: window.innerWidth };
    aus.ichKnopf = document.querySelectorAll(".ps1215 .pl-wk.ich").length; aus.inApp = document.querySelectorAll(".ps1215 .pl-in-app").length; aus.ich = PL_SEITE.stand().ich;
    K.anfang();
    return aus;
  }, VERBOTEN);
}

// ---------- la couverture (identifiants) ----------
async function ist(page) {
  return page.evaluate(() => {
    const B = PL.blatt; B.oeffnen(PL.ORTE()[0].id, "was"); const reiter = [...document.querySelectorAll(".pl-blatt .pl-reiter button")].map((b) => b.dataset.reiter || b.textContent.trim()); B.schliessen();
    return { orte: PL.ORTE().map((o) => o.id), reiter, elemente: PL.ids().filter((id) => !PL.ORT.has(id) && PL.info(id)), zeilen: PL.kat().map((z, n) => z.id || String(n)), stellen: PL.motor.katalog().map((s) => s.k) };
  });
}

async function orte(page) {
  return page.evaluate(async () => { const B = PL.blatt, bl = document.querySelector(".ps1215 .pl-blatt"), aus = { n: 0, reiter: 0, leer: [], kaputt: [], worte: [], code: [], stell: 0 };
    const inhalt = () => ((bl.querySelector(".pl-blatt-i") || {}).innerText || "").trim().length;
    for (const o of PL.ORTE()) { aus.n += 1; for (const r of ["was", "passiert", "stellen", "wenn"]) { B.oeffnen(o.id, r); for (let w = 0; w < 40 && inhalt() < 12; w += 1) await new Promise((ok) => setTimeout(ok, 25)); if (r === "stellen" && bl.querySelector("[data-einstellen]")) await new Promise((ok) => setTimeout(ok, 30)); const t = bl.innerText; aus.reiter += 1; if (B.id() !== o.id || B.reiter() !== r || !bl.querySelector("h2") || bl.querySelector(".pl-blatt-i").innerText.trim().length < 12) aus.leer.push(`${o.id}/${r}`); if (__B.kaputt(t)) aus.kaputt.push(`${o.id}/${r}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${o.id}/${r} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${o.id}/${r} ${x}`)); }
      aus.stell += B.stListe(o.id).length; }
    B.schliessen(); return aus; });
}
async function elemente(page) {
  return page.evaluate(() => { const B = PL.blatt, bl = document.querySelector(".ps1215 .pl-blatt"), L = PL.ids().filter((id) => !PL.ORT.has(id)), aus = { n: 0, offen: 0, leer: [], kaputt: [], worte: [], code: [], lohn: 0, lohnOffen: [] };
    for (const id of L) { const i = PL.info(id); if (!i) continue; aus.n += 1; PL_SEITE.oeffne(id); if (B.id() !== id) { aus.leer.push(id); continue; } aus.offen += 1; let t = bl.innerText;
      if (!bl.querySelector("h2").textContent.trim() || bl.querySelector(".pl-blatt-i").innerText.trim().length < 8) aus.leer.push(id);
      if (i.lohn) { aus.lohn += 1; if (bl.querySelector(".pl-blatt-f .pl-kn")) aus.lohnOffen.push(id); }
      if (aus.n % 3 === 0) for (const r of ["was", "wenn"]) { B.oeffnen(id, r); t += " " + bl.innerText; }   // comme la maquette : un élément sur trois relu sur deux onglets de plus
      if (__B.kaputt(t)) aus.kaputt.push(id); __B.schlecht(t).forEach((x) => aus.worte.push(`${id} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${id} ${x}`)); }
    B.schliessen(); return aus; });
}
async function zeilen(page) {
  return page.evaluate(() => { const B = PL.blatt, bl = document.querySelector(".ps1215 .pl-blatt"), K = PL.kat(), aus = { n: K.length, offen: 0, leer: [], kaputt: [], worte: [], code: [], lohn: 0, lohnOffen: [] };
    K.forEach((z, n) => { PL_SEITE.oeffneZeile(n); if (B.zeile() !== n) { aus.leer.push(n); return; } aus.offen += 1; const t = bl.innerText; if (!bl.querySelector("h2").textContent.trim()) aus.leer.push(n);
      const lohn = (z.v || [])[0] === "lohn" || z.d === "lohn" || /lohn/i.test(z.m || ""); if (lohn) { aus.lohn += 1; if (!bl.querySelector(".pl-schutz") || /Selbstständigkeit einstellen/.test(t)) aus.lohnOffen.push(n); }
      if (__B.kaputt(t)) aus.kaputt.push(n); __B.schlecht(t).forEach((x) => aus.worte.push(`#${n} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`#${n} ${x}`)); });
    B.schliessen(); return aus; });
}
// chaque réglage à son lieu : essai (Probe) PUIS « Nein » — rien n'est gardé, rien n'est écrit
async function stellen(page) {
  return page.evaluate(async () => { const B = PL.blatt, M = PL.motor, K = PL.karte, Z = window.__PR, bl = document.querySelector(".ps1215 .pl-blatt"), S = M.katalog(), q = (k) => (window.CSS && CSS.escape ? CSS.escape(k) : k);
    const aus = { n: S.length, art: {}, ohneOrt: [], fremderOrt: [], amLohn: 0, fest: 0, nichtGebaut: 0, probiert: 0, probeOffen: 0, verworfen: 0, abgelehnt: 0, gesten: 0, ohneBlock: [], kaputt: [], worte: [], code: [], grund: {}, optZu: 0, optZuKlickbar: 0, appGeste: 0 };
    const netz0 = Z.netz.length, speicher0 = Z.speicher.length, ja0 = Z.ja.length, w0 = Object.keys(M.MOTOR.w).length, v0 = M.MOTOR.v.length;
    aus.darf = M.darfStellen(); const E = window.PL_APP && window.PL_APP.einstellen;
    const wert = (s) => { const v0 = M.wert(s); if (s.art === "zahl") { const st = M.schritt(s), b = typeof v0 === "number" ? v0 : typeof s.s === "number" ? s.s : s.min || 0; let v = Math.round((b + st) * 100) / 100; if (s.max != null && v > s.max) v = Math.round((b - st) * 100) / 100; return v; } if (s.art === "schalter") return !(v0 === true);
      if (s.art === "wahl" || s.art === "stufe") { const o = (s.opt || []).find((x) => x.w !== "" && String(x.w) !== String(v0) && !M.optSperre(x)); return o ? o.w : undefined; } return null; };
    const jeOrt = new Map(); S.forEach((s) => { aus.art[s.art] = (aus.art[s.art] || 0) + 1; if (!s.orte.length) aus.ohneOrt.push(s.k); s.orte.forEach((o) => { if (!K.ORT[o]) aus.fremderOrt.push(`${s.k}@${o}`); }); const ort = s.orte.find((x) => !PL.info(x).lohn); if (!ort) { aus.amLohn += 1; return; } if (!jeOrt.has(ort)) jeOrt.set(ort, new Map()); const G = jeOrt.get(ort); if (!G.has(s.g)) G.set(s.g, []); G.get(s.g).push(s); });
    for (const [ort, G] of jeOrt) for (const [g, ss] of G) { B.oeffnen(ort, "stellen", { offen: [`sg:${g}`, `sga:${g}`] });
      { const t = bl.innerText; if (__B.kaputt(t)) aus.kaputt.push(`${ort}/${g}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${ort}/${g} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${ort}/${g} ${x}`)); }
      aus.optZu += bl.querySelectorAll(".pl-wahl button.zu").length; aus.optZuKlickbar += bl.querySelectorAll(".pl-wahl button.zu:not([disabled])").length;
      for (const s of ss) { if (!bl.querySelector(`[data-st="${q(s.k)}"]`)) { aus.ohneBlock.push(`${s.k}@${ort}`); continue; }
        if (E && E.art(s.k) === "geste") aus.appGeste += 1;
        if (s.art === "sperre" || s.zu) { aus.fest += 1; if (bl.querySelector(`[data-st="${q(s.k)}"] [data-pm],[data-st="${q(s.k)}"] [data-wahl],[data-st="${q(s.k)}"] [data-schalt],[data-st="${q(s.k)}"] [data-geste]`)) aus.ohneBlock.push(`fest-mais-réglable ${s.k}`); continue; }
        if (s.prog === false) aus.nichtGebaut += 1;
        if (s.art === "geste") { aus.gesten += 1; const nein = M.pruefen(s, null); if (nein) { aus.abgelehnt += 1; aus.grund[nein.slice(0, 44)] = (aus.grund[nein.slice(0, 44)] || 0) + 1; } continue; }
        const v = wert(s); if (v === undefined) continue; B.probeSetzen(s, v); aus.probiert += 1; const blk = bl.querySelector(`[data-st="${q(s.k)}"] .pl-probe`); if (!blk) { aus.ohneBlock.push(`sans essai ${s.k}@${ort}`); B.probeAus(); continue; } aus.probeOffen += 1;
        const t = blk.innerText; if (__B.kaputt(t)) aus.kaputt.push(`essai ${s.k}`); __B.schlecht(t).forEach((x) => aus.worte.push(`essai ${s.k} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`essai ${s.k} ${x}`));
        const nein = M.pruefen(s, v); if (nein) { aus.abgelehnt += 1; aus.grund[nein.slice(0, 44)] = (aus.grund[nein.slice(0, 44)] || 0) + 1; }
        const nk = blk.querySelector("[data-nein]"); if (nk) { nk.click(); aus.verworfen += 1; } else B.probeAus();
        if (bl.querySelector(`[data-st="${q(s.k)}"] .pl-probe`)) aus.ohneBlock.push(`essai resté ouvert ${s.k}`); } }
    B.schliessen();
    aus.gehalten = Object.keys(M.MOTOR.w).length - w0; aus.verlauf = M.MOTOR.v.length - v0; aus.netz = Z.netz.slice(netz0).filter((x) => { try { const h = new URL(x[1], location.href).hostname; return !(h === "127.0.0.1" || h === "localhost") || !/^(GET|HEAD|WS)$/.test(x[0]); } catch (e) { return true; } }); aus.speicher = Z.speicher.slice(speicher0); aus.ja = Z.ja.slice(ja0);
    // le pont de l'app : les clés à geste réel, leur droit pour CE profil (le droit du serveur gagne)
    aus.pont = E ? { sollGesamt: [E.art("soll.gesamt"), E.darf("soll.gesamt")], lohn: E.art("soll.glied.6") } : null;
    // les droits : un réglage essayé par ce profil (refus attendu hors Geschäftsführung / Administrator)
    const z3 = M.eins("soll.glied.3"); aus.rechtZiel = M.pruefen(z3, 90) || ""; B.oeffnen("g3", "stellen"); B.probeSetzen(z3, 90); aus.probeNachRecht = !!bl.querySelector(`[data-st="${q(z3.k)}"] .pl-probe`); B.probeAus(); B.schliessen();
    return aus; });
}
const o5 = (page) => page.evaluate(async () => { PL.blatt.oeffnen("prof.chefin", "stellen"); for (let i = 0; i < 60 && !document.querySelector(".ps1215 .pl-blatt [data-einstellen]"); i += 1) await new Promise((ok) => setTimeout(ok, 25)); const ja = !!document.querySelector(".ps1215 .pl-blatt [data-einstellen]"); PL.blatt.schliessen(); return ja; });
async function stellenO5(page) {
  return page.evaluate(async () => { const B = PL.blatt, Z = window.__PR, bl = document.querySelector(".ps1215 .pl-blatt"), warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const bis = async (f, n = 60) => { for (let i = 0; i < n; i += 1) { const x = f(); if (x) return x; await warte(25); } return null; };
    const klick = (el) => { el.dispatchEvent(new MouseEvent("click", { bubbles: true })); };
    const aus = { o5: true, n: PL.motor.katalog().length, orte: 0, zeilen: 0, schluessel: [], stand: {}, probiert: 0, probeOffen: 0, probeOk: 0, probeNein: 0, ohneProbe: [], ohneProbeWarum: {}, verworfen: 0, kaputt: [], worte: [], code: [], ohneBlock: [], grauKlickbar: 0, darf: PL.motor.darfStellen() };
    const netz0 = Z.netz.length, speicher0 = Z.speicher.length, ja0 = Z.ja.length, w0 = JSON.stringify((window.PL_APP || {}).werte || null), m0 = Object.keys(PL.motor.MOTOR.w).length;
    const keys = new Set();
    for (const o of PL.ORTE()) { B.oeffnen(o.id, "stellen"); const box = await bis(() => bl.querySelector("[data-einstellen]")); if (!box) continue; aus.orte += 1; await warte(20);
      { const t = box.innerText; if (__B.kaputt(t)) aus.kaputt.push(`${o.id}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${o.id} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${o.id} ${x}`)); }
      const zeilen = [...box.querySelectorAll("button[data-key]")].map((b) => [b.dataset.key, b.dataset.stand, b.disabled]);
      for (const [k, stand, zu] of zeilen) { aus.zeilen += 1; keys.add(k); aus.stand[stand] = (aus.stand[stand] || 0) + 1; if (stand === "grau" && !zu) aus.grauKlickbar += 1;
        if (stand !== "geste") continue;
        const b = [...bl.querySelectorAll("[data-einstellen] button[data-key]")].find((x) => x.dataset.key === k); if (!b) { aus.ohneBlock.push(`${k}@${o.id}`); continue; } klick(b);
        const det = await bis(() => { const d = bl.querySelector(`[data-einstellen][data-key="${CSS.escape(k)}"]`); return d; }, 160);   /* 19.12 (C) : 4 s au lieu de 1,5 s (charge de la tournée) — attente seule, aucun verdict changé */ if (!det) { aus.ohneBlock.push(`sans fiche ${k}@${o.id}`); continue; }
        const plus = det.querySelector('button[aria-label="mehr"]:not([disabled])'), wahl = [...det.querySelectorAll('[role="group"][aria-label="Auswahl"] button:not([disabled])')].find((x) => x.getAttribute("aria-pressed") !== "true"), grund = det.querySelector('input[type="text"]:not([disabled])');
        if (plus) klick(plus); else if (wahl) klick(wahl);
        if (grund) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(grund, "Prüfstand: nur eine Probe, nichts speichern."); grund.dispatchEvent(new Event("input", { bubbles: true })); }
        await warte(20); const pk = await bis(() => { const x = bl.querySelector("[data-einstellen] [data-probe]"); return x && !x.disabled ? x : null; }, 8);
        if (!pk) { aus.ohneProbe.push(`${k}@${o.id}`); aus.ohneProbeWarum[`${k}@${o.id}`] = (() => { if (/Die Auswahl kommt aus den Daten des Tages/.test(det.innerText || "")) return "daten"; const g = det.querySelector('[role="group"][aria-label="Auswahl"]'), rest = g ? [...g.querySelectorAll("button")].filter((x) => x.getAttribute("aria-pressed") !== "true") : []; return rest.length && rest.every((x) => x.disabled && x.title === "Gesperrt") ? "schloss" : ""; })(); } else { aus.probiert += 1; klick(pk); const satz = await bis(() => bl.querySelector("[data-einstellen] [data-probe-satz]"), 160);
          if (!satz) aus.ohneBlock.push(`sans phrase de Probe ${k}@${o.id}`); else { aus.probeOffen += 1; const t = satz.innerText, u = __B.probeUrteil(t); if (u === "kaputt") aus.ohneBlock.push(`Probe ohne Steuerung (« ${t.replace(/\s+/g, " ").slice(0, 60)} ») ${k}@${o.id}`); else if (u === "nein") aus.probeNein += 1; else aus.probeOk += 1;
            if (__B.kaputt(t)) aus.kaputt.push(`essai ${k}`); __B.schlecht(t).forEach((x) => aus.worte.push(`essai ${k} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`essai ${k} ${x}`)); } }
        if (bl.querySelector("[data-einstellen] [data-bestaetigen]")) aus.ohneBlock.push(`dialogue « Ja » ouvert sans clic ${k}`);
        const zurueck = [...bl.querySelectorAll("[data-einstellen] button")].find((x) => /Alle Einstellungen/.test(x.textContent)); if (zurueck) { klick(zurueck); aus.verworfen += 1; await bis(() => !bl.querySelector("[data-einstellen][data-key]")); } } }
    B.schliessen();
    aus.schluessel = [...keys]; aus.amLohn = PL.motor.katalog().filter((s) => !s.orte.find((x) => !PL.info(x).lohn)).map((s) => s.k); aus.gehalten = Object.keys(PL.motor.MOTOR.w).length - m0; aus.verlauf = 0; aus.werteGleich = JSON.stringify((window.PL_APP || {}).werte || null) === w0;
    aus.netz = Z.netz.slice(netz0).filter((x) => { try { const h = new URL(x[1], location.href).hostname; return !(h === "127.0.0.1" || h === "localhost") || !/^(GET|HEAD|WS)$/.test(x[0]); } catch (e) { return true; } }); aus.speicher = Z.speicher.slice(speicher0); aus.ja = Z.ja.slice(ja0);
    const E = window.PL_APP && window.PL_APP.einstellen; aus.pont = E ? { sollGesamt: [E.art("soll.gesamt"), E.darf("soll.gesamt")], lohn: E.art("soll.glied.6") } : null;
    const z3 = PL.motor.eins("soll.glied.3"); aus.rechtZiel = PL.motor.pruefen(z3, 90) || "";
    return aus; });
}
// Probe d'un Ziel : le vrai moteur recalcule (tableau d'effet, étiquette), puis « Nein » : tout revient ; les 5 crans
async function probeWirkung(page) {
  return page.evaluate(async () => { const B = PL.blatt, M = PL.motor, K = PL.karte, bl = document.querySelector(".ps1215 .pl-blatt"), warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), aus = {};
    const z3 = M.eins("soll.glied.3"), chip = () => [...K.svg().querySelectorAll('.chips .o[data-o="g3"] text')].map((t) => t.textContent).join(" · ");
    PL_SEITE.oeffne("g3", "stellen"); await warte(30); aus.chipVor = chip(); B.probeSetzen(z3, 90); await warte(30);
    aus.tabelle = bl.querySelectorAll(".pl-wirk tbody tr").length; aus.chipProbe = chip(); aus.gehaltenWaehrend = Object.keys(M.MOTOR.w).length;
    const nk = bl.querySelector(`[data-st="${CSS.escape(z3.k)}"] .pl-probe [data-nein]`); if (nk) nk.click(); else B.probeAus(); await warte(30); aus.chipNach = chip(); aus.gehalten = Object.keys(M.MOTOR.w).length;
    const sg = M.eins("selbst.global"); aus.stufen = []; for (const n of [1, 2, 3, 4]) { const o = sg.opt.find((x) => +String(x.w)[0] === n || +x.w === n); const st = M.domStand("netz", { "selbst.global": o ? o.w : n, "autopilot.meister": true }), st0 = M.domStand("netz", { "selbst.global": o ? o.w : n }); aus.stufen.push([n, st.stufe, st.art, st0.art]); }
    aus.lohnStufe = M.selbstStufe("lohn"); B.schliessen(); return aus; });
}
async function geschichten(page) {
  return page.evaluate(async () => { const S = PL.spiel, A = PL.A, sp = document.querySelector(".ps1215 .pl-spiel"), aus = { arten: {}, n: 0, schritte: 0, ohne: [], kaputt: [], worte: [], code: [], lohnGespielt: [], entscheidungen: 0, machbar: [], draussen: null };
    const t0 = performance.now(), L = []; A.ablaeufe().forEach((a) => L.push(`abl:${a.id}`)); PL.ids().filter((id) => /^kette\.[a-z_]+$/.test(id)).forEach((id) => L.push(`kette:${id.slice(6)}`));
    A.stadt().konzept.ereignisse.forEach((e) => L.push(`ev:${e.id}`)); A.signale().forEach((s) => L.push(`sig:${s.typ}`)); S.ausloeser().forEach((d) => L.push(`dr:${d.id}`)); PL.Z.SZENARIEN.forEach((s) => L.push(`sz:${s.id}`));
    [...PL.PROFILE, "mitarbeiter", "sakra"].forEach((p) => { L.push(`profil:${p}`); if (p !== "mitarbeiter" && p !== "sakra") L.push(`ausfall:${p}`); }); L.push("kreis", "stunde", "tour");
    PL.ORTE().forEach((o) => { L.push(`warum:${o.id}`, `verlauf:${o.id}`); }); PL.ids().filter((id, n) => !PL.ORT.has(id) && n % 9 === 0).forEach((id) => { L.push(`warum:${id}`, `verlauf:${id}`, `undwenn:${id}`); });
    for (const k of L) { const art = k.split(":")[0], g = S.geschichte(k); aus.arten[art] = aus.arten[art] || { n: 0, gespielt: 0, schritte: 0 }; aus.arten[art].n += 1;
      if (!g || !g.schritte || !g.schritte.length) { if (!/^(warum|verlauf|undwenn|kette|ausfall|profil)/.test(art)) aus.ohne.push(k); continue; }
      if (/machbar/i.test(k)) aus.machbar.push(k);
      g.schritte.forEach((st, n) => { if (st.grau && st.ent) aus.lohnGespielt.push(`${k}#${n + 1}`); if (st.ent) aus.entscheidungen += 1; });
      if (!S.start(k)) { aus.ohne.push(`${k} (start)`); continue; } aus.n += 1; aus.arten[art].gespielt += 1; let n = 0, weiter = true;
      while (weiter && n < 80) { n += 1; const t = sp.innerText; if (sp.hidden || t.length < 20) aus.kaputt.push(`${k}#${n} vide`); if (__B.kaputt(t)) aus.kaputt.push(`${k}#${n}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${k}#${n} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${k}#${n} ${x}`));
        const ja = sp.querySelector('[data-sp="ja"]'); if (ja) { (n % 2 ? ja : sp.querySelector('[data-sp="nein"]')).click(); }
        weiter = !!sp.querySelector('[data-sp="weiter"]') && S.taste({ key: "ArrowRight" }); }
      aus.schritte += n; aus.arten[art].schritte += n; S.ende(); if (S.aktiv()) aus.kaputt.push(`${k} reste ouvert`);
      if (!aus.draussen && !document.querySelector(".ps1215 .pl-spiel")) aus.draussen = { k, pas: n, nach: Math.round((performance.now() - t0) / 1000), seite: document.body.innerText.replace(/\s+/g, " ").slice(0, 160) }; }   // la ville a quitté la page (retour à « Mein Zwilling ») pendant cette histoire
    PL_SEITE.dauerStart(); await new Promise((ok) => setTimeout(ok, 120)); aus.dauer = { laeuft: PL_SEITE.stand().dauer && S.aktiv() }; S.ende(); aus.dauer.aus = !PL_SEITE.stand().dauer && !S.aktiv();
    return aus; });
}
// les cinq panneaux, « Ich bin » absent dans l'app, « Alles finden », Échap
async function seite(page, profil) {
  return page.evaluate(async (profil) => { const B = PL.blatt, S = PL.spiel, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), decke = document.querySelector(".ps1215 .pl-decke"), fr = document.querySelector(".ps1215 .pl-frage"), aus = { fragen: [], worte: [], code: [], kaputt: [] };
    for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { PL_SEITE.frage(f, true); let g = 0; while (g < 60) { const zu = fr.querySelector('.pl-fach-k[aria-expanded="false"]:not([data-fach="technik"])'); if (!zu) break; zu.click(); g += 1; }
      const t = fr.innerText; aus.fragen.push([f, t.length]); if (__B.kaputt(t)) aus.kaputt.push(f); __B.schlecht(t).forEach((x) => aus.worte.push(`${f} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${f} ${x}`)); }
    PL_SEITE.frage(null);
    // dans l'app, le profil vient de la connexion : pas de « Ich bin », et PL_SEITE.ich ne le change pas
    aus.ichKnopf = document.querySelectorAll(".ps1215 .pl-wk.ich").length; aus.ichVor = PL_SEITE.stand().ich; PL_SEITE.ich(profil === "fuhrpark" ? "qm" : "fuhrpark"); aus.ichNach = PL_SEITE.stand().ich; aus.du = (document.querySelector(".ps1215 .pl-du") || {}).innerText || ""; aus.pname = PL.pname(profil);
    document.querySelector(".ps1215 .pl-wk.finden").click(); await warte(30); const inp = decke.querySelector("input"); inp.value = "krank"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30);
    aus.fundGruppen = [...decke.querySelectorAll(".pl-fund .pl-h4")].map((h) => h.textContent); aus.fund = decke.querySelectorAll(".pl-fund button.pl-z").length; { const t = decke.innerText; __B.schlecht(t).forEach((x) => aus.worte.push(`finden ${x}`)); __B.code(t).forEach((x) => aus.code.push(`finden ${x}`)); }
    inp.value = "lohn"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); aus.fundLohnGrau = decke.querySelectorAll(".pl-fund div.pl-z.lohn").length;
    inp.value = "krank"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); decke.querySelector(".pl-fund button.pl-z").click(); await warte(60); aus.fundOeffnet = !!(B.id() || B.zeile() != null) && decke.hidden;
    const esc = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); B.schliessen(); PL_SEITE.frage("ueberblick", true); PL_SEITE.oeffne("g3"); PL.ruf("spiel", "kreis"); document.querySelector(".ps1215 .pl-wk.finden").click(); await warte(30);
    const z = []; esc(); z.push(decke.hidden && S.aktiv()); esc(); z.push(!S.aktiv() && !!B.id()); esc(); z.push(!B.id() && PL_SEITE.stand().frage === "ueberblick"); esc(); z.push(!PL_SEITE.stand().frage); aus.escape = z;
    document.querySelector(".ps1215 .pl-wk.finden").click(); await warte(20); const i2 = decke.querySelector("input"); i2.value = "gesamt-ziel"; i2.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); const st = decke.querySelector(".pl-fund [data-stgeh]"); aus.stGefunden = !!st; if (st) { st.click(); await warte(40); aus.stOrt = `${B.id()} / ${B.reiter()}`; } B.schliessen(); if (!decke.hidden) esc();
    return aus; }, profil);
}
// le DOM de « Mein digitaler Zwilling » (et de la page) sérialisé : structure + texte
async function domBild(page) {
  return page.evaluate(() => {
    // ce qui change d'une ouverture à l'autre, base contre base (mesuré : deux ouvertures de la base diffèrent là) :
    // messages passagers, appels de la cloche, barre mobile et menu rangés « nach Nutzung »
    const FLUECHTIG = /(^|\s)(toast|nbell-ruf[\w-]*|mobbar[\w-]*|side-ordnung[\w-]*)(\s|$)/;
    const bild = (wurzel) => { const out = []; const gehe = (el, tiefe) => { if (!el || el.nodeType !== 1 || tiefe > 40) return; const t = el.tagName.toLowerCase(); if (FLUECHTIG.test(String(el.getAttribute("class") || ""))) return; if (t === "script" || t === "style" || t === "svg") { out.push(`${" ".repeat(tiefe)}<${t}>`); return; }
      const a = ["class", "role", "data-anker", "data-geste", "aria-selected", "type", "href"].map((k) => (el.hasAttribute(k) ? `${k}=${el.getAttribute(k)}` : "")).filter(Boolean).join(" ");
      const eigen = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(" ");
      out.push(`${" ".repeat(tiefe)}<${t}${a ? " " + a : ""}>${eigen ? " " + eigen : ""}`); for (const k of el.children) gehe(k, tiefe + 1); };
      gehe(wurzel, 0); return out; };
    return { seite: bild(document.body), inhalt: bild(document.querySelector("main .content") || document.querySelector(".content") || document.body) }; });
}
/** AUS contre la base : la zone de contenu ligne à ligne ; la page entière comme ensemble de lignes (l'ordre du menu
 *  « Nach Nutzung ordnen » et les messages passagers ne comptent pas). */
export function domVergleich(a, b) {
  const ia = normalisieren(a.inhalt), ib = normalisieren(b.inhalt), sa = normalisieren(a.seite).map((x) => x.trim()).sort(), sb = normalisieren(b.seite).map((x) => x.trim()).sort();
  const zaehl = (l) => l.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map()), za = zaehl(sa), zb = zaehl(sb), nur = (x, y) => [...x].filter(([k, n]) => (y.get(k) || 0) < n).map(([k]) => k);
  return { inhaltGleich: ia.length === ib.length && ia.every((x, i) => x === ib[i]), inhaltDiff: unterschiede(ib, ia), seiteGleich: sa.length === sb.length && sa.every((x, i) => x === sb[i]), nurBasis: nur(zb, za).slice(0, 12), nurApp: nur(za, zb).slice(0, 12), zeilen: [ib.length, ia.length, sb.length, sa.length] };
}

// ---------------------------------------------------------------- la tournée
async function laufen(opt) {
  const req = createRequire(path.join(path.resolve(opt.app), "package.json"));
  let chromium; try { ({ chromium } = req("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }
  const { createServer } = await import(req.resolve("vite"));
  const AUS = opt.aus || fs.mkdtempSync(path.join(os.tmpdir(), "app-pruefen-")); fs.mkdirSync(AUS, { recursive: true });
  const server = await createServer({ root: path.resolve(opt.app), configFile: path.join(path.resolve(opt.app), "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false, watch: { ignored: ["**/*"] } } });
  await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  let bServer = null, bBasis = null;
  if (opt.basis) { const bReq = createRequire(path.join(path.resolve(opt.basis), "package.json")); const v = await import(bReq.resolve("vite")); bServer = await v.createServer({ root: path.resolve(opt.basis), configFile: path.join(path.resolve(opt.basis), "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false, watch: { ignored: ["**/*"] } } }); await bServer.listen(); bBasis = "http://127.0.0.1:" + bServer.httpServer.address().port; }
  const browser = await chromium.launch();
  const SOLL = fs.existsSync(SOLL_DATEI) ? sollFuerApp(JSON.parse(fs.readFileSync(SOLL_DATEI, "utf8"))) : null;
  const R = { app: path.resolve(opt.app), sha: null, basisSha: null, zeiten: {}, laeufe: {} };
  try { R.sha = execFileSync("git", ["-C", R.app, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { /* pas un dépôt */ }
  if (opt.basis) { try { R.basisSha = execFileSync("git", ["-C", path.resolve(opt.basis), "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { /* pas un dépôt */ } }

  // ouvre l'app entière : compte de recette, profil choisi, clés posées, « Mein digitaler Zwilling » ; AN : onglet « Planspiel »
  const oeffnen = async ({ url = basis, profil = "chefin", an = true, breite = 1440, hoehe = 900, planspiel = true }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const fehler = [], raus = [];
    page.on("pageerror", (e) => fehler.push(`PAGE ${e.message} ${String(e.stack || "").split("\n").slice(1, 3).map((x) => x.trim().replace(/https?:\/\/127\.0\.0\.1:\d+\//, "").replace(/\?[^:]*/, "")).join(" ← ")}`));
    page.on("console", (m) => { if (m.type() === "error") fehler.push(fehlerOrt(m.text(), m.location())); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1") return r.continue(); raus.push(`${r.request().method()} ${u.origin}${u.pathname}`.slice(0, 160)); return r.abort(); });
    await page.addInitScript(ZEUGEN);
    await page.goto(`${url}/?dev=dispo`, { timeout: 180000 });
    const knopf = page.getByRole("button", { name: new RegExp("^" + PROFIL_KNOPF[profil]) }).first();
    await knopf.waitFor({ timeout: 180000 });
    // --tel-premium : la couche « téléphone premium » (hotfix:telefon_premium_1215) allumée, l'attribut posé tout de suite
    const karte = { ...KARTE_GRUND, [SCHALTER]: an ? "an" : "aus", ...(opt.telPremium ? { "hotfix:telefon_premium_1215": "an" } : {}) };
    await page.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte);
    if (opt.telPremium) {
      const gesetzt = await page.evaluate(async () => { try { const t = await import("/src/modules/telPremium/schalter.js"); t.telPremiumAnwenden(); } catch { /* base sans la couche */ } return document.documentElement.getAttribute("data-tel-premium"); });
      if (gesetzt !== "an" && url === basis) throw new Error("--tel-premium : data-tel-premium n'est pas posé");
    }
    await knopf.click();
    const nav = page.getByRole("button", { name: /^Mein digitaler Zwilling/ }).first(); await nav.waitFor({ timeout: 120000 }); await nav.click();
    await page.waitForSelector('[data-anker="mein-zwilling"], .tb-mz', { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(1500);
    if (an && planspiel) {
      await page.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 });
      await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 120000 });
      await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(800);
    }
    if (breite !== 1440 || hoehe !== 900) { await page.setViewportSize({ width: breite, height: hoehe }); await page.evaluate(() => window.dispatchEvent(new Event("resize"))); await page.waitForTimeout(800); }
    if (an && planspiel) {
      R.gelesen = await page.evaluate(async (p) => { const LEITUNG = p === "chefin" || p === "master"; let m = null;
        for (const u of ["/src/modules/planspiel1215/host/appDaten.jsx", "/src/modules/planspiel1215/host/PlanspielTor.jsx"]) { try { const x = await import(u); if (x && typeof x.appDatenLaden === "function") { m = x; break; } } catch (e) { /* pas ce module */ } }
        if (!m || !window.PL_APP) return "porte introuvable";
        const erfunden = async () => ({ soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }, { ziel: "glied:3", wert: 0.97, einheit: "anteil" }], darf_regeln: LEITUNG }, regler: { fristen: [{ art: "objektiv", element: "entscheidung_2t", portee: "firma", wert: 2, einheit: "werktage", aktiv: true }], matrix: [], darf_regeln: LEITUNG }, selbst: { global: 2, bereiche: [], darf: p === "chefin" }, meinZwilling: { schritte: [{ name: "Wochenplan-Bestätigung", nr: 2, anzahl: 5, titel: "Wochenplan senden", frist: "2026-12-16" }] } });
        await m.appDatenLaden(window.PL_APP, p, erfunden); try { const n = await import("/src/modules/planspiel1215/host/neuMalen.js"); n.neuMalen(); } catch (e) { /* ancienne tête : neuMalen interne */ } return "erfunden"; }, profil);
      await page.waitForTimeout(300);
      await page.evaluate(WAECHTER); await page.evaluate(vorspann(VERBOTEN, CODE)); await page.emulateMedia({ reducedMotion: "reduce" }); }
    return { page, fehler, raus };
  };
  const G = opt.groesse ? GROESSEN.filter((x) => x[0] === String(opt.groesse)) : GROESSEN;
  const schritt = async (name, fn) => { const t = Date.now(); try { return await fn(); } catch (e) { return { __fehler: String(e && e.message || e).slice(0, 400) }; } finally { R.zeiten[name] = Date.now() - t; console.log(" ·", name, `${R.zeiten[name]} ms`); } };

  const nurG = opt.geschichten === "nur";
  // A · AUS (et la base)
  for (const [g, w, h] of nurG ? [] : G) {
    R.laeufe[`aus-${g}`] = await schritt(`aus-${g}`, async () => {
      const { page, fehler, raus } = await oeffnen({ an: false, breite: w, hoehe: h });
      const r = await page.evaluate(() => ({ tor: document.querySelectorAll('[data-anker="planspiel-1215.tor"],[data-geste^="planspiel-reiter"]').length, stil: document.querySelectorAll("#ps1215-stil").length, ps: document.querySelectorAll(".ps1215,.ps1215-platz").length, vars: ["PL", "PL_DATEI", "PL_BEREIT", "PL_APP", "PL_SEITE", "PL_LAEUFT"].filter((k) => window[k] !== undefined), mz: document.querySelectorAll('[data-anker="mein-zwilling"],.tb-mz').length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      r.dom = await domBild(page); await page.screenshot({ path: path.join(AUS, `aus-${g}.png`) }); r.fehler = fehler; r.raus = raus; r.netz = (await page.evaluate(() => window.__PR.netz)).filter((x) => fremd(x[1]));
      await page.close();
      if (bBasis) { const b = await oeffnen({ url: bBasis, an: false, breite: w, hoehe: h }); r.basisDom = await domBild(b.page); await b.page.screenshot({ path: path.join(AUS, `basis-${g}.png`) }); r.basisFehler = b.fehler; await b.page.close();
        r.vergleich = domVergleich(r.dom, r.basisDom);
        try { const { PNG } = req("pngjs"); const pa = PNG.sync.read(fs.readFileSync(path.join(AUS, `aus-${g}.png`))), pb = PNG.sync.read(fs.readFileSync(path.join(AUS, `basis-${g}.png`))); let d = 0; if (pa.width === pb.width && pa.height === pb.height) { for (let i = 0; i < pa.data.length; i += 4) if (pa.data[i] !== pb.data[i] || pa.data[i + 1] !== pb.data[i + 1] || pa.data[i + 2] !== pb.data[i + 2]) d += 1; r.pixel = { anders: d, von: pa.width * pa.height }; } else r.pixel = { anders: -1, von: 0 }; } catch { r.pixel = null; } }
      delete r.basisDom; r.domZeilen = r.dom.seite.length; delete r.dom; return r;
    });
  }
  // B · AN, Geschäftsführung, dans les deux tailles
  for (const [g, w, h] of opt.nurAus || nurG ? [] : G) {
    const voll = g === "1440" || !opt.schnell;   // en 390 aussi : chaque lieu, onglet, élément, ligne, réglage
    R.laeufe[`an-${g}`] = await schritt(`an-${g}`, async () => {
      const t0 = Date.now(); const { page, fehler, raus } = await oeffnen({ profil: "chefin", breite: w, hoehe: h }); const r = { ladeMs: Date.now() - t0 };
      await page.screenshot({ path: path.join(AUS, `an-${g}.png`) });
      r.stadt = await schritt(`stadt-${g}`, () => stadt(page));
      r.ist = await ist(page);
      if (voll) { r.orte = await schritt(`orte-${g}`, () => orte(page)); r.elemente = await schritt(`elemente-${g}`, () => elemente(page)); r.zeilen = await schritt(`zeilen-${g}`, () => zeilen(page)); r.stellen = await schritt(`stellen-${g}`, async () => ((await o5(page)) ? stellenO5(page) : stellen(page))); r.wirkung = await schritt(`wirkung-${g}`, () => probeWirkung(page));
        await page.evaluate(() => { try { PL.spiel.ende(); } catch (e) { /* rien en cours */ } try { PL.blatt.schliessen(); PL_SEITE.frage(null); } catch (e) { /* déjà fermé */ } const d = document.querySelector(".ps1215 .pl-decke"); if (d && !d.hidden) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
        r.seite = await schritt(`seite-${g}`, () => seite(page, "chefin")); }
      r.nachher = await page.evaluate(() => ({ gehalten: Object.keys(PL.motor.MOTOR.w).length, ja: window.__PR.ja.length, speicher: window.__PR.speicher.length, netz: window.__PR.netz, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, text: /undefined|\bNaN\b|\[object /.test(document.body.innerText) }));
      r.nachher.netz = r.nachher.netz.filter((x) => fremd(x[1])); r.fehler = fehler; r.raus = raus; await page.close(); return r;
    });
  }
  // C · AN, Einsatzleitung (voit, ne règle pas)
  if (!opt.nurAus && !nurG && G.some((x) => x[0] === "1440")) R.laeufe.einsatzleiter = await schritt("einsatzleiter", async () => {
    const { page, fehler, raus } = await oeffnen({ profil: "einsatzleiter" }); const r = {};
    r.stellen = (await o5(page)) ? await stellenO5(page) : await stellen(page); r.seite = await seite(page, "einsatzleiter"); r.fehler = fehler; r.raus = raus; await page.close(); return r;
  });
  // D · les histoires, dans une page à elles (1440, comme la maquette) : une histoire qui ferait quitter la ville ne gâche rien d'autre
  if (!opt.nurAus && !opt.schnell && opt.geschichten !== "ohne" && G.some((x) => x[0] === "1440")) R.laeufe.geschichten = await schritt("geschichten-1440", async () => {
    const { page, fehler, raus } = await oeffnen({ profil: "chefin" }); const r = await geschichten(page);
    r.nachher = await page.evaluate(() => ({ ja: window.__PR.ja.length, speicher: window.__PR.speicher.length, netz: window.__PR.netz, angehaengt: !!document.querySelector(".ps1215 .pl-spiel") })); r.nachher.netz = r.nachher.netz.filter((x) => fremd(x[1]));
    r.fehler = fehler; r.raus = raus; await page.close(); return r;
  });
  await browser.close(); await server.close(); if (bServer) await bServer.close();
  R.soll = SOLL ? { quelle: SOLL._quelle, sha: SOLL._sha } : null;
  R.abdeckung = SOLL && R.laeufe["an-1440"] && R.laeufe["an-1440"].ist ? abdeckung(SOLL, R.laeufe["an-1440"].ist) : null;
  R.abdeckung390 = SOLL && R.laeufe["an-390"] && R.laeufe["an-390"].ist ? abdeckung(SOLL, R.laeufe["an-390"].ist) : null;
  return { R, AUS };
}

// ---------------------------------------------------------------- le verdict et le rapport
let SOLL_STELLEN = null; try { SOLL_STELLEN = sollFuerApp(JSON.parse(fs.readFileSync(SOLL_DATEI, "utf8"))).stellen; } catch { SOLL_STELLEN = null; }
// COORD 19.12 (décision app-pruefung ④) : une ligne « geste » sans valeur libre ne s'essaie pas — l'APP a raison. Le banc accepte son
// absence de Probe SEULEMENT si la ligne est dans cette liste fermée ET que la raison lue dans la page est la même (« schloss » : toutes les
// autres options sous Schloss ; « daten » : « Die Auswahl kommt aus den Daten des Tages »). Toute autre ligne sans Probe reste rouge (pas de seuil).
export const OHNE_PROBE_GRUENDE = Object.freeze(["schloss", "daten"]);
export const OHNE_PROBE_ERLAUBT = Object.freeze({   // lu le 19.12 (C) dans Chromium, profil chefin, 1440 : les 11 lignes montrent « Die Auswahl kommt aus den Daten des Tages »
  "netz.signal.abwesenheit_offen.zuordnung@org.sinne": "daten",
  "netz.signal.monat_nicht_abschliessbar.zuordnung@org.sinne": "daten",
  "netz.signal.kanal.eskalation_laeutet_immer@org.sinne": "daten",
  "netz.signal.einmal@org.sinne": "daten",
  "autonomie.grenze.geld@org.haende": "daten",
  "autonomie.grenze.sonst@org.haende": "daten",
  "autonomie.grenze.stufe5@org.haende": "daten",
  "autonomie.verlauf.stufe3@org.haende": "daten",
  "autonomie.verlauf.stufe4@org.haende": "daten",
  "autonomie.garde_fous@org.haende": "daten",
  "netz.signal.kanal.eskalation_laeutet_immer@prof.chefin": "daten",
});
export function ohneProbeOffen(st = {}, liste = OHNE_PROBE_ERLAUBT) {
  const warum = st.ohneProbeWarum || {};
  return (st.ohneProbe || []).filter((x) => !(OHNE_PROBE_GRUENDE.includes(liste[x]) && warum[x] === liste[x]));
}
export function urteilen(R, { schnell = false, nurAus = false, groesse = null, geschichten: geschichtenModus = "mit" } = {}) {
  const GROESSEN = groesse ? GR.filter((x) => x[0] === String(groesse)) : GR;
  const J = richter(), p = J.pruef, k = (l, n = 4) => (l || []).slice(0, n).map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ¦ ");
  for (const [g] of geschichtenModus === "nur" ? [] : GROESSEN) {
    const a = R.laeufe[`aus-${g}`] || {};
    if (a.__fehler) { p(false, `${g} · AUS : la tournée`, a.__fehler, "tourne"); continue; }
    p(a.tor === 0 && a.stil === 0 && a.ps === 0 && (a.vars || []).length === 0 && a.mz > 0, `${g} · AUS : « Mein digitaler Zwilling » d'hier, aucun onglet, aucun style, aucune variable de la ville`, `onglets ${a.tor} · style ${a.stil} · .ps1215 ${a.ps} · variables ${(a.vars || []).join(",") || "0"} · écran ${a.mz}`, "0 · 0 · 0 · 0 · ≥ 1");
    if (a.vergleich) { const v = a.vergleich;
      p(v.inhaltGleich, `${g} · AUS : écran « Mein digitaler Zwilling » (DOM normalisé, ligne à ligne) identique à la base ${String(R.basisSha || "").slice(0, 10)}`, v.inhaltGleich ? `identique (${v.zeilen[0]} lignes)` : `${v.zeilen[0]} → ${v.zeilen[1]} lignes · ${k(v.inhaltDiff.map((d) => `#${d.n} « ${d.a.slice(0, 70)} » → « ${d.b.slice(0, 70)} »`), 3)}`, "identique");
      p(v.seiteGleich, `${g} · AUS : page entière (menu compris, ensemble des lignes) identique à la base`, v.seiteGleich ? `identique (${v.zeilen[2]} lignes)` : `${v.zeilen[2]} → ${v.zeilen[3]} · base seule : ${k(v.nurBasis, 3)} · app seule : ${k(v.nurApp, 3)}`, "identique"); }
    if (a.pixel) p(true, `${g} · AUS : capture comparée à la base (informatif : horloge, animations)`, a.pixel.anders < 0 ? "tailles différentes" : `${a.pixel.anders} / ${a.pixel.von} pixels différents`, "—");
    p((a.fehler || []).length === 0, `${g} · AUS : erreurs console`, (a.fehler || []).length, 0, k(a.fehler, 3));
    p((a.raus || []).length + (a.netz || []).length === 0, `${g} · AUS : requêtes sortantes (coupées · appels de la page)`, `${(a.raus || []).length} · ${(a.netz || []).length}`, "0 · 0", k([...(a.raus || []), ...(a.netz || [])], 3));
  }
  const geschichtenUrteil = (gs, g = "1440") => {
  if (gs && !gs.__fehler) {
    p((gs.fehler || []).length + (gs.raus || []).length + gs.nachher.netz.length + gs.nachher.ja + gs.nachher.speicher === 0, `${g} · Histoires : erreurs console · requêtes · écritures`, `${(gs.fehler || []).length} · ${(gs.raus || []).length + gs.nachher.netz.length} · ${gs.nachher.ja + gs.nachher.speicher}`, "0 · 0 · 0", k([...(gs.fehler || []), ...(gs.raus || [])], 3));
    p(gs.ohne.length + gs.kaputt.length === 0, `${g} · Toutes les histoires se jouent jusqu'au bout`, `${gs.n} histoires · ${gs.schritte} pas · ${gs.entscheidungen} décisions`, "aucune cassée", k([...gs.ohne, ...gs.kaputt]));
    p(gs.lohnGespielt.length + gs.machbar.length === 0, `${g} · Paie jamais jouée · aucune histoire « Machbarkeit »`, `${gs.lohnGespielt.length} · ${gs.machbar.length}`, "0 · 0", k([...gs.lohnGespielt, ...gs.machbar]));
    p(!gs.draussen, `${g} · Pendant les histoires, la ville reste à l'écran`, gs.draussen ? `quittée après « ${gs.draussen.k} » (pas ${gs.draussen.pas}, ${gs.draussen.nach} s) · page : « ${gs.draussen.seite.slice(0, 90)} »` : "oui", "oui");
    p(gs.dauer.laeuft && gs.dauer.aus, `${g} · « Zusehen » démarre, s'arrête`, `${gs.dauer.laeuft ? "démarre" : "NON"} · ${gs.dauer.aus ? "s'arrête" : "NON"}`, "oui");
    p(gs.worte.length + gs.code.length === 0, `${g} · … histoires (mots · noms techniques)`, `${gs.worte.length} · ${gs.code.length}`, "0 · 0", k([...gs.worte, ...gs.code], 3));
  } else if (gs && gs.__fehler) p(false, `${g} · histoires : la mesure`, gs.__fehler, "tourne");
  };
  if (geschichtenModus === "nur") { geschichtenUrteil(R.laeufe.geschichten); if (!R.laeufe.geschichten) p(false, "1440 · histoires", "non jouées", "jouées"); return J; }
  for (const [g] of nurAus ? [] : GROESSEN) {
    const r = R.laeufe[`an-${g}`] || {}; if (r.__fehler) { p(false, `${g} · AN : la tournée`, r.__fehler, "tourne"); continue; }
    const s = r.stadt || {}; if (s.__fehler) { p(false, `${g} · ville`, s.__fehler, "tourne"); continue; }
    p((r.fehler || []).length === 0, `${g} · AN : erreurs console (toute la tournée)`, (r.fehler || []).length, 0, k(r.fehler, 4));
    p((r.raus || []).length + ((r.nachher || {}).netz || []).length === 0, `${g} · AN : requêtes sortantes (coupées · appels de la page)`, `${(r.raus || []).length} · ${((r.nachher || {}).netz || []).length}`, "0 · 0", k([...(r.raus || []), ...((r.nachher || {}).netz || [])], 4));
    p(Math.max(s.breit.doc, s.breitMitKarte, r.nachher.sw) <= s.breit.fenster, `${g} · Débordement horizontal (page / fenêtre), aussi fiche ouverte`, `${Math.max(s.breit.doc, s.breitMitKarte, r.nachher.sw)} / ${s.breit.fenster}`, "page ≤ fenêtre");
    p(s.seiteIn, `${g} · La fiche ouverte tient dans la fenêtre`, s.seiteIn ? "oui" : "non", "oui");
    p(s.ohneBild.length + s.ohneChip.length + s.orteNichtImPlan.length === 0 && s.orte === s.ortePL, `${g} · Lieux dessinés (bâtiment + étiquette)`, `${s.orte - s.ohneBild.length} / ${s.ortePL}`, "tous", k([...s.ohneBild, ...s.ohneChip]));
    p(s.elementeOhneHaus === 0, `${g} · Éléments ayant leur maison`, `${s.elemente - s.elementeOhneHaus} / ${s.elemente}`, "tous");
    p(s.zeilenMitHaus === s.zeilen, `${g} · Lignes du catalogue ayant leur maison`, `${s.zeilenMitHaus} / ${s.zeilen}`, "toutes");
    p(s.haeuser === s.elemente + s.zeilen, `${g} · Maisons = éléments + lignes`, s.haeuser, s.elemente + s.zeilen);
    p(s.doppelt + s.fremd + s.ohneName === 0, `${g} · Parcelle double · mauvaise rive · sans nom`, `${s.doppelt} · ${s.fremd} · ${s.ohneName}`, "0 · 0 · 0");
    p(s.klick.daneben + s.klick.ohneKarte === 0, `${g} · Toucher une maison (60) : elle · devant · bâtiment · raté · sans fiche`, `${s.klick.treffer} · ${s.klick.davor} · ${s.klick.held} · ${s.klick.daneben} · ${s.klick.ohneKarte}`, "raté 0, sans fiche 0");
    p(s.startZu, `${g} · Carte « So geht's » (premier passage) : part de la carte couverte, se ferme`, s.start ? `visible · couvre ${s.startDeckt} % · ${s.startZu ? "fermée" : "NON fermée"}` : "absente", "se ferme");
    p(s.fiche.reiter === 4 && s.fiche.boegen >= 3, `${g} · Clic sur un grand bâtiment : 4 onglets + liens`, `${s.fiche.name} · ${s.fiche.reiter} onglets · ${s.fiche.boegen} liens`, "4 onglets, ≥ 3 liens");
    p(s.fragen.every((x) => x[1]) && s.fragenKnopf === 5, `${g} · Les cinq questions ouvrent leur panneau`, `${s.fragen.filter((x) => x[1]).length} / 5 (${s.fragenKnopf} boutons)`, "5", k(s.fragen.filter((x) => !x[1]).map((x) => x[0])));
    p(s.spiel.sichtbar && s.spiel.schritte >= 5 && s.spielZu, `${g} · Une histoire (Krankmeldung) : lecteur, pas, fermé`, `${s.spiel.schritte} pas`, "≥ 5, fermé");
    p(s.chipsUeber.length === 0, `${g} · Étiquettes à l'ouverture · qui se chevauchent`, `${s.chipsSichtbar} · ${s.chipsUeber.length}`, "0 chevauchement", k(s.chipsUeber, 6));
    p(s.chipSchrift >= 10.5, `${g} · Taille des noms à l'ouverture (px écran)`, s.chipSchrift, "≥ 10,5");
    p(s.verbotenSicht.length + s.verbotenHaus.length === 0, `${g} · Mots interdits : en-tête, signes, étiquettes · maisons`, `${s.verbotenSicht.length} · ${s.verbotenHaus.length}`, "0 · 0", k([...s.verbotenSicht, ...s.verbotenHaus]));
    p(s.lohnBild && /bleibt außen/.test(s.lohnText), `${g} · Paie : bâtiment gris, « bleibt außen »`, `${s.lohnBild ? "gris" : "NON"} · ${s.lohn} maisons`, "gris");
    p(s.dom.selectStadt + s.dom.datum === 0, `${g} · \`<select>\` · champs date/heure dans la ville`, `${s.dom.selectStadt} · ${s.dom.datum}`, "0 · 0");
    p(s.ichKnopf === 0 && s.inApp === 1 && s.ich === "chefin", `${g} · Dans l'app : aucun « Ich bin », profil de la connexion`, `Ich bin ${s.ichKnopf} · in-app ${s.inApp} · profil ${s.ich}`, "0 · 1 · chefin");
    p(!r.nachher.text, `${g} · Aucun « undefined / NaN / [object » dans la page`, r.nachher.text ? "trouvé" : "aucun", "aucun");
    if (!r.orte) continue;
    const o = r.orte, e = r.elemente, z = r.zeilen, st = r.stellen, wi = r.wirkung, se = r.seite, wc = (x) => `${x.worte.length} · ${x.code.length} · ${x.kaputt.length}`;
    for (const [n, x] of [["lieux", o], ["éléments", e], ["lignes", z], ["réglages", st], ["effet d'un Ziel", wi], ["page", se]]) if (x && x.__fehler) p(false, `${g} · ${n} : la mesure`, x.__fehler, "tourne");
    if (!o.__fehler) { p(o.leer.length === 0 && o.reiter === o.n * 4, `${g} · Les ${o.n} lieux × 4 onglets s'ouvrent, avec du contenu`, `${o.reiter - o.leer.length} / ${o.reiter}`, o.n * 4, k(o.leer)); p(o.worte.length + o.code.length + o.kaputt.length === 0, `${g} · Mots interdits · noms techniques · texte cassé — fiches des lieux`, wc(o), "0 · 0 · 0", k([...o.worte, ...o.code, ...o.kaputt], 3)); }
    if (!e.__fehler) { p(e.leer.length === 0 && e.offen === e.n, `${g} · Chaque élément ouvre sa fiche`, `${e.offen - e.leer.length} / ${e.n}`, "tous", k(e.leer)); p(e.worte.length + e.code.length + e.kaputt.length === 0, `${g} · … fiches des éléments`, wc(e), "0 · 0 · 0", k([...e.worte, ...e.code, ...e.kaputt], 3)); p(e.lohnOffen.length === 0, `${g} · Éléments de la paie : sans geste`, `${e.lohn} · ${e.lohnOffen.length} ouverts`, "0 ouvert", k(e.lohnOffen)); }
    if (!z.__fehler) { p(z.leer.length === 0 && z.offen === z.n, `${g} · Chaque ligne du catalogue ouvre sa fiche`, `${z.offen - z.leer.length} / ${z.n}`, "toutes", k(z.leer)); p(z.worte.length + z.code.length + z.kaputt.length === 0, `${g} · … fiches des lignes`, wc(z), "0 · 0 · 0", k([...z.worte, ...z.code, ...z.kaputt], 3)); p(z.lohnOffen.length === 0, `${g} · Lignes de la paie : fermées`, `${z.lohn} · ${z.lohnOffen.length} ouvertes`, "0 ouverte", k(z.lohnOffen)); }
    if (!st.__fehler && st.o5) {
      const fehltAlle = SOLL_STELLEN ? SOLL_STELLEN.filter((x) => !st.schluessel.includes(x)) : [], fehlt = fehltAlle.filter((x) => !(st.amLohn || []).includes(x));   // la paie (13 réglages, jamais réglables) n'a pas de ligne : c'est la règle
      p(st.orte > 0 && st.zeilen > 0, `${g} · Onglet « Einstellen » de l'app (O5) : monté à chaque lieu qui a des réglages`, `${st.orte} lieux · ${st.zeilen} lignes (${Object.entries(st.stand).map(([x, n]) => `${x} ${n}`).join(" · ")})`, "> 0");
      if (SOLL_STELLEN) p(fehlt.length === 0, `${g} · Chaque réglage de la maquette a sa ligne dans l'onglet « Einstellen »`, `${SOLL_STELLEN.length - fehltAlle.length} / ${SOLL_STELLEN.length} · ${fehltAlle.length - fehlt.length} à la paie sans ligne (règle) · manquent ${fehlt.length}`, "tous", k(fehlt, 5));
      const offenP = ohneProbeOffen(st); p(st.ohneBlock.length + offenP.length === 0, `${g} · Chaque ligne réglable : essai (Probe) → phrase de la Probe → retour sans « Ja »`, `${st.probiert} essayés · ${st.probeOk} « nichts wird gespeichert » · ${st.probeNein} refus · ${st.verworfen} retours · ${st.ohneProbe.length - offenP.length} sans Probe pour raison nommée (liste fermée) · ${offenP.length} sans Probe NON excusées`, "aucun manquant", k([...st.ohneBlock, ...st.ohneProbe], 4));
      p(st.gehalten === 0 && st.werteGleich, `${g} · Après tous les essais : rien n'est gardé (ville · valeurs lues de l'app)`, `${st.gehalten} · ${st.werteGleich ? "inchangées" : "CHANGÉES"}`, "0 · inchangées");
      p(st.ja.length + st.netz.length + st.speicher.length === 0, `${g} · Pendant les essais : 0 écriture (appel au geste · requête · magasin)`, `${st.ja.length} · ${st.netz.length} · ${st.speicher.length}`, "0 · 0 · 0", k([...st.ja, ...st.netz, ...st.speicher], 3));
      p(st.grauKlickbar === 0, `${g} · Lignes grises (paie, Machbarkeit, Lexoffice) : non cliquables`, `${(st.stand.grau || 0)} grises · ${st.grauKlickbar} cliquables`, "0 cliquable");
      p(st.darf === true && !st.rechtZiel, `${g} · Geschäftsführung : peut essayer un Ziel`, st.darf ? "oui" : "NON", "oui");
      p(!!st.pont && st.pont.lohn === "grau", `${g} · Pont des gestes : la paie reste grise`, st.pont ? `Soll gesamt ${st.pont.sollGesamt.join("/")} · paie ${st.pont.lohn}` : "pas de pont", "paie grau");
      p(st.worte.length + st.code.length + st.kaputt.length === 0, `${g} · … onglet « Einstellen » et phrases de Probe`, `${st.worte.length} · ${st.code.length} · ${st.kaputt.length}`, "0 · 0 · 0", k([...st.worte, ...st.code, ...st.kaputt], 3));
    } else if (!st.__fehler) {
      p(st.ohneOrt.length + st.fremderOrt.length === 0, `${g} · Chaque réglage a un lieu existant`, `${st.n - st.ohneOrt.length} / ${st.n}`, "tous", k([...st.ohneOrt, ...st.fremderOrt]));
      p(st.ohneBlock.length === 0, `${g} · Chaque réglage s'affiche à son lieu ; essai → bloc « Probe » → « Nein »`, `${st.probiert} essayés · ${st.verworfen} rejetés par « Nein » · ${st.gesten} gestes · ${st.fest} fermés · ${st.amLohn} à la paie`, "aucun manquant", k(st.ohneBlock));
      p(st.gehalten === 0 && st.verlauf === 0, `${g} · Après tous les essais : rien n'est gardé (valeurs · journal de la ville)`, `${st.gehalten} · ${st.verlauf}`, "0 · 0");
      p(st.ja.length + st.netz.length + st.speicher.length === 0, `${g} · Pendant les essais : 0 écriture (appel au geste · requête · magasin)`, `${st.ja.length} · ${st.netz.length} · ${st.speicher.length}`, "0 · 0 · 0", k([...st.ja, ...st.netz, ...st.speicher], 3));
      p(st.optZuKlickbar === 0, `${g} · Choix paie / Machbarkeit : gris, non cliquables`, `${st.optZu} fermés · ${st.optZuKlickbar} cliquables`, "0 cliquable");
      p(st.darf === true && !st.rechtZiel, `${g} · Geschäftsführung : peut essayer un Ziel`, st.darf ? `oui${st.rechtZiel ? ` (refus : ${st.rechtZiel})` : ""}` : "NON", "oui");
      p(!!st.pont && st.pont.lohn === "grau", `${g} · Pont des gestes : la paie reste grise`, st.pont ? `Soll gesamt ${st.pont.sollGesamt.join("/")} · paie ${st.pont.lohn}` : "pas de pont", "paie grau");
      p(st.worte.length + st.code.length + st.kaputt.length === 0, `${g} · … réglages et essais`, wc(st), "0 · 0 · 0", k([...st.worte, ...st.code, ...st.kaputt], 3));
    }
    if (wi && !wi.__fehler) { if (!st.o5) p(wi.tabelle >= 1 && wi.gehaltenWaehrend === 0 && wi.gehalten === 0 && wi.chipNach === wi.chipVor, `${g} · Probe d'un Ziel (Bahnhof 3 → 90 %) : effet montré, puis « Nein » : tout revient`, `tableau ${wi.tabelle} lignes · étiquette « ${wi.chipProbe.slice(0, 50)} » → « ${wi.chipNach.slice(0, 50)} » · gardé ${wi.gehalten}`, "effet, puis revenu");
      p(wi.stufen[0][2] === "vorschlag" && wi.stufen[2][2] === "ja" && wi.stufen[3][2] === "allein" && wi.lohnStufe === 1, `${g} · Les 5 crans (moteur, Abläufe) · paie`, `${wi.stufen.map((x) => `${x[0]} → ${x[2]}`).join(" · ")} · paie ${wi.lohnStufe}${wi.stufen[0][3] !== undefined ? ` (sans le maître de l'autopilote : ${wi.stufen.map((x) => x[3]).join("/")})` : ""}`, "1–2 vorschlag · 3 ja · 4 allein · paie 1"); }
    if (g === "1440") geschichtenUrteil(R.laeufe.geschichten, g);
    if (se && !se.__fehler) {
      p(se.ichKnopf === 0 && se.ichNach === "chefin" && se.du.includes(se.pname), `${g} · Profil de la connexion : pas de « Ich bin », PL_SEITE.ich ne change rien, « Du bist … »`, `Ich bin ${se.ichKnopf} · ${se.ichVor} → ${se.ichNach} · « ${se.du.slice(0, 40)} »`, `0 · chefin · ${se.pname}`);
      p(se.fund > 0 && se.fundOeffnet && se.fundLohnGrau > 0 && /stellen/.test(se.stOrt || ""), `${g} · « Alles finden » (« krank ») : ouvre ; paie grise ; réglage → son lieu`, `${se.fund} résultats · ${se.fundOeffnet ? "ouvre" : "NON"} · ${se.fundLohnGrau} paie grises · ${se.stOrt || "—"}`, "ouvre · > 0 · stellen");
      p(se.escape.every(Boolean), `${g} · Échap ferme dans l'ordre : dialogue, histoire, fiche, question`, se.escape.map((x) => (x ? "oui" : "NON")).join(" · "), "4 × oui");
      p(se.worte.length + se.code.length + se.kaputt.length === 0, `${g} · … cinq panneaux, « Alles finden »`, wc(se), "0 · 0 · 0", k([...se.worte, ...se.code, ...se.kaputt], 3));
    }
  }
  const el = R.laeufe.einsatzleiter || {};
  if (nurAus || !GROESSEN.some((x) => x[0] === "1440")) { /* seulement AUS, ou sans 1440 */ } else if (el.__fehler) p(false, "Einsatzleitung : la tournée", el.__fehler, "tourne");
  else if (el.stellen) {
    p(el.stellen.darf === false && /Geschäftsführung/.test(el.stellen.rechtZiel || "") && !el.stellen.probeNachRecht, "Einsatzleitung : voit, ne règle pas (refus « nur Geschäftsführung », aucun bloc Probe)", `${el.stellen.darf ? "règle" : "ne règle pas"} · « ${String(el.stellen.rechtZiel).slice(0, 60)} » · Probe ${el.stellen.probeNachRecht ? "ouverte" : "aucune"}`, "refus");
    p(el.stellen.probeOffen === 0 && (el.stellen.o5 ? el.stellen.probiert === 0 : true) && el.stellen.gehalten === 0 && el.stellen.ja.length + el.stellen.netz.length + el.stellen.speicher.length === 0, "Einsatzleitung : aucun bloc Probe ne s'ouvre, 0 gardé, 0 écriture", `${el.stellen.probiert} tentés · ${el.stellen.probeOffen} blocs Probe · ${el.stellen.gehalten} · ${el.stellen.ja.length + el.stellen.netz.length + el.stellen.speicher.length}`, "0 blocs · 0 · 0");
    p(!!el.stellen.pont && el.stellen.pont.sollGesamt[1] === false, "Einsatzleitung : le pont des gestes refuse (Soll gesamt)", el.stellen.pont ? el.stellen.pont.sollGesamt.join("/") : "pas de pont", "…/false");
    p(el.seite.ichKnopf === 0 && el.seite.ichNach === "einsatzleiter" && el.seite.du.includes(el.seite.pname), "Einsatzleitung : profil de la connexion, pas de « Ich bin »", `${el.seite.ichKnopf} · ${el.seite.ichNach} · « ${el.seite.du.slice(0, 40)} »`, "0 · einsatzleiter");
    p((el.fehler || []).length + (el.raus || []).length === 0, "Einsatzleitung : erreurs console · requêtes sortantes", `${(el.fehler || []).length} · ${(el.raus || []).length}`, "0 · 0", k([...(el.fehler || []), ...(el.raus || [])], 3));
  }
  for (const [n, A] of nurAus ? [] : [["1440", R.abdeckung], ["390", R.abdeckung390]].filter((x) => GROESSEN.some((y) => y[0] === x[0]))) {
    if (!A) { p(false, `${n} · Couverture contre la maquette`, "maquette-soll.json absent ou ville non lue", "lue"); continue; }
    for (const x of ["orte", "reiter", "elemente", "zeilen", "stellen"]) p(A[x].fehlt.length === 0, `${n} · Couverture ${x} (maquette → app)`, `${A[x].ist} / ${A[x].soll} · manquent ${A[x].fehlt.length} · en plus ${A[x].extra.length}`, "aucun manquant", k(A[x].fehlt, 5));
  }
  if (schnell) p(true, "Mode --schnell : histoires et passe complète en 390 non jouées", "—", "—");
  if (!schnell && !nurAus && geschichtenModus !== "ohne" && GROESSEN.some((x) => x[0] === "1440")) p(!!R.laeufe.geschichten && !R.laeufe.geschichten.__fehler, "1440 · Les histoires ont été jouées (comme la maquette : en 1440)", R.laeufe.geschichten ? (R.laeufe.geschichten.__fehler || "oui") : "NON", "oui");
  return J;
}

export function bericht(R, J) {
  const Z = [];
  Z.push("# Planspiel 1215 — banc de bout en bout de l'APP intégrée (O11)", "");
  Z.push(`App : \`${R.sha || "?"}\`${R.basisSha ? ` · base AUS : \`${R.basisSha}\`` : ""} · maquette : ${R.soll ? `\`${R.soll.sha || "?"}\`` : "—"} · ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC.`, "");
  Z.push("Lancé par `node scripts/planspiel-1215/app-pruefen.mjs <app> --basis <base>` : l'app ENTIÈRE sur son serveur vite (127.0.0.1), compte de recette `?dev=dispo` (monde de démo, sans session ni base), profil choisi à l'écran, menu « Mein digitaler Zwilling », onglet « Planspiel ». Toute requête vers un autre hôte est coupée et comptée ; le pont des gestes est remplacé par un témoin qui refuse.", "");
  Z.push("## Résumé", "", J.rot.length ? `**ROUGE : ${J.rot.length} point(s).**` : "**Tout est vert.**", "");
  if (J.rot.length) Z.push(...J.rot.map((x) => `- ${x}`), "");
  Z.push("## Mesures", "", "| Mesure | Résultat | Attendu | Tient |", "|---|---|---|---|", ...J.zeilen.map((z) => `| ${z.mesure} | ${z.wert.replace(/\|/g, "/")} | ${z.erwartet} | ${z.ok ? "oui" : "**NON**"} |`), "");
  Z.push(`Durées (ms) : ${Object.entries(R.zeiten).map(([x, n]) => `${x} ${n}`).join(" · ")}.`, "");
  return Z.join("\n");
}

// ---------------------------------------------------------------- la maquette → maquette-soll.json
async function sollAusMaquette(dir) {
  const req = createRequire(import.meta.url); const { chromium } = req("playwright");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "app-pruefen-soll-"));
  execFileSync("node", [path.join(path.resolve(dir), "scripts/planspiel-1215/plan-bauen.mjs"), tmp], { encoding: "utf8" });
  const TYP = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css" };
  const server = http.createServer((q, s) => { const f = path.join(tmp, decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); if (!f.startsWith(tmp) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "Content-Type": TYP[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`); await page.waitForFunction(() => window.PL_BEREIT, null, { timeout: 60000 });
  const soll = await ist(page); await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
  let sha = null; try { sha = execFileSync("git", ["-C", path.resolve(dir), "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { /* pas un dépôt */ }
  return { _quelle: "maquette reprise/planspiel-maquette-1215 (plan-bauen.mjs, ouverte à 1440) — régénérer : node scripts/planspiel-1215/app-pruefen.mjs --soll <checkout-maquette>", _sha: sha, ...soll };
}

// ---------------------------------------------------------------- ligne de commande
const direkt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) {
  const a = argumente(process.argv.slice(2));
  (async () => {
    if (a.soll) { const s = await sollAusMaquette(a.soll); fs.writeFileSync(SOLL_DATEI, JSON.stringify(s) + "\n"); console.log("maquette-soll.json :", Object.entries(s).filter(([k]) => !k.startsWith("_")).map(([k, v]) => `${k} ${v.length}`).join(" · ")); return 0; }
    if (!a.app || !fs.existsSync(path.join(a.app, "node_modules"))) { console.error("usage : node scripts/planspiel-1215/app-pruefen.mjs <dossier-app avec node_modules> [--basis <dossier>] [--aus <dossier>] [--schnell]"); return 2; }
    const { R, AUS } = await laufen(a); const J = urteilen(R, a);
    fs.writeFileSync(path.join(AUS, "ergebnis.json"), JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(AUS, "ERGEBNIS.md"), bericht(R, J));
    console.log(J.rot.length ? `ROUGE ${J.rot.length} :\n - ${J.rot.join("\n - ")}` : "VERT"); console.log("rapport :", path.join(AUS, "ERGEBNIS.md"));
    return J.rot.length ? 1 : 0;
  })().then((c) => process.exit(c), (e) => { console.error(e); process.exit(2); });
}
