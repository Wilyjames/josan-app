// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « Alle erinnern » MIT BEWEIS UND RÜCKWEG (Chef : ein Druck erledigt es). Hinter den beiden Schaltern von components/loesen/ZwillingHier.jsx ; einer aus : der Knopf von gestern, mit seiner Frage.
//  Text, Glocke und Zähler bleiben die des Boards. Neu : keine Rückfrage, weil es einen Rückweg gibt ; danach wird nachgelesen, ob die Mitteilungen wirklich liegen ; « Rückgängig » nimmt Mitteilungen, Glocken und den Schritt im Zähler zurück.
// ============================================================
import { folgenVorGesteAn } from "../zwillingFolgen/schalter.js";
import { loestAn } from "../../components/loesen/schalter.js";
import { sGet } from "../../lib/storage.js";
import { wKey } from "./logic.js";
import { mitteilungNotif } from "../notifications/ereignisse.js";

export const mitRueckwegAn = () => folgenVorGesteAn() && loestAn();
/** Der Schritt dieses Drucks im Zähler : je Person der jüngste ab `ts`. → Map<Uhrzeit, [Name]> */
export function schritte(alle, tag, namen, ts) { const je = new Map(); for (const n of namen) { const am = [...(alle[wKey(tag, n)] || [])].filter((x) => x >= ts).sort().at(-1); if (am) je.set(am, [...(je.get(am) || []), n]); } return je; }
const HAUS = { lesen: () => sGet("state:msgs", null), async glocken(ids) { await (await import("../notifications/repository.js")).notificationsRepository.zurueckziehenAlle(ids); }, async zaehler(tag, namen, ts) { const { rueckRepository: R, ERINNER_KEY } = await import("./repository.js"), alle = (await sGet(ERINNER_KEY, {})) || {}; for (const [am, l] of schritte(alle, tag, namen, ts)) await R.erinnerungZurueck(tag, l, am); } };
/** Liegen alle Mitteilungen in der Ablage ? → "geprueft" | "fehlt" | "ungelesen" (nie ein Erfolg). */
export async function erinnertPruefen(ids, H = HAUS) {
  try { const l = await H.lesen(); if (!Array.isArray(l)) return "ungelesen"; const da = new Set(l.map((m) => m && m.id)); return ids.every((id) => da.has(id)) ? "geprueft" : "fehlt"; } catch { return "ungelesen"; }
}
/** @param s { add: [Mitteilung], tag, namen, ts } → "" | der Grund, warum es nicht ging. Zuerst die Mitteilungen : werden sie nicht zurückgenommen, bleibt alles stehen. */
export async function erinnertZurueck(s, setMsgs, H = HAUS) {
  const ids = new Set(s.add.map((m) => m.id)); let ok; try { ok = await setMsgs((alt) => (alt || []).filter((m) => !m || !ids.has(m.id))); } catch { ok = false; } if (ok === false) return "Die Erinnerung ließ sich nicht zurücknehmen. Es ist alles, wie es war.";
  const rest = []; try { await H.glocken(s.add.map((m) => (mitteilungNotif(m.maId, { msgId: m.id, text: m.text, thema: "" }) || {}).id).filter(Boolean)); } catch { rest.push("die Benachrichtigung"); } try { await H.zaehler(s.tag, s.namen, s.ts); } catch { rest.push("der Vermerk bei den Bestätigungen"); }
  return rest.length ? `Zurückgenommen. Noch da: ${rest.join(" und ")}.` : "";
}
