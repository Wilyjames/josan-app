// ============================================================
//  28.10.2026 · EXT-06b · BEFUND X1 (Koordinator, Écran-Test Staging,
//  Bericht 5) — LE BUCHUNGSSTAPEL QUE DATEV REFUSAIT.
//
//  Mesuré sur `DATEV_Buchungen_2026.csv` (EXTF 700/21, 166 Sätze) :
//   · en-tête : Berater, Mandant, WJ-Beginn, Datum vom/bis VIDES ;
//   · Konto et Gegenkonto vides dans les 166 lignes ;
//   · les Erlöse sortaient en « S » comme les coûts ;
//   · Belegfeld 1 > 36 signes dans 120/166 lignes (`kraftstoff:anfrage:<uuid>`),
//     Belegfeld 2 > 12 signes dans 110/166 (le nom de la Baustelle) ;
//   · 10 colonnes au lieu de la liste EXTF, Belegdatum en TTMMJJJJ.
//
//  CE QUE CE MODULE FAIT, ET NE FAIT PAS.
//   · L'en-tête se remplit depuis les RÉGLAGES de la maison
//     (`state:statistik`.einstellungen.datev). Un réglage manquant BLOQUE le
//     fichier et le nomme — aucun numéro de Berater n'est inventé.
//   · Konto/Gegenkonto viennent d'une table PAR CATÉGORIE (les catégories de
//     `statistik/kostenKategorien.js`, plus « erloes »), réglée par un humain.
//     Les SKR03/SKR04 ci-dessous sont des PROPOSITIONS à reprendre d'un clic,
//     jamais appliquées d'office : c'est le Steuerberater qui tient le plan
//     comptable. Une écriture dont la catégorie n'a pas de compte ne sort pas,
//     et le fichier le dit (`ohneKonto`).
//   · Konto = le compte de la CATÉGORIE (Erlös ou Aufwand) ; Gegenkonto = le
//     compte d'argent ou de créance réglé à côté. Le Soll/Haben-Kennzeichen se
//     lit donc sur le compte de catégorie : Erlös → H, Aufwand → S, et un
//     montant négatif (Gutschrift) inverse le sens (règle Q50/S063-6).
//   · Belegfeld 1 ≤ 36 signes, Belegfeld 2 ≤ 12 : un numéro qui tient garde sa
//     forme (RE-VT2609-9001) ; sinon un identifiant court et STABLE, tiré du
//     numéro d'origine (même pièce → même identifiant à chaque tirage).
//   · Les 125 colonnes du Buchungsstapel (Formatversion 13), Belegdatum en
//     TTMM — l'année est celle de l'en-tête, donc toute la période doit tenir
//     dans UN exercice.
//
//  `pruefeExtf(text)` relit un fichier rendu et nomme chaque écart aux règles
//  de champ : c'est le validateur du banc, et l'écran pourrait l'appeler.
// ============================================================
import { datevBetrag, csvFeld, datevDatum8, rechnungenZuBuchungen, manuelleRechnungenZuBuchungen,
  kostenZuBuchungen } from "./datev.js";

const two = (n) => String(n).padStart(2, "0");

