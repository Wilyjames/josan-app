// LIVE · 25.12.2026 (ZWILLING-SMART-2) — woher die Zeilen kommen : der Verlauf (public.event_log) durch verlauf_seite. Der Server entscheidet mit den Rechten und Masken von gestern ; hier wird nur noch enger, nie weiter. Nur gelesen.
//  · Profile mit dem Schirm « Verlauf » : alles. Jedes andere : die Bereiche seiner eigenen Schirme (dieselbe Tafel wie verlauf_domaene_recht am Server) und was es selbst getan hat.
//  · Wann gelesen wird : wenn es klingelt (klingel.js), nicht im Takt.
import { tabelleLesen, verlaufModus } from "../../../lib/verlaufTabelle.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ansichtenVon } from "../../../lib/roles.js"; import { hatRecht } from "../../../lib/rechte.js";
import { gehaltMaskieren } from "../../verlauf/lohnMaske.js";
import { ohneVerdeckteInEngerSicht } from "../../verlauf/sicht.js";
import { klingel } from "./klingel.js";

export const MEHR = 2000, RAND_MS = 5 * 60000;
/** Dieselbe Liste wie EIGENE_VERLAUF_DOMAENEN (App.jsx) ; der Test vergleicht sie. */
export const EIGENE = Object.freeze({ verwaltung: ["verwaltung", "antraege", "dateien", "stammdaten"] });
/** Bereich → die Schirme, die ihn öffnen. Dieselben Paare wie public.verlauf_domaene_recht (20261029180400) ; der Test vergleicht sie. */
export const BEREICHE = Object.freeze({
  plan: ["plan"], planung: ["plan"], einsatzsteuerung: ["plan"], bestaetigung: ["plan", "bestaetigungen"], bestaetigungen: ["plan", "bestaetigungen"],
  lohn: ["lohn", "lohnmonat", "loehne", "lohnauto"], zeitbefund: ["lohn", "lohnmonat", "loehne", "lohnauto", "ln", "speicher", "gfcockpit", "durchfuehrung"],
  durchfuehrung: ["durchfuehrung", "unbest"], ln: ["ln", "speicher"], notation: ["notation"], statistik: ["rentab", "statzuord", "statkosten", "defizit", "finanzen"], stammdaten: ["stamm"],
  verwaltung: ["dokumente", "schulungen", "urlaubverw", "psakleidung", "kosten"],
  fuhrpark: ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten"],
  kraftstoff: ["fuel"], material: ["material", "matverfolgung"], unterkunft: ["unterkunft"], fahrgemeinschaft: ["fahrgemeinschaft"], projekte: ["projekte"], antraege: ["antr", "abwesenheiten"],
  koordination: ["koord", "todosall", "ziele", "ueberwachung", "todos"], chat: ["msgs"], dateien: ["postfach", "datencenter", "dokumentation"], datencenter: ["postfach", "datencenter", "dokumentation"], system: ["diagnose"],
});
/** « alles », sonst die Liste der eigenen Bereiche ; null : kein Profil. */
export function rechtVon(profil) {
  if (!profil) return null; let v; try { v = ansichtenVon(profil) || []; } catch { return null; } if (v.includes("verlauf")) return "alles";
  return Object.keys(BEREICHE).filter((b) => BEREICHE[b].some((x) => v.includes(x)) || (EIGENE[profil] || []).includes(b));
}
/** Krankheit steht nur bei dem, der sie lesen darf ; der Plan zeigt seine eigenen Tage weiter wie auf seinem Schirm. */
const KRANK = /krank|gesundheit|medizin|attest|diagnos|verbandbuch|arbeitsunf/i, PLAN = new Set(["plan", "planung", "einsatzsteuerung"]);
const krankheit = (e) => !PLAN.has(String(e.domaene || "")) && KRANK.test(JSON.stringify([e.aktion, e.ref, e.vorher, e.nachher, e.grund, e.details]));
/** Was ein Profil ohne den Schirm « Verlauf » aus der Antwort des Servers sieht. */
export function enger(liste, recht, { ich = "", gesundheit = false } = {}) {
  return ohneVerdeckteInEngerSicht(liste).filter((e) => recht.includes(String(e.domaene || "")) || (!!ich && e.akteur === ich)).filter((e) => gesundheit || !krankheit(e));
}

export const VERLAUF = Object.freeze({
  da: () => verlaufModus() === "tables",
  /** → { eintraege, abgeschnitten, abAm } ; abAm : abgeschnitten, und davor ist nichts gelesen (ms) ; wirft, wenn nichts ankam. */
  async lesen({ von, bis = null, profil }) {
    const recht = rechtVon(profil); if (!recht) return { eintraege: [], abgeschnitten: false }; const r = await tabelleLesen({ von, ...(bis ? { bis } : {}), max: MEHR });
    const l = recht === "alles" ? r.eintraege : enger(r.eintraege, recht, { ich: (verlaufAkteur() || {}).name || "", gesundheit: hatRecht("personal.gesundheit_lesen", profil) }); return { eintraege: l.map((e) => gehaltMaskieren(e, profil)), abgeschnitten: !!r.abgeschnitten, abAm: r.abgeschnitten ? Math.min(...r.eintraege.map((e) => Date.parse(e.ts)).filter(Number.isFinite)) : null };
  },
  horchen: (ruf) => klingel(ruf),
});
