// ============================================================
//  ZWILLING · « WAS WÄRE, WENN? » COMPLET (M10, 04.12, lot T9). Clé CLIENT seule `zwilling:was_waere_komplett_1204`
//  (read_from, seul « an » allume, en plus de `tagesbericht:netz` ; la carte elle-même reste sous zwilling:was_waere_1203 et
//  le droit de la Steuerung). AUS : ce fichier n'est jamais appelé — la carte d'hier, à l'octet (wasWaere.js inchangé au rendu).
//
//  CE QUE LA CLÉ AJOUTE (les trois scénarios d'hier, et un quatrième) :
//   · « Mehr Arbeit » déroule la CASCADE des suites (sous-Abläufe `schritt:` et fins `ende:`), datée en jours ouvrés RP, avec
//     la date de fin et les étapes bloquées — comme « Ein Ereignis passiert » ;
//   · ÉTAPES BLOQUÉES dans tous les scénarios : une étape dont la fonction n'a ni titulaire (haupt) ni Vertretung en vigueur ce
//     jour-là (ou dont la fonction manque / est archivée), et les étapes qui l'attendent ; une absence sans Vertretung bloque
//     l'étape jusqu'au retour (elle attend, la suite se décale) ;
//   · « Ereignis und Ausfall » : un fait du câblage ET une fonction absente, ensemble (simuliereSignal, option `verfuegbar`) ;
//   · le câblage EN VIGUEUR : drahtKatalog (liens QE compris quand netz:draht_qe_1202 est AN), sous-Abläufe `schritt:` compris ;
//   · « Jemand fällt aus » voit aussi les étapes que le moteur suit (netz_motor_vorgaenge, par le verlauf DÉJÀ lu par le client :
//     steuerungRepository.verlauf, lecture seule, au clic) — les étapes nées d'un dossier sont déjà dans les dossiers : écartées ;
//   · « durées mesurées » (choix ; défaut : les délais déclarés, comme hier) : la médiane de netz_messung quand l'étape a au moins
//     LERN_MIN_FAELLE cas mesurés ; sinon son délai — l'écran dit combien de chaque ;
//   · `kapazitaet` { funktionId: n } (optionnel, SANS écran : le lot T7 viendra) — absent : aucune file d'attente, comme hier.
//
//  PUR : ni React, ni I/O, ni horloge (le jour est PASSÉ), ni écriture. Une source absente = « nicht gelesen », jamais « en
//  ordre » ni 0. Aucun nom de personne (on COMPTE les affectations). Aucune donnée de paie : un lien de paie n'est jamais suivi
//  (simNetz), le verlauf du serveur écarte déjà les étapes de paie. Plafonds d'hier : 60 jours, 500 étapes, 50 Abläufe de plus.
//  Fiche : docs/schalter/zwilling-was-waere-komplett-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { netzBauen, simuliereSignal, ausfallWirkung } from "../../lib/zwilling/ablaufNetz.js";
import { drahtKatalog, DRAHT_QE_SCHALTER } from "../../lib/zwilling/drahtVorschlaege.js";
import { werktagePlus } from "./ablauf.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { messungLesbar, LERN_MIN_FAELLE, LERN_MAX_MESSUNG } from "./zwillingLernen.js";
import { simNetz, ereignisListe, offeneJeFunktion, vertretungZahl, fristBegrenzt, kurzDatum, WAS_WAERE_TEXT,
  WAS_WAERE_MAX_TAGE, WAS_WAERE_MAX_SCHRITTE, WAS_WAERE_MAX_MEHR, WAS_WAERE_MAX_FRIST } from "./wasWaere.js";

export const WAS_WAERE_KOMPLETT_SCHALTER = "zwilling:was_waere_komplett_1204";
/** La clé (seul « an » allume ; absente, « aus », « AN », carte illisible : faux), en plus de `tagesbericht:netz`. */
export function wasWaereKomplettAn() {
  try { return tagesberichtNetzAn() && schalterAn(WAS_WAERE_KOMPLETT_SCHALTER) === true; } catch { return false; }
}
/** Le câblage en vigueur : DRAHT_VORSCHLAEGE, plus les liens QE quand `netz:draht_qe_1202` est « an ». */
export function komplettDraehte() {
  let qe = false;
  try { qe = schalterAn(DRAHT_QE_SCHALTER) === true; } catch { qe = false; }
  return drahtKatalog(qe);
}

