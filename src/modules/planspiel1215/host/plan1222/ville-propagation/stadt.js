// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — DANS LA VILLE D'AUJOURD'HUI, sans toucher à ses fichiers (clé AN seulement).
//   · au moment du fait : les traits partent du lieu du fait vers chaque profil touché (les fonctions de la carte : bezuege, fxSignal),
//     avec une phrase « Gerade passiert » ; la ville reprend son état après LICHT_MS, ou tout de suite si l'on touche autre chose ;
//   · « Was läuft? » : les incidents ouverts, UN dossier par incident, et les 17 chemins ;
//   · la fiche d'un bâtiment touché : ce qui y arrive en ce moment.
//  Quand recalculer : une sonnette de l'app (canal temps réel app_state : plan, absence, véhicule, lit, matériel), un plan déposé, un
//  fait du serveur, une marque ; et toutes les FILET_MS en filet. Onglet caché : une seule relecture au retour. Rien n'est écrit.
// ============================================================
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { appStandAbonnieren } from "../../../../v2/anschluss/appStand.js";
import { markenAbonnieren, markenTorDa } from "../../../../v2/anschluss/marken.js";
import { aktuellerLeser, leserAus, darfGeld } from "../../../../v2/anschluss/sicht.js";
import { zustandAbonnieren } from "../../../../zwillingZustand/zustand.js";
import { bueroFaktenLesen, folgenLesen, frischLesen, nichtGelesen, standJetzt, kettenLesen, PLAN_SCHLUESSEL, TEIL_SCHLUESSEL, KETTEN_SCHLUESSEL } from "./lesen.js";
import { KETTEN, kettenBilden, kettenLinien, kettenPassiert } from "./ketten.js";
import { SEHEN_ALLES, vorgaengeBilden, vorgangVon, linien, linienWeg, orteVon, geradePassiert, geradeErledigt, offenJeOrt, brueckenZeilen } from "./modell.js";
import { WEGE } from "./orte.js";
import { Laeuft, ImHaus, Eben } from "./ansicht.jsx";
import { STIL } from "./stil.js";
import { folgenMelden } from "./stand.js";

const PLATZ = "data-vp-platz", ANSICHT = { laeuft: Laeuft, haus: ImHaus };
export const LICHT_MS = 12000, EBEN_MS = 20000, SCHAUEN_MS = 1500, KLINGEL_MS = 800, FILET_MS = 5 * 60 * 1000;
const leer = (art, id = "") => `<div ${PLATZ}="${art}" data-vp-id="${id}"></div>`;

const NEU = () => ({ app: null, stand: undefined, ketten: undefined, kettenOffen: false, fakten: false, wahl: null, wege: false, eben: null, licht: null, frisch: null, frischAm: 0, liest: false, laeuft: false, nochmal: false, t: {}, ab: [], vue: new Map(), fremd: {}, beob: null, ebenVue: null });
let Z = NEU();
const plan = () => (typeof window !== "undefined" ? window.PL : null) || null;
const seite = () => { try { return window.PL_SEITE ? window.PL_SEITE.stand() : null; } catch { return null; } };
const huelle = () => (typeof document !== "undefined" ? document.querySelector(".ps1215 .pl.pl-in-app") || document.querySelector(".ps1215 .pl") : null);
const hatOrt = (o) => { const PL = plan(); return !!(PL && PL.ORT && PL.ORT.has(o)); };
const jetztSicht = () => !(Z.app && Z.app.zeit && Z.app.zeit.jetzt === false);   // hors « Jetzt », la ville montre une autre semaine : aucun trait

function leser() { const p = Z.app && Z.app._profil; const L = aktuellerLeser(); return L && (!p || L.profil === p) ? L : leserAus({ profil: p }); }

