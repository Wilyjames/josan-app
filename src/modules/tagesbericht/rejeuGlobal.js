// ============================================================
//  ZWILLING · EINE EINSTELLUNG TESTEN — DAS GANZE NETZ (M10, 04.12 ; lot G1, clé CLIENT `zwilling:rejeu_global_1204`, AUS par défaut,
//  effective seulement avec le lot R — zwilling:rejeu_reglage_1203 — et donc tagesbericht:netz).
//  Le trou du lot R : « Simulieren » n'y rejoue que l'Ablauf touché (le jumeau d'hier coûtait ≈ 35 s par passe au volume réel) ;
//  les plafonds que TOUS les Abläufe partagent (gestes par passage, cloches par passage, cloches par destinataire et par jour)
//  n'y sont pas recalculés (« gekappt nicht neu gerechnet ») et une escalade globale de plus de 1 500 lignes répond « zu groß ».
//  AN : « Simulieren » rejoue TOUT le réseau — les 4 dernières semaines réelles, tous les Abläufe — avec le réglage proposé, par le
//  jumeau RAPIDE (src/lib/zwilling/reglerSimulationSchnell.js, lot P : mêmes résultats à l'octet que reglerSimulation.js), en
//  générateur (l'écran l'avance par tranches, rejeuGlobalRechner.js), et montre la différence COMPLÈTE :
//   · les gestes qui changeraient, dans TOUS les Abläufe — l'Ablauf touché d'abord, les effets de bord sur les autres à part ;
//   · les retards évités / créés : l'étape touchée dans l'histoire (lot R, Frist / Träger) ET, dans tout le réseau, les étapes que le
//     jumeau relance (rappel = échéance dépassée) avant / après ; « überfällig am Ende » ;
//   · la charge par fonction avant / après (étapes, ouvertes, cloches) et par destinataire-rôle (le rapport du jumeau) ;
//   · les plafonds partagés RECALCULÉS (retenus par passage, retenus par destinataire et par jour, jours à la limite).
//  « avant » (le verlauf recalculé — R3 du lot R : échéance de chaque étape = ouverture + Frist du modèle — et son rejeu) ne dépend
//  que du verlauf lu : UNE passe par lecture, gardée en mémoire de l'onglet (WeakMap sur l'objet lu ; rien n'est écrit nulle part).
//  RIEN N'EST ÉCRIT, RIEN N'EST APPELÉ : seul « Übernehmen » écrit (chemins du lot R, inchangés). Clé absente, « aus », « AN » :
//  le lot R d'hier, à l'octet. CE FICHIER EST PUR (hors la clé) : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de
//  personne, aucune donnée de paie (la paie n'est qu'un compte du verlauf, redit tel quel). Fiche : docs/schalter/zwilling-rejeu-global-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { zwillingRejeuReglageAn } from "./rejeuReglageDienst.js";
import { REJEU_TEXT, einstellungMit, rejeuHistorieSchritte, reglageKalender } from "./rejeuReglage.js";
import { berlinTag, tagPlus, AKTIONEN } from "../../lib/zwilling/reglerSimulation.js";
import { rejoueZerlegt, passagen, FEIN } from "../../lib/zwilling/reglerSimulationSchnell.js";

