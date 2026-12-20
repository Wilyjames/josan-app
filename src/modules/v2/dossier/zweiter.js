// ============================================================
//  V2 · DOSSIER · zweiter.js (plan 1217, B, AUDIT §17 lot K1, 18.12.2026) — LE SECOND RESPONSABLE D'UN DOSSIER STOCKÉ.
//  Concept 17.1 L6 (l. 1307 « Un second responsable retrouve le dossier »), 11.3 (passation). Le dossier stocké est celui de R6
//  (speicher.js, migration 20261218490000) ; ce fichier n'ajoute que le second responsable (migration 20261218550000).
//  Clé v2audit:k1_zweiter_1218, AUS par défaut, AVEC concept:v2_dossier_1218. Clé AUS : chaque fonction rend
//  { lief: false, grund: "aus" } sans rien appeler. Aucun écran n'importe ce fichier : clé AUS = app identique à l'octet.
//  PUR : n'importe que la carte des clés et speicher.js (garde « compte du bureau » nichtBuero, F50) ; les appels serveur passent par `rpc` injecté.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { speicherAn, nichtBuero } from "./speicher.js";

export const ZWEITER_SCHALTER = "v2audit:k1_zweiter_1218";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const txt = (v) => (v == null ? "" : String(v)).trim();
const serverFehler = (r) => !r || typeof r !== "object" || (typeof r.code === "string" && r.code !== "");

/** Vrai si la clé du lot ET le dossier stocké sont « an ». */
export function zweiterAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(ZWEITER_SCHALTER) === true; } catch { return false; }
}

/** Nomme (ou change) le second responsable d'un dossier stocké. → { lief, zweite?, grund?, code? } */
export async function zweiterSetzen(gespeichert, zweiter, { rpc, karte, akteur } = {}) {
  if (!zweiterAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur)) return { lief: false, grund: "nicht_buero" };   // F50 : MA / sans profil → aucun appel (sinon 42501)
  if (!gespeichert || !/^ent-[0-9a-f]{16}$/.test(txt(gespeichert.id))) return { lief: false, grund: "ungueltig", fehler: "Dossier ohne gültige Kennung" };
  if (!UUID.test(txt(zweiter))) return { lief: false, grund: "ungueltig", fehler: "Zweite Person fehlt" };
  if (txt(zweiter) === txt(gespeichert.erstellt_von)) return { lief: false, grund: "ungueltig", fehler: "Zweite Person muss eine andere Person sein" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const r = await rpc("zwilling_entscheidung_zweiter_setzen", { p_id: txt(gespeichert.id), p_zweiter: txt(zweiter) });
  return serverFehler(r) ? { lief: false, grund: "server", code: r ? r.code || "" : "" } : { lief: true, zweite: r };
}

/** Les dossiers dont je suis le premier ou le second responsable (avec `rolle`). → { lief, dossiers?, grund? } */
export async function meineDossiers({ rpc, karte, akteur } = {}) {
  if (!zweiterAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur)) return { lief: true, dossiers: [], grund: "nicht_buero" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const r = await rpc("zwilling_entscheidungen_meine", {});
  return Array.isArray(r) ? { lief: true, dossiers: r } : { lief: false, grund: "server", code: r ? r.code || "" : "" };
}

/** Le second responsable de ces dossiers, par id. → { lief, je?: { [id]: zweite }, grund? } */
export async function zweiteLesen(ids = [], { rpc, karte, akteur } = {}) {
  if (!zweiterAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur)) return { lief: true, je: {}, grund: "nicht_buero" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const l = [...new Set((Array.isArray(ids) ? ids : []).map(txt).filter(Boolean))].slice(0, 200);
  if (!l.length) return { lief: true, je: {} };
  const r = await rpc("zwilling_entscheidung_zweite_lesen", { p_ids: l });
  if (!Array.isArray(r)) return { lief: false, grund: "server", code: r ? r.code || "" : "" };
  const je = {};
  for (const x of r) if (x && x.entscheidung_id) je[x.entscheidung_id] = x;
  return { lief: true, je };
}

/** « Zweite Verantwortung: <Name> » ; sans second : « Keine zweite Verantwortung » (le nom vient de l'appelant, jamais deviné). */
export function zweiterText(zweite, name = null) {
  if (!zweite || !zweite.zweiter) return "Keine zweite Verantwortung";
  return `Zweite Verantwortung: ${txt(name) || "Büro-Konto"}`;
}
