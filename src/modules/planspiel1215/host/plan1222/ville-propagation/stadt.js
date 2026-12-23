// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — DANS LA VILLE D'AUJOURD'HUI, sans toucher à ses fichiers (clé AN seulement).
//   · au moment du fait : les traits partent du lieu du fait vers chaque profil touché (les traits de la carte : bezuege),
//     avec une phrase « Gerade passiert ». Trois temps (audit du Chef §3 bis) : le repère, les suites, puis le reste discret ; toucher
//     quelque chose va droit au dernier. Un blocage encore ouvert reste montré jusqu'à ce que la personne touche autre chose ;
//   · seulement en « Jetzt » (leben/modus.js, contrat des quatre modes) : ailleurs un fait est compté, rien ne bouge, et il se montre au retour ;
//     la caméra ne bouge qu'au clic ;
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
import { modusHoeren, modusLage } from "../leben/modus.js";
import { zelleFinden } from "../simkern/optionen.js";
import { handAn } from "../hand/fenster.js";
import { SEHEN_ALLES, dringende, uhrText, vorgaengeBilden, vorgangVon, linien, linienWeg, orteVon, geradePassiert, geradeErledigt, offenJeOrt, brueckenZeilen } from "./modell.js";
import { WEGE } from "./orte.js";
import { Laeuft, ImHaus, Eben } from "./ansicht.jsx";
import { STIL } from "./stil.js";

const PLATZ = "data-vp-platz", ANSICHT = { laeuft: Laeuft, haus: ImHaus };
export const LICHT_MS = 12000, FOLGEN_MS = 300, RUHE_MS = 1200, GESTE_MS = 1500, EBEN_MS = 20000, SCHAUEN_MS = 1500, KLINGEL_MS = 800, FILET_MS = 5 * 60 * 1000;
const leer = (art, id = "") => `<div ${PLATZ}="${art}" data-vp-id="${id}"></div>`;

const NEU = () => ({ app: null, stand: undefined, ketten: undefined, kettenOffen: false, fakten: false, wahl: null, stufe: 3, ruhe: true, inzwischen: new Map(), wege: false, eben: null, licht: null, frisch: null, frischAm: 0, liest: false, laeuft: false, nochmal: false, t: {}, ab: [], vue: new Map(), fremd: {}, beob: null, ebenVue: null });
let Z = NEU();
const plan = () => (typeof window !== "undefined" ? window.PL : null) || null;
const seite = () => { try { return window.PL_SEITE ? window.PL_SEITE.stand() : null; } catch { return null; } };
const huelle = () => (typeof document !== "undefined" ? document.querySelector(".ps1215 .pl.pl-in-app") || document.querySelector(".ps1215 .pl") : null);
const hatOrt = (o) => { const PL = plan(); return !!(PL && PL.ORT && PL.ORT.has(o)); };
/** « Jetzt » : aucun autre mode n'est démarré, et la ville montre la semaine d'aujourd'hui. */
const jetztSicht = () => modusLage().ruhe && !(Z.app && Z.app.zeit && Z.app.zeit.jetzt === false);
const modusWort = () => { const m = modusLage(); if (!m.ruhe) return m.name; return Z.app && Z.app.zeit && Z.app.zeit.art === "vergangenheit" ? "Verlauf" : "Vorschau"; };
const ruhig = () => { const PL = plan(); return !!(PL && PL.ruhig && PL.ruhig()); };
const jetztMin = () => Math.floor(Date.now() / 60000);

function leser() { const p = Z.app && Z.app._profil; const L = aktuellerLeser(); return L && (!p || L.profil === p) ? L : leserAus({ profil: p }); }

