// ============================================================
//  ZWILLING · EINEN REGLER TESTEN — SCHNELL (M10, 04.12 ; lot P « Steuerung schnell », clé client zwilling:steuerung_tempo_1204, AUS).
//  LE MÊME JUMEAU que reglerSimulation.js (qui reste intact et sert sous AUS), RÉÉCRIT pour le volume réel (48 Abläufe, 4 semaines,
//  ~3 800 étapes, ~5 000 gestes, ~3 000 propositions) : MÊMES RÉSULTATS À L'OCTET (JSON.stringify égal ; bancs
//  zwilling-steuerung-tempo-1204-gleich*), sans figer la page.
//
//  CE QUI COÛTAIT (mesuré, profil V8 sur le volume du banc du lot R) : chaque passage (2 784 en 4 semaines, toutes les 15 min)
//  relisait TOUT — ⓑ chaque dossier observable déjà atteint, avec [...steps].some et aktionen.some ; ⓒ/ⓕ le tri complet des étapes
//  ouvertes (comparateur à expression régulière) PUIS, par étape, aktionen.filter sur tous les gestes ; ⓓ Date.parse de chaque
//  proposition ; ⓖ aktionen.filter ×2 ; jederVorschlagJa aktionen.filter. Soit O(étapes × gestes) par passage, ×2 784, ×6 rejeux
//  par « Simulieren ». ICI, même ordre et mêmes décisions, par index :
//   · étapes par (Ablauf, anlass), par id (première insérée, comme find) ; gestes par étape (fermetures, rappels, tous), relais par
//     (Ablauf, anlass) ; ensembles « wartet » et « vorgeschlagen » tenus à chaque changement d'état (ordre d'insertion = ordre de
//     création = l'ordre de filter) ;
//   · ⓒ et ⓕ : listes TRIÉES tenues par insertion (borne haute : à égalité, l'ordre d'insertion — exactement le tri stable du
//     modèle) ; comparateurs sans expression régulière (textes sans uuid calculés une fois par objet) ;
//   · ⓑ : un dossier dont l'étape existe, ou dont la fenêtre est passée, ou de paie, sort de la liste (définitif dans le modèle) ;
//   · ⓒ / ⓕ : un verdict « rien à faire » est gardé tant que ses entrées n'ont pas changé (version des gestes de l'étape, jour,
//     début de l'échelle ; instant de l'observation) — seuls les verdicts qui ne dépendent QUE de ces entrées ;
//   · niveau et garde-fou mémorisés par geste (fonctions pures du réglage) ; dates lues une fois ; calendrier mémorisé.
//     M10 (04.12) lot T0 : le plafond de l'argent (clé serveur netz:geld_stufe1_1204, verlauf.geld_stufe1) vit dans stufeVon du
//     modèle — le même code ici, sans copie (hier : —).
//  L'historique, le calendrier, les sommes, les rapports viennent du modèle lui-même (`_intern`) : un seul code pour ces parties.
//
//  SANS FIGER : chaque rejeu est un générateur qui rend la main après chaque passage (« yield 1 », compté dans la progression) et
//  entre les morceaux lourds hors passage (« yield 0 » : préparation, mise en place, sortie par paquets de 1 000 gestes, rapports) ;
//  `simulierenZerlegt` les enchaîne par tranches (budget ~16 ms, setTimeout 0), rend la progression, s'arrête sur AbortSignal. Le rejeu « en vigueur » (alt) peut être
//  gardé pour un même verlauf (identité de l'objet) et un même réglage (empreinte JSON) : `altCache` (WeakMap, mémoire de la page).
//  PUR (hors `simulierenZerlegt`, qui ne fait que céder la main) : ni React, ni I/O, ni horloge. Ids, dates, nombres.
// ============================================================
import { PALIER_NAMEN, einstellungVon, stufeVon, schutzVon, allesFrei, berlinTag, berlinMitternacht, tagPlus,
  stufenWechsel, differenz, ohneKennung, schwellenVon, schwelleHaelt, kettenVon, naechsteStufe, _intern } from "./reglerSimulation.js";   // M10 (04.12) lot S-2 : + schwellenVon, schwelleHaelt (la porte du moteur, un seul code) (hier : sans)   // M10 (04.12) lot G2 : + kettenVon, naechsteStufe (hier : sans)
import { verantwortungVon, leitungZiel } from "./reglerSimulation.js";   // M10 (04.12) lot T17 : la fonction responsable par Ablauf, un seul code (hier : sans)
import { signalWegNachStart, schrittEndeVon } from "./reglerSimulation.js";   // M10 (04.12) lot G3 : la marque du verlauf, un seul code (hier : sans)

const { historie, historieSchritte, kalender, summieren, summierenSchritte, aktionAus, glockenBericht, berichtVergleich, lohnGezaehlt, echtbetriebVerweigert, annahme } = _intern;
const GLOCKE = new Set(["starten", "weitergeben", "erinnern"]);
const H = 3_600_000;
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };

// ------------------------------------------------------------ ohneUuid, sans expression régulière au tri
// Le texte sans uuid d'un champ est calculé UNE fois par objet (les champs comparés ne changent jamais après création).
const ohneCache = new WeakMap();
function ohne(o, f) {
  let c = ohneCache.get(o);
  if (!c) { c = new Map(); ohneCache.set(o, c); }
  if (c.has(f)) return c.get(f);
  const x = o[f] ?? null;
  const s = x == null ? null : ohneKennung(x);
  c.set(f, s);
  return s;
}
/** = ohneUuid(a, b, ...felder) du modèle, à l'identique (null en dernier ; les textes comparés sans uuid). */
function ohneUuidS(a, b, felder) {
  for (const f of felder) {
    let x = a[f] ?? null; let y = b[f] ?? null;
    if (typeof x === "string" || typeof y === "string") { x = ohne(a, f); y = ohne(b, f); }
    if (x === y) continue;
    if (x === null) return 1;
    if (y === null) return -1;
    return x < y ? -1 : 1;
  }
  return 0;
}
const F_STEP = ["ablauf", "nr", "anlass"];
const F_REIHE = ["ablauf", "nr", "anlass", "aktion", "palier"];
const F_VORSCHLAG = ["ablauf_id", "nr", "anlass", "quelle"];
/** = reihe(steps, a, b) du modèle (8c), à l'identique. */
function reiheS(steps, a, b) {
  const st = (x) => { const k = x.vorgangKey || (x.aktion === "weitergeben" ? x.von : null); return k ? steps.get(k) || null : null; };
  const sa = st(a); const sb = st(b);
  const fa = (sa && sa.frist) || null; const fb = (sb && sb.frist) || null;
  if (fa !== fb) return fa === null ? 1 : fb === null ? -1 : fa < fb ? -1 : 1;
  const r = ohneUuidS(a, b, F_REIHE);
  if (r) return r;
  const ia = sa ? String(sa.id) : null; const ib = sb ? String(sb.id) : null;
  if (ia === ib) return 0;
  return ia === null ? 1 : ib === null ? -1 : ia < ib ? -1 : 1;
}
/** Insertion à la borne haute : après tous les éléments ≤ — le tri STABLE du modèle sur une liste qui grandit par la fin. */
function einfuegen(liste, x, cmp) {
  let lo = 0; let hi = liste.length;
  while (lo < hi) { const m = (lo + hi) >>> 1; if (cmp(liste[m], x) > 0) hi = m; else lo = m + 1; }
  liste.splice(lo, 0, x);
}
/** Tas binaire par instant ([instant, …]). */
function tasHoch(h, x) { h.push(x); let i = h.length - 1; while (i > 0) { const q = (i - 1) >> 1; if (h[q][0] <= x[0]) break; h[i] = h[q]; i = q; } h[i] = x; }
function tasRunter(h) {
  const top = h[0]; const last = h.pop();
  if (h.length) {
    let i = 0;
    for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i; let mv = last[0];
      if (l < h.length && h[l][0] < mv) { m = l; mv = h[l][0]; }
      if (r < h.length && h[r][0] < mv) { m = r; }
      if (m === i) break; h[i] = h[m]; i = m; }
    h[i] = last;
  }
  return top;
}