// ---------- la carte ----------
function zeigenAufKarte(ort, l) {
  const K = (plan() || {}).karte; if (!K || !K.bezuege) return;
  const orte = orteVon(l, ort);
  eigen(() => { K.waehlen(ort); K.bezuege(l); K.fokus(orte); }); if (K.zeigen) K.zeigen(orte, { nurWennNoetig: true, kMax: 1.1, rand: 90 });
}
/** La carte revient à ce que la ville avait dessiné elle-même (« Mein Platz », une question, une fiche), pas à une carte vide. */
function karteFrei() { const K = (plan() || {}).karte; if (K && K.bezuege) eigen(() => KARTE_TEILE.forEach((t) => K[t](...(Z.fremd[t] || [null])))); }
const KARTE_TEILE = ["waehlen", "bezuege", "fokus"];
let EIGEN = false;
function eigen(f) { const vor = EIGEN; EIGEN = true; try { return f(); } finally { EIGEN = vor; } }
/** Les dessins de la ville sont notés ; s'ils tombent pendant qu'un fait est montré, les traits du fait reviennent aussitôt. */
function karteHuellen(K) {
  if (!K || K.vp || !KARTE_TEILE.every((t) => typeof K[t] === "function")) return; K.vp = true;
  for (const t of KARTE_TEILE) { const alt = K[t]; K[t] = (...a) => { if (!EIGEN && Z.app) { Z.fremd[t] = a; if ((Z.licht || Z.wahl) && !Z.nach) { const M = Z; M.nach = true; queueMicrotask(() => { M.nach = false; if (Z === M) leuchten(); }); } } return alt(...a); }; }
}
function wahlLinien() {
  if (!Z.wahl) return null;
  if (Z.wahl.startsWith("weg:")) { const w = WEGE.find((x) => `weg:${x.typ}` === Z.wahl); return w ? [w.ort, linienWeg(w, hatOrt)] : null; }
  if (Z.wahl.startsWith("kw:")) { const k = KETTEN.find((x) => `kw:${x.code}` === Z.wahl); return k ? [k.ort, kettenLinien(k, hatOrt)] : null; }
  if (Z.wahl.startsWith("kl:")) { const k = (Z.ketten || []).find((x) => `kl:${x.id}` === Z.wahl); return k ? [k.ort, kettenLinien(k, hatOrt)] : null; }
  const v = vorgangVon(Z.stand, Z.wahl); return v ? [v.ort, linien(v)] : null;
}
/** Rallumer après que la ville a repeint son panneau (elle efface ses liens à chaque relecture). */
function leuchten() { if (!jetztSicht()) return; const w = wahlLinien() || Z.licht; if (w) zeigenAufKarte(w[0], w[1]); }

export function waehlen(id) {
  const vorher = Z.wahl; Z.wahl = id || null; lichtAus(false);
  if (Z.wahl) leuchten(); else if (vorher) karteFrei();
  malen();
}
function lichtAus(auchKarte = true) { clearTimeout(Z.t.licht); const an = !!Z.licht; Z.licht = null; if (an && auchKarte && !Z.wahl && !(seite() || {}).karte) karteFrei(); }

/** Le moment du fait. La main de la personne passe avant : une fiche ouverte, une histoire jouée ou un choix ne sont pas remplacés. */
function passiert(neu, zu) {
  if (!neu.length && !zu.length) return;
  const erst = neu[0], K = (plan() || {}).karte, s = seite() || {};
  Z.eben = erst ? { v: erst.v, art: erst.art, titel: erst.titel, mehr: neu.length - 1 } : { v: zu[0].offen || zu[0].v, art: "erledigt", titel: zu[0].titel, offen: !!zu[0].offen, mehr: zu.length - 1 };
  clearTimeout(Z.t.eben); Z.t.eben = setTimeout(() => { Z.eben = null; malen(); }, EBEN_MS);
  if (!erst || !jetztSicht() || s.spielt) return;
  if (K && K.fxSignal) neu.slice(0, 3).forEach(({ v, ort }, i) => linien(v, ort).forEach((l, j) => K.fxSignal(l.von, l.nach, { spaeter: i * 0.8 + j * 0.18 })));
  if (!Z.wahl && !s.karte) { Z.licht = [erst.ort, linien(erst.v, erst.ort)]; leuchten(); clearTimeout(Z.t.licht); Z.t.licht = setTimeout(() => lichtAus(), LICHT_MS); }
}

