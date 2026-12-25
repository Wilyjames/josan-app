// Z2-GELD (25.12.2026) — ce que les Tankbelege disent de la consommation (portes 20261224018400). La base mesure, propose et garde la valeur d'avant ;
// ici seulement les portes et les phrases. Porte absente ou droit absent : rien ne s'affiche.
import { euro } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";

let rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
};
/** Bancs et scènes seulement. */
export function geldwertRpcErsetzen(fn) { rpc = fn; }

export const GELDWERT_NAME = Object.freeze({ verbrauch_auto: "Auto", verbrauch_bus: "Bus" });
const FELD = Object.freeze({ verbrauch_auto: "verbrauch", verbrauch_bus: "verbrauchBus" });
const zahl = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const L = (x) => (Array.isArray(x) ? x : []);

/** Les lignes à montrer. art : "vorschlag" (à prendre) · "gesetzt" (pris, se rend). Sans mesure ou déjà juste : pas de ligne. */
export function geldwertZeilen(werte) {
  return L(werte).filter((w) => w && GELDWERT_NAME[w.schluessel]).flatMap((w) => {
    const name = GELDWERT_NAME[w.schluessel], misst = w.vorschlag != null, belege = `${w.faelle} Tankbelege von ${w.fahrzeuge} Fahrzeugen`;
    const grund = misst ? `${belege}: 100 km kosten ${euro(w.euro_100km)}, ein Liter ${euro(w.preis)}.` : "";
    if (misst && Number(w.wert) !== Number(w.vorschlag)) return [{ key: w.schluessel, art: "vorschlag", satz: `${name}: ${zahl(w.vorschlag)} l passen besser als ${w.wert == null ? "kein Wert" : `${zahl(w.wert)} l`}.`, grund, wert: Number(w.vorschlag) }];
    if (w.letzte && w.letzte.id != null) return [{ key: w.schluessel, art: "gesetzt", satz: `${name}: ${zahl(w.letzte.nachher)} l gelten, vorher ${zahl(w.letzte.vorher)} l.`, grund, id: w.letzte.id, zurueck: Number(w.letzte.vorher) }];
    return [];
  });
}
/** Le champ des Stammdaten que cette ligne règle. */
export const geldwertFeld = (key) => FELD[key] || null;

export const geldwerteLesen = () => rpc("geldwerte_lesen", {});
const danach = (r) => { try { queryClient.invalidateQueries({ queryKey: ["fuhrpark"] }); } catch { /* hors React */ } return r; };
export const geldwertUebernehmen = async (z) => danach(await rpc("geldwert_setzen", { p_schluessel: z.key, p_wert: z.wert, p_grund: z.grund.slice(0, 300) }));
export const geldwertZurueck = async (z) => danach(await rpc("geldwert_zurueck", { p_id: z.id }));
