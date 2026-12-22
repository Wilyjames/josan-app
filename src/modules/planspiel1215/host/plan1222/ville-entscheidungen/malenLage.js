// PLANSPIEL 1222 · K10 — le dessin de « Die Lage wiederherstellen ». PUR.
import { esc, h4, knopf, klappe, kopf, marke, satz, zeile } from "./malen.js";
import { tagText } from "./auftrag.js";

const reihe = (name, K) => `<div role="group" aria-label="${esc(name)}">${h4(name)}<div class="k10-reihe">${K.join("")}</div></div>`;
export function lageBlock(a, auf) {
  const E = a.eingabe;
  if (!a.tage.length) return satz("In dieser Woche steht niemand mehr in einem kommenden Einsatz.");
  const wahl = reihe("Tag", a.tage.map((d) => knopf(`l:tag:${d}`, tagText(d), { an: d === E.tag }))) + reihe("Einsatz", a.zeilen.map((z, i) => knopf(`l:einsatz:${i}`, z.baustelle, { an: z.id === E.einsatz, klein: z.wann.replace(/^.*, /, "") })))
    + (E.einsatz ? reihe("Wer fällt aus?", a.personen.map((p, i) => knopf(`l:person:${i}`, p.wer, { an: p.id === E.person, klein: p.funktion }))) : "")
    + reihe("Wie lange?", [knopf("l:rest:0", "Nur dieser Einsatz", { an: !E.rest }), knopf("l:rest:1", "Rest der Woche", { an: E.rest })]);
  const kopfteil = `${E.person ? "" : satz("Wähle, wer ausfällt. Die Stadt sucht mit der ganzen Woche, was dann noch geht.")}${wahl}${a.hinweis ? satz(a.hinweis) : ""}`;
  if (!a.fall) return kopfteil + (a.laeuft ? satz("Wird gerechnet …", "pl-hinweis") : "");
  const f = a.fall;
  return kopfteil + `<div aria-live="polite">${h4(f.titel)}<div class="pl-liste">${zeile("Betroffen", f.einsaetze.join("; "))}${f.vorher ? zeile("Schon vorher offen", f.vorher) : ""}${zeile("Zeit", f.bis)}${f.abgelaufen ? "" : zeile("Warten kostet", f.warten)}</div>`
    + (f.abgelaufen ? satz("Einen Wechsel vor Dienstbeginn gibt es hier nicht mehr. Kläre es direkt mit der Baustelle. Für die nächsten Tage wähle „Rest der Woche“ oder einen anderen Einsatz.") : h4("Was noch geht") + a.optionen.map((o) => klappe(`l:o:${o.titel}`, auf, kopf(o.titel, `${o.gehaltenText}${o.andere.length ? `, belastet ${o.andere.length} ${o.andere.length === 1 ? "anderen Einsatz" : "andere Einsätze"}` : ""}`, marke(o.gewissheit.farbe, o.gewissheit.zeichen, o.gewissheit.wort)),
      `<div class="k10-innen">${satz(o.gewissheit.satz)}${o.bedingungen.length ? `<div class="pl-liste">${o.bedingungen.map((b) => zeile(b, "")).join("")}</div>` : ""}${h4("Das ganze Team danach")}<div class="pl-liste">${o.posten.map((p) => zeile(p.funktion, `${p.wer || "niemand mehr frei"}${o.von > 1 ? ` · ${p.wann}` : ""}`, marke(...(p.wer ? (p.sicher ? ["ok", "✓", "frei"] : ["offen", "!", "zu bestätigen"]) : ["rot", "✕", "fehlt"])))).join("")}</div>${satz(o.bis, "pl-hinweis")}<div class="k10-reihe">${knopf("auf:plan", "Wochenplan öffnen")}</div></div>`)).join("")
      + (a.laeuft ? satz("Weitere Wege werden gerechnet …", "pl-hinweis") : "") + satz("Nur gerechnet. Niemand ist umgeplant oder benachrichtigt.", "pl-hinweis")) + `</div>`;
}
