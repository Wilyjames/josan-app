// C2-PS-INNEN-W1 · 22.12.2026 — LE CONTRAT D'UN AUFTRAG FACE AU TRAVAIL (audit du Chef §4) : Lose et positions LV → besoin → plan → heures constatées →
// écart, et ce que le même rythme donnerait à la fin. PUR ; source `auftraege` (host/innenW1Rechnen1222.js). Des heures et des quantités, jamais un montant.
import { istGelesen, summe, rund, std, zahlWort, datum, NG, txt, liste } from "./_w1.js";

const zahlDe = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const TAG = 86400000, tageBis = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / TAG);
const KNAPP = 5;   // autant de positions nommées ; les autres sont comptées

/** L'Auftrag lu d'un projet ; undefined = source pas lue. */
export const auftragVon = (K, id) => (istGelesen(K.q, "auftraege") ? K.q.auftraege.find((a) => a && txt(a.id) === txt(id)) || null : undefined);

/** Les positions LV, réunies par cause : épuisées ensemble, presque épuisées ensemble. */
export function lvBedingungen(A, { gedeckt = false } = {}) {
  if (A === undefined) return [{ id: "lv", name: `LV-Positionen: ${NG}`, zustand: "ohne" }];
  const lose = A ? liste(A.lose) : [], alle = lose.flatMap((l) => liste(l.positionen).map((p) => ({ ...p, los: l.nr })));
  if (!alle.length) return [{ id: "lv", name: "LV-Positionen: keine hinterlegt", zustand: "ohne" }];
  const satz = (l) => l.slice(0, KNAPP).map((p) => `${p.los && lose.length > 1 ? `Los ${p.los}, ` : ""}${p.nr}${p.text ? ` ${p.text}` : ""}: ${zahlDe(p.verbraucht)} von ${zahlDe(p.soll)}${p.einheit ? ` ${p.einheit}` : ""}`).join(" · ") + (l.length > KNAPP ? ` · und ${l.length - KNAPP} weitere` : "");
  const leer = alle.filter((p) => p.stufe === "erschoepft"), knapp = alle.filter((p) => p.stufe === "alarm"), ohne = alle.filter((p) => p.stufe === "ohne_lv");
  return [{ id: "lv", name: `LV: ${zahlWort(lose.length, "Los", "Lose")}, ${zahlWort(alle.length, "Position", "Positionen")}`, zustand: "ok" },
    ...(leer.length ? [{ id: "lv_leer", name: `${zahlWort(leer.length, "Position", "Positionen")} im LV aufgebraucht: ${satz(leer)}`, zustand: gedeckt ? "offen" : "blockiert" }] : []),
    ...(knapp.length ? [{ id: "lv_knapp", name: `${zahlWort(knapp.length, "Position", "Positionen")} im LV fast aufgebraucht: ${satz(knapp)}`, zustand: "offen" }] : []),
    ...(ohne.length ? [{ id: "lv_fremd", name: `${zahlWort(ohne.length, "Leistung", "Leistungen")} ohne Menge im LV: ${ohne.slice(0, KNAPP).map((p) => p.nr).join(", ")}`, zustand: "offen" }] : [])];
}

/** Les places qui manquent, où et quand. `S` = Schichten à venir ou en cours. */
export function postenBedingung(S) {
  const l = S.filter((s) => !s.vorbei && (s.sollFehlt.length || !s.personen.length));
  if (!l.length) return [];
  const n = l.reduce((x, s) => x + (s.sollFehlt.reduce((y, f) => y + f.fehlt, 0) || 1), 0);
  return [{ id: "posten", name: `${zahlWort(n, "Posten fehlt", "Posten fehlen")}: ${l.slice(0, KNAPP).map((s) => `${s.baustelle} ${datum(s.datum)}${s.sollFehlt.length ? ` (${s.sollFehlt.map((f) => `${f.fehlt} × ${f.funktion}`).join(", ")})` : " (niemand eingeteilt)"}`).join(" · ")}${l.length > KNAPP ? ` · und ${l.length - KNAPP} weitere Schichten` : ""}`, zustand: "offen" }];
}

/** Les heures constatées face aux heures prévues jusqu'ici. */
export function festgestelltBedingung(K, S) {
  const l = S.filter((s) => s.vorbei && s.personen.length && s.je != null);
  if (!l.length) return { fest: null, B: [] };
  if (!K.durchfuehrung) return { fest: null, B: [{ id: "gearbeitet", name: `Festgestellte Stunden: ${NG}`, zustand: "ohne" }] };
  const soll = rund(summe(l.map((s) => s.je * s.personen.length)) || 0), fest = rund(summe(l.map((s) => s.je * s.personen.filter((p) => p.durch === "durchgefuehrt").length)) || 0), offen = rund(summe(l.map((s) => s.je * s.personen.filter((p) => p.durch === "offen").length)) || 0);
  return { fest, B: [{ id: "gearbeitet", name: `Festgestellt: ${std(fest)} von ${std(soll)} geplanten${offen > 0 ? `, ${std(offen)} ohne Feststellung` : ""}`, zustand: offen > 0 ? "offen" : "ok" }] };
}

/** Une ESTIMATION, dite comme telle : le rythme de la semaine regardée, tenu jusqu'à la fin du contrat. null = rien à estimer. */
export function ausblick({ soll, bisher, woche, letzter, bis }) {
  if (!(soll > 0) || !(woche > 0) || bisher == null || !letzter || !bis || bis <= letzter) return null;
  const gesamt = Math.round(bisher + (woche * tageBis(letzter, bis)) / 7), mehr = Math.round(gesamt - soll);   // une estimation : des heures entières
  return { gesamt, mehr, name: `Geschätzt bis ${datum(bis)}, bei gleichem Tempo: ${std(gesamt)}, ${mehr > 0 ? `${std(mehr)} mehr als im Vertrag` : `${std(-mehr)} bleiben frei`}` };
}
