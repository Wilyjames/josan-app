// MA-3, 26.12.2026 (zwilling:vier_apps_1226) — die Tür für den gesagten Satz (« zeig mir das im Zwilling ») : lib/vierApps/oeffnen.js macht auf, Wily sagt, was geschah.
import { HAUS_TUEREN, SICHT, weiterBereit, weiterDarf, weiterOeffnen } from "../../../lib/vierApps/oeffnen.js";
import { APPS, sacheWort } from "../../../lib/vierApps/sache.js"; import { antwortForm } from "./xKlassen1226.js";
/** Die Anwendung geht auf. → was Wily dazu sagt. */
export async function weiterAuf({ app, sache }, gehZu, T = HAUS_TUEREN) {
  const da = (kopf, mehr = []) => antwortForm({ kopf, mehr }), name = APPS[app];
  try {
    await weiterBereit(T); if (!weiterDarf(app, sache || { art: "aufgabe", name }, T)) return da(`${name} ist für dein Profil nicht freigeschaltet.`);
    if (sache ? await weiterOeffnen(app, sache, { von: "wily" }, T) : typeof gehZu === "function" && gehZu({ view: SICHT[app] }) !== false) return da(sache ? `${name} ist offen: ${sacheWort(sache)}.` : `${name} ist offen.`);
  } catch (e) { console.warn("[vier-apps] wily", app, e && e.message); }
  return da(`${name} ließ sich gerade nicht öffnen.`, ["Es ist nichts passiert."]);
}