/** Une chaîne avance : le trait part de l'étape finie vers celui qui est dran. Un incident annoncé au même moment passe avant. */
function ketteWeiter(l) {
  if (!l.length) return; const { art, k } = l[0], s = seite() || {}, K = (plan() || {}).karte;
  if (Z.eben && Z.eben.v) return;
  Z.eben = { kette: k, art: `kette-${art}`, titel: k.titel, mehr: l.length - 1 }; clearTimeout(Z.t.eben); Z.t.eben = setTimeout(() => { Z.eben = null; malen(); }, EBEN_MS);
  if (art === "fertig" || art === "abbruch" || !jetztSicht() || s.spielt) return;
  const L = kettenLinien(k, hatOrt), jetzt = L.filter((x) => !x.leise);
  if (K && K.fxSignal) jetzt.forEach((x, j) => K.fxSignal(x.von, x.nach, { spaeter: j * 0.18 }));
  if (!Z.wahl && !s.karte) { Z.licht = [k.ort, L]; leuchten(); clearTimeout(Z.t.licht); Z.t.licht = setTimeout(() => lichtAus(), LICHT_MS); }
}

// ---------- lire et recalculer ----------
export async function kettenRechnen({ lesen = kettenLesen } = {}) {
  const M = Z; if (!M.app || M.kettenLiest) return; M.kettenLiest = true;
  let roh = null; try { roh = await lesen(); } catch (e) { console.error(e); }
  M.kettenLiest = false; if (Z !== M) return;
  const L = leser(), alt = M.ketten, neu = kettenBilden(roh, { profil: M.app._profil || (L && L.profil), L });
  if (neu || !alt) M.ketten = neu;
  if (neu && alt) { const l = kettenPassiert(alt, neu, roh.ende); if (M.wahl && M.wahl.startsWith("kl:") && !neu.some((k) => `kl:${k.id}` === M.wahl)) { M.wahl = null; karteFrei(); } ketteWeiter(l); }
  malen(); if (M.kettenNochmal) { M.kettenNochmal = false; kettenBald(); }
}
function kettenBald(ms = KLINGEL_MS) { if (Z.kettenLiest) { Z.kettenNochmal = true; return; } clearTimeout(Z.t.ketten); Z.t.ketten = setTimeout(() => (document.hidden ? kettenBald(SCHAUEN_MS) : kettenRechnen()), ms); }