export const DAUER_MODI = Object.freeze(["frist", "gemessen"]);
export const KOMPLETT_TEXT = Object.freeze({
  kombi: { ic: "🧩", text: "Ereignis und Ausfall", unter: "Ein Ereignis passiert, während eine Funktion fehlt." },
  dauer_label: "Wie lange dauert ein Schritt?",
  dauer_frist: "So lange wie die Frist (Standard)",
  dauer_gemessen: "Wie gemessen (wo vorhanden)",
  liste_tage: "Tag für Tag",
  liste_tage_einer: "Tag für Tag (ein Start)",
  liste_blockiert: "Blockiert",
  liste_last: "Belastung je Funktion",
  liste_betroffen: "Betroffene Abläufe",
  liste_ausserdem: "Außerdem",
  laedt: "Wird gelesen …",
  annahme: "Annahme: jeder Vorschlag wird angenommen; ein Schritt, der ein eigener Ablauf ist, endet mit diesem; Werktage, Feiertage RP.",
});

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const FERTIG = new Set(["erledigt", "storniert"]);
const zahl = (v, min, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
const ganz = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const namen = (xs) => { const m = new Map(); for (const x of liste(xs)) if (x.id) m.set(x.id, x.name); return m; };

// ------------------------------------------------------------
//  LA BESETZUNG : titulaire / Vertretung en vigueur un jour donné (on COMPTE, on ne nomme jamais)
// ------------------------------------------------------------
const giltAm = (z, tag) => (!z.gueltig_ab || text(z.gueltig_ab).slice(0, 10) <= tag) && (!z.gueltig_bis || text(z.gueltig_bis).slice(0, 10) >= tag);

/**
 * Le juge d'une étape : `pruefer(funktionId, beginn, faellig)` → { ab, grund?, vertreten? } (le contrat de `verfuegbar` de
 * simuliereSignal). `ausfall` { funktion, von, bis, gedeckt } : la fonction absente sur la période ; une étape qui la chevauche
 * passe à la Vertretung (gedeckt) ou attend le premier jour ouvré après `bis`. Affectations non lues (`zuordnungen` non tableau) :
 * personne n'est déclaré bloqué (`gelesen: false` — l'écran dit « nicht gelesen »).
 */
export function besetzungPruefer({ zuordnungen = null, funktionen = null, ausfall = null } = {}) {
  const gelesen = Array.isArray(zuordnungen);
  const aktiv = Array.isArray(funktionen)
    ? new Set(funktionen.filter((f) => f && f.id && !f.archiviert && !f.archiviert_am).map((f) => f.id)) : null;
  const jeF = new Map();
  if (gelesen) {
    for (const z of zuordnungen) {
      if (!istObj(z) || z.archiviert || z.archiviert_am || !text(z.funktion_id)) continue;
      const art = text(z.art || z.rolle);
      if (art !== "haupt" && art !== "vertretung") continue;
      const f = jeF.get(z.funktion_id) || { haupt: [], vertretung: [] };
      f[art].push(z); jeF.set(z.funktion_id, f);
    }
  }
  const anzahl = (fid, art, tag) => ((jeF.get(fid) || {})[art] || []).filter((z) => giltAm(z, tag)).length;
  const naechster = (fid, tag) => {   // le premier jour où une affectation (haupt ou vertretung) commence après `tag`
    const f = jeF.get(fid);
    if (!f) return null;
    const ab = [...f.haupt, ...f.vertretung].map((z) => text(z.gueltig_ab).slice(0, 10)).filter((t) => TAG.test(t) && t > tag).sort();
    return ab.length && ab[0] <= berlinTagPlus(tag, 400) ? ab[0] : null;
  };
  const cache = new Map();
  const frei = (fid, tag) => {
    const k = `${fid}|${tag}`;
    if (cache.has(k)) return cache.get(k);
    let r;
    if (aktiv && !aktiv.has(fid)) r = { ab: null, grund: "funktion_fehlt" };
    else if (!gelesen) r = { ab: tag };
    else if (anzahl(fid, "haupt", tag) > 0) r = { ab: tag };
    else if (anzahl(fid, "vertretung", tag) > 0) r = { ab: tag, vertreten: true };
    else { const n = naechster(fid, tag); r = n ? { ab: werktagePlus(n, 0), grund: "unbesetzt" } : { ab: null, grund: "unbesetzt" }; }
    cache.set(k, r);
    return r;
  };
  const aus = istObj(ausfall) && text(ausfall.funktion) && TAG.test(text(ausfall.von)) && TAG.test(text(ausfall.bis)) ? ausfall : null;
  const nachAusfall = aus ? werktagePlus(berlinTagPlus(aus.bis, 1), 0) : null;
  const pruefer = (fid, beginn, faellig) => {
    if (aus && fid === aus.funktion && beginn <= aus.bis && (faellig || beginn) >= aus.von) {
      if (aus.gedeckt) return { ab: beginn, vertreten: true, grund: "ausfall" };
      const f = frei(fid, nachAusfall);
      return f.ab ? { ...f, grund: f.grund || "ausfall" } : f;
    }
    return frei(fid, beginn);
  };
  return { pruefer, gelesen };
}

// ------------------------------------------------------------
//  LA DURÉE D'UNE ÉTAPE : délai déclaré (défaut) ou médiane mesurée
// ------------------------------------------------------------

/** → { dauer(schritt, ablaufId), text(), modus, gelesen }. `gemessen` : la médiane de netz_messung (≥ LERN_MIN_FAELLE cas),
 *  bornée à 365 jours ouvrés ; sinon le délai déclaré (borné, R5). Mesure illisible : tout au délai, et le texte le dit. */
export function dauerQuelle({ modus = "frist", messung = undefined } = {}) {
  const gemessenModus = modus === "gemessen";
  const lesbar = gemessenModus && messungLesbar(messung);
  const median = new Map();
  if (lesbar) {
    for (const x of liste(messung.schritte).slice(0, LERN_MAX_MESSUNG)) {
      const n = ganz(x.n); const med = ganz(x.median_wt);
      if (n === null || n < LERN_MIN_FAELLE || med === null || !text(x.ablauf_id) || !Number.isInteger(x.nr)) continue;
      median.set(`${text(x.ablauf_id)}#${x.nr}`, Math.min(med, WAS_WAERE_MAX_FRIST));
    }
  }
  const nachMessung = new Set(); const nachFrist = new Set();
  const dauer = (s, ablaufId) => {
    const k = `${text(ablaufId)}#${s && s.nr}`;
    if (median.has(k)) { nachMessung.add(k); return median.get(k); }
    nachFrist.add(k);
    return fristBegrenzt(s && s.frist_werktage);
  };
  const satz = () => {
    if (!gemessenModus) return "Dauer: jeder Schritt so lange wie seine Frist (Werktage, Feiertage RP).";
    if (!lesbar) return `Dauer: Messung ${WAS_WAERE_TEXT.nicht_gelesen} — jeder Schritt so lange wie seine Frist.`;
    const g = nachMessung.size; const f = nachFrist.size;
    if (!g) return `Dauer: für diese Schritte gibt es noch keine Messung (ab ${LERN_MIN_FAELLE} Fällen) — jeder Schritt so lange wie seine Frist.`;
    return `Dauer: ${mehrzahl(g, "Schritt", "Schritte")} wie gemessen (Median, ab ${LERN_MIN_FAELLE} Fällen)`
      + (f ? `, ${f} nach Frist (keine Messung).` : ".");
  };
  return { dauer, text: satz, modus: gemessenModus ? "gemessen" : "frist", gelesen: !gemessenModus || lesbar,
    zaehler: () => ({ gemessen: nachMessung.size, frist: nachFrist.size }) };
}

// ------------------------------------------------------------
//  LES TEXTES D'UNE CASCADE
// ------------------------------------------------------------
const GRUND_TEXT = Object.freeze({
  unbesetzt: "keine Besetzung (weder Haupt noch Vertretung)",
  funktion_fehlt: "Funktion fehlt oder ist archiviert",
  ausfall: "Ausfall ohne Vertretung",
});

/** Une cascade (résultat de simuliereSignal) → nombres, fin, charge, lignes datées et lignes bloquées. */
function auswerten(r, { fn, an, besetzungGelesen }) {
  const z = r.zeitlinie.slice(0, WAS_WAERE_MAX_SCHRITTE);
  const geplant = z.filter((x) => x.stand === "geplant");
  const ablaeufe = new Set(z.map((x) => x.ablauf)).size;
  const last = {};
  for (const x of geplant) last[x.funktion_id] = (last[x.funktion_id] || 0) + 1;
  const ende = geplant.reduce((m, x) => (x.faellig && x.faellig > m ? x.faellig : m), r.am);
  const dauerhaft = z.filter((x) => x.stand === "blockiert").length;
  const wartend = z.filter((x) => x.stand === "wartet").length;
  const zeitweise = r.blockiert.filter((b) => b.bis).length;
  const tage = z.map((x) => {
    const basis = `${kurzDatum(x.tag)} ${fn(x.funktion_id)}: ${x.titel || `Schritt ${x.nr}`} (${an(x.ablauf)})`;
    if (x.stand === "blockiert") return { text: `${basis} — blockiert: ${GRUND_TEXT[x.grund] || GRUND_TEXT.unbesetzt}` };
    if (x.stand === "wartet") return { text: `${basis} — wartet auf einen blockierten Schritt` };
    const mehr = [];
    if (x.wartetBis) {
      const b = r.blockiert.find((y) => y.ablauf === x.ablauf && y.nr === x.nr && y.bis === x.wartetBis) || {};
      mehr.push(b.grund === "ausfall" ? "erst nach dem Ausfall" : "erst wenn besetzt");
    }
    if (x.vertreten) mehr.push("Vertretung");
    if (x.unter && x.unter.length) mehr.push(`eigener Ablauf: ${x.unter.map(an).join(", ")}`);
    return { text: mehr.length ? `${basis} — ${mehr.join("; ")}` : basis };
  });
  const blockiert = [];
  for (const b of r.blockiert) {
    const s = z.find((x) => x.ablauf === b.ablauf && x.nr === b.nr) || {};
    const wer = `${fn(b.funktion_id)}: ${s.titel || `Schritt ${b.nr}`} (${an(b.ablauf)})`;
    blockiert.push({ text: b.bis ? `${wer} — kann erst am ${kurzDatum(b.bis)} beginnen statt am ${kurzDatum(b.ab)} (${GRUND_TEXT[b.grund] || GRUND_TEXT.ausfall})`
      : `${wer} — blockiert: ${GRUND_TEXT[b.grund] || GRUND_TEXT.unbesetzt}` });
  }
  for (const x of z) if (x.stand === "wartet") blockiert.push({ text: `${fn(x.funktion_id)}: ${x.titel || `Schritt ${x.nr}`} (${an(x.ablauf)}) — wartet auf einen blockierten Schritt` });
  if (!besetzungGelesen) blockiert.unshift({ text: `Besetzung (Haupt / Vertretung): ${WAS_WAERE_TEXT.nicht_gelesen} — gesperrte Schritte unbekannt` });
  const lastSortiert = Object.entries(last).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { schritte: geplant.length, ablaeufe, ende, last, lastSortiert, dauerhaft, wartend, zeitweise, tage, blockiert,
    gekappt: !!r.gekappt || r.zeitlinie.length > z.length };
}

/** « fertig am » ; quand une étape est bloquée pour de bon, seule la partie planifiable a une fin. */
const endeWort = (a) => (a.dauerhaft || a.wartend ? "planbar bis" : "fertig am");

/** La phrase des étapes bloquées (jamais « 0 » quand la Besetzung n'a pas été lue). */
function blockiertSatz(a, besetzungGelesen) {
  const n = a.dauerhaft + a.wartend + a.zeitweise;
  if (!besetzungGelesen) return ` Gesperrte Schritte: ${WAS_WAERE_TEXT.nicht_gelesen} (Besetzung).`;
  if (!n) return " Kein Schritt ist gesperrt.";
  const teile = [];
  if (a.zeitweise) teile.push(`${mehrzahl(a.zeitweise, "Schritt wartet", "Schritte warten")} auf Besetzung`);
  if (a.dauerhaft) teile.push(`${mehrzahl(a.dauerhaft, "Schritt ist", "Schritte sind")} blockiert`);
  if (a.wartend) teile.push(`${mehrzahl(a.wartend, "weiterer wartet", "weitere warten")} darauf`);
  return ` ${teile.join(", ")}${a.dauerhaft ? " — dort ist kein Ende absehbar" : ""}.`;
}

const ausfallLesen = ({ funktionId, abTag = 0, tage = 10, heute, zuordnungen }) => {
  const fid = text(funktionId);
  const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE);
  const dauer = zahl(tage, 1, WAS_WAERE_MAX_TAGE);
  if (!fid || ab === null || dauer === null || !TAG.test(text(heute))) return null;
  const von = berlinTagPlus(heute, ab);
  const bis = berlinTagPlus(von, dauer - 1);
  const vertretung = vertretungZahl(zuordnungen, fid, von, bis);
  return { funktion: fid, von, bis, dauer, vertretung, gedeckt: vertretung !== null && vertretung > 0 };
};

