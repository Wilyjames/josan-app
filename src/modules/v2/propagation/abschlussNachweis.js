// ============================================================
//  V2 · PROPAGATION · abschlussNachweis.js (compte 3, lot c3/v2-abschluss-nachweis-1220, 20.12.2026)
//  Concept §12.1, tableau, ligne « Échéance d'un titre ou d'une instruction » (l. 894, 12-11) : le dossier ne se clôt que sur
//  « une preuve valide à la date ou une affectation autorisée de remplacement ». Clé concept:v2_abschluss_nachweis_1220 (AUS).
//  Avant : seul l'événement `nachweis_ablauf` existait, et le dossier se fermait sur la seule marque « Ergebnis geprüft ».
//
//  Source réelle de la preuve : la Vorschau des Nachweise (src/lib/vorschauAblauf.js, un dossier par personne et par pièce :
//  `id`, `stueck.gueltigBis`, `schichten[{ einsatzId, tag }]`), celle-là même qui émet le fait du serveur
//  (zwillingZustand/n3Emittenten1213.js `nachweisEreignisse` : objektRef = kurzHash(`nachweis|${id}`)). Le rattachement se fait
//  par CET identifiant (jamais par un texte). L'affectation de remplacement : lue par l'appelant (aucune source aujourd'hui).
//  Ce qui n'est pas lu s'écrit « nicht gelesen », et le dossier reste ouvert (jamais « erfüllt » par défaut).
//  Écran : aucune personne, aucun nom de pièce, aucun id, aucun lieu, aucun montant ; seulement des nombres de Schichten et une date.
//  PUR : aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { kurzHash } from "../../zwillingZustand/kurzHash.js";

export const V2_ABSCHLUSS_NACHWEIS_SCHALTER = "concept:v2_abschluss_nachweis_1220";
/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function abschlussNachweisAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_ABSCHLUSS_NACHWEIS_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
/** « AAAA-MM-JJ » (jour du calendrier, tel que la Vorschau le donne) → même chaîne ; illisible → null. */
const isoTag = (v) => { const m = ISO_TAG.exec(txt(v).slice(0, 10)); return m && txt(v).length >= 10 ? `${m[1]}-${m[2]}-${m[3]}` : null; };
/** « AAAA-MM-JJ » → « TT.MM.JJJJ ». */
export function tagText(iso) { const m = ISO_TAG.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; }
const schichtenWort = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`;

/** Un dossier dont une cause est « Nachweis läuft ab ». */
export const nachweisDossier = (d) => !!d && (d.ursachen || []).some((u) => u && u.typ === "nachweis_ablauf");

/**
 * L'état de la preuve d'UNE pièce. `z` = { gueltigBis: "AAAA-MM-JJ"|null, schichten: [{ tag: "AAAA-MM-JJ", ersatz: true|false|null }] }
 * lu par l'appelant. Une Schicht est tenue si la pièce est valide à sa date (gueltigBis ≥ tag), sinon si une affectation de
 * remplacement est autorisée (ersatz === true). → { gelesen, zu, text }
 */
export function nachweisZustand(z) {
  if (!z || typeof z !== "object" || Array.isArray(z)) return { gelesen: false, zu: false, text: "Nachweis zum Termin: nicht gelesen" };
  const liste = Array.isArray(z.schichten) ? z.schichten : null;
  if (!liste || !liste.length) return { gelesen: false, zu: false, text: "Betroffene Schichten: nicht gelesen" };
  const gbRoh = z.gueltigBis;
  const gb = isoTag(gbRoh);
  const gbGelesen = gb !== null || gbRoh === null;   // null = la pièce n'a pas de validité lue après l'échéance ; autre chose d'illisible = non lu
  let gueltig = 0, ersatz = 0, ohne = 0, offen = 0, tagFehlt = 0, ab = null;
  for (const s of liste) {
    const tag = isoTag(s && s.tag);
    if (!tag) { tagFehlt += 1; continue; }
    if (gb && gb >= tag) { gueltig += 1; continue; }
    if (s.ersatz === true) { ersatz += 1; continue; }
    if (ab === null || tag < ab) ab = tag;
    if (s.ersatz === false) ohne += 1; else offen += 1;
  }
  const n = liste.length;
  const zu = gueltig + ersatz === n;
  const teile = [];
  if (gueltig) teile.push(`gültiger Nachweis zum Termin für ${schichtenWort(gueltig)}${gb ? ` (gültig bis ${tagText(gb)})` : ""}`);
  if (ersatz) teile.push(`zulässige Ersatzzuteilung für ${schichtenWort(ersatz)}`);
  if (ohne) teile.push(`keine zulässige Ersatzzuteilung für ${schichtenWort(ohne)}`);
  if (offen) teile.push(`Ersatzzuteilung für ${schichtenWort(offen)}: nicht gelesen`);
  if (tagFehlt) teile.push(`Datum von ${schichtenWort(tagFehlt)}: nicht gelesen`);
  if (!gbGelesen) teile.push("gültig bis: nicht gelesen");
  const gelesen = gbGelesen && !offen && !tagFehlt;
  const text = zu ? `Nachweis erfüllt: ${teile.join(", ")}`
    : `Nachweis offen${ab ? ` ab ${tagText(ab)}` : ""}: ${teile.join(", ")}`;
  return { gelesen, zu, text };
}

/** L'état de clôture « Nachweis » d'un dossier ; pas un dossier de titre → null. → { dossierId, zu, gelesen, text } */
export function nachweisAbschluss(d, { nachweisStaende = null } = {}) {
  if (!nachweisDossier(d)) return null;
  const z = nachweisStaende && typeof nachweisStaende === "object" && Object.prototype.hasOwnProperty.call(nachweisStaende, d.quelle) ? nachweisStaende[d.quelle] : null;
  const a = nachweisZustand(z);
  return { dossierId: d.id, zu: a.zu, gelesen: a.gelesen, text: a.text };
}

/**
 * La Vorschau des Nachweise (vorschauAblauf.js) → { [quelle du dossier V2]: { gueltigBis, schichten } }, rattachée par
 * l'identifiant du fait du serveur (« dokument:<kurzHash(nachweis|id)> », même règle que n3Emittenten1213.js).
 * `ersatz` (facultatif) : (einsatzId) → true (remplacement autorisé) | false | null ; absent → null partout (« nicht gelesen »).
 * Vorschau non lue → null (rien n'est affirmé).
 */
export function nachweisStaendeAusVorschau(vorschau, { ersatz = null } = {}) {
  const liste = vorschau && Array.isArray(vorschau.dossiers) ? vorschau.dossiers : null;
  if (!liste) return null;
  const out = {};
  for (const d of liste) {
    if (!d || !txt(d.id) || !d.person || !txt(d.person.maId) || !d.stueck) continue;
    const quelle = `dokument:${kurzHash(`nachweis|${txt(d.id)}`)}`;
    if (Object.prototype.hasOwnProperty.call(out, quelle)) continue;
    const schichten = (Array.isArray(d.schichten) ? d.schichten : []).map((s) => {
      let e = null;
      if (typeof ersatz === "function") { try { const r = ersatz(txt(s && s.einsatzId)); e = r === true ? true : r === false ? false : null; } catch { e = null; } }
      return { tag: s ? s.tag : null, ersatz: e };
    });
    out[quelle] = { gueltigBis: isoTag(d.stueck.gueltigBis), schichten };
  }
  return out;
}
