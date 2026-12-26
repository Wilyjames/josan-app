// Z3 · 26.12.2026 (netz:nicht_warten_1226) — un statut rangé sur le téléphone dès l'appui, avant la première écriture. La suite : checkinStatus.js, fin du fichier.
import { DEMO } from "../../lib/storage.js"; import { schalterWertGemerkt } from "../../lib/schalterKarte.js"; import { kontoHier } from "../../lib/letzterStand1225.js";
import { statusAngekommen, statusNeu, statusParken, statusWartende } from "./statusWarteschlange.js";

export function nichtWarten() { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } }
/** Le compte, sans jamais attendre une session qui se renouvelle dans le vide. */
export async function kontoSchnell() {
  let u; const r = await Promise.race([import("../../supabase.js").then((m) => m.supabase.auth.getSession()).then((s) => (s && s.data && s.data.session && s.data.session.user && s.data.session.user.id) || null).catch(() => undefined), new Promise((ok) => { u = setTimeout(() => ok(undefined), 1500); })]).finally(() => clearTimeout(u));
  return r === undefined ? kontoHier() : r;
}
/** « Ich bin vor Ort » écrit d'abord le check-in, puis le statut : l'app fermée entre les deux, le check-in arrivait et le statut jamais (mesuré). Le statut est donc
 *  rangé dès l'appui ; `statusMelden` le reprend. Rend de quoi le retirer quand le check-in est refusé. AUS : rien. */
export async function statusVorlegen({ ref, status }) {
  if (DEMO || !nichtWarten()) return () => {};
  const x = { konto: await kontoSchnell(), ref, status }; if (statusWartende().some((y) => y.konto === x.konto && y.ref === ref && y.status === status)) return () => {};
  statusNeu(x); if (!statusParken({ ...x, am: new Date().toISOString() })) { statusAngekommen(x); return () => {}; }
  return () => statusAngekommen(x);
}
