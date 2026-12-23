// Teil « bs_alt » (script d'origine : ausfuhr/s6.js) : les Baustellen vides cette semaine, lues dans leur dernière semaine (BSPLAN).
// Livre BSALT : { <id>: { kwAlt, …le bâtiment dessiné } | { kwAlt, fehler } }. Une Baustelle qui n'est dans aucune semaine n'y figure pas.
import { buendel, innenLeser, grundVon, GLEICHZEITIG } from "../hilfe/innenLauf.js";

export const teil = {
  name: "bs_alt", braucht: ["BSPLAN", "I", "IQ", "Q"], liefert: ["BSALT"],
  tabellen: ["app_state", "antraege_kv_eintraege", "bestaetigung_kv_eintraege", "dateien_kv_eintraege", "dokumente_kopf_stand", "dokumente_kopf_weg", "dokumente_kopf_zeile", "durchfuehrung_kv_eintraege", "fahrzeuge", "fuhrpark_kv_eintraege", "ln_kv_nachweise", "netz_signal_regler", "plan_bloecke", "plan_wochen", "rechnung_kv_eintraege", "schicht_bestaetigungen", "schicht_zeilen", "schichten", "tagesbericht_einstellungen", "tagesbericht_personen", "tagesbericht_tage", "tagesbericht_zuordnungen", "unterkunft_kv_eintraege", "wochenplan_versand", "zwilling_vertretung_recht", "notifications"],
  schluessel: ["state:antraege", "state:baustellenfotos", "state:conf", "state:conf2", "state:dateien_status", "state:datencenter", "state:durchfuehrung", "state:fuhrpark", "state:ln", "state:rechnungzuordnung", "state:unterkunft", "state:unterkunft_zuordnungen", "state:verwaltung", "state:wa", "state:wa_ohne"],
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
