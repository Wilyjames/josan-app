// Teil « bs_alt » (script d'origine : ausfuhr/s6.js) : les Baustellen vides cette semaine, lues dans leur dernière semaine (BSPLAN).
// Livre BSALT : { <id>: { kwAlt, …le bâtiment dessiné } | { kwAlt, fehler } }. Une Baustelle qui n'est dans aucune semaine n'y figure pas.
import { buendel, innenLeser, grundVon, GLEICHZEITIG } from "../hilfe/innenLauf.js";

export const teil = {
  name: "bs_alt", behaelt: true, braucht: ["BSPLAN", "I", "IQ", "Q"], liefert: ["BSALT"],
  tabellen: ["uhr", "antraege_kv_eintraege", "bestaetigung_kv_eintraege", "dateien_kv_eintraege", "dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", "durchfuehrung_kv_eintraege", "fahrzeuge", "fuhrpark_kv_eintraege", "ln_kv_nachweise", "notifications", "netz_signal_regler", "plan_bloecke", "plan_wochen", "rechnung_kv_eintraege", "schicht_bestaetigungen", "schicht_zeilen", "schichten", "tagesbericht_einstellungen", "tagesbericht_personen", "tagesbericht_tage", "tagesbericht_zuordnungen", "unterkunft_kv_eintraege", "wochenplan_versand", "zwilling_vertretung_recht",
    // le temps réel de l'app annonce la CLÉ changée (app_state_signal), pas la table
    "app_state#state:antraege", "app_state#state:baustellenfotos", "app_state#state:conf", "app_state#state:conf2", "app_state#state:dateien_status", "app_state#state:datencenter", "app_state#state:durchfuehrung", "app_state#state:fuhrpark", "app_state#state:ln", "app_state#state:rechnungzuordnung", "app_state#state:unterkunft", "app_state#state:unterkunft_zuordnungen", "app_state#state:verwaltung", "app_state#state:wa", "app_state#state:wa_ohne"],
  async rechne(K) {
    const lesen = await innenLeser(K), liste = Object.entries(K.BSPLAN).filter(([, kw]) => kw);
    const werte = await buendel(liste, GLEICHZEITIG, async ([id, kw]) => {
      try {
        const r = await lesen({ domaene: "baustelle", ziel: id }, { kw }), m = r && r.modell && r.modell.modell1222;
        return m ? { kwAlt: kw, ...m } : { kwAlt: kw, fehler: (r && (r.fehler || r.art)) || "nicht gelesen" };
      } catch (e) { return { kwAlt: kw, fehler: grundVon(e) }; }
    });
    return { BSALT: Object.fromEntries(liste.map(([id], i) => [id, werte[i]])) };
  },
};
