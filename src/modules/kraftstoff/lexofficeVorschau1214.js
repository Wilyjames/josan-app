// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — « Vor dem Senden prüfen » : tout ce qui part à Lexoffice, réglable avant l'envoi.
//  Ordre de la propriétaire : « Où sont les détails ? Le nom du Beleg, là où on règle le montant, etc. On doit pouvoir TOUT
//  paramétrer avant l'envoi. »
//  Clé hotfix:lexoffice_vorschau_1214 (AUS = la prod d'hier, à l'octet : rien d'ici n'est appelé, la feuille n'est pas montée).
//  Serveur : kraftstoff_lexoffice_vorschau_senden (20261214161000) — mêmes règles qu'ici (22023), droit jugé (42501),
//  surcharge + trace + Freigabe dans la même transaction. Fonction de bord : kern.js voucherDaten applique la surcharge.
//  Logique pure ici ; l'écran : components/LexofficeVorschauBlatt.jsx. PAIE : aucun lien.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { betragLesen, bezeichnungFehler, vorgaben } from "./lexofficeStatus.js";

export const LEXOFFICE_VORSCHAU_SCHALTER = "hotfix:lexoffice_vorschau_1214";
export function lexofficeVorschauAn() { try { return schalterAn(LEXOFFICE_VORSCHAU_SCHALTER) === true; } catch { return false; } }

export const MWST_SAETZE = Object.freeze([19, 7, 0]);
/** La catégorie d'aujourd'hui (fonction de bord, LEXOFFICE_CATEGORY_ID par défaut) — la seule dont l'id est connu. */
export const KATEGORIE_HEUTE = "Fahrtkosten MA";

const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const komma = (n) => (n == null || !Number.isFinite(Number(n)) ? "" : Number(n).toFixed(2).replace(".", ","));
const cent = (n) => Math.round(Number(n) * 100);
/** « 12,34 » / « 12.34 » / « 0 » → nombre ≥ 0 à 2 décimales, sinon null (la TVA peut valoir 0). */
export function steuerLesen(text) {
  const t = String(text == null ? "" : text).trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Number(t);
}
/** La TVA comprise dans un brut, au taux donné — même arrondi que la fonction de bord (19 % : round(brut·19/119)). */
export function steuerAus(brutto, satz) {
  const b = Number(brutto);
  if (!Number.isFinite(b) || b <= 0) return null;
  const s = Number(satz);
  return Math.round((cent(b) * s) / (100 + s)) / 100;
}

/** Les valeurs proposées : ce que l'app sait déjà (= ce qui partirait aujourd'hui sans rien toucher). */
export function vorschauVorgaben(z, name = "") {
  const v = vorgaben(z, name);
  const brutto = betragLesen(v.betrag);
  const datum = DATUM.test(String((z && z.beleg_datum) || "").slice(0, 10)) ? String(z.beleg_datum).slice(0, 10) : "";
  return Object.freeze({
    lieferant: v.bezeichnung,
    datum,
    leistung_datum: "",
    brutto: v.betrag,
    mwst_satz: 19,
    steuer: komma(brutto == null ? null : steuerAus(brutto, 19)),
    bemerkung: "Tankbeleg " + String((z && z.voucher_nummer) || "").trim(),
    faellig: "",
    kategorie_id: "",
    personInBemerkung: true,
    steuerVonHand: false,
  });
}

/** Un champ change : la TVA suit le brut et le taux tant qu'elle n'a pas été saisie à la main. Pure. */
export function vorschauSetzen(f, feld, wert) {
  const n = { ...f, [feld]: wert };
  if (feld === "steuer") n.steuerVonHand = true;
  if ((feld === "brutto" || feld === "mwst_satz") && !n.steuerVonHand) {
    const b = betragLesen(n.brutto);
    n.steuer = b == null ? "" : komma(steuerAus(b, n.mwst_satz));
  }
  if (feld === "mwst_satz" && Number(wert) === 0) { n.steuer = "0,00"; n.steuerVonHand = false; }
  return n;
}

