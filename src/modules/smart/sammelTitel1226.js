// CSS-BUERO und K7 · 26.12.2026 — wie eine Zeile der Lage heißt, wenn sie mehrere Fälle trägt : in « Was kommt », in den Dimensionen und bei Wily dasselbe Wort, dieselbe Zahl. PUR.
import { tt } from "../../i18n.js";
import { gruppenSatz } from "../zwillingNeu/kern/gruppe.js"; import { sachen } from "../zwillingNeu/kern/liste.js"; import { kurzTitel } from "../zwillingNeu/kern/zeile.js";

// « 6 Leistungsnachweise … (7) » : le titre porte déjà son nombre, un second à côté se lisait comme une erreur (CSS-BUERO, 26.12)
export const wasMitZahl = (e, t = tt) => `${t(e.was)}${e.anzahl > 1 && !e.kommt && !/\d/.test(e.was) ? ` (${e.anzahl})` : ""}`;
/** Un titre pour plusieurs faits : leur état commun, leur phrase commune, sinon le thème de la liste. */
export function sammelTitel(x, liste, t = tt) {
  const e = x.eintraege[0], n = x.eintraege.reduce((z, y) => z + sachen(y), 0), gleich = (f) => x.eintraege.every((y) => f(y) === f(e)), satz = gleich((y) => y.zustand) ? gruppenSatz(e.regel, e.zustand, n) : null;
  if (satz) return t(satz);
  const g = (liste.gruppen || []).find((y) => y.regel === e.regel);
  return g && !gleich((y) => y.was) ? `${t(g.thema)}: ${n}` : `${n} × ${t(e.was)}`;
}
/** Dasselbe, wenn der Satz am Telefon zwei Zeilen bräuchte : sein kurzes Wort (kern/zeile.js, wie in der Stadt) ; « Mehr dazu » jedes Falls sagt den ganzen Satz. */
export function sammelKurz(x, liste, t = tt) {
  const lang = sammelTitel(x, liste, t), voll = ` × ${t(x.eintraege[0].was)}`; return lang.length > 36 && lang.endsWith(voll) ? `${lang.slice(0, -voll.length)} × ${t(kurzTitel(x.eintraege[0]))}` : lang;
}