// ---------- la carte ----------
function zeigenAufKarte(ort, l, { stufe = 3, kamera = false } = {}) {
  const K = (plan() || {}).karte; if (!K || !K.bezuege) return;
  const orte = orteVon(l, ort);
  eigen(() => { K.waehlen(ort); K.bezuege(stufe > 1 ? l : null); K.fokus(stufe > 2 ? orte : null); if (kamera && K.zeigen) K.zeigen(orte, { nurWennNoetig: true, kMax: 1.1, rand: 90 }); });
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
  // pendant qu'un fait est montré, la relecture de la ville ne déplace pas la vue ; un geste de la personne, si
  if (typeof K.zeigen === "function") { const alt = K.zeigen; K.zeigen = (...a) => (!EIGEN && Z.licht && Date.now() - (Z.beruehrt || 0) > GESTE_MS ? undefined : alt(...a)); }
}
function wahlLinien() {
  if (!Z.wahl) return null;
  if (Z.wahl.startsWith("weg:")) { const w = WEGE.find((x) => `weg:${x.typ}` === Z.wahl); return w ? [w.ort, linienWeg(w, hatOrt)] : null; }
  if (Z.wahl.startsWith("kw:")) { const k = KETTEN.find((x) => `kw:${x.code}` === Z.wahl); return k ? [k.ort, kettenLinien(k, hatOrt)] : null; }
  if (Z.wahl.startsWith("kl:")) { const k = (Z.ketten || []).find((x) => `kl:${x.id}` === Z.wahl); return k ? [k.ort, kettenLinien(k, hatOrt)] : null; }
  const v = vorgangVon(Z.stand, Z.wahl); return v ? [v.ort, linien(v)] : null;
}
/** Rallumer après que la ville a repeint son panneau (elle efface ses liens à chaque relecture). */
function leuchten(kamera = false) { if (!jetztSicht()) return; const g = wahlLinien(), w = g || Z.licht; if (w) zeigenAufKarte(w[0], w[1], { stufe: g ? 3 : Z.stufe, kamera: kamera === true }); }

/** 0 s : un seul repère au lieu du fait. 0,3 s : les traits des suites se dessinent, une fois (stil.js, en CSS : les signaux de la carte coûtaient
 *  80 ms chacun). 1,2 s : le reste de la ville devient discret, et cela reste. Mouvement réduit : l'état final tout de suite. */
function sequenz(licht, bleibt) {
  clearTimeout(Z.t.licht); clearTimeout(Z.t.stufe2); clearTimeout(Z.t.stufe3); Z.licht = licht;
  const stufe = (n) => { Z.stufe = n; malen(); leuchten(); };
  if (ruhig()) stufe(3); else { stufe(1); Z.t.stufe2 = setTimeout(() => { stufe(2); }, FOLGEN_MS); Z.t.stufe3 = setTimeout(() => stufe(3), RUHE_MS); }
  if (!bleibt) Z.t.licht = setTimeout(() => lichtAus(), LICHT_MS);
}
/** Toucher n'importe quoi pendant la séquence : l'état final, tout de suite. */
function sofortFertig() { if (Z.stufe === 3) return; clearTimeout(Z.t.stufe2); clearTimeout(Z.t.stufe3); Z.stufe = 3; leuchten(); malen(); }

export function waehlen(id) {
  const vorher = Z.wahl; Z.wahl = id || null; lichtAus(false);
  if (Z.wahl) leuchten(true); else if (vorher) karteFrei();
  malen();
}
function lichtAus(auchKarte = true) { ["licht", "stufe2", "stufe3"].forEach((t) => clearTimeout(Z.t[t])); Z.stufe = 3; if (!auchKarte && Z.eben && Z.eben.bleibt) ebenBis(); const an = !!Z.licht; Z.licht = null; if (an && auchKarte && !Z.wahl && !(seite() || {}).karte) karteFrei(); }

/** La bulle s'en va seule ; `danach` : le blocage encore ouvert qu'une chaîne avait remplacé un moment revient, sans mouvement. */
const ebenBis = (danach = null) => { clearTimeout(Z.t.eben); Z.t.eben = setTimeout(() => {
  const v = danach && jetztSicht() ? vorgangVon(Z.stand, danach.v.id) : null; Z.eben = v && !v.vorbei ? { ...danach, v } : null;
  if (Z.eben && !Z.wahl && !Z.licht && !(seite() || {}).karte) { Z.licht = [v.ort, linien(v)]; Z.stufe = 3; leuchten(); }
  malen(); }, EBEN_MS); };