/** Le net affiché : brut − TVA (« — » si illisible). */
export function nettoText(f) {
  const b = betragLesen(f.brutto);
  const s = steuerLesen(f.steuer);
  if (b == null || s == null || s >= b) return "—";
  return komma((cent(b) - cent(s)) / 100);
}

/** Les champs modifiés, avec la valeur d'origine telle qu'affichée : { feld: "vorher" }. Pure. */
export function vorschauGeaendert(f, o) {
  const aus = {};
  const gleich = {
    lieferant: (a, b) => String(a).trim() === String(b).trim(),
    brutto: (a, b) => betragLesen(a) === betragLesen(b),
    steuer: (a, b) => steuerLesen(a) === steuerLesen(b),
    mwst_satz: (a, b) => Number(a) === Number(b),
    bemerkung: (a, b) => String(a).trim() === String(b).trim(),
    personInBemerkung: (a, b) => !!a === !!b,
  };
  for (const k of ["lieferant", "datum", "leistung_datum", "faellig", "brutto", "mwst_satz", "steuer", "bemerkung", "kategorie_id", "personInBemerkung"]) {
    const g = gleich[k] || ((a, b) => String(a || "") === String(b || ""));
    if (!g(f[k], o[k])) aus[k] = o[k];
  }
  return aus;
}

const tageZwischen = (a, b) => Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 86400000);
const echtesDatum = (t) => DATUM.test(t) && new Date(t + "T12:00:00Z").toISOString().slice(0, 10) === t;
/** La première faute (texte allemand), ou null — les règles du serveur (22023). */
export function vorschauFehler(f, o, person = "") {
  const bez = bezeichnungFehler(f.lieferant);
  if (bez) return bez.replace(/^Bezeichnung/, "Lieferant");
  const b = betragLesen(f.brutto);
  if (b == null) return "Bruttobetrag: größer als 0, höchstens 5000, höchstens 2 Nachkommastellen";
  for (const [k, titel] of [["datum", "Belegdatum"], ["leistung_datum", "Leistungsdatum"], ["faellig", "Fälligkeit"]]) {
    const t = String(f[k] || "");
    if (!t) { if (k === "datum") return "Belegdatum fehlt"; continue; }
    if (!echtesDatum(t) || (o.datum && Math.abs(tageZwischen(t, o.datum)) > 366)) return titel + ": ein gültiges Datum (höchstens ein Jahr vom Beleg entfernt)";
  }
  if (!MWST_SAETZE.includes(Number(f.mwst_satz))) return "MwSt-Satz: 0, 7 oder 19 %";
  const s = steuerLesen(f.steuer);
  if (s == null || s >= b || (Number(f.mwst_satz) === 0 && s !== 0)) return "MwSt-Betrag: mindestens 0, kleiner als der Bruttobetrag, höchstens 2 Nachkommastellen (bei 0 % genau 0)";
  const bem = bemerkungMitPerson(f, person);
  if (!String(f.bemerkung || "").trim() || bem.length > 250 || /[\r\n\t]/.test(bem)) return "Bemerkung: 1 bis 250 Zeichen, eine Zeile";
  return null;
}

/** (c) La Bemerkung qui part : « … · Person: <nom> » quand la case est cochée (par défaut) et qu'une personne est connue. */
export function bemerkungMitPerson(f, person = "") {
  const b = String(f.bemerkung || "").trim();
  const p = String(person || "").trim();
  return f.personInBemerkung && p ? b + " · Person: " + p : b;
}

/** Ce qui part au serveur : Lieferant et Brutto par les paramètres d'hier (null = inchangé), le reste dans `werte`
 *  (seules les valeurs qui diffèrent de la proposition). Pure. */
