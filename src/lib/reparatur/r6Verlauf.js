// ============================================================
//  R6 (06.11.2026, demande du coordinateur) — LES TRACES PERDUES. En prod et
//  au staging read_from.verlauf = tables : le Verlauf se lit dans event_log.
//  Des outils (woche-leeren, woche-ersetzen…) ont réécrit le TEXTE de
//  state:eventlog : leurs traces n'existent pas pour l'app. R6 les recopie
//  dans event_log par la porte de l'app (verlauf_anhaengen), idempotente par
//  l'id : une trace déjà présente n'est jamais recopiée. Rien n'est supprimé
//  de state:eventlog.
//
//  LA DÉCISION, entrée par entrée (fonction PURE, le banc la joue sans base) :
//   · la base a déjà dit ce qui manque (aucune clé verlaufIdempotenz) et si la
//     porte accepterait l'entrée (id, aktion, longueurs : les MÊMES tests que
//     verlauf_anhaengen, faits en SQL) ;
//   · une id vue dans deux clés : une seule copie ; deux CONTENUS différents
//     sous la même id : refus nommé (laquelle est la trace ?) ;
//   · refusée par la porte : de côté, nommée (id courte, aktion, motif) ;
//   · ts au-delà de 35 jours : la porte met am = maintenant (le ts d'origine
//     reste dans payload.ts_client) — copiée, et c'est dit.
// ============================================================
const tri = (v) => (Array.isArray(v) ? v.map(tri) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])])) : v);
export const gleich = (a, b) => JSON.stringify(tri(a)) === JSON.stringify(tri(b));
/** L'id courte d'une trace : ce que la sortie montre, jamais le contenu. */
export const kurzId = (id) => String(id == null ? "?" : id).slice(0, 18);
const TAG_MS = 24 * 3600 * 1000;

/**
 * @param {Array} zeilen  [{ key, e, id_ok, aktion_ok, zu_lang, zu_gross }] : les entrées SANS trace dans event_log
 * @param {Date}  jetzt
 * @returns {{ zu: Array, beiseite: Array, fehler: Array }}
 */
export function r6Plan(zeilen, { jetzt = new Date() } = {}) {
  const jeId = new Map();
  const beiseite = [], fehler = [], doppelt = new Set();   // 11.11.2026 (candidate 6) : les ids ENTIÈRES en conflit
  for (const z of zeilen || []) {
    const e = z && z.e;
    if (!e || typeof e !== "object" || Array.isArray(e)) { beiseite.push({ key: z && z.key, id: null, aktion: null, grund: "entrée qui n'est pas un objet" }); continue; }
    const id = e.id == null ? null : String(e.id);
    if (z.id_ok !== true) { beiseite.push({ key: z.key, id, aktion: e.aktion ?? null, grund: "id absente ou refusée par la porte (^[A-Za-z0-9_-]{4,64}$)" }); continue; }
    if (z.aktion_ok !== true) { beiseite.push({ key: z.key, id, aktion: e.aktion ?? null, grund: "aktion refusée par la porte" }); continue; }
    if (z.zu_gross === true) { beiseite.push({ key: z.key, id, aktion: e.aktion, grund: "appel de plus de 512 Kio : la porte le refuse (dateien ou un autre champ trop lourd)" }); continue; }
    if (z.zu_lang === true) { beiseite.push({ key: z.key, id, aktion: e.aktion, grund: "trop longue pour la porte (ref > 500, vorher/nachher/grund > 4000 ou details > 64 Kio)" }); continue; }
    const da = jeId.get(id);
    if (da) {
      if (!gleich(da.e, e)) { doppelt.add(id); fehler.push(`${kurzId(id)} : même id, deux contenus différents (${da.key} et ${z.key}) — à décider`); }
      else da.keys.push(z.key);
      continue;
    }
    jeId.set(id, { id, key: z.key, keys: [z.key], e });
  }
  // l'id COURTE n'est que ce qu'on imprime : écarter par elle retirait en silence toute id de même préfixe
  const zu = [...jeId.values()].filter((x) => !doppelt.has(x.id))
    .map((x) => {
      const t = Date.parse(x.e.ts);
      return { ...x, aktion: x.e.aktion, ts: x.e.ts ?? null, alt: !Number.isFinite(t) || t < jetzt.getTime() - 35 * TAG_MS };
    })
    .sort((a, b) => String(a.ts).localeCompare(String(b.ts)) || a.id.localeCompare(b.id));
  return { zu, beiseite, fehler };
}

/** Le compte par aktion (et par jour) : ce que le plan imprime. */
export function r6Zaehlen(zu) {
  const n = {};
  for (const x of zu) { const k = `${x.aktion} · ${String(x.ts || "?").slice(0, 10)}`; n[k] = (n[k] || 0) + 1; }
  return Object.entries(n).sort((a, b) => a[0].localeCompare(b[0]));
}