/** Les 125 colonnes du Buchungsstapel EXTF 700, Formatversion 13, dans l'ordre. */
export const EXTF_SPALTEN = Object.freeze([
  "Umsatz (ohne Soll/Haben-Kz)", "Soll/Haben-Kennzeichen", "WKZ Umsatz", "Kurs",
  "Basis-Umsatz", "WKZ Basis-Umsatz", "Konto", "Gegenkonto (ohne BU-Schlüssel)",
  "BU-Schlüssel", "Belegdatum", "Belegfeld 1", "Belegfeld 2", "Skonto", "Buchungstext",
  "Postensperre", "Diverse Adressnummer", "Geschäftspartnerbank", "Sachverhalt",
  "Zinssperre", "Beleglink",
  ...Array.from({ length: 8 }, (_, i) => [`Beleginfo - Art ${i + 1}`, `Beleginfo - Inhalt ${i + 1}`]).flat(),
  "KOST1 - Kostenstelle", "KOST2 - Kostenstelle", "Kost-Menge",
  "EU-Land u. UStID (Bestimmung)", "EU-Steuersatz (Bestimmung)", "Abw. Versteuerungsart",
  "Sachverhalt L+L", "Funktionsergänzung L+L", "BU 49 Hauptfunktionstyp",
  "BU 49 Hauptfunktionsnummer", "BU 49 Funktionsergänzung",
  ...Array.from({ length: 20 }, (_, i) => [`Zusatzinformation - Art ${i + 1}`, `Zusatzinformation- Inhalt ${i + 1}`]).flat(),
  "Stück", "Gewicht", "Zahlweise", "Forderungsart", "Veranlagungsjahr",
  "Zugeordnete Fälligkeit", "Skontotyp", "Auftragsnummer", "Buchungstyp",
  "USt-Schlüssel (Anzahlungen)", "EU-Mitgliedstaat (Anzahlungen)", "Sachverhalt L+L (Anzahlungen)",
  "EU-Steuersatz (Anzahlungen)", "Erlöskonto (Anzahlungen)", "Herkunft-Kz", "Buchungs GUID",
  "KOST-Datum", "SEPA-Mandatsreferenz", "Skontosperre", "Gesellschaftername",
  "Beteiligtennummer", "Identifikationsnummer", "Zeichnernummer", "Postensperre bis",
  "Bezeichnung SoBil-Sachverhalt", "Kennzeichen SoBil-Buchung", "Festschreibung",
  "Leistungsdatum", "Datum Zuord. Steuerperiode", "Fälligkeit", "Generalumkehr (GU)",
  "Steuersatz", "Land", "Abrechnungsreferenz", "BVV-Position",
  "EU-Mitgliedstaat u. UStID (Ursprung)", "EU-Steuersatz (Ursprung)", "Abw. Skontokonto",
]);
const I = Object.freeze({ umsatz: 0, sh: 1, wkz: 2, konto: 6, gegenkonto: 7, bu: 8,
  belegdatum: 9, beleg1: 10, beleg2: 11, text: 13 });

/** Les catégories qui reçoivent un compte : « erloes » + celles de la Statistik. */
export const DATEV_KATEGORIEN = Object.freeze([
  "erloes", "material", "kraftstoff", "unterkunft", "fremdleistung", "verpflegung",
  "ausbildung", "psa_kleidung", "leasing", "steuern", "verwaltung", "frei",
]);

/** PROPOSITIONS de comptes (Konto, Gegenkonto), à confirmer par le
 *  Steuerberater. Gegenkonto : Forderungen pour l'Erlös, Bank pour l'Aufwand. */
export const SKR_VORSCHLAG = Object.freeze({
  SKR03: Object.freeze({
    erloes: ["8400", "1400"], material: ["3000", "1200"], kraftstoff: ["4530", "1200"],
    unterkunft: ["4666", "1200"], fremdleistung: ["3100", "1200"], verpflegung: ["4660", "1200"],
    ausbildung: ["4945", "1200"], psa_kleidung: ["4980", "1200"], leasing: ["4570", "1200"],
    steuern: ["4520", "1200"], verwaltung: ["4900", "1200"], frei: ["4900", "1200"],
  }),
  SKR04: Object.freeze({
    erloes: ["4400", "1200"], material: ["5000", "1800"], kraftstoff: ["6530", "1800"],
    unterkunft: ["6680", "1800"], fremdleistung: ["5900", "1800"], verpflegung: ["6650", "1800"],
    ausbildung: ["6821", "1800"], psa_kleidung: ["6850", "1800"], leasing: ["6560", "1800"],
    steuern: ["6520", "1800"], verwaltung: ["6300", "1800"], frei: ["6300", "1800"],
  }),
});

/** La proposition d'un plan, sous la forme du réglage `konten`. */
export function skrVorschlag(skr) {
  const t = SKR_VORSCHLAG[skr];
  if (!t) return {};
  return Object.fromEntries(Object.entries(t).map(([k, [konto, gegenkonto]]) => [k, { konto, gegenkonto }]));
}

const nurZiffern = (v) => String(v == null ? "" : v).trim();

/** Ce qui manque pour écrire l'EN-TÊTE — en clair, une ligne par manque. */
export function datevKopfFehlt(e) {
  const d = e || {};
  const f = [];
  const berater = nurZiffern(d.berater);
  if (!/^\d+$/.test(berater) || +berater < 1001 || +berater > 9999999) f.push("Beraternummer (1001–9999999)");
  const mandant = nurZiffern(d.mandant);
  if (!/^\d+$/.test(mandant) || +mandant < 1 || +mandant > 99999) f.push("Mandantennummer (1–99999)");
  if (!/^\d{2}-\d{2}$/.test(String(d.wjBeginn || "")) || !datevDatum8(`2000-${d.wjBeginn}`)) f.push("Beginn des Wirtschaftsjahres (MM-TT)");
  const sk = +d.sachkontenlaenge;
  if (!Number.isInteger(sk) || sk < 4 || sk > 8) f.push("Sachkontenlänge (4–8)");
  if (!SKR_VORSCHLAG[d.skr]) f.push("Kontenrahmen (SKR03 oder SKR04)");
  return f;
}