export function vorschauAuftrag(f, o, person = "") {
  const g = vorschauGeaendert(f, o);
  const werte = {};
  if ("datum" in g) werte.datum = f.datum;
  if ("leistung_datum" in g && f.leistung_datum) werte.leistung_datum = f.leistung_datum;
  if ("mwst_satz" in g) werte.mwst_satz = Number(f.mwst_satz);
  const steuer = steuerLesen(f.steuer);
  const b = betragLesen(f.brutto);
  if (steuer != null && b != null && steuer !== steuerAus(b, f.mwst_satz)) werte.steuer = steuer;
  if (f.faellig) werte.faellig = f.faellig;
  if (f.kategorie_id) werte.kategorie_id = f.kategorie_id;
  const bem = bemerkungMitPerson(f, person);
  if (bem !== String(o.bemerkung).trim()) werte.bemerkung = bem;
  return {
    aend: { bezeichnung: "lieferant" in g ? String(f.lieferant).trim() : null, betrag: "brutto" in g ? b : null },
    werte,
  };
}

/** L'envoi : surcharge + trace + Freigabe, une transaction (kraftstoff_lexoffice_vorschau_senden). */
export async function lexofficeVorschauSenden(belegId, teilId, { bezeichnung = null, betrag = null } = {}, werte = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_vorschau_senden", {
    p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag, p_werte: werte || {} });
  if (error) throw new Error(error.message || "Senden abgelehnt");
  return data;
}

/** (3) « Mit Lexoffice abgeglichen: nicht vorhanden » dit : Lexoffice a été interrogé (même numéro, ou même montant à ±1 jour),
 *  rien trouvé. La phrase claire de la clé. */
export function abgleichKlartext(zeit) {
  return "Noch nicht in Lexoffice — wird beim Senden angelegt (geprüft " + zeit + ")";
}

/** Le jour « JJ.MM.AAAA » d'une date ISO, pour « vorher: … ». */
export function datumAnzeige(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "—";
}

/** (a) Les catégories d'achat LUES chez Lexoffice (cache serveur, relevé du jour par la fonction de bord) — seulement celles
 *  du dernier relevé. Liste vide (rien lu, ou lecture impossible) : la catégorie d'hier reste, en lecture. */
export async function lexofficeKategorienLaden() {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.from("kraftstoff_lexoffice_kategorien").select("id,name,gruppe,gelesen_am").order("name", { ascending: true }).limit(500);
    if (error || !Array.isArray(data) || !data.length) return [];
    const neu = Math.max(...data.map((k) => Date.parse(k.gelesen_am) || 0));
    return data.filter((k) => (Date.parse(k.gelesen_am) || 0) >= neu - 3600000).map((k) => ({ id: k.id, name: k.name, gruppe: k.gruppe || null }));
  } catch { return []; }
}

// ---- AUTO-GELD (14.12, incident 21:49Z, 20261214160200) : « Vor dem Senden prüfen » depuis la carte du Geld-Autopilot ----
//  La carte ne libère rien : elle demande à la ligne Lexoffice du Beleg d'ouvrir SA feuille (le geste humain d'aujourd'hui).
export const LEXOFFICE_PRUEFEN_EREIGNIS = "josan:lexoffice-pruefen";
/** La carte : « ouvre la feuille de ce Beleg » (sans DOM : rien). */
export function lexofficePruefenBitten({ belegId, teilId = null } = {}) {
  if (typeof window === "undefined" || belegId == null) return false;
  window.dispatchEvent(new CustomEvent(LEXOFFICE_PRUEFEN_EREIGNIS, { detail: { belegId: String(belegId), teilId: teilId || null } }));
  return true;
}
/** La ligne Lexoffice d'un Beleg écoute ; `oeffnen(i)` = son geste « An Lexoffice freigeben » (la feuille, clé AN). */
export function lexofficePruefenHoeren(belegId, zeilen, oeffnen) {
  if (typeof window === "undefined" || belegId == null || !Array.isArray(zeilen)) return undefined;
  const f = (e) => {
    const d = (e && e.detail) || {};
    if (String(d.belegId) !== String(belegId)) return;
    const i = zeilen.findIndex((z) => z && z.status === "wartet_freigabe" && (d.teilId == null || (z.teil_id || null) === d.teilId));
    if (i >= 0) oeffnen(i);
  };
  window.addEventListener(LEXOFFICE_PRUEFEN_EREIGNIS, f);
  return () => window.removeEventListener(LEXOFFICE_PRUEFEN_EREIGNIS, f);
}
