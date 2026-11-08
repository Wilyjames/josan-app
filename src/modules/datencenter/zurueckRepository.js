// ============================================================
//  K3/wiedervorlage-geteilt : DIE PORTE DES GETEILTEN REPORTS.
//
//  Der Report einer Auffälligkeit (`wiedervorlage`) liegt jetzt in der Tabelle
//  `datencenter_zurueckstellungen` (Migration 20261106150000) : jedes Gerät mit
//  dem Recht « Dateien » liest ihn und setzt ihn. Weil die anderen ihn sehen,
//  TRÄGT er sich ins Verlauf ein (logEreignis, wie das Register des Moduls).
//
//  Drei Wege, nie ein weißer Schirm :
//   · geteilt   — die Tabelle antwortet : modus "geteilt".
//   · lokal     — die Tabelle fehlt (Migration noch nicht gelegt) : der Report
//                 bleibt wie bisher auf diesem Gerät (zurueckstellung.js), und
//                 der Schirm SAGT es (modus "lokal"). Lokal ist nicht sichtbar
//                 für andere, also wird es nicht ins Verlauf geschrieben.
//   · verweigert — der Server lehnt ab (RLS) : { ok:false, grund:"verweigert" }
//                 mit einem Satz, den der Schirm nennt. Nichts wird lokal
//                 nachgeholt : ein Nein des Servers ist ein Nein.
//  Geschlossen wird nie etwas : « aufheben » setzt den Zustand auf "gehoben".
//  Nichts hier läuft von selbst : lesen beim Öffnen des Schirms, schreiben nur
//  auf einen Klick.
// ============================================================
import { logEreignis } from "../../lib/verlauf.js";
import { zurueckLesen, zurueckSchreiben } from "./zurueckstellung.js";

export const ZURUECK_TABELLE = "datencenter_zurueckstellungen";
export const ZURUECK_BEREICH = "dateien";

const holeClient = async () => (await import("../../supabase.js")).supabase;

const text = (e) => String((e && (e.message || e.details)) || e || "");
/** Die Tabelle gibt es (noch) nicht : Migration nicht gelegt. */
export const tabelleFehlt = (e) => !!e && (e.code === "42P01" || e.code === "PGRST205" || e.code === "PGRST200"
  || /does not exist|schema cache|could not find the table/i.test(text(e)));
/** Der Server lehnt das Recht ab (RLS / Rechte). */
export const verweigert = (e) => !!e && (e.code === "42501" || e.code === "403" || e.status === 403
  || /row-level security|permission denied|not allowed/i.test(text(e)));

export const VERWEIGERT_TEXT = "Der Server lehnt das Zurückstellen ab: Dafür braucht es das Schreibrecht „Dateien“.";

const lokalWort = (grund) => ({ modus: "lokal", grund });

/** Der Report, wie ihn die Anzeige liest : { [id]: { bis, fakt } }, nur die aktiven. */
export async function reportLesen({ client } = {}) {
  try {
    const sb = client || await holeClient();
    const { data, error } = await sb.from(ZURUECK_TABELLE).select("anomalie_id,bis,fakt,zustand").eq("zustand", "aktiv");
    if (error) throw error;
    const report = {};
    for (const z of data || []) report[z.anomalie_id] = { bis: String(z.bis).slice(0, 10), fakt: z.fakt || "" };
    return { modus: "geteilt", report };
  } catch (e) {
    return { ...lokalWort(tabelleFehlt(e) ? "tabelle_fehlt" : verweigert(e) ? "verweigert" : "nicht_erreichbar"), report: zurueckLesen() };
  }
}

/** Einen Report setzen (ein Klick, nach der Bestätigung). */
export async function zurueckstellen({ id, bis, fakt }, { client } = {}) {
  let sb;
  try { sb = client || await holeClient(); } catch { sb = null; }
  if (sb) {
    try {
      const { error } = await sb.from(ZURUECK_TABELLE).upsert({ anomalie_id: id, bis, fakt, zustand: "aktiv" }, { onConflict: "anomalie_id" });
      if (error) throw error;
      try { await logEreignis({ aktion: "datencenter_zurueckgestellt", domaene: ZURUECK_BEREICH, ref: id, details: { bis } }); }
      catch { /* die Spur versucht es später wieder : sie macht den Report nicht rückgängig */ }
      return { ok: true, modus: "geteilt" };
    } catch (e) {
      if (verweigert(e)) return { ok: false, grund: "verweigert", text: VERWEIGERT_TEXT };
      if (!tabelleFehlt(e)) return { ok: false, grund: "fehler", text: "Zurückstellen ist gerade nicht möglich: der Server antwortet nicht." };
    }
  }
  const neu = { ...zurueckLesen(), [id]: { bis, fakt } };
  return zurueckSchreiben(neu) ? { ok: true, modus: "lokal" }
    : { ok: false, grund: "lokal_nicht_moeglich", text: "Zurückstellen ist auf diesem Gerät nicht möglich." };
}

/** Einen Report aufheben (Zustand "gehoben" ; die Zeile bleibt als Spur). */
export async function zurueckholen(id, { client } = {}) {
  let sb;
  try { sb = client || await holeClient(); } catch { sb = null; }
  if (sb) {
    try {
      const { data, error } = await sb.from(ZURUECK_TABELLE).update({ zustand: "gehoben" }).eq("anomalie_id", id).select("anomalie_id");
      if (error) throw error;
      if (!data || !data.length) return { ok: false, grund: "verweigert", text: VERWEIGERT_TEXT };
      try { await logEreignis({ aktion: "datencenter_zurueckgeholt", domaene: ZURUECK_BEREICH, ref: id, details: {} }); }
      catch { /* wie oben */ }
      return { ok: true, modus: "geteilt" };
    } catch (e) {
      if (verweigert(e)) return { ok: false, grund: "verweigert", text: VERWEIGERT_TEXT };
      if (!tabelleFehlt(e)) return { ok: false, grund: "fehler", text: "Zurückholen ist gerade nicht möglich: der Server antwortet nicht." };
    }
  }
  const neu = { ...zurueckLesen() }; delete neu[id];
  return zurueckSchreiben(neu) ? { ok: true, modus: "lokal" }
    : { ok: false, grund: "lokal_nicht_moeglich", text: "Zurückholen ist auf diesem Gerät nicht möglich." };
}
