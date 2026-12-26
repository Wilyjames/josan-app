// ============================================================
//  D16 (Z1, 13.12.2026) — LES CHIFFRES D'UNE RÉPONSE DE JOSAN.
//  La phrase de tête d'une réponse porte ses chiffres clés dans le texte :
//  « Kette der Stunde (diese und letzte Woche): 135 Std. beauftragt, 30 Std.
//  verloren. Engpass: Nachgewiesen (LN-Management). » Ce module les en sort,
//  sans rien inventer : chaque tuile est un morceau de la phrase (chiffre +
//  ce qu'il compte), le reste de la phrase reste du texte, mot pour mot.
//  Rien de sûr à sortir (pas de chiffre en tête de morceau, un ordinal
//  « 5. Nachgewiesen », une date, une heure) → null : l'écran d'hier.
//  Pur : aucun import, aucune lecture.
// ============================================================

/** Au plus quatre tuiles : au-delà, l'œil ne lit plus « d'un coup ». */
export const MAX_ZAHLEN = 4;
/** Un libellé de tuile reste court ; plus long, le morceau reste du texte. */
export const MAX_WORT = 42;

//  Un point qui ne ferme pas la phrase : abréviation (« Std. »), initiale.
const ABK = /(?:\b(?:Std|Min|Nr|ca|bzw|Tsd|Mio|Mrd|inkl|zzgl|ggf|evtl|vgl|max|min|Mo|Di|Mi|Do|Fr|Sa|So|KW|z\.\s?B|d\.\s?h|u\.\s?a)|(?:\b|\B(?=[äöüÄÖÜ]))[A-Za-zÄÖÜäöü])$/;
const ZAHL = /^(≈\s?|ca\.\s|rund\s|über\s|unter\s)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(\s?(?:%|Std\.|Min\.|€|Tage|Tag|km|h))?\s+(?=[^\p{L}]*\p{L})(.+)$/u;
const KRITISCH = /(?:\b|\B(?=[äöüÄÖÜ]))(rot|rote[nmrs]?|verloren|blockiert|überfällig|verspätet|fehlt|fehlen|abgelehnt|unbesetzt|offen ohne)\b/i;

/** Les phrases du texte : un point suivi d'un espace et d'une majuscule (ou de
 *  la fin) ferme une phrase, sauf après une abréviation ou un chiffre. */
export function saetzeTeilen(text) {
  const t = String(text || "").trim();
  const aus = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== ".") continue;
    const danach = t.slice(i + 1);
    if (danach.length && !/^\s+[A-ZÄÖÜ≈]/.test(danach)) continue;
    const davor = t.slice(start, i);
    if (/\d$/.test(davor) || ABK.test(davor)) continue;
    aus.push(t.slice(start, i + 1).trim());
    start = i + 1;
  }
  const rest = t.slice(start).trim();
  if (rest) aus.push(rest);
  return aus;
}

/** Les morceaux d'une phrase : « , » et « ; » hors parenthèses. */
export function stueckeTeilen(satz) {
  const aus = [];
  let tiefe = 0, start = 0;
  for (let i = 0; i < satz.length; i++) {
    const c = satz[i];
    if (c === "(") tiefe += 1;
    else if (c === ")") tiefe = Math.max(0, tiefe - 1);
    else if ((c === "," || c === ";") && tiefe === 0 && /\s/.test(satz[i + 1] || "")) {
      aus.push(satz.slice(start, i).trim());
      start = i + 1;
    }
  }
  aus.push(satz.slice(start).trim());
  return aus.filter(Boolean);
}