// ------------------------------------------------------------
//  ② / ④ EIN EREIGNIS PASSIERT (et : EREIGNIS UND AUSFALL)
// ------------------------------------------------------------

/**
 * La cascade d'un fait, complète. `ausfall` { funktionId, abTag, tage } (optionnel) : la fonction absente en même temps — le
 * scénario combiné ; on rend aussi la fin SANS l'absence (`endeOhne`). → { gueltig, satz, listen: [{ art, titel, zeilen }],
 * zeilen, nichtGelesen, dauerText, am, ende, schritte, ablaeufe, last, blockiert, gekappt } | { gueltig: false, grund }.
 */
export function ereignisKomplett({ modelle = null, funktionen = null, draehte = null, ereignisId, abTag = 0, heute, ereignisse = null,
  zuordnungen = null, messung = undefined, dauerModus = "frist", ausfall = null, kapazitaet = null, ketteStart = false } = {}) {   // intégration T2 : + ketteStart (netz:kette_start_d2_1204 ; sans : identique)
  const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE);
  if (!TAG.test(text(heute)) || ab === null || !text(ereignisId)) return { gueltig: false, grund: "eingabe" };
  const d = dauerQuelle({ modus: dauerModus, messung });
  if (!Array.isArray(modelle) || !modelle.length) {
    return { gueltig: true, satz: `Die Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`, zeilen: [], listen: [], nichtGelesen: ["Abläufe"], dauerText: d.text() };
  }
  const kabel = Array.isArray(draehte) ? draehte : komplettDraehte();
  const wahl = (Array.isArray(ereignisse) ? ereignisse : ereignisListe(modelle, kabel, { ketteStart }) || []).find((e) => e.id === text(ereignisId));
  if (!wahl) return { gueltig: false, grund: "eingabe" };
  let aus = null;
  if (ausfall) { aus = ausfallLesen({ ...ausfall, heute, zuordnungen }); if (!aus) return { gueltig: false, grund: "eingabe" }; }
  const fnMap = namen(funktionen); const anMap = namen(modelle);
  const fn = (id) => fnMap.get(id) || id; const an = (id) => anMap.get(id) || "ein Ablauf";
  const am = werktagePlus(berlinTagPlus(heute, ab), 0);
  const netz = simNetz(modelle, kabel, { unter: true, ketteStart });
  const kap = istObj(kapazitaet) ? { kapazitaet } : {};
  const mit = besetzungPruefer({ zuordnungen, funktionen, ausfall: aus });
  const r = simuliereSignal(netz, { signal: `draht:${wahl.id}`, am, maxZeilen: WAS_WAERE_MAX_SCHRITTE, dauer: d.dauer,
    verfuegbar: mit.pruefer, unter: true, folgeBlockiert: true, ...kap });
  if (!r.gueltig) return { gueltig: false, grund: r.grund };
  const a = auswerten(r, { fn, an, besetzungGelesen: mit.gelesen });
  let endeOhne = null;
  if (aus) {
    const o = simuliereSignal(netz, { signal: `draht:${wahl.id}`, am, maxZeilen: WAS_WAERE_MAX_SCHRITTE, dauer: d.dauer,
      verfuegbar: besetzungPruefer({ zuordnungen, funktionen }).pruefer, unter: true, folgeBlockiert: true, ...kap });
    endeOhne = auswerten(o, { fn, an, besetzungGelesen: mit.gelesen }).ende;
  }
  const meist = a.lastSortiert.length ? `${fn(a.lastSortiert[0][0])} (${mehrzahl(a.lastSortiert[0][1], "Schritt", "Schritte")})` : "";
  const wenn = aus ? `Wenn am ${kurzDatum(am)} «${wahl.text}» passiert und ${fn(aus.funktion)} vom ${kurzDatum(aus.von)} bis ${kurzDatum(aus.bis)} fehlt`
    : `Wenn am ${kurzDatum(am)} «${wahl.text}» passiert`;
  let satz;
  if (!r.zeitlinie.length) satz = `${wenn}, startet kein Ablauf.`;
  else {
    satz = `${wenn}, laufen ${mehrzahl(a.ablaeufe, "Ablauf", "Abläufe")} mit ${mehrzahl(a.schritte, "Schritt", "Schritten")}; ${endeWort(a)} ${kurzDatum(a.ende)}`
      + (aus ? (endeOhne && endeOhne !== a.ende ? ` (ohne den Ausfall: ${kurzDatum(endeOhne)}).` : " (wie ohne den Ausfall).") : "")
      + (meist ? ` Am meisten Arbeit: ${meist}.` : "") + blockiertSatz(a, mit.gelesen);
  }
  const nichtGelesen = [];
  if (!mit.gelesen) nichtGelesen.push("Besetzung");
  if (!d.gelesen) nichtGelesen.push("Messung");
  const listen = [{ art: "tage", titel: KOMPLETT_TEXT.liste_tage, zeilen: a.tage }];
  if (a.blockiert.length) listen.push({ art: "blockiert", titel: KOMPLETT_TEXT.liste_blockiert, zeilen: a.blockiert });
  if (aus) listen.push({ art: "ausserdem", titel: KOMPLETT_TEXT.liste_ausserdem, zeilen: [{ text: aus.vertretung === null ? `Vertretung: ${WAS_WAERE_TEXT.nicht_gelesen}`
    : aus.vertretung > 0 ? `Vertretung für ${fn(aus.funktion)}: ja (${aus.vertretung})` : `Vertretung für ${fn(aus.funktion)}: keine eingetragen` }] });
  return { gueltig: true, satz, listen, zeilen: a.tage, nichtGelesen, dauerText: d.text(), am, ende: a.ende, endeOhne, schritte: a.schritte,
    ablaeufe: a.ablaeufe, last: Object.fromEntries(a.lastSortiert), blockiert: { zeitweise: a.zeitweise, dauerhaft: a.dauerhaft, wartend: a.wartend },
    gekappt: a.gekappt, ...(aus ? { von: aus.von, bis: aus.bis, gedeckt: aus.gedeckt } : {}) };
}

