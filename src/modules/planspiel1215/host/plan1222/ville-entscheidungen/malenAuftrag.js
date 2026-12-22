// PLANSPIEL 1222 · K10 — le dessin de « Einen Auftrag annehmen » : la saisie par boutons, puis la réponse au client. PUR.
import { esc, h4, knopf, klappe, kopf, marke, satz, zeile } from "./malen.js";
import { UHRZEITEN, MAX_TAGE, tagText } from "./auftrag.js";
import { AUFTRAGSARTEN, PRIORITAETEN, NICHT_HINTERLEGT, artText, prioritaetText } from "../../../../projekte/vertragsdaten.js";
import { LOS_TEXT } from "../../pupitre/losStandLesen1222.js";

const ART = { ja: ["ok", "✓"], bedingt: ["offen", "!"], nein: ["rot", "✕"] };
const TAG = { bereit: ["ok", "✓", "geht"], zu_bestaetigen: ["offen", "!", "mit Bedingung"], nicht_moeglich: ["rot", "✕", "geht nicht"] };
const reihe = (name, K) => `<div role="group" aria-label="${esc(name)}">${h4(name)}<div class="k10-reihe">${K.join("")}</div></div>`;
const uhr = (u) => u.replace("-", " bis ");

/** « Zwei Wege » (AU-6.20) : A garde l'équipe, B garde la date ; la première contrainte et le plus petit changement de chacun. */
export function wegeBlock(a) {
  const E = a.eingabe, W = a.wege;
  if (!E.fest) return h4("Zwei Wege") + satz("Wähle bei „Termin“ den Tag, den der Kunde will. Dann sucht die Stadt in beide Richtungen: gleiches Team an einem anderen Tag, oder gleicher Tag mit anderem Team.");
  if (!W) return a.wegeLaeuft ? h4("Zwei Wege") + satz("Beide Wege werden gerechnet …", "pl-hinweis") : "";
  if (W.fehler) return h4("Zwei Wege") + satz("Die beiden Wege ließen sich nicht rechnen.");
  const weg = (k, titel, x) => `<div class="k10-innen" data-k10-weg="${k}">${h4(titel)}<div>${marke(...(x.gefunden ? (x.aenderung === "Keine Änderung nötig" ? ["ok", "✓", "geht so"] : ["offen", "!", "geht mit Änderung"]) : ["rot", "✕", "geht nicht"]))}</div>${satz(`${x.text}.`)}<div class="pl-liste">${x.schranke ? zeile("Was zuerst blockiert", x.schranke.text) : ""}${zeile("Kleinste Änderung", x.aenderung || "keine gefunden, die reicht")}${x.andere && x.andere.length ? zeile("Geht auch", x.andere.join("; ")) : ""}${k === "a" && x.geprueft ? zeile("Geprüft", `${x.geprueft} von ${x.alle} möglichen Terminen in den gelesenen Wochen${x.gefunden ? ", der nächste passende zählt" : ""}`) : ""}</div></div>`;
  return h4(`Zwei Wege für ${W.wunsch}`) + weg("a", "A: Team behalten, Termin suchen", W.a) + weg("b", "B: Termin behalten, Team und Mittel suchen", W.b)
    + (W.vertrag ? satz(W.vertrag) : "") + (W.vertragStand === "nicht_gelesen" ? satz("Art und Priorität der bestehenden Aufträge: nicht gelesen.") : "") + (E.unterkunft ? satz("Unterkunft: für den neuen Ort ist keine erfasst, sie bleibt bei beiden Wegen zu klären.") : "");
}
const vertragWahl = (E) => reihe("Art des Auftrags", [...AUFTRAGSARTEN.map((x) => knopf(`a:art:${x.key}`, x.text, { an: E.art === x.key })), knopf("a:art:", NICHT_HINTERLEGT, { an: !E.art })])
  + reihe("Vertragspriorität", [...PRIORITAETEN.map((p) => knopf(`a:prio:${p}`, p === 1 ? "1 (höchste)" : String(p), { an: E.prio === p })), knopf("a:prio:", NICHT_HINTERLEGT, { an: !E.prio })])
  + reihe("Stand des Loses", [...Object.entries(LOS_TEXT).map(([k, t]) => knopf(`a:los:${k}`, t, { an: E.los === k })), knopf("a:los:", NICHT_HINTERLEGT, { an: !E.los })]);

