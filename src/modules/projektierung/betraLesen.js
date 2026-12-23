// ============================================================
//  PROJEKTIERUNG · LIRE UNE BETRA OU UNE La (extraction PRUDENTE)
//
//  Une Betra n'est pas un formulaire à cases comme le Sicherungsplan : c'est
//  un texte numéroté, dont la mise en page varie d'une région à l'autre. On
//  ne lit donc que les lignes dont la forme ne laisse aucun doute :
//    · « Betra Nr. … » ;
//    · « gültig vom TT.MM.JJJJ[, HH:MM Uhr] bis TT.MM.JJJJ[, HH:MM Uhr] » ;
//    · « Gleis … gesperrt von … bis … » (ou « am … von … bis … Uhr ») ;
//    · « Lf / La … km … bis km … v = … km/h » ;
//    · « Gleis … befahren … NN km/h » (voie voisine ouverte).
//  Tout le reste — et tout ce qui se lit de DEUX façons — reste vide et se
//  saisit à la main ; les lignes qui parlent du sujet sans être reconnues
//  sont rendues telles quelles, pour que le planificateur les voie.
//
//  Le texte seul est jugé ici (fonction pure, au banc). pdf.js arrive en
//  paramètre, comme dans siplaLesen.js.
// ============================================================
import { gestricheneMarkieren, glyphenUndStriche, teileBereinigen } from "./pdfStriche.js";
import { zeilenBilden } from "./siplaLesen.js";
import { betraLeer, isoDatum, uhrzeit } from "./betra.js";
import { betraDbLesen, istDbBetra } from "./betraLesenDb.js";
import { lfFormbogenAusFeldern } from "./betraLfLesen.js";

const DATUM = "(\\d{1,2}\\.\\d{1,2}\\.\\d{4})";
const ZEIT = "(?:[,\\s]*(?:um\\s*)?(\\d{1,2}[:.]\\d\\d)\\s*Uhr)?";
const KM = "(\\d{1,3}[,.]\\d{1,3})";

// « F 622047-26 », « F 515570 26 » (DB InfraGO : une lettre, le numéro, l'année) ou un numéro d'un seul tenant.
const RE_NUMMER = /\bBetra(?:\s*-?\s*Nr\.?|\s+Nummer)\s*:?\s*([A-Z]{1,2}\s?\d{5,7}(?:[-\s]\d{2})?(?![.:\d])|[A-Za-z0-9][A-Za-z0-9/.-]*)/gi;
const RE_NUMMER_REGIONAL = /\bBetra(?:\s*-?\s*Nr\.?|\s+Nummer)\s*:?\s*([A-Z]\d{1,2}\s\d{4}\s\d{2})(?![\d.:])/g;
const RE_FUSS_RIL100 = /\b[A-Z]?\d{0,2}\s?\d{4,6}\s\d{2}_([A-Z]{2,5})_\d{2}\.\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}_/g;
const RE_NUMMER_ZEILE = /\bBetra(?:\s*-?\s*Nr\.?|\s+Nummer)/i;
const RE_GELTUNG = new RegExp(`(?:g[üu]ltig|Geltungsdauer|Geltungszeitraum)\\D{0,25}${DATUM}${ZEIT}\\s*(?:bis|–|-)\\s*(?:zum\\s*)?${DATUM}${ZEIT}`, "i");
const RE_SPERRUNG = new RegExp(`\\bGleis\\s+(.+?)\\s*:?\\s+(?:ist\\s+|wird\\s+)?(durchgehend\\s+|täglich\\s+|jeweils\\s+)?gesperrt\\s+(durchgehend\\s+|täglich\\s+|jeweils\\s+)?(?:vom|von|ab)\\s+${DATUM}${ZEIT}\\s*(?:bis|–|-)\\s*(?:zum\\s*)?${DATUM}${ZEIT}`, "i");
const RE_SPERRUNG_TAG = new RegExp(`\\bGleis\\s+(.+?)\\s*:?\\s+(?:ist\\s+|wird\\s+)?gesperrt\\s+am\\s+${DATUM}[,\\s]*von\\s+(\\d{1,2}[:.]\\d\\d)\\s*(?:Uhr\\s*)?bis\\s+(\\d{1,2}[:.]\\d\\d)\\s*Uhr`, "i");
const RE_LA = new RegExp(`(?:^|[^A-Za-zÄÖÜäöüß])(?:Lf|La)\\b.*?\\bkm\\s*${KM}\\s*(?:bis|–|-)\\s*(?:km\\s*)?${KM}.*?\\bv\\s*(?:max)?\\s*=\\s*(\\d{1,3})\\s*km/h`, "i");
const RE_GLEIS = /\bGleis\s+([A-Za-z0-9][A-Za-z0-9/-]*)/i;
const RE_KMH = /(\d{1,3})\s*km\/h/gi;
/** Une ligne qui parle du sujet : si elle n'est pas reconnue, on la montre. */
const RE_THEMA = /gesperrt|Sperrung|Sperrpause|km\/h|Langsamfahr|\bLf\b|\bLa\b|g[üu]ltig|Geltung/i;

