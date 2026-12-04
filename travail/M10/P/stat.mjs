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
//  L'historique, le calendrier, les sommes, les rapports viennent du modèle lui-même (`_intern`) : un seul code pour ces parties.
//
//  SANS FIGER : chaque rejeu est un générateur qui rend la main après chaque passage ; `simulierenZerlegt` les enchaîne par
//  tranches (budget ~25 ms, setTimeout 0), rend la progression, s'arrête sur AbortSignal. Le rejeu « en vigueur » (alt) peut être
//  gardé pour un même verlauf (identité de l'objet) et un même réglage (empreinte JSON) : `altCache` (WeakMap, mémoire de la page).
//  PUR (hors `simulierenZerlegt`, qui ne fait que céder la main) : ni React, ni I/O, ni horloge. Ids, dates, nombres.
// ============================================================
import { PALIER_NAMEN, einstellungVon, stufeVon, schutzVon, allesFrei, berlinTag, berlinMitternacht, tagPlus,
  stufenWechsel, differenz, ohneKennung, _intern } from "/home/user/wt-tempo/src/lib/zwilling/reglerSimulation.js";

const { historie, kalender, summieren, aktionAus, glockenBericht, berichtVergleich, lohnGezaehlt, echtbetriebVerweigert, annahme } = _intern;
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
const schluesselTeil = (v) => (v === undefined ? "u" : JSON.stringify(v));