export async function rechnen({ lesen = folgenLesen } = {}) {
  if (!Z.app) return; if (Z.laeuft) { Z.nochmal = true; return; }
  const M = Z; M.laeuft = true;
  let roh = null; const buero = M.buero || null; try { roh = await lesen({ buero }); } catch (e) { console.error(e); }
  if (Z !== M) return;
  M.laeuft = false;
  const L = leser(), alt = M.stand, neu = vorgaengeBilden(roh, { profil: M.app._profil || (L && L.profil), L, geld: darfGeld(L), hatOrt, markenGelesen: markenTorDa() });
  const quelle = (fakten, fehlt, b) => `${!!fakten}|${!!b}|${(fehlt || []).join()}`, gleich = quelle(M.fakten, M.fehlt, M.bueroDa) === quelle(roh && roh.faktenGelesen, roh && roh.fehlt, buero); if (roh) M.bueroDa = !!buero;   // une source lue pour la première fois n'est pas un fait qui arrive
  if (neu || !alt) { M.stand = neu; M.fakten = !!(roh && roh.faktenGelesen); M.fehlt = (roh && roh.fehlt) || []; }   // une relecture manquée garde le dernier état lu
  if (neu && alt) { if (M.wahl && !/^(weg|kw|kl):/.test(M.wahl) && !vorgangVon(neu, M.wahl)) { M.wahl = null; karteFrei(); } if (gleich) passiert(geradePassiert(alt, neu), geradeErledigt(alt, neu)); }
  folgenMelden({ stand: M.stand, fakten: M.fakten, fehlt: M.fehlt || [], oeffnen: (id) => kontext().oeffnen(id) });   // le rang de la direction (profile/kopf.js) montre les mêmes incidents
  const offen = offenJeOrt(M.stand), K = (plan() || {}).karte; if (JSON.stringify(offen) !== JSON.stringify(M.offen || {})) { M.offen = offen; if (K && K.neuZeichnen) { K.neuZeichnen(); leuchten(); } }   // les étiquettes des ponts
  malen();
  if (M.nochmal) { M.nochmal = false; bald(); }
}
/** Une sonnette : seulement les clés qui changent un verdict ; regroupées, jamais onglet caché. */
export function klingel(schluessel) {
  const k = String(schluessel || ""), plan1 = PLAN_SCHLUESSEL.test(k), teile = TEIL_SCHLUESSEL.test(k); if (Z.app && KETTEN_SCHLUESSEL.test(k)) { kettenBald(); return true; } if (!Z.app || (!plan1 && !teile)) return false;
  Z.frisch = { plan: plan1 || !!(Z.frisch && Z.frisch.plan), teile: teile || !!(Z.frisch && Z.frisch.teile) };
  clearTimeout(Z.t.klingel); Z.t.klingel = setTimeout(frischWennSichtbar, KLINGEL_MS); return true;
}
function frischWennSichtbar() {
  const M = Z, was = M.frisch; if (!was || document.hidden || M.liest) return; M.frisch = null; M.liest = true; M.frischAm = Date.now();
  frischLesen(was).catch((e) => { console.error(e); return false; }).then((ok) => { M.liest = false; if (Z !== M) return; if (ok || M.stand === undefined) bald(0); });
}
/** Les profils qui voient tout : les faits de tout le bureau, relus quand la file du Zwilling bouge (signal du serveur). */
function bueroNeu() {
  const M = Z, L = leser(); if (!M.app || M.bueroLiest || !SEHEN_ALLES.has(M.app._profil || (L && L.profil))) return; M.bueroLiest = true;
  bueroFaktenLesen().then((b) => { M.bueroLiest = false; if (Z === M && b && JSON.stringify(b) !== JSON.stringify(M.buero)) { M.buero = b; bald(0); } });
}
function bald(ms = 300) { clearTimeout(Z.t.bald); Z.t.bald = setTimeout(() => rechnen(), ms); }

// ---------- les panneaux de la ville ----------
const kontext = () => ({ stand: Z.stand, ketten: Z.ketten, kettenOffen: Z.kettenOffen, kettenSetzen: (x) => { Z.kettenOffen = x; }, faktenGelesen: Z.fakten, fehlt: Z.fehlt || [], wahl: Z.wahl, waehlen, geld: darfGeld(leser()), wegeOffen: Z.wege, wegeSetzen: (x) => { Z.wege = x; }, eben: Z.eben,
  geh: (id) => { const PL = plan(); Z.wahl = null; lichtAus(false); if (PL && PL.ruf) PL.ruf("geh", id, "passiert"); },
  ebenZu: () => { const wahl = Z.eben && Z.eben.art === "wahl"; Z.eben = null; if (wahl) { Z.wahl = null; karteFrei(); } lichtAus(); malen(); },
  aufKarte: (v) => { clearTimeout(Z.t.eben); Z.eben = v.schritte ? { kette: v, art: "wahl", titel: v.titel, mehr: 0 } : { v, art: "wahl", titel: v.titel, mehr: 0 }; const PL = plan(); if (PL && PL.ruf) PL.ruf("frage", null); Z.wahl = v.schritte ? (v.id ? `kl:${v.id}` : `kw:${v.code}`) : v.id; malen(); leuchten(); },   // téléphone : la feuille cache la carte
  oeffnen: (id) => { Z.eben = null; lichtAus(false); Z.wahl = id; if (/^k[lw]:/.test(id)) Z.kettenOffen = true; const PL = plan(); if (PL && PL.ruf) PL.ruf("frage", "laeuft"); malen(); leuchten();
    requestAnimationFrame(() => { const el = document.querySelector(".ps1215 .vp-v.an"); const rolle = el && el.closest(".pl-blatt-i"); if (rolle) rolle.scrollTop += el.getBoundingClientRect().top - rolle.getBoundingClientRect().top - 16; }); } });

