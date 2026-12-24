// ============================================================
//  24.12.2026 — LES EXPORTS DU MITARBEITER-VERLAUF PASSENT PAR LE VERROU DU LOHN-MONAT.
//  Une retenue pas lue manquait au fichier sans un mot : « Auszahlung » trop haute (160 € au lieu de 60 €). Mêmes règles et
//  mêmes phrases qu'au Lohn-Monat (abzugSperre.js, planTor.js) ; aucun montant n'est calculé ici.
// ============================================================
import { tt } from "../../i18n.js";
import { leseFehlerListe } from "../../lib/leseFehler.js";
import { useLeseFehler } from "../../lib/leseFehlerHook.js";
import { planZeitraumUngelesen, planUngeleseneKw } from "../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";
import { abzugSperreVon, lohnSperreVon, LOHN_QUELLEN } from "./abzugSperre.js";
import { planFrueherTor } from "./planTor.js";

/** `abzuege` : les lectures des retenues ; `grundlagen` : celles des absences et du compte AZK. */
export function verlaufSperreVon({ abzuege = [], grundlagen = [], gefallen = [] } = {}) {
  const g = (grundlagen || []).filter(Boolean), tot = g.find((q) => q.isError);
  return lohnSperreVon({ abzug: abzugSperreVon(abzuege), leseFehler: gefallen.length ? { key: gefallen[0] } : null, gefallen,
    azk: tot ? { art: "fehler", detail: (tot.error && tot.error.message) || "" } : null, laedt: g.some((q) => q.isLoading) });
}
/** `await tor("CSV-Export", csv)` : lance le geste, ou dit pourquoi il ne part pas. */
export function useVerlaufTor({ abzuege, grundlagen, wochen, name = "", toast = null }) {
  const gefallen = useLeseFehler(LOHN_QUELLEN); usePlanUngelesen();
  return async (geste, los) => {
    const s = verlaufSperreVon({ abzuege, grundlagen, gefallen: gefallen ? leseFehlerListe().map((f) => f.key).filter((k) => LOHN_QUELLEN.includes(k)) : [] });
    if (s) { if (toast) toast(tt(s.text) + (s.detail && !s.benannt ? ` (${s.detail})` : ""), s.art === "fehler" ? "err" : undefined); return; }
    const von = new Date(2000, 0, 1, 12), bis = new Date(), fehlt = planZeitraumUngelesen(wochen, von, bis);
    if (await planFrueherTor({ fehlt, kw: fehlt ? planUngeleseneKw(wochen, von, bis) : "", monat: name, geste: tt(geste) })) await los();
  };
}