/** « Titel: Rest » au premier deux-points hors parenthèses ; le titre n'a pas de chiffre en tête. */
function titelTrennen(satz) {
  let tiefe = 0;
  for (let i = 0; i < satz.length; i++) {
    const c = satz[i];
    if (c === "(") tiefe += 1;
    else if (c === ")") tiefe = Math.max(0, tiefe - 1);
    else if (c === ":" && tiefe === 0 && /\s/.test(satz[i + 1] || "")) {
      const titel = satz.slice(0, i).trim();
      if (!titel || /^\d/.test(titel) || titel.length > 80) return null;
      return { titel, rest: satz.slice(i + 1).trim() };
    }
  }
  return null;
}

const ohnePunkt = (s) => s.replace(/[.]$/, "").trim();
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Un morceau → une tuile `{ wert, wort, ton }`, ou null. */
export function zahlLesen(stueck) {
  let s = ohnePunkt(stueck);
  let etikett = "";
  const t = titelTrennen(s);
  if (t && t.titel.length <= 30 && !/\d/.test(t.titel)) { etikett = t.titel; s = t.rest; }
  const m = ZAHL.exec(s);
  if (!m) return null;
  let wort = m[4].trim();
  if (!wort || /[:—–]/.test(wort) || /^[.,]/.test(wort)) return null;
  //  « (geschätzt) blockiert » se lit « blockiert (geschätzt) ».
  const klammer = /^(\([^)]*\))\s+(.+)$/.exec(wort);
  if (klammer) wort = `${klammer[2]} ${klammer[1]}`;
  if (etikett) wort = `${etikett}: ${wort}`;
  if (wort.length > MAX_WORT) return null;
  const wert = `${m[1] || ""}${m[2]}${m[3] || ""}`.replace(/\s+/g, " ").trim();
  const null_ = /^0(?:,0+)?$/.test(m[2]);
  const ton = KRITISCH.test(wort) ? (null_ ? "ok" : "gefahr") : "neutral";
  return { wert, wort, ton };
}

/**
 * La phrase de tête → `{ titel, zahlen, rest }`, ou null quand aucune tuile sûre.
 * `titel` : ce que la phrase annonce avant ses chiffres (« Kette der Stunde … »), ou "".
 * `rest` : le reste du texte, mot pour mot, sans les morceaux devenus tuiles.
 */
export function zahlenKarte(text) {
  const saetze = saetzeTeilen(text);
  if (!saetze.length) return null;
  let titel = "";
  const zahlen = [];
  const restSaetze = [];
  saetze.forEach((satz, i) => {
    const punkt = /[.!?]$/.test(satz) ? satz.slice(-1) : "";
    let koerper = punkt ? satz.slice(0, -1) : satz;
    let eigenerTitel = "";
    if (i === 0) {
      const t = titelTrennen(koerper);
      if (t && t.rest) { eigenerTitel = t.titel; koerper = t.rest; }
    }
    const stuecke = stueckeTeilen(koerper);
    const vorher = zahlen.length;
    const bleibt = [];
    for (const st of stuecke) {
      const z = zahlen.length < MAX_ZAHLEN ? zahlLesen(st) : null;
      if (z) zahlen.push(z); else bleibt.push(st);
    }
    //  Aucune tuile dans cette phrase, ou un reste d'un seul mot (« rot, 1 Fall » → « Rot. »
    //  perdrait son sens) : elle reste telle quelle, au caractère près, et ses tuiles sont rendues.
    if (bleibt.length === stuecke.length || bleibt.some((x) => x.split(/\s+/).length < 2)) {
      zahlen.length = vorher;
      restSaetze.push(satz);
      return;
    }
    if (eigenerTitel) titel = eigenerTitel;
    if (bleibt.length) restSaetze.push(gross(bleibt.join(", ")) + punkt);
  });
  if (!zahlen.length) return null;
  return { titel, zahlen, rest: restSaetze.join(" ").trim() };
}

/** La disposition sans trou : 1 tuile = une colonne ; 2 et 4 = deux colonnes ;
 *  3 = la première sur toute la largeur, puis deux. */
export function raster(n) {
  return { spalten: n <= 1 ? 1 : 2, heldBreit: n === 3 };
}