// ------------------------------------------------------------
//  ③ MEHR ARBEIT — la cascade des suites, datée
// ------------------------------------------------------------

/**
 * N Abläufe de plus d'un type, démarrés au jour J+abTag : la cascade complète (sous-Abläufe, suites du câblage), sa fin, les
 * étapes bloquées et la charge par fonction (aujourd'hui + en plus). Sans `kapazitaet`, les N départs sont identiques : la
 * cascade est calculée UNE fois et comptée N fois. Avec `kapazitaet`, les N départs se partagent les fonctions (file d'attente).
 */
export function mehrKomplett({ modelle = null, funktionen = null, laufend = null, draehte = null, ablaufId, anzahl = 1, abTag = 0, heute,
  zuordnungen = null, messung = undefined, dauerModus = "frist", kapazitaet = null } = {}) {
  const n = zahl(anzahl, 1, WAS_WAERE_MAX_MEHR);
  const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE);
  if (n === null || ab === null || !text(ablaufId) || !TAG.test(text(heute))) return { gueltig: false, grund: "eingabe" };
  const d = dauerQuelle({ modus: dauerModus, messung });
  if (!Array.isArray(modelle) || !modelle.length) {
    return { gueltig: true, satz: `Die Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`, zeilen: [], listen: [], nichtGelesen: ["Abläufe"], dauerText: d.text() };
  }
  const m = modelle.find((x) => x && x.id === text(ablaufId) && !x.archiviert && !x.archiviert_am);
  if (!m) return { gueltig: false, grund: "eingabe" };
  const fnMap = namen(funktionen); const anMap = namen(modelle);
  const fn = (id) => fnMap.get(id) || id; const an = (id) => anMap.get(id) || "ein Ablauf";
  const kabel = Array.isArray(draehte) ? draehte : komplettDraehte();
  const basis = simNetz(modelle, kabel, { unter: true });
  const mitKap = istObj(kapazitaet);
  const signal = `mehr:${m.id}`;
  const netz = netzBauen({ ablaeufe: basis.ablaeufe,
    verknuepfungen: [...basis.verknuepfungen, ...Array.from({ length: mitKap ? n : 1 }, () => ({ art: "startet", von: signal, nach: m.id }))] });
  const am = werktagePlus(berlinTagPlus(heute, ab), 0);
  const b = besetzungPruefer({ zuordnungen, funktionen });
  const r = simuliereSignal(netz, { signal, am, maxZeilen: WAS_WAERE_MAX_SCHRITTE, dauer: d.dauer, verfuegbar: b.pruefer,
    unter: true, folgeBlockiert: true, ...(mitKap ? { kapazitaet } : {}) });
  if (!r.gueltig) return { gueltig: false, grund: r.grund };
  const a = auswerten(r, { fn, an, besetzungGelesen: b.gelesen });
  const faktor = mitKap ? 1 : n;
  const heuteLast = offeneJeFunktion(laufend);
  const nichtGelesen = [];
  if (heuteLast === null) nichtGelesen.push("laufende Abläufe");
  if (!b.gelesen) nichtGelesen.push("Besetzung");
  if (!d.gelesen) nichtGelesen.push("Messung");
  const reihen = Object.keys(a.last).map((fid) => ({ fid, dazu: a.last[fid] * faktor, heute: heuteLast === null ? null : heuteLast[fid] || 0 }))
    .map((x) => ({ ...x, zusammen: x.dazu + (x.heute || 0) }))
    .sort((x, y) => y.zusammen - x.zusammen || x.fid.localeCompare(y.fid));
  const summe = a.schritte * faktor;
  const eng = reihen[0];
  let satz;
  if (!r.zeitlinie.length) satz = `«${m.name}» hat keine Schritte.`;
  else {
    satz = `Mit ${n} weiteren «${m.name}» ab ${kurzDatum(am)} laufen ${mehrzahl(a.ablaeufe, "Ablauf", "Abläufe")}${faktor > 1 ? " je Start" : ""} mit zusammen `
      + `${mehrzahl(summe, "Schritt", "Schritten")}; ${endeWort(a)} ${kurzDatum(a.ende)}`
      + (eng ? ` Am stärksten belastet: ${fn(eng.fid)} ` + (eng.heute === null ? `(${eng.dazu} neu, heute ${WAS_WAERE_TEXT.nicht_gelesen}).`
        : `(${eng.zusammen} offene Schritte, heute ${eng.heute}).`) : "")
      + blockiertSatz({ ...a, dauerhaft: a.dauerhaft * faktor, wartend: a.wartend * faktor, zeitweise: a.zeitweise * faktor }, b.gelesen);
  }
  const lastZeilen = reihen.map((x) => ({ text: `${fn(x.fid)}: +${x.dazu}` + (x.heute === null ? ` (heute ${WAS_WAERE_TEXT.nicht_gelesen})` : ` → ${x.zusammen} (heute ${x.heute})`) }));
  const listen = [{ art: "last", titel: KOMPLETT_TEXT.liste_last, zeilen: lastZeilen },
    { art: "tage", titel: faktor > 1 ? KOMPLETT_TEXT.liste_tage_einer : KOMPLETT_TEXT.liste_tage, zeilen: a.tage }];
  if (a.blockiert.length) listen.push({ art: "blockiert", titel: KOMPLETT_TEXT.liste_blockiert, zeilen: a.blockiert });
  return { gueltig: true, satz, listen, zeilen: lastZeilen, nichtGelesen, dauerText: d.text(), am, ende: a.ende, engpass: eng ? eng.fid : null,
    summe, reihen, ablaeufe: a.ablaeufe, schritteJeStart: mitKap ? null : a.schritte,
    blockiert: { zeitweise: a.zeitweise * faktor, dauerhaft: a.dauerhaft * faktor, wartend: a.wartend * faktor }, gekappt: a.gekappt };
}

