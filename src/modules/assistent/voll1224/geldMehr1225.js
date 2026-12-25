// Z2, 25.12.2026 (Chef : « und sogar mehr ») — ZWEITE REIHE KNÖPFE OHNE AUFTRAG : Kosten, die jeden Monat kommen (Büromiete, Leasing), eintragen und entfernen ; die Statistik als PDF, Excel, CSV oder DATEV-Datei holen.
// Jede Karte liest, was der Schirm liest, und benutzt seine Tür ; geschrieben wird erst nach dem Ja.
import { txt, klein, nein, RUECKNAHME, orteImSatz, rufNeu } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { zeitDit } from "./projektHilfe.js"; import { grundIm } from "./lnEingang.js"; import { grundWahl } from "./grundWahl1225.js"; import { euro, betragIm } from "./geldHilfe.js";

export const MEHR1225_TUER = Object.freeze({ MONAT: "kostenLaufendNeu", WEG: "kostenLaufendWeg", EXPORT: "statistikExport" });
const repo = async () => (await import("../../statistik/repository.js")).statistikRepository, versuch = async (f) => { try { return await f(); } catch (e) { return nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert."); } };
const NICHT = "Die Kosten sind nicht gelesen. Es wird nichts geändert.", gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
export const TAKT = [["quartalsweise", /quartal|vierteljähr/iu, "jedes Quartal"], ["jaehrlich", /jährlich|(?:im|pro|jedes)\s+jahr/iu, "jedes Jahr"], ["monatlich", /./u, "jeden Monat"]], taktWort = (r) => (TAKT.find(([k]) => k === r) || ["", "", ""])[2];

async function monatLesen(o) {
  const bsp = "Zum Beispiel: Trag monatliche Kosten ein: Büromiete, 250 Euro, ab 01.01.2027", l = await laufende(); if (!l) return { halt: NICHT }; const i = o.satz.search(/:\s/u), text = i > 0 ? txt(o.satz.slice(i + 1)) : "", betrag = betragIm(text); if (Number.isNaN(betrag)) return { halt: "Bitte nur einen Betrag nennen." };
  const ab = /\bab\s+(?:dem\s+)?(\d{1,2}\.\d{1,2}\.\d{4})/iu.exec(text), bis = /\bbis\s+(?:zum\s+)?(\d{1,2}\.\d{1,2}\.\d{4})/iu.exec(text), iso = (m) => (m ? m[1].split(".").reverse().map((x) => x.padStart(2, "0")).join("-") : ""), datum = iso(ab) || berlinTag(o.jetzt), ende = iso(bis), ort = orteImSatz(text, o.welt)[0] || "", takt = TAKT.find(([, re]) => re.test(o.satz.slice(0, i > 0 ? i : undefined)))[0];
  const was = gross(txt((ort ? text.replace(new RegExp(`(?:(?:für|in|auf)\\s+)?${rx(ort)}`, "iu"), " ") : text).replace(/\b(?:ab|bis)\s+(?:dem\s+|zum\s+)?\d[\d.]*/giu, " ").replace(/\d[\d.,]*\s*(?:€|euro\b)/giu, " ").replace(/\s*,\s*/gu, " ").replace(/\s+/gu, " "))), art = /leasing/iu.test(was) ? "leasing" : /steuer/iu.test(was) && !/berat/iu.test(was) ? "steuern" : "frei";
  const zeilen = [["Wofür", was || "fehlt"], ["Betrag", betrag == null ? "fehlt" : `${euro(betrag)}, ${taktWort(takt)}`], ["Ab", anzeigeTag(datum)], ...(ende ? [["Bis", anzeigeTag(ende)]] : []), ["Baustelle", ort || "keine, wird auf alle verteilt"]];
  if (!was) return { zeilen, halt: `Wofür sind die Kosten? ${bsp}` }; if (betrag == null || !(betrag > 0)) return { zeilen, halt: `Wie viel ist es ${taktWort(takt)}? ${bsp}` }; if (ende && ende < datum) return { zeilen, halt: `Das Ende liegt vor dem Beginn. ${bsp}` };
  if (l.some((k) => klein(k.bezeichnung) === klein(was) && Number(k.betrag) === betrag && k.rhythmus === takt && !(k.guelltigBis && k.guelltigBis < datum))) return { zeilen, halt: "Diese Kosten stehen schon so da." };
  return { zeilen, offen: [`Der Betrag zählt danach ${taktWort(takt)} in der Statistik, bis du ihn entfernst${ende ? " oder das Ende erreicht ist" : ""}. Bezahlt wird damit nichts.`], schritt: { porte: MEHR1225_TUER.MONAT, args: { daten: { kategorie: art, kategorieFrei: art === "frei" ? was : "", bezeichnung: was, betrag, datum, baustelle: ort, verteilungsregel: ort ? "direkt" : "pro_kopf_tag", rhythmus: takt, guelltigBis: ende || null}, ruf: rufNeu(), profil: o.kontext.drole }, text: `${was}, ${euro(betrag)}, ${taktWort(takt)} eintragen` } };
}
async function laufende() { const { statistikDatenLaden } = await import("../../statistik/hooks.js"), st = await statistikDatenLaden(); return st && Array.isArray(st.eigeneKosten) && !Object.keys(st.ungelesen || {}).length ? st.eigeneKosten.filter((k) => k && k.rhythmus && k.rhythmus !== "einmalig") : null; }
async function wegLesen(o) {
  const bsp = "Zum Beispiel: Entfern die monatlichen Kosten Büromiete: Vertrag beendet", l = await laufende(); if (!l) return { halt: NICHT }; if (!l.length) return { halt: "Es sind keine Kosten eingetragen, die sich wiederholen." };
  const { kopf, grund } = grundIm(o.satz), name = (k) => txt(k.bezeichnung) || txt(k.kategorieFrei) || txt(k.kategorie), r = l.filter((k) => klein(kopf).includes(klein(name(k)))), zeile = (k) => `${name(k)}, ${euro(k.betrag)}, ${taktWort(k.rhythmus)}, seit ${anzeigeTag(txt(k.datum).slice(0, 10))}`;
  if (r.length !== 1) return { halt: `${r.length ? "Mehrere passen." : ""} Welche Kosten? ${bsp}`.trim(), zeilen: [["Laufend", [...new Set((r.length ? r : l).map(name))].slice(0, 6).join(" · ")]] }; const k = r[0], zeilen = [["Baustelle", zeile(k)]];
  if (!grund) return grundWahl("Es fehlt etwas.", zeilen, bsp, ["Vertrag beendet", "Falsch eingetragen", "Doppelt eingetragen"]);
  return { zeilen: [["Kosten", zeile(k)], ["Grund", grund]], offen: ["Der Betrag zählt danach in keinem Monat mehr, auch in den vergangenen nicht. Er liegt im Papierkorb und lässt sich zurückholen."], schritt: { porte: MEHR1225_TUER.WEG, args: { id: k.id, grund, profil: o.kontext.drole }, text: "Die laufenden Kosten beenden und entfernen" } };
}
const ART = [["datev", /\bdatev\b|buchungsstapel/iu, "DATEV-Datei"], ["excel", /\bexcel|xlsx?\b/iu, "Excel"], ["csv", /\bcsv\b/iu, "CSV"], ["pdf", /\bpdf\b/iu, "PDF"]];
async function exportLesen(o) {
  const bsp = "Zum Beispiel: Lade die Statistik für November 2026 als PDF herunter", art = ART.find(([, re]) => re.test(o.satz)); if (!art) return { halt: `Welches Format? ${bsp}`, zeilen: [["Möglich", "als PDF · als Excel · als CSV"]] };
  const heute = berlinTag(o.jetzt), jahr = /(?:für|vom|von)?\s*(?:das\s+)?jahr\s+(\d{4})|für\s+(\d{4})(?!\d)|(?:^|\s)(20\d{2})(?=\s+als)/iu.exec(o.satz.replace(/\p{L}+\s+20\d{2}/gu, (x) => (/^(?:jahr|für)\s/iu.test(x) ? x : " "))), z = zeitDit(o.satz, o.jetzt); let periode = "jahr", anker = heute, wort = `Jahr ${heute.slice(0, 4)}`;
  if (z && z.falsch) return { halt: `Diesen Zeitraum verstehe ich nicht. ${bsp}` }; if (z) { const tage = Math.round((Date.parse(z.bis) - Date.parse(z.ab)) / 86400000) + 1; periode = tage === 1 ? "tag" : tage === 7 ? "woche" : "monat"; anker = z.ab; wort = `${anzeigeTag(z.ab)} bis ${anzeigeTag(z.bis)}`; } else if (jahr) { const j = jahr[1] || jahr[2] || jahr[3]; anker = j === heute.slice(0, 4) ? heute : `${j}-12-01`; wort = `Jahr ${j}`; }
  return { zeilen: [["Bericht", "Rentabilität je Baustelle"], ["Zeitraum", wort], ["Datei", art[2]]], offen: ["Die Statistik öffnet sich, und die Datei wird auf dieses Gerät geladen. Verschickt wird nichts.", ...(art[0] === "datev" ? ["Fehlen DATEV-Einstellungen oder Konten, sagt es dir der Schirm."] : [])],
    schritte: [{ porte: MEHR1225_TUER.EXPORT, args: { art: art[0], periode, anker }, text: `${art[2]} erstellen` }, { porte: "gehZu", args: { ziel: "rentab", view: "rentab" }, text: "Die Statistik öffnen" }] };
}

const V = "^(?:bitte\\s+)?", g = (id, titel, ansichten, recht, re, lesen, passt = () => true) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten, recht, re: new RegExp(`${V}${re}`, "iu"), passt: (s) => passt(s), lesen });
export const GELDMEHR_GESTEN = Object.freeze([
  g("kosten_laufend", "Laufende Kosten eintragen", ["statkosten", "statzuord"], ["kosten"], "(?:trag|erfass|leg)\\S*\\s+(?:neue\\s+)?(?:monatliche|laufende|jährliche|vierteljährliche)\\s+kosten(?=[\\s:]|$)", monatLesen),
  g("kosten_laufend_weg", "Laufende Kosten entfernen", ["statkosten", "statzuord"], ["kosten"], "(?:entfern|lösch|beend|nimm|streich)\\S*\\s+(?:die\\s+)?(?:monatlichen|laufenden|jährlichen|vierteljährlichen)\\s+kosten(?=[\\s:]|$)", wegLesen),
  { ...g("stat_export", "Statistik als Datei holen", ["rentab"], null, "(?:lad|exportier|erstell|hol|gib|mach)\\S*\\s.*\\b(?:statistik|rentabilität|buchungsstapel)\\b.*", exportLesen, (s) => /\bals\s+(?:pdf|excel|csv|datei)|buchungsstapel|\bdatev\b/iu.test(s)) },
]);
export const geldMehrTueren = () => ({
  [MEHR1225_TUER.MONAT]: async ({ daten, ruf, profil, von: akteur } = {}) => versuch(async () => { const neu = await (await repo()).eigeneKostenSpeichern({ ...daten, clientRequestId: ruf, drole: profil, akteur }); return neu && neu.id ? { ok: true, id: neu.id } : nein("nicht_gespeichert", "Das wurde nicht gespeichert."); }),
  kostenLaufendNeuZurueck: async ({ ergebnis, profil, von: akteur } = {}) => versuch(async () => { await (await repo()).eigeneKostenLoeschen(ergebnis && ergebnis.id, akteur, { drole: profil, grund: RUECKNAHME }); return { ok: true }; }),
  [MEHR1225_TUER.WEG]: async ({ id, grund, profil, von: akteur } = {}) => versuch(async () => { await (await repo()).eigeneKostenLoeschen(id, akteur, { drole: profil, grund }); return { ok: true }; }),
  kostenLaufendWieder: async ({ id, profil, von: akteur } = {}) => versuch(async () => { await (await repo()).eigeneKostenWiederherstellen({ id, akteur, drole: profil, grund: RUECKNAHME }); return { ok: true }; }),
  [MEHR1225_TUER.EXPORT]: async (a) => ((await import("../../statistik/exportWunsch1225.js")).exportWuenschen(a) ? { ok: true } : nein("zeitraum", "Dieser Zeitraum geht nicht.")),
});