/** Le Wirtschaftsjahr qui contient `iso` (« YYYY-MM-DD »), selon `wjBeginn` « MM-TT ». */
export function wirtschaftsjahr(iso, wjBeginn) {
  const [j, m, t] = String(iso).slice(0, 10).split("-").map(Number);
  const [bm, bt] = String(wjBeginn).split("-").map(Number);
  const startJahr = (m > bm || (m === bm && t >= bt)) ? j : j - 1;
  return { beginn: `${startJahr}-${two(bm)}-${two(bt)}` };
}

// FNV-1a 32 bits : une empreinte courte, stable d'un tirage à l'autre.
function fnv(s) {
  let h = 0x811c9dc5;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36).toUpperCase().padStart(7, "0");
}
// Belegfeld 1/2 : chiffres, lettres et $ & % * + - / — le reste devient « - ».
const belegZeichen = (s) => String(s == null ? "" : s).toUpperCase().replace(/[^A-Z0-9$&%*+\-/]/g, "-");

/** Belegfeld 1 (≤ 36) : le numéro s'il tient, sinon un identifiant court et stable. */
export function belegfeld1(nr, kategorie) {
  const roh = String(nr == null ? "" : nr).trim();
  const b = belegZeichen(roh);
  if (b && b.length <= 36 && b === roh.toUpperCase()) return b;
  if (!roh) return "";
  const pref = belegZeichen(String(kategorie || "K").slice(0, 3));
  return `${pref}-${fnv(roh)}`;
}
/** Belegfeld 2 (≤ 12) : la référence courte (Auftragsnummer), sinon rien. */
export function belegfeld2(v) {
  const b = belegZeichen(String(v == null ? "" : v).trim());
  return b.length <= 12 ? b : "";
}

/** Belegdatum du Buchungsstapel : TTMM (l'année est celle de l'en-tête). */
export function belegdatumTTMM(iso) {
  const j = datevDatum8(iso);
  return j ? j.slice(6, 8) + j.slice(4, 6) : "";
}

/** Les écritures du Buchungsstapel, chacune avec sa CATÉGORIE et sa Baustelle.
 *  Recettes du registre et saisies à la main → « erloes » ; dépenses et
 *  positions → leur `kategorie`. `usedNr` = `geld.js#registerNummern`. */
export function extfSaetze({ regRows = [], manuelle = [], usedNr = null, ausgaben = [], positionen = [] } = {}) {
  const out = [];
  for (const r of regRows || []) for (const s of rechnungenZuBuchungen([r]))
    out.push({ ...s, kategorie: "erloes", baustelle: r.baustelle || "", netto: +r.eingNetto || +r.netto || 0, nr: r.nr || "" });
  for (const r of manuelle || []) for (const s of manuelleRechnungenZuBuchungen([r], usedNr))
    out.push({ ...s, kategorie: "erloes", baustelle: r.baustelle || "", nr: r.nr || r.id || "" });
  for (const k of [...(ausgaben || []), ...(positionen || [])]) for (const s of kostenZuBuchungen([k]))
    out.push({ ...s, kategorie: k.kategorie || "", baustelle: k.baustelle || "", nr: k.id || "", anr: k.anr || "" });
  return out;
}

const ERLOES = new Set(["erloes"]);

/** Le fichier EXTF complet, ou le refus nommé.
 *  @returns {{ ok, kopfFehlt:string[], fehler:string[], ohneKonto:{kategorie,anzahl,summe,saetze}[],
 *              zeilen:object[], text:string|null }} */
