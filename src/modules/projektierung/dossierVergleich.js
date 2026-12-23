// ============================================================
//  PROJEKTIERUNG · COMPARER DEUX VERSIONS, OU DEUX LECTURES (calcul pur)
//
//  Deux états d'un même Sicherungsplan se lisent côte à côte : deux versions
//  d'un dossier (`versionLesen` de dossier.js rend la version contrôlée
//  gardée), ou deux lectures du plan (l'ancien dossier et le neuf). Ce fichier
//  dit ce qui a changé, en quatre parts :
//    · le plan lu        voies, mesures, vitesses, km, validité, Abschnitt 1, textes ;
//    · les saisies       ce que le planificateur a posé sur une voie ;
//    · les réglages      paramètres de règle et données du chantier ;
//    · le résultat       Annäherungsstrecken, Warngeber, feuilles, tableau 3.1,
//                        Feste Absperrung, alertes apparues ou disparues.
//  Chaque ligne porte ses morceaux (quoi, où, avant, après) ET une phrase
//  allemande courte prête à afficher (`text`). Les mots viennent de
//  hinweisTextDossier.js ; rien n'est calculé ici que la différence.
//
//  Un calcul contrôlé est figé (`planVon`) : comparer une version contrôlée à
//  la version en cours compare bien ce qui a été contrôlé à ce qui se calcule
//  aujourd'hui.
//
//  Banc : __tests__/dossierVergleich.test.js
// ============================================================
import { KORREKTUR_FELDER, gleicherWert, hinweisSchluessel, planVon } from "./dossier.js";
import { PARAMETER } from "./regelwerk.js";
import { PARAMETER_WEITERE } from "./weitereProjektierungen.js";
import { kmText } from "./schema.js";
import { hinweisText } from "./hinweisText.js";
import { ANGABE_WORT, DOSSIER_TEXT, JA_NEIN_WORT, PARAMETER_WORT, TEIL_WORT, VERGLEICH_WORT as W, WAHL_WORT } from "./hinweisTextDossier.js";

export const BEREICH = Object.freeze({ PLAN: "plan", EINGABEN: "eingaben", OPTIONEN: "optionen", ERGEBNIS: "ergebnis" });
const BEREICH_FOLGE = [BEREICH.PLAN, BEREICH.EINGABEN, BEREICH.OPTIONEN, BEREICH.ERGEBNIS];
export const LEER = "—";
const TEXT_MAX = 140;

// ── Une valeur, telle qu'elle se lit ─────────────────────────────────────

const zahl = (x) => String(x).replace(".", ",");
const mit = (x, einheit) => (x == null || x === "" ? LEER : einheit ? `${typeof x === "number" ? zahl(x) : x} ${einheit}` : typeof x === "number" ? zahl(x) : String(x));
const km = (x) => (typeof x === "number" && Number.isFinite(x) ? `km ${kmText(x)}` : LEER);
const jaNein = (x) => (x === true ? JA_NEIN_WORT.ja : x === false ? JA_NEIN_WORT.nein : LEER);
const zeitpunkt = (z) => (z && z.datum ? `${z.datum}${z.uhrzeit ? ` ${z.uhrzeit}` : ""}` : LEER);
const kurz = (t) => { const s = String(t ?? "").trim(); return !s ? LEER : s.length > TEXT_MAX ? `${s.slice(0, TEXT_MAX - 1)}…` : s; };
const istKmTeil = (k) => /km/i.test(k);

/** Une valeur de réglage en clair : nombre, oui/non, choix, liste, ou objet à sous-champs. */
export function wertText(v, einheit, schluessel = "") {
  if (v == null || v === "") return LEER;
  if (typeof v === "boolean") return jaNein(v);
  if (typeof v === "number") return istKmTeil(schluessel) ? km(v) : mit(v, einheit);
  if (typeof v === "string") return kurz(WAHL_WORT[v] || v);
  if (Array.isArray(v)) return v.length ? v.map((x) => wertText(x)).join("; ") : LEER;
  const teile = Object.keys(v).filter((k) => v[k] != null).map((k) => {
    const wort = TEIL_WORT[k] || k;
    return typeof v[k] === "number" && istKmTeil(k) ? `${wort} ${kmText(v[k])}` : `${wort} ${wertText(v[k], undefined, k)}`;
  });
  return teile.length ? teile.join(", ") : LEER;
}

