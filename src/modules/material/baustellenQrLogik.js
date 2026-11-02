// ============================================================
//  K4 · Meldung 11 des Inhabers (Koordinator #43, 30.10.2026) —
//  « Der Ausgabe-QR-Code für Material gilt je Baustelle, nicht je Material. »
//
//  IST (Basis ad11ace5f) : un QR par ARTICLE (`?mat=<id>`, Einzel-QR
//  `&unit=N`). Le salarié scanne l'article, choisit UNE Baustelle dans la
//  liste, une quantité, et la porte `bewegungBuchen` écrit UNE Ausgabe.
//
//  SOLL : un QR d'AUSGABE par Baustelle. Scan → liste des articles du Lager
//  avec quantité → une Ausgabe par ligne SUR CETTE Baustelle, par la MÊME
//  porte `bewegungBuchen` (droits, plafonds, Empfänger : rien ne change). Le
//  QR d'article reste, pour identifier la pièce.
//
//  LE JETON : `state:material.baustellenQr[<clé de la Baustelle>]` =
//  { baustelle, token, erzeugtAm, erzeugtVon, alt: [anciens jetons] }.
//  Le lien est `?mat=bs.<token>` : il passe par le deep-link Material qui
//  existe déjà (App.jsx n'est pas touché). Un seul jeton valable par
//  Baustelle ; le renouveler rend l'ancien caduc (nommé « ersetzt »).
//  Rien n'est migré : une Baustelle sans entrée n'a simplement pas encore
//  de QR, et les Ausgaben déjà écrites ne bougent pas.
//
//  Ce fichier est PUR (aucun magasin) : la porte vit dans baustellenQr.js.
// ============================================================
import { clean } from "../../lib/format.js";
import { matDeepLink } from "../../lib/qr.js";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const TOKEN_LAENGE = 10;
export const BS_QR_PREFIX = "bs.";
export const BS_QR_ERSETZT = "Dieser Baustellen-QR-Code wurde ersetzt — bitte den neuen Code verwenden.";
export const BS_QR_UNBEKANNT = "Dieser Baustellen-QR-Code ist unbekannt.";

/** La clé d'une Baustelle dans `baustellenQr` : son nom normalisé. */
export function bsQrSchluessel(baustelle) {
  return clean(baustelle).toLowerCase().replace(/\s+/g, " ");
}

/** Un jeton neuf, absent de `belegt` ; "" après `versuche` tirages ratés. */
export function bsQrTokenNeu(belegt = new Set(), zufall = Math.random, versuche = 24) {
  const n = ALPHABET.length;
  for (let i = 0; i < versuche; i++) {
    let t = "";
    for (let j = 0; j < TOKEN_LAENGE; j++) t += ALPHABET[Math.min(n - 1, Math.max(0, Math.floor(Number(zufall()) * n) || 0))];
    if (!belegt.has(t)) return t;
  }
  return "";
}

/** Tous les jetons jamais émis (en vigueur et anciens), toutes Baustellen. */
export function bsQrAlleTokens(baustellenQr = {}) {
  const s = new Set();
  for (const e of Object.values(baustellenQr || {})) {
    if (!e) continue;
    if (e.token) s.add(e.token);
    for (const t of e.alt || []) s.add(t);
  }
  return s;
}

/** Le lien imprimé sur le QR d'Ausgabe d'une Baustelle. */
export function bsQrLink(token, base) {
  return matDeepLink(BS_QR_PREFIX + token, base);
}

/** Le jeton d'un texte scanné (URL complète, valeur `mat=` déjà extraite, ou
 *  jeton nu préfixé) ; "" si ce n'est pas un QR de Baustelle. */
export function bsQrTokenAusText(text) {
  let t = String(text == null ? "" : text).trim();
  const m = t.match(/[?&]mat=([^&\s]+)/i);
  if (m) { try { t = decodeURIComponent(m[1]); } catch { t = m[1]; } }
  const r = t.match(/^bs\.([a-z0-9]{6,32})$/i);
  return r ? r[1].toLowerCase() : "";
}

/** Résout un jeton : { baustelle, eintrag } s'il est EN VIGUEUR ;
 *  { ersetzt: baustelle } s'il a été remplacé ; { unbekannt: true } sinon. */
export function bsQrAufloesen(token, baustellenQr = {}) {
  const t = String(token || "").toLowerCase();
  if (!t) return { unbekannt: true };
  for (const e of Object.values(baustellenQr || {})) {
    if (!e) continue;
    if (e.token === t) return { baustelle: e.baustelle, eintrag: e };
  }
  for (const e of Object.values(baustellenQr || {})) {
    if (e && (e.alt || []).includes(t)) return { ersetzt: e.baustelle };
  }
  return { unbekannt: true };
}