// ------------------------------------------------------------
//  ① JEMAND FÄLLT AUS — dossiers en cours ET étapes suivies par le moteur
// ------------------------------------------------------------

/**
 * Les étapes OUVERTES que le moteur suit (verlauf de netz_zwilling_verlauf, déjà lu par le client), hors celles nées d'un
 * dossier (déjà dans `laufend`) : une par (Ablauf, anlass), la plus petite étape ouverte, suivie des étapes du modèle.
 * → [{ kette, lage, motor: true }] ; null = verlauf non lu (erreur, forme inconnue).
 */
export function motorLaeufe(verlauf, modelle = []) {
  if (!istObj(verlauf) || verlauf.fehler !== undefined || !Array.isArray(verlauf.vorgaenge)) return null;
  const offen = new Map();
  for (const v of verlauf.vorgaenge) {
    if (!istObj(v) || v.stand !== "offen" || v.herkunft === "dossier" || !text(v.ablauf_id)) continue;
    const nr = Number(v.nr);
    if (!Number.isInteger(nr) || nr < 1) continue;
    const k = `${text(v.ablauf_id)}|${text(v.anlass)}`;
    const alt = offen.get(k);
    if (!alt || nr < alt.nr) offen.set(k, { ablauf_id: text(v.ablauf_id), anlass: text(v.anlass), nr, funktion_id: text(v.funktion_id), frist: text(v.frist).slice(0, 10) });
  }
  const modell = new Map(liste(modelle).filter((m) => m.id && !m.archiviert && !m.archiviert_am).map((m) => [m.id, m]));
  return [...offen.values()]
    .sort((a, b) => (a.frist || "9999").localeCompare(b.frist || "9999") || a.ablauf_id.localeCompare(b.ablauf_id) || a.nr - b.nr || a.anlass.localeCompare(b.anlass))
    .map((v, i) => {
      const m = modell.get(v.ablauf_id);
      const schritte = m ? liste(m.schritte).filter((s) => Number(s.nr) >= v.nr).sort((a, b) => Number(a.nr) - Number(b.nr)) : [];
      const erster = schritte.find((s) => Number(s.nr) === v.nr);
      const lage = [{ nr: v.nr, funktion_id: v.funktion_id || (erster && erster.funktion_id) || "", titel: text(erster && erster.titel),
        frist_werktage: erster ? erster.frist_werktage : 0, stand: "offen", aufgabe: { deadline: v.frist || null } },
      ...schritte.filter((s) => Number(s.nr) > v.nr).map((s) => ({ nr: Number(s.nr), funktion_id: s.funktion_id, titel: text(s.titel), frist_werktage: s.frist_werktage, stand: "wartet" }))];
      return { kette: { id: `motor:${i}`, kontext: { folge: { modell: { id: v.ablauf_id, name: m ? m.name : "" } } } }, lage, motor: true };
    });
}

