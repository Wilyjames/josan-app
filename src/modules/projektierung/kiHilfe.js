// ============================================================
//  16.11.2026 · PROJEKTIERUNG · LA KI-HILFE, EN OPTION (éteinte par défaut)
//
//  Décision : la lecture du Vordruck 132.0118V10 reste DÉTERMINISTE
//  (siplaLesen.js / siplaModell.js : exacte et vérifiable). La KI ne lit pas
//  le plan à sa place ; elle ne fait que PROPOSER une valeur pour une rubrique
//  que le Lesebericht dit « unsicher » ou « nicht gefunden », et seulement
//  pour les champs que `korrigieren` (dossier.js) accepte. Rien n'est écrit
//  seul : l'utilisateur accepte une proposition à la fois
//  (`vorschlagUebernehmen` → `korrigieren`, tracé « Vorschlag der KI übernommen »).
//
//  Trois verrous, tous nécessaires pour qu'un octet parte :
//    1. le réglage de la maison `haus.ki.an === true` (défaut : absent = aus) ;
//    2. un fournisseur autre que `KI_ANBIETER_AUS` (le défaut, sans réseau) ;
//    3. l'interrupteur de la maison `smart.kein_modell` n'est PAS sur « ein »
//       (CH13, frontière des données : docs/smart/CH13-FRONTIERE-DES-DONNEES.md).
//
//  La passerelle de la maison (supabase/functions/assistent-ki, Cloudflare
//  Workers AI, gratuite) existe, mais son contrat n'a qu'UN métier :
//  reformuler une phrase de 400 signes au plus en une phrase-modèle de
//  l'assistant (src/lib/ki/kiVertrag.js). Elle ne sait pas recevoir une page
//  de SiPla ni rendre des valeurs : la brancher ici demanderait une fonction
//  serveur neuve (ou un second métier), décision du propriétaire. Ce fichier
//  livre donc l'interface et le fournisseur « aus » ; `kiAnbieterMitAufruf`
//  accepte l'appel le jour où cette fonction existe.
// ============================================================
import { korrigieren, KORREKTUR_FELDER } from "./dossier.js";
import { offeneRubriken } from "./lesebericht.js";
import { smartSchalterAn, SMART_SCHALTER } from "../smart/schalter.js";

export const KI_VERMERK = "Vorschlag der KI übernommen";
export const KI_MAX_ZEICHEN = 12000;
export const KI_MAX_BEGRUENDUNG = 300;
export const KI_DATENSCHUTZ_SATZ = "Mit der KI-Hilfe verlassen Texte des Sicherungsplans dieses Gerät: Die Seiten mit unsicher oder nicht gelesenen Angaben werden an einen KI-Dienst außerhalb des Hauses geschickt. Ein Sicherungsplan enthält Namen (Fachautor, Verantwortliche, Sicherungsunternehmen) und Ortsangaben: Erkennbare Namen, E-Mail-Adressen und Telefonnummern werden vorher geschwärzt, eine vollständige Schwärzung ist aber nicht garantiert. Die KI schlägt nur vor, übernommen wird jede Angabe einzeln von Hand.";

/** Le fournisseur par défaut : aucun appel, aucune proposition. */
export const KI_ANBIETER_AUS = Object.freeze({ name: "aus", aktiv: false, vorschlagen: async () => [] });

/** La KI est-elle permise par la maison ? (`haus.ki = { an: true }`, rien d'autre.) */
export const kiErlaubt = (haus) => Boolean(haus && haus.ki && haus.ki.an === true) && !smartSchalterAn(SMART_SCHALTER.KEIN_MODELL);

const ZEILE_MIT_PERSON = /^(Fachautor|Name|Verantwortlich|Ansprechpartner|Aufsteller|Unterschrift|Für die sachliche Richtigkeit|Telefon|Tel\.|Mobil|E-Mail)\b/i;
/** Noircit ce qui désigne une personne (même règle que le serveur pour e-mail et téléphone). */
export function schwaerzen(text) {
  return String(text ?? "")
    .split("\n")
    .map((z) => (ZEILE_MIT_PERSON.test(z.trim()) ? "[…]" : z))
    .join("\n")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[…]")
    .replace(/(?:\+|\b)\d(?: ?\d){8,}\b/g, "[…]");
}

/**
 * Ce qui partirait : seulement les pages des rubriques ouvertes, noircies,
 * bornées. `seitenText` : [{ seite, text }] ou un texte.
 */
