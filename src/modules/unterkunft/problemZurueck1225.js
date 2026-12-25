// ============================================================
//  JUMEAU-3 (25.12.2026) — « Problem übernehmen » et « Problem erledigen » ont leur retour.
//  Le cas reprend l'état d'avant ce pas (offen ou in Bearbeitung) ; la réponse et sa cloche chez la personne s'en vont.
//  `stand` : la ligne d'avant, lue par l'appelant ; `am` : l'heure posée par CE pas. Une autre heure → rien n'est écrit.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { UK_PROBLEM_KEY, UK_PROBLEM_QK } from "./problemFall.js";

/** Ce que les deux portes écrivent, et rien d'autre. */
const FELDER = ["status", "kommentar", "inBearbeitungAm", "inBearbeitungVon", "antwort", "erledigtAm", "erledigtVon"];
export const problemStand = (p) => Object.fromEntries(FELDER.filter((k) => p && p[k] !== undefined).map((k) => [k, p[k]]));

export const problemRueckweg = seriellesRepository(UK_PROBLEM_KEY, {
  async problemZurueck({ id, am, stand, grund, akteur = "" } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!stand || !clean(stand.status)) throw new Error("Der Stand von vorher ist nicht bekannt: nichts zurückgenommen.");
    const s = (await sGet(UK_PROBLEM_KEY, {})) || {}, l = Array.isArray(s.probleme) ? s.probleme : [], p = l.find((x) => x && x.id === id);
    const feld = p && p.status === "erledigt" ? "erledigtAm" : "inBearbeitungAm";
    if (!p || !am || p[feld] !== am) throw new Error("Inzwischen geändert: nichts zurückgenommen.");
    const neu = { ...Object.fromEntries(Object.entries(p).filter(([k]) => !FELDER.includes(k))), ...problemStand(stand) };
    await sSet(UK_PROBLEM_KEY, { ...s, probleme: l.map((x) => (x && x.id === id ? neu : x)) });
    await logEreignis({ domaene: "unterkunft", aktion: "problem_wieder_offen", akteur: clean(akteur) || null, grund: clean(grund), ref: id,
      vorher: p.status, nachher: neu.status, details: { haus: p.haus || null, text: p.text } });
    const glocke = p.status === "erledigt" ? `uk-problem-antwort:${id}` : `uk-problem-status:${id}:in_bearbeitung`;
    void Promise.resolve().then(() => notificationsRepository.zurueckziehen(glocke)).catch(() => {});
    try { queryClient.invalidateQueries({ queryKey: UK_PROBLEM_QK }); } catch { /* hors React */ }
    return neu;
  },
}, { wache: torWache("unterkunft") });
