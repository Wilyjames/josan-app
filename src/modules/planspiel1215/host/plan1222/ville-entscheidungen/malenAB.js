// PLANSPIEL 1222 · K10 — le dessin de « Zwei Wege für denselben Auftrag » (AU-6.20). PUR.
import { esc, h4, knopf, klappe, kopf, marke, satz, zeile } from "./malen.js";
import { ARTEN, LOS, PRIORITAETEN, rahmenVon } from "./auftragAB.js";
import { tagText } from "./auftrag.js";

const FARBE = { ja: ["ok", "✓"], bedingt: ["offen", "!"], nein: ["rot", "✕"] };
const reihe = (name, K) => `<div role="group" aria-label="${esc(name)}">${h4(name)}<div class="k10-reihe">${K.join("")}</div></div>`;
const chips = (key, M, wert) => Object.entries(M).map(([k, t]) => knopf(`a:${key}:${k}`, t, { an: String(wert) === k }));
/** Nature, priorité, statut du lot : rien de coché = nicht hinterlegt. */
export const rahmenWahl = (E) => reihe("Art des Auftrags", chips("art", ARTEN, E.art)) + reihe("Vertragspriorität", chips("prio", PRIORITAETEN, E.prio)) + reihe("Stand des Loses", chips("los", LOS, E.los));

const weg = (buchstabe, titel, x, zusatz) => `<section class="k10-weg" data-weg="${buchstabe}">${h4(`${buchstabe} · ${titel}`)}${!x ? satz("Wird gerechnet …", "pl-hinweis") : `<div>${marke(...FARBE[x.art], x.wort)}</div><div class="pl-liste">${x.sperre ? zeile("Das blockiert zuerst", x.sperre) : ""}${zeile("Kleinste Änderung", x.kleinste)}${zusatz}</div>`}</section>`;
export function abBlock(a, auf) {
  const E = a.eingabe, R = rahmenVon(E), ab = a.ab, K = a.kandidaten || {}, text = (c) => (a.funktionen.find((f) => f.code === c) || { text: c }).text;
  const auftrag = `${Object.entries(E.posten).filter(([, n]) => n).map(([c, n]) => `${n} × ${text(c)}`).join(", ")}, ${E.uhr.replace("-", " bis ")}, ${E.tage} ${E.tage === 1 ? "Tag" : "Tage"}, Wunschtermin ${tagText(ab ? ab.wunsch : E.fest || a.antwort.start.iso)}`;
  const team = Object.entries(K).filter(([c]) => E.posten[c]).map(([c, L]) => reihe(`${text(c)}: ${E.posten[c]} wählen`, L.map((p, i) => [p, i]).filter(([p, i]) => i < 8 || (a.team[c] || []).includes(p.id)).map(([p, i]) => knopf(`a:team:${c}:${i}`, p.wer, { an: (a.team[c] || []).includes(p.id) })))).join("");
  const namen = Object.entries(a.team || {}).flatMap(([c, L]) => L.map((id) => (K[c] || []).find((p) => p.id === id)).filter(Boolean).map((p) => p.wer)).join(", ");
  const A = ab && ab.a, B = ab && ab.b;
  return `<div data-k10-ab="">${h4("Zwei Wege für denselben Auftrag")}<div class="pl-liste">${zeile("Der Auftrag", auftrag)}${zeile("Was für ein Auftrag", `${R.punkte.join(". ")}.`)}${zeile(`Fang mit ${R.zuerst} an`, `Denn ${R.warum}. Entscheiden musst du.`)}</div>`
    + klappe("a:abteam", auf, kopf("Dieses Team bleibt in A", namen || "noch niemand gewählt"), `<div class="k10-innen">${team}</div>`)
    + `<div class="k10-reihe">${knopf("a:ab", ab && ab.laeuft ? "Wird gerechnet …" : ab ? "Neu vergleichen" : "Beide Wege rechnen")}</div>${ab && ab.hinweis ? satz(ab.hinweis) : ""}`
    + (ab && (A || B || ab.laeuft) ? `<div class="k10-wege" aria-live="polite">${ab.hinweis ? "" : weg("A", "Team behalten, Termin suchen", A, !A ? "" : `${A.termine.length ? zeile("Termine mit diesem Team", A.termine.join(", ")) : ""}${A.auchTausch ? zeile("Andere Möglichkeit", A.auchTausch) : ""}${A.bedingungen.length ? zeile("Vorher bestätigen lassen", A.bedingungen.join("; ")) : ""}`)}`
      + weg("B", "Termin behalten, Team und Mittel suchen", B, !B ? "" : `${zeile("Termin", B.tag)}${B.art === "nein" ? "" : zeile("Team", B.team.map((t) => `${B.team.length > 1 ? `${t.tag}: ` : ""}${t.posten.map((p) => `${p.funktion} ${p.wer}`).join(", ")}`).join("; "))}${B.bedingungen.length ? zeile("Vorher bestätigen lassen", B.bedingungen.join("; ")) : ""}${E.unterkunft ? zeile("Unterkunft", "für den neuen Ort ist noch keine erfasst, bitte suchen") : ""}${B.vollstaendig ? "" : zeile("Hinweis", "Die Suche war nicht zu Ende. Es kann eine kleinere Änderung geben.")}`)
      + `</div>${(ab.ungelesen || []).map((t) => satz(`Nicht gerechnet: ${t}.`, "pl-hinweis")).join("")}${A ? klappe("a:abtage", auf, kopf("A: jeder Tag einzeln", `${A.tage.length} Tage gerechnet`), `<div class="pl-liste">${A.tage.map((t) => zeile(t.tag, t.geht ? (t.zusagen.length ? "Das Team kann, Bestätigungen fehlen noch" : "Das ganze Team ist frei") : t.sperre, marke(...(t.geht ? (t.bereit ? ["ok", "✓", "geht"] : ["offen", "!", "mit Bedingung"]) : ["rot", "✕", "geht nicht"])))).join("")}</div>`) : ""}` : "") + `</div>`;
}