export const REJEU_GLOBAL_SCHALTER = "zwilling:rejeu_global_1204";
/** Vrai seulement si le lot R est allumé ET `zwilling:rejeu_global_1204` dit « an » ; toute erreur = AUS. */
export function zwillingRejeuGlobalAn() {
  try { return zwillingRejeuReglageAn() && schalterAn(REJEU_GLOBAL_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const ms = (x) => { const t = typeof x === "string" || typeof x === "number" ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : null; };
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const cmpTxt = (x, y) => (x === y ? 0 : x < y ? -1 : 1);
/** Gestes lus par tranche dans la comparaison (M10 04.12 lot G1-bis : 250 — un téléphone, CPU ×4, reste sous quelques ms ; hier : 1000). */
export const GESTEN_TRANCHE = 250;

export const GLOBAL_TEXT = Object.freeze({
  laeuft: "Simulation läuft (ganzes Netz)",
  fortschritt: "Fortschritt der Simulation",
  abbrechen: "Abbrechen",
  abgebrochen: "Simulation abgebrochen — nichts gespeichert.",
  ganz: "Nachgespielt: das ganze Netz — alle Abläufe, vier Wochen. Obergrenzen, die alle Abläufe teilen (Gesten und Glocken je Lauf, Glocken je Empfänger und Tag), sind neu gerechnet.",
  nicht_gelesen: "nicht gelesen",
});

// ---- « avant » : le verlauf recalculé (R3 du lot R), par tranches ----
/** = verlaufBasis(verlauf, null) de rejeuReglage.js (toutes les étapes), à l'identique ; `yield 0` toutes les FEIN lignes (lot G1-bis ;
 *  hier : TRANCHE = 400). */
export function* verlaufBasisAlleSchritte(verlauf) {
  if (!istObj(verlauf)) return verlauf;
  const kal = reglageKalender(verlauf.feiertage);
  const fristen = new Map();
  for (const x of liste(verlauf.ablaeufe)) {
    for (const s of liste(x.schritte)) if (Number.isInteger(s.frist_werktage)) fristen.set(`${x.id}#${s.nr}`, s.frist_werktage);
  }
  const roh = liste(verlauf.vorgaenge);
  const vorgaenge = new Array(roh.length);
  for (let i = 0; i < roh.length; i += 1) {
    const v = roh[i];
    const n = fristen.get(`${v.ablauf_id}#${v.nr}`); const auf = ms(v.eroeffnet_am);
    vorgaenge[i] = n === undefined || auf === null ? v : { ...v, frist: kal.plus(berlinTag(auf), n) };
    if (i % FEIN === FEIN - 1) yield 0;
  }
  return { ...verlauf, vorgaenge };
}

/** = verlaufMit(verlauf, a) de rejeuReglage.js (Frist / Träger d'une étape), à l'identique ; `yield 0` toutes les FEIN lignes
 *  (M10 04.12 lot G1-bis ; hier : verlaufMit d'un bloc). */
export function* verlaufMitSchritte(verlauf, a) {
  if (!istObj(verlauf) || !a || !a.eigen) return verlauf;
  const kal = reglageKalender(verlauf.feiertage);
  const ablaeufe = liste(verlauf.ablaeufe).map((x) => (x.id !== a.ablaufId ? x : {
    ...x, schritte: liste(x.schritte).map((s) => (s.nr !== a.nr ? s : a.art === "frist" ? { ...s, frist_werktage: a.wert } : { ...s, funktion_id: a.wert })),
  }));
  yield 0;
  const roh = liste(verlauf.vorgaenge);
  const vorgaenge = new Array(roh.length);
  for (let i = 0; i < roh.length; i += 1) {
    const v = roh[i];
    if (v.ablauf_id !== a.ablaufId || v.nr !== a.nr) vorgaenge[i] = v;
    else if (a.art === "traeger") vorgaenge[i] = { ...v, funktion_id: a.wert };
    else { const auf = ms(v.eroeffnet_am); vorgaenge[i] = auf === null ? v : { ...v, frist: kal.plus(berlinTag(auf), a.wert) }; }
    if (i % FEIN === FEIN - 1) yield 0;
  }
  return { ...verlauf, ablaeufe, vorgaenge };
}

// ---- la mémoire de « avant » (même objet verlauf, même jour, même takt) ----
let altSpeicher = new WeakMap();
/** Bancs : vider la mémoire. */
export function _bancGlobalSpeicherLeeren() { altSpeicher = new WeakMap(); }
const speicherSchluessel = (stichtag, takt) => `${stichtag}|${takt}`;

/** Le nombre d'unités de progression d'un rejeu global (deux rejeux, un passage = une unité). */
export function globalEinheiten(verlauf, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return 1;
  return Math.max(1, 2 * passagen(verlauf, { stichtag: verlauf.stichtag, takt }));
}

/**
 * LE REJEU GLOBAL (générateur) : verlauf + Änderung (aenderungAus du lot R) → la différence complète. `yield n` : n unités de
 * progression faites (passages ; 0 : un morceau sans passage). Valeur de retour : rejeuGlobalErgebnis(...) ou { fehler, … }.
 * `rejeu(verlauf, einstellung, opts)` : le générateur de rejeu (par défaut le jumeau rapide ; les bancs y passent l'ancien).
 */
export function* rejeuGlobalSchritte(verlauf, a, { takt = 15, rejeu = rejoueZerlegt, speicher = true } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: REJEU_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || REJEU_TEXT.ungueltig };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const ein = einstellungMit(verlauf, a);
  const sk = speicherSchluessel(stichtag, takt);
  const mem = speicher ? altSpeicher.get(verlauf) : undefined;
  const alt = mem && mem.schluessel === sk ? mem : null;
  yield 0;
  const vAlt = alt ? alt.vAlt : yield* verlaufBasisAlleSchritte(verlauf);
  yield 0;
  const vNeu = a.eigen ? yield* verlaufMitSchritte(vAlt, a) : vAlt;   // M10 (04.12) lot G1-bis : par tranches (hier : verlaufMit)
  yield 0;
  const opts = { stichtag, takt };
  let ra;
  if (alt) { ra = alt.ra; yield passagen(vAlt, opts); }
  else {
    ra = yield* rejeu(vAlt, ein.alt, opts);
    if (speicher) altSpeicher.set(verlauf, { schluessel: sk, vAlt, ra });
  }
  const rn = yield* rejeu(vNeu, ein.neu, opts);
  const plan = { stichtag, von, takt, a, ein, ausschnitt: false, global: true, vAlt, vNeu,
    alt: { verlauf: vAlt, einstellung: ein.alt }, neu: { verlauf: vNeu, einstellung: ein.neu } };
  const hv = yield* rejeuHistorieSchritte(plan);
  yield 0;
  return yield* rejeuGlobalErgebnisSchritte(plan, ra, rn, hv);
}

/** Le pas d'un rappel (« erinnern:<id de l'étape>:<palier> ») ; null pour les autres gestes. */
const erinnertSchritt = (g) => { if (g.aktion !== "erinnern") return null; const m = /^erinnern:(.*):\d+$/.exec(String(g.schluessel)); return m ? m[1] : null; };
const leerProAktion = () => Object.fromEntries(AKTIONEN.map((k) => [k, { alt: 0, neu: 0, geaendert: 0 }]));
const ablaufVon = (g) => (g.ablauf_id == null ? "" : String(g.ablauf_id));

/** Les gestes « directs » de l'Änderung (le reste, ce sont des effets de bord) ; null : tous (paliers globaux). */
function direktVon(a) {
  if (a.art === "stufe" && a.stufeArt === "signal") return (g) => g.signal === a.signal;
  if (a.art === "eskalation" && !a.kette) return null;
  return (g) => g.ablauf_id === a.ablaufId;
}

/** LE RÉSULTAT (générateur ; `yield 0` toutes les GESTEN_TRANCHE lignes) : plan + deux rejeux ({ summe, aktionen, bericht }) + la
 *  part « histoire » → ce que l'écran montre et ce qui part avec « Übernehmen » (même forme que le lot R, + le global). */
export function* rejeuGlobalErgebnisSchritte(plan, ra, rn, hv) {
  const { a, stichtag, von, ein } = plan;
  const direkt = direktVon(a);
  const pro = leerProAktion();
  const ablaeufe = new Map();
  const ab = (id) => { let x = ablaeufe.get(id); if (!x) { x = { ablauf_id: id || null, eigen: !!direkt && a.ablaufId === (id || null) && !(a.art === "stufe" && a.stufeArt === "signal"), geaendert: 0, direkt: 0, neben: 0, pro_aktion: leerProAktion(), verspaetet: { alt: 0, neu: 0, vermieden: 0, entstanden: 0 } }; ablaeufe.set(id, x); } return x; };
  const geaendertZaehlen = (g) => {
    const x = ab(ablaufVon(g));
    x.geaendert += 1; if (x.pro_aktion[g.aktion]) x.pro_aktion[g.aktion].geaendert += 1;
    if (pro[g.aktion]) pro[g.aktion].geaendert += 1;
    if (!direkt || direkt(g)) x.direkt += 1; else x.neben += 1;
  };
  const aAkt = Array.isArray(ra.aktionen) ? ra.aktionen : []; const nAkt = Array.isArray(rn.aktionen) ? rn.aktionen : [];
  const altMap = new Map();
  const erA = new Map(); const erN = new Map();   // pas relancé → Ablauf
  for (let i = 0; i < aAkt.length; i += 1) {
    const x = aAkt[i];
    altMap.set(x.schluessel, x);
    if (pro[x.aktion]) pro[x.aktion].alt += 1;
    const p = ab(ablaufVon(x)).pro_aktion[x.aktion]; if (p) p.alt += 1;
    const s = erinnertSchritt(x); if (s !== null && !erA.has(s)) erA.set(s, ablaufVon(x));
    if (i % GESTEN_TRANCHE === GESTEN_TRANCHE - 1) yield 0;
  }
  yield 0;
  let geaendert = 0;
  for (let i = 0; i < nAkt.length; i += 1) {
    const x = nAkt[i];
    if (pro[x.aktion]) pro[x.aktion].neu += 1;
    const p = ab(ablaufVon(x)).pro_aktion[x.aktion]; if (p) p.neu += 1;
    const s = erinnertSchritt(x); if (s !== null && !erN.has(s)) erN.set(s, ablaufVon(x));
    const y = altMap.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) { geaendert += 1; geaendertZaehlen(x); }
    altMap.delete(x.schluessel);
    if (i % GESTEN_TRANCHE === GESTEN_TRANCHE - 1) yield 0;
  }
  for (const y of altMap.values()) { geaendert += 1; geaendertZaehlen(y); }
  yield 0;
  // retards dans tout le réseau : les étapes que le jumeau relance (un rappel naît d'une échéance dépassée), avant / après
  const verspaetet = { alt: erA.size, neu: erN.size, vermieden: 0, entstanden: 0, direkt: { vermieden: 0, entstanden: 0 }, neben: { vermieden: 0, entstanden: 0 } };
  const seite = (id) => (!direkt || (a.art === "stufe" && a.stufeArt === "signal") ? "direkt" : id === (a.ablaufId || "") ? "direkt" : "neben");
  for (const [s, id] of erA) { ab(id).verspaetet.alt += 1; if (!erN.has(s)) { verspaetet.vermieden += 1; ab(id).verspaetet.vermieden += 1; verspaetet[seite(id)].vermieden += 1; } }
  for (const [s, id] of erN) { ab(id).verspaetet.neu += 1; if (!erA.has(s)) { verspaetet.entstanden += 1; ab(id).verspaetet.entstanden += 1; verspaetet[seite(id)].entstanden += 1; } }
  yield 0;
  const zeigt = (x) => x.geaendert > 0 || x.verspaetet.vermieden > 0 || x.verspaetet.entstanden > 0;
  const ablaufListe = [...ablaeufe.values()].filter(zeigt)
    .sort((x, y) => (y.eigen - x.eigen) || (y.geaendert - x.geaendert) || cmpTxt(txt(x.ablauf_id), txt(y.ablauf_id)));
  const andere = !direkt ? [] : ablaufListe.filter((x) => !x.eigen
    && (x.neben > 0 || (seite(txt(x.ablauf_id)) === "neben" && (x.verspaetet.vermieden > 0 || x.verspaetet.entstanden > 0))));
  const nebenwirkung = { ablaeufe: andere.length, gesten: ablaufListe.reduce((n, x) => n + x.neben, 0) };
  yield 0;   // M10 (04.12) lot G1-bis : la charge et les plafonds, une tranche à part (hier : d'un bloc avec le tri)
  // la charge vue par le rejeu : cloches par fonction, par destinataire-rôle ; l'arriéré au jour du rejeu
  const sa = istObj(ra.summe) ? ra.summe : null; const sn = istObj(rn.summe) ? rn.summe : null;
  const gl = (s) => (s && istObj(s.glocken) ? s.glocken : null);
  const glocken = gl(sa) && gl(sn) ? { alt: gl(sa).gesamt, neu: gl(sn).gesamt } : null;
  const pf = (s) => (gl(s) && istObj(gl(s).pro_funktion) ? gl(s).pro_funktion : {});
  const fs = new Set([...Object.keys(pf(sa)), ...Object.keys(pf(sn))]);
  const glockenFunktion = [...fs].sort().map((f) => ({ funktion_id: f === "?" ? null : f, alt: pf(sa)[f] || 0, neu: pf(sn)[f] || 0 }));
  const ueberfaelligEnde = sa && sn && istObj(sa.schritte) && istObj(sn.schritte) ? { alt: sa.schritte.ueberfaellig_am_ende, neu: sn.schritte.ueberfaellig_am_ende } : null;
  const ba = istObj(ra.bericht) ? ra.bericht : null; const bn = istObj(rn.bericht) ? rn.bericht : null;
  let rollen = null;
  if (ba && bn && Array.isArray(ba.empfaenger) && Array.isArray(bn.empfaenger)) {
    const m = new Map();
    const z = (e, k) => { if (!istObj(e) || typeof e.rolle !== "string") return; let r = m.get(e.rolle); if (!r) { r = { rolle: e.rolle, art: e.art || null, funktion: e.funktion ?? null, alt: 0, neu: 0, limit_alt: 0, limit_neu: 0 }; m.set(e.rolle, r); } r[k] = e.summe || 0; r[`limit_${k}`] = e.tage_am_limit || 0; };
    for (const e of ba.empfaenger) z(e, "alt");
    for (const e of bn.empfaenger) z(e, "neu");
    rollen = [...m.values()];
  }
  // les plafonds partagés, recalculés sur tout le réseau
  const bl = (s) => (s && istObj(s.blockiert) ? s.blockiert : null);
  const kap = (s) => { const b = bl(s); return b ? { lauf: (b.gekappt || 0) - (b.pro_empfaenger || 0), empfaenger: b.pro_empfaenger || 0 } : null; };
  const limitTage = (b) => (b && Array.isArray(b.empfaenger) ? b.empfaenger.reduce((n, e) => n + ((istObj(e) && e.tage_am_limit) || 0), 0) : null);
  const ka = kap(sa); const kn = kap(sn);
  const grenzen = ka && kn ? {
    lauf: { alt: ka.lauf, neu: kn.lauf }, empfaenger: { alt: ka.empfaenger, neu: kn.empfaenger },
    tage_am_limit: limitTage(ba) === null || limitTage(bn) === null ? null : { alt: limitTage(ba), neu: limitTage(bn) },
    limit: bn && Number.isInteger(bn.limit) ? bn.limit : null,
  } : null;
  const hinweise = [GLOBAL_TEXT.ganz];
  if (a.art === "traeger") hinweise.push(REJEU_TEXT.neu_einstufen);
  if (a.schutz === "paie") hinweise.push(REJEU_TEXT.paie);
  if (hv.gekappt) hinweise.push(REJEU_TEXT.gekappt);
  if (a.kette) {
    hinweise.push(`Erinnerung nach ${a.paliers.erinnerung}, Vertretung nach ${a.paliers.vertretung}, Leitung nach ${a.paliers.leitung} Werktagen — gilt für alle Abläufe (bleibt unverändert).`);
    if (a.gewollt > a.wert) hinweise.push(REJEU_TEXT.kette_schutz);
  }
  const lohn = sn && Number.isInteger(sn.lohn_nur_gezaehlt) ? sn.lohn_nur_gezaehlt : 0;
  const ergebnis = {
    von, stichtag, art: a.art, gesten_geaendert: geaendert,
    verspaetung_alt: hv.verspaetung ? hv.verspaetung.alt : null, verspaetung_neu: hv.verspaetung ? hv.verspaetung.neu : null,
    vermieden: hv.verspaetung ? hv.verspaetung.vermieden : null, entstanden: hv.verspaetung ? hv.verspaetung.entstanden : null,
    glocken_alt: glocken ? glocken.alt : null, glocken_neu: glocken ? glocken.neu : null,
    ueberfaellig_alt: ueberfaelligEnde ? ueberfaelligEnde.alt : null, ueberfaellig_neu: ueberfaelligEnde ? ueberfaelligEnde.neu : null,
    lohn_nur_gezaehlt: lohn,
    rejeu: "global", ablaeufe_geaendert: ablaufListe.filter((x) => x.geaendert > 0).length, gesten_andere_ablaeufe: nebenwirkung.gesten,
    erinnert_alt: verspaetet.alt, erinnert_neu: verspaetet.neu,
    gekappt_alt: sa && bl(sa) ? bl(sa).gekappt || 0 : null, gekappt_neu: sn && bl(sn) ? bl(sn).gekappt || 0 : null,
  };
  const last = [...hv.last].sort((x, y) => txt(x.funktion_id).localeCompare(txt(y.funktion_id)));
  return { global: true, von, stichtag, art: a.art, aenderung: a, ausschnitt: false,
    gesten: { geaendert, pro_aktion: pro }, ablaeufe: ablaufListe, nebenwirkung, verspaetung: hv.verspaetung, verspaetet,
    last, glocken, glockenFunktion, rollen, ueberfaelligEnde, grenzen, hinweise, ergebnis, lohnNurGezaehlt: lohn,
    alt: sa, neu: sn, steuerung: a.eigen ? null : ein };
}

/** D'un tenant (bancs, outils) : le générateur jusqu'au bout. */
export function rejeuGlobal(verlauf, a, opts) {
  const gen = rejeuGlobalSchritte(verlauf, a, opts);
  let x = gen.next(); while (!x.done) x = gen.next(); return x.value;
}

// ---- en mots (l'écran) ----
const AKTION_TEXT = Object.freeze({ starten: "Starten", schliessen: "Schließen", weitergeben: "Weitergeben", erinnern: "Erinnern" });
const vz = (d) => (d > 0 ? `+${d}` : d < 0 ? `${d}` : "±0");
const nameVon = (liste_, id, sonst) => (Array.isArray(liste_) ? liste_.find((x) => x && x.id === id) : null)?.name || id || sonst;
const ng = GLOBAL_TEXT.nicht_gelesen;
const paar = (p) => (p ? `${p.alt} → ${p.neu} (${vz(p.neu - p.alt)})` : ng);

/** Une ligne par Ablauf qui change : « Krankmeldung: 3 Gesten (Erinnern 2, Weitergeben 1) · verspätet 4 → 2 ». */
export function ablaufZeile(x, { modelle = [] } = {}) {
  const teile = AKTIONEN.filter((k) => x.pro_aktion[k].geaendert > 0).map((k) => `${AKTION_TEXT[k]} ${x.pro_aktion[k].geaendert}`);
  const v = x.verspaetet;
  const sp = v.vermieden || v.entstanden ? ` · verspätet ${v.alt} → ${v.neu} (vermieden ${v.vermieden}, neu ${v.entstanden})` : "";
  return `${nameVon(modelle, x.ablauf_id, "ohne Ablauf (Signal)")}: ${x.geaendert} ${x.geaendert === 1 ? "Geste" : "Gesten"}${teile.length ? ` (${teile.join(", ")})` : ""}${sp}`;
}

/** Les lignes de tête de la différence globale : [{ key, text }]. */
export function globalZeilen(r) {
  if (!r || r.fehler || !r.global) return [];
  const z = [];
  z.push({ key: "gesten", text: `Gesten des Netzes, die sich ändern würden (alle Abläufe): ${r.gesten.geaendert}` });
  for (const k of AKTIONEN) {
    const p = r.gesten.pro_aktion[k];
    if (p && (p.alt !== p.neu || p.geaendert)) z.push({ key: `gesten-${k}`, text: `· ${AKTION_TEXT[k]}: ${p.alt} → ${p.neu} (geändert: ${p.geaendert})` });
  }
  if (r.aenderung && r.aenderung.art === "eskalation" && !r.aenderung.kette) z.push({ key: "ablaeufe", text: `Abläufe mit Änderungen: ${r.ablaeufe.length}` });
  else z.push({ key: "neben", text: `Nebenwirkungen in anderen Abläufen: ${r.nebenwirkung.gesten} ${r.nebenwirkung.gesten === 1 ? "Geste" : "Gesten"} in ${r.nebenwirkung.ablaeufe} ${r.nebenwirkung.ablaeufe === 1 ? "Ablauf" : "Abläufen"}` });
  if (r.verspaetung) {
    const v = r.verspaetung;
    z.push({ key: "verspaetung", text: `Verspätete Schritte (dieser Schritt, ${v.betroffen} in vier Wochen): ${v.alt} → ${v.neu}` });
    z.push({ key: "vermieden", text: `Verspätungen vermieden: ${v.vermieden} · neu entstanden: ${v.entstanden}` });
  }
  const w = r.verspaetet;
  z.push({ key: "erinnert", text: `Schritte mit Erinnerung wegen Verspätung (alle Abläufe): ${w.alt} → ${w.neu} · vermieden ${w.vermieden} · neu entstanden ${w.entstanden}` });
  z.push({ key: "ueberfaellig", text: `Überfällig am Ende (alle Schritte): ${paar(r.ueberfaelligEnde)}` });
  z.push({ key: "glocken", text: `Glocken gesamt: ${paar(r.glocken)}` });
  if (r.lohnNurGezaehlt) z.push({ key: "lohn", text: `Lohn-Einträge nur gezählt, nicht nachgespielt: ${r.lohnNurGezaehlt}` });
  return z;
}

/** Les plafonds partagés, recalculés : [{ key, text }] — toujours montrés (même inchangés), « nicht gelesen » s'ils manquent. Un geste
 *  retenu compte une fois par passage où il l'est (le compteur `gekappt` du moteur, netz-steuerung-4 8b). */
export function grenzenZeilen(r) {
  if (!r || r.fehler || !r.global) return [];
  const g = r.grenzen;
  if (!g) return [{ key: "grenzen", text: `Obergrenzen: ${ng}` }];
  return [
    { key: "lauf", text: `Zurückgehalten durch die Grenze je Lauf (Gesten, Glocken; je Lauf gezählt): ${paar(g.lauf)}` },
    { key: "empfaenger", text: `Zurückgehalten durch die Grenze je Empfänger und Tag${g.limit ? ` (${g.limit} Glocken)` : ""}; je Lauf gezählt: ${paar(g.empfaenger)}` },
    { key: "limit", text: `Empfänger-Tage an der Grenze: ${paar(g.tage_am_limit)}` },
  ];
}

/** La charge par destinataire-rôle (rapport du jumeau), seulement les rôles qui changent. [{ key, text }] */
export function rollenZeilen(r, { funktionen = [] } = {}) {
  if (!r || r.fehler || !r.global) return [];
  if (!r.rollen) return [{ key: "rollen", text: `Glocken je Empfänger: ${ng}` }];
  const wer = (x) => (x.art === "gf" ? "Geschäftsführung" : x.art === "leitung" ? "Leitung"
    : `${nameVon(funktionen, x.funktion, "ohne Funktion")} (${x.art === "vertretung" ? "Vertretung" : "Träger"})`);
  return r.rollen.filter((x) => x.alt !== x.neu || x.limit_alt !== x.limit_neu)
    .map((x) => ({ key: x.rolle, text: `${wer(x)}: Glocken ${x.alt} → ${x.neu}${x.limit_alt || x.limit_neu ? ` · Tage an der Grenze ${x.limit_alt} → ${x.limit_neu}` : ""}` }));
}
