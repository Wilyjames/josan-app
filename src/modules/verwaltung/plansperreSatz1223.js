// 23.12.2026 (ordre du Chef) — LA phrase de l'interrupteur général : ce qui est activé, combien de personnes sont bloquées
// aujourd'hui, combien le seraient dans 30 jours. Écran : components/PlansperreHaupt.jsx.
import { tt } from "../../i18n.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";
import { dokumentRegel } from "./logic.js";
import { STUFE, stufeVon } from "./plansperreFunktion.js";

const deTag = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
export const personen = (n) => (n === 1 ? `1 ${tt("Person")}` : `${n} ${tt("Personen")}`);

/** Combien de types ferment au moins une fonction ; combien ferment aussi quand le papier manque. */
export function sperrendeTypen(typen, einstellungen) {
  let sperrt = 0, auchFehlt = 0;
  for (const t of typen || []) {
    const st = FUNKTIONS_KATALOG.map((f) => stufeVon(t, f.code));
    if (!st.some((s) => s === STUFE.SPERRT || s === STUFE.STRENG || s === STUFE.PFLICHT)) continue;
    sperrt += 1;
    if (dokumentRegel(einstellungen) === "auch_fehlend" || st.includes(STUFE.STRENG)) auchFehlt += 1;
  }
  return { sperrt, auchFehlt };
}

/** La phrase de l'écran. */
export function hauptSatz({ an, sperrt, auchFehlt, heute, spaeter }) {
  const am = `${tt("in 30 Tagen")} (${deTag(spaeter.tag)})`;
  const was = !sperrt ? tt("Kein Dokumenttyp ist auf „sperrt“ gestellt.")
    : `${sperrt} ${tt(sperrt === 1 ? "Dokumenttyp sperrt, wenn er abgelaufen oder nicht geprüft ist" : "Dokumenttypen sperren, wenn sie abgelaufen oder nicht geprüft sind")}${auchFehlt ? ` (${auchFehlt} ${tt("davon auch, wenn der Nachweis fehlt")})` : `; ${tt("ein fehlender Nachweis sperrt niemanden")}`}.`;
  const offen = Math.max(heute.offen, spaeter.offen);
  const rest = offen ? ` ${personen(offen)}: ${tt("Pflichtnachweis wird noch geprüft.")}` : "";
  const zahlen = an
    ? `${tt("Heute gesperrt")}: ${personen(heute.gesperrt.length)}, ${am}: ${personen(spaeter.gesperrt.length)}, ${tt("wenn nichts erneuert wird")}.`
    : `${tt("Eingeschaltet wären gesperrt: heute")} ${personen(heute.gesperrt.length)}, ${am} ${personen(spaeter.gesperrt.length)}.`;
  return an ? `${was} ${zahlen}${rest}` : `${tt("Kein Nachweis sperrt jemanden, überall nur Erinnerung.")} ${zahlen}${rest}`;
}
