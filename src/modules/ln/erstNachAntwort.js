// A1 · 23.12.2026 — « gesendet » se dit quand le serveur a répondu, pas avant (Leistungsnachweise : « Anmahnen » et « Anschreiben »).
// `lauf` : ce que rend setMsgs (App.jsx) — false = refusé, et l'écran l'a déjà dit : ici, plus un mot.
// Hors ligne, l'écriture reste sur l'appareil : la phrase le dit, elle ne promet pas un envoi.
import { tt } from "../../i18n.js";
import { ausstehendeSchreibungen } from "../../lib/storage.js";

export async function erstNachAntwort(lauf, toast, text, ausstehend = ausstehendeSchreibungen) {
  let ok;
  try { ok = (await lauf) !== false; } catch (e) { console.warn("[ln] Nachricht nicht gesendet", e); toast(tt("Nicht gesendet: der Server hat nicht geantwortet. Bitte erneut versuchen."), "err"); return false; }
  if (!ok) return false;
  let wartet = false;
  try { wartet = (ausstehend() || []).some((x) => x && x.key === "state:msgs"); } catch { /* file illisible : le serveur a répondu */ }
  toast(wartet ? tt("Noch nicht gesendet: keine Verbindung. Die Nachricht geht von selbst raus, sobald wieder Netz da ist.") : text, wartet ? "warn" : undefined);
  return !wartet;
}
