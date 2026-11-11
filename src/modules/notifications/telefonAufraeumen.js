// ============================================================
//  06.11.2026 · notif-bout-en-bout A10, 2e moitié (audit C.aud-notif) —
//  DIE BARRE DU TÉLÉPHONE SUIT LA CLOCHE. Une cloche retirée (ou lue)
//  restait affichée sur le téléphone. Un push « de fermeture » n'est pas
//  permis (userVisibleOnly : tout push doit afficher quelque chose). À
//  l'ouverture de l'app, la liste lue, on ferme donc les notifications de la
//  barre dont l'avis n'est plus ouvert. Les tags sont ceux de push-dispatch :
//  « josan-<id> » (id = quelle_id || id, l'id que la cloche connaît) et
//  « josan-sammel » pour le résumé.
// ============================================================
import { glockeZeilen } from "./glockeZeilen.js"; const PRAEFIX = "josan-";
const SAMMEL = "josan-sammel";
const prioNorm = (p) => (p === "hoch" ? "wichtig" : p);
const offen = (n) => !!n && !n.zurueckgezogen_am
  && (!n.gelesen_am || (prioNorm(n.prioritaet) === "kritisch" && !n.bestaetigt_am && !n.abgelehnt_am));

/** Les tags à fermer. `liste` null (pas encore lue) : rien. */
export function veralteteTelefonTags(tags, liste, fremdOffen = () => false, fremdSammel = false) {   // audit 11.11 (D1, tranché) : `fremdOffen(id)` = le compte a cet avis non lu dans un AUTRE profil (absent de cette liste) → il reste dans la barre
  if (!Array.isArray(liste)) return [];
  const ids = new Set(liste.filter(offen).map((n) => PRAEFIX + String(n.id))); const drin = new Set(liste.map((n) => PRAEFIX + String(n && n.id)));
  const nochWas = liste.some(offen);
  return (Array.isArray(tags) ? tags : []).filter((t) => {
    const tag = String(t || "");
    if (!tag.startsWith(PRAEFIX)) return false;
    if (tag === SAMMEL) return !nochWas && !fremdSammel;
    return !ids.has(tag) && (drin.has(tag) || !fremdOffen(tag.slice(PRAEFIX.length)));
  });
}

/** Ferme dans la barre du téléphone ce que la cloche ne montre plus ouvert. Jamais une erreur. */
export async function telefonAufraeumen(liste) {
  try {
    const sw = typeof navigator !== "undefined" && navigator && navigator.serviceWorker;
    if (!sw || !sw.ready) return 0;
    const reg = await sw.ready;
    if (!reg || typeof reg.getNotifications !== "function") return 0;
    const da = await reg.getNotifications();
    const drin = new Set((Array.isArray(liste) ? liste : []).map((n) => String(n && n.id))); const fremd = new Set(glockeZeilen.offeneIds().filter((id) => !drin.has(id))); const weg = new Set(veralteteTelefonTags(da.map((n) => n && n.tag), liste, (id) => fremd.has(String(id)), fremd.size > 0));
    let n = 0;
    for (const x of da) if (x && weg.has(x.tag)) { try { x.close(); n++; } catch { /* déjà partie */ } }
    return n;
  } catch { return 0; }
}