const RE_ANGABE = /\bGleis\b|\d{1,2}\.\d{1,2}\.\d{4}|km\/h|\bkm\s*\d/i;

const zahl = (s) => Number(String(s).replace(",", "."));

/** Texte, liste de lignes, ou rendu de siplaSeiten() → des lignes de texte. */
export function betraZeilen(eingabe) {
  if (typeof eingabe === "string") return eingabe.split(/\r?\n/).map((z) => z.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (Array.isArray(eingabe)) return eingabe.flatMap((z) => betraZeilen(typeof z === "string" ? z : z && typeof z.text === "string" ? z.text : z && Array.isArray(z.zeilen) ? z.zeilen : ""));
  if (eingabe && Array.isArray(eingabe.seiten)) return betraZeilen(eingabe.seiten);
  return [];
}

/** Le jour d'après (pour une Sperrung de nuit donnée sur un seul jour). */
const tagDanach = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);

/**
 * Ce qu'un texte de Betra / La dit sûrement.
 * @param {string|Array} eingabe
 * @returns {{art:"betra"|"la"|null, betra:object, offen:string[], unklar:string[], hinweise:Array<{code:string}>, erkannt:number}}
 *   `betra` a la forme de betraLeer() ; `offen` = les champs restés vides ;
 *   `unklar` = les lignes qui parlent du sujet sans avoir été reconnues.
 */