/** La file d'une fonction plafonnée (`kapazitaet`), partagée par tous les dossiers d'un calcul ; sans plafond : le jour tel quel. */
function platzGeber(kapazitaet) {
  if (!istObj(kapazitaet)) return null;
  const belegt = new Map();
  return (fid, tag) => {
    const n = Math.floor(Number(kapazitaet[fid]));
    if (!Number.isFinite(n) || n < 1) return tag;
    let t = tag;
    for (let i = 0; i < 400 && (belegt.get(`${fid}|${t}`) || 0) >= n; i += 1) t = werktagePlus(t, 1);
    belegt.set(`${fid}|${t}`, (belegt.get(`${fid}|${t}`) || 0) + 1);
    return t;
  };
}

/** Le plan restant d'un dossier (jours ouvrés RP), étape par étape, jugé par `pruefer` ; `ausFid` : la fonction absente. */
function planKomplett(zeilen, heute, pruefer, dauer, ablaufId, ausFid, platz) {
  const i0 = zeilen.findIndex((z) => !FERTIG.has(z.stand));
  if (i0 < 0) return null;
  let d = werktagePlus(heute, 0);
  const betroffen = []; const blockiert = [];
  for (let i = i0; i < zeilen.length; i += 1) {
    const s = zeilen[i];
    if (i > i0 && FERTIG.has(s.stand)) continue;
    const frist = dauer(s, ablaufId);
    let beginn = d;
    const termin = i === i0 ? text(s.aufgabe && s.aufgabe.deadline).slice(0, 10) : "";
    let faellig = TAG.test(termin) && termin >= heute ? werktagePlus(termin, 0) : werktagePlus(beginn, frist);
    const v = pruefer(s.funktion_id, beginn, faellig);
    const eintrag = { nr: s.nr, titel: text(s.titel), funktion_id: s.funktion_id };
    if (!v.ab) {
      blockiert.push({ ...eintrag, grund: v.grund || "unbesetzt", bis: null });
      for (const w of zeilen.slice(i + 1)) if (!FERTIG.has(w.stand)) blockiert.push({ nr: w.nr, titel: text(w.titel), funktion_id: w.funktion_id, grund: "wartet", bis: null });
      return { ende: null, betroffen, blockiert };
    }
    const amAusfall = s.funktion_id === ausFid && v.grund === "ausfall";
    if (v.ab > beginn) {
      if (amAusfall) betroffen.push({ ...eintrag, art: "wartet", bis: v.ab });
      blockiert.push({ ...eintrag, grund: v.grund || "ausfall", ab: beginn, bis: v.ab });
      beginn = v.ab;
      faellig = werktagePlus(beginn, frist);
    } else if (amAusfall) betroffen.push({ ...eintrag, art: "vertreten" });
    if (platz) { const p = platz(s.funktion_id, beginn); if (p > beginn) { beginn = p; faellig = werktagePlus(beginn, frist); } }
    d = faellig;
  }
  return { ende: d, betroffen, blockiert };
}