export function buchungsstapelExtf(saetze, einstellungen, { von, bis, bezeichnung = "Buchungsstapel", jetzt = new Date(), herkunft = "RE" } = {}) {
  const e = einstellungen || {};
  const kopfFehlt = datevKopfFehlt(e);
  const fehler = [];
  if (!datevDatum8(von) || !datevDatum8(bis)) fehler.push("Zeitraum (von/bis) fehlt");
  else if (!kopfFehlt.length) {
    const a = wirtschaftsjahr(von, e.wjBeginn).beginn;
    if (a !== wirtschaftsjahr(bis, e.wjBeginn).beginn)
      fehler.push("Der Zeitraum liegt in zwei Wirtschaftsjahren — DATEV nimmt einen Stapel je Wirtschaftsjahr.");
  }
  const konten = e.konten || {};
  const ohne = new Map();
  const zeilen = [];
  for (const s of saetze || []) {
    const betrag = +s.betrag || 0;
    if (!Math.round(betrag * 100)) continue;   // DATEV refuse un Umsatz nul
    const k = konten[s.kategorie] || {};
    const konto = nurZiffern(k.konto), gegenkonto = nurZiffern(k.gegenkonto);
    if (!/^\d+$/.test(konto) || !/^\d+$/.test(gegenkonto)) {
      const o = ohne.get(s.kategorie || "—") || { kategorie: s.kategorie || "—", anzahl: 0, summe: 0, saetze: [] };
      o.anzahl += 1; o.summe = Math.round((o.summe + betrag) * 100) / 100;
      o.saetze.push(s); ohne.set(o.kategorie, o);   // A6 23.12. : la liste montrée EST celle que le fichier laisse dehors
      continue;
    }
    const grund = ERLOES.has(s.kategorie) ? "H" : "S";
    const sh = betrag >= 0 ? grund : (grund === "H" ? "S" : "H");
    zeilen.push({ ...s, konto, gegenkonto, sollHaben: sh, betragAbs: Math.abs(betrag),
      belegdatum: belegdatumTTMM(s.datum), beleg1: belegfeld1(s.nr || s.belegfeld1, s.kategorie),
      beleg2: belegfeld2(s.anr || s.belegfeld2),
      text: String(s.buchungstext || "").replace(/[\r\n]+/g, " ").slice(0, 60) });
  }
  const ohneKonto = [...ohne.values()];
  const ok = !kopfFehlt.length && !fehler.length;
  if (!ok) return { ok, kopfFehlt, fehler, ohneKonto, zeilen, text: null };

  const wj = wirtschaftsjahr(von, e.wjBeginn).beginn;
  const k = new Array(31).fill("");
  k[0] = "EXTF"; k[1] = 700; k[2] = 21; k[3] = "Buchungsstapel"; k[4] = 13;
  k[5] = datevDatum8(jetzt) + two(jetzt.getHours()) + two(jetzt.getMinutes())
    + two(jetzt.getSeconds()) + String(jetzt.getMilliseconds()).padStart(3, "0");
  k[7] = String(herkunft).slice(0, 2); k[8] = "Josan";
  k[10] = +nurZiffern(e.berater); k[11] = +nurZiffern(e.mandant);
  k[12] = datevDatum8(wj); k[13] = +e.sachkontenlaenge;
  k[14] = datevDatum8(von); k[15] = datevDatum8(bis);
  k[16] = String(bezeichnung).slice(0, 30);
  k[18] = 1; k[19] = 0; k[20] = 0; k[21] = "EUR"; k[26] = e.skr === "SKR04" ? "04" : "03";
  const kopf = k.map((x) => (typeof x === "string" && x !== "" ? csvFeld(x, { immerQuote: true, formelSchutz: false }) : String(x))).join(";");
  const T = (v) => csvFeld(v == null ? "" : v, { immerQuote: true, formelSchutz: false });   // F12f : fichier d'import DATEV, identique à l'octet près
  const zeile = (z) => {
    const f = new Array(EXTF_SPALTEN.length).fill("");
    f[I.umsatz] = datevBetrag(z.betragAbs); f[I.sh] = T(z.sollHaben); f[I.wkz] = T("EUR");
    f[I.konto] = z.konto; f[I.gegenkonto] = z.gegenkonto;
    f[I.belegdatum] = z.belegdatum; f[I.beleg1] = T(z.beleg1); f[I.beleg2] = T(z.beleg2);
    f[I.text] = T(z.text);
    return f.join(";");
  };
  const text = [kopf, EXTF_SPALTEN.map((s) => T(s)).join(";"), ...zeilen.map(zeile)].join("\r\n") + "\r\n";
  return { ok, kopfFehlt, fehler, ohneKonto, zeilen, text };
}

