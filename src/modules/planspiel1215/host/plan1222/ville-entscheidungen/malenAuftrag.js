// PLANSPIEL 1222 · K10 — le dessin de « Einen Auftrag annehmen » : la saisie par boutons, puis la réponse au client. PUR.
import { esc, h4, knopf, klappe, kopf, marke, satz, zeile } from "./malen.js";
import { abBlock, rahmenWahl } from "./malenAB.js";
import { UHRZEITEN, MAX_TAGE, tagText } from "./auftrag.js";

const ART = { ja: ["ok", "✓"], bedingt: ["offen", "!"], nein: ["rot", "✕"] };
const TAG = { bereit: ["ok", "✓", "geht"], zu_bestaetigen: ["offen", "!", "mit Bedingung"], nicht_moeglich: ["rot", "✕", "geht nicht"] };
const reihe = (name, K) => `<div role="group" aria-label="${esc(name)}">${h4(name)}<div class="k10-reihe">${K.join("")}</div></div>`;
const uhr = (u) => u.replace("-", " bis ");

export function auftragBlock(a, auf) {
  const E = a.eingabe, fn = new Map(a.funktionen.map((f) => [f.code, f])), da = a.funktionen.filter((f, i) => i < 6 || E.posten[f.code]);
  const wahl = reihe("Woche", a.wochen.map((w) => knopf(`a:woche:${w.nr}`, w.text, { an: w.nr === E.woche })))
    + reihe("Uhrzeit", UHRZEITEN.map((u) => knopf(`a:uhr:${u.replace(/:/g, "")}`, uhr(u), { an: u === E.uhr })))
    + `<div role="group" aria-label="Team">${h4("Team, das der Kunde braucht")}<div class="pl-liste">${da.map((f) => `<div class="pl-z"><span class="pl-bau-n"><b>${esc(f.text)}</b></span><span class="k10-schritt">${`<button type="button" class="k10-k" data-k10-tat="a:weniger:${esc(f.code)}" aria-label="${esc(f.text)}: eine Person weniger">−</button><output>${E.posten[f.code] || 0}</output><button type="button" class="k10-k" data-k10-tat="a:mehr:${esc(f.code)}" aria-label="${esc(f.text)}: eine Person mehr">+</button>`}</span></div>`).join("")}</div>${a.funktionen.length ? "" : satz("In dieser Woche ist keine Funktion geplant.")}</div>`
    + reihe("Tage am Stück", Array.from({ length: MAX_TAGE }, (_, i) => knopf(`a:tage:${i + 1}`, String(i + 1), { an: E.tage === i + 1 })))
    + reihe("Termin", [knopf("a:fest:", "verhandelbar", { an: !E.fest }), ...a.tage.map((d) => knopf(`a:fest:${d}`, tagText(d), { an: E.fest === d }))])
    + reihe("Dazu nötig", [knopf("a:fahrzeug", "Fahrzeug", { an: E.fahrzeug }), knopf("a:unterkunft", "Unterkunft", { an: E.unterkunft })])
    + reihe("Kunde will Antwort bis", [knopf("a:frist:", "nicht gesagt", { an: !E.frist }), ...a.fristen.map((d) => knopf(`a:frist:${d}`, tagText(d), { an: E.frist === d }))])
    + rahmenWahl(E)
    + `<div class="k10-reihe">${knopf("a:rechnen", a.laeuft ? "Wird gerechnet …" : "Durchrechnen")}</div>`;
  if (!a.spalten.length || !a.antwort) return `${satz("Stell ein, was der Kunde will. Die Stadt rechnet es zusätzlich zur ganzen Woche.")}${wahl}${a.hinweis ? satz(a.hinweis) : ""}`;
  const r = a.antwort, [farbe, zeichen] = ART[r.art], x = r.start;
  return `<div aria-live="polite">${h4("Antwort an den Kunden")}<div>${marke(farbe, zeichen, r.wort)}</div>${satz(r.satz)}`
    + `<div class="pl-liste">${zeile("Zusätzlich möglich", r.kapazitaet)}${zeile("Fahrzeug", r.fahrzeug)}${zeile("Frist", r.frist)}${zeile("Wie sicher ist das?", r.gewissheit.satz, marke(r.gewissheit.farbe, r.gewissheit.zeichen, r.gewissheit.wort))}</div>`
    + (r.bedingungen.length ? h4(r.art === "nein" ? "Was fehlt" : "Bedingungen für das Angebot") + `<div class="pl-liste">${r.bedingungen.map((b) => zeile(b, "")).join("")}</div>` : "")
    + klappe("a:team", auf, kopf("Das ganze Team", x.tag), `<div class="k10-innen">${x.team.map((t) => `${x.team.length > 1 ? h4(t.tag) : ""}<div class="pl-liste">${t.posten.map((p) => zeile(p.funktion, p.wer ? `${p.wer}${p.vorbehalt ? `: ${p.vorbehalt}` : ""}` : "niemand mehr frei", marke(...(p.wer ? (p.sicher ? ["ok", "✓", "frei"] : ["offen", "!", "zu bestätigen"]) : ["rot", "✕", "fehlt"])))).join("")}</div>`).join("")}</div>`)
    + (a.spalten.length > 1 ? klappe("a:tage", auf, kopf("Jeder Tag einzeln", `${a.spalten.filter((s) => s.zustand !== "nicht_moeglich").length} von ${a.spalten.length} Tagen möglich`), `<div class="pl-liste">${a.spalten.map((s) => zeile(s.tag, s.fehlt.length ? `Es fehlt: ${s.fehlt.map((f) => f.funktion).join(", ")}` : s.schlechter.length ? `Dann leidet: ${s.schlechter.join("; ")}` : "Das ganze Team ist frei", marke(...TAG[s.zustand]))).join("")}</div>`) : "")
    + abBlock(a, auf) + satz("Nur gerechnet. Es ist nichts gebucht und nichts zugesagt.", "pl-hinweis") + `</div>` + klappe("a:wahl", auf, kopf("Auftrag ändern", `${uhr(E.uhr)}, ${Object.entries(E.posten).filter(([, n]) => n).map(([c, n]) => `${n} × ${(fn.get(c) || { text: c }).text}`).join(", ")}`), `<div class="k10-innen">${wahl}</div>`);
}