/** Hors « Jetzt », rien ne bouge : ce qui arrive est compté (un incident ou une chaîne, une fois), ce qui se règle est décompté. */
function zaehlen(neu, weg = []) {
  weg.forEach((id) => Z.inzwischen.delete(id)); neu.forEach(([id, x]) => Z.inzwischen.set(id, x));
  clearTimeout(Z.t.eben); Z.eben = Z.inzwischen.size ? { art: "gezaehlt", n: Z.inzwischen.size, modus: modusWort() } : null; malen();
}
/** Quitter « Jetzt » : les traits du direct s'effacent. Y revenir : ce qui est arrivé entre-temps est dit comme tel, sans mouvement. */
function modusPruefen() {
  if (!Z.app) return; const ruhe = jetztSicht(); if (ruhe === Z.ruhe) { if (!ruhe) malen(); return; } Z.ruhe = ruhe;
  if (!ruhe) { const an = !!(Z.licht || Z.wahl); Z.wahl = null; lichtAus(false); clearTimeout(Z.t.eben); Z.eben = null; if (an) karteFrei(); malen(); return; }
  const l = [...Z.inzwischen.entries()].map(([id, x]) => [vorgangVon(Z.stand, id), x]), v = l.map(([x]) => x).filter((x) => x && !x.vorbei); Z.inzwischen = new Map(); clearTimeout(Z.t.eben); Z.eben = null; brueckenNeu(Z);
  if (v.length) { Z.eben = { v: v[0], art: "inzwischen", titel: v[0].titel, mehr: v.length - 1, bleibt: true }; if (!Z.wahl && !(seite() || {}).karte) { Z.licht = [v[0].ort, linien(v[0])]; leuchten(); } }
  malen();
}
/** Le moment du fait. La main de la personne passe avant : une fiche ouverte, une histoire jouée ou un choix ne sont pas remplacés. */
function passiert(neu, zu) {
  if (!neu.length && !zu.length) return;
  if (!jetztSicht()) { zaehlen(neu.map(({ v }) => [v.id, v.titel]), zu.filter((x) => !x.offen).map((x) => x.v.id)); return; }
  const erst = neu[0], s = seite() || {}, bleibt = !!(erst && erst.v.offen);
  Z.eben = erst ? { v: erst.v, art: erst.art, titel: erst.titel, mehr: neu.length - 1, uhr: uhrText(jetztMin()), seit: Date.now(), bleibt } : { v: zu[0].offen || zu[0].v, art: "erledigt", titel: zu[0].titel, offen: !!zu[0].offen, mehr: zu.length - 1 };
  if (bleibt) clearTimeout(Z.t.eben); else ebenBis();
  if (!erst) { if (Z.licht) lichtAus(); return; }
  if (s.spielt || Z.wahl || s.karte) return;   // une fiche ouverte ne subit aucun mouvement non demandé
  sequenz([erst.ort, linien(erst.v, erst.ort)], bleibt);
}

