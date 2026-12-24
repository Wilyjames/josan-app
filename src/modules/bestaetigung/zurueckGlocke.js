// ============================================================
//  M8 · nuit 21.11.2026 (ordre M6 n°63) — « ZURÜCKNEHMEN » REND AUSSI SA CLOCHE AU MITARBEITER.
//
//  La cloche « Neue Schicht zugewiesen — bitte bestätigen » tombe dès qu'une réponse existe
//  (Wortlaut 477). Deux gestes de la Disposition remettent ensuite la Schicht à « offen » :
//  `rueckRepository.zuruecknehmen` (une réponse transcrite, Unbestätigt-Board) et
//  `bestaetigungRepository.zuruecknehmen` (la semaine entière). Aucun ne reposait la cloche.
//
//  Ce fichier la repose, PAR LE MÊME FABRICANT que « Plan senden » (`zuweisungAvise`) :
//   · seulement pour les Schichten redevenues « offen » qui sont ENCORE au plan de cet homme ;
//   · seulement si le plan lui a déjà été envoyé (`schichtFreigegeben`) — rien ne sonne qui
//     n'avait jamais sonné ;
//   · jamais de jumeau : une cloche encore ouverte qui couvre la Schicht n'est pas doublée, et
//     la cloche reposée porte l'id de celle d'origine (id déterministe du fabricant ; quand la
//     cloche retirée est encore lisible, c'est SON id) — une cloche retirée puis réémise revient
//     NON LUE (KV : la ligne est partie ; tables : glocke_senden la relève) ;
//   · l'homme se désigne par le maId de sa case, sinon par l'UNIQUE fiche de ce nom
//     (un homonyme ne désigne personne, n°152).
//  Ne jette jamais et ne se laisse pas attendre : la reprise est déjà écrite, une cloche qui
//  ne repart pas se dit dans la console. Fichier à part : repository.js est cité par numéro de ligne.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { clean, gleicherName } from "../../lib/format.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { sKey, wocheAnMaIdGesendet } from "./logic.js";
import { SCHICHT_ANTWORT_TYPEN } from "../notifications/ereignisse.js";
import { notificationsRepository } from "../notifications/repository.js";
import { zuweisungAvise } from "../einsatzsteuerung/planStille.js";
import { schichtFreigegeben } from "../einsatzsteuerung/planSenden.js";
import { glockeOffen } from "../rueckgaengig/wiederMelden.js";

const offenOderLeer = (e) => !e || !e.st || e.st === "offen";

/** Les Schichten qu'une reprise de retour transcrit a rendues « offen » (pas celles qui
 *  retrouvent une réponse d'avant : un refus rendu reste un refus). */
export function wiederOffenNachRueck(schichten, wiederhergestellt) {
  return (wiederhergestellt || []).filter((k) => offenOderLeer((schichten || {})[k]));
}
/** Les Schichten répondues d'une entrée de semaine qu'on efface : toutes redeviennent « offen ». */
export function wiederOffenNachWoche(eintrag) {
  const s = (eintrag && eintrag.schichten) || {};
  return Object.keys(s).filter((k) => !offenOderLeer(s[k]));
}

/** La cloche RETIRÉE d'origine qui couvrait une de ces Schichten, quand elle est encore lisible. */
function ursprung(posee, maId, weekTag, eins) {
  const deckt = (n, e) => { const z = n.ziel || {};
    if (Array.isArray(z.schichten) && z.schichten.length) return z.schichten.some((x) => x && Number(x.block) === Number(e.block) && Number(x.tag) === Number(e.tag));
    return Number(z.block) === Number(e.block) && Number(z.tag) === Number(e.tag); };
  return (posee || []).filter((n) => n && n.id && n.zurueckgezogen_am && n.an === "ma:" + maId
    && n.typ === "schicht_zuweisung" && n.ziel && String(n.ziel.weekTag) === String(weekTag) && eins.some((e) => deckt(n, e)))
    .sort((a, b) => String(b.zurueckgezogen_am).localeCompare(String(a.zurueckgezogen_am)))[0] || null;
}

