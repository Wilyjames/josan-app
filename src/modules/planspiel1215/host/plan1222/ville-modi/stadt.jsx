// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · stadt.jsx — les modes DANS la ville d'aujourd'hui (la ville reste l'écran principal).
//   · le bandeau des modes dans l'en-tête ; le poste du mode en tête du panneau existant (« Überblick », ou « Was wäre, wenn? »
//     pour les Szenarien) — ce que le panneau montrait reste dessous ;
//   · sur la carte, avec ses propres fonctions (K.zustand, K.fokus, K.bezuege) : les bâtiments concernés, leurs liens, et sur
//     chaque maison de Baustelle l'état de ses services ;
//   · fermer le panneau ou poser une autre question termine le mode : la ville d'avant, telle quelle.
//  La ville réécrit ses panneaux : un seul conteneur React est reposé au même endroit, position de lecture gardée.
// ============================================================
import { createRoot } from "react-dom/client";
import { createPortal, flushSync } from "react-dom";
import { zuSchirm } from "../../../../suche/ziel.js";
import { standAus, zwillingLesen, darfAnsicht } from "./quellen.js";
import { lageBild, marken, orteLast, lastText, abhaengigkeiten, imHorizont, abdruck, zaehlen, istModus, FRAGEN, KNOTEN, SIMULATION_SATZ, STUFEN } from "./modell.js";
import { zustand, setzen, obenSetzen, modusSetzen, abonnieren, merken, zurueckholen } from "./zustand.js";
import { netzLesen, netzBild, teilLesen } from "./netz.js";
import { modiNetzAn } from "./tor.js";
import { herkunft, herkunftVergessen, zurueckZumPlan } from "./fallZiel.js";
import { stilSetzen } from "./stil.js";
import Modi, { Leiste } from "./Modi.jsx";
import Platz from "./Platz.jsx";
import { meinLesen, platzBild } from "./mein.js";
import { hatFall, fallIn, fallOeffnen, fallAdresse, simulationLesen } from "./faelle.js";

export const frageVon = (modus) => (modus === "szenarien" ? "wenn" : modus ? "ueberblick" : null);
const VORHER = { profil: null, wert: undefined };
/** L'empreinte « seit deinem letzten Besuch » : lue une fois par montage de l'app, puis remplacée. */
function besuch(profil, dienste) {
  if (VORHER.profil === profil && VORHER.wert !== undefined) return VORHER.wert;
  const k = `planspiel:ville_modi_besuch_1222:${profil || "ohne"}`; let v;
  try { v = JSON.parse(window.localStorage.getItem(k) || "null"); window.localStorage.setItem(k, JSON.stringify(abdruck(dienste))); } catch { v = null; }
  Object.assign(VORHER, { profil, wert: v }); return v;
}

let APP = null, STADT = null, WURZEL = null, HAUS = null, KOPF = null, SIM = null, WACHE = null, BAU = null, EXTRA = null, S = null, GEMALT = false, RAF = 0, GEPLANT = false, MEIN = null, LIEST = false, LINK = null, SEIT = { q: null, wert: null }, NETZ = null, TEIL = null;
const seite = () => window.PL_SEITE;
const stand = () => { try { return seite().stand(); } catch { return null; } };

