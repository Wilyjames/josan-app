// ============================================================
//  PROJEKTIERUNG · LIRE UNE BETRA AU FORMAT DE DB InfraGO (texte numéroté)
//
//  La Betra de DB InfraGO suit toujours le même plan :
//    en-tête   « Betra Nr. F 123456-26 », « In Kraft ab … », « Außer Kraft ab … »
//    2.1       Arbeitszeit        « vom … bis zum … »
//    2.2       Gleissperrungen    une entrée « 2.2.n <lieu, voie> », ses limites
//                                 (« zwischen … in km … und … »), ses périodes
//                                 (nuits, jours, « durchgehend », « Zugpausen »)
//    3.1.1     Langsamfahrstellen « von km … bis km … 478 m 40 km/h », puis les
//                                 Lf-Signale (signal, Kennziffer, km, côté)
//
//  Règle : ne rien deviner. Une date dont le jour de semaine écrit à côté ne
//  tombe pas juste, une période hors de la validité de la Betra, une ligne
//  qui porte deux valeurs (Berichtigung : l'ancienne barrée et la nouvelle
//  sortent côte à côte du PDF) ne sont PAS reprises : elles ressortent telles
//  quelles, avec leur raison, pour que le planificateur les saisisse.
//
//  Calcul pur, sans pdf.js : `betraDbLesen(zeilen)` reçoit des lignes de texte.
// ============================================================
import { isoDatum, uhrzeit } from "./betra.js";
import { lfStellenLesen } from "./betraLfLesen.js";

const D = "(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2,4})";
const WT = "(?:\\s*\\(([^)]{1,14})\\))?";
const Z = "(\\d{1,2}[:.]\\d\\d)\\s*Uhr";
const NACHT = "(\\d{1,2})\\.(?:(\\d{1,2})\\.)?\\s*\\/\\s*(\\d{1,2})\\.(\\d{1,2})\\.(\\d{2,4})";
const BIS = "\\s*(?:bis|–|-)\\s*(?:zum\\s*)?";

const RE_SPANNE = new RegExp(`(?:vom|von|ab|seit)\\s+${D}${WT}[,\\s]*(?:um\\s*)?${Z}${BIS}${D}${WT}[,\\s]*(?:um\\s*)?${Z}`, "i");
const RE_NAECHTE = new RegExp(`in den N[äa]chten\\s+(?:vom\\s+)?${NACHT}${WT}${BIS}${NACHT}${WT}`, "i");
const RE_NACHT = new RegExp(`in der Nacht\\s+(?:vom\\s+)?${NACHT}${WT}`, "i");
const RE_UHR = new RegExp(`(?:jeweils\\s+)?von\\s+${Z}${BIS}${Z}`, "i");
const RE_TAG = new RegExp(`${D}${WT}`, "g");
const RE_ARBEITSZEIT = /w[äa]hrend der (gesamten|[üu]brigen) Arbeitszeit/i;
const RE_DURCHGEHEND = /\bdurchgehend\b/i;
const RE_PAUSEN = /\b(?:Zug|Rangier)\s*-?\s*(?:–\s*)?(?:und\s+Rangier)?pausen\b/i;
const RE_GLEISE = /\bGleis(?:e|es)?\s+((?:[A-Za-z]{0,2}\d[0-9A-Za-z]*)(?:\s*(?:,|und|u\.|\/|\+)\s*(?:[A-Za-z]{0,2}\d[0-9A-Za-z]*))*)/g;
const RE_KM = /\bin\s+km\s+(\d{1,3}[,.]\d{1,3})/gi;
const RE_ZEITWERT = /\d{1,2}\.\d{1,2}\.\d{2,4}|\d{1,2}[:.]\d\d\s*Uhr/;
const RE_FUSS = /-\s*Seite\s+\d+\s+von\s+\d+\s*-/i;
const RE_STRICH = /^[-–—_=\s]{5,}$/;
const RE_KOPF = /^(\d{1,2}(?:\.\d{1,2}){0,3})\s+(\S.*)$/;

const TAG_KURZ = { mo: 1, di: 2, mi: 3, do: 4, fr: 5, sa: 6, so: 7 };
const zahl = (s) => Number(String(s).replace(",", "."));
const tagNr = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const wochentag = (iso) => ((tagNr(iso) + 3) % 7 + 7) % 7 + 1;
const danach = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
const iso = (t, mo, j) => isoDatum(`${Number(t)}.${Number(mo)}.${Number(j) < 100 ? 2000 + Number(j) : Number(j)}`);