// ------------------------------------------------------------
//  Le validateur : relit un fichier et nomme chaque écart.
// ------------------------------------------------------------
function felder(zeile) {
  const out = []; let cur = ""; let q = false;
  for (let i = 0; i < zeile.length; i++) {
    const c = zeile[i];
    if (q) {
      if (c === '"' && zeile[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c;
    } else if (c === '"') q = true; else if (c === ";") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur);
  return out;
}
const gueltigAAAAMMJJ = (s) => /^\d{8}$/.test(s) && !!datevDatum8(`${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`);

/** Les écarts d'un fichier aux règles de champ EXTF 700 (Buchungsstapel). Vide = conforme. */
export function pruefeExtf(text) {
  const f = [];
  const roh = String(text || "");
  if (roh.charCodeAt(0) === 0xFEFF) f.push("BOM am Dateianfang");
  const zeilen = roh.replace(/^\uFEFF/, "")
    .split("\r\n").filter((z, i, a) => z !== "" || i < a.length - 1);
  if (zeilen.length < 2) return ["Datei hat weniger als zwei Zeilen"];
  const k = felder(zeilen[0]);
  if (k.length !== 31) f.push(`Kopf: ${k.length} Felder statt 31`);
  if (k[0] !== "EXTF") f.push("Kopf 1: Kennzeichen nicht EXTF");
  if (k[1] !== "700") f.push("Kopf 2: Versionsnummer nicht 700");
  if (k[2] !== "21") f.push("Kopf 3: Formatkategorie nicht 21");
  if (k[3] !== "Buchungsstapel") f.push("Kopf 4: Formatname nicht Buchungsstapel");
  if (k[4] !== "13") f.push("Kopf 5: Formatversion nicht 13");
  if (!/^\d{17}$/.test(k[5] || "")) f.push("Kopf 6: Erzeugt am nicht AAAAMMJJHHMMSSFFF");
  if (!/^\d+$/.test(k[10] || "") || +k[10] < 1001 || +k[10] > 9999999) f.push("Kopf 11: Beraternummer fehlt/ungültig");
  if (!/^\d+$/.test(k[11] || "") || +k[11] < 1 || +k[11] > 99999) f.push("Kopf 12: Mandantennummer fehlt/ungültig");
  if (!gueltigAAAAMMJJ(k[12] || "")) f.push("Kopf 13: WJ-Beginn fehlt/ungültig");
  const sk = +k[13];
  if (!/^[4-8]$/.test(k[13] || "")) f.push("Kopf 14: Sachkontenlänge nicht 4–8");
  if (!gueltigAAAAMMJJ(k[14] || "")) f.push("Kopf 15: Datum vom fehlt/ungültig");
  if (!gueltigAAAAMMJJ(k[15] || "")) f.push("Kopf 16: Datum bis fehlt/ungültig");
  if ((k[16] || "").length > 30) f.push("Kopf 17: Bezeichnung länger als 30");
  if (gueltigAAAAMMJJ(k[14] || "") && gueltigAAAAMMJJ(k[15] || "") && k[14] > k[15]) f.push("Kopf 15/16: Datum vom nach Datum bis");
  const spalten = felder(zeilen[1]);
  if (spalten.length !== EXTF_SPALTEN.length || spalten.some((s, i) => s !== EXTF_SPALTEN[i]))
    f.push(`Spaltenkopf: ${spalten.length} Spalten, nicht die EXTF-Spaltenfolge (${EXTF_SPALTEN.length})`);
  const jahr = (k[14] || "").slice(0, 4);
  for (let n = 2; n < zeilen.length; n++) {
    const z = felder(zeilen[n]); const w = (m) => f.push(`Satz ${n - 1}: ${m}`);
    if (z.length !== EXTF_SPALTEN.length) { w(`${z.length} Felder statt ${EXTF_SPALTEN.length}`); continue; }
    if (!/^\d{1,10},\d{2}$/.test(z[I.umsatz]) || z[I.umsatz] === "0,00") w("Umsatz nicht > 0 im Format 0,00");
    if (!["S", "H"].includes(z[I.sh])) w("Soll/Haben-Kennzeichen nicht S/H");
    for (const [i, name] of [[I.konto, "Konto"], [I.gegenkonto, "Gegenkonto"]]) {
      if (!/^\d+$/.test(z[i])) w(`${name} leer/nicht numerisch`);
      else if (sk && (z[i].length < sk || z[i].length > sk + 1)) w(`${name} ${z[i]} passt nicht zur Sachkontenlänge ${sk}`);
    }
    if (!/^\d{4}$/.test(z[I.belegdatum])) w("Belegdatum nicht TTMM");
    else if (jahr) {
      const iso = `${jahr}-${z[I.belegdatum].slice(2)}-${z[I.belegdatum].slice(0, 2)}`;
      const d8 = datevDatum8(iso);
      if (!d8) w("Belegdatum kein Kalendertag");
      else if (gueltigAAAAMMJJ(k[14] || "") && gueltigAAAAMMJJ(k[15] || "") && (d8 < k[14] || d8 > k[15])) w("Belegdatum außerhalb Datum vom/bis");
    }
    if (z[I.beleg1].length > 36) w("Belegfeld 1 länger als 36");
    if (/[^A-Za-z0-9$&%*+\-/]/.test(z[I.beleg1])) w("Belegfeld 1 mit unzulässigen Zeichen");
    if (z[I.beleg2].length > 12) w("Belegfeld 2 länger als 12");
    if (z[I.text].length > 60) w("Buchungstext länger als 60");
  }
  return f;
}
