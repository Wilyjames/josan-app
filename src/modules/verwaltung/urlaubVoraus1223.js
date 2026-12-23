// A3-PERSONAL (23.12.2026) — DIE TAGE DES NÄCHSTEN JAHRES, DIE SCHON ZUGESAGT SIND. Ein im Dezember genehmigter Januar-Urlaub liegt in
// `konto.genommenJahre` und zählt erst beim Jahreswechsel. Die Meldung sagte « vom Konto abgezogen », die Zeile blieb « 28 · 0 · 28 » :
// niemand sah die Tage. Nur gelesen und gezeigt; keine Rechnung, kein Saldo ändert sich.
import { tt } from "../../i18n.js";
import { jahreVonTagen } from "./logic.js";

export const zahl = (n) => String(n).replace(".", ",");

/** [{ jahr, tage }] der Jahre NACH dem Kontojahr, aufsteigend. */
export function urlaubVoraus(konto) {
  const jahr = +(konto && konto.jahr); if (!jahr) return [];
  return Object.entries((konto && konto.genommenJahre) || {}).map(([j, n]) => ({ jahr: +j, tage: +n || 0 }))
    .filter((x) => x.jahr > jahr && x.tage > 0).sort((a, b) => a.jahr - b.jahr);
}

/** Der Zusatz der Meldung nach der Genehmigung: welches Konto die Tage trägt. "" wenn alles im Kontojahr liegt. */
export function vorausZusatz(konto, antragId) {
  const e = ((konto && konto.gebuchteAntraege) || {})[antragId]; const jahr = +(konto && konto.jahr);
  if (!e || !jahr) return "";
  const je = jahreVonTagen(e.tageListe || []), halb = e.halb ? 0.5 : 1, andere = Object.keys(je).filter((j) => +j !== jahr).sort();
  if (!andere.length) return "";
  if (!je[String(jahr)] && andere.length === 1) return ` · ${tt("Konto")} ${andere[0]}`;
  return andere.map((j) => ` · ${tt("davon")} ${zahl(je[j] * halb)} ${tt("vom Konto")} ${j}`).join("");
}