const T = {
  wahl: (w) => { const oben = HAUS && HAUS.parentElement; setzen({ hinweis: null, ...w }); if (oben && ("auswahl" in w) && w.auswahl) requestAnimationFrame(() => { const f = HAUS.querySelector("[data-vm-fall]"); if (f) f.scrollIntoView({ block: "nearest" }); }); },
  modus: (m) => { modusSetzen(m); const P = seite(); if (P) P.frage(m ? frageVon(m) : null, true); planen(); },
  oeffne: (id) => seite().oeffne(id),
  darf: (v) => darfAnsicht(APP._profil, v),
  // un bâtiment s'ouvre en haut de la ville : sur téléphone, on y remonte (sinon son titre et le bandeau Simulation restent hors de l'écran)
  innen: (id) => { if (!seite().innen(id)) { seite().oeffne(id); return; } const pl = STADT.querySelector(".pl"); if (pl.getBoundingClientRect().top < 0) pl.scrollIntoView({ block: "start" }); },
  ansicht: (v) => { obenMerken(); merken(APP._profil); zuSchirm(v, null, { aktuelleView: "mein_zwilling" }); },
  // 10.4 · « Mein Platz » : une action choisie se voit dans la ville ; son verbe ouvre l'écran existant avec le cas (mz/modulWeg.js)
  platz: (a) => { setzen({ auswahl: a ? a.key : null }); if (!a) seite().frage("platz", true); },
  tun: (a) => { setzen({ frage: "platz", fall: a.fall ? a.fall.fallLink : null }); LINK = null; obenMerken(); merken(APP._profil); if (!a.fall) { T.meinZwilling(); return; }
    import("../../../../v2/ansicht/mz/modulWeg.js").then((M) => { if (!M.modulWeg(a.fall)) { const m = M.VERB_MODUL[a.verb]; if (m) zuSchirm(m.view, null, { aktuelleView: "mein_zwilling" }); } }); },
  zurLage: (id) => { T.modus("lage"); setzen({ auswahl: id }); },
  meinZwilling: () => { const k = document.querySelector('[data-geste="planspiel-reiter-zwilling"]'); if (k) k.click(); },
  neu: () => { EXTRA = null; MEIN = null; const f = APP.quellenNeuLesen || APP._relesen; if (typeof f !== "function") return; LIEST = true; planen(); const fertig = () => { LIEST = false; planen(); }; Promise.resolve(f.call(APP)).then(fertig, fertig); },
  link: (d) => fallAdresse(d, S.heute).then((a) => (a ? navigator.clipboard.writeText(a).then(() => "Link kopiert: er öffnet Tag, Baustelle und Schicht.") : "Für diesen Dienst gibt es keinen Link: er liegt nicht im geöffneten Wochenplan.")).catch(() => "Der Link konnte nicht kopiert werden.").then((text) => setzen({ hinweis: { text, zeilen: [] } })),
  zumPlan: () => { setzen({ plan: null }); zurueckZumPlan(); },
  simNeu: () => simulationLesen(S.heute, { neu: true }).then(() => { SEIT.wert = null; planen(); }),
  weg: (f) => { if (f.weg.innen) T.innen(f.weg.innen); else if (f.weg.ansicht) T.ansicht(f.weg.ansicht); else if (f.weg.frage === frageVon("szenarien")) { const n = HAUS.nextElementSibling; if (n) n.scrollIntoView({ block: "start", behavior: "smooth" }); } else seite().frage(f.weg.frage, true); },
};

const obenMerken = () => { const o = HAUS && HAUS.parentElement; if (o && (zustand().modus || zustand().frage)) obenSetzen(o.scrollTop); };

