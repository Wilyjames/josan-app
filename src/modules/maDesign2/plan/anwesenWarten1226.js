// Z3 · 26.12.2026 (netz:nicht_warten_1226) — « Unterwegs », « Vor Ort », « Feierabend » in state:anwesen : auf dem Gerät, sobald gedrückt wird (lib/zuerstGelegt1226.js). Gemessen : Telefon gleich nach
//  « Feierabend » aus, der Status kam an, die Anwesenheit blieb auf « Vor Ort ». Nachgeholt wird nur, was niemand inzwischen neuer gesetzt hat ; ein Nein gibt es hier nicht, der Status sagt es.
import { kontoHier } from "../../../lib/letzterStand1225.js";
import { ausstehendeSchreibungen, DEMO, frischGelesen, sGet, sSeriell, sSet } from "../../../lib/storage.js";
import { zuerstGelegt } from "../../../lib/zuerstGelegt1226.js";
import { nichtWarten } from "../../antraege/statusVorlegen1226.js";

export const ANWESEN_WARTET = "josan:ma:anwesen:warten:", ANWESEN_KEY = "state:anwesen";
const eines = (uid, e) => sSeriell(ANWESEN_KEY, async () => {
  if (ausstehendeSchreibungen().some((x) => !x.wartetAufBestaetigung && String(x.key).endsWith(ANWESEN_KEY))) return false;
  const alle = (await sGet(ANWESEN_KEY, {})) || {}, da = alle[e.id]; if (!frischGelesen(ANWESEN_KEY)) return false;   // nicht gelesen : nie über einen unbekannten Stand
  if (da && (da.st === e.wert.st || (da.ts && new Date(da.ts) > new Date(e.am)))) return true;
  await sSet(ANWESEN_KEY, { ...alle, [e.id]: e.wert }); return true;
}).catch(() => false);
const L = zuerstGelegt({ vorn: ANWESEN_WARTET, eines });
export const anwesenHier = L.hier, anwesenNachholen = L.nachholen;
export function anwesenZuerstLegen(id, wert, tun) {
  const uid = !DEMO && id && nichtWarten() ? kontoHier() : null; if (!uid) return tun();
  return L.legen(uid, { id, am: new Date().toISOString(), wert }, () => tun());
}
