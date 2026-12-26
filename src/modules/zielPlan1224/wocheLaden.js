// ============================================================
//  ZIEL → PLAN · LA SEMAINE DU BUT SE CHARGE TOUTE SEULE (ZWILLING-SMART-4, T4, 24.12.2026).
//  Le but nomme une semaine que l'app n'a pas encore en mémoire : la page la relit elle-même par la porte du plan (lecture seule),
//  au lieu de dire « nicht geladen » et d'attendre un clic. Trois issues, dites telles quelles :
//    · lue          → { ok: true, woche } ;
//    · pas au plan  → { ok: false, fehlt: true, text } (la semaine n'a jamais été créée : rien n'est inventé, rien n'est écrit) ;
//    · lecture tombée → { ok: false, text }.
// ============================================================
import { weekTagFor } from "../../lib/dates.js"; import { werDaLaden } from "../../lib/verfuegbarkeit/laden1226.js";

const hausRepo = async () => (await import("../../data/repositories/planung.js")).planungRepository;

export async function wocheLadenFuer(montag, { repo = hausRepo, tagFuer = (m) => weekTagFor(new Date(`${m}T12:00:00`)) } = {}) {
  const tag = (() => { try { return tagFuer(montag) || ""; } catch { return ""; } })();
  if (!tag) return { ok: false, text: "Diese Woche lässt sich nicht lesen." };
  let w;
  try { w = await (await repo()).readWeek(tag, { basis: false }); } catch { return { ok: false, text: "Der Wochenplan dieser Woche ist gerade nicht lesbar. Versuch es gleich noch einmal." }; }
  if (!w || !Array.isArray(w.blocks)) return { ok: false, fehlt: true, text: "Diese Woche ist im Wochenplan noch nicht angelegt. Lege sie dort an, dann rechne ich die drei Pläne." };
  await werDaLaden([w.monday || montag]);   // plan:verfuegbarkeit_woche_1226 : qui est là cette semaine-là ; clé éteinte : rien
  return { ok: true, woche: { ...w, tag: w.tag || tag, monday: w.monday || montag } };
}
