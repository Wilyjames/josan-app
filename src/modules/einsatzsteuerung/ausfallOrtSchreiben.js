// 24.12.2026 · « War vor Ort » : écrire la réponse sur le jour et la dire au Verlauf (clé lohn:ausfall_vor_ort_1224).
import { clean } from "../../lib/format.js";
import { markeSetzen } from "../../lib/tagMarken.js";
import { effektiveZelle } from "../../lib/schichtKern.js";
import { ortAntworten, ortPerson } from "../../lib/ausfallVorOrt1224.js";

const wort = (a) => (!a ? "offen" : a === "nein" ? "nein" : `ja, ${a}`);
/** Écrit `je` (personne → « nein » ou « HH:MM-HH:MM ») sur le jour, en place ; les autres réponses restent. */
export const ortSchreiben = (D, je) => markeSetzen(D, "ausfallOrt", { sid: clean(D.sid), je: { ...ortAntworten(D), ...je } });

export function ortVerlauf({ week, bi, d, vorher, je }) {
  const b = week.blocks[bi], alt = ortAntworten(vorher), namen = new Map();
  for (const p of b.pers || []) { const x = effektiveZelle((p && p.perDay && p.perDay[d]) || {}); if (x.name) namen.set(ortPerson(x), x.name); }
  const text = (von) => Object.keys(je).map((k) => `${namen.get(k) || "—"}: ${wort(von[k])}`).join(" · ");
  return { domaene: "plan", aktion: "ausfall_vor_ort", ref: week.tag, vorher: text(alt), nachher: text(je),
    details: { woche: week.tag, block: bi, tag: d, baustelle: (b.titles && (b.titles[d] || b.titles.find(Boolean))) || "—" } };
}