export function auftragBlock(a, auf) {
  const E = a.eingabe, fn = new Map(a.funktionen.map((f) => [f.code, f])), da = a.funktionen.filter((f, i) => i < 6 || E.posten[f.code]);
  const wahl = reihe("Woche", a.wochen.map((w) => knopf(`a:woche:${w.nr}`, w.text, { an: w.nr === E.woche })))
    + reihe("Uhrzeit", UHRZEITEN.map((u) => knopf(`a:uhr:${u.replace(/:/g, "")}`, uhr(u), { an: u === E.uhr })))
    + `<div role="group" aria-label="Team">${h4("Team, das der Kunde braucht")}<div class="pl-liste">${da.map((f) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(f.text)}</b></span><span class="k10-schritt">${`<button type="button" class="k10-k" data-k10-tat="a:weniger:${esc(f.code)}" aria-label="${esc(f.text)}: eine Person weniger">−</button><output>${E.posten[f.code] || 0}</output><button type="button" class="k10-k" data-k10-tat="a:mehr:${esc(f.code)}" aria-label="${esc(f.text)}: eine Person mehr">+</button>`}</span></div>`).join("")}</div>${a.funktionen.length ? "" : satz("In dieser Woche ist keine Funktion geplant.")}</div>`
    + reihe("Tage am Stück", Array.from({ length: MAX_TAGE }, (_, i) => knopf(`a:tage:${i + 1}`, String(i + 1), { an: E.tage === i + 1 })))
    + reihe("Termin", [knopf("a:fest:", "verhandelbar", { an: !E.fest }), ...a.tage.map((d) => knopf(`a:fest:${d}`, tagText(d), { an: E.fest === d }))])
    + reihe("Dazu nötig", [knopf("a:fahrzeug", "Fahrzeug", { an: E.fahrzeug }), knopf("a:unterkunft", "Unterkunft", { an: E.unterkunft })])
    + reihe("Kunde will Antwort bis", [knopf("a:frist:", "nicht gesagt", { an: !E.frist }), ...a.fristen.map((d) => knopf(`a:frist:${d}`, tagText(d), { an: E.frist === d }))])
    + (a.mitVertrag ? vertragWahl(E) : "")
    + `<div class="k10-reihe">${knopf("a:rechnen", a.laeuft ? "Wird gerechnet …" : "Durchrechnen")}</div>`;
  if (!a.spalten.length || !a.antwort) return `${satz("Stell ein, was der Kunde will. Die Stadt rechnet es zusätzlich zur ganzen Woche.")}${wahl}${a.hinweis ? satz(a.hinweis) : ""}`;
  const r = a.antwort, [farbe, zeichen] = ART[r.art], x = r.start;
  return `<div aria-live="polite">${h4("Antwort an den Kunden")}<div>${marke(farbe, zeichen, r.wort)}</div>${satz(r.satz)}`
    + `<div class="pl-liste">${zeile("Zusätzlich möglich", r.kapazitaet)}${zeile("Fahrzeug", r.fahrzeug)}${zeile("Frist", r.frist)}${zeile("Wie sicher ist das?", r.gewissheit.satz, marke(r.gewissheit.farbe, r.gewissheit.zeichen, r.gewissheit.wort))}${a.mitVertrag ? zeile("Vertrag", `Art: ${artText(E.art)}. ${E.prio ? prioritaetText(E.prio) : `Priorität ${NICHT_HINTERLEGT}`}. Los: ${LOS_TEXT[E.los] || NICHT_HINTERLEGT}. Nur für diese Rechnung, nichts wird gespeichert.`) : ""}</div>`
    + (r.bedingungen.length ? h4(r.art === "nein" ? "Was fehlt" : "Bedingungen für das Angebot") + `<div class="pl-liste">${r.bedingungen.map((b) => zeile(b, "")).join("")}</div>` : "")
    + wegeBlock(a)
    + klappe("a:team", auf, kopf("Das ganze Team", x.tag), `<div class="k10-innen">${x.team.map((t) => `${x.team.length > 1 ? h4(t.tag) : ""}<div class="pl-liste">${t.posten.map((p) => zeile(p.funktion, p.wer ? `${p.wer}${p.vorbehalt ? `: ${p.vorbehalt}` : ""}` : "niemand mehr frei", marke(...(p.wer ? (p.sicher ? ["ok", "✓", "frei"] : ["offen", "!", "zu bestätigen"]) : ["rot", "✕", "fehlt"])))).join("")}</div>`).join("")}</div>`)
    + (a.spalten.length > 1 ? klappe("a:tage", auf, kopf("Jeder Tag einzeln", `${a.spalten.filter((s) => s.zustand !== "nicht_moeglich").length} von ${a.spalten.length} Tagen möglich`), `<div class="pl-liste">${a.spalten.map((s) => zeile(s.tag, s.fehlt.length ? `Es fehlt: ${s.fehlt.map((f) => f.funktion).join(", ")}` : s.schlechter.length ? `Dann leidet: ${s.schlechter.join("; ")}` : "Das ganze Team ist frei", marke(...TAG[s.zustand]))).join("")}</div>`) : "")
    + satz("Nur gerechnet. Es ist nichts gebucht und nichts zugesagt.", "pl-hinweis") + `</div>` + klappe("a:wahl", auf, kopf("Auftrag ändern", `${uhr(E.uhr)}, ${Object.entries(E.posten).filter(([, n]) => n).map(([c, n]) => `${n} × ${(fn.get(c) || { text: c }).text}`).join(", ")}`), `<div class="k10-innen">${wahl}</div>`);
}