// ------------------------------------------------------------ ce qui ne dépend que du verlauf (une fois par appel)
function vorbereiten(verlauf, stichtag) {
  const hist = historie(verlauf);
  const kal0 = kalender(verlauf && verlauf.feiertage);
  const plusCache = new Map();
  const kal = { werktag: kal0.werktag, seit: kal0.seit,
    plus: (tag, n) => { const k = `${tag}|${n}`; let r = plusCache.get(k); if (r === undefined) { r = kal0.plus(tag, n); plusCache.set(k, r); } return r; } };
  const von = String((verlauf && verlauf.von) || tagPlus(stichtag, -28));
  const startMs = berlinMitternacht(von);
  const endeMs = berlinMitternacht(tagPlus(stichtag, 1));
  const auf = (v) => ms(v.eroeffnet_am);
  const beobachtbar = hist.vorgaenge.filter((v) => v.herkunft === "dossier" && auf(v) !== null && auf(v) >= startMs)
    .map((v) => ({ v, t: auf(v) }))
    .sort((a, b) => a.t - b.t || String(a.v.id).localeCompare(String(b.v.id)))
    .map((x) => x.v);
  const vorschlaege = hist.vorschlaege.map((p) => ({ p, t: ms(p.erstellt_am) })).filter((x) => x.t !== null && x.t >= startMs)
    .sort((a, b) => a.t - b.t || ohneUuidS(a.p, b.p, F_VORSCHLAG) || String(a.p.id).localeCompare(String(b.p.id)))
    .map((x) => x.p);
  return { hist, kal, von, startMs, endeMs, beobachtbar, vorschlaege };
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
  const test = testmodus === "aus" ? false : (w.testmodus !== false || echtbetriebVerweigert(verlauf));
  const maxA = zahl(w.max_aktionen_pro_lauf) === null ? 25 : Math.max(0, Math.min(500, Math.round(w.max_aktionen_pro_lauf)));
  const maxG = zahl(w.max_glocken_pro_lauf) === null ? 10 : Math.max(0, Math.min(200, Math.round(w.max_glocken_pro_lauf)));
  const maxE = zahl(w.max_glocken_pro_empfaenger_tag) === null ? 3 : Math.max(1, Math.min(50, Math.round(w.max_glocken_pro_empfaenger_tag)));
  const proEmpfaengerTag = new Map();
  const proEmpfaengerTagSim = new Map();
  const einspruchH = zahl(w.einspruch_stunden) === null ? 24 : Math.max(1, Math.min(168, Math.round(w.einspruch_stunden)));
  const schritt = (a, n) => hist.schritte.get(`${a}#${n}`) || null;
  const stufeCache = new Map();
  const stufe = (aktion, ablauf, nr, signal) => {
    const k = `${schluesselTeil(aktion)}\u0001${schluesselTeil(ablauf)}\u0001${schluesselTeil(nr)}\u0001${schluesselTeil(signal)}`;
    let r = stufeCache.get(k);
    if (r === undefined) { r = stufeVon(verlauf, ein, { aktion, ablauf, nr, signal }, { stufenSchalter: stufenSchalter || test }); stufeCache.set(k, r); }
    return r;
  };
  const alles = allesFrei(verlauf);
  const paieCache = new Map();
  const istPaie = (ablauf, nr, signal) => {
    const k = `${schluesselTeil(ablauf)}\u0001${schluesselTeil(nr)}\u0001${schluesselTeil(signal)}`;
    let r = paieCache.get(k);
    if (r === undefined) { r = schutzVon(verlauf, w, ablauf, nr, signal) === "paie"; paieCache.set(k, r); }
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
  const gruppe = new Map();             // ablauf → anlass → étapes
  const relaisGruppe = new Map();       // ablauf → anlass → gestes weitergeben
  const schlVon = new Map();            // vorgangKey → fermetures (ordre de création)
  const erVon = new Map();              // vorgangKey → rappels (ordre de création)
  const alleVon = new Map();            // vorgangKey → tous les gestes
  const wartend = new Set();            // zustand « wartet » (ordre de création)
  const vorgeschlagen = new Set();      // zustand « vorgeschlagen » (ordre de création)
  const listeC = [];                    // ⓒ : étapes à fermeture observable, triées (eroeffnet, sans uuid, id)
  const listeF = [];                    // ⓕ : étapes avec échéance, triées (frist, sans uuid, id)
  let zu = 0; let zuC = -1; let zuF = -1;   // fermetures comptées : les listes ⓒ / ⓕ ne sont resserrées qu'après une fermeture
  const menschZu = [];                  // fermetures humaines hors geste à venir
  const unter = (m, a, b) => { let x = m.get(a); if (!x) { x = new Map(); m.set(a, x); } let y = x.get(b); if (!y) { y = []; x.set(b, y); } return y; };
  const anhaengen = (m, k, a) => { let l = m.get(k); if (!l) { l = []; m.set(k, l); } l.push(a); };
  // la VERSION d'une étape (_v) : +1 à chaque geste de l'étape créé ou changé — les verdicts gardés de ⓒ (_cv, _cn, _ca) et ⓕ
  // (_fv, _ft, _fa) ne valent que pour la même version (champs internes de l'objet étape : summieren ne les lit pas)
  const bump = (k) => { if (k == null) return; const s = steps.get(k); if (s) s._v += 1; };
  const setZ = (a, zu) => {
    if (a.zustand === "wartet") wartend.delete(a); else if (a.zustand === "vorgeschlagen") vorgeschlagen.delete(a);
    a.zustand = zu;
    if (zu === "wartet") wartend.add(a); else if (zu === "vorgeschlagen") vorgeschlagen.add(a);
    bump(a.vorgangKey);
  };
  const cmpC = (a, b) => a.eroeffnet - b.eroeffnet || ohneUuidS(a, b, F_STEP) || a.id.localeCompare(b.id);
  const cmpF = (a, b) => (a.frist < b.frist ? -1 : a.frist > b.frist ? 1 : ohneUuidS(a, b, F_STEP) || a.id.localeCompare(b.id));

  const histStep = new Map();
  for (const v of hist.vorgaenge) histStep.set(skey(v.ablauf_id, v.anlass, v.nr), v);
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
      _v: 0, _cv: -1, _cn: false, _ca: 0, _fv: -1, _ft: "", _fa: "", _arr: false, _ab: "" };
    for (const k in o) if (!(k in st)) st[k] = o[k];
    st.ende = finRoh(key, o.signal, o.vorschlagId);
    if (st.frist) { st._arr = st.frist < von; st._ab = st.frist > von ? st.frist : von; }
    steps.set(key, st);
    if (!stepVonId.has(st.id)) stepVonId.set(st.id, st);
    unter(gruppe, st.ablauf, st.anlass).push(st);
    if (st.ende && !st.ende.unbekannt && st.ende.grund !== "mensch") einfuegen(listeC, st, cmpC);
    if (st.ende && st.ende.grund === "mensch") menschZu.push(st);
    if (st.frist) einfuegen(listeF, st, cmpF);
    return st;
  };
  for (const v of hist.vorgaenge) {
    const auf = ms(v.eroeffnet_am); if (auf === null || auf >= startMs) continue;
    const zu = v.stand === "geschlossen" ? ms(v.geschlossen_am) : null;
    if (zu !== null && zu < startMs) continue;
    oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: v.signal || null, funktion: v.funktion_id || null,
      frist: v.frist || null, eroeffnet: startMs, herkunft: v.herkunft, vorschlagId: v.vorschlag_id || null, vorStart: true });
  }
  const beobT = beobachtbar.map((v) => ms(v.eroeffnet_am));
  const finB = new Map();   // fin(key, null, null) : constant au long du rejeu — on n'en garde que t
  const finBT = (key) => { if (finB.has(key)) return finB.get(key); const e = finRoh(key, null, null); const t = e && e.t != null ? e.t : null; finB.set(key, t); return t; };
  const vInfo = new Map();
  for (const p of vorschlaege) {
    const x = hist.vorschlagWeg.get(p.id);
    vInfo.set(p, { t: ms(p.erstellt_am), e: ms(p.entschieden_am), weg: x ? x.t : null });
  }
  const vorschlagMitId = new Map();
  for (const p of vorschlaege) if (!vorschlagMitId.has(p.id)) vorschlagMitId.set(p.id, p);

  const empfaengerDa = (palier, funktion, tag) => {
    const f = hist.funktionen.get(funktion);
    if (palier === 1) return !!f && !f.ohneTraeger.has(tag);
    if (palier === 2) return !!f && !f.ohneVertretung.has(tag);
    if (palier === 3) { const l = hist.funktionen.get(w.leitung_funktion); return !!l && !l.ohneTraeger.has(tag); }
    return hist.gfAnzahl > 0;
  };
  const rolleVon = (p, f) => (p === 4 ? "gf" : p === 3 ? `traeger:${w.leitung_funktion}` : `${p === 2 ? "vertretung" : "traeger"}:${f}`);
  const empfaengerKey = (a) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    return rolleVon(p, f);
  };
  const empfaengerZahl = (a, tag) => {
    const p = a.aktion === "erinnern" ? a.palier : 1;
    if (p === 4) return hist.gfAnzahl;
    const st = a.vorgangKey ? steps.get(a.vorgangKey) : null;
    const f = a.aktion === "erinnern" ? (st && st.funktion) : (schritt(a.ablauf, a.nr ?? 1) || {}).funktion;
    return empfaengerDa(p, f, tag) ? 1 : 0;
  };
  const anlegen = (schluessel, aktion, o, T) => {
    if (proKey.has(schluessel)) return null;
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
    if (aktion === "weitergeben") unter(relaisGruppe, a.ablauf, a.anlass).push(a);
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
      st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor"; zu += 1;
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
        st.offen = false; st.geschlossenAm = T; st.geschlossenVon = "motor"; zu += 1;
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
        if (!neu) erg = "hinfaellig"; else { vorschlagZu.add(p.id); funktion = neu.funktion; }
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
      const n = palier === 4 ? hist.gfAnzahl : empfaengerDa(palier, funktion, tag) ? 1 : 0;
      if (n === 0) erg = "kein_empfaenger";
      else {
        a.empfaenger = true; a.empfaengerZahl = n; a.glockeFunktion = (st && st.funktion) || funktion || "?"; a.rolle = empfaengerKey(a);
        const k = `${tag}|${a.rolle}`; proEmpfaengerTag.set(k, (proEmpfaengerTag.get(k) || 0) + 1);
      }
    }
    a.erledigt = T; a.durch = wer; setZ(a, erg);
    return erg;
  };

  const entscheidungen = [...hist.halts.map((h) => ({ halt: h.vorgang, t: h.t, vor: 0 })), ...[...hist.entscheid.entries()].map(([k, e]) => ({ k, ...e, vor: 1 }))]
    .sort((a, b) => a.t - b.t || a.vor - b.vor);
  const ja = annahme(jaAnnahme);
  const plusVon = new Map();
  const vonPlus = (n) => { let r = plusVon.get(n); if (r === undefined) { r = kal.plus(von, n); plusVon.set(n, r); } return r; };
  const schwellen = [1, 2, 3, 4].map((p) => zahl(w.paliers && w.paliers[PALIER_NAMEN[p - 1]]));
  let ei = 0; let bi = 0;
  let wartendB = [];          // ⓑ : indices encore à regarder (ordre croissant)
  const bKey = new Array(beobachtbar.length); const bGl = new Array(beobachtbar.length); const bRl = new Array(beobachtbar.length);
  // ⓓ/ⓔ : les propositions atteintes et vivantes (indices, ordre de tri) ; celles qui n'ont RIEN à faire avant la disparition de
  // leur fait (ni fermeture — fait encore là —, ni départ possible — pas « starten », niveau < 2, étape 1 déjà là ou départ déjà
  // créé : tout cela ne change plus) DORMENT jusqu'à cet instant (tas par instant) : le modèle les parcourt sans aucun effet.
  let vAktiv = []; let vi = 0;
  const schlaf = [];   // tas binaire [instant, indice]
  const hoch = (x) => { schlaf.push(x); let i = schlaf.length - 1; while (i > 0) { const q = (i - 1) >> 1; if (schlaf[q][0] <= x[0]) break; schlaf[i] = schlaf[q]; i = q; } schlaf[i] = x; };
  const runter = () => { const top = schlaf[0]; const last = schlaf.pop(); if (schlaf.length) { let i = 0; for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i;
    if (l < schlaf.length && schlaf[l][0] < (m === i ? last[0] : schlaf[m][0])) m = l;
    if (r < schlaf.length && schlaf[r][0] < (m === i ? last[0] : schlaf[m][0])) m = r;
    if (m === i) break; schlaf[i] = schlaf[m]; i = m; } schlaf[i] = last; } return top; };
  const vT = vorschlaege.map((p) => vInfo.get(p).t);
  const schrittMs = Math.max(1, takt) * 60_000;
  for (let T = startMs; T < endeMs; T += schrittMs) {
    const heute = berlinTag(T);
    let _t = performance.now();
    let nNeu = 0; let nExec = 0; let nGl = 0;
    while (ei < entscheidungen.length && entscheidungen[ei].t <= T) {
      const e = entscheidungen[ei]; ei += 1;
      if (e.halt) {
        const st = stepVonId.get(e.halt);
        if (st && st.offen) {
          st.offen = false; st.geschlossenAm = e.t; st.geschlossenVon = "mensch"; st.halt = true; z.mensch_geschlossen += 1; zu += 1;
          if (!test) for (const a of alleVon.get(st.key) || []) if (a.zustand === "vorgeschlagen" || a.zustand === "wartet") { a.erledigt = e.t; a.durch = "mensch"; setZ(a, "hinfaellig"); }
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
    { const _n = performance.now(); STAT[0] += _n - _t; _t = _n; }
    // les fermetures humaines hors geste (indépendantes l'une de l'autre : l'ordre ne change rien)
    if (menschZu.length) {
      let j = 0;
      for (const st of menschZu) {
        if (!st.offen) continue;
        if (st.ende.t <= T) { st.offen = false; st.geschlossenAm = st.ende.t; st.geschlossenVon = "mensch"; z.mensch_geschlossen += 1; zu += 1; continue; }
        menschZu[j++] = st;
      }
      menschZu.length = j;
    }
    { const _n = performance.now(); STAT[1] += _n - _t; _t = _n; }
    // ⓑ observer les dossiers
    for (; bi < beobachtbar.length && beobT[bi] <= T; bi += 1) { wartendB.push(bi); bKey[bi] = skey(beobachtbar[bi].ablauf_id, beobachtbar[bi].anlass, beobachtbar[bi].nr); }
    if (wartendB.length) {
      const bleibt = [];
      for (const i of wartendB) {
        const v = beobachtbar[i];
        const key = bKey[i];
        if (steps.has(key)) continue;                         // définitif : une étape ne quitte jamais steps
        const et = finBT(key);
        if (et !== null && et <= T) continue;                 // définitif : T ne fait que croître
        let gl = bGl[i];
        if (gl === undefined) { const g = gruppe.get(v.ablauf_id); gl = (g && g.get(v.anlass)) || undefined; bGl[i] = gl; }   // la liste d'un groupe, une fois née, est toujours la même
        let vorher = false;
        if (gl) for (const s of gl) if (s.offen && s.nr < v.nr) { vorher = true; break; }
        let rl = bRl[i];
        if (rl === undefined) { const rg = relaisGruppe.get(v.ablauf_id); rl = (rg && rg.get(v.anlass)) || undefined; bRl[i] = rl; }
        let relais = false;
        if (rl) for (const a of rl) if (a.nr === v.nr && (a.zustand === "wartet" || a.zustand === "vorgeschlagen")) { relais = true; break; }
        if (vorher || relais) { bleibt.push(i); continue; }
        const s = schritt(v.ablauf_id, v.nr);
        const neu = oeffnen({ ablauf: v.ablauf_id, anlass: v.anlass, nr: v.nr, signal: null, funktion: (s && s.funktion) || v.funktion_id || null,
          frist: kal.plus(heute, s ? s.frist : 0), eroeffnet: T, herkunft: "dossier", vorschlagId: null, vorStart: false });
        if (!neu && !steps.has(key)) continue;                // paie : jamais ouverte (constant), définitif
      }
      wartendB = bleibt;
    }
    { const _n = performance.now(); STAT[2] += _n - _t; _t = _n; }
    // ⓒ fermeture observée
    if (listeC.length) {
      if (zuC !== zu) { let j = 0; for (const st of listeC) if (st.offen) listeC[j++] = st; listeC.length = j; zuC = zu; }
      for (const st of listeC) {
        const ver = st._v;
        if (st._cv === ver && (st._cn || st._ca > T)) continue;
        const schl = schlVon.get(st.key) || [];
        if (schl.some((a) => a.zustand !== "eingespruch" && a.zustand !== "abgelehnt")) { st._cv = ver; st._cn = true; continue; }
        const seit = schl.reduce((mx, a) => Math.max(mx, a.erledigt ?? a.erstellt), -Infinity);
        const obs = schl.length ? [st.ende, ...(st.ende.weitere || [])].find((x) => x.t > seit) : st.ende;
        if (!obs) { st._cv = ver; st._cn = true; continue; }
        if (obs.t > T) { st._cv = ver; st._cn = false; st._ca = obs.t; continue; }
        const k = `schliessen:vorgang:${st.id}${schl.length ? `:${schl.length}` : ""}`;
        if (proKey.has(k)) continue;
        if (nNeu >= maxA) { z.gekappt += 1; continue; }
        const a = anlegen(k, "schliessen", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, grund: obs.grund, vorgangKey: st.key }, T);
        if (a) nNeu += 1;
      }
    }
    { const _n = performance.now(); STAT[3] += _n - _t; _t = _n; }
    // ⓓ / ⓔ propositions (nées après le départ ; dans l'ordre du tri)
    if (schlaf.length && schlaf[0][0] <= T) {
      while (schlaf.length && schlaf[0][0] <= T) { const [, i] = runter(); einfuegen(vAktiv, i, (x, y) => x - y); }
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
          if (anlegen(`starten:vorschlag:${p.id}`, "starten", { ablauf: p.ablauf_id, nr: 1, anlass: p.anlass, signal: p.quelle, vorschlagId: p.id }, T)) nNeu += 1;
        } else {
          const weg = vInfo.get(p).weg;
          if (weg !== null) hoch([weg, i]);                   // dort jusqu'à la disparition du fait (sinon : plus jamais rien)
        }
      }
      vAktiv = bleibt;
    }
    { const _n = performance.now(); STAT[4] += _n - _t; _t = _n; }
    // ⓕ escalade
    if (listeF.length) {
      if (zuF !== zu) { let j = 0; for (const st of listeF) if (st.offen) listeF[j++] = st; listeF.length = j; zuF = zu; }
      let rang = 0;
      for (const st of listeF) {
        let ab = st._ab;
        if (st._arr) { const n = Math.floor(rang / maxE); if (n > 0) ab = vonPlus(n); rang += 1; }
        if (st.ende && st.ende.unbekannt) continue;
        const ver = st._v;
        if (st._fv === ver && st._ft === heute && st._fa === ab) continue;   // « rien à faire », mêmes entrées
        const schl = schlVon.get(st.key);
        if (schl && schl.some((a) => a.zustand === "vorgeschlagen" || a.zustand === "wartet")) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        const er = erVon.get(st.key) || [];
        if (er.some((a) => ["vorgeschlagen", "wartet", "eingespruch", "abgelehnt"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe < 2))) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        const fait = er.filter((a) => ["ausgefuehrt", "kein_empfaenger"].includes(a.zustand) || (a.zustand === "simuliert" && a.stufe >= 2));
        const palier = fait.reduce((mx, a) => Math.max(mx, a.palier), 0) + 1;
        if (palier > 4) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        const letzt = fait.reduce((mx, a) => Math.max(mx, a.erledigt ?? a.erstellt), -Infinity);
        if (letzt > -Infinity && berlinTag(letzt) >= heute) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        const schwelle = schwellen[palier - 1];
        if (schwelle === null || schwelle < 1) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        if (kal.seit(ab, heute) < schwelle) { st._fv = ver; st._ft = heute; st._fa = ab; continue; }
        if (test && stufe("erinnern", st.ablauf, st.nr, st.signal).stufe >= 2 && empfaengerDa(palier, st.funktion, heute)
          && (proEmpfaengerTagSim.get(`${heute}|${rolleVon(palier, st.funktion)}`) || 0) >= maxE) { z.gekappt += 1; z.pro_empfaenger += 1; continue; }
        const k = `erinnern:${st.id}:${palier}`;
        if (proKey.has(k)) continue;
        if (nNeu >= maxA) { z.gekappt += 1; continue; }
        if (anlegen(k, "erinnern", { ablauf: st.ablauf, nr: st.nr, anlass: st.anlass, signal: st.signal, palier, vorgangKey: st.key }, T)) nNeu += 1;
      }
    }
    { const _n = performance.now(); STAT[5] += _n - _t; _t = _n; }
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
    { const _n = performance.now(); STAT[6] += _n - _t; _t = _n; }
    if (!test && ja === "alle") {
      for (let runde = 0; runde < 20; runde += 1) {
        if (!vorgeschlagen.size) break;
        const offen = [...vorgeschlagen];
        for (const a of offen) if (a.zustand === "vorgeschlagen") ausfuehren(a, T + 60_000, "mensch");
      }
    }
    { const _n = performance.now(); STAT[7] += _n - _t; _t = _n; }
    yield 1;
  }
  return { summe: summieren({ aktionen, steps, nullStufe, z, kal, stichtag, endeMs, startMs, maxE, lohn: lohnGezaehlt(verlauf) }), aktionen: aktionen.map(aktionAus),
    bericht: glockenBericht(test ? proEmpfaengerTagSim : proEmpfaengerTag, { test, von, stichtag, kal, maxE, leitung: w.leitung_funktion }) };
}

