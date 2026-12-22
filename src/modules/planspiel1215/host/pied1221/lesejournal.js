// C2-KONZEPT-RECHTE P2 · 22.12.2026 — le pied du bâtiment « Verwaltung » (registre host/innenPied1221.js) : qui a ouvert quoi, et la durée de
// conservation, depuis la ville. Clé concept:v2_lesejournal_1222.
import { lesejournalAn, LESEJOURNAL } from "../../../../lib/lesejournal1222.js";
export const JOURNAL_ORT = "prof.verwaltung";
export const passt = (id) => (id != null && String(id).trim() === JOURNAL_ORT ? { ort: JOURNAL_ORT } : null);
export const an = (k) => (k ? k(LESEJOURNAL) === true : lesejournalAn());
export const laden = () => import("../plan1222/rechte/JournalOrt.jsx").then((m) => m.JournalOrt);