/** « 16./17.02.2026 », « 28.02./01.03.2026 », « 31.12./01.01.2027 » → { von, bis } (bis = le lendemain), ou null. */
function nacht(t1, mo1, t2, mo2, j) {
  const bis = iso(t2, mo2, j);
  if (!bis) return null;
  let monat = mo1 != null ? Number(mo1) : Number(mo2); let jahr = Number(j) < 100 ? 2000 + Number(j) : Number(j);
  if (mo1 == null && Number(t1) > Number(t2)) monat -= 1;
  if (monat < 1) { monat = 12; jahr -= 1; } else if (mo1 != null && Number(mo1) > Number(mo2)) jahr -= 1;
  const von = iso(t1, monat, jahr);
  return von && danach(von) === bis ? { von, bis } : null;
}

/** Le jour écrit entre parenthèses (« Mo », « Mo/Di ») tombe-t-il sur ces dates ? Rien d'écrit : oui. */
function tagePassen(klammer, daten) {
  if (!klammer) return true;
  const worte = klammer.toLowerCase().split(/[/\s,.-]+/).filter(Boolean);
  if (!worte.length || worte.some((w) => !(w.slice(0, 2) in TAG_KURZ))) return true;
  return worte.every((w, i) => !daten[i] || wochentag(daten[i]) === TAG_KURZ[w.slice(0, 2)]);
}

/** Le document suit-il le plan numéroté de DB InfraGO ? (Un Sicherungsplan porte aussi « In Kraft ab » : il n'en est pas un.) */
export function istDbBetra(zeilen) {
  if (zeilen.some((z) => /^2\.2\s+Dauer der Gleissperrungen/i.test(z))) return true;
  return zeilen.some((z) => /Betriebs- und Bauanweisung/i.test(z)) && zeilen.some((z) => /^In Kraft ab\b/i.test(z)) && zeilen.some((z) => /^Au(?:ß|ss)er Kraft ab\b/i.test(z));
}

/**
 * Lit une Betra au format DB InfraGO.
 * @param {string[]} roh  les lignes du texte (colonnes déjà jointes)
 * @returns {{betra:object, unklar:string[], hinweise:Array<{code:string}>, erkannt:number}}
 *   `betra` : seulement ce qui a été lu (pas de nummer : betraLesen.js le lit pour tous les formats).
 */