async function einzigeFiche(name) {
  const sd = await sGet(STAMMDATEN_KEY, null);
  const ids = new Set(((sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : [])
    .filter((m) => m && clean(m.id) && gleicherName(m.name, name)).map((m) => clean(m.id)));
  return ids.size === 1 ? [...ids][0] : "";
}

/** Repose la cloche « bitte bestätigen ». Rend le nombre de cloches émises ; ne jette jamais. */
export async function bitteBestaetigenWiederSetzen({ tag, name, schichtKeys = [], week = null, repo = notificationsRepository } = {}) {
  try {
    const keys = new Set((schichtKeys || []).filter(Boolean));
    if (!tag || !clean(name) || !keys.size) return 0;
    let w = week;
    if (!w) { const { planungRepository } = await import("../../data/repositories/planung.js"); w = await planungRepository.readWeek(tag); }
    const eins = weekEinsaetze(w).filter((e) => gleicherName(e.name, name) && keys.has(sKey(e)));
    if (!eins.length) return 0;
    const maId = clean((eins.find((e) => clean(e.maId)) || {}).maId) || await einzigeFiche(name);
    if (!maId) return 0;
    //  L1 · 30.11 (constat M9 B6bis b) : l'envoi se juge AUSSI à la maId de la case — « <tag>#<maId> »
    //  (HF B6bis) — et plus au seul nom : une case réécrite sous une autre graphie après l'envoi gardait
    //  sa semaine envoyée, et la cloche ne revenait pas. `maId` est passé au juge de la maison (qui le lit
    //  sous la HF B6bis) ET relu ici, pour que la règle tienne avant comme après la pose de la HF.
    const waState = await sGet("state:wa", {});
    if (!schichtFreigegeben({ tag, name, maId, waState }) && !wocheAnMaIdGesendet(waState, tag, maId)) return 0;
    const posee = await repo.meldungenVomTyp(SCHICHT_ANTWORT_TYPEN);
    if (!Array.isArray(posee)) return 0;   // illisible : on ne repose rien plutôt que doubler une cloche
    const fehlt = eins.filter((e) => !glockeOffen(posee, { maId, weekTag: tag, block: e.block, tag: e.tag, pi: e.pi }));
    if (!fehlt.length) return 0;
    const alt = ursprung(posee, maId, tag, fehlt);
    const [avis] = zuweisungAvise(fehlt.map((e) => ({ maId, name: e.name, zellName: e.name, baustelle: e.baustelle,
      weekTag: tag, block: e.block, tag: e.tag, pi: e.pi })));
    if (!avis) return 0;
    const ziel = { ...avis.ziel }; delete ziel.wi;   // l'index de semaine n'est pas connu ici : celui de la cloche d'origine, ou aucun
    if (alt && alt.ziel && alt.ziel.wi != null) ziel.wi = alt.ziel.wi;
    await repo.sende({ ...avis, ...(alt ? { id: alt.id } : {}), ziel });
    return 1;
  } catch (e) { console.warn("[bestaetigung] Glocke nach Zurücknehmen", e); return 0; }
}
/** JUMEAU-2 (24.12.2026) — les Schichten nommées qui sont encore au plan de cette personne, et son maId (même règle que plus haut ; un homonyme ne désigne personne). */
export async function offeneEinsaetze({ tag, name, schichtKeys = [] }) {
  const keys = new Set(schichtKeys); if (!tag || !clean(name) || !keys.size) return { eins: [], maId: "" };
  const { planungRepository } = await import("../../data/repositories/planung.js"), w = await planungRepository.readWeek(tag);
  const eins = weekEinsaetze(w).filter((e) => gleicherName(e.name, name) && keys.has(sKey(e)));
  return { eins, maId: clean((eins.find((e) => clean(e.maId)) || {}).maId) || await einzigeFiche(name) };
}