/** « ngl1 » → « Nachbargleis 1 ». */
export function gleisBezug(schluessel) {
  const k = String(schluessel || "");
  for (const art of ["agl", "ngl"]) if (k.startsWith(art)) return `${W.gleis[art]} ${k.slice(art.length)}`;
  return k;
}

// ── Une ligne de différence ──────────────────────────────────────────────

/** Avant et après en clair → une ligne et sa phrase. Deux valeurs égales : pas de ligne. */
function zeile(bereich, code, was, alt, neu, bezug = "") {
  const a = alt == null || alt === "" ? LEER : String(alt);
  const n = neu == null || neu === "" ? LEER : String(neu);
  if (a === n) return null;
  const kopf = bezug ? `${bezug}: ${was}` : was;
  const text = a === LEER ? `${kopf} ${W.neu}: ${n}.` : n === LEER ? `${kopf} ${W.entfaellt} ${a}.` : `${kopf} ${W.geaendert} ${a} ${W.auf} ${n}.`;
  return { bereich, code, bezug, was, alt: a, neu: n, text };
}
/** Un fait sans « avant → après » : une voie, une feuille ou une alerte apparue ou disparue. */
function ereignis(bereich, code, was, wert, bezug = "", weg = false, mehr = {}) {
  const w = wert == null || wert === "" ? "" : String(wert);
  const ziel = [bezug, w].filter(Boolean).join(" · ");
  return { bereich, code, bezug, was, alt: weg ? w || LEER : LEER, neu: weg ? LEER : w || LEER, text: ziel ? `${was}: ${ziel}.` : `${was}.`, ...mehr };
}
const ohneLeere = (liste) => liste.filter(Boolean);

// ── Le plan lu ───────────────────────────────────────────────────────────

const gleisKey = (g) => `${g.art}${g.nr}`;
const unterText = (u) => { const an = Object.keys(u || {}).filter((k) => u[k]); return an.length ? an.sort().join(", ") : LEER; };
const maschinenText = (liste) => ((liste || []).length ? liste.map((x) => `${x.anzahl} ${x.maschine} ${x.dbA ?? "–"} dB(A)`).join("; ") : LEER);

