// ============================================================
//  T45.2 (HF3.c, demande du propriétaire 16.11 16:20Z) — LE REFUS D'UN JOUR,
//  AVEC SON MOTIF.
//
//  Depuis le 09.11 (cs4n, `FreigabeFahrten`) le Kraftstoff-Manager peut
//  n'accorder qu'une partie d'une Tank-Anfrage : tel jour oui, tel autre non.
//  Le jour non accordé tombait EN SILENCE : `fahrtenFreigegeben` ne porte que
//  ce qui est accordé, et le Mitarbeiter ne lisait que « Freigegeben für : … ».
//  Il ne savait ni qu'un jour avait été refusé, ni pourquoi.
//
//  CLÉ NEUVE, ÉTEINTE : `kraftstoff:tag_absage_grund_1119`.
//   AUS (absente, autre valeur, carte illisible) : tout comme aujourd'hui,
//     octet pour octet — `annehmen` n'écrit aucun champ neuf, la cloche et les
//     écrans du Mitarbeiter ne changent pas.
//   AN : chaque jour DEMANDÉ et NON accordé porte un motif (`fahrtenAbgesagt`,
//     [{ schichtId, grund }]) ; `annehmen` refuse sans lui ; le Mitarbeiter
//     lit chaque jour refusé avec son motif (cloche, « Meine Anfragen »,
//     Tank-Karte). La porte serveur (migration du lot) tient la MÊME règle.
//
//  LA RÈGLE (une seule, ici ; le déclencheur SQL la recopie mot pour mot) :
//   ① un motif ne vise qu'un jour de l'Anfrage ;
//   ② jamais un jour accordé (on ne refuse pas ce qu'on accorde) ;
//   ③ un jour au plus une fois ;
//   ④ un motif non vide, de 300 signes au plus ;
//   ⑤ chaque jour demandé et non accordé a son motif.
//   Le refus TOTAL n'est pas un refus de jours : c'est « Ablehnen », avec son
//   Grund (la porte `fahrtenFreigabeFehler` l'exige déjà).
//
//  Fiche : docs/schalter/kraftstoff-tag-absage-grund.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { fahrtenDerAnfrage, fahrtenText, istGenehmigt } from "./logic.js";

export const TAG_ABSAGE_SCHALTER = "kraftstoff:tag_absage_grund_1119";
export const TAG_ABSAGE_GRUND_MAX = 300;

let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function tagAbsageAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(TAG_ABSAGE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function tagAbsageSetzen(an) { forciert = an == null ? null : !!an; }

const clean = (s) => String(s == null ? "" : s).trim();

/** Les jours demandés et NON accordés par `fahrtenFreigegeben` (liste de
 *  { schichtId, wege }). Sans liste : rien n'est refusé. */
export function abgesagteTage(a, fahrtenFreigegeben) {
  if (!Array.isArray(fahrtenFreigegeben)) return [];
  const frei = new Set(fahrtenFreigegeben.filter(Boolean).map((f) => clean(f.schichtId)));
  return fahrtenDerAnfrage(a).filter((f) => !frei.has(f.schichtId));
}

/** La garde : rend un message (allemand, celui du serveur) ou null. */
export function tagAbsageFehler(a, fahrtenFreigegeben, fahrtenAbgesagt) {
  const offen = abgesagteTage(a, fahrtenFreigegeben);
  if (fahrtenAbgesagt == null) return offen.length ? "Abgesagter Tag ohne Grund." : null;
  if (!Array.isArray(fahrtenAbgesagt)) return "Abgesagte Tage: ungültige Angabe.";
  const verlangt = new Set(fahrtenDerAnfrage(a).map((f) => f.schichtId));
  const frei = new Set((Array.isArray(fahrtenFreigegeben) ? fahrtenFreigegeben : []).filter(Boolean).map((f) => clean(f.schichtId)));
  const gesehen = new Set();
  for (const x of fahrtenAbgesagt) {
    const id = x && clean(x.schichtId);
    if (!id || !verlangt.has(id)) return "Abgesagter Tag gehört nicht zu dieser Anfrage.";
    if (frei.has(id)) return "Ein freigegebener Tag kann nicht abgesagt sein.";
    if (gesehen.has(id)) return "Abgesagte Tage: jeder Tag nur einmal.";
    gesehen.add(id);
    const g = typeof x.grund === "string" ? x.grund.trim() : "";   // comme le serveur : un motif est un texte
    if (!g) return "Abgesagter Tag ohne Grund.";
    if (g.length > TAG_ABSAGE_GRUND_MAX) return `Grund zu lang (höchstens ${TAG_ABSAGE_GRUND_MAX} Zeichen).`;
  }
  return offen.every((f) => gesehen.has(f.schichtId)) ? null : "Abgesagter Tag ohne Grund.";
}

/** Ce que `annehmen` écrit : [{ schichtId, grund }] nettoyé, dans l'ordre des jours. */
export function abgesagtSchreiben(a, fahrtenAbgesagt) {
  const nachId = new Map((fahrtenAbgesagt || []).filter(Boolean).map((x) => [clean(x.schichtId), clean(x.grund)]));
  return fahrtenDerAnfrage(a).filter((f) => nachId.has(f.schichtId)).map((f) => ({ schichtId: f.schichtId, grund: nachId.get(f.schichtId) }));
}

/** Les jours refusés d'une Anfrage accordée, avec leur motif : [{ …fahrt, grund }]. */
export function fahrtenAbgesagtDer(a) {
  if (!a || !istGenehmigt(a.status) || !Array.isArray(a.fahrtenAbgesagt)) return [];
  const nachId = new Map(fahrtenDerAnfrage(a).map((f) => [f.schichtId, f]));
  return a.fahrtenAbgesagt.filter((x) => x && nachId.has(clean(x.schichtId)) && clean(x.grund))
    .map((x) => ({ ...nachId.get(clean(x.schichtId)), grund: clean(x.grund) }));
}

/** « Di 10.11. — Grund: Baustelle ruht; Mi 11.11. — Grund: … » ; null sans jour refusé. */
export function absageText(liste) {
  const l = (liste || []).filter(Boolean);
  if (!l.length) return null;
  return l.map((f) => `${fahrtenText([{ ...f, wege: 1 }], { immer: true }).split(" · ")[0]} — Grund: ${f.grund}`).join("; ");
}