function malen() {
  const pl = huelle(); if (!pl || !Z.app) return;
  const k = kontext(), zahl = Z.stand ? Z.stand.vorgaenge.length : 0;
  if (zahl) { pl.setAttribute("data-vp-n", String(zahl)); pl.style.setProperty("--vp-n", `"${zahl}"`); } else pl.removeAttribute("data-vp-n");
  for (const platz of document.querySelectorAll(`.ps1215 [${PLATZ}]`)) {
    const art = platz.getAttribute(PLATZ), id = platz.dataset.vpId, Teil = ANSICHT[art]; if (!Teil) continue;
    let v = Z.vue.get(art); if (!v) { const el = document.createElement("div"); v = { el, wurzel: createRoot(el) }; Z.vue.set(art, v); }
    if (v.el.parentNode !== platz) platz.appendChild(v.el);
    v.wurzel.render(h(Teil, { k, id }));
  }
  if (!Z.ebenVue || !Z.ebenVue.el.isConnected) { if (Z.ebenVue) Z.ebenVue.wurzel.unmount(); const el = document.createElement("div"); el.className = "vp-eben-platz"; pl.appendChild(el); Z.ebenVue = { el, wurzel: createRoot(el) }; }
  // la bulle se pose au-dessus de la barre de la ville quand elle est en bas, sinon tout en bas : les traits restent visibles
  const leiste = pl.querySelector(".pl-fragen"), P = pl.getBoundingClientRect(), B = leiste && leiste.getBoundingClientRect(), unten = B && B.height && B.top > P.top + P.height / 2 ? Math.max(0, P.bottom - B.top) : 0, verdeckt = Math.min(P.height / 2, Math.max(0, P.bottom - (window.innerHeight - 72)));   // 72 : la barre de l'app au téléphone
  Z.ebenVue.el.style.setProperty("--vp-unten", `${(Math.max(unten, verdeckt) / 16 + 0.5).toFixed(2)}rem`);
  Z.ebenVue.wurzel.render(h(Eben, { k }));
}

function huellen(PL) {
  karteHuellen(PL.karte);
  if (typeof PL.app.chip === "function" && !PL.app.chip.vp) { const alt = PL.app.chip, neu = (id, o, I) => { alt(id, o, I); if (I && Array.isArray(I.zeilen) && Z.offen && Z.offen[id] && jetztSicht()) I.zeilen = brueckenZeilen(I.zeilen, Z.offen[id]); }; Object.assign(neu, alt, { vp: true }); PL.app.chip = neu; }
  if (!PL.app.frage.vp) { const alt = PL.app.frage, neu = (f) => { const r = alt(f); return f === "laeuft" && Array.isArray(r) ? [r[0], r[1], leer("laeuft") + r[2]] : r; }; Object.assign(neu, alt, { vp: true }); PL.app.frage = neu; }
  if (!PL.app.blatt.vp) { const alt = PL.app.blatt, neu = (id, reiter) => { const r = alt(id, reiter); return r && !r.lohn && (reiter === "was" || reiter === "passiert") && PL.ORT.has(id) && typeof r.inhalt === "string" ? { ...r, inhalt: leer("haus", id) + r.inhalt } : r; }; Object.assign(neu, alt, { vp: true }); PL.app.blatt = neu; }
}

