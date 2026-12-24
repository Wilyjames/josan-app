// 24.12.2026 — « DER TAG IST VORBEI » im Verlauf : was der Server nachts geschlossen hat (Migration 20261223677000), je Tag gezählt. Rein.
// Der Tag ist der letzte Tag, von dem der Fall spricht : dieselbe Regel wie zwilling_fakt_letzter_tag, samt ihren Ausnahmen.
export const ABSCHLUSS = "Der Tag ist vorbei";
const TAG = /^\d{4}-\d{2}-\d{2}/, tagVon = (v) => (TAG.exec(String(v || "")) || [null])[0];
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

export function letzterTag(f) {
  const d = (f && f.daten) || {};
  if (f.regel === "fahrzeug_bedarf") return (/\d{4}-\d{2}-\d{2}_(\d{4}-\d{2}-\d{2})$/.exec(String(f.id || "")) || [])[1] || tagVon(d.tag);
  if (f.regel === "planaenderung") { const t = tagVon(f.frist); return t ? plus(t, (7 - new Date(`${t}T12:00:00Z`).getUTCDay()) % 7) : null; }
  return tagVon(d.tag);
}
/** [{ tag, faelle: [{ id, titel, wo }] }], der jüngste Tag zuerst ; ein Fall ohne lesbaren Tag steht am Ende (tag null). */
export function tageVorbei(fakten) {
  const je = new Map();
  for (const f of Array.isArray(fakten) ? fakten : []) {
    if (!f || f.offen !== false || !f.daten || f.daten.abschluss !== ABSCHLUSS) continue;
    const tag = letzterTag(f); if (!je.has(tag)) je.set(tag, []);
    je.get(tag).push({ id: String(f.id), titel: String(f.titel || "Fall ohne Titel"), wo: typeof f.daten.baustelle === "string" ? f.daten.baustelle : "" });
  }
  return [...je].map(([tag, faelle]) => ({ tag, faelle: faelle.sort((a, b) => a.titel.localeCompare(b.titel) || a.wo.localeCompare(b.wo)) }))
    .sort((a, b) => String(b.tag || "").localeCompare(String(a.tag || "")));
}
/** Nur lesen, durch die Tür, die es schon gibt (Geschäftsführung und Administrator) ; ein anderes Profil fragt nicht. */
export const LESER = Object.freeze(["chefin", "master"]);
export async function tagVorbeiLesen(profil, rpc) {
  if (!LESER.includes(profil)) return { tage: [] };
  try {
    const lies = rpc || (async (n) => { const { supabase } = await import("../../../supabase.js"); return supabase.rpc(n); });
    const { data, error } = await lies("planspiel_fassung_fakten");
    return error || !data || !Array.isArray(data.fakten) ? { fehler: true } : { tage: tageVorbei(data.fakten) };
  } catch { return { fehler: true }; }
}