/** Une chaîne avance : le trait part de l'étape finie vers celui qui est dran. Un incident annoncé au même moment passe avant. */
function ketteWeiter(l) {
  if (!l.length) return; const { art, k } = l[0], s = seite() || {};
  if (!jetztSicht()) { zaehlen(l.map((x) => [`kl:${x.k.id}`, x.k.titel])); return; }
  const vor = Z.eben && Z.eben.v ? Z.eben : (Z.eben && Z.eben.danach) || null; if (Z.eben && Z.eben.v && !(vor.bleibt && Date.now() - (vor.seit || 0) > EBEN_MS)) return;   // un incident tout juste annoncé passe avant
  Z.eben = { kette: k, art: `kette-${art}`, titel: k.titel, mehr: l.length - 1, danach: vor }; ebenBis(vor);
  if (art === "fertig" || art === "abbruch" || s.spielt || Z.wahl || s.karte) return;
  sequenz([k.ort, kettenLinien(k, hatOrt)], false);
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

/** Les étiquettes des ponts dont le nombre a changé, sans redessiner la ville (0,7 s) : la carte repeint l'étiquette d'un lieu quand on le choisit. */
function brueckenNeu(M) {
  if (!jetztSicht()) return;   // au retour
  const offen = offenJeOrt(M.stand), alt = M.offen || {}, K = (plan() || {}).karte, orte = [...new Set([...Object.keys(alt), ...Object.keys(offen)])].filter((o) => alt[o] !== offen[o] && hatOrt(o)); M.offen = offen;
  if (!orte.length || !K || !K.waehlen) return;
  eigen(() => { for (const o of orte) K.waehlen(o); K.waehlen(...(Z.fremd.waehlen || [null])); }); if (Z.licht || Z.wahl) leuchten();
}
export async function rechnen({ lesen = folgenLesen } = {}) {
  if (!Z.app) return; modusPruefen(); if (Z.laeuft) { Z.nochmal = true; return; }
  const M = Z; M.laeuft = true;
  let roh = null; const buero = M.buero || null; try { roh = await lesen({ buero }); } catch (e) { console.error(e); }
  if (Z !== M) return;
  M.laeuft = false;
  const L = leser(), alt = M.stand, neu = vorgaengeBilden(roh, { profil: M.app._profil || (L && L.profil), L, geld: darfGeld(L), hatOrt, markenGelesen: markenTorDa() });
  const quelle = (fakten, fehlt, b) => `${!!fakten}|${!!b}|${(fehlt || []).join()}`, gleich = quelle(M.fakten, M.fehlt, M.bueroDa) === quelle(roh && roh.faktenGelesen, roh && roh.fehlt, buero); if (roh) M.bueroDa = !!buero;   // une source lue pour la première fois n'est pas un fait qui arrive
  if (neu || !alt) { M.stand = neu; M.fakten = !!(roh && roh.faktenGelesen); M.fehlt = (roh && roh.fehlt) || []; }   // une relecture manquée garde le dernier état lu
  if (neu) M.roh = roh;
  if (neu && M.eben && M.eben.v && M.eben.art !== "erledigt") { const v = vorgangVon(neu, M.eben.v.id); if (v) M.eben.v = v; else { M.eben = null; lichtAus(); } }   // la bulle dit l'état relu, jamais un reste
  brueckenNeu(M);
  if (neu && alt) { if (M.wahl && !/^(weg|kw|kl):/.test(M.wahl) && !vorgangVon(neu, M.wahl)) { M.wahl = null; karteFrei(); } if (gleich) passiert(geradePassiert(alt, neu), geradeErledigt(alt, neu)); }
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
/** La case du plan de la personne empêchée, pour le geste « Ersatz » de l'app (hand/). Le nom ne sert qu'au geste ; ici il n'est pas montré. */
function ersatzObjekt(s) {
  const L = leser(); if (!handAn() || !(L && L.darf && L.darf.plan) || !(SEHEN_ALLES.has(L.profil) || L.profil === "einsatzleiter")) return null;
  for (const r of ((Z.roh || {}).sperre || {})[s.id] || []) { try { const z = zelleFinden(standJetzt(), s.id, r); if (z) return { typ: "schicht", id: s.id, person: z.name, weekTag: z.weekTag, block: z.block, tag: z.tag, pi: z.pi, status: "bestaetigt" }; } catch (e) { console.error(e); } }
  return null;
}
const kontext = () => ({ stand: Z.stand, dringend: dringende(Z.stand, jetztMin()), ruhe: jetztSicht(), modus: modusWort(), stufe: Z.stufe, ersatzObjekt, ersatzAuf: Z.ersatzAuf || null, fertig: () => { Z.frisch = { plan: true, teile: false }; frischWennSichtbar(); },
  ersatz: (v, s) => { Z.ersatzAuf = { id: s.id, objekt: ersatzObjekt(s) }; Z.wege = false; kontext().oeffnen(v.id); }, ketten: Z.ketten, kettenOffen: Z.kettenOffen, kettenSetzen: (x) => { Z.kettenOffen = x; }, faktenGelesen: Z.fakten, fehlt: Z.fehlt || [], wahl: Z.wahl, waehlen, geld: darfGeld(leser()), wegeOffen: Z.wege, wegeSetzen: (x) => { Z.wege = x; }, eben: Z.eben,
  geh: (id) => { const PL = plan(); Z.wahl = null; lichtAus(false); if (PL && PL.ruf) PL.ruf("geh", id, "passiert"); },
  ebenZu: () => { const wahl = Z.eben && Z.eben.art === "wahl"; Z.eben = null; if (wahl) { Z.wahl = null; karteFrei(); } lichtAus(); malen(); },
  aufKarte: (v) => { clearTimeout(Z.t.eben); Z.eben = v.schritte ? { kette: v, art: "wahl", titel: v.titel, mehr: 0 } : { v, art: "wahl", titel: v.titel, mehr: 0 }; const PL = plan(); if (PL && PL.ruf) PL.ruf("frage", null); Z.wahl = v.schritte ? (v.id ? `kl:${v.id}` : `kw:${v.code}`) : v.id; malen(); leuchten(true); },   // téléphone : la feuille cache la carte
  oeffnen: (id) => { Z.eben = null; lichtAus(false); Z.wahl = id; if (/^k[lw]:/.test(id)) Z.kettenOffen = true; const PL = plan(); if (PL && PL.ruf) PL.ruf("frage", "laeuft"); malen(); leuchten(true);
    requestAnimationFrame(() => { const el = document.querySelector(".ps1215 .vp-v.an"); const rolle = el && el.closest(".pl-blatt-i"); if (rolle) rolle.scrollTop += el.getBoundingClientRect().top - rolle.getBoundingClientRect().top - 16; }); } });

function malen() {
  const pl = huelle(); if (!pl || !Z.app) return;
  const k = kontext(), zahl = Z.stand ? Z.stand.vorgaenge.filter((v) => !v.vorbei).length : 0;
  if (Z.licht && Z.stufe < 3) pl.setAttribute("data-vp-stufe", String(Z.stufe)); else pl.removeAttribute("data-vp-stufe");
  pl.toggleAttribute("data-vp-rot", !!(k.dringend && k.dringend.rot.length));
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
  Z.ebenVue.el.style.setProperty("--vp-oben", `${((B && B.height && !unten ? Math.max(0, B.bottom - P.top) : 0) / 16 + 0.5).toFixed(2)}rem`);   // téléphone, un panneau ouvert : sous la barre, jamais dessus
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
  const beruehrt = () => { Z.beruehrt = Date.now(); sofortFertig(); };
  for (const t of ["pointerdown", "keydown"]) { wurzel.addEventListener(t, beruehrt, true); Z.ab.push(() => wurzel.removeEventListener(t, beruehrt, true)); }
  wurzel.addEventListener("click", klick, true); Z.ab.push(() => wurzel.removeEventListener("click", klick, true));
}

function abbauen() {
  Object.values(Z.t).forEach((t) => { clearTimeout(t); clearInterval(t); }); if (Z.beob) Z.beob.disconnect(); Z.ab.forEach((f) => { try { f(); } catch { /* déjà parti */ } });
  const alt = [...Z.vue.values(), ...(Z.ebenVue ? [Z.ebenVue] : [])]; Z = NEU(); setTimeout(() => alt.forEach((v) => { try { v.wurzel.unmount(); } catch { /* déjà parti */ } }), 0);
}
export { abbauen as _abbauen };

function anbinden(M, versuch = 0) {
  if (Z !== M) return;
  const PL = plan(), wurzel = document.querySelector(".ps1215");
  if (!PL || !PL.app || !PL.karte || !wurzel || !wurzel.querySelector(".pl-frage") || !M.app._q) { if (versuch < 480) M.t.warten = setTimeout(() => anbinden(M, versuch + 1), 250); return; }
  if (!document.getElementById("vpr1222-stil")) { const s = document.createElement("style"); s.id = "vpr1222-stil"; s.textContent = STIL; document.head.appendChild(s); }
  huellen(PL); hoeren(wurzel); M.frischAm = Date.now();
  M.ab.push(appStandAbonnieren(() => bald()), markenAbonnieren(() => bald()), zustandAbonnieren(() => { bald(); bueroNeu(); }));
  try { const ab = window.storage && window.storage.subscribe && window.storage.subscribe((c) => klingel(c && c.key)); if (typeof ab === "function") M.ab.push(ab); } catch { /* sans canal : le filet */ }
  M.t.schauen = setInterval(() => { if (!document.querySelector(".ps1215")) { abbauen(); return; } if (jetztSicht() !== M.ruhe) modusPruefen(); if (!M.frisch && Date.now() - M.frischAm > FILET_MS) { M.frisch = { plan: true, teile: true }; kettenBald(); } if (M.frisch) frischWennSichtbar(); }, SCHAUEN_MS);
  const s = seite(); if (s && s.frage) window.PL_SEITE.frage(s.frage, true);   // un panneau déjà ouvert reçoit son emplacement
  kettenBald(0); bueroNeu(); const da = standJetzt(); if (da) rechnen();
  if (!da || nichtGelesen(da).length) { M.frisch = { plan: !da, teile: true }; frischWennSichtbar(); }   // rien de déposé, ou une part manque : l'app la lit elle-même
}

/** Appelé à chaque lecture de la ville avec le même `app` : une seule installation ; une nouvelle ville remplace l'ancienne. */
export function montieren(app) {
  if (typeof document === "undefined" || !app) return app;
  if (Z.app === app && document.querySelector(".ps1215 .vp-eben-platz")) { modusPruefen(); return app; }
  if (Z.app) abbauen();
  Z.app = app; Z.ruhe = jetztSicht(); Z.ab.push(modusHoeren(modusPruefen)); app.folgen = null;   // l'ancien bloc « Was daraus folgt » de plan1222/ablaeufe lit app.folgen : null = il se tait, un seul bloc
  anbinden(Z);
  return app;
}
