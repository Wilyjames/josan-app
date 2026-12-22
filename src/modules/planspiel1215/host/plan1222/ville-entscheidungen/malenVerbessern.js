// PLANSPIEL 1222 · K10 — le dessin de « Das Unternehmen verbessern ». PUR.
import { esc, h4, knopf, klappe, kopf, marke, satz, zeile } from "./malen.js";
import { HORIZONTE } from "./verbessern.js";

const reihe = (name, K) => `<div role="group" aria-label="${esc(name)}">${h4(name)}<div class="k10-reihe">${K.join("")}</div></div>`;
const stufen = (key, wort, n) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(wort)}</b></span><span class="k10-schritt"><button type="button" class="k10-k" data-k10-tat="v:weniger:${key}" aria-label="${esc(wort)}: eine Person weniger">−</button><output>${n}</output><button type="button" class="k10-k" data-k10-tat="v:mehr:${key}" aria-label="${esc(wort)}: eine Person mehr">+</button></span></div>`;
export function verbessernBlock(a, auf) {
  const E = a.eingabe, r = a.ergebnis;
  const wahl = reihe("Zeitraum", HORIZONTE.map((n) => knopf(`v:horizont:${n}`, `${n} Tage`, { an: n === E.horizont }))) + h4("Was du dir vorstellst") + `<div class="pl-liste">${stufen("einstellen", "Neu einstellen", E.einstellen)}${stufen("schulen", "Eigene Leute schulen", E.schulen)}</div>`;
  if (!r) return satz("Die Stadt liest die geladenen Wochen, sucht, was immer wieder fehlt, und vergleicht vier Wege.") + wahl + `<div class="k10-reihe">${knopf("v:rechnen", a.laeuft ? "Wird gerechnet …" : "Vergleichen")}</div>` + (a.hinweis ? satz(a.hinweis) : "");
  const W = r.wiederkehrend;
  return `<div aria-live="polite">${h4("Vorschlag")}${satz(r.satz)}${satz(r.gewissheit, "pl-hinweis")}`
    + h4("Was immer wieder fehlt") + (W.length ? `<div class="pl-liste">${W.slice(0, 5).map((w) => zeile(w.funktion, `${w.anzahl} Posten ohne Person in ${w.wochen} von ${r.gelesenWochen} gelesenen Wochen, ${w.offen} davon noch offen. ${w.belegt ? "Zu wenige passende Personen: nachgewiesen." : "Die Ursache ist nicht nachgewiesen."}`, w.einstufung === "wiederkehrend" ? marke("offen", "!", "kommt wieder") : marke("ruhig", "·", "einmal"))).join("")}</div>` : satz(`In ${r.gelesenWochen} gelesenen Wochen steht kein Posten ohne Person im Plan.`))
    + (W.length > 1 ? reihe("Für welche Funktion?", W.slice(0, 5).map((w) => knopf(`v:funktion:${w.code}`, w.funktion, { an: w.code === r.funktion }))) : "")
    + h4(`Vier Wege${r.funktionText ? ` für ${r.funktionText}` : ""}`) + r.wege.map((w) => klappe(`v:w:${w.art}`, auf, kopf(w.titel, w.gewinnText, !w.da ? marke("ruhig", "?", "nicht gerechnet") : r.empfehlung === w.titel ? marke("ok", "→", "Vorschlag") : w.gewinn > 0 ? marke("offen", "!", "möglich") : marke("ruhig", "–", "bringt nichts")),
      `<div class="k10-innen">${w.fuer.length ? h4("Dafür") + `<div class="pl-liste">${w.fuer.map((t) => zeile(t, "")).join("")}</div>` : ""}${h4(w.da ? "Dagegen und offen" : "Warum nicht")}<div class="pl-liste">${w.gegen.map((t) => zeile(t, "")).join("")}</div></div>`)).join("")
    + (r.fehltWochen.length ? satz(`Nicht gelesen: Wochen ab ${r.fehltWochen.join(", ")}. Ihre Dienste fehlen in dieser Rechnung.`, "pl-hinweis") : "") + satz("Nur ein Vergleich. Entscheiden und ausgeben kannst nur du.", "pl-hinweis") + `</div>` + klappe("v:wahl", auf, kopf("Annahmen ändern", `${E.horizont} Tage, ${E.einstellen} neu, ${E.schulen} geschult`), `<div class="k10-innen">${wahl}</div>`);
}