// ------------------------------------------------------------ ce qui ne dépend que du verlauf (une fois par appel)
// en générateur : chaque morceau (historie ; les bornes — le premier format de Berlin — ; les tris) est une tranche à lui seul
function* vorbereitenSchritte(verlauf, stichtag) {
  const hist = historie(verlauf);
  yield 0;
  const kal0 = kalender(verlauf && verlauf.feiertage);
  const plusCache = new Map();
  const kal = { werktag: kal0.werktag, seit: kal0.seit,
    plus: (tag, n) => { const k = `${tag}|${n}`; let r = plusCache.get(k); if (r === undefined) { r = kal0.plus(tag, n); plusCache.set(k, r); } return r; } };
  const von = String((verlauf && verlauf.von) || tagPlus(stichtag, -28));
  const startMs = berlinMitternacht(von);
  const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  yield 0;
  const auf = (v) => ms(v.eroeffnet_am);
  const beobachtbar = hist.vorgaenge.filter((v) => v.herkunft === "dossier" && auf(v) !== null && auf(v) >= startMs)
    .map((v) => ({ v, t: auf(v) }))
    .sort((a, b) => a.t - b.t || String(a.v.id).localeCompare(String(b.v.id)))
    .map((x) => x.v);
  yield 0;
  const vorschlaege = hist.vorschlaege.map((p) => ({ p, t: ms(p.erstellt_am) })).filter((x) => x.t !== null && x.t >= startMs)
    .sort((a, b) => a.t - b.t || ohneUuidS(a.p, b.p, F_VORSCHLAG) || String(a.p.id).localeCompare(String(b.p.id)))
    .map((x) => x.p);
  return { hist, kal, von, startMs, endeMs, beobachtbar, vorschlaege };
}
function vorbereiten(verlauf, stichtag) { return leeren(vorbereitenSchritte(verlauf, stichtag)); }

// M10 (04.12) lot G1-bis (clé zwilling:rejeu_global_1204, rejoueZerlegt seul) : la même préparation en morceaux FINS — l'historique par
// paquets de lignes, les filtres par paquets de FEIN lignes, chaque tri à part — et `fein: true`, qui fait céder aussi la mise en place
// et la sortie de rejoueSchritte toutes les FEIN lignes. Sur un téléphone (CPU ×4), aucun morceau ne dépasse quelques ms. Mêmes valeurs
// que vorbereitenSchritte (mêmes filtres, mêmes tris stables sur la même entrée) ; hier : vorbereitenSchritte seul.
export const FEIN = 200;
function* vorbereitenFeinSchritte(verlauf, stichtag) {
  const hist = yield* historieSchritte(verlauf);
  yield 0;
  const kal0 = kalender(verlauf && verlauf.feiertage);
  const plusCache = new Map();
  const kal = { werktag: kal0.werktag, seit: kal0.seit,
    plus: (tag, n) => { const k = `${tag}|${n}`; let r = plusCache.get(k); if (r === undefined) { r = kal0.plus(tag, n); plusCache.set(k, r); } return r; } };
  const von = String((verlauf && verlauf.von) || tagPlus(stichtag, -28));
  const startMs = berlinMitternacht(von);
  const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  yield 0;
  const auf = (v) => ms(v.eroeffnet_am);
  const bx = [];
  for (let i = 0; i < hist.vorgaenge.length; i += 1) {
    const v = hist.vorgaenge[i];
    if (v.herkunft === "dossier" && auf(v) !== null && auf(v) >= startMs) bx.push({ v, t: auf(v) });
    if (i % FEIN === FEIN - 1) yield 0;
  }
  yield 0;
  bx.sort((a, b) => a.t - b.t || String(a.v.id).localeCompare(String(b.v.id)));
  yield 0;
  const beobachtbar = bx.map((x) => x.v);
  const px = [];
  for (let i = 0; i < hist.vorschlaege.length; i += 1) {
    const p = hist.vorschlaege[i];
    const x = { p, t: ms(p.erstellt_am) };
    if (x.t !== null && x.t >= startMs) px.push(x);
    if (i % FEIN === FEIN - 1) yield 0;
  }
  yield 0;
  px.sort((a, b) => a.t - b.t || ohneUuidS(a.p, b.p, F_VORSCHLAG) || String(a.p.id).localeCompare(String(b.p.id)));
  yield 0;
  const vorschlaege = px.map((x) => x.p);
  return { hist, kal, von, startMs, endeMs, beobachtbar, vorschlaege, fein: true };
}

/** Le nombre de passages d'un rejeu (pour la progression). */
export function passagen(verlauf, { stichtag, takt = 15 } = {}) {
  const von = String((verlauf && verlauf.von) || tagPlus(stichtag, -28));
  const s = Math.max(1, takt) * 60_000;
  return Math.max(0, Math.ceil((berlinMitternacht(tagPlus(stichtag, 1)) - berlinMitternacht(von)) / s));
}

/** LE REJEU, rapide — même contrat que rejoue() du modèle. Un générateur : il cède après chaque passage ; sa valeur de retour
 *  est { summe, aktionen, bericht }, identique à rejoue(verlauf, einstellungRoh, opts). */
