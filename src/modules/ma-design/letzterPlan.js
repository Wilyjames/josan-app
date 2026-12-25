// ============================================================
//  MA-1 · 23.12.2026 — DER LETZTE BEKANNTE PLAN (ordre de COORD4 : « le dernier plan connu et son heure s'il y en a un »).
//  Kann der Plan nicht gelesen werden, zeigt die Karte « Dein Plan konnte gerade nicht geladen werden » die Schichten der
//  letzten gelungenen Lesung, mit ihrer Uhrzeit. Auf DIESEM Gerät, an das Konto gebunden (Bautelefon : nie die des
//  Vorgängers), nur Tag, Uhrzeit und Ort der eigenen Schichten : kein Kollege, kein Kunde, kein Lohn. Höchstens sieben Tage alt.
//  25.12 (MA-TELEFON) : + SON propre nom (`wer`), pour que la tête du premier écran le salue déjà (ma/maSchale.js namenHier).
//  Banc : src/__tests__/ma1-arbeit-1223/ma1-plan-ungelesen-1223.test.jsx
// ============================================================
import { useEffect } from "react";
import { nextShifts } from "../../lib/woche.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { freiUngewiss } from "../../lib/planUngelesen.js";
import { usePlanGeoeffnet } from "./planGeoeffnet1224.js";

export const LETZTER_PLAN_KEY = "josan:ma:letzter_plan";
const TAGE = 7, lager = () => (typeof localStorage === "undefined" ? null : localStorage);
const uhr = (d) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
const tagWort = (d) => d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });
const text = (x) => String(x == null ? "" : x).replace(/\s+/g, " ").trim();

export function letzterPlanMerken({ konto, name = "", schichten = [], jetzt = new Date(), speicher = lager() } = {}) {
  if (!konto || !speicher) return false;
  const zeilen = schichten.map((s) => ({ tag: berlinTag(s.start), zeit: text(s.uhrzeit), ort: text(String(s.baustelle || "").split(" · ")[0]) })).filter((z) => z.tag && z.zeit).slice(0, 14);
  try { speicher.setItem(LETZTER_PLAN_KEY, JSON.stringify({ v: 1, konto: String(konto), am: jetzt.toISOString(), zeilen, ...(name ? { wer: text(name) } : {}) })); return true; } catch { return false; }
}
/** → null, ou { am, zeilen } : son compte, pas plus vieux que sept jours, seulement d'aujourd'hui (ou d'hier, la nuit) à plus tard. */
export function letzterPlan(konto, jetzt = new Date(), speicher = lager()) {
  try {
    const k = JSON.parse((speicher && speicher.getItem(LETZTER_PLAN_KEY)) || "null"), am = k ? new Date(k.am) : null;
    if (!k || k.v !== 1 || !konto || k.konto !== String(konto) || isNaN(am) || jetzt - am > TAGE * 864e5) return null;
    const heute = berlinTag(jetzt), gestern = berlinTagPlus(heute, -1), nachts = Number(uhr(jetzt).slice(0, 2)) < 12, ueberMitternacht = (z) => { const m = /(\d+):\d+\D+(\d+):/.exec(z.zeit); return !!m && Number(m[1]) > Number(m[2]); };
    const zeilen = (k.zeilen || []).filter((z) => z.tag >= heute || (nachts && z.tag === gestern && ueberMitternacht(z)));
    return zeilen.length || (k.zeilen || []).length < 14 ? { am, zeilen } : null;   // 24.12 (MA-RECETTE) : gelesen und nichts mehr dabei ist auch eine Antwort
  } catch { return null; }
}
/** « Zuletzt gelesen heute 06:12: Mi., 23.12. · 07:00-15:00 · Musterstadt Gbf » (les deux prochaines). */
export function letzterPlanText(konto, jetzt = new Date(), speicher = lager()) {
  const p = letzterPlan(konto, jetzt, speicher); if (!p) return "";
  const wann = berlinTag(p.am) === berlinTag(jetzt) ? `heute ${uhr(p.am)}` : `${tagWort(p.am)} ${uhr(p.am)}`;
  if (!p.zeilen.length) return `Zuletzt gelesen ${wann}: keine weitere Schicht. Das kann sich geändert haben.`;
  return `Zuletzt gelesen ${wann}: ` + p.zeilen.slice(0, 2).map((z) => `${tagWort(new Date(z.tag + "T12:00:00Z"))} · ${z.zeit.replace(/\s*-\s*/, " – ")}${z.ort ? " · " + z.ort : ""}`).join("; ") + ". Das kann sich geändert haben.";
}
/** Après chaque lecture réussie du plan (jamais en vue empruntée, jamais une lecture tombée). */
export function useLetzterPlan({ data, name, meId, nurLesen = false, woche = "" }) {
  const weeks = data && data.weeks;
  usePlanGeoeffnet({ tag: woche, weeks, meId, nurLesen, bereit: Array.isArray(weeks) && weeks.length > 0 && !freiUngewiss(weeks) });   // JUMEAU-1 24.12. : la personne a ouvert son plan (clé ma:plan_geoeffnet_1224, AUS)
  useEffect(() => {
    if (nurLesen || !meId || !Array.isArray(weeks) || !weeks.length || freiUngewiss(weeks)) return;
    try { letzterPlanMerken({ konto: meId, name, schichten: (nextShifts(data, name, new Date(Date.now() - 18 * 36e5)) || []).filter((e) => !e.maId || e.maId === meId) }); } catch { /* nichts gemerkt */ }
  }, [data, weeks, name, meId, nurLesen]);
}
