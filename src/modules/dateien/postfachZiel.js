// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — LA CLOCHE « Foto hinzugefügt » OUVRE CETTE BAUSTELLE.
//  L'avis nomme la semaine et le Kasten (ziel.weekTag, ziel.bi), mais le Postfach s'ouvrait toujours sur la première Baustelle de la
//  semaine en cours. Le clic (glockeNeuLesen, maZiel.js) pose ici la Baustelle voulue ; l'écran la prend en s'ouvrant, ou tout de suite
//  s'il est déjà ouvert. Une demande vaut une fois et trente secondes : ouvrir le Postfach plus tard par le menu garde son départ habituel.
// ============================================================
const FRIST_MS = 30_000;
export const POSTFACH_ZIEL = "josan:postfach-ziel";
let wunsch = null;

/** « weekTag|bi », la clé de `postfachBaustellen`, ou null si l'avis ne nomme pas de Baustelle. */
export function postfachZielKey(ziel) {
  const z = ziel && typeof ziel === "object" ? ziel : null;
  if (!z || z.view !== "postfach" || !z.weekTag || z.bi == null || !Number.isInteger(Number(z.bi))) return null;
  return `${z.weekTag}|${Number(z.bi)}`;
}
export function postfachZielMerken(ziel, jetzt = Date.now()) {
  const key = postfachZielKey(ziel);
  if (!key) return;
  wunsch = { key, am: jetzt };
  try { window.dispatchEvent(new Event(POSTFACH_ZIEL)); } catch { /* hors navigateur */ }
}
/** La Baustelle demandée si elle est dans la liste ; la demande est alors consommée. Pas encore chargée : elle attend. */
export function postfachZielNehmen(baustellen, jetzt = Date.now()) {
  if (wunsch && jetzt - wunsch.am > FRIST_MS) wunsch = null;
  if (!wunsch || !(baustellen || []).some((b) => b && b.key === wunsch.key)) return null;
  const { key } = wunsch; wunsch = null;
  return key;
}
