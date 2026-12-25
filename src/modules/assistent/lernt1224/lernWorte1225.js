// Wily trainieren (ZWILLING-SMART-4, 25.12.2026) : die Worte, wenn etwas nicht gemerkt wird ; worunter « Falsch verstanden? » steht ; was Wily gelesen hatte. PUR.
import { beispielSatz } from "../../../lib/assistent/wilyLernt1224.js";
export const GRUND = { name: "Darin steht ein Name. Schreib es bitte ohne Namen.", gesundheit: "Etwas über die Gesundheit merkt sich Wily nicht.", zahl: "Eine Zahl veraltet. Lass sie weg und wähl unten die Frage, die sie jedes Mal neu liest.", platz: "Das nennt etwas, das im Satz nicht vorkommt.", gleich: "Das ist derselbe Satz.", form: "Bitte einen ganzen Satz, ohne Link und ohne Sonderzeichen." };
const NICHT = /^(?:hallo|hi|moin|danke|ja|nein|ok|okay|stop|stopp)\b/iu;
/** Was Wily gelesen hatte, als Klasse des trainierten Lesers : « plan-f1 », « g:fahrzeug » ; null : nichts. */
export const klasseVon = (x) => {
  const b = x && x.befehl, roh = b ? (b.buero ? (/^ma[-_]/u.test(String(b.buero.id)) ? b.buero.id : `g:${b.buero.id}`) : b.auftrag && b.auftrag.id) : x && x.e && ((x.e.frageStand && x.e.frageStand.id) || x.e.frage);
  const id = String(roh || "").replace(/:vorbereitet$/u, "").replace(/^tageslage$/u, "plan-f1"); return /^[a-zA-Z0-9_:-]{1,60}$/u.test(id) && !id.startsWith("wissen:") ? id : null;
};
/** Worunter gefragt wird : eine fertige Antwort oder Karte auf einen Satz mit Inhalt ; nicht während Wily denkt, nicht unter « Danke ». */
export const fragbar = (x) => !!x && !x.briefing && !x.denkt && !x.laeuft && !!(x.befehl || (x.f && (x.f.saetze || []).length)) && String(x.text || "").trim().length > 3 && !NICHT.test(String(x.text).trim()) && !String(x.text).startsWith("⇢");
/** Was der Mensch wirklich gesagt hat, an jedem neuen Eintrag : Wily stellt sich oft einen anderen Satz (« wat is nu mit … » → « Wer arbeitet am Freitag »), gelernt wird der gesprochene. */
export const mitGesagt = (neu, alt, satz) => {
  if (!satz || !Array.isArray(neu)) return neu; const da = new Map((alt || []).filter(Boolean).map((x) => [x.id, x]));
  return neu.map((x) => { if (!x || x.gesagt) return x; const v = da.get(x.id), g = v ? v.gesagt || v.text : satz; return !g || g === x.text ? x : { ...x, gesagt: g }; });   // derselbe Eintrag, nur die Worte sind andere : die ersten waren die gesprochenen
};
/** Für das Training von Wily (saetze.tsv) : « Klasse ⇥ Herkunft ⇥ Satz », ein Satz je Zeile. Nur was für die ganze Firma gilt und eine Klasse hat ; eine geschriebene Antwort hat keine. Namen, Orte und Tage stehen als erfundene Beispiele. */
export const trainingsZeilen = (liste) => (liste || []).flatMap((e) => {
  const id = e && e.stand === "gelernt" && !e.antwort && !e.eigen ? String(e.ziel || (/^⇢(\S+)$/u.exec(e.heisst || "") || [])[1] || "") : "", satz = id ? beispielSatz(e.satz).replace(/\s+/gu, " ").trim() : "";
  return /^[a-zA-Z0-9_:-]{1,60}$/u.test(id) && satz && !satz.includes("⟦") ? [`${id}\tgelernt\t${satz}`] : [];
});
/** Wily hat statt einer Antwort einen Schirm geöffnet : der Satz wäre bei der Rückkehr weg, und gerade ein falscher Schirm muss sich verbessern lassen. Einmal, höchstens zehn Minuten, nur im Speicher und nur für dasselbe Konto. */
let AUF = null; const konto = (k) => `${(k && k.kontoId) || ""}|${(k && k.drole) || ""}`;
export const schirmMerken = (x, gesagt, kontext, jetzt = Date.now()) => { AUF = x && x.f && gesagt ? { wer: konto(kontext), t: jetzt, x: { ...x, id: "auf", gesagt } } : null; };
export const schirmHolen = (kontext, an, jetzt = Date.now()) => { const a = AUF; return an && a && a.wer === konto(kontext) && jetzt - a.t < 600000 ? [a.x] : []; };