export function betraDbLesen(roh, { gestrichen = null, lfErweitert = false } = {}) {
  // Lecture élargie : « In Kraft ab So., 19.07.2026, 20:00 Uhr » — le jour de semaine écrit DEVANT la date se retire.
  const ohneTag = (z) => (lfErweitert && /^(?:In|Au(?:ß|ss)er)\s+Kraft ab\b/i.test(z) ? z.replace(/\bab\s+(?:Mo|Di|Mi|Do|Fr|Sa|So)\.?,?\s+(?=\d{1,2}\.\d{1,2}\.)/i, "ab ") : z);
  const zeilen = roh.filter((z) => !RE_FUSS.test(z) && !RE_STRICH.test(z)).map(ohneTag);
  const betra = { sperrungen: [], langsamfahrstellen: [] };
  const hinweise = []; const unklar = [];
  let erkannt = 0;
  const melde = (code, mehr = {}) => hinweise.push({ code, ...mehr });
  const zweifel = (zeile, code, mehr = {}) => { if (!unklar.includes(zeile)) unklar.push(zeile); melde(code, { text: zeile.slice(0, 160), ...mehr }); };

  // ---- En-tête -------------------------------------------------------
  const ber = zeilen.map((z) => /^Berichtigung\s+(\d{1,2})\b/i.exec(z)).find(Boolean);
  if (ber) { betra.berichtigung = Number(ber[1]); melde("betra_berichtigung", { nr: Number(ber[1]) }); }
  const kraft = (wort) => {
    const re = new RegExp(`^${wort}\\s+Kraft ab\\s*:?\\s*${D}[,\\s]*(?:um\\s*)?(?:${Z})?`, "i");
    // Berichtigung : l'ancienne valeur, barrée, a été retirée de la ligne ; la nouvelle est écrite seule, à la ligne suivante.
    const leer = new RegExp(`^${wort}\\s+Kraft ab\\s*:?\\s*$`, "i");
    const allein = new RegExp(`^${D}[,\\s]*(?:um\\s*)?(?:${Z})?\\s*(?:Uhr)?\\s*$`, "i");
    const funde = zeilen.map((z, i) => re.exec(z) || (leer.test(z) && zeilen[i + 1] ? allein.exec(zeilen[i + 1]) : null)).filter(Boolean)
      .map((m) => ({ datum: iso(m[1], m[2], m[3]), zeit: uhrzeit(m[4]) })).filter((f) => f.datum);
    const verschieden = [...new Set(funde.map((f) => JSON.stringify(f)))];
    if (verschieden.length > 1) melde("betra_geltung_mehrdeutig");
    return verschieden.length === 1 ? funde[0] : null;
  };
  const ab = kraft("In"); const aus = kraft("Au(?:ß|ss)er");
  if (ab && aus && (ab.datum < aus.datum || (ab.datum === aus.datum && (ab.zeit || "") <= (aus.zeit || "99")))) {
    Object.assign(betra, { gueltigVon: ab.datum, gueltigVonZeit: ab.zeit, gueltigBis: aus.datum, gueltigBisZeit: aus.zeit });
    erkannt += 1;
  }
  const inGeltung = (von, bis) => !betra.gueltigVon || (von >= betra.gueltigVon && bis <= betra.gueltigBis);

  // Une année mal écrite (« 16./17.02.2025 (Mo/Di) » dans une Betra de 2026) :
  // elle n'est corrigée que si DEUX preuves s'accordent — le jour de semaine
  // écrit à côté ne tombe juste que pour UNE année de la validité, et la date
  // y tient. La correction est toujours dite (betra_jahr_berichtigt).
  const RE_DATUM_MIT_TAG = new RegExp(`(?:${NACHT}|${D})\\s*\\(([^)]{1,14})\\)`, "g");
  const jahre = betra.gueltigVon ? [...new Set([Number(betra.gueltigVon.slice(0, 4)), Number(betra.gueltigBis.slice(0, 4))])] : [];
  const jahrBerichtigen = (zeile) => {
    const geaendert = [];
    const text = zeile.replace(RE_DATUM_MIT_TAG, (ganz, t1, mo1, t2, mo2, j, t, mo, jE, klammer) => {
      const lesen = (jahr) => (t2 != null ? nacht(t1, mo1, t2, mo2, jahr) : (iso(t, mo, jahr) ? { von: iso(t, mo, jahr), bis: iso(t, mo, jahr) } : null));
      const gut = (jahr) => { const n = lesen(jahr); return Boolean(n) && tagePassen(klammer, t2 != null ? [n.von, n.bis] : [n.von]) && inGeltung(n.von, n.bis); };
      const geschrieben = String(t2 != null ? j : jE);
      const worte = klammer.toLowerCase().split(/[/\s,.-]+/).filter(Boolean);
      if (!worte.length || worte.some((w) => !(w.slice(0, 2) in TAG_KURZ)) || gut(geschrieben)) return ganz;
      const moeglich = jahre.filter((jahr) => String(jahr) !== geschrieben && gut(jahr));
      if (moeglich.length !== 1) return ganz;
      geaendert.push({ geschrieben, gelesen: String(moeglich[0]) });
      const ende = ganz.lastIndexOf(geschrieben, ganz.lastIndexOf("("));
      return ganz.slice(0, ende) + String(moeglich[0]) + ganz.slice(ende + geschrieben.length);
    });
    return { text, geaendert };
  };

  // ---- Les rubriques --------------------------------------------------
  // Une rubrique s'ouvre sur son numéro en début de ligne ; « 2.2.n » ne
  // compte qu'à l'intérieur de 2.2 (plus loin, le texte cite « 2.2.1 und … »).
  const teile = []; // { nr, titel, zeilen }
  let offen = null; let ober = "";
  for (const z of zeilen) {
    const k = RE_KOPF.exec(z);
    const istKopf = k && /^[A-ZÄÖÜ„"(\d]/.test(k[2]) && !/^\d+(?:\s+\d+)+$/.test(z)
      && (k[1].split(".").length === 1 ? Number(k[1]) <= 9 && /^[A-ZÄÖÜ]/.test(k[2]) : true)
      && (!/^2\.2\.\d+$/.test(k[1]) || ober === "2.2") && !/^\d/.test(k[2].replace(/^\d{4}\s/, ""));
    if (istKopf) {
      offen = { nr: k[1], titel: k[2].trim(), zeilen: [] };
      teile.push(offen);
      if (!/^2\.2\.\d+$/.test(k[1])) ober = k[1];
    } else if (offen) offen.zeilen.push(z);
  }

  // Une période écrite sur la ligne : { von, vonZeit, bis, bisZeit } ou null ; `rest` = ce qui suit.
  const spanne = (z) => {
    const m = RE_SPANNE.exec(z);
    if (!m) return null;
    const von = iso(m[1], m[2], m[3]); const bis = iso(m[6], m[7], m[8]);
    return { von, vonZeit: uhrzeit(m[5]), bis, bisZeit: uhrzeit(m[10]), klammern: [[m[4], von], [m[9], bis]], rest: z.slice(m.index + m[0].length), davor: z.slice(0, m.index) };
  };

  // ---- 2.1 Arbeitszeit -----------------------------------------------
  const t21 = teile.find((t) => t.nr === "2.1" && /Arbeitszeit/i.test(t.titel));
  if (t21) {
    const z = t21.zeilen.find((x) => RE_SPANNE.test(x));
    const s = z ? spanne(z) : null;
    if (s && s.von && s.bis && s.von <= s.bis && !RE_ZEITWERT.test(s.rest)) {
      betra.arbeitszeit = { vonDatum: s.von, vonZeit: s.vonZeit, bisDatum: s.bis, bisZeit: s.bisZeit };
      erkannt += 1;
    } else if (z) zweifel(z, "betra_zeitangabe_unsicher", { rubrik: "2.1" });
  }

  // ---- 2.2.n Gleissperrungen -----------------------------------------
  for (const t of teile.filter((x) => /^2\.2\.\d+$/.test(x.nr))) {
    const fenster = []; // { art, vonDatum, vonZeit, bisDatum, bisZeit, modus }
    let warten = []; // périodes dont l'heure arrive sur la ligne suivante
    let ohneModus = [];
    const titel = [t.titel]; let grenzen = null; let zeitGesehen = false;
    const neu = (f) => { fenster.push(f); ohneModus.push(f); return f; };
    const modus = (z, nurWort) => {
      const m = RE_PAUSEN.test(z) ? "pausen" : RE_DURCHGEHEND.test(z) ? "durchgehend" : null;
      if (!m || (nurWort && z.replace(/^[-–\s]+/, "").split(/\s+/).length > 5)) return false;
      for (const f of ohneModus) f.modus = m;
      ohneModus = [];
      return true;
    };
    // Les heures d'une nuit : « 00:30 bis 04:30 » tombe APRÈS minuit, le jour du matin ; « 21:00 bis 23:30 » avant, le jour du soir.
    const uhrSetzen = (f, uhr) => {
      f.vonZeit = uhr ? uhr.a : null; f.bisZeit = uhr ? uhr.e : null;
      if (!f.nacht || !uhr || !uhr.a || !uhr.e || uhr.e <= uhr.a) return;
      const { n1, n2 } = f.nacht;
      if (uhr.a < "12:00") { f.vonDatum = n1.bis; f.bisDatum = n2.bis; } else { f.vonDatum = n1.von; f.bisDatum = n2.von; }
    };
    // Une période du tant au tant, puis « jeweils von … bis … » : chaque jour ces heures-là, pas d'un bout à l'autre.
    const taeglichAus = (f, uhr) => {
      f.art = "taeglich"; f.vonZeit = uhr.a; f.bisZeit = uhr.e;
      // De nuit : le dernier début est la veille du dernier matin.
      if (uhr.e <= uhr.a && f.bisDatum > f.vonDatum) f.bisDatum = new Date(Date.parse(`${f.bisDatum}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
    };
    let spannen = [];
    const zeiten = (z) => { const m = RE_UHR.exec(z); return m ? { a: uhrzeit(m[1]), e: uhrzeit(m[2]), rest: z.slice(m.index + m[0].length) } : null; };
    for (const z of t.zeilen) {
      const jahr = jahrBerichtigen(z.replace(/^[-–•]\s*/, ""));
      const kern = jahr.text;
      if (jahr.geaendert.length) {
        // Une phrase par rubrique et par année : la même faute se répète de ligne en ligne.
        const { geschrieben, gelesen } = jahr.geaendert[0];
        const da = hinweise.find((h) => h.code === "betra_jahr_berichtigt" && h.rubrik === t.nr && h.geschrieben === geschrieben && h.gelesen === gelesen);
        if (da) { da.anzahl += 1; delete da.text; } else melde("betra_jahr_berichtigt", { rubrik: t.nr, text: z.slice(0, 160), geschrieben, gelesen, anzahl: 1 });
      }
      let m;
      if ((m = RE_NAECHTE.exec(kern))) {
        zeitGesehen = true;
        const n1 = nacht(m[1], m[2], m[3], m[4], m[5]); const n2 = nacht(m[7], m[8], m[9], m[10], m[11]);
        const uhr = zeiten(kern.slice(m.index + m[0].length));
        if (!n1 || !n2 || n1.von > n2.von) { zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr }); continue; }
        if (!tagePassen(m[6], [n1.von, n1.bis]) || !tagePassen(m[12], [n2.von, n2.bis])) { zweifel(z, "betra_wochentag_passt_nicht", { rubrik: t.nr }); continue; }
        if (!inGeltung(n1.von, n2.bis)) { zweifel(z, "betra_sperrzeit_ausserhalb_geltung", { rubrik: t.nr }); continue; }
        const f = neu({ art: "taeglich", vonDatum: n1.von, bisDatum: n2.von, vonZeit: null, bisZeit: null, modus: null, nacht: { n1, n2 } });
        uhrSetzen(f, uhr);
        if (!uhr) warten.push(f);
        modus(kern);
      } else if ((m = RE_NACHT.exec(kern))) {
        zeitGesehen = true;
        const n = nacht(m[1], m[2], m[3], m[4], m[5]);
        const uhr = zeiten(kern.slice(m.index + m[0].length));
        if (!n) { zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr }); continue; }
        if (!tagePassen(m[6], [n.von, n.bis])) { zweifel(z, "betra_wochentag_passt_nicht", { rubrik: t.nr }); continue; }
        if (!inGeltung(n.von, n.bis)) { zweifel(z, "betra_sperrzeit_ausserhalb_geltung", { rubrik: t.nr }); continue; }
        // Une nuit : du soir au matin ; si les deux heures sont du même côté de minuit, le jour suit l'heure.
        const f = neu({ art: "durchgehend", vonDatum: n.von, bisDatum: n.bis, vonZeit: null, bisZeit: null, modus: null, nacht: { n1: { von: n.von, bis: n.bis }, n2: { von: n.von, bis: n.bis } }, eine: true });
        uhrSetzen(f, uhr);
        if (!uhr) warten.push(f);
        modus(kern);
      } else if (RE_SPANNE.test(kern)) {
        zeitGesehen = true;
        const s = spanne(kern);
        const jeweils = s.von && s.bis && s.von <= s.bis && /^[,;\s]*(?:täglich|jeweils)\b/i.test(s.rest) ? zeiten(s.rest) : null;
        // « täglich », « jeweils nachts » sans heures lisibles : ce n'est PAS une fermeture d'un bout à l'autre.
        const nurTeile = /\b(?:täglich|jeweils|nachts|tagsüber|werktags|nur)\b/i.test(s.rest) && !jeweils;
        if (!s.von || !s.bis || s.von > s.bis || (!jeweils && RE_ZEITWERT.test(s.rest)) || nurTeile) { zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr }); continue; }
        if (s.klammern.some(([k, d]) => !tagePassen(k, [d]))) { zweifel(z, "betra_wochentag_passt_nicht", { rubrik: t.nr }); continue; }
        if (!inGeltung(s.von, s.bis)) { zweifel(z, "betra_sperrzeit_ausserhalb_geltung", { rubrik: t.nr }); continue; }
        const f = neu({ art: "durchgehend", vonDatum: s.von, vonZeit: s.vonZeit, bisDatum: s.bis, bisZeit: s.bisZeit, modus: null });
        if (jeweils) taeglichAus(f, jeweils); else spannen.push(f);
        modus(jeweils ? jeweils.rest : s.rest);
        continue;
      } else if (/^am\s+\d{1,2}\.\d{1,2}\.\d{2,4}/i.test(kern)) {
        zeitGesehen = true;
        const uhr = zeiten(kern);
        const kopf = uhr ? kern.slice(0, RE_UHR.exec(kern).index) : kern;
        const tage = [...kopf.matchAll(RE_TAG)].map((x) => ({ d: iso(x[1], x[2], x[3]), klammer: x[4] }));
        // « am 10.03. bis 12.03. » : deux jours ou une période ? Le jour du milieu ne se perd pas en silence.
        if (!tage.length || tage.some((x) => !x.d) || /\d{4}\s+\d{4}/.test(kopf) || /\d{4}(?:\s*\([^)]*\))?\s*(?:bis|–|-)\s*(?:zum\s*)?\d{1,2}\./i.test(kopf)) { zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr }); continue; }
        if (tage.some((x) => !tagePassen(x.klammer, [x.d]))) { zweifel(z, "betra_wochentag_passt_nicht", { rubrik: t.nr }); continue; }
        if (tage.some((x) => !inGeltung(x.d, x.d))) { zweifel(z, "betra_sperrzeit_ausserhalb_geltung", { rubrik: t.nr }); continue; }
        for (const x of tage) {
          const f = neu({ art: "durchgehend", vonDatum: x.d, bisDatum: x.d, vonZeit: uhr ? uhr.a : null, bisZeit: uhr ? uhr.e : null, modus: null, tag: true });
          if (!uhr) warten.push(f);
        }
        modus(uhr ? uhr.rest : "");
      } else if (warten.length && /^(?:jeweils\s+)?von\s+\d/i.test(kern) && zeiten(kern)) {
        const uhr = zeiten(kern);
        for (const f of warten) uhrSetzen(f, uhr);
        warten = [];
        modus(uhr.rest);
      } else if (spannen.length && /^(?:jeweils|täglich)\b/i.test(kern) && zeiten(kern)) {
        const uhr = zeiten(kern);
        for (const f of spannen) taeglichAus(f, uhr);
        spannen = [];
        modus(uhr.rest);
      } else if (spannen.length && /^(?:jeweils|täglich|nachts|nur)\b/i.test(kern)) {
        // Des heures par jour, mais illisibles : la période ne reste pas « durchgehend ».
        for (const f of spannen) { f.art = null; f.vonZeit = null; f.bisZeit = null; }
        spannen = [];
        zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr });
      } else if (RE_ARBEITSZEIT.test(kern)) {
        zeitGesehen = true;
        const a = betra.arbeitszeit;
        neu({ art: "durchgehend", vonDatum: a ? a.vonDatum : null, vonZeit: a ? a.vonZeit : null, bisDatum: a ? a.bisDatum : null, bisZeit: a ? a.bisZeit : null, modus: null, arbeitszeit: true });
        modus(kern.replace(RE_ARBEITSZEIT, ""));
      } else if (modus(kern, true)) { /* « - durchgehend », « - Zugpausen » : le mot seul */
      } else if (RE_ZEITWERT.test(kern)) zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr });
      else if (!zeitGesehen && /^(?:zwischen|von)\s/i.test(kern)) grenzen = grenzen ? `${grenzen}; ${kern}` : kern;
      else if (!zeitGesehen && (!grenzen || /^[a-z]\.?\)/i.test(kern))) titel.push(kern);
    }
    // Un jour seul avec ses heures : la fin tombe le lendemain si elle précède le début.
    for (const f of fenster) {
      if (f.tag && f.vonZeit && f.bisZeit && f.bisZeit <= f.vonZeit) f.bisDatum = danach(f.vonDatum);
      if (warten.includes(f)) melde("betra_sperrzeit_ohne_uhrzeit", { rubrik: t.nr });
    }
    const ganz = t.zeilen.join(" ");
    const bau = /\bzum\s+Baugleis(?:\s+([A-Za-z]{0,2}\d[0-9A-Za-z]*))?\s+erkl[äa]rt/i.exec(ganz);
    const uv = /ausschlie(?:ß|ss)lich zum Schutz von\s+Besch[äa]ftigten/i.test(ganz);
    const bezeichnung = titel.join(", ").replace(/\s+/g, " ").trim();
    const namen = [...new Set([...bezeichnung.matchAll(RE_GLEISE)].flatMap((m) => m[1].split(/\s*(?:,|und|u\.|\/|\+)\s*/)).filter(Boolean))];
    // Sans numéro de voie : le titre de l'entrée, sans ses aiguilles (« … mit der Weiche 10 »).
    const gleise = namen.length ? namen : bau && bau[1] ? [bau[1]] : [t.titel.replace(/\s+mit\s+(?:der|den)\s+(?:Weichen?|[ÜU]st)\b.*$/i, "").slice(0, 80)];
    const km = [...(grenzen || "").matchAll(RE_KM)].map((m) => zahl(m[1]));
    const fest = {
      nr: t.nr, bezeichnung, ...(grenzen ? { grenzen } : {}), ...(km.length === 2 ? { kmVon: km[0], kmBis: km[1] } : {}),
      ...(bau ? { baugleis: true } : {}), ...(uv ? { uv: true } : {}),
    };
    const reihen = fenster.length ? fenster : [{ art: null, vonDatum: null, vonZeit: null, bisDatum: null, bisZeit: null, modus: null }];
    for (const f of reihen) for (const gleis of gleise) {
      betra.sperrungen.push({
        gleis, planGleis: null, art: f.art, vonDatum: f.vonDatum, vonZeit: f.vonZeit, bisDatum: f.bisDatum, bisZeit: f.bisZeit, wochentage: [],
        ...fest, ...(f.modus === "pausen" ? { inPausen: true } : {}), ...(f.arbeitszeit ? { arbeitszeit: true } : {}),
      });
      erkannt += 1;
    }
    if (!fenster.length) melde("betra_sperrzeit_nicht_gelesen", { rubrik: t.nr });
  }

  // ---- 3.1.1 Langsamfahrstellen --------------------------------------
  const RE_LA_ZEILE = /^von\s+km\s+(\d{1,3}[,.]\d{1,3})\s+bis\s+km\s+(\d{1,3}[,.]\d{1,3})\b(.*?)(?:(\d{1,5})\s*m\s+)?(\d{1,3})\s*km\/h/i;
  const RE_LF = /^(Lf\s*\d\s*[a-z]?)\s+(\d{1,2}|-{2,}|–+|—+)\s+(\d{1,3}[,.]\d{1,3})\s*(.*)$/i;
  for (const t of teile.filter((x) => /^3\.1(?:\.1)?$/.test(x.nr) && /Langsamfahr/i.test(x.titel))) {
    let ort = null; let zeit = null; let richtung = null; let la = null;
    for (const z of t.zeilen) {
      let m;
      if ((m = /^La\s+\d{1,3}\b\s*(.*)$/i.exec(z))) { ort = m[1].replace(/^(?:im|in|zwischen)\s+/i, "").trim() || null; zeit = null; richtung = null; la = null; continue; }
      if ((m = /^Z[üu]ge in Fahrtrichtung\s+(.+?):?$/i.exec(z))) { richtung = m[1].replace(/\s+/g, " ").trim(); la = null; continue; }
      if (!la && RE_SPANNE.test(z)) {
        const s = spanne(z);
        if (s.von && s.bis && s.von <= s.bis && !RE_ZEITWERT.test(s.rest)) zeit = { vonDatum: s.von, vonZeit: s.vonZeit, bisDatum: s.bis, bisZeit: s.bisZeit };
        else zweifel(z, "betra_zeitangabe_unsicher", { rubrik: t.nr });
        continue;
      }
      if ((m = RE_LA_ZEILE.exec(z))) {
        const kmVon = zahl(m[1]); const kmBis = zahl(m[2]); const vKmh = Number(m[5]);
        const laengeM = m[4] != null ? Number(m[4]) : null;
        if (!(vKmh > 0)) { zweifel(z, "la_zeile_unsicher"); continue; }
        la = {
          gleis: null, planGleis: null, kmVon, kmBis, vKmh,
          ...(laengeM != null ? { laengeM } : {}), ...(richtung ? { richtung } : {}), ...(ort ? { bezeichnung: ort } : {}), ...(zeit || {}), signale: [],
        };
        betra.langsamfahrstellen.push(la);
        erkannt += 1;
        if (laengeM != null && Math.abs(Math.round(Math.abs(kmBis - kmVon) * 1000) - laengeM) > 1) melde("la_laenge_passt_nicht", { kmVon, kmBis, laengeM, gerechnetM: Math.round(Math.abs(kmBis - kmVon) * 1000) });
        continue;
      }
      if (la && (m = RE_LF.exec(z))) {
        const kennziffer = /^\d/.test(m[2]) ? Number(m[2]) : null;
        la.signale.push({ signal: m[1].replace(/\s+/g, " ").replace(/^lf/i, "Lf").replace(/(\d)\s+([a-z])$/i, "$1$2"), kennziffer, km: zahl(m[3]), ...(m[4].trim() ? { bemerkung: m[4].trim() } : {}) });
        if (kennziffer != null && kennziffer * 10 !== la.vKmh) melde("la_kennziffer_passt_nicht", { signal: m[1], kennziffer, vKmh: la.vKmh });
      }
    }
  }
  // Lecture élargie des signaux Lf (clé projektierung:lf_abschnitt1, betraLfLesen.js) : seulement quand la
  // forme ci-dessus n'a trouvé AUCUN signal ; alors ses Langsamfahrstellen sont remplacées par celles lues ici.
  if (lfErweitert && !betra.langsamfahrstellen.some((l) => l.signale.length)) {
    const neu = lfStellenLesen(teile);
    if (neu.stellen.some((l) => l.signale.length)) {
      betra.langsamfahrstellen = neu.stellen;
      erkannt += neu.stellen.length;
      for (const h of neu.hinweise) hinweise.push(h);
    }
  }
  for (const l of betra.langsamfahrstellen) if (!l.signale.length) delete l.signale;
  // « 3 Geschwindigkeitseinschränkungen … » suivi de « Entfällt » : la Betra dit qu'il n'y a pas de La.
  const t3 = teile.find((t) => t.nr === "3" && /Geschwindigkeitseinschr/i.test(t.titel));
  if (t3 && /^Entf[äa]llt\.?$/i.test(t3.zeilen[0] || "") && !betra.langsamfahrstellen.length) betra.ohneLa = true;

  // ---- 5.3 Ce qui touche le Sicherungsplan ----------------------------
  const abstand = zeilen.map((z) => /Geringster Gleisabstand\s*:?\s*(\d{1,2}[,.]\d{1,3})\s*m\b/i.exec(z)).find(Boolean);
  if (abstand) { betra.gleisabstandM = zahl(abstand[1]); erkannt += 1; }
  if (zeilen.some((z) => /Es erfolgt keine Warnung von Besch[äa]ftigten/i.test(z))) betra.keineWarnung = true;
  const a = betra.arbeitszeit;
  if (a && betra.gueltigVon && (a.vonDatum < betra.gueltigVon || a.bisDatum > betra.gueltigBis
    || (a.bisDatum === betra.gueltigBis && a.bisZeit && betra.gueltigBisZeit && a.bisZeit > betra.gueltigBisZeit))) melde("betra_arbeitszeit_ausserhalb_geltung", { bis: a.bisDatum, bisZeit: a.bisZeit, geltungBis: betra.gueltigBis, geltungBisZeit: betra.gueltigBisZeit });

  // ---- Berichtigung ---------------------------------------------------
  // Le texte barré et le texte nouveau sortent du PDF sans distinction : une
  // période barrée se lirait comme valable. Rien n'est donc repris, sauf le
  // numéro ; toutes les lignes de temps sont rendues pour la saisie à la main.
  // Le PDF a livré ses traits : le texte barré est retiré caractère par
  // caractère (pdfStriche.js) et il en a été trouvé. La Berichtigung se lit
  // alors comme la Betra qu'elle réécrit, avec ses valeurs corrigées.
  const bereinigt = gestrichen && gestrichen.entfernt > 0 && !gestrichen.unsicher;
  if (betra.berichtigung && bereinigt) {
    const i = hinweise.findIndex((h) => h.code === "betra_berichtigung");
    if (i >= 0) hinweise.splice(i, 1);
    melde("betra_berichtigung_gelesen", { nr: betra.berichtigung, entfernt: gestrichen.entfernt, stellen: gestrichen.stellen ?? null });
  } else if (betra.berichtigung) {
    const zeigen = teile.filter((t) => /^2\.[12](?:\.\d+)?$/.test(t.nr) || /^3\.1(?:\.1)?$/.test(t.nr))
      .flatMap((t) => [`${t.nr} ${t.titel}`, ...t.zeilen.filter((z) => RE_ZEITWERT.test(z) || /km\/h|Arbeitszeit|durchgehend|pausen/i.test(z))].filter((z, i, alle) => i > 0 || alle.length > 1));
    return {
      betra: { sperrungen: [], langsamfahrstellen: [], berichtigung: betra.berichtigung }, unklar: [...new Set(zeigen)],
      hinweise: [{ code: "betra_berichtigung", nr: betra.berichtigung }, ...(gestrichen && gestrichen.unsicher ? [{ code: "betra_streichung_unsicher", stellen: gestrichen.unsicher }] : [])], erkannt: 0,
    };
  }

  return { betra, unklar, hinweise, erkannt };
}