export function* rejoueSchritte(verlauf, einstellungRoh, { stichtag, stufenSchalter = true, testmodus = "einstellung", takt = 15, vorschlaege: jaAnnahme } = {}, vorbereitet = null) {
  const ein = einstellungVon(verlauf, einstellungRoh);
  const w = ein.werte;
  const vb = vorbereitet || vorbereiten(verlauf, stichtag);
  const { hist, kal, von, startMs, endeMs, beobachtbar, vorschlaege } = vb;
  const fein = vb.fein === true;   // M10 (04.12) lot G1-bis : rejoueZerlegt — céder aussi toutes les FEIN lignes de la mise en place et de la sortie (hier : sans)
  let feinN = 0;
  const feinPause = () => fein && (feinN += 1) % FEIN === 0;
  const test = testmodus === "aus" ? false : (w.testmodus !== false || echtbetriebVerweigert(verlauf));
  const maxA = zahl(w.max_aktionen_pro_lauf) === null ? 25 : Math.max(0, Math.min(500, Math.round(w.max_aktionen_pro_lauf)));
  const maxG = zahl(w.max_glocken_pro_lauf) === null ? 10 : Math.max(0, Math.min(200, Math.round(w.max_glocken_pro_lauf)));
  const maxE = zahl(w.max_glocken_pro_empfaenger_tag) === null ? 3 : Math.max(1, Math.min(50, Math.round(w.max_glocken_pro_empfaenger_tag)));
  const proEmpfaengerTag = new Map();
  const proEmpfaengerTagSim = new Map();
  const einspruchH = zahl(w.einspruch_stunden) === null ? 24 : Math.max(1, Math.min(168, Math.round(w.einspruch_stunden)));
  const schritt = (a, n) => hist.schritte.get(`${a}#${n}`) || null;
  // mémoires par Map imbriquées (identité des valeurs, sans fabriquer de chaîne à chaque appel) : stufeVon / schutzVon sont purs
  // sur un rejeu ; une clé « différente » ne fait que recalculer.
  const stufeCache = new Map();
  const ebene = (m, k) => { let x = m.get(k); if (x === undefined) { x = new Map(); m.set(k, x); } return x; };
  const stufe = (aktion, ablauf, nr, signal) => {
    const m = ebene(ebene(ebene(stufeCache, aktion), ablauf), nr);
    let r = m.get(signal);
    if (r === undefined) { r = stufeVon(verlauf, ein, { aktion, ablauf, nr, signal }, { stufenSchalter: stufenSchalter || test }); m.set(signal, r); }
    return r;
  };
  const schw = schwellenVon(verlauf);   // M10 (04.12) lot S-2 : null sans verlauf.schwellen (clé AUS) — hier
  const ket = kettenVon(verlauf);   // M10 (04.12) lot G2 : null sans verlauf.eskalation (clé AUS) — hier
  const vt = verantwortungVon(verlauf);   // M10 (04.12) lot T17 : null sans la marque (clé AUS, ou rien de réglé) — hier
  const swg = signalWegNachStart(verlauf);   // M10 (04.12) lot G3 : false sans la marque (clé AUS) — hier
  const alles = allesFrei(verlauf);
  const paieCache = new Map();
  const istPaie = (ablauf, nr, signal) => {
    const m = ebene(ebene(paieCache, ablauf), nr);
    let r = m.get(signal);
    if (r === undefined) { r = schutzVon(verlauf, w, ablauf, nr, signal) === "paie"; m.set(signal, r); }
    return r;
  };

  // ---- l'état du rejeu (les mêmes objets que le modèle) + les index
  const steps = new Map();
  const aktionen = [];
  const proKey = new Map();
  const vorschlagZu = new Set();
  const nullStufe = new Set();
  const z = { gekappt: 0, mensch_geschlossen: 0, pro_empfaenger: 0 };
  const skey = (a, an, n) => `${a}|${an}|${n}`;
  const stepVonId = new Map();          // id → la PREMIÈRE étape insérée (comme [...steps.values()].find)
  const gruppen = new Map();            // ablauf → anlass → { steps, relais, gv } (gv : +1 à chaque étape ouverte ou fermée, relais créé ou changé)
  const schlVon = new Map();            // vorgangKey → fermetures (ordre de création)
  const erVon = new Map();              // vorgangKey → rappels (ordre de création)
  const alleVon = new Map();            // vorgangKey → tous les gestes
  const wartend = new Set();            // zustand « wartet » (ordre de création)
  const vorgeschlagen = new Set();      // zustand « vorgeschlagen » (ordre de création)
  // ⓒ / ⓕ : une étape dont le dernier verdict est « rien à faire » DORT ; elle s'éveille quand une de ses entrées change : un geste
  // de l'étape (bump), l'instant de l'observation (tas, ⓒ), le jour (ⓕ : toutes). Les éveillées passent dans l'ordre du modèle
  // (tri par le même comparateur, l'ordre d'insertion à égalité — _seq —, comme le tri stable de [...steps.values()]).
  const wachC = new Set(); const zeitC = [];
  const wachF = new Set();
  const listeArr = [];                  // ⓕ : l'arriéré (échéance avant le début), trié — toujours parcouru (le rang en dépend)
  const listeNeu = [];                  // ⓕ : les autres étapes à échéance, triées — parcourues entières au changement de jour
  let zu = 0; let zuArr = -1; let zuNeu = -1;   // fermetures comptées : les listes ne sont resserrées qu'après une fermeture
  let seq = 0; let tagF = null;
  const menschZu = [];                  // fermetures humaines hors geste à venir
  const grp = (a, b) => { let x = gruppen.get(a); if (!x) { x = new Map(); gruppen.set(a, x); } let y = x.get(b); if (!y) { y = { steps: [], relais: [], gv: 0 }; x.set(b, y); } return y; };
  const zuMachen = (st) => { zu += 1; st._g.gv += 1; };
  const anhaengen = (m, k, a) => { let l = m.get(k); if (!l) { l = []; m.set(k, l); } l.push(a); };
  // la VERSION d'une étape (_v) : +1 à chaque geste de l'étape créé ou changé — les verdicts gardés de ⓒ (_cv, _cn, _ca) et ⓕ
  // (_fv, _ft, _fa) ne valent que pour la même version (champs internes de l'objet étape : summieren ne les lit pas)
  const bump = (k) => { if (k == null) return; const s = steps.get(k); if (s) { s._v += 1; if (s._inC) wachC.add(s); if (s._inF) wachF.add(s); } };
  const setZ = (a, neu) => {
    if (a.zustand === "wartet") wartend.delete(a); else if (a.zustand === "vorgeschlagen") vorgeschlagen.delete(a);
    a.zustand = neu;
    if (neu === "wartet") wartend.add(a); else if (neu === "vorgeschlagen") vorgeschlagen.add(a);
    bump(a.vorgangKey);
    if (a.aktion === "weitergeben") grp(a.ablauf, a.anlass).gv += 1;
  };
  const cmpC = (a, b) => a.eroeffnet - b.eroeffnet || ohneUuidS(a, b, F_STEP) || a.id.localeCompare(b.id) || a._seq - b._seq;
  const cmpF = (a, b) => (a.frist < b.frist ? -1 : a.frist > b.frist ? 1 : ohneUuidS(a, b, F_STEP) || a.id.localeCompare(b.id) || a._seq - b._seq);

  const histStep = new Map();
  for (const v of hist.vorgaenge) { histStep.set(skey(v.ablauf_id, v.anlass, v.nr), v); if (feinPause()) yield 0; }
  const finRoh = (key, sig, vorschlagId) => {
    const h = histStep.get(key);
    if (h) {
      const s = hist.schliessenListe.has(h.id) ? { ...hist.schliessenListe.get(h.id)[0], weitere: hist.schliessenListe.get(h.id).slice(1) } : null;
      if (s) return { t: s.t, grund: s.grund || "erledigt", weitere: s.weitere };
      if (h.stand === "geschlossen" && ms(h.geschlossen_am) !== null) return { t: ms(h.geschlossen_am), grund: h.durch_motor ? (h.grund || "erledigt") : "mensch" };
    }
    if (sig && vorschlagId && hist.vorschlagWeg.has(vorschlagId)) return { t: hist.vorschlagWeg.get(vorschlagId).t, grund: "signal_weg" };
    const [a, an, n] = key.split("|");
    const d = hist.dossier.get(`${a}|${an}`);
    if (d && (d.abgebrochen || (Array.isArray(d.schritte) && d.schritte.some((x) => String(x.nr) === n && x.stand === "erledigt")))) return { unbekannt: true };
    return null;
  };
  const oeffnen = (o) => {
    const key = skey(o.ablauf, o.anlass, o.nr);
    if (steps.has(key)) return null;
    if (istPaie(o.ablauf, o.nr, o.signal) && !alles) return null;
    const h = histStep.get(key);
    // les champs du modèle ({ id, key, ...o, offen, geschlossenAm }, puis ende, geschlossenVon, halt), posés d'emblée dans un ordre
    // FIXE (une seule forme d'objet pour V8) ; les champs internes _… à la suite. Aucun lecteur n'énumère une étape.
    const st = { id: (h && h.id) || `rejeu:${key}`, key, ablauf: o.ablauf, anlass: o.anlass, nr: o.nr, signal: o.signal, funktion: o.funktion,
      frist: o.frist, eroeffnet: o.eroeffnet, herkunft: o.herkunft, vorschlagId: o.vorschlagId, vorStart: o.vorStart, offen: true, geschlossenAm: null,
      ende: null, geschlossenVon: undefined, halt: undefined,
      _v: 0, _cv: -1, _cn: false, _ca: 0, _fv: -1, _ft: "", _fa: "", _arr: false, _ab: "", _seq: seq++, _g: null, _inC: false, _inF: false };
    for (const k in o) if (!(k in st)) st[k] = o[k];
    st.ende = finRoh(key, o.signal, o.vorschlagId);
    if (st.frist) { st._arr = st.frist < von; st._ab = st.frist > von ? st.frist : von; }
    steps.set(key, st);
    if (!stepVonId.has(st.id)) stepVonId.set(st.id, st);
    st._g = grp(st.ablauf, st.anlass); st._g.steps.push(st); st._g.gv += 1;
    if (st.ende && !st.ende.unbekannt && st.ende.grund !== "mensch") { st._inC = true; wachC.add(st); }
    if (st.ende && st.ende.grund === "mensch") menschZu.push(st);
    if (st.frist) {
      if (st._arr) einfuegen(listeArr, st, cmpF);
      else if (!(st.ende && st.ende.unbekannt)) { st._inF = true; einfuegen(listeNeu, st, cmpF); wachF.add(st); }   // « ende_unbekannt » : jamais relancée (le modèle la saute)
    }
    return st;
  };
  for (const v of hist.vorgaenge) {
    if (feinPause()) yield 0;
    const auf = ms(v.eroeffnet_am); if (auf === null || auf >= startMs) continue;
    const zu = v.stand === "geschlossen" ? ms(v.geschlossen_am) : null;
    if (zu !== null && zu < startMs) continue;
    oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: v.signal || null, funktion: v.funktion_id || null,
      frist: v.frist || null, eroeffnet: startMs, herkunft: v.herkunft, vorschlagId: v.vorschlag_id || null, vorStart: true });
  }
  yield 0;
  const beobT = new Array(beobachtbar.length);   // = beobachtbar.map(ms(eroeffnet_am)) (M10 04.12 lot G1-bis : en boucle, pour céder ; hier : map)
  for (let i = 0; i < beobachtbar.length; i += 1) { beobT[i] = ms(beobachtbar[i].eroeffnet_am); if (feinPause()) yield 0; }
  const finB = new Map();   // fin(key, null, null) : constant au long du rejeu — on n'en garde que t
  const finBT = (key) => { if (finB.has(key)) return finB.get(key); const e = finRoh(key, null, null); const t = e && e.t != null ? e.t : null; finB.set(key, t); return t; };
  const vInfo = new Map();
  for (const p of vorschlaege) {
    const x = hist.vorschlagWeg.get(p.id);
    vInfo.set(p, { t: ms(p.erstellt_am), e: ms(p.entschieden_am), weg: x ? x.t : null });
    if (feinPause()) yield 0;
  }
  const vorschlagMitId = new Map();
  for (const p of vorschlaege) if (!vorschlagMitId.has(p.id)) vorschlagMitId.set(p.id, p);
  if (fein) yield 0;

  const empfaengerDa = (palier, funktion, tag, ablauf) => {   // M10 (04.12) lot T17 : + ablauf (hier : sans)
    const f = hist.funktionen.get(funktion);
    if (palier === 1) return !!f && !f.ohneTraeger.has(tag);
    if (palier === 2) return !!f && !f.ohneVertretung.has(tag);
    if (palier === 3 && vt) { const zl = leitungZiel(vt, ablauf, funktion); if (zl === "gf") return hist.gfAnzahl > 0; if (zl) { const l = hist.funktionen.get(zl); return !!l && !l.ohneTraeger.has(tag); } }   // M10 (04.12) lot T17 (hier : —)
    if (palier === 3) { const l = hist.funktionen.get(w.leitung_funktion); return !!l && !l.ohneTraeger.has(tag); }
    return hist.gfAnzahl > 0;
  };
  const rolleVon = (p, f, ablauf) => { const zl = p === 3 && vt ? leitungZiel(vt, ablauf, f) : null; if (zl) return zl === "gf" ? "gf" : `traeger:${zl}`;   // M10 (04.12) lot T17 (hier : —)
    return p === 4 ? "gf" : p === 3 ? `traeger:${w.leitung_funktion}` : `${p === 2 ? "vertretung" : "traeger"}:${f}`; };
  const empfaengerKey = (a) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    return rolleVon(p, f, a.ablauf);   // M10 (04.12) lot T17 : + a.ablauf
  };
  const empfaengerZahl = (a, tag) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    if (p === 4) return hist.gfAnzahl;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    if (p === 3 && vt && leitungZiel(vt, a.ablauf, f) === "gf") return hist.gfAnzahl;   // M10 (04.12) lot T17 (hier : —)
    return empfaengerDa(p, f, tag, a.ablauf) ? 1 : 0;   // M10 (04.12) lot T17 : + a.ablauf
  };
  const anlegen = (schluessel, aktion, o, T) => {
    if (proKey.has(schluessel)) return null;
    if (aktion === "weitergeben" && schrittEndeVon(verlauf) && !hist.schritte.has(`${o.ablauf}#${o.nr}`)) return null;   // M40-T1G (04.12) lot T1-greffe, décision M10 n° 2 : sous la marque schritt_ende_1204 (le serveur sous netz:schritt_ende_1204), comme netz_motor_aktion_anlegen (201990) : aucun relais vers une étape absente du modèle ; sans la marque : le relais d'hier
    const st = stufe(aktion, o.ablauf, o.nr, o.signal);
    if (st.stufe === 0) { nullStufe.add(`${aktion}:${schluessel}`); return null; }
    const a = { schluessel, aktion, ...o, stufe: st.stufe, gewollt: st.gewollt !== st.stufe ? st.gewollt : null, schutz: st.schutz,
      angelegtStufe: st.stufe, erstellt: T, erledigt: null,
      zustand: test ? "simuliert" : st.stufe === 1 ? "vorgeschlagen" : "wartet",
      faellig: test || st.stufe === 1 ? null : st.stufe === 2 ? T + einspruchH * H : T, empfaenger: false, gekappt: 0 };
    aktionen.push(a); proKey.set(schluessel, a);
    if (a.zustand === "wartet") wartend.add(a); else if (a.zustand === "vorgeschlagen") vorgeschlagen.add(a);
    if (a.vorgangKey !== undefined) {
      anhaengen(alleVon, a.vorgangKey, a);
      if (aktion === "schliessen") anhaengen(schlVon, a.vorgangKey, a);
      else if (aktion === "erinnern") anhaengen(erVon, a.vorgangKey, a);
    }
    if (aktion === "weitergeben") { const g = grp(a.ablauf, a.anlass); g.relais.push(a); g.gv += 1; }
    if (test) aBlanc(a, T);
    bump(a.vorgangKey);
    return a;
  };
  const aBlanc = (a, T) => {
    const tag = berlinTag(T);
    a.erledigt = T;
    if (a.aktion === "schliessen" && a.vorgangKey) {
      const st = steps.get(a.vorgangKey);
      if (!st || !st.offen) return;
      st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor"; zuMachen(st);
      const folge = schritt(st.ablauf, st.nr + 1);
      if (["erledigt", "fakt_da"].includes(a.grund) && ((!st.vorStart && st.eroeffnet >= startMs) || st.herkunft === "motor") && st.nr < 8 && folge) {
        const r = anlegen(`weitergeben:${st.id}`, "weitergeben", { ablauf: st.ablauf, nr: st.nr + 1, anlass: st.anlass, signal: st.signal,
          vorgangKey: null, vorschlagId: st.vorschlagId, von: st.key }, T);
        if (r) a.relais = true;
      }
    } else if (a.aktion === "weitergeben" || a.aktion === "erinnern") {
      const n = empfaengerZahl(a, tag);
      if (n > 0) { a.empfaenger = true; a.empfaengerZahl = n; const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
        a.glockeFunktion = (st && st.funktion) || (schritt(a.ablauf, a.nr ?? 1) || {}).funktion || "?"; a.rolle = empfaengerKey(a); }
      if (a.stufe >= 2) {
        a.wuerde = n;
        if (n > 0) { const k = `${tag}|${empfaengerKey(a)}`; proEmpfaengerTagSim.set(k, (proEmpfaengerTagSim.get(k) || 0) + 1); }
      }
    }
  };
  const vorschlagOffen = (p, T) => {
    if (vorschlagZu.has(p.id)) return false;
    const e = vInfo.has(p) ? vInfo.get(p).e : ms(p.entschieden_am);
    return !(p.stand !== "offen" && e !== null && e <= T);
  };
  const faktWeg = (p, T) => { const x = vInfo.has(p) ? vInfo.get(p).weg : null; return x !== null && x <= T; };

  const ausfuehren = (a, T, wer) => {
    const tag = berlinTag(T);
    let erg = "ausgefuehrt"; let funktion = null; let palier = 1;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    if (a.aktion === "schliessen" && a.vorgangKey) {
      if (!st || !st.offen) erg = "hinfaellig";
      else {
        st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor"; zuMachen(st);
        if (["erledigt", "fakt_da"].includes(a.grund) && ((!st.vorStart && st.eroeffnet >= startMs) || st.herkunft === "motor") && st.nr < 8) {
          const r = anlegen(`weitergeben:${st.id}`, "weitergeben", { ablauf: st.ablauf, nr: st.nr + 1, anlass: st.anlass, signal: st.signal,
            vorgangKey: null, vorschlagId: st.vorschlagId, von: st.key }, T);
          if (r && wer !== "motor") r.vonMensch = true;
        }
      }
    } else if (a.aktion === "schliessen") {
      const p = vorschlagMitId.get(a.vorschlagId);
      if (!p || !vorschlagOffen(p, T)) erg = "hinfaellig"; else vorschlagZu.add(p.id);
    } else if (a.aktion === "starten") {
      const p = vorschlagMitId.get(a.vorschlagId);
      const s1 = schritt(a.ablauf, 1);
      if (!p || !vorschlagOffen(p, T) || faktWeg(p, T) || !s1 || steps.has(skey(a.ablauf, a.anlass, 1))) erg = "hinfaellig";
      else {
        const neu = oeffnen({ ablauf: a.ablauf, anlass: a.anlass, nr: 1, signal: a.signal, funktion: s1.funktion,
          frist: kal.plus(tag, s1.frist), eroeffnet: T, herkunft: "motor", vorschlagId: p.id, vorStart: false });
        if (!neu) erg = "hinfaellig"; else { if (!swg) vorschlagZu.add(p.id); funktion = neu.funktion; }   // M10 (04.12) lot G3 : comme le modèle — sous la marque, la proposition démarrée reste ouverte ; en ⓓ elle dort jusqu'au départ de son signal (vInfo.weg), puis est fermée (hier : vorschlagZu.add toujours)
      }
    } else if (a.aktion === "weitergeben") {
      const s = schritt(a.ablauf, a.nr);
      const vorher = a.von ? steps.get(a.von) : null;
      if (!s || steps.has(skey(a.ablauf, a.anlass, a.nr))) erg = "hinfaellig";
      else {
        const neu = oeffnen({ ablauf: a.ablauf, anlass: a.anlass, nr: a.nr, signal: a.signal, funktion: s.funktion,
          frist: kal.plus(tag, s.frist), eroeffnet: T, herkunft: (vorher && vorher.herkunft) || "motor", vorschlagId: a.vorschlagId, vorStart: false });
        if (!neu) erg = "hinfaellig"; else funktion = neu.funktion;
      }
    } else if (a.aktion === "erinnern") {
      if (!st || !st.offen) erg = "hinfaellig"; else { funktion = st.funktion; palier = a.palier; }
    }
    if (erg === "ausgefuehrt" && GLOCKE.has(a.aktion)) {
      const n = palier === 4 || (palier === 3 && vt && leitungZiel(vt, a.ablauf, funktion) === "gf") ? hist.gfAnzahl : empfaengerDa(palier, funktion, tag, a.ablauf) ? 1 : 0;   // M10 (04.12) lot T17 (hier : palier === 4 seul, sans a.ablauf)
      if (n === 0) erg = "kein_empfaenger";
      else {
        a.empfaenger = true; a.empfaengerZahl = n; a.glockeFunktion = (st && st.funktion) || funktion || "?"; a.rolle = empfaengerKey(a);
        const k = `${tag}|${a.rolle}`; proEmpfaengerTag.set(k, (proEmpfaengerTag.get(k) || 0) + 1);
      }
    }
    a.erledigt = T; a.durch = wer; setZ(a, erg);
    return erg;
  };

  const entscheidungen = [...hist.halts.map((h) => ({ halt: h.vorgang, t: h.t, vor: 0 })), ...hist.erledigte.map((h) => ({ erledigt: h.vorgang, schluessel: h.schluessel, t: h.t, vor: 0 })),   // M10 (04.12) lot T1 : + le geste « Erledigt » (vide sans la clé) (hier : —)
    ...[...hist.entscheid.entries()].map(([k, e]) => ({ k, ...e, vor: 1 }))]
    .sort((a, b) => a.t - b.t || a.vor - b.vor);
  const ja = annahme(jaAnnahme);
  const plusVon = new Map();
  const vonPlus = (n) => { let r = plusVon.get(n); if (r === undefined) { r = kal.plus(von, n); plusVon.set(n, r); } return r; };
  const schwellen = [1, 2, 3, 4].map((p) => zahl(w.paliers && w.paliers[PALIER_NAMEN[p - 1]]));
  let ei = 0; let bi = 0;
  let wartendB = [];          // ⓑ : indices encore à regarder (ordre croissant)
  const bKey = new Array(beobachtbar.length); const bEt = new Array(beobachtbar.length); const bG = new Array(beobachtbar.length); const bGv = new Array(beobachtbar.length).fill(-1);
  // ⓓ/ⓔ : les propositions atteintes et vivantes (indices, ordre de tri) ; celles qui n'ont RIEN à faire avant la disparition de
  // leur fait (ni fermeture — fait encore là —, ni départ possible — pas « starten », niveau < 2, étape 1 déjà là ou départ déjà
  // créé : tout cela ne change plus) DORMENT jusqu'à cet instant (tas par instant) : le modèle les parcourt sans aucun effet.
  let vAktiv = []; let vi = 0;
  const schlaf = [];   // tas binaire [instant, indice]
  const vT = vorschlaege.map((p) => vInfo.get(p).t);
  const schrittMs = Math.max(1, takt) * 60_000;
  yield 0;   // sous-étape (ne compte pas dans la progression) : la mise en place est une tranche à elle seule
  for (let T = startMs; T < endeMs; T += schrittMs) {
    const heute = berlinTag(T);
    let nNeu = 0; let nExec = 0; let nGl = 0;
    while (ei < entscheidungen.length && entscheidungen[ei].t <= T) {
      const e = entscheidungen[ei]; ei += 1;
      if (e.halt) {
        const st = stepVonId.get(e.halt);
        if (st && st.offen) {
          st.offen = false; st.geschlossenAm = e.t; st.geschlossenVon = "mensch"; st.halt = true; z.mensch_geschlossen += 1; zuMachen(st);
          if (!test) for (const a of alleVon.get(st.key) || []) if (a.zustand === "vorgeschlagen" || a.zustand === "wartet") { a.erledigt = e.t; a.durch = "mensch"; setZ(a, "hinfaellig"); }
        }
        continue;
      }
      if (e.erledigt) {   // M10 (04.12) lot T1 : netz_schritt_erledigt, comme le modèle (hier : —)
        const st = test ? null : stepVonId.get(e.erledigt);
        if (st && st.offen) {
          const a = { schluessel: e.schluessel, aktion: "schliessen", ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, vorgangKey: st.key, vorschlagId: null,
            grund: "erledigt", stufe: 1, gewollt: null, schutz: null, angelegtStufe: 1, erstellt: e.t, erledigt: null, zustand: "vorgeschlagen", faellig: null, empfaenger: false, gekappt: 0, vonMensch: true };
          aktionen.push(a); proKey.set(a.schluessel, a); vorgeschlagen.add(a);
          anhaengen(alleVon, a.vorgangKey, a); anhaengen(schlVon, a.vorgangKey, a); bump(a.vorgangKey);
          ausfuehren(a, e.t, "mensch");
          st.geschlossenVon = "mensch"; z.mensch_geschlossen += 1;
        }
        continue;
      }
      if (test) continue;
      if (e.ja && ja) continue;
      const a = proKey.get(e.k);
      if (!a || (a.zustand !== "vorgeschlagen" && a.zustand !== "wartet")) continue;
      if (e.ja) ausfuehren(a, e.t, "mensch");
      else { a.erledigt = e.t; a.durch = "mensch"; setZ(a, a.zustand === "wartet" ? "eingespruch" : "abgelehnt"); }
    }
    // les fermetures humaines hors geste (indépendantes l'une de l'autre : l'ordre ne change rien)
    if (menschZu.length) {
      let j = 0;
      for (const st of menschZu) {
        if (!st.offen) continue;
        if (st.ende.t <= T) { st.offen = false; st.geschlossenAm = st.ende.t; st.geschlossenVon = "mensch"; z.mensch_geschlossen += 1; zuMachen(st); continue; }
        menschZu[j++] = st;
      }
      menschZu.length = j;
    }
    // ⓑ observer les dossiers (un dossier retenu par une étape antérieure ouverte ou un relais en attente le reste tant que son
    //   groupe — Ablauf × anlass — n'a pas bougé : gv)
    for (; bi < beobachtbar.length && beobT[bi] <= T; bi += 1) {
      const v = beobachtbar[bi];
      wartendB.push(bi); bKey[bi] = skey(v.ablauf_id, v.anlass, v.nr); bEt[bi] = finBT(bKey[bi]); bG[bi] = grp(v.ablauf_id, v.anlass);
    }
    if (wartendB.length) {
      const bleibt = [];
      for (const i of wartendB) {
        const key = bKey[i];
        if (steps.has(key)) continue;                         // définitif : une étape ne quitte jamais steps
        const et = bEt[i];
        if (et !== null && et <= T) continue;                 // définitif : T ne fait que croître
        const g = bG[i];
        if (bGv[i] === g.gv) { bleibt.push(i); continue; }    // toujours retenu : rien n'a bougé dans le groupe
        const v = beobachtbar[i];
        let vorher = false;
        for (const s of g.steps) if (s.offen && s.nr < v.nr) { vorher = true; break; }
        let relais = false;
        if (!vorher) for (const a of g.relais) if (a.nr === v.nr && (a.zustand === "wartet" || a.zustand === "vorgeschlagen")) { relais = true; break; }
        if (vorher || relais) { bGv[i] = g.gv; bleibt.push(i); continue; }
        const s = schritt(v.ablauf_id, v.nr);
        oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: null, funktion: (s && s.funktion) || v.funktion_id || null,
          frist: kal.plus(heute, s ? s.frist : 0), eroeffnet: T, herkunft: "dossier", vorschlagId: null, vorStart: false });
        // ouverte : sortie ; de paie (oeffnen rend null, constant) : sortie aussi — le modèle la retente sans effet
      }
      wartendB = bleibt;
    }
    // ⓒ fermeture observée — les étapes éveillées, dans l'ordre du modèle
    while (zeitC.length && zeitC[0][0] <= T) wachC.add(tasRunter(zeitC)[1]);
    if (wachC.size) {
      const kand = [];
      for (const st of wachC) if (st.offen) kand.push(st);
      wachC.clear();
      if (kand.length > 1) kand.sort(cmpC);
      for (const st of kand) {
        const ver = st._v;
        const schl = schlVon.get(st.key) || [];
        if (schl.some((a) => a.zustand !== "eingespruch" && a.zustand !== "abgelehnt")) continue;           // dort (geste en cours) jusqu'au prochain geste
        const seit = schl.reduce((mx, a) => Math.max(mx, a.erledigt ?? a.erstellt), -Infinity);
        const obs = schl.length ? [st.ende, ...(st.ende.weitere || [])].find((x) => x.t > seit) : st.ende;
        if (!obs) continue;                                                                                 // dort jusqu'au prochain geste
        if (obs.t > T) { tasHoch(zeitC, [obs.t, st, ver]); continue; }                                     // dort jusqu'à l'observation
        wachC.add(st);   // éveillée : le modèle la revoit au prochain passage
        const k = `schliessen:vorgang:${st.id}${schl.length ? `:${schl.length}` : ""}`;
        if (proKey.has(k)) continue;
        if (nNeu >= maxA) { z.gekappt += 1; continue; }
        const a = anlegen(k, "schliessen", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, grund: obs.grund, vorgangKey: st.key }, T);
        if (a) nNeu += 1;
      }
    }
    // ⓓ / ⓔ propositions (nées après le départ ; dans l'ordre du tri)
    if (schlaf.length && schlaf[0][0] <= T) {
      while (schlaf.length && schlaf[0][0] <= T) { const [, i] = tasRunter(schlaf); einfuegen(vAktiv, i, (x, y) => x - y); }
    }
    for (; vi < vorschlaege.length && vT[vi] <= T; vi += 1) vAktiv.push(vi);
    if (vAktiv.length) {
      const bleibt = [];
      for (const i of vAktiv) {
        const p = vorschlaege[i];
        if (!vorschlagOffen(p, T)) continue;                  // définitif
        if (faktWeg(p, T)) {
          const k = `schliessen:vorschlag:${p.id}`;
          if (proKey.has(k)) continue;                        // définitif
          bleibt.push(i);
          if (nNeu >= maxA) { z.gekappt += 1; continue; }
          if (anlegen(k, "schliessen", { ablauf: p.ablauf_id, nr: p.nr ?? null, anlass: p.anlass, signal: p.quelle, grund: "signal_weg", vorschlagId: p.id }, T)) nNeu += 1;
        } else if (p.tun === "starten" && stufe("starten", p.ablauf_id, 1, p.quelle).stufe >= 2
          && !steps.has(skey(p.ablauf_id, p.anlass, 1)) && !proKey.has(`starten:vorschlag:${p.id}`)) {
          bleibt.push(i);
          if (nNeu >= maxA) { z.gekappt += 1; continue; }
          if (schwelleHaelt(schw, p, T)) continue;   // M10 (04.12) lot S-2 : comme le modèle — retenue, elle reste éveillée (bleibt) et revient au passage suivant (hier : —)
          if (anlegen(`starten:vorschlag:${p.id}`, "starten", { ablauf: p.ablauf_id, nr: 1, anlass: p.anlass, signal: p.quelle, vorschlagId: p.id }, T)) nNeu += 1;
        } else {
          const weg = vInfo.get(p).weg;
          if (weg !== null) tasHoch(schlaf, [weg, i]);                   // dort jusqu'à la disparition du fait (sinon : plus jamais rien)
        }
      }
      vAktiv = bleibt;
    }
    // ⓕ escalade — l'arriéré entier (le rang), puis les étapes éveillées (toutes au changement de jour), dans l'ordre du modèle
    if (listeArr.length || listeNeu.length) {
      if (zuArr !== zu) { let j = 0; for (const st of listeArr) if (st.offen) listeArr[j++] = st; listeArr.length = j; zuArr = zu; }
      let neu;
      if (heute !== tagF) {
        tagF = heute;
        if (zuNeu !== zu) { let j = 0; for (const st of listeNeu) if (st.offen) listeNeu[j++] = st; listeNeu.length = j; zuNeu = zu; }
        neu = listeNeu.slice();
      } else {
        neu = [];
        for (const st of wachF) if (st.offen) neu.push(st);
        if (neu.length > 1) neu.sort(cmpF);
      }
      wachF.clear();
      let rang = 0;
      const eskalieren = (st, ab) => {   // → true : « rien à faire » tant que (gestes, jour, début) ne changent pas
        const schl = schlVon.get(st.key);
        if (schl && schl.some((a) => a.zustand === "vorgeschlagen" || a.zustand === "wartet")) return true;
        const er = erVon.get(st.key) || [];
        if (er.some((a) => ["vorgeschlagen", "wartet", "eingespruch", "abgelehnt"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe < 2))) return true;
        const fait = er.filter((a) => ["ausgefuehrt", "kein_empfaenger"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe >= 2));
        let palier = fait.reduce((mx, a) => Math.max(mx, a.palier), 0) + 1;   // M10 (04.12) lot G2 : let (hier : const)
        const kette = ket ? ket.get(`${st.ablauf}#${st.nr}`) : undefined;   // M10 (04.12) lot G2 : la chaîne de l'étape (hier : —)
        const naechste = kette ? naechsteStufe(kette, palier) : null;   // M10 (04.12) lot G2
        if (kette && !naechste) return true;   // M10 (04.12) lot G2 : chaîne épuisée (rien à faire tant que les gestes ne changent pas)
        if (naechste) palier = naechste.p;   // M10 (04.12) lot G2 : un palier absent de la chaîne est sauté
        if (palier > 4) return true;
        const letzt = fait.reduce((mx, a) => Math.max(mx, a.erledigt ?? a.erstellt), -Infinity);
        if (letzt > -Infinity && berlinTag(letzt) >= heute) return true;
        const schwelle = naechste ? naechste.wt : schwellen[palier - 1];   // M10 (04.12) lot G2 : les jours de la chaîne (hier : w.paliers seul)
        if (schwelle === null || schwelle < 1) return true;
        if (kal.seit(ab, heute) < schwelle) return true;
        if (test && stufe("erinnern", st.ablauf, st.nr, st.signal).stufe >= 2 && empfaengerDa(palier, st.funktion, heute, st.ablauf)   // M10 (04.12) lot T17 : + st.ablauf (ici et à la ligne suivante)
          && (proEmpfaengerTagSim.get(`${heute}|${rolleVon(palier, st.funktion, st.ablauf)}`) || 0) >= maxE) { z.gekappt += 1; z.pro_empfaenger += 1; return false; }
        const k = `erinnern:${st.id}:${palier}`;
        if (proKey.has(k)) return false;
        if (nNeu >= maxA) { z.gekappt += 1; return false; }
        if (anlegen(k, "erinnern", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, palier, vorgangKey: st.key }, T)) nNeu += 1;
        return false;
      };
      for (const st of listeArr) {
        let ab = st._ab;
        const n = Math.floor(rang / maxE); if (n > 0) ab = vonPlus(n); rang += 1;
        if (st.ende && st.ende.unbekannt) continue;
        if (st._fv === st._v && st._ft === heute && st._fa === ab) continue;   // « rien à faire », mêmes entrées
        const ver = st._v;
        if (eskalieren(st, ab)) { st._fv = ver; st._ft = heute; st._fa = ab; }
      }
      for (const st of neu) {
        if (eskalieren(st, st._ab)) wachF.delete(st);   // dort : jusqu'à un geste de l'étape (bump) ou au jour suivant
        else wachF.add(st);
      }
    }
    // ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours
    if (!test && wartend.size) {
      const gekapptHier = new Set();
      const kappen = (a, proEmpf) => { if (gekapptHier.has(a)) return; gekapptHier.add(a); z.gekappt += 1; if (proEmpf) z.pro_empfaenger += 1; a.gekappt += 1; };
      for (let tour = 0; tour < 2; tour += 1) {
        const faellig = [];
        for (const a of wartend) if (a.faellig <= T) faellig.push(a);
        if (!faellig.length) break;   // le second tour n'a rien de plus à voir si le premier n'avait rien
        faellig.sort((a, b) => a.faellig - b.faellig || a.erstellt - b.erstellt || reiheS(steps, a, b));
        for (const a of faellig) {
          if (nExec >= maxA) { kappen(a, false); break; }
          let einheit = 0;
          if (GLOCKE.has(a.aktion)) {
            const n = empfaengerZahl(a, heute);
            einheit = a.aktion === "erinnern" && a.palier === 4 ? Math.min(1, n) : n;
            if (nGl + einheit > maxG) { kappen(a, false); continue; }
            const wer = empfaengerKey(a);
            if (n > 0 && (proEmpfaengerTag.get(`${heute}|${wer}`) || 0) >= maxE) { kappen(a, true); continue; }
          }
          const r = ausfuehren(a, T, "motor");
          nExec += 1;
          if (r === "ausgefuehrt" && GLOCKE.has(a.aktion)) nGl += einheit;
        }
      }
    }
    if (!test && ja === "alle") {
      for (let runde = 0; runde < 20; runde += 1) {
        if (!vorgeschlagen.size) break;
        const offen = [...vorgeschlagen];
        for (const a of offen) if (a.zustand === "vorgeschlagen") ausfuehren(a, T + 60_000, "mensch");
      }
    }
    yield 1;
  }
  // la sortie, en sous-étapes (même ordre de calcul que le modèle : summe, aktionen, bericht)
  const sArg = { aktionen, steps, nullStufe, z, kal, stichtag, endeMs, startMs, maxE, lohn: lohnGezaehlt(verlauf) };
  const summe = fein ? yield* summierenSchritte(sArg) : summieren(sArg);   // M10 (04.12) lot G1-bis : en morceaux sous rejoueZerlegt (hier : summieren)
  yield 0;
  const aus = new Array(aktionen.length);
  const paket = fein ? FEIN : 1000;   // M10 (04.12) lot G1-bis (hier : 1000)
  for (let i = 0; i < aktionen.length; i += 1) { aus[i] = aktionAus(aktionen[i]); if (i % paket === paket - 1) yield 0; }
  yield 0;
  const bericht = glockenBericht(test ? proEmpfaengerTagSim : proEmpfaengerTag, { test, von, stichtag, kal, maxE, leitung: w.leitung_funktion });
  return { summe, aktionen: aus, bericht };
}

