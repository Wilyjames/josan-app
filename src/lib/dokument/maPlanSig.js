// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LA SIGNATURE DES SCHICHTEN D'UNE PERSONNE.
//  La lecture des documents du Mitarbeiter (`maKatalog.js`) choisit ses
//  chaînes d'après SES Schichten : elle se relit quand elles changent (clé de
//  requête), pas à chaque rafraîchissement du plan à contenu égal. Léger : ce
//  module reste dans le chunk de la coque, `maKatalog.js` se charge à la demande.
// ============================================================
import { weekEinsaetze } from "../woche.js";
import { clean, gleicherName } from "../format.js";

/** `weekTag|block|tag|anr|status` de chaque Schicht de la personne, triés. */
export function maPlanSignatur(data, person = {}) {
  const name = clean(person && person.name);
  const maId = clean(person && person.maId);
  const ma = data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter) ? data.stammdaten.mitarbeiter : [];
  const namen = [name, ...(maId ? ma.filter((m) => m && clean(m.id) === maId).map((m) => clean(m.name)) : [])].filter(Boolean);
  const out = [];
  for (const w of data && Array.isArray(data.weeks) ? data.weeks : []) {
    for (const e of (w ? weekEinsaetze(w) : [])) {
      if (e && clean(e.name) && namen.some((n) => gleicherName(e.name, n))) out.push(`${clean(w.tag)}|${e.block}|${e.tag}|${clean(e.anr)}|${clean(e.status)}`);
    }
  }
  return out.sort().join(";");
}