export function betraAusText(eingabe, { gestrichen = null, lfErweitert = false } = {}) {
  const zeilen = betraZeilen(eingabe);
  const betra = betraLeer();
  const hinweise = [];
  const unklar = [];
  let erkannt = 0;
  const ganz = zeilen.join("\n");
  // Un Sicherungsplan cite « zu Betra Nr. » à chaque page : ce n'est pas une Betra.
  const sipla = !/Betriebs- und Bauanweisung/i.test(ganz) && zeilen.some((z) => /^Sicherungsplan Nr\./i.test(z));
  const art = sipla ? null : /Zusammenstellung der vorübergehenden Langsamfahrstellen/i.test(ganz) ? "la" : /Betriebs- und Bauanweisung|\bBetra\b/i.test(ganz) ? "betra" : null;
  if (!zeilen.length) hinweise.push({ code: "betra_text_leer" });
  else if (sipla) return { art, betra, offen: ["nummer", "geltung", "sperrungen", "langsamfahrstellen"], unklar, hinweise: [{ code: "betra_ist_sicherungsplan" }], erkannt: 0 };
  else if (!art) hinweise.push({ code: "betra_dokument_unbekannt" });

  // Le numéro : celui que tout le document répète. Deux numéros différents : aucun.
  const alleNummern = [...ganz.matchAll(RE_NUMMER)].map((m) => m[1].replace(/[.-]+$/, "")).filter((n) => /\d/.test(n));
  // La même Betra s'écrit « F 515570 26 » ici et « F 515570-26 » là : un seul numéro.
  const nummern = alleNummern.filter((n, i) => alleNummern.findIndex((x) => x.replace(/[^A-Za-z0-9]/g, "") === n.replace(/[^A-Za-z0-9]/g, "")) === i);
  // Lecture élargie (clé projektierung:lf_abschnitt1) : « Betra Nr. F63 2204 26 » (lettre et chiffres du réseau, numéro, année) se lit en entier.
  const regional = lfErweitert ? [...new Set([...ganz.matchAll(RE_NUMMER_REGIONAL)].map((m) => m[1].replace(/\s+/g, " ")))] : [];
  // Le pied de page DB « F63 2204 26_SEF_12.07.26-20.08.26_PR_515151 » porte le code Ril 100 de la Betriebsstelle (« SEF »).
  const ril = lfErweitert ? [...new Set([...ganz.matchAll(RE_FUSS_RIL100)].map((m) => m[1]))] : [];
  if (ril.length === 1) betra.ril100 = ril[0];
  if (regional.length === 1) { betra.nummer = regional[0]; erkannt += 1; } else if (nummern.length === 1) { betra.nummer = nummern[0]; erkannt += 1; } else if (nummern.length > 1) hinweise.push({ code: "betra_nummer_mehrdeutig", werte: nummern });

  // La Betra de DB InfraGO se lit par rubriques (betraLesenDb.js) : ses lignes
  // ne passent pas par les formes libres ci-dessous.
  const db = istDbBetra(zeilen) ? betraDbLesen(zeilen, { gestrichen, ...(lfErweitert ? { lfErweitert: true } : {}) }) : null;
  if (db) {
    Object.assign(betra, db.betra);
    erkannt += db.erkannt;
    unklar.push(...db.unklar);
    hinweise.push(...db.hinweise);
  }
  const geltungen = [];
  for (const z of db ? [] : zeilen) {
    // Une négation (« nicht gesperrt », « darf nicht befahren werden ») ne se lit jamais comme son contraire : à la main.
    if (/\b(?:nicht|kein(?:e|er|es)?|ohne|aufgehoben)\b/i.test(z) && RE_THEMA.test(z.replace(/\b(?:nicht|kein\w*|ohne)\b/gi, "")) && RE_ANGABE.test(z) && /gesperrt|Sperrung|befahren|km\/h/i.test(z)) { unklar.push(z); continue; }
    let m = RE_SPERRUNG.exec(z);
    // Des heures par jour APRÈS la période : la forme libre ne les range pas, la ligne reste à saisir.
    if (m && /\b(?:täglich|jeweils|nachts|nur)\b|\d{1,2}[:.]\d\d\s*Uhr/i.test(z.slice(m.index + m[0].length))) { unklar.push(z); continue; }
    if (m) {
      const vonDatum = isoDatum(m[4]); const bisDatum = isoDatum(m[6]);
      const wort = String(m[2] || m[3] || "").trim().toLowerCase();
      if (vonDatum && bisDatum && vonDatum <= bisDatum) {
        betra.sperrungen.push({
          gleis: m[1].trim(), planGleis: null, art: wort === "durchgehend" ? "durchgehend" : wort ? "taeglich" : null,
          vonDatum, vonZeit: uhrzeit(m[5]), bisDatum, bisZeit: uhrzeit(m[7]), wochentage: [],
        });
        erkannt += 1;
      } else unklar.push(z);
      continue;
    }
    m = RE_SPERRUNG_TAG.exec(z);
    if (m) {
      const tag = isoDatum(m[2]); const a = uhrzeit(m[3]); const e = uhrzeit(m[4]);
      if (tag && a && e) {
        betra.sperrungen.push({ gleis: m[1].trim(), planGleis: null, art: "durchgehend", vonDatum: tag, vonZeit: a, bisDatum: e > a ? tag : tagDanach(tag), bisZeit: e, wochentage: [] });
        erkannt += 1;
      } else unklar.push(z);
      continue;
    }
    m = RE_LA.exec(z);
    if (m) {
      const g = RE_GLEIS.exec(z);
      const vKmh = Number(m[3]);
      // Deux vitesses sur la ligne : laquelle vaut où ? À la main.
      if (vKmh > 0 && [...z.matchAll(RE_KMH)].length === 1) { betra.langsamfahrstellen.push({ gleis: g ? g[1] : null, planGleis: null, kmVon: zahl(m[1]), kmBis: zahl(m[2]), vKmh }); erkannt += 1; } else unklar.push(z);
      continue;
    }
    m = RE_GELTUNG.exec(z);
    if (m) {
      const von = isoDatum(m[1]); const bis = isoDatum(m[3]);
      if (von && bis && von <= bis) geltungen.push({ gueltigVon: von, gueltigVonZeit: uhrzeit(m[2]), gueltigBis: bis, gueltigBisZeit: uhrzeit(m[4]) });
      else unklar.push(z);
      continue;
    }
    // Voie voisine ouverte : une voie, UNE vitesse, et un mot qui dit qu'on y roule.
    const g = RE_GLEIS.exec(z);
    const kmh = [...z.matchAll(RE_KMH)].map((x) => Number(x[1]));
    if (g && [...z.matchAll(/gleis\s+[A-Za-z]?\d/gi)].length === 1 && kmh.length === 1 && kmh[0] > 0 && /befahren|Nachbargleis|in Betrieb/i.test(z) && !/gesperrt/i.test(z)) {
      betra.gleise.push({ gleis: g[1], planGleis: null, vKmh: kmh[0] });
      erkannt += 1;
      continue;
    }
    // Un titre (« 3 Sperrungen ») ne porte ni voie, ni date, ni vitesse : il ne se montre pas.
    if (RE_THEMA.test(z) && RE_ANGABE.test(z) && !RE_NUMMER_ZEILE.test(z)) unklar.push(z);
  }
  const verschieden = [...new Set(geltungen.map((g) => JSON.stringify(g)))];
  if (verschieden.length === 1) { Object.assign(betra, geltungen[0]); erkannt += 1; } else if (verschieden.length > 1) hinweise.push({ code: "betra_geltung_mehrdeutig" });

  const offen = [];
  if (!betra.nummer) offen.push("nummer");
  if (!betra.gueltigVon) offen.push("geltung");
  if (!betra.sperrungen.length) offen.push("sperrungen");
  if (!betra.langsamfahrstellen.length && !betra.ohneLa) offen.push("langsamfahrstellen");
  if (betra.sperrungen.some((s) => !s.art)) hinweise.push({ code: "betra_sperrart_offen" });
  if (unklar.length) hinweise.push({ code: "betra_zeilen_nicht_erkannt", anzahl: unklar.length });
  if (zeilen.length && !erkannt) hinweise.push({ code: "betra_nichts_erkannt" });
  return { art, betra, offen, unklar, hinweise, erkannt };
}