const leeren = (gen) => { for (;;) { const r = gen.next(); if (r.done) return r.value; } };

/** = rejoue() du modèle, à l'octet. */
export function rejoueSchnell(verlauf, einstellungRoh, opts = {}) { return leeren(rejoueSchritte(verlauf, einstellungRoh, opts)); }

// ------------------------------------------------------------ les deux simulations, en générateurs (mêmes sorties que le modèle)
function basisVon(v, aktuelleEinstellung) { return aktuelleEinstellung || { werte: v.einstellungen && v.einstellungen.werte, stufen: v.stufen }; }

/** = simuliereEinstellung() du modèle ; générateur (cède à chaque passage). `rejeu(v, roh, opts)` : le rejeu à employer. */
export function* simuliereEinstellungSchritte(verlauf, aktuelleEinstellung, neueEinstellung, { stichtag, stufenSchalter = true, testmodus = "einstellung", takt = 15 } = {}, rejeu = null) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(stichtag || ""))) throw new TypeError("simuliereEinstellung: stichtag (JJJJ-MM-TT) fehlt");
  const v = istObj(verlauf) ? verlauf : {};
  const basis = basisVon(v, aktuelleEinstellung);
  const opts = { stichtag, stufenSchalter, testmodus, takt };
  let vb = null;
  const lauf = rejeu || ((x, roh, o) => rejoueSchritte(x, roh, o, vb || (vb = vorbereiten(v, stichtag))));
  const a = yield* lauf(v, basis, opts, true); const n = yield* lauf(v, neueEinstellung || basis, opts, false);
  yield 0;
  const geaendert = [];
  const alt = new Map(a.aktionen.map((x) => [x.schluessel, x]));
  for (const x of n.aktionen) {
    const y = alt.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) geaendert.push({ schluessel: x.schluessel, aktion: x.aktion, ablauf_id: x.ablauf_id, nr: x.nr, alt: y ? y.zustand : null, neu: x.zustand, stufe_alt: y ? y.stufe : null, stufe_neu: x.stufe });
    alt.delete(x.schluessel);
  }
  for (const y of alt.values()) geaendert.push({ schluessel: y.schluessel, aktion: y.aktion, ablauf_id: y.ablauf_id, nr: y.nr, alt: y.zustand, neu: null, stufe_alt: y.stufe, stufe_neu: null });
  yield 0;
  // même ordre d'évaluation que le littéral du modèle (differenz, stufen, tri, bericht), en sous-étapes
  const diff = differenz(a.summe, n.summe);
  const stufen = stufenWechsel(v, basis, neueEinstellung || basis, { stufenSchalter, gesten: [...a.aktionen, ...n.aktionen] });
  yield 0;
  geaendert.sort((x, y) => x.schluessel.localeCompare(y.schluessel));
  yield 0;
  const bericht = berichtVergleich(a.bericht, n.bericht);
  return {
    stichtag, von: String(v.von || tagPlus(stichtag, -28)), annahmen: { stufenSchalter, testmodus, takt },
    alt: a.summe, neu: n.summe, differenz: diff, stufen, geaendert, aktionen: { alt: a.aktionen, neu: n.aktionen }, bericht,
  };
}