/** Ce qui a changé entre deux plans lus (les objets de `siplaModell`). */
export function modellVergleich(alt, neu) {
  const P = BEREICH.PLAN;
  const a = alt || {};
  const n = neu || {};
  const ak = a.kopf || {};
  const nk = n.kopf || {};
  const zeilen = [
    zeile(P, "betra", W.betra, ak.betra, nk.betra),
    zeile(P, "in_kraft", W.inKraft, zeitpunkt(ak.inKraft), zeitpunkt(nk.inKraft)),
    zeile(P, "ausser_kraft", W.ausserKraft, zeitpunkt(ak.ausserKraft), zeitpunkt(nk.ausserKraft)),
    zeile(P, "ausgabe", W.ausgabe, ak.ausgabe, nk.ausgabe),
    zeile(P, "sicherungsunternehmen", W.sicherungsunternehmen, kurz(a.sicherungsunternehmen), kurz(n.sicherungsunternehmen)),
  ];

  const ag = a.gleise || [];
  const ng = n.gleise || [];
  const folge = [...ag.map(gleisKey), ...ng.map(gleisKey).filter((k) => !ag.some((g) => gleisKey(g) === k))];
  for (const k of folge) {
    const x = ag.find((g) => gleisKey(g) === k);
    const y = ng.find((g) => gleisKey(g) === k);
    const bezug = gleisBezug(k);
    if (!x) { zeilen.push(ereignis(P, "gleis_neu", W.gleisNeu, y.name, bezug)); continue; }
    if (!y) { zeilen.push(ereignis(P, "gleis_weg", W.gleisWeg, x.name, bezug, true)); continue; }
    zeilen.push(
      zeile(P, "gleis_name", W.gleisName, kurz(x.name), kurz(y.name), bezug),
      zeile(P, "km_von", W.kmVon, km(x.kmVon), km(y.kmVon), bezug),
      zeile(P, "km_bis", W.kmBis, km(x.kmBis), km(y.kmBis), bezug),
      zeile(P, "massnahme", W.massnahme, x.massnahme, y.massnahme, bezug),
      zeile(P, "unter", W.unter, unterText({ ...x.unter, ...x.gelegentlich }), unterText({ ...y.unter, ...y.gelegentlich }), bezug),
      zeile(P, "v_zul", W.vZulKmh, mit(x.vZulKmh, "km/h"), mit(y.vZulKmh, "km/h"), bezug),
      zeile(P, "v_arbeit", W.vArbeitKmh, mit(x.vArbeitKmh, "km/h"), mit(y.vArbeitKmh, "km/h"), bezug),
      zeile(P, "fahrten", W.fahrten, jaNein(x.fahrten), jaNein(y.fahrten), bezug),
      // Lecture élargie (17.11.2026) : deux plans lus sans elle ne portent pas ces champs — pas de ligne.
      zeile(P, "gleisabstand", W.gleisabstand, mit(x.gleisabstandM, "m"), mit(y.gleisabstandM, "m"), bezug),
      zeile(P, "seitlicher_gleisbereich", W.seitlicherGleisbereich, mit(x.seitlicherGleisbereichM, "m"), mit(y.seitlicherGleisbereichM, "m"), bezug),
      zeile(P, "fa_reduzierung", W.faReduzierung, jaNein(x.faMitReduzierung), jaNein(y.faMitReduzierung), bezug),
    );
  }

  const aa = a.abschnitte1 || [];
  const na = n.abschnitte1 || [];
  for (let i = 0; i < Math.max(aa.length, na.length); i += 1) {
    const x = aa[i] || {};
    const y = na[i] || {};
    const bezug = Math.max(aa.length, na.length) > 1 ? `${W.abschnitt1} (${i + 1})` : W.abschnitt1;
    zeilen.push(
      zeile(P, "ort", W.ort, wertText(x.ort), wertText(y.ort), bezug),
      zeile(P, "betriebsstelle", W.betriebsstelle, kurz(x.betriebsstelle), kurz(y.betriebsstelle), bezug),
      zeile(P, "strecke", W.strecke, kurz(x.strecke), kurz(y.strecke), bezug),
      zeile(P, "arbeitsstelle_km_von", W.arbeitsstelleKmVon, km(x.kmVon), km(y.kmVon), bezug),
      zeile(P, "arbeitsstelle_km_bis", W.arbeitsstelleKmBis, km(x.kmBis), km(y.kmBis), bezug),
      zeile(P, "arbeitsstelle_art", W.arbeitsstelleArt, wertText(x.art), wertText(y.art), bezug),
      zeile(P, "arbeitsstelle_laenge", W.arbeitsstelleLaenge, mit(x.laengeM, "m"), mit(y.laengeM, "m"), bezug),
      zeile(P, "beschaeftigte", W.beschaeftigte, x.beschaeftigte, y.beschaeftigte, bezug),
      zeile(P, "raeumzeit_text", W.raeumzeitText, kurz(x.raeumzeitText), kurz(y.raeumzeitText), bezug),
      zeile(P, "maschinen", W.maschinen, maschinenText(x.maschinen), maschinenText(y.maschinen), bezug),
    );
  }

  const at = a.texte || {};
  const nt = n.texte || {};
  for (const k of [...new Set([...Object.keys(at), ...Object.keys(nt)])].sort((p, q) => Number(p) - Number(q))) {
    zeilen.push(zeile(P, "text", `${W.text} ${k}`, kurz(at[k]), kurz(nt[k])));
  }
  zeilen.push(zeile(P, "anlagen", W.anlagen, (a.anlagen || []).length, (n.anlagen || []).length));
  return ohneLeere(zeilen);
}

// ── Les saisies ──────────────────────────────────────────────────────────

