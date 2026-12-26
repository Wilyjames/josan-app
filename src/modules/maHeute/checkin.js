// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA (relecture C.rel-k4) — LE GESTE « ICH BIN VOR ORT » DE HEUTE.
//
//  Le même ordre que l'onglet Anträge (MaSonstigeAntraege, CheckinBlock) :
//  ① garde : rien en lecture seule, rien hors du jour de la Schicht ;
//  ② `checkinBuchen` avec la clé `schicht.ref` (checkinRef, antraege/logic.js) ;
//  ③ `statusMelden(…, "vorort")` ; s'il échoue, l'homme le LIT (même mot que
//     l'onglet Anträge : « Status nicht gespeichert »).
//  Pure et injectable : le banc l'appelle avec des espions.
// ============================================================
import { tt } from "../../i18n.js";
import { statusMelden as statusMeldenEcht, wartetText } from "../antraege/checkinStatus.js"; import { statusVorlegen } from "../antraege/statusVorlegen1226.js";

export async function checkinAusfuehren({ sa, me, schicht, nurLesen = false, tagFehler = "", toast = null, statusMelden = statusMeldenEcht }) {
  if (nurLesen || tagFehler || !me || !schicht || !sa) return { ok: false, grund: nurLesen ? "nurLesen" : tagFehler ? "tag" : "fehlt" };
  // H3 (audit 11.11) : double tap — tant que le geste court pour CETTE Schicht, le second ne part pas (ni 2 écritures, ni 2 toasts).
  if (UNTERWEGS.has(schicht.ref)) return { ok: false, grund: "unterwegs" };
  UNTERWEGS.add(schicht.ref);
  try { return await ausfuehren({ sa, me, schicht, toast, statusMelden }); } finally { UNTERWEGS.delete(schicht.ref); }
}
const UNTERWEGS = new Set();

async function ausfuehren({ sa, me, schicht, toast, statusMelden }) {
  const zurueck = await statusVorlegen({ ref: schicht.ref, status: "vorort" });   // Z3 26.12 : sur le téléphone avant la première écriture
  try {
    await sa.checkinBuchen({ zuweisungRef: schicht.ref, mitarbeiterId: me.id, mitarbeiterName: me.name || "", startIso: schicht.startIso, baustelle: schicht.baustelle });
    toast && toast("✓ " + tt("Check-in gespeichert — du bist vor Ort"));
  } catch (e) { zurueck(); toast && toast(tt((e && e.message) || "Check-in fehlgeschlagen"), "err"); return { ok: false, grund: "checkin" }; }
  let r;
  try { r = await statusMelden({ ref: schicht.ref, status: "vorort", startIso: schicht.startIso, baustelle: schicht.baustelle }); }
  catch (e) { r = { ok: false, fehler: e && e.message }; }
  if (r && r.wartet) { toast && toast(tt(wartetText(r))); return { ok: true, status: true, wartet: true }; }   // MA-TELEFON 23.12
  if (!r || !r.ok) { toast && toast(tt((r && r.fehler) || "Status nicht gespeichert"), "warn"); return { ok: true, status: false }; }
  return { ok: true, status: true };
}