/** = simuliereEchtbetrieb() du modèle ; générateur. */
export function* simuliereEchtbetriebSchritte(verlauf, aktuelleEinstellung, neueEinstellung, { stichtag, stufenSchalter = true, takt = 15 } = {}, rejeu = null) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(stichtag || ""))) throw new TypeError("simuliereEchtbetrieb: stichtag (JJJJ-MM-TT) fehlt");
  const v = istObj(verlauf) ? verlauf : {};
  const basis = basisVon(v, aktuelleEinstellung);
  let vb = null;
  const lauf = rejeu || ((x, roh, o) => rejoueSchritte(x, roh, o, vb || (vb = vorbereiten(v, stichtag))));
  function* szenario(vorschlaege) {
    const o = { stichtag, stufenSchalter, testmodus: "aus", takt, vorschlaege };
    const a = yield* lauf(v, basis, o, true); const n = yield* lauf(v, neueEinstellung || basis, o, false);
    const offen = (r) => r.aktionen.filter((x) => x.zustand === "vorgeschlagen").length;
    yield 0;
    return { ...berichtVergleich(a.bericht, n.bericht), vorschlaege, offen_vorschlaege: { alt: offen(a), neu: offen(n) } };
  }
  const keine = yield* szenario("keine");
  const alle = yield* szenario("alle");
  return { stichtag, von: String(v.von || tagPlus(stichtag, -28)), annahmen: { testmodus: "aus", stufenSchalter, takt }, keine, alle };
}

