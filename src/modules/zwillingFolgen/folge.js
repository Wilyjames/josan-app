// ============================================================
//  25.12.2026 · A4 (CONCEPTS-100-1225, concept 1 n° 1) — VOR JEDER GESTE · das kleine Ding, das ein Schirm in der Hand hält. Leicht : nichts wird hier gerechnet oder geladen.
//    const fo = folgeFuer("fz_fahrer", { fahrzeugId, maId });
//    if (!await frage({ …, folgen: fo })) return;     // die Frage zeigt Folge und Lösung
//    … die Geste …
//    folgeTun(fo);                                     // nur wenn der Knopf « … und Lösung » gedrückt wurde
//  Ein Formular ohne Frage : <FolgenTor geste="haus" folge={folgeFuer(…)} onTun={(fo) => absenden(fo)} />   und nach dem Erfolg folgeTun(fo)
//  Schlüssel zwilling:folgen_vor_geste_1224 aus : null, alles wie gestern.
// ============================================================
import { folgenVorGesteAn } from "./schalter.js";

/** `tat` : das Wort des Knopfs (« Stornieren »). `weg` : die Schritte, die der Druck mitnimmt ; der Knopf der gemeinsamen Zeile setzt sie. */
export const folgeFuer = (was, daten = {}, tat = "") => (folgenVorGesteAn() ? { was, daten, tat, weg: null } : null);
/** Für ein Feld, das sofort speichert (ein Datum, ein Status) : die Frage nur, wenn die Geste wirklich jemandem etwas wegnimmt. null : nichts zu fragen, einfach speichern (JUMEAU-2 25.12). */
export async function folgeWennSchwer(was, daten, tat, { rechnen = null } = {}) {
  const fo = folgeFuer(was, daten, tat); if (!fo) return null; try { const s = await (rechnen || (await import("./haus1225.js")).hausRechnen)(was, daten); return s && s.art === "folgen" ? fo : null; } catch (e) { console.warn("[folgen] nicht gerechnet", e); return null; }
}
/** Nach der gelungenen Geste. Ohne gewählte Lösung : nichts. Wirft nie, hält den Schirm nicht auf. */
export function folgeTun(fo) { if (!fo || !fo.weg) return; const weg = fo.weg; fo.weg = null; import("./haus1225.js").then((m) => m.wegGehen(weg, { tat: fo.tat })).catch((e) => console.warn("[folgen] Lösung nicht ausgeführt", e)); }
