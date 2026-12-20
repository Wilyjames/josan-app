// ============================================================
//  PLANSPIEL 1215 · O7 — le nettoyage du relevé de la maquette (demande REPRISE/H1 du 15.12).
//  Le relevé V23 porte des chiffres et des phrases de l'Übungswelt (« Ist 211,5 Std. », « 69 Std. fehlen »,
//  « Baustelle A (erfunden) »). Aucun de ces chiffres n'est calculé par un lecteur de la prod : ils ne doivent jamais
//  s'afficher. Règle :
//    · un fait dont la valeur porte une quantité, ou parle de l'Übungswelt → « nicht gelesen » ;
//    · une phrase qui porte une quantité, ou parle de l'Übungswelt → retirée ;
//    · seuls restent les numéros qui NOMMENT (Bahnhof 4, Stufe 1, Kap. 11, Etappe 8, Phase 2), jamais ceux qui COMPTENT.
//  Module PUR : utilisé par scripts/planspiel-1215/fiche-auszug.cjs (à la génération) et par fiche.js (garde à la lecture).
// ============================================================
import { lookbehindErsatz } from "../../../../lib/lookbehindErsatz.js"; import { vorErsatz } from "../../../../lib/vorErsatz.js"; export const NICHT_GELESEN = "nicht gelesen";   // + repli vieux Safari (QUELLEN 18.12, pur)
export const LOHN_SATZ_EINSTELLEN = "Lohn stellst du im Lohnbereich ein, nicht hier.";

// un numéro qui nomme : précédé d'un mot de rang, un identifiant (E-0701, Z-MON-04, V1, Z1), une heure (05:40),
// une date (13.12., 05.–08.12.) ou un ordinal (« das 73. Modul »)
const NENNT = /\b(?:Selbstständigkeit|Etappen|Los|Bahnhof|Bahnhöfe|Glied|Glieder|Stufe|Stufen|Kap\.|Kapitel|Etappe|Phase|Organ|Brücke|Anschluss|Nr\.)\s*\d+(?:\s*(?:–|-|bis|und|,)\s*\d+)*|\b[A-Z]{1,4}(?:-[A-Z]{2,5})?-\d{2,4}\b|\b\d{1,2}:\d{2}\b|\b\d{1,2}\.(?:\s?[–-]\s?\d{1,2}\.)?\d{1,2}\.?(?:\d{2,4})?(?!\d)|\b\d{1,3}\.(?=\s\p{L})|\b[A-Z]{1,3}\d{1,3}[a-z]?\b/gu;
// une MESURE dite en mots (le goulot, ce qui manque, l'écart) : elle vient de l'Übungswelt, jamais d'un lecteur de la prod
const MESSWORT = /\bhakt\b|Engpass|\bfehl(?:en|t)\b|unter dem Ziel|über dem Ziel|\bim Ziel\b|\bverloren\b|\bVerlust\b/i;
const UEBUNG = /Übungswelt|\berfunden\b|Übungs-?\s?Baustelle|Beispiele? der Übung|der Übung\b/i;
/** Porte-t-il une quantité (un chiffre qui compte) ? */
export function hatMenge(t) {
  return /\d/.test(String(t == null ? "" : t).replace(NENNT, ""));
}
export const istUebung = (t) => UEBUNG.test(String(t == null ? "" : t));
export const istMessung = (t) => MESSWORT.test(String(t == null ? "" : t)) && /\d/.test(String(t == null ? "" : t));
// un horodatage de la maquette (« 14.12., 05:30 Uhr ») : c'est l'heure d'une mesure inventée
const ZEITSTEMPEL = /\b\d{1,2}\.\d{1,2}\.(?:\d{2,4})?,?\s*\d{1,2}:\d{2}|\b\d{1,2}:\d{2}\s*Uhr\b/;
let VERBOTEN = [];
/** La liste des motifs « maquette ≠ prod » (docs/planspiel-1215/audit/verboten-1215.json, 75 motifs) : jamais affichés. */
export function verbotenSetzen(muster) {
  VERBOTEN = (muster || []).map((m) => { if (typeof m === "string" && m.startsWith("(?<vor>")) return vorErsatz(m); try { return m instanceof RegExp ? m : new RegExp(m); } catch { return lookbehindErsatz(m); } }).filter(Boolean);   // QUELLEN 18.12 : vieux Safari (lookbehind illisible) → repli JS, même sens ; C2 19.12 (BESOIN lookbehind-gen 01) : « (?<vor>… » → vorErsatz, préfixe vérifié, jamais consommé
}
export const istVerboten = (t) => { const s = String(t == null ? "" : t); return VERBOTEN.some((re) => re.test(s)); };
const gesperrt = (t) => hatMenge(t) || istUebung(t) || istMessung(t) || istVerboten(t);
// les abréviations ne ferment pas une phrase
const ABK = /\b(Std|Min|Nr|Kap|ca|bzw|usw|z\.\s?B|d\.\s?h|inkl|ggf|evtl|max|min|Mio|Tsd)\./g;