const FELD = Object.freeze({
  vArbeitKmh: [W.vArbeitKmh, "km/h"], vZulKmh: [W.vZulKmh, "km/h"], kmVon: [W.kmVon, null], kmBis: [W.kmBis, null],
  massnahme: [W.massnahme, null], raeumzeitS: [W.raeumzeitS, "s"],
});
const saisie = (feld, k) => (k && k.wert != null ? (feld === "kmVon" || feld === "kmBis" ? km(k.wert) : mit(k.wert, (FELD[feld] || [])[1])) : LEER);

/** Ce qui a changé dans les valeurs saisies voie par voie (`dossier.korrekturen`). */
export function eingabenVergleich(alt, neu) {
  const a = alt || {};
  const n = neu || {};
  const zeilen = [];
  for (const gleis of [...new Set([...Object.keys(a), ...Object.keys(n)])].sort()) {
    for (const feld of KORREKTUR_FELDER) {
      zeilen.push(zeile(BEREICH.EINGABEN, `eingabe_${feld}`, `${W.eingabe} ${(FELD[feld] || [feld])[0]}`, saisie(feld, (a[gleis] || {})[feld]), saisie(feld, (n[gleis] || {})[feld]), gleisBezug(gleis)));
    }
  }
  return ohneLeere(zeilen);
}

// ── Les réglages ─────────────────────────────────────────────────────────

const parameter = (feld) => (Object.hasOwn(PARAMETER, feld) && PARAMETER[feld]) || (Object.hasOwn(PARAMETER_WEITERE, feld) && PARAMETER_WEITERE[feld]) || null;
export const optionWort = (feld) => PARAMETER_WORT[feld] || ANGABE_WORT[feld] || feld;
/** Les réglages rangés par voie : une ligne par voie, pas un bloc illisible. */
const JE_GLEIS = new Set(["gleisWerte", "sperrung"]);

/** Ce qui a changé dans les réglages (`dossier.optionen`, ou deux couches de la maison). */
export function optionenVergleich(alt, neu) {
  const O = BEREICH.OPTIONEN;
  const a = alt || {};
  const n = neu || {};
  const zeilen = [];
  for (const feld of [...new Set([...Object.keys(a), ...Object.keys(n)])].sort()) {
    if (gleicherWert(a[feld] ?? null, n[feld] ?? null)) continue;
    const einheit = (parameter(feld) || {}).einheit;
    if (JE_GLEIS.has(feld)) {
      const x = a[feld] || {};
      const y = n[feld] || {};
      for (const gleis of [...new Set([...Object.keys(x), ...Object.keys(y)])].sort()) {
        zeilen.push(zeile(O, `option_${feld}`, optionWort(feld), wertText(x[gleis]), wertText(y[gleis]), gleisBezug(gleis)));
      }
    } else zeilen.push(zeile(O, `option_${feld}`, optionWort(feld), wertText(a[feld], einheit, feld), wertText(n[feld], einheit, feld)));
  }
  return ohneLeere(zeilen);
}

// ── Le résultat calculé ──────────────────────────────────────────────────

/** Une clef par feuille : les voies dont elle avertit ; deux feuilles pour les mêmes voies se numérotent. */
function blattKeys(blaetter) {
  const gesehen = {};
  return (blaetter || []).map((b) => {
    const basis = (b.schutzgleise || []).join(" / ") || WAHL_WORT[b.blattArt] || W.blatt;
    gesehen[basis] = (gesehen[basis] || 0) + 1;
    return gesehen[basis] > 1 ? `${basis} (${gesehen[basis]})` : basis;
  });
}
const warngeberSumme = (plan) => (plan.blaetter || []).reduce((s, b) => s + (b.warngeber ? b.warngeber.gesamt : 0), 0);
const REIHEN_31 = [["sperrung", W.sperrung, null], ["festeAbsperrung", W.festeAbsperrung, null], ["raeumzeit", W.raeumzeit, "s"], ["zuschlag", W.zuschlag, "s"],
  ["frist", W.frist, "s"], ["annaeherungsstrecke", W.annaeherungsstrecke, "m"], ["signal", W.signal, null], ["arbeitsunterbrechung", W.arbeitsunterbrechung, null]];
