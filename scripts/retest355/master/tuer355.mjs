// RETEST 3.5.5 · master — Tür: dieselbe Sitzung wie RETEST 3.5.4 (scripts/retest354/tuer.mjs), Belege aber unter RETEST355.
// Die Umgebungsvariable muss vor dem Laden von tuer.mjs stehen (BELEG wird dort beim Import gebildet).
import path from "node:path";
import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
process.env.RETEST354_BELEG ||= path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/master", (process.env.RETEST354_ZIEL || "staging").toLowerCase() === "lokal" ? "lokal" : "staging");
export const MARKE355 = "RETEST 3.5.5";
export const T = await import("../../retest354/tuer.mjs");
export const { sitzung, ende, punkt, pruefe, melde, geh, knopf, toasts, meldungen, meldungText, beleg, kvLesen, istHaupt, ERGEBNIS, ZIEL, LOKAL } = T;
// Beschriftung der Ergebnisse GRÜN/ROT für die Schluss-Tabelle (Tür meldet OK / NICHT OK / NICHT GEPRÜFT / NICHT MÖGLICH).
export const ampel = (s) => (s === "OK" ? "GRÜN" : s === "NICHT OK" ? "ROT" : s);
export const nichtMoeglich = (punkt, pruefung, grund) => melde("NICHT MÖGLICH", punkt, pruefung, "master", grund);

/** Sichtbare Knöpfe/Anker, deren Text oder data-anker auf `re` passt (nur Lesen). */
export const finde = (page, re, wurzel = "body") => page.evaluate(({ src, fl, w }) => {
  const re = new RegExp(src, fl); const r = document.querySelector(w) || document.body;
  return [...r.querySelectorAll("button,[role=button],a,[data-anker]")].filter((e) => e.offsetParent !== null)
    .filter((e) => re.test((e.innerText || "").trim()) || re.test(e.dataset.anker || "") || re.test(e.getAttribute("aria-label") || "") || re.test(e.title || ""))
    .map((e) => ({ text: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80), anker: e.dataset.anker || "" }));
}, { src: re.source, fl: re.flags, w: wurzel });
/** Klickt den ersten sichtbaren Treffer (Text/Anker/aria-label). */
export const klick = (page, re, wurzel = "body") => page.evaluate(({ src, fl, w }) => {
  const re = new RegExp(src, fl); const r = document.querySelector(w) || document.body;
  const e = [...r.querySelectorAll("button,[role=button],a,[data-anker]")].filter((x) => x.offsetParent !== null && !x.disabled)
    .find((x) => re.test((x.innerText || "").trim()) || re.test(x.dataset.anker || "") || re.test(x.getAttribute("aria-label") || "") || re.test(x.title || ""));
  if (e) { e.click(); return true; } return false;
}, { src: re.source, fl: re.flags, w: wurzel });
/** Alle Menü-Ids (data-view) der Sitzung — zum Auffinden von Wochenplan/Diagnose/Verlauf/Postfach, ohne Namen zu raten. */
export const ansichten = (page) => page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((e) => e.dataset.view));
export const gehErsten = async (page, kandidaten) => { const alle = await ansichten(page); const id = kandidaten.find((k) => alle.includes(k)) || alle.find((a) => kandidaten.some((k) => a.includes(k))); const ok = id && (await geh(page, id)); if (!ok) console.log(`[ansichten] ${kandidaten[0]} nicht gefunden · Menü-Ids: ${alle.join(",") || "—"}`); return ok ? id : null; };
/** Sichtbarer Text eines modalen Dialogs (Bestätigung), sonst "". */
export const dialogText = (page) => page.evaluate(() => { const d = document.querySelector("[role=dialog],[role=alertdialog],.modal-bg,.modal"); return d ? (d.innerText || "").replace(/\s+/g, " ").trim() : ""; });
