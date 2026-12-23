// ============================================================
//  M3 (12.12.2026) — les règles pures de la Vorschau complète (clé ln:versand_vorschau_voll_1212) : libellés, dates,
//  tailles, et les parties de la réponse de l'edge (ou, edge d'hier, la MÊME fonction de pièces sur la réponse d'hier).
// ============================================================
import { vorschauAufteilen, versandReihenfolge } from "./lnVersandAnhaenge.js";

export const ABSENDER_GRUND = { ich: "Ihre Adresse", zustaendig: "zuständig", vertretung: "Vertretung", ln_management: "LN-Management, in Vertretung" };
export const QUELLE = { projekt: "Empfänger dieses Projekts", global: "Standard-Empfänger (alle Projekte)" };
const VERSAND = { gesendet: "Bereits gesendet", laeuft: "Versand läuft", fehler: "Versand fehlgeschlagen" };
const ABGEWIESEN = { anr_mehrdeutig: "A-Nummer mehrdeutig", variante: "Andere LN-Variante" };
const BLOCKIERT = { kein_absender: "Kein Absender bereit", keine_empfaenger: "Keine Empfänger", ohne_nummer: "Wartet auf Nummern",
  ohne_signatur: "Wartet auf Unterschriften", text_zu_lang: "Text zu lang" };
const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** « Mo 14.12.2026 » — date pure (aaaa-mm-jj), lue à midi UTC : la même dans tous les fuseaux. */
export function tagText(tag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || ""));
  if (!m) return "";
  return `${WOCHENTAG[new Date(`${tag}T12:00:00Z`).getUTCDay()]} ${m[3]}.${m[2]}.${m[1]}`;
}
/** « 245 KB » / « 1,2 MB » */
export function groesseText(bytes) {
  const b = Number(bytes) || 0;
  if (!b) return "";
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
export const bytesAusDataUrl = (data) => {
  const s = String(data || ""); const i = s.indexOf(",");
  const b64 = (i >= 0 ? s.slice(i + 1) : s).replace(/\s+/g, "");
  return b64 ? Math.floor(b64.length * 3 / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0) : 0;
};
/** Le grund d'un LN qui ne part pas → [libellé, ton]. */
export function grundText(n) {
  if (!n) return ["", "neutral"];
  if (n.grund === "schon_gesendet") return [VERSAND[n.versand] || VERSAND.gesendet, n.versand === "fehler" ? "err" : "ok"];
  if (n.grund === "nicht_freigegeben") return ["Nicht freigegeben", "warn"];
  if (n.grund === "ohne_nummer") return ["Ohne LN-Nummer", "err"];
  if (n.grund === "ohne_signatur") return ["Ohne Unterschrift", "err"];
  if (n.grund === "abgewiesen") return [ABGEWIESEN[n.detail] || "Anderes Projekt", "neutral"];
  return [BLOCKIERT[n.detail] || "Versand blockiert", "err"];
}

/** Les parties de la Vorschau : celles de l'edge (voll) ou, edge d'hier, la même fonction sur la réponse d'hier. */
export function vorschauTeile(r) {
  if (!r || typeof r !== "object") return { anhaenge: [], nicht: [], quelle: "keine" };
  if (r.voll === true) return { anhaenge: (r.vorschau && Array.isArray(r.vorschau.anhaenge)) ? r.vorschau.anhaenge : [], nicht: Array.isArray(r.nicht_gesendet) ? r.nicht_gesendet : [], quelle: "edge" };
  const lns = Array.isArray(r.lns) ? r.lns : [];
  const auftragLns = r.vorschau ? versandReihenfolge(lns.filter((l) => l && l.freigegeben === true && !l.versand)) : null;
  const t = vorschauAufteilen({ lns, auftragLns, grund: r.vorschau ? null : r.grund, abgewiesen: r.abgewiesen || [] });
  return { ...t, quelle: "alt" };
}