/** Les phrases d'un texte, sans celles qui comptent ou parlent de l'Übungswelt. */
export function satzSaeubern(t) {
  const s = String(t == null ? "" : t).trim();
  if (!s) return "";
  const geschuetzt = s.replace(ABK, (w) => w.replace(/\./g, "\u2024"));
  const teile = geschuetzt.match(/[^.!?]+(?:[.!?]+|$)/g) || [geschuetzt];
  const aus = teile.map((x) => x.trim().replace(/\u2024/g, ".")).filter((x) => x && !gesperrt(x)).join(" ").trim();
  return istVerboten(aus) ? "" : aus;   // un motif qui court sur plusieurs phrases : toute la phrase part
}
/** Un fait [nom, valeur] : la valeur devient « nicht gelesen » si elle compte ou parle de l'Übungswelt. */
export function faktSaeubern([k, v]) {
  const mess = MESSWORT.test(String(k)) && /\d/.test(String(v == null ? "" : v));   // « wo es hakt : Bahnhof 3 » est une mesure
  const stempel = ZEITSTEMPEL.test(String(v == null ? "" : v));
  return [nameSaeubern(String(k)), gesperrt(v) || mess || stempel || istVerboten(`${k} ${v}`) ? NICHT_GELESEN : v];
}
/** Un fait sur un objet de l'Übungswelt (« Baustelle A (erfunden) ») n'a pas sa place : il est retiré. */
export const faktBleibt = ([k]) => !istUebung(k);
/** Un nom : on retire « (erfunden) » et les mots de l'Übungswelt, le reste du nom reste. */
export function nameSaeubern(n) {
  if (n == null) return n;
  // 1. « F1 · Fuhrpark-Zwilling » : le code de l'assistant va à la technique, le nom reste
  let t = String(n).replace(/^[A-Z]{1,3}\d{1,3}[a-z]?\s*·\s*/, "");
  // 2. les mots de l'Übungswelt
  t = t.replace(/\s*\((?:erfunden|Übungswelt)\)/gi, "").replace(/\s*·?\s*Übungswelt\b/gi, "");
  // 3. les nombres qui COMPTENT (« 53 Ablauf-Modelle », « ~90 », « 28 Tage ») ; ceux qui NOMMENT restent (Bahnhof 4, Stufe 1)
  const platz = [];
  t = t.replace(NENNT, (w) => { platz.push(w); return String.fromCharCode(0xe000 + platz.length - 1); })
    .replace(/(^|[\s(:,])[~≈]?\d+(?:[.,]\d+)?(?:\s*(?:%|Std\.))?(?=[\s),:]|$)/g, "$1")
    .replace(/[^\s(),:]*\d[^\s(),:]*/g, "")
    .replace(/[\ue000-\uefff]/g, (w) => platz[w.charCodeAt(0) - 0xe000]);
  for (const re of VERBOTEN) t = re.ersatz ? re.ersetzen(t, "") : t.replace(new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`), "");
  return t.replace(/\s{2,}/g, " ").replace(/\s+([,:)])/g, "$1").replace(/\(\s*\)/g, "").replace(/\(\s+/g, "(").replace(/\s+:/g, ":").replace(/:\s*,\s*/g, ": ").replace(/,\s*,/g, ",").trim();
}
/** Un élément du relevé, nettoyé. Le Lohn garde sa phrase grise. */
export function elementSaeubern(e) {
  if (!e) return e;
  const lohn = !!e.lohn;
  // un nom réduit à son code (« Z23 ») : on le nomme par son fenêtre ; le code reste dans la technique
  let name = nameSaeubern(e.name);
  if (e.name && !name) name = String(e.name).split(/\s+/)[0];   // « Sakra vor Ort » → « Sakra » : jamais un nom vide
  if (name && /^[A-Z]{1,3}\d{1,3}[a-z]?$/.test(name)) { const f = (e.fakten || []).find(([k]) => k === "Fenster"); name = f && f[1] && !istUebung(f[1]) ? `Assistent im Fenster „${f[1]}“` : "Assistent"; }
  return {
    ...e,
    name,
    kurz: lohn ? LOHN_SATZ_EINSTELLEN : istUebung(e.kurz) || istMessung(e.kurz) || istVerboten(e.kurz) ? "" : nameSaeubern(e.kurz || ""),
    satz: satzSaeubern(e.satz),
    fakten: (e.fakten || []).filter(faktBleibt).map(faktSaeubern),
    zustandText: "",
  };
}
