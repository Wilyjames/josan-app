// ============================================================
//  Z1 · Q2 6.K2 (13.12.2026, clé zwilling:q2_konzept_1213) — Chat : « un message reste lié à sa Schicht ; un problème
//  déclaré devient un événement de la boucle ».
//
//  Ce qui existait : « Problem melden » (chat/einreichen.js → fil Disposition, thème « problem ») écrit un message dans
//  state:msgs ; seul l'avertissement du Cockpit le comptait (App.jsx, `from === "ma" && !rd && thème problem`). Aucune
//  règle de la file, aucun lien à la Schicht : le message disait « problème », jamais où.
//  Ici, la même définition (non lu, du Mitarbeiter, thème problem), et pour chacun la Schicht que le PLAN donne à
//  cette personne ce jour-là (chat/logic.js#maSchichten, l'unité de chat : fil `s_<KW>_b<block>_t<tag>`) — une seule
//  Schicht ce jour → liée ; aucune ou plusieurs → « ohne Schicht » (jamais devinée). Le texte libre du message ne sort
//  JAMAIS d'ici (il peut porter une donnée de santé) : la file dit le fait, la personne, le jour, la Schicht.
//  Pur. Source de la règle `problem_gemeldet` (lib/entscheidungen.js, Q2_REGELN), livrée par useC2Quellen.
// ============================================================
import { msgTopic } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";
import { maSchichten } from "../../chat/logic.js";

/** Le message est-il un problème déclaré encore ouvert ? (la définition du Cockpit, mot pour mot) */
export const offenesProblem = (m) => !!m && m.from === "ma" && !m.rd && msgTopic(m) === "problem";

/** La Schicht du plan de `name` le jour `tag` (AAAA-MM-JJ) — seulement si elle est unique. */
export function schichtAmTag(data, name, tag) {
  if (!data || !name || !tag) return null;
  let liste = [];
  try { liste = maSchichten(data, name).filter((s) => s.datumISO === tag); } catch { liste = []; }
  return liste.length === 1 ? liste[0] : null;
}

/**
 * @param {Array|null|undefined} msgs  state:msgs (undefined = pas lu → la règle se tait ; null = illisible)
 * @param {object|null} data            le plan de la coque ({ weeks }) — absent : aucune Schicht liée
 * @returns {Array|null|undefined} les objets de la file : { id, sid, person, tag, zeit, baustelle, schicht, grund }
 */
export function problemGemeldetQuelle(msgs, data = null) {
  if (msgs === undefined || msgs === null) return msgs;
  if (!Array.isArray(msgs)) return null;
  const raus = [];
  for (const m of msgs) {
    if (!offenesProblem(m) || !m.id) continue;
    const d = Number.isFinite(+m.ts) && +m.ts > 0 ? new Date(+m.ts) : (m.ts ? new Date(m.ts) : null);
    const tag = d && !isNaN(d) ? berlinTag(d) : "";
    const s = schichtAmTag(data, m.name, tag);
    raus.push({
      id: String(m.id), sid: "", person: String(m.name || ""), tag, zeit: d && !isNaN(d) ? d.toISOString() : "",
      baustelle: s ? String(s.baustelle || "") : "",
      schicht: s ? { konvId: s.id, weekTag: s.weekTag, block: s.block, tag: s.tag, uhrzeit: s.uhrzeit || "" } : null,
      grund: s ? `Problem gemeldet · Schicht ${s.wochentag} ${tag.slice(8, 10)}.${tag.slice(5, 7)}. · ${s.baustelle || "—"}` : "Problem gemeldet · ohne Schicht",
    });
  }
  return raus;
}