function lesen() {
  S = standAus(APP); const b = lageBild(S, {});
  S.vorher = b.gelesen && S.bezug.jetzt ? besuch(APP._profil, b.alle) : VORHER.wert || null;
  const k = `${S.heute}|${APP._q ? 1 : 0}`;
  if (["unternehmen", "karte"].includes(zustand().modus) && S.heute && (!EXTRA || EXTRA.q !== APP._q)) {
    const e = (EXTRA = { q: APP._q, k, wert: EXTRA ? EXTRA.wert : null });
    zwillingLesen(S).then((w) => { e.wert = w; }, (f) => { console.error(f); e.wert = {}; }).then(planen);
  }
  const z0 = zustand(); S.mehr = modiNetzAn();
  if (S.mehr && z0.modus === "organisation" && z0.netz && z0.auswahl && (!NETZ || NETZ.q !== APP._q || NETZ.wahl !== z0.auswahl)) {
    const n = (NETZ = { q: APP._q, wahl: z0.auswahl, bild: undefined }), d = (b.alle || []).find((x) => x.id === z0.auswahl);
    netzLesen(APP).then((m) => { n.bild = d && m.graph ? netzBild(m.graph, d, { ...m, namen: S.namen }) : null; }, (f) => { console.error(f); n.bild = null; }).then(() => { if (NETZ === n) planen(); });
  }
  S.netz = NETZ && NETZ.wahl === z0.auswahl ? NETZ.bild : undefined;
  if (S.mehr && z0.modus === "lage" && S.heute && (!TEIL || TEIL.q !== APP._q)) { const e = (TEIL = { q: APP._q, wert: TEIL ? TEIL.wert : null }); teilLesen(APP, S).then((w) => { e.wert = w; planen(); }, (f) => console.error(f)); }
  S.teil = TEIL ? TEIL.wert : null;
  S.liest = LIEST; S.seitSim = SEIT.wert;
  if (zustand().modus === "szenarien" && S.heute && SEIT.q !== APP._q) { SEIT.q = APP._q; simulationLesen(S.heute).then((w) => { SEIT.wert = w; planen(); }, (f) => console.error(f)); }
  // un lien ?v2fall= : à l'arrivée, ou pendant que la ville est ouverte ; revenir d'un écran rend d'abord l'état gardé
  const suche = window.location.search; if (/mein_zwilling/.test(window.location.pathname) && hatFall(suche) && fallIn(suche) !== zustand().fall && (!LINK || LINK.suche !== suche)) LINK = { suche, offen: true, q: null };
  if (LINK && LINK.offen && b.gelesen && LINK.q !== APP._q) {
    LINK.q = APP._q; fallOeffnen(LINK.suche, b.alle, S.heute).then((r) => { if (!r) return; LINK = null; T.modus("lage"); const h = herkunft(), plan = !!h && h.link === r.link && !!r.auswahl; if (!plan) herkunftVergessen(); setzen({ auswahl: r.auswahl, plan: plan ? r.auswahl : null, hinweis: plan ? null : r.hinweis, horizont: r.vorbei ? "rueck" : zustand().horizont }); if (S.mehr) { const pl = STADT.querySelector(".pl"); if (pl && pl.getBoundingClientRect().top < 0) pl.scrollIntoView({ block: "start" }); } }, (f) => { if (LINK) LINK.offen = false; console.error(f); });
  }
  const daten = APP._q ? APP._q.meinZwilling : null;
  if (amPlatz() && S.heute && (!MEIN || MEIN.q !== APP._q)) {
    const e = (MEIN = { q: APP._q, wert: MEIN && MEIN.profil === APP._profil ? MEIN.wert : null, profil: APP._profil });
    meinLesen({ profil: APP._profil, heute: S.heute, jetzt: S.jetzt, daten }).then((w) => { e.wert = w; }, (f) => { console.error(f); }).then(planen);
  }
}
/** « Mein Platz » ouvert, sans mode ni fiche par-dessus. Lohn n'a pas de poste ici. */
function amPlatz() { const st = stand(); return !zustand().modus && !!st && st.frage === "platz" && !st.karte && st.zeile == null && !st.spielt && APP._profil !== "lohn"; }
const platzJetzt = () => (MEIN && MEIN.wert ? platzBild({ ...MEIN.wert, dienste: lageBild(S, {}).alle || [], profil: APP._profil }) : null);

function zeichnen() {
  if (!WURZEL || !STADT || !STADT.isConnected) return;
  const z = zustand(), pl = STADT.querySelector(".pl"); if (pl) { if (z.modus) pl.setAttribute("data-vm", z.modus); else pl.removeAttribute("data-vm"); }
  WURZEL.render(<>{createPortal(<Leiste modus={z.modus} setzen={T.modus} />, KOPF)}{createPortal(z.modus === "szenarien" ? <p className="vm-sim" role="note">{SIMULATION_SATZ}</p> : null, SIM)}{z.modus && S ? <Modi s={S} z={z} x={EXTRA && EXTRA.wert} t={T} /> : amPlatz() && S ? <Platz b={platzJetzt()} z={z} t={T} /> : null}</>);
}

/** Le conteneur du mode en tête du panneau ; un autre panneau choisi par la personne termine le mode. */
function einsetzen() {
  const z = zustand(), st = stand(); if (!st) return false;
  if (!z.modus && !amPlatz()) { if (HAUS.isConnected) HAUS.remove(); return false; }
  if (z.modus && st.frage !== frageVon(z.modus)) { if (HAUS.isConnected) HAUS.remove(); if (!st.spielt) { modusSetzen(null); } return false; }
  if (st.karte || st.zeile != null || st.spielt) return false;
  const ort = STADT.querySelector(".pl-seite .pl-frage .pl-blatt-i"); if (!ort) return false;
  if (HAUS.parentElement !== ort || ort.firstChild !== HAUS) {
    ort.insertBefore(HAUS, ort.firstChild); ort.scrollTop = z.oben;
    ort.addEventListener("scroll", () => { if (HAUS.parentElement === ort && ort.isConnected && ort.clientHeight) obenMerken(); }, { passive: true });
  }
  return true;
}