const zelle31 = (v, einheit) => (v == null ? LEER : typeof v === "number" ? mit(v, einheit) : String(v));
const hinweisBezug = (h) => [h.gleis ? gleisBezug(h.gleis) : null, h.name || null].filter(Boolean).join(" · ");

/** Ce qui a changé entre deux calculs (les objets de `planen`, ou un calcul figé). */
export function ergebnisVergleich(alt, neu) {
  const E = BEREICH.ERGEBNIS;
  const a = alt || {};
  const n = neu || {};
  const ab = a.blaetter || [];
  const nb = n.blaetter || [];
  const zeilen = [
    zeile(E, "projektierung_noetig", W.projektierungNoetig, jaNein(Boolean(a.projektierungNoetig)), jaNein(Boolean(n.projektierungNoetig))),
    zeile(E, "blaetter_anzahl", W.blaetterAnzahl, ab.length, nb.length),
    zeile(E, "warngeber_summe", W.warngeberSumme, warngeberSumme(a), warngeberSumme(n)),
  ];

  const aKeys = blattKeys(ab);
  const nKeys = blattKeys(nb);
  for (const k of [...aKeys, ...nKeys.filter((x) => !aKeys.includes(x))]) {
    const x = ab[aKeys.indexOf(k)];
    const y = nb[nKeys.indexOf(k)];
    const bezug = `${W.blatt} ${k}`;
    if (!x) { zeilen.push(ereignis(E, "blatt_neu", W.blattNeu, k)); continue; }
    if (!y) { zeilen.push(ereignis(E, "blatt_weg", W.blattWeg, k, "", true)); continue; }
    zeilen.push(
      zeile(E, "blatt_art", W.blattArt, wertText(x.blattArt), wertText(y.blattArt), bezug),
      zeile(E, "as_links", W.asLinks, mit(x.links && x.links.annaeherungsstreckeM, "m"), mit(y.links && y.links.annaeherungsstreckeM, "m"), bezug),
      zeile(E, "as_rechts", W.asRechts, mit(x.rechts && x.rechts.annaeherungsstreckeM, "m"), mit(y.rechts && y.rechts.annaeherungsstreckeM, "m"), bezug),
      zeile(E, "beginn_links", W.beginnLinks, km(x.links && x.links.beginnKm), km(y.links && y.links.beginnKm), bezug),
      zeile(E, "beginn_rechts", W.beginnRechts, km(x.rechts && x.rechts.beginnKm), km(y.rechts && y.rechts.beginnKm), bezug),
      zeile(E, "ausdehnung", W.ausdehnung, mit(x.ausdehnungM, "m"), mit(y.ausdehnungM, "m"), bezug),
      zeile(E, "raeumzeit", W.raeumzeit, mit(x.raeumzeitS, "s"), mit(y.raeumzeitS, "s"), bezug),
      zeile(E, "zuschlag", W.zuschlag, mit(x.zuschlagS, "s"), mit(y.zuschlagS, "s"), bezug),
      zeile(E, "frist", W.frist, mit(x.fristS, "s"), mit(y.fristS, "s"), bezug),
      zeile(E, "warngeber", W.warngeber, x.warngeber ? x.warngeber.gesamt : null, y.warngeber ? y.warngeber.gesamt : null, bezug),
      zeile(E, "warngeber_je_richtung", W.warngeberJeRichtung, x.warngeber ? x.warngeber.jeRichtung : null, y.warngeber ? y.warngeber.jeRichtung : null, bezug),
      zeile(E, "einschaltung", W.einschaltung, wertText(x.einschaltArt), wertText(y.einschaltArt), bezug),
    );
  }

  const a31 = a.tabelle31 || [];
  const n31 = n.tabelle31 || [];
  for (const gleis of [...new Set([...a31, ...n31].map((s) => s.gleis))]) {
    const x = a31.find((s) => s.gleis === gleis);
    const y = n31.find((s) => s.gleis === gleis);
    if (!x || !y) continue; // la voie apparue ou disparue est déjà dite dans le plan lu
    for (const [feld, wort, einheit] of REIHEN_31) zeilen.push(zeile(E, `tabelle31_${feld}`, wort, zelle31(x[feld], einheit), zelle31(y[feld], einheit), `${W.tabelle31}, ${gleisBezug(gleis)}`));
  }

  const afa = a.festeAbsperrungen || [];
  const nfa = n.festeAbsperrungen || [];
  for (const gleis of [...new Set([...afa, ...nfa].map((f) => f.gleis))]) {
    const x = afa.find((f) => f.gleis === gleis) || {};
    const y = nfa.find((f) => f.gleis === gleis) || {};
    zeilen.push(
      zeile(E, "fa_laenge", W.faLaenge, mit(x.gesamtM, "m"), mit(y.gesamtM, "m"), gleisBezug(gleis)),
      zeile(E, "fa_elemente", W.faElemente, x.elemente, y.elemente, gleisBezug(gleis)),
    );
  }

  const ah = new Map((a.hinweise || []).map((h) => [hinweisSchluessel(h), h]));
  const nh = new Map((n.hinweise || []).map((h) => [hinweisSchluessel(h), h]));
  const satz = (code) => DOSSIER_TEXT[code] || hinweisText(code);
  for (const [k, h] of nh) if (!ah.has(k)) zeilen.push(ereignis(E, "hinweis_neu", W.hinweisNeu, satz(h.code).replace(/\.$/, ""), hinweisBezug(h), false, { hinweisCode: h.code }));
  for (const [k, h] of ah) if (!nh.has(k)) zeilen.push(ereignis(E, "hinweis_weg", W.hinweisWeg, satz(h.code).replace(/\.$/, ""), hinweisBezug(h), true, { hinweisCode: h.code }));
  return ohneLeere(zeilen);
}

