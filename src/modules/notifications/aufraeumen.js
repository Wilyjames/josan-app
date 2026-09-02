// ============================================================
//  §11.1 — « LA NOTIFICATION DISPARAÎT QUAND LE PROBLÈME EST RÉSOLU »
//  Le balayage GROUPÉ. Le retrait unitaire est déjà branché : chaque
//  repository retire sa cloche au moment où il règle le fait. Mais une
//  cloche émise avant ce branchement, ou dont le fait s'est réglé par un
//  autre chemin (import, correction à la main, suppression), reste là
//  pour toujours. C'est ce reliquat que ce balayage nettoie.
//
//  LA RÈGLE QUI COMPTE : on ne juge QUE ce qu'on sait lire. Une famille de
//  cloches dont on ne connaît pas la condition de clôture n'est pas
//  balayée — la supprimer « au cas où » effacerait un rappel qui comptait
//  encore, et personne ne le saurait. Le balayage dit toujours ce qu'il a
//  regardé et ce qu'il a laissé.
// ============================================================
import { clean } from "../../lib/format.js";
import { meldungenAufraeumen } from "../../lib/aktionen.js";
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { vorschussRest } from "../antraege/timeline.js";
import { kraftstoffRepository } from "../kraftstoff/repository.js";
import { belegFehlt } from "../kraftstoff/logic.js";
import { notificationsRepository } from "./repository.js";

/** Les familles dont la condition de clôture est LISIBLE ici, et le nom
 *  qu'on en donne à l'écran. Ajouter une famille = savoir dire quand son
 *  fait est réglé, pas seulement deviner. */
export const PRUEFBARE = [
  { praefix: "antrag", wort: "Anträge (Vorschuss / Tausch)" },
  { praefix: "antrag-lohn", wort: "Vorschuss — vom Lohn abziehen" },
  { praefix: "beleg-fehlt", wort: "fehlende Tankbelege" },
];
const PRAEFIXE = PRUEFBARE.map((p) => p.praefix);

/** `antrag:<id>` · `antrag:<id>:lohn` · `beleg-fehlt:<belegId>` — le préfixe
 *  dit la famille, le morceau suivant dit l'objet. */
export function zerlege(id) {
  const teile = String(id || "").split(":");
  if (teile.length < 2) return null;
  const praefix = clean(teile[0]);
  if (!PRAEFIXE.includes(praefix)) return null;
  return { praefix, refId: clean(teile[1]) };
}

/**
 * Les faits ENCORE OUVERTS, lus dans les magasins qui les portent.
 * Rend `{ fakten: Set<"praefix:refId">, gelesen: [praefix] }` — `gelesen`
 * énumère les familles réellement consultées : ce qui n'a pas pu être lu
 * n'entre pas dans le jugement, il n'en sort pas non plus.
 */
export async function offeneFakten() {
  const fakten = new Set();
  const gelesen = [];

  try {
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    gelesen.push("antrag", "antrag-lohn");
    const offeneStatus = ["beantragt", "pruefung", "rueckfrage"];
    // toutes les coupes déjà faites, tous Vorschüsse confondus
    const abzuege = (antraege || [])
      .filter((a) => a && a.typ === "vorschuss")
      .flatMap((a) => (Array.isArray(a.abzuege) && a.abzuege.length
        ? a.abzuege
        : (a.status === "abgezogen"
          ? [{ betrag: a.abzugBetrag != null ? +a.abzugBetrag : (+a.betrag || 0) }] : []))
        .map((z) => ({ antragId: a.id, betrag: +((z && z.betrag) || 0) })));
    for (const a of antraege || []) {
      if (!a) continue;
      // la demande attend encore une décision
      if (offeneStatus.includes(a.status)) fakten.add(`antrag:${a.id}`);
      // le Vorschuss accordé attend encore d'être coupé — TANT QU'IL RESTE
      // quelque chose : une coupe partielle ne referme pas le dossier.
      if (a.typ === "vorschuss" && a.status === "genehmigt"
        && vorschussRest(a, abzuege).rest > 0) fakten.add(`antrag-lohn:${a.id}`);
    }
  } catch (e) { console.warn("[aufraeumen] Anträge", e); }

  try {
    const lt = await kraftstoffRepository.leitstand();
    gelesen.push("beleg-fehlt");
    // `belegFehlt` est LA règle du module — y compris le Belegverlust
    // enregistré, qui clôt la chasse au justificatif. Recalculer « il n'y a
    // pas de fichier » ici ferait un second juge, et il se tromperait.
    for (const a of (lt && lt.anfragen) || [])
      if (belegFehlt(a) && a.beleg) fakten.add(`beleg-fehlt:${a.beleg.id}`);
  } catch (e) { console.warn("[aufraeumen] Kraftstoff", e); }

  return { fakten, gelesen };
}

/**
 * Le balayage. Rend ce qu'il a fait, en toutes lettres :
 *   { entfernt: [{id, titel}], geprueft: n, uebersprungen: n,
 *     gescheitert: n, familien: [] }
 * `uebersprungen` compte les cloches qu'on n'a PAS jugées — c'est le
 * chiffre honnête, celui qui empêche de croire que tout a été passé en revue.
 * `gescheitert` compte celles qu'on a jugées RÉGLÉES et qu'on n'a pas su
 * retirer (A7 — 02.09.2026, agents) : l'échec était avalé par le catch, le
 * rapport n'en portait aucune trace, et l'écran en concluait « tous ont
 * encore un dossier ouvert » — un message qui ment sur l'état de
 * l'entreprise. Un chiffre honnête compte aussi ce qui est tombé.
 */
export async function aufraeumenAusfuehren(meldungen = []) {
  const { fakten, gelesen } = await offeneFakten();
  const beurteilbar = [], rest = [];
  for (const n of meldungen || []) {
    const z = zerlege(n && n.id);
    (z && gelesen.includes(z.praefix) ? beurteilbar : rest)
      .push(z ? { ...n, __typ: z.praefix, __ref: z.refId } : n);
  }
  const { erledigt } = meldungenAufraeumen(
    beurteilbar.map((n) => ({ ...n, typ: n.__typ, refId: n.__ref })), fakten);
  const entfernt = [], gescheitert = [];
  for (const m of erledigt) {
    try {
      await notificationsRepository.zurueckziehen(m.id);
      entfernt.push({ id: m.id, titel: m.titel || m.typ });
    } catch (e) {
      // A7 : le geste est tombé, le fait reste RÉGLÉ. On le dit.
      gescheitert.push({ id: m.id, titel: m.titel || m.typ });
      console.warn("[aufraeumen] zurückziehen", m.id, e);
    }
  }
  return { entfernt, geprueft: beurteilbar.length, uebersprungen: rest.length,
    gescheitert: gescheitert.length,
    familien: PRUEFBARE.filter((p) => gelesen.includes(p.praefix)).map((p) => p.wort) };
}