export const STAT = [0,0,0,0,0,0,0,0];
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
  const geaendert = [];
  const alt = new Map(a.aktionen.map((x) => [x.schluessel, x]));
  for (const x of n.aktionen) {
    const y = alt.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) geaendert.push({ schluessel: x.schluessel, aktion: x.aktion, ablauf_id: x.ablauf_id, nr: x.nr, alt: y ? y.zustand : null, neu: x.zustand, stufe_alt: y ? y.stufe : null, stufe_neu: x.stufe });
    alt.delete(x.schluessel);
  }
  for (const y of alt.values()) geaendert.push({ schluessel: y.schluessel, aktion: y.aktion, ablauf_id: y.ablauf_id, nr: y.nr, alt: y.zustand, neu: null, stufe_alt: y.stufe, stufe_neu: null });
  return {
    stichtag, von: String(v.von || tagPlus(stichtag, -28)), annahmen: { stufenSchalter, testmodus, takt },
    alt: a.summe, neu: n.summe, differenz: differenz(a.summe, n.summe),
    stufen: stufenWechsel(v, basis, neueEinstellung || basis, { stufenSchalter, gesten: [...a.aktionen, ...n.aktionen] }),
    geaendert: geaendert.sort((x, y) => x.schluessel.localeCompare(y.schluessel)),
    aktionen: { alt: a.aktionen, neu: n.aktionen },
    bericht: berichtVergleich(a.bericht, n.bericht),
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
export async function simulierenZerlegt({ verlauf, alt, neu, stichtag, budgetMs = 25, signal = null, fortschritt = null, cache = null, ruhe = naechsteRunde } = {}) {
  const gesamt = simulierenPassagen(verlauf, stichtag);
  let fertig = 0;
  const vbCache = new Map();
  const vbVon = (v) => { if (!vbCache.has(v)) vbCache.set(v, vorbereiten(v, stichtag)); return vbCache.get(v); };
  const n0 = passagen(verlauf, { stichtag });
  function* rejeu(v, roh, o, istAlt) {
    if (istAlt && cache) {
      const g = cache.holen(verlauf, roh, o);
      if (g !== undefined) { fertig += n0; return g; }
    }
    const r = yield* rejoueSchritte(v, roh, o, vbVon(v));
    if (istAlt && cache) cache.setzen(verlauf, roh, o, r);
    return r;
  }
  const treiben = async (gen) => {
    let start = jetzt();
    for (;;) {
      if (signal && signal.aborted) return { abgebrochen: true };
      const r = gen.next();
      if (r.done) return { wert: r.value };
      fertig += 1;
      if (jetzt() - start >= budgetMs) {
        if (typeof fortschritt === "function") fortschritt(Math.min(fertig, gesamt), gesamt);
        await ruhe();
        start = jetzt();
      }
    }
  };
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