/**
 * Une fonction manque de J+abTag pendant `tage` jours : les dossiers en cours ET les étapes suivies par le moteur (`motor` : le
 * verlauf lu au clic ; undefined = pas demandé, null = illisible → « nicht gelesen »). → le format de ausfallSzenario, plus
 * `listen`, `dauerText`, `blockiert` (dauerhaft / zeitweise / wartend) et `motorSchritte`.
 */
export function ausfallKomplett({ modelle = null, funktionen = null, laufend = null, motor = null, zuordnungen = null, funktionId, abTag = 0,
  tage = 10, heute, messung = undefined, dauerModus = "frist", kapazitaet = null } = {}) {
  const aus = ausfallLesen({ funktionId, abTag, tage, heute, zuordnungen });
  if (!aus) return { gueltig: false, grund: "eingabe" };
  const d = dauerQuelle({ modus: dauerModus, messung });
  const fnMap = namen(funktionen);
  const fn = (id) => fnMap.get(id) || id;
  const motorListe = motorLaeufe(motor, modelle);
  const nichtGelesen = [];
  if (!Array.isArray(laufend)) nichtGelesen.push("laufende Abläufe");
  if (motorListe === null) nichtGelesen.push("vom Netz verfolgte Schritte");
  if (aus.vertretung === null) nichtGelesen.push("Vertretungen");
  const mit = besetzungPruefer({ zuordnungen, funktionen, ausfall: aus });
  const ohne = besetzungPruefer({ zuordnungen, funktionen });
  if (!mit.gelesen && aus.vertretung !== null) nichtGelesen.push("Besetzung");
  const platzMit = platzGeber(kapazitaet); const platzOhne = platzGeber(kapazitaet);

  const quellen = [...liste(laufend).map((x) => ({ ...x, motor: false })), ...(motorListe || [])];
  const zeilen = []; const gesperrt = [];
  let schritte = 0; let ablaeufe = 0; let ende = null; let gezaehlt = 0; let gekappt = false; let offenOhneEnde = 0;
  let motorSchritte = 0; let dauerhaft = 0; let wartend = 0; let zeitweise = 0;
  for (const { kette, lage, motor: vomMotor } of quellen) {
    if (!kette || kette.abgebrochen) continue;
    const rest = WAS_WAERE_MAX_SCHRITTE - gezaehlt;
    if (rest <= 0) { gekappt = true; break; }
    const teil = liste(lage).slice(0, rest);
    if (teil.length < liste(lage).length) gekappt = true;
    gezaehlt += teil.length;
    const modellId = text(kette.kontext && kette.kontext.folge && kette.kontext.folge.modell && kette.kontext.folge.modell.id);
    const o = planKomplett(teil, heute, ohne.pruefer, d.dauer, modellId, null, platzOhne);
    const p = planKomplett(teil, heute, mit.pruefer, d.dauer, modellId, aus.funktion, platzMit);
    if (!o || !p) continue;
    const name = (text(kette.kontext && kette.kontext.folge && kette.kontext.folge.modell && kette.kontext.folge.modell.name) || "ein Ablauf")
      + (vomMotor ? " (vom Netz verfolgt)" : "");
    for (const b of p.blockiert) {
      if (b.funktion_id === aus.funktion && b.grund === "ausfall") continue;   // la fonction absente : dite dans « betroffen »
      if (b.grund === "wartet") wartend += 1; else if (b.bis) zeitweise += 1; else dauerhaft += 1;
      gesperrt.push({ text: `${fn(b.funktion_id)}: ${b.titel || `Schritt ${b.nr}`} (${name}) — `
        + (b.grund === "wartet" ? "wartet auf einen blockierten Schritt"
          : b.bis ? `kann erst am ${kurzDatum(b.bis)} beginnen (${GRUND_TEXT[b.grund] || GRUND_TEXT.unbesetzt})` : `blockiert: ${GRUND_TEXT[b.grund] || GRUND_TEXT.unbesetzt}`) });
    }
    if (!p.betroffen.length) continue;
    schritte += p.betroffen.length; ablaeufe += 1;
    if (vomMotor) motorSchritte += p.betroffen.length;
    if (p.ende === null) offenOhneEnde += 1;
    else if (!ende || p.ende > ende) ende = p.ende;
    const was = p.betroffen.map((b) => b.titel || `Schritt ${b.nr}`).join(", ");
    const endeText = (x) => (x === null ? "kein Ende (blockiert)" : kurzDatum(x));
    const alleVertreten = p.betroffen.every((b) => b.art === "vertreten");
    zeilen.push({ text: alleVertreten && p.ende === o.ende ? `${name}: ${was} — die Vertretung übernimmt, Ende bleibt ${endeText(o.ende)}`
      : `${name}: ${was} — Ende ${endeText(o.ende)} → ${endeText(p.ende)}` });
  }
  const wirkung = Array.isArray(modelle) && modelle.length ? ausfallWirkung(netzBauen({ ablaeufe: modelle.map((m) => (m && Array.isArray(m.schritte)
    ? { ...m, schritte: m.schritte.map((s) => (s ? { ...s, frist_werktage: fristBegrenzt(s.frist_werktage) } : s)) } : m)) }), aus.funktion) : null;
  if (!wirkung) nichtGelesen.push("Abläufe");
  const modelleMit = wirkung ? wirkung.betroffen.length : null;
  if (!d.gelesen) nichtGelesen.push("Messung");

  const f = fn(aus.funktion);
  const zeit = aus.dauer === 1 ? "einen Tag" : `${aus.dauer} Tage`;
  const zeitraum = `vom ${kurzDatum(aus.von)} bis ${kurzDatum(aus.bis)}`;
  const nachMotor = motorSchritte ? `, davon ${motorSchritte} vom Netz verfolgt` : "";
  let satz;
  if (!Array.isArray(laufend) && motorListe === null) satz = `Wenn ${f} ${zeit} fehlt: die laufenden Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`;
  else if (!schritte) satz = `Wenn ${f} ${zeitraum} fehlt, bleibt in den ${Array.isArray(laufend) ? "laufenden Abläufen" : "vom Netz verfolgten Schritten"} nichts liegen.`;
  else if (aus.gedeckt) satz = `Wenn ${f} ${zeitraum} fehlt, übernimmt die Vertretung ${mehrzahl(schritte, "Schritt", "Schritte")} in ${mehrzahl(ablaeufe, "Ablauf", "Abläufen")}${nachMotor}.`;
  else satz = `Wenn ${f} ${zeitraum} fehlt, ${schritte === 1 ? "bleibt" : "bleiben"} ${mehrzahl(schritte, "Schritt", "Schritte")} in ${mehrzahl(ablaeufe, "Ablauf", "Abläufen")} liegen${nachMotor}; `
    + (ende ? `spätestes Ende: ${kurzDatum(ende)}` : "kein Ende absehbar.") + (offenOhneEnde && ende ? ` (${mehrzahl(offenOhneEnde, "Ablauf", "Abläufe")} ohne Ende).` : "");
  if (mit.gelesen) {
    const n = dauerhaft + zeitweise + wartend;
    satz += n ? ` Außerdem ${n === 1 ? "ist" : "sind"} ${mehrzahl(n, "weiterer Schritt", "weitere Schritte")} ohne Besetzung gesperrt.` : "";
  } else satz += ` Weitere gesperrte Schritte: ${WAS_WAERE_TEXT.nicht_gelesen} (Besetzung).`;
  const zusatz = [];
  zusatz.push({ text: aus.vertretung === null ? `Vertretung: ${WAS_WAERE_TEXT.nicht_gelesen}`
    : aus.vertretung > 0 ? `Vertretung für ${f}: ja (${aus.vertretung})` : `Vertretung für ${f}: keine eingetragen` });
  if (modelleMit !== null) zusatz.push({ text: `${mehrzahl(modelleMit, "Ablauf hat", "Abläufe haben")} einen Schritt bei ${f} (auch künftige Starts warten dann).` });
  if (motorListe === null) zusatz.push({ text: `Vom Netz verfolgte Schritte: ${WAS_WAERE_TEXT.nicht_gelesen}` });
  else zusatz.push({ text: `Vom Netz verfolgte Schritte: ${motorListe.length} offen (ohne die aus laufenden Abläufen)` });
  if (!mit.gelesen) gesperrt.unshift({ text: `Besetzung (Haupt / Vertretung): ${WAS_WAERE_TEXT.nicht_gelesen} — gesperrte Schritte unbekannt` });
  const listen = [];
  if (zeilen.length) listen.push({ art: "betroffen", titel: KOMPLETT_TEXT.liste_betroffen, zeilen });
  if (gesperrt.length) listen.push({ art: "blockiert", titel: KOMPLETT_TEXT.liste_blockiert, zeilen: gesperrt });
  listen.push({ art: "ausserdem", titel: KOMPLETT_TEXT.liste_ausserdem, zeilen: zusatz });
  return { gueltig: true, satz, listen, zeilen: [...zeilen, ...zusatz], nichtGelesen, dauerText: d.text(), von: aus.von, bis: aus.bis, ende, schritte,
    ablaeufe, gedeckt: aus.gedeckt, vertretung: aus.vertretung, modelleMit, gekappt, gelesen: gezaehlt, motorSchritte,
    motorOffen: motorListe === null ? null : motorListe.length, blockiert: { dauerhaft, zeitweise, wartend } };
}