export function kiAnfrage({ seitenText, lesebericht }) {
  const offen = offeneRubriken(lesebericht);
  if (!offen.length) return null;
  const seiten = new Set(offen.map((z) => z.seite).filter((s) => s != null));
  const liste = Array.isArray(seitenText) ? seitenText : [{ seite: null, text: String(seitenText || "") }];
  const text = liste.filter((s) => !seiten.size || s.seite == null || seiten.has(s.seite))
    .map((s) => `${s.seite != null ? `--- Seite ${s.seite} ---\n` : ""}${schwaerzen(s.text)}`)
    .join("\n").slice(0, KI_MAX_ZEICHEN);
  if (!text.trim()) return null;
  return {
    auftrag: "Vordruck 132.0118V10: schlage für die genannten Felder je einen Wert vor, nur aus dem Text, mit Seite und kurzer Begründung. Kein Wert erfinden; unbekannt = weglassen.",
    felder: offen.map((z) => ({ feld: z.pfad, titel: z.titel, zustand: z.zustand })),
    text,
  };
}

function wertPruefen(feld, w) {
  const name = feld.split(".").pop();
  const n = typeof w === "string" ? Number(w.replace(",", ".")) : w;
  if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return null;
  if (name === "massnahme") return Number.isInteger(n) && n >= 1 && n <= 8 ? n : null;
  if (name === "vZulKmh" || name === "vArbeitKmh") return n <= 300 ? n : null;
  return n;
}

/** La réponse d'un fournisseur, JUGÉE : seuls les champs ouverts, des valeurs valides. */
export function vorschlaegeLesen(roh, lesebericht) {
  const offen = new Map(offeneRubriken(lesebericht).map((z) => [z.pfad, z]));
  const aus = [];
  for (const v of Array.isArray(roh) ? roh : []) {
    if (!v || typeof v !== "object" || !offen.has(v.feld)) continue;
    const wert = wertPruefen(v.feld, v.wertVorschlag);
    if (wert == null) continue;
    if (aus.some((a) => a.feld === v.feld)) continue;
    const seite = Number.isInteger(v.seite) && v.seite > 0 ? v.seite : null;
    aus.push({ feld: v.feld, wertVorschlag: wert, begruendung: String(v.begruendung || "").slice(0, KI_MAX_BEGRUENDUNG), seite });
  }
  return aus;
}

/**
 * Les propositions de la KI. Ne rend QUE `[{ feld, wertVorschlag, begruendung, seite }]`,
 * jamais un modèle modifié. Sans permission de la maison ou avec le
 * fournisseur « aus » : `[]`, sans appel.
 */
export async function kiVorschlaege({ seitenText, modell, lesebericht }, anbieter = KI_ANBIETER_AUS, { haus } = {}) {
  if (!anbieter || anbieter.aktiv !== true || typeof anbieter.vorschlagen !== "function") return [];
  if (!kiErlaubt(haus) || !modell) return [];
  const anfrage = kiAnfrage({ seitenText, lesebericht });
  if (!anfrage) return [];
  let roh;
  try { roh = await anbieter.vorschlagen(anfrage); } catch { return []; }
  return vorschlaegeLesen(roh, lesebericht);
}

/**
 * Un fournisseur sur un appel donné (la future fonction serveur de la maison).
 * `aufruf(anfrage)` → `{ data: { vorschlaege: [...] } }` ou `{ error }`.
 */
export function kiAnbieterMitAufruf(aufruf, { name = "haus", zeitlimitMs = 15000 } = {}) {
  if (typeof aufruf !== "function") return KI_ANBIETER_AUS;
  return {
    name, aktiv: true,
    async vorschlagen(anfrage) {
      let uhr = null;
      const limit = new Promise((res) => { uhr = setTimeout(() => res({ error: { status: 408 } }), zeitlimitMs); });
      const r = await Promise.race([Promise.resolve(aufruf(anfrage)).finally(() => clearTimeout(uhr)), limit]);
      return r && !r.error && r.data && Array.isArray(r.data.vorschlaege) ? r.data.vorschlaege : [];
    },
  };
}

/** Accepte UNE proposition : `korrigieren` du dossier, puis la trace « Vorschlag der KI übernommen ». */
export function vorschlagUebernehmen(dossier, vorschlag, { akteur, zeit }) {
  const m = String((vorschlag && vorschlag.feld) || "").match(/^gleise\.((?:agl|ngl)\d+)\.(\w+)$/);
  if (!m || !KORREKTUR_FELDER.includes(m[2])) return { fehler: "feld_unbekannt" };
  const r = korrigieren(dossier, { gleis: m[1], feld: m[2], wert: vorschlag.wertVorschlag, akteur, zeit });
  if (r.fehler) return r;
  const spur = [...r.dossier.spur];
  spur[spur.length - 1] = { ...spur[spur.length - 1], quelle: "ki", vermerk: KI_VERMERK, begruendung: vorschlag.begruendung || "", seite: vorschlag.seite ?? null };
  return { dossier: { ...r.dossier, spur } };
}