function hoeren(wurzel) {
  if (Z.beob) Z.beob.disconnect();
  Z.beob = new MutationObserver((l) => { if (!l.some((x) => [...x.addedNodes].some((n) => n.nodeType === 1 && (n.hasAttribute(PLATZ) || n.querySelector(`[${PLATZ}]`))))) return;
    const s = seite() || {}; if (s.karte && Z.wahl) { Z.wahl = null; } malen(); if (!s.karte) queueMicrotask(leuchten); });
  Z.beob.observe(wurzel, { childList: true, subtree: true });
  // toucher un autre lieu, une autre question : le choix d'ici s'efface, la ville reprend la main
  const PL = plan(); if (PL && PL.auf && !PL.vpAuf) { PL.vpAuf = true; PL.auf("blatt", (id) => { if (id && (Z.wahl || Z.licht)) { Z.wahl = null; lichtAus(false); } }); }
  const klick = (e) => { const b = e.target.closest && e.target.closest("[data-frage],[data-fzu]"); if (b && b.dataset.frage !== "laeuft" && Z.wahl) { Z.wahl = null; lichtAus(false); } };
  wurzel.addEventListener("click", klick, true); Z.ab.push(() => wurzel.removeEventListener("click", klick, true));
}

function abbauen() {
  Object.values(Z.t).forEach((t) => { clearTimeout(t); clearInterval(t); }); if (Z.beob) Z.beob.disconnect(); Z.ab.forEach((f) => { try { f(); } catch { /* déjà parti */ } });
  folgenMelden(null);
  const alt = [...Z.vue.values(), ...(Z.ebenVue ? [Z.ebenVue] : [])]; Z = NEU(); setTimeout(() => alt.forEach((v) => { try { v.wurzel.unmount(); } catch { /* déjà parti */ } }), 0);
}
export { abbauen as _abbauen };

function anbinden(M, versuch = 0) {
  if (Z !== M) return;
  const PL = plan(), wurzel = document.querySelector(".ps1215");
  if (!PL || !PL.app || !PL.karte || !wurzel || !wurzel.querySelector(".pl-frage") || !M.app._q) { if (versuch < 480) M.t.warten = setTimeout(() => anbinden(M, versuch + 1), 250); return; }
  if (!document.getElementById("vp1222-stil")) { const s = document.createElement("style"); s.id = "vp1222-stil"; s.textContent = STIL; document.head.appendChild(s); }
  huellen(PL); hoeren(wurzel); M.frischAm = Date.now();
  M.ab.push(appStandAbonnieren(() => bald()), markenAbonnieren(() => bald()), zustandAbonnieren(() => { bald(); bueroNeu(); }));
  try { const ab = window.storage && window.storage.subscribe && window.storage.subscribe((c) => klingel(c && c.key)); if (typeof ab === "function") M.ab.push(ab); } catch { /* sans canal : le filet */ }
  M.t.schauen = setInterval(() => { if (!document.querySelector(".ps1215")) { abbauen(); return; } if (!M.frisch && Date.now() - M.frischAm > FILET_MS) { M.frisch = { plan: true, teile: true }; kettenBald(); } if (M.frisch) frischWennSichtbar(); }, SCHAUEN_MS);
  const s = seite(); if (s && s.frage) window.PL_SEITE.frage(s.frage, true);   // un panneau déjà ouvert reçoit son emplacement
  kettenBald(0); bueroNeu(); const da = standJetzt(); if (da) rechnen();
  if (!da || nichtGelesen(da).length) { M.frisch = { plan: !da, teile: true }; frischWennSichtbar(); }   // rien de déposé, ou une part manque : l'app la lit elle-même
}

/** Appelé à chaque lecture de la ville avec le même `app` : une seule installation ; une nouvelle ville remplace l'ancienne. */
export function montieren(app) {
  if (typeof document === "undefined" || !app) return app;
  if (Z.app === app && document.querySelector(".ps1215 .vp-eben-platz")) return app;
  if (Z.app) abbauen();
  Z.app = app; folgenMelden({ stand: undefined, fakten: false, fehlt: [], oeffnen: null }); app.folgen = null;   // l'ancien bloc « Was daraus folgt » de plan1222/ablaeufe lit app.folgen : null = il se tait, un seul bloc
  anbinden(Z);
  return app;
}