/** = simuliereEinstellung() du modèle, à l'octet (synchrone). */
export function simuliereEinstellungSchnell(verlauf, aktuelleEinstellung, neueEinstellung, opts = {}) {
  return leeren(simuliereEinstellungSchritte(verlauf, aktuelleEinstellung, neueEinstellung, opts));
}
/** = simuliereEchtbetrieb() du modèle, à l'octet (synchrone). */
export function simuliereEchtbetriebSchnell(verlauf, aktuelleEinstellung, neueEinstellung, opts = {}) {
  return leeren(simuliereEchtbetriebSchritte(verlauf, aktuelleEinstellung, neueEinstellung, opts));
}

// ------------------------------------------------------------ le rejeu « en vigueur » gardé (même verlauf, même réglage)
/** Une mémoire des rejeux « alt » : verlauf (identité de l'objet, jamais modifié en place par l'écran) → empreinte (réglage + options)
 *  → résultat. Le résultat est partagé en LECTURE (aucun appelant ne le modifie). */
export function altCacheNeu() {
  const m = new WeakMap();
  return {
    holen(verlauf, roh, opts) { const x = istObj(verlauf) ? m.get(verlauf) : null; return x ? x.get(JSON.stringify([roh ?? null, opts])) : undefined; },
    setzen(verlauf, roh, opts, wert) { if (!istObj(verlauf)) return; let x = m.get(verlauf); if (!x) { x = new Map(); m.set(verlauf, x); } x.set(JSON.stringify([roh ?? null, opts]), wert); },
  };
}