// ------------------------------------------------------------ sur la carte
const NS = "http://www.w3.org/2000/svg";
/** La place d'une maison ne bouge pas tant que son dessin reste : mesurée une fois, toutes AVANT la première écriture (sinon la carte entière est recalculée à chaque maison). */
const PLATZ = new WeakMap();
let HAEUSER = { v: null, bild: "", n: 0 };
function haeuserMalen(m, wahl) {
  const v = STADT.querySelector(".bau-viertel"), alt = v ? v.getElementsByClassName("vm-haus") : [], bild = JSON.stringify([m || {}, wahl || null]);
  if (HAEUSER.v === v && HAEUSER.bild === bild && alt.length === HAEUSER.n) return;
  const je = new Map(v ? [...v.querySelectorAll("[data-o]")].reverse().map((n) => [n.dataset.o, n]) : []);
  const ziele = Object.entries(m || {}).filter(([id]) => je.has(id)).map(([id, w]) => [id, w, je.get(id)]);
  if (ziele.some(([, , g]) => !PLATZ.has(g))) { [...alt].forEach((n) => n.remove()); ziele.forEach(([, , g]) => { if (!PLATZ.has(g)) { try { const b = g.getBBox(); if (b.width) PLATZ.set(g, [b.x + b.width / 2, b.y - 2]); } catch { /* pas encore dessinée */ } } }); }
  [...alt].forEach((n) => n.remove());
  ziele.forEach(([id, w0, g]) => {
    const platz = PLATZ.get(g); if (!platz) return;
    const e = document.createElementNS(NS, "g"), t = `${STUFEN[w0.stufe].zeichen} ${w0.anzahl}`, w = 14 + t.length * 7;
    e.setAttribute("class", `vm-haus ${STUFEN[w0.stufe].ton}${wahl === id ? " wahl" : ""}`); e.setAttribute("transform", `translate(${platz[0]} ${platz[1]})`);
    e.innerHTML = `<title></title><rect x="${-w / 2}" y="-11" width="${w}" height="20" rx="10"/><text y="4">${t}</text>`; e.firstChild.textContent = w0.text; g.appendChild(e);
  });
  HAEUSER = { v, bild, n: alt.length };
}
/** Le nombre d'un lieu sur SA pastille (la ville n'écrit pas de chiffre dans ses états) : lu à chaque peinture, vide hors mode. */
let ZAHL = {};
export function chipUm(PL) {
  if (!PL || !PL.app || PL.app.vmChip) return; PL.app.vmChip = true;
  const chip = PL.app.chip, bau = PL.bauChip;
  PL.app.chip = Object.assign((id, o, I) => { chip(id, o, I); if (ZAHL[id] && I) I.zeilen = [ZAHL[id]]; }, chip);   // les marques des autres enveloppes passent : aucune ne se pose deux fois
  if (bau) PL.bauChip = () => { const c = bau(); return c && ZAHL["bs.B"] ? { ...c, zeilen: [ZAHL["bs.B"]] } : c; };
}
let KAMERA = "", KAMS = {};
/** L'endroit regardé est gardé par vue : revenir à une vue (ou refermer le mode) rend le même cadrage. */
function kameraWechsel(K, wo) { if (!modiNetzAn()) { KAMERA = wo; return null; } const c = K.kamera(); if (c) KAMS[KAMERA || "frei"] = { x: c.x, y: c.y, k: c.k }; KAMERA = wo; return KAMS[wo] || null; }
const ZEILE = { rot: "z-rot", gold: "z-gelb", ok: "z-wert" };
const TONWORT = { rot: "offen", gold: "zu prüfen", ok: "geprüft" };
const ORTTON = { offen: "rot", pruefen: "gold", ok: "ok" };
/** « Mein Platz » : la ville montre déjà le profil et ses liens ; s'ajoutent les Baustellen de mes actions, et le chemin de l'action choisie. */
function platzMalen(K) {
  const b = platzJetzt(), z = zustand(); if (!b) return;
  const alle = [...b.oben, ...b.rest], a = alle.find((x) => x.key === z.auswahl) || null, je = {}; (a ? [a] : alle).forEach((x) => { if (x.bau) je[x.bau] = (je[x.bau] || 0) + 1; });
  if (Object.keys(ZAHL).length) { ZAHL = {}; K.neuZeichnen(); }
  haeuserMalen(Object.fromEntries(Object.entries(je).map(([o, n]) => [o, { stufe: "fragil", anzahl: n, text: n === 1 ? "1 Aufgabe für dich" : `${n} Aufgaben für dich` }])), a ? a.bau : null); GEMALT = true;
  const wo = `platz|${a ? a.key : ""}`; if (!a || wo === KAMERA) { KAMERA = wo; return; } kameraWechsel(K, wo);
  const orte = [a.ort, ...(a.bau ? ["bs.B"] : [])]; K.fokus(orte); K.bezuege(a.bau ? [{ von: a.ort, nach: "bs.B", art: "fehlt", text: "" }] : null);
  setTimeout(() => { if (KAMERA === wo) K.zeigen(orte, { kMax: 0.95, rand: 190 }); }, 180);
}
function karteMalen(aktiv) {
  const K = window.PL && window.PL.karte; if (!K) return;
  if (aktiv && !zustand().modus) { platzMalen(K); return; }
  if (!aktiv) { if (GEMALT) { GEMALT = false; ZAHL = {}; if (KAMS.frei && !(stand() || {}).karte) K.fliegen(KAMS.frei); KAMS = {}; KAMERA = ""; haeuserMalen(null); const st = stand(); if (st && !st.karte && st.zeile == null && !st.spielt && st.frage === "ueberblick") { K.zustand({}); K.fokus(null); K.bezuege(null); } K.neuZeichnen(); } return; }
  const z = zustand(), b = lageBild(S, z), jetzt = S.bezug.jetzt, woche = b.gelesen ? (jetzt ? imHorizont(b.alle, "t7", S.jetzt) : b.alle) : [];
  let sicht = z.modus === "lage" ? b.dienste : z.modus === "unternehmen" && b.gelesen && jetzt ? imHorizont(b.alle, "h24", S.jetzt) : woche, Z = {}, F = null, L = null, wahl = null;
  const last = (l, nurOffen) => Object.fromEntries(Object.entries(orteLast(l)).filter(([, v]) => v.offen || !nurOffen).map(([o, v]) => [o, [lastText(v), v.offen ? "rot" : "gold"]]));
  if (z.modus === "karte") {
    const a = abhaengigkeiten(woche, z.bau, z); sicht = a.dienste; wahl = z.bau ? S.bauIds[z.bau] : null;
    const je = {}; a.links.forEach((l) => { (je[l.ort] ||= []).push(l); });
    Z = Object.fromEntries(Object.entries(je).map(([o, l]) => { const s = l.find((x) => x.zustand === "offen") || l.find((x) => x.zustand === "pruefen") || l[0]; return [o, [`${s.knoten}: ${s.text}`, ORTTON[s.zustand]]]; }));
    L = Object.keys(je).map((o) => ({ von: "bs.B", nach: o, art: Z[o][1] === "rot" ? "fehlt" : Z[o][1] === "gold" ? "liefert" : "haelt", text: "" })); F = ["bs.B", ...Object.keys(je)];
  } else if (z.modus === "szenarien") { F = [...new Set(FRAGEN.flatMap((f) => f.orte))]; Z = { "org.sim": ["Hier wird durchgespielt", "probe"], "rk.stoerung": ["Mehrere Störungen", "probe"], "zw.tuerme": ["Ziel suchen", "probe"] }; sicht = [];
  } else if (z.modus === "organisation" && z.netz && S.netz) { const d = b.alle.find((x) => x.id === z.auswahl); L = S.netz.linien; F = S.netz.orte; sicht = d ? [d] : []; wahl = d ? d.bau : null;
  } else if (z.modus === "organisation") { const o = {}; woche.forEach((d) => d.offen.forEach((x) => { (o[`prof.${x.profil}`] ||= new Set()).add(d.id); })); Z = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [lastText({ offen: v.size }), "rot"]])); F = [...S.profile.map((p) => `prof.${p}`), "netz", "ort.zeit", "zw.tuerme", "org.gedaechtnis"];
  } else { const d = b.gewaehlt; Z = last(d ? [d] : sicht.filter((x) => !x.vorbei || z.horizont === "rueck"), !d); wahl = d ? d.bau : null;
    if (d) { const orte = [...new Set(d.bedingungen.map((x) => KNOTEN[x.knoten].ort))]; L = orte.map((o) => ({ von: "bs.B", nach: o, art: d.offen.some((x) => x.ort === o) ? "fehlt" : "liefert", text: "" })); F = ["bs.B", ...orte]; sicht = [d]; } }
  chipUm(window.PL); ZAHL = z.modus === "szenarien" ? {} : Object.fromEntries(Object.entries(Z).map(([o, v]) => [o, [v[0], ZEILE[v[1]] || ""]]));
  const n = zaehlen(sicht), bau = [n.blockiert ? `${n.blockiert} blockiert` : null, n.fragil ? `${n.fragil} fragil` : null].filter(Boolean).join(" · ") || (sicht.length ? `${n.bereit} bereit` : null);
  if (bau) { ZAHL["bs.B"] = [bau, n.blockiert ? "z-rot" : n.fragil ? "z-gelb" : "z-wert"]; Z["bs.B"] = [bau, n.blockiert ? "rot" : n.fragil ? "gold" : "ok"]; }
  if (z.modus !== "szenarien") Z = Object.fromEntries(Object.entries(Z).map(([o, v]) => [o, [o === "bs.B" ? (n.blockiert ? "blockiert" : n.fragil ? "fragil" : "bereit") : TONWORT[v[1]], v[1]]]));
  K.zustand(Z); K.fokus(F); K.bezuege(L); haeuserMalen(marken(sicht), wahl); GEMALT = true;
  // la caméra attend que le panneau ouvert ait sa place
  const wo = `${z.modus}|${z.auswahl}|${z.bau}|${z.netz && S.netz ? "netz" : ""}`; if (wo !== KAMERA) { const alt = kameraWechsel(K, wo); if (alt) { K.fliegen(alt); return; } const orte = F || Object.keys(Z); setTimeout(() => { if (KAMERA === wo && orte.length) { seite().einsatz(); setTimeout(() => { if (KAMERA === wo) K.zeigen(orte, { kMax: 0.95, rand: 190 }); }, 60); } }, 120); }
}

