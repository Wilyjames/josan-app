// Z3 · 26.12.2026 (netz:nicht_warten_1226) — « Ich bin vor Ort » liegt auf dem Gerät, sobald gedrückt wird, mit seiner Uhrzeit (lib/zuerstGelegt1226.js). Gemessen : Netz stumm, Telefon 2 s
//  später aus, der Status kam an, der Check-in nirgends. Nachgeholt wird er durch DIESELBE Tür ; sie kennt jede Schicht nur einmal. Ein Nein dort steht an der Schicht, beim Status « Vor Ort ».
import { kontoHier } from "../../lib/letzterStand1225.js";
import { ausstehendeSchreibungen, DEMO } from "../../lib/storage.js";
import { zuerstGelegt } from "../../lib/zuerstGelegt1226.js";
import { nichtsEntschieden } from "../durchfuehrung/folgenWarten1226.js";
import { statusParken } from "./statusWarteschlange.js";
import { nichtWarten } from "./statusVorlegen1226.js";

export const CHECKIN_WARTET = "josan:antraege:checkin:warten:";
const TAGE = 3 * 86400000;   // dieselbe Grenze wie der Status (ma_status_nachmelden)
async function eines(uid, e) {
  const { sonstigeAntraegeRepository, SONSTIGE_KEY } = await import("./repository.js");
  if (ausstehendeSchreibungen().some((x) => !x.wartetAufBestaetigung && String(x.key).endsWith(SONSTIGE_KEY))) return false;   // er kann schon in der Schlange liegen : sie zuerst
  const nein = (grund) => { statusParken({ konto: uid, ref: e.id, status: "vorort", am: e.am, abgelehnt: grund }); return true; };
  if (Date.now() - new Date(e.am).getTime() > TAGE) return nein("Zu spät angekommen");
  try { await sonstigeAntraegeRepository.checkinBuchen({ ...e.args, am: e.am }); return true; }
  catch (x) { return nichtsEntschieden(x) ? false : nein(String((x && x.message) || "abgelehnt").slice(0, 200)); }
}
const L = zuerstGelegt({ vorn: CHECKIN_WARTET, eines, erster: true });
export const checkinsHier = L.hier, checkinsNachholen = L.nachholen;
export function checkinZuerstLegen(a, tun) {
  const uid = !DEMO && a && a.zuweisungRef && nichtWarten() ? kontoHier() : null; if (!uid) return tun(a);
  return L.legen(uid, { id: a.zuweisungRef, am: new Date().toISOString(), args: a }, (e) => tun(e ? { ...a, am: e.am } : a));
}
