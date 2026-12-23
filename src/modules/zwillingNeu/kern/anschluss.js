// ZWILLING NEU — les pièces réelles de faelle.js : le client de l'app, le moteur du direct sans changement, les sonnettes de l'app, la garde par compte.
import { supabase } from "../../../supabase.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { horchen } from "../../planspielFassung/host/horchen.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { vorherHolen } from "./oeffnungsFenster.js";

/** La garde de Z5 : une lecture et un rangement, par compte et par droits. Fonction absente ou refusée : rien de gardé, et l'écran attend le calcul. */
export const LESEN = "zwilling_neu_berechnet_lesen", ABLEGEN = "zwilling_neu_berechnet_ablegen", ABSTAND_MS = 5 * 60000;
let zuletzt = { wer: null, am: -Infinity };
const ablage = (wer) => ({
  async holen() { const { data, error } = await supabase.rpc(LESEN, {}); return error || !data || !data.inhalt ? null : { ...data.inhalt, gelesen: Date.parse(data.gelesen) }; },
  async ablegen({ FAELLE, DRAN, gelesen }) { if (zuletzt.wer === wer && gelesen - zuletzt.am < ABSTAND_MS) return; zuletzt = { wer, am: gelesen }; await supabase.rpc(ABLEGEN, { p_gelesen: new Date(gelesen).toISOString(), p_inhalt: { FAELLE, DRAN } }); },
});
const konto = () => { try { return window.storage.kontoId() || ""; } catch { return ""; } };
/** Les maisons que les Fälle ouvrent (faelle_a, faelle_b, faelle/*.js : `haus`, `hausVon`, `linkHaus`) ou vers lesquelles leurs liens mènent. */
export const HAEUSER = Object.freeze(["wochenplan", "mitarbeiter", "baustelle", "fuhrpark", "unterkunft", "material", "kraftstoff", "berichte", "verwaltung", "qm", "antraege", "profil/einsatzleiter"]);
export function berechnetPorten(profil) {
  const k = konto(), wer = `${k}|${profil}`;
  return {
    wer, gilt: () => konto() === k, ablage: ablage(wer),
    lauf: (o) => dauerlaufNeu({ ...o, gleichzeitig: 2, ruheMs: 2000, ruheMaxMs: 10000,
      // erst : « bau » lit seulement les maisons dont les cas ont besoin, pas les 34 ; Finanzen et Projekte n'y donnent qu'un lien
      kontext: (alt) => { if (!alt) vorherHolen(window.storage); return Object.assign(kontextNeu({ sb: supabase, profil, alt }), { erst: HAEUSER }); } }),
    // sans « uhr » : elle ferait tout relire chaque minute ; horchen.js redemande de lui-même ce qui ne sonne pas, toutes les 5 minutes
    horcher: (o) => horchen({ ...o, tabellen: o.tabellen.filter((t) => t !== "uhr"), speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }),
  };
}