function planen() { if (RAF) return; RAF = requestAnimationFrame(() => { RAF = 0; if (!STADT || !STADT.isConnected) return; lesen(); const an = einsetzen(); flushSync(zeichnen); if (an && !GEPLANT) { GEPLANT = true; HAUS.parentElement.scrollTop = zustand().oben; } bauWache(); karteMalen(an); }); }
/** Le quartier des Baustellen se redessine seul (Zeitregler, lecture) : ses marques reviennent. */
function bauWache() { const v = STADT.querySelector(".bau-viertel"); if (!v || (BAU && BAU.v === v)) return; if (BAU) BAU.mo.disconnect(); const mo = new MutationObserver(planen); mo.observe(v, { childList: true }); BAU = { v, mo }; }

/** Appelé à chaque lecture ; pose le bandeau dès que la ville est là. Idempotent. */
export function stadtMontieren(app, dok = document, versuch = 0) {
  APP = app; stilSetzen(dok);
  const stadt = dok.querySelector(".ps1215"), pl = stadt && stadt.querySelector(".pl"), kopf = pl && pl.querySelector(".pl-kopf"), blatt = pl && pl.querySelector(".pl-seite");
  if (!blatt || !kopf || !seite() || window.PL_BEREIT !== true || !app._profil) { if (versuch < 240) setTimeout(() => { if (APP === app) stadtMontieren(app, dok, versuch + 1); }, 250); return null; }
  if (STADT !== stadt || !KOPF || !KOPF.isConnected) {
    if (WACHE) WACHE.disconnect(); if (WURZEL) { const w = WURZEL; setTimeout(() => w.unmount(), 0); }
    STADT = stadt; BAU = null; GEMALT = false; GEPLANT = false;
    KOPF = dok.createElement("div"); KOPF.className = "vm-leiste"; kopf.appendChild(KOPF);
    SIM = dok.createElement("div"); SIM.className = "vm-simband"; pl.appendChild(SIM);
    HAUS = dok.createElement("div"); HAUS.className = "vm-platz"; WURZEL = createRoot(HAUS);
    WACHE = new MutationObserver((l) => { if (l.some((m) => !HAUS.contains(m.target))) planen(); }); WACHE.observe(blatt, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    const gemerkt = zurueckholen(app._profil); const imOrt = fallIn(window.location.search), alt = imOrt && gemerkt && gemerkt.fall !== imOrt ? null : gemerkt; LINK = alt ? { suche: window.location.search, offen: false } : null;   // un lien d'ailleurs passe avant l'état gardé ; le cas d'où l'on revient, non
    modusSetzen(null);
    if (alt && istModus(alt.modus)) { setzen(alt); seite().frage(frageVon(alt.modus), true); } else if (alt) { setzen(alt); seite().frage("platz", true); }
  }
  planen(); return stadt;
}
abonnieren(planen);
if (typeof window !== "undefined") window.addEventListener("popstate", () => { if (STADT && STADT.isConnected) planen(); });