// ── Deux dossiers (ou deux versions d'un dossier) ────────────────────────

const stand = (d) => ({
  id: d.id || null, nummer: d.nummer || null, version: d.version ?? null, zustand: d.zustand || null, lesung: d.lesung || 1,
  datei: (d.datei && d.datei.name) || null, archiv: d.archiv === true,
});
const gruppiert = (zeilen) => BEREICH_FOLGE.map((bereich) => ({ bereich, titel: W.bereich[bereich], zeilen: zeilen.filter((z) => z.bereich === bereich) })).filter((g) => g.zeilen.length);

/**
 * Deux versions d'un dossier, ou les dossiers de deux lectures d'un plan.
 * @param {object} alt  l'état d'avant (un dossier, ou `versionLesen(…).dossier`)
 * @param {object} neu  l'état d'après
 * @param {{haus?:object}} [p]  les réglages de la maison, pour le calcul non figé
 * @returns {{gleich:boolean, anzahl:number, kopf:{alt:object,neu:object}, bereiche:Array<{bereich:string,titel:string,zeilen:Array}>, zeilen:Array}|{fehler:string}}
 */
export function dossierVergleich(alt, neu, { haus } = {}) {
  if (!alt || !neu || !alt.modell || !neu.modell) return { fehler: "vergleich_unvollstaendig" };
  const optionen = { haus: haus || {} };
  const zeilen = [
    ...ohneLeere([zeile(BEREICH.PLAN, "datei", W.datei, alt.datei && alt.datei.name, neu.datei && neu.datei.name)]),
    ...modellVergleich(alt.modell, neu.modell),
    ...eingabenVergleich(alt.korrekturen, neu.korrekturen),
    ...optionenVergleich(alt.optionen, neu.optionen),
    ...ergebnisVergleich(planVon(alt, optionen), planVon(neu, optionen)),
  ];
  return { gleich: zeilen.length === 0, anzahl: zeilen.length, kopf: { alt: stand(alt), neu: stand(neu) }, bereiche: gruppiert(zeilen), zeilen };
}

/** Deux lectures d'un plan sans dossier : seulement ce qui a changé dans le plan lu. */
export function lesungVergleich(altModell, neuModell) {
  if (!altModell || !neuModell) return { fehler: "vergleich_unvollstaendig" };
  const zeilen = modellVergleich(altModell, neuModell);
  return { gleich: zeilen.length === 0, anzahl: zeilen.length, bereiche: gruppiert(zeilen), zeilen };
}