/**
 * Lit le texte d'un PDF de Betra / La et en tire ce qui est sûr.
 * @param {object} pdfjs   le module pdf.js déjà chargé (lib/pdfjsLaden.js)
 * @param {Uint8Array|ArrayBuffer} bytes
 * @param {{worker?: object|null}} [optionen]  le worker gardé du module (pdfWorker.js)
 * @returns {Promise<ReturnType<typeof betraAusText> & {seiten:number}>}
 */
export async function betraPdfLesen(pdfjs, bytes, { worker = null, lfErweitert = false } = {}) {
  const daten = bytes instanceof ArrayBuffer ? new Uint8Array(bytes.slice(0)) : new Uint8Array(bytes);
  const aufgabe = pdfjs.getDocument({ data: daten, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0, ...(worker ? { worker } : {}) });
  // Le document est refermé à la fin, lecture réussie ou non.
  try { return await betraSeitenLesen(pdfjs, await aufgabe.promise, { lfErweitert }); } finally { try { await aufgabe.destroy(); } catch { /* déjà refermé */ } }
}

async function betraSeitenLesen(pdfjs, doc, { lfErweitert = false } = {}) {
  // Lecture élargie (clé projektierung:lf_abschnitt1) : le Formbogen 819.1305 porte ses valeurs dans des CHAMPS.
  if (lfErweitert) {
    const felder = {};
    try {
      for (const a of await (await doc.getPage(1)).getAnnotations()) if (a && a.fieldName && a.fieldValue != null && typeof a.fieldValue !== "object") felder[a.fieldName] = String(a.fieldValue);
    } catch { /* pas de champs : une Betra ordinaire */ }
    const fb = lfFormbogenAusFeldern(felder);
    if (fb) return { art: "lf_formbogen", betra: { ...betraLeer(), ...fb.betra }, offen: ["langsamfahrstellen"], unklar: [], hinweise: fb.hinweise, erkannt: Object.keys(fb.betra.formbogen).length, seiten: doc.numPages };
  }
  const zeilen = [];
  // Le texte barré (Berichtigung) : retiré caractère par caractère, d'après les traits dessinés (pdfStriche.js).
  const gestrichen = { entfernt: 0, stellen: 0, unsicher: 0 };
  for (let nr = 1; nr <= doc.numPages; nr += 1) {
    const page = await doc.getPage(nr);
    const tc = await page.getTextContent();
    let teile = [];
    for (const it of tc.items || []) {
      const s = String(it.str || "");
      if (!s.trim()) continue;
      const [a, b, , d, e, f] = it.transform;
      // Texte incliné (plans joints) : hors des lignes.
      if (Math.abs(b) > 0.01 * Math.abs(a || 1)) continue;
      const hoehe = Math.abs(d) || it.height || 9;
      teile.push({ x0: e, x1: e + (it.width || 0), y: f, ym: f + hoehe * 0.33, text: s.replace(/\s+/g, " ").trim() });
    }
    try {
      const { glyphen, striche, diagonalen } = glyphenUndStriche(await page.getOperatorList(), pdfjs.OPS);
      const marke = striche.length || diagonalen.length ? gestricheneMarkieren(glyphen, striche, diagonalen) : { gestrichen: 0, einzelneDiagonalen: 0 };
      gestrichen.unsicher += marke.einzelneDiagonalen;
      if (marke.gestrichen) {
        const r = teileBereinigen(teile, glyphen);
        teile = r.teile;
        gestrichen.entfernt += r.entfernt; gestrichen.unsicher += r.unsicher; gestrichen.stellen += r.stellen;
      }
    } catch { gestrichen.unsicher += 1; }
    // « a  |  b » (deux colonnes) se lit comme une seule ligne de texte.
    for (const z of zeilenBilden(teile)) zeilen.push(z.text.replace(/\s+\|\s+/g, " "));
  }
  const r = betraAusText(zeilen, { gestrichen, ...(lfErweitert ? { lfErweitert: true } : {}) });
  // Un PDF sans texte (scan) : rien à lire, tout se saisit à la main.
  if (!zeilen.length) return { ...r, hinweise: [{ code: "betra_pdf_ohne_text" }], seiten: doc.numPages };
  return { ...r, seiten: doc.numPages };
}
