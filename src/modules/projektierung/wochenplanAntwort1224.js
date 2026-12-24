// P1 · 24.12.2026 — PROJEKTIERUNG → WOCHENPLAN : « angelegt » se dit quand le serveur a la semaine. `updateWeek` ne pose que l'écran ;
// l'enregistrement part après, par la file du plan. L'écran disait « In den Wochenplan übernommen. » tout de suite, même sans réseau ou avant un refus.
//  mitAntwort(updateWeek, wocheFertig, weeks) : le même `updateWeek`, qui sait en plus répondre pour les semaines qu'il vient de poser.
//  nachAntwort(updateWeek, { toast, text, dann }) : attend cette réponse, puis parle UNE fois.
//    "ok" → text · "wartet" → « Noch nicht gesendet … » · "nein" → le refus en clair (la file du plan a déjà dit un refus prouvé : pas deux fois).
//  Sans hôte qui répond (écran monté seul) : comme avant, tout de suite.
import { tt } from "../../i18n.js";
import { ausstehendeSchreibungen, schreibFehlerText } from "../../lib/storage.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { PLAN_BESTAETIGT_REFUS, planBestaetigungTuer } from "../assistent/planBestaetigt.js";

export function mitAntwort(updateWeek, wocheFertig, weeks = []) {
  if (typeof updateWeek !== "function" || typeof wocheFertig !== "function") return updateWeek;
  const tuer = planBestaetigungTuer({ fertig: wocheFertig, ausstehend: ausstehendeSchreibungen, text: schreibFehlerText });
  let offen = new Map();
  const schreiben = (woche, mutator) => {
    const tag = typeof woche === "number" ? ((weeks[woche] || {}).tag ?? woche) : woche;
    if (!offen.has(tag)) offen.set(tag, tuer.marke());
    return updateWeek(woche, mutator);
  };
  schreiben.antwort = async () => {
    const jetzt = offen; offen = new Map();
    const alle = await Promise.all([...jetzt].map(([tag, seit]) => tuer.warten(tag, seit)));
    const nein = alle.find((r) => !r.ok && r.refus.code !== PLAN_BESTAETIGT_REFUS.wartet.code);
    if (nein) return { art: "nein", text: nein.refus.text, gesagt: nein.hart };
    return { art: alle.some((r) => !r.ok) ? "wartet" : "ok" };
  };
  return schreiben;
}

export function nachAntwort(updateWeek, { toast = null, text, dann = null } = {}) {
  const sprechen = (r) => {
    if (dann) dann(r.art);
    if (!toast) return r.art;
    if (r.art === "ok") toast(text); else if (r.art === "wartet") toast(tt(WARTET_TEXT), "warn"); else if (!r.gesagt) toast(tt(r.text), "err");
    return r.art;
  };
  if (!updateWeek || typeof updateWeek.antwort !== "function") return sprechen({ art: "ok" });
  return updateWeek.antwort().then(sprechen);
}