/** Le nombre total de passages de « Simulieren » (test : alt + neu ; Echtbetrieb : 2 hypothèses × alt + neu). */
export const simulierenPassagen = (verlauf, stichtag, takt = 15) => 6 * passagen(verlauf, { stichtag, takt });

const naechsteRunde = () => new Promise((r) => { setTimeout(r, 0); });
const jetzt = () => (typeof performance !== "undefined" && performance && typeof performance.now === "function" ? performance.now() : Date.now());

/** « Simulieren » SANS FIGER : simuliereEinstellung puis simuliereEchtbetrieb (comme l'écran d'hier), par tranches de `budgetMs`.
 *  → Promise<{ ergebnis, echt, abgebrochen: false } | { abgebrochen: true }>. `echt` = { fehler: true } si l'Echtbetrieb échoue
 *  (comme l'écran d'hier) ; une erreur de simuliereEinstellung est rejetée (comme hier). `fortschritt(fertig, gesamt)` après chaque
 *  tranche ; `signal` (AbortSignal) arrête entre deux passages ; `cache` (altCacheNeu()) garde le rejeu « en vigueur ». */
export async function simulierenZerlegt({ verlauf, alt, neu, stichtag, budgetMs = 16, signal = null, fortschritt = null, cache = null, ruhe = naechsteRunde } = {}) {
  const gesamt = simulierenPassagen(verlauf, stichtag);
  let fertig = 0;
  const vbCache = new Map();
  const n0 = passagen(verlauf, { stichtag });
  function* rejeu(v, roh, o, istAlt) {
    if (istAlt && cache) {
      const g = cache.holen(verlauf, roh, o);
      if (g !== undefined) { fertig += n0; return g; }
    }
    if (!vbCache.has(v)) vbCache.set(v, yield* vorbereitenSchritte(v, stichtag));   // la préparation, en tranches
    const vb = vbCache.get(v);
    yield 0;
    const r = yield* rejoueSchritte(v, roh, o, vb);
    if (istAlt && cache) cache.setzen(verlauf, roh, o, r);
    return r;
  }
  const treiben = async (gen) => {
    let start = jetzt();
    for (;;) {
      if (signal && signal.aborted) return { abgebrochen: true };
      const r = gen.next();
      if (r.done) return { wert: r.value };
      if (r.value === 1) fertig += 1;   // « yield 0 » : sous-étape d'un passage, ne compte pas
      if (jetzt() - start >= budgetMs) {
        if (typeof fortschritt === "function") fortschritt(Math.min(fertig, gesamt), gesamt);
        await ruhe();
        start = jetzt();
      }
    }
  };
  if (typeof fortschritt === "function") fortschritt(0, gesamt);
  await ruhe();   // le geste (clic) se termine et la progression s'affiche avant la première tranche
  const e = await treiben(simuliereEinstellungSchritte(verlauf, alt, neu, { stichtag }, rejeu));
  if (e.abgebrochen) return { abgebrochen: true };
  let echt;
  try {
    const x = await treiben(simuliereEchtbetriebSchritte(verlauf, alt, neu, { stichtag }, rejeu));
    if (x.abgebrochen) return { abgebrochen: true };
    echt = x.wert;
  } catch { echt = { fehler: true }; }
  if (typeof fortschritt === "function") fortschritt(gesamt, gesamt);
  return { ergebnis: e.wert, echt, abgebrochen: false };
}

// ------------------------------------------------------------ M10 (04.12) lot G1 « rejeu global » (clé zwilling:rejeu_global_1204)
/** UN rejeu rapide, préparation comprise, en générateur (hier : la préparation d'un rejeu seul — vorbereiten — tenait en un bloc,
 *  seul simulierenZerlegt la découpait) : « yield 0 » entre les morceaux de la préparation, « yield 1 » après chaque passage ; la
 *  valeur de retour = rejoue(verlauf, einstellungRoh, opts) du modèle, à l'octet. M10 (04.12) lot G1-bis : la préparation FINE
 *  (vorbereitenFeinSchritte) ; sa marque `fein` fait céder aussi la mise en place et la sortie de rejoueSchritte (sans la marque : hier). */
export function* rejoueZerlegt(verlauf, einstellungRoh, opts = {}) {
  const vb = yield* vorbereitenFeinSchritte(verlauf, opts.stichtag);   // M10 (04.12) lot G1-bis : morceaux fins (hier : vorbereitenSchritte)
  yield 0;
  return yield* rejoueSchritte(verlauf, einstellungRoh, opts, vb);
}