/** L'entrée de la Baustelle après un nouveau QR (l'ancien jeton rangé dans
 *  `alt`, il ne revient jamais). null si aucun jeton libre. */
export function bsQrNeu(baustellenQr = {}, baustelle, { wer = null, zufall = Math.random, jetzt = new Date() } = {}) {
  const key = bsQrSchluessel(baustelle);
  if (!key) return null;
  const alt = (baustellenQr || {})[key] || null;
  const token = bsQrTokenNeu(bsQrAlleTokens(baustellenQr), zufall);
  if (!token) return null;
  return {
    key,
    eintrag: {
      baustelle: clean(baustelle), token, erzeugtAm: new Date(jetzt).toISOString(), erzeugtVon: clean(wer) || null,
      alt: [...((alt && alt.alt) || []), ...(alt && alt.token ? [alt.token] : [])].slice(-50),
    },
  };
}

/** Les lignes d'une Ausgabe par Baustellen-QR, nettoyées : quantité > 0
 *  seulement, un article une fois (les quantités d'un même article
 *  s'additionnent). Rend { zeilen, fehler } — un refus nomme son motif. */
export function bsAusgabeZeilen(eingabe = [], inventar = []) {
  const je = new Map();
  for (const z of eingabe || []) {
    if (!z || !z.artikelId) continue;
    const m = Number(String(z.menge ?? "").replace(",", "."));
    if (!(m > 0)) continue;
    je.set(z.artikelId, (je.get(z.artikelId) || 0) + m);
  }
  const zeilen = [...je].map(([artikelId, menge]) => ({ artikelId, menge }));
  if (!zeilen.length) return { zeilen, fehler: "Keine Menge eingetragen — mindestens ein Material wählen." };
  const fremd = zeilen.find((z) => !(inventar || []).some((a) => a && a.id === z.artikelId));
  if (fremd) return { zeilen, fehler: "Artikel nicht gefunden" };
  return { zeilen, fehler: null };
}

// ============================================================
//  K1-MATERIAL-FIX-2 · 31.10.2026 (Teil B) — DER AUSGABE-QR JE BAUSTELLE IST
//  AUS, NICHT GELÖSCHT. Inhaber, 31.10. ~08:45Z : « Je n'ai jamais dit qu'il
//  faut un QR code par Baustelle. Le QR code, c'est par matériel. […] Mais pas
//  un QR code par Baustelle. » Schalter read_from["material:baustellen_qr"] =
//  "an" blendet ihn wieder ein ; Standard AUS. Daten (state:material.baustellenQr),
//  Türen und Bank bleiben ; der Inhaber entscheidet endgültig.
// ============================================================
export const BS_QR_SCHALTER = "material:baustellen_qr";
export const BS_QR_AUS = "Der Ausgabe-QR je Baustelle ist ausgeschaltet — bitte den QR-Code am Material scannen.";

// ============================================================
//  HOTFIX material-ux · K1-BAU-MATUX (Inhaber 01.11.2026) — « Ausgabe-QR je
//  Baustelle für ALLE Baustellen automatisch da, ohne Klick. »
//  Die Tokens legt der SERVER an (material_bs_qr_ergaenzen, Migration
//  20261101574000) ; hier nur die reine Auswahl : welche Baustellen haben
//  noch KEINEN Eintrag (ein gesperrter Eintrag zählt als Eintrag — gesperrt
//  bleibt gesperrt), und die Zeilen, die die Tür erwartet.
// ============================================================
/** Die Baustellen ohne Eintrag in `baustellenQr`, einmal je Schlüssel. */
export function bsQrFehlend(baustellen = [], baustellenQr = {}) {
  const gesehen = new Set();
  const out = [];
  for (const b of baustellen || []) {
    const key = bsQrSchluessel(b);
    if (!key || gesehen.has(key)) continue;
    gesehen.add(key);
    if (!(baustellenQr || {})[key]) out.push(clean(b));
  }
  return out;
}

/** Die Zeilen für material_bs_qr_ergaenzen : { schluessel, name }. */
export function bsQrErgaenzenZeilen(baustellen = []) {
  return (baustellen || []).map((b) => ({ schluessel: bsQrSchluessel(b), name: clean(b) })).filter((z) => z.schluessel);
}
