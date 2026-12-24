// ============================================================
//  A6 · 23.12.2026 — DIE LUPE SAGT, WAS SIE NICHT WEISS.
//
//  GEMESSEN : fiel das Lesen der Akten oder Dokumente aus, stand « Nichts gefunden. » da, wie bei einer echten leeren Suche ;
//  bei mehr als 50 Treffern endete die Liste ohne ein Wort. Beides wird jetzt gesagt (ohne Schlüssel, ein sicherer Fehler).
//  Unter read_from["suche:info_standard_1223"] = "an" dazu : wie viele Treffer, von welcher Art. Rechte unverändert : eine
//  Quelle, die das Profil gar nicht sehen darf, wird auch nicht genannt.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { tt } from "../i18n.js";
import { MAX_TREFFER } from "./globalSuche.js";

export const SUCHE_INFO_SCHALTER = "suche:info_standard_1223";
export const sucheInfoAn = () => { try { return schalterAn(SUCHE_INFO_SCHALTER); } catch { return false; } };
const SICHT = { plan: ["plan"], personal: ["bestaetigungen", "stamm", "plan"], material: ["material", "matverfolgung"], antraege: ["antr"], rechnungen: ["finanzen", "ln"], akten: ["postfach", "projekte", "datencenter"], dokumente: ["datencenter", "dokumente", "postfach"] };

/** S1 24.12 : fehlt eine Quelle, die dieses Profil durchsuchen darf ? Dann ist « Nichts gefunden. » keine Aussage über alles. */
export const sucheLuecke = ({ quellen = {}, allow = [] }) => Object.keys(quellen).some((n) => quellen[n] && quellen[n].data === undefined && quellen[n].isError && (SICHT[n] || []).some((v) => (allow || []).includes(v)));
/** @param quellen { akten: useQuery, dokumente: useQuery } → die Sätze unter dem Feld, in dieser Reihenfolge. */
export function sucheStand({ treffer = [], quellen = {}, allow = [], info = sucheInfoAn() }) {
  const aus = [], darf = (n) => (SICHT[n] || []).some((v) => (allow || []).includes(v));
  const wort = { plan: tt("Wochenplan"), personal: tt("Stammdaten"), material: tt("Material"), antraege: tt("Anträge"), rechnungen: tt("Rechnungen"), akten: tt("Akten"), dokumente: tt("Dokumente") }, namen = (f) => Object.keys(quellen).filter((n) => darf(n) && quellen[n] && quellen[n].data === undefined && f(quellen[n])).map((n) => wort[n]).reduce((a, w, i, l) => (i ? a + (i === l.length - 1 ? ` ${tt("und")} ` : ", ") : "") + w, "");
  const kaputt = namen((x) => x.isError), laedt = namen((x) => !x.isError);
  if (info && treffer.length) {
    const je = new Map(); for (const t of treffer) je.set(t.art, (je.get(t.art) || 0) + 1);
    aus.push(`${treffer.length >= MAX_TREFFER ? `${tt("Mindestens")} ` : ""}${treffer.length} ${tt("Treffer")}: ${[...je].sort((a, b) => b[1] - a[1]).map(([a, n]) => `${n} × ${a}`).join(", ")}`);
  }
  if (treffer.length >= MAX_TREFFER) aus.push(tt("Nur die ersten {n} Treffer. Ein Wort mehr macht die Suche genauer.").replace("{n}", String(MAX_TREFFER)));
  if (kaputt) aus.push(`${kaputt}: ${tt("gerade nicht lesbar. Dort kann es noch Treffer geben.")}`);
  if (laedt) aus.push(`${laedt}: ${tt("werden noch gelesen …")}`);
  return aus;
}

/** Die Suche des Mitarbeiters : sein Plan, das Material, seine Anträge. */
export const maSucheStand = ({ plan, material, antraege }) => sucheStand({ quellen: { plan, material, antraege }, allow: ["plan", "material", "antr"], info: false });
