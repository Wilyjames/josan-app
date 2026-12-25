// JOSAN HANDELN 12 (24.12.2026) — fz-a5 : la Meldung d'un Ereignis pour l'assurance, préparée en PDF et rangée dans les Dokumente du véhicule. Clé `josan:zwilling_eins_1223`.
// Rien ne part à l'extérieur. Portes : `ereignisSpeichern` (seulement si l'Ereignis est dit dans la phrase et n'existe pas encore), `saveFile`, `fahrzeugDokumentAnlegen`.
// La pièce est rangée sous « Sonstiges » : sous « Versicherung », le conducteur du moment la lirait (FAHRER_DOK_ARTEN), avec le nom d'un autre.
import { urteil, ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../lib/antwortSpur.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { fahrzeugeImSatz } from "../../../lib/assistent/fahrzeugImSatz.js";
import { txt, nurZeichen, rufNeu, nein, RUECKNAHME } from "../handelnBueroHilfe.js"; import { kurz, profil, tagAuchVorbei } from "./haus-hilfe.js";

export const VS_TUER = Object.freeze({ MELDUNG: "versicherungsmeldungVorbereiten" });
const NICHT = "Der Fuhrpark ist nicht gelesen. Es wird nichts geändert."; const NEU_FRAGEN = "Frag bitte noch einmal."; const BSP = "Zum Beispiel: Bereite die Meldung an die Versicherung für B-AB 123 vor, Unfall am 12.12.2026: Stoßstange hinten beschädigt";
const WORT = { unfall: "Unfall", panne: "Panne", schaden: "Schaden", sonstiges: "Schaden" };
const tagVon = (e) => txt(e && (e.datum || e.zeitpunkt)).slice(0, 10); const artVon = (e) => (WORT[e && e.schadenArt] ? e.schadenArt : WORT[e && e.typ] ? e.typ : null); const wortVon = (e) => WORT[artVon(e)];
const titelVon = (f, e) => `Meldung an die Versicherung: ${txt(f.kennzeichen)}, ${wortVon(e)} am ${anzeigeTag(tagVon(e))}`;
/** Ce que la carte a montré de l'Ereignis. */
const bild = (e) => JSON.stringify([artVon(e), tagVon(e), txt(e.beschreibung), txt(e.ort), txt(e.fahrerName), txt(e.meldungVon)]);
/** La police qui couvre ce jour. */
const policeAm = (q, fahrzeugId, tag) => (q.versicherungen || []).filter((v) => v && v.fahrzeugId === fahrzeugId && txt(v.versicherungsnummer) && !/^(?:gekündigt|gekuendigt|beendet|inaktiv)$/iu.test(txt(v.status)) && (!v.von || txt(v.von).slice(0, 10) <= tag) && (!v.bis || txt(v.bis).slice(0, 10) >= tag));
async function fuhrpark() {
  const [{ fuhrparkRepository }, { leseFehlerFuer }] = await Promise.all([import("../../fuhrpark/repository.js"), import("../../../lib/leseFehler.js")]); const q = await fuhrparkRepository.uebersicht();
  return !q || q.leseFehler || !Array.isArray(q.fahrzeuge) || !Array.isArray(q.ereignisse) || leseFehlerFuer(["state:fuhrpark"]) ? null : q;
}
/** Les lignes de la Meldung : ce que la maison sait, et rien d'autre. */
const meldungZeilen = (f, e, police) => [["Fahrzeug", [txt(f.kennzeichen), txt(f.name)].filter(Boolean).join(", ")], ["Versicherungsnummer", police], ["Art", wortVon(e)], ["Tag", anzeigeTag(tagVon(e))], ["Ort", txt(e.ort) || "nicht eingetragen"], ["Fahrer", txt(e.fahrerName) || "nicht eingetragen"], ["Gemeldet von", txt(e.meldungVon) || "nicht eingetragen"], ["Was ist passiert", txt(e.beschreibung)]];
async function pdfBauen(zeilen) {
  const [{ jsPDF }, { winAnsiSchuetzen }] = await Promise.all([import("jspdf"), import("../../../lib/export/winansi.js")]); const doc = winAnsiSchuetzen(new jsPDF({ unit: "mm", format: "a4" })); let y = 20;
  doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text("Meldung an die Versicherung", 16, y); y += 5; doc.setDrawColor(180); doc.line(16, y, 194, y); y += 8; doc.setFontSize(10);
  for (const [k, v] of zeilen) { doc.setFont("helvetica", "bold"); doc.text(k, 16, y); doc.setFont("helvetica", "normal"); for (const z of doc.splitTextToSize(txt(v), 125)) { if (y > 275) { doc.addPage(); y = 20; } doc.text(z, 66, y); y += 5; } y += 2; }
  doc.setFontSize(8); doc.text("Vorbereitet, noch nicht gesendet. Bitte vor dem Senden prüfen.", 16, 288); return doc.output("datauristring").replace(/;filename=[^;,]*/u, "");
}

async function meldungLesen(o) {
  const q = await o.lesen.meldungFuhrpark(); if (!q) return { halt: NICHT }; const heute = berlinTag(o.jetzt); const s = nurZeichen(o.satz); const autos = q.fahrzeuge.filter((f) => f && !f.deletedAt);
  const mitNr = autos.filter((f) => nurZeichen(f.kennzeichen).length >= 4 && s.includes(nurZeichen(f.kennzeichen))), kenn = mitNr.length ? mitNr : fahrzeugeImSatz(o.satz, autos); if (kenn.length > 1) return { halt: "Bitte nur ein Fahrzeug auf einmal nennen." };
  const fertig = (f, e) => (q.dokumente || []).some((d) => d && d.fahrzeugId === f.id && txt(d.titel) === titelVon(f, e)); const autoVon = (e) => autos.find((f) => f.id === e.fahrzeugId);
  const alle = q.ereignisse.filter((e) => e && artVon(e) && tagVon(e) && autoVon(e)).sort((a, b) => tagVon(b).localeCompare(tagVon(a))); const zeige = (l) => (l.length ? [["Eingetragen", kurz(l.map((e) => `${autoVon(e).kennzeichen}, ${wortVon(e)} am ${anzeigeTag(tagVon(e))}`), 5)]] : []);
  if (!kenn.length) return { halt: /(?:\b|\B(?=[äöüÄÖÜ]))[A-ZÄÖÜ]{1,3}[- ][A-Z]{1,2}\s?\d{1,4}\b/u.test(o.satz) ? "Dieses Kennzeichen gibt es im Fuhrpark nicht." : `Für welches Fahrzeug? ${BSP}`, zeilen: zeige(alle.filter((e) => !fertig(autoVon(e), e))) };
  const [f] = kenn; const zeilen = [["Fahrzeug", txt(f.kennzeichen)]]; const wann = tagAuchVorbei(o.satz, o.jetzt, { vorbei: true }); if (wann.unklar) return { halt: "Welches Jahr meinst du? Schreib den Tag bitte mit Jahr.", zeilen }; const { tag } = wann; if (tag && tag > heute) return { halt: "Dieser Tag liegt in der Zukunft.", zeilen };
  const art = /\bunfall/iu.test(o.satz) ? "unfall" : /\bpanne/iu.test(o.satz) ? "panne" : null; const da = alle.filter((e) => e.fahrzeugId === f.id && (!tag || tagVon(e) === tag) && (!art || artVon(e) === art)); let ereignis = da[0]; let neu = null;
  if (da.length > 1) return { halt: "Mehrere Ereignisse passen. Nenn bitte den Tag und die Art, zum Beispiel: Unfall am 12.12.2026.", zeilen: [...zeilen, ...zeige(da)] };
  if (!da.length) {
    const text = txt((/:\s+(.{5,})$/u.exec(txt(o.satz)) || [])[1]);
    if (!tag || !text) return { halt: `Für dieses Fahrzeug ist ${tag ? `am ${anzeigeTag(tag)} ` : ""}kein ${art ? WORT[art] : "Schaden"} eingetragen. Sag dazu, wann es war und was passiert ist. ${BSP}`, zeilen: [...zeilen, ...zeige(alle.filter((e) => e.fahrzeugId === f.id))] };
    neu = { typ: art || (/\bschaden/iu.test(o.satz) ? "sonstiges" : null), datum: tag, beschreibung: text }; if (!neu.typ) return { halt: "War es ein Unfall, eine Panne oder ein Schaden?", zeilen }; ereignis = neu;
  }
  zeilen.push(["Ereignis", `${wortVon(ereignis)} am ${anzeigeTag(tagVon(ereignis))}${neu ? ", wird neu eingetragen" : ""}`], ["Was ist passiert", txt(ereignis.beschreibung) || "nicht eingetragen"]); if (!txt(ereignis.beschreibung)) return { halt: "Beim Ereignis fehlt, was passiert ist. Trag es bitte zuerst im Fuhrpark ein.", zeilen };
  if (fertig(f, ereignis)) return { halt: "Diese Meldung ist schon vorbereitet. Du findest sie in den Dokumenten des Fahrzeugs.", zeilen };
  const p = policeAm(q, f.id, tagVon(ereignis)); if (p.length !== 1) return { halt: p.length ? "Für diesen Tag sind mehrere Versicherungen eingetragen. Prüf das bitte im Fuhrpark unter Versicherung." : "Für diesen Tag ist keine Versicherung eingetragen. Trag sie bitte zuerst im Fuhrpark unter Versicherung ein.", zeilen };
  const police = txt(p[0].versicherungsnummer); zeilen.push(["Versicherungsnummer", police], ["Ort", txt(ereignis.ort) || "nicht eingetragen"], ["Fahrer", txt(ereignis.fahrerName) || "nicht eingetragen"]);
  return { zeilen, offen: ["Wily sendet nichts an die Versicherung. Die Meldung liegt danach als PDF in den Dokumenten des Fahrzeugs. Prüfen und senden machst du."],
    schritt: { porte: VS_TUER.MELDUNG, args: { fahrzeugId: f.id, ereignisId: neu ? null : ereignis.id, neu, stand: neu ? null : bild(ereignis), police, ruf: rufNeu(), ...profil(o) }, text: `${neu ? "Das Ereignis eintragen und die" : "Die"} Meldung für ${txt(f.kennzeichen)} als PDF ablegen` } };
}

export const VS_GESTEN = Object.freeze([
  { id: "vs_meldung", titel: "Meldung an die Versicherung vorbereiten", auftrag: "fahrzeug-zuweisen", ansichten: ["fzversicherung"], recht: ["fuhrpark"], re: /^(?:bitte\s+)?(?:bereite?|erstelle?|schreibe?|mache?|leg)\s.*(?:\b(?:meldung|bericht|anzeige)\b.*\bversicherung|\bversicherungsmeldung|\bversicherung\b.*\bmeldung|\b(?:schaden|unfall)s?(?:meldung|anzeige)\b)/iu, passt: (s) => !/\?\s*$/u.test(s), lesen: meldungLesen },
]);
export const VS_LESEN = Object.freeze({ meldungFuhrpark: fuhrpark });

export function vsTueren() {
  const repo = async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository; const fehler = (e, ab) => (urteil(e, ab).art === "nein" ? nein("abgelehnt", txt(e && e.message) || "Das wurde nicht gespeichert.") : nein(ANTWORT_FEHLT.code, ANTWORT_FEHLT.text));
  return {
    [VS_TUER.MELDUNG]: async ({ fahrzeugId, ereignisId, neu, stand: gesehen, police, ruf, profil: rolle, schreibRechte, von: wer } = {}) => {
      const q = await fuhrpark(); if (!q) return nein("nicht_gelesen", NICHT); if ((q.dokumente || []).some((d) => d && d.clientRequestId === ruf)) return { ok: true, dokumentId: null, hinweis: "Die Meldung lag schon in den Dokumenten." };
      const f = q.fahrzeuge.find((x) => x && x.id === fahrzeugId && !x.deletedAt); if (!f) return nein("weg", "Dieses Fahrzeug gibt es nicht mehr."); let e = ereignisId ? q.ereignisse.find((x) => x && x.id === ereignisId) : q.ereignisse.find((x) => x && x.clientRequestId === `${ruf}:e`) || null;
      if (ereignisId && (!e || bild(e) !== gesehen)) return nein("geaendert", `Das Ereignis wurde inzwischen geändert. ${NEU_FRAGEN}`); const tag = e ? tagVon(e) : neu.datum; const p = policeAm(q, fahrzeugId, tag); if (p.length !== 1 || txt(p[0].versicherungsnummer) !== police) return nein("geaendert", `Die Versicherung wurde inzwischen geändert. ${NEU_FRAGEN}`);
      if (!e && q.ereignisse.some((x) => x && x.fahrzeugId === fahrzeugId && tagVon(x) === tag && artVon(x) === artVon(neu))) return nein("geaendert", `Dieses Ereignis hat inzwischen jemand eingetragen. ${NEU_FRAGEN}`);
      const R = await repo(); const recht = { rolle, schreibRechte }; let ab = spurJetzt(); let angelegt = null;
      if (!e) { try { e = await R.ereignisSpeichern({ ...neu, fahrzeugId, kosten: "", wer: txt(wer) || null, ...recht, clientRequestId: `${ruf}:e` }); angelegt = { id: e.id, stand: bild(e) }; } catch (x) { return fehler(x, ab); } }
      const { saveFile } = await import("../../../lib/files.js"); const dateiId = `file-${ruf}`; const name = `${txt(f.kennzeichen).replace(/[^\p{L}\d]+/gu, "-")}_${tag}_Versicherungsmeldung.pdf`; ab = spurJetzt();
      try {
        await saveFile(dateiId, { name, type: "application/pdf", data: await pdfBauen(meldungZeilen(f, e, police)) });
        const d = await R.fahrzeugDokumentAnlegen({ fahrzeugId, art: "sonstiges", titel: titelVon(f, e), dateiId, dateiName: name, wer: txt(wer) || null, ...recht, clientRequestId: ruf }); return { ok: true, dokumentId: d.id, dateiId, angelegt };
      } catch (x) { return { ...fehler(x, ab), ...(angelegt ? { teil: true, dokumentId: null, dateiId: null, angelegt } : {}) }; }
    },
    versicherungsmeldungZurueck: async ({ profil: rolle, schreibRechte, ergebnis } = {}) => {
      const g = ergebnis || {}; if (!g.dokumentId && !g.angelegt) return nein("nichts", "Hier ist nichts zurückzunehmen: die Meldung lag schon vorher dort."); const q = await fuhrpark(); if (!q) return nein("nicht_gelesen", NICHT); const R = await repo(); const recht = { rolle, schreibRechte, grund: RUECKNAHME };
      if (g.dokumentId) { const d = (q.dokumente || []).find((x) => x && x.id === g.dokumentId); if (!d || d.dateiId !== g.dateiId) return nein("geaendert", "Diese Meldung liegt nicht mehr in den Dokumenten."); await R.fahrzeugDokumentLoeschen({ id: g.dokumentId, ...recht }); await (await import("../../../lib/files.js")).dateiEntfernen(g.dateiId); }
      if (g.angelegt) { const e = q.ereignisse.find((x) => x && x.id === g.angelegt.id); if (e && (bild(e) !== g.angelegt.stand || Number(e.kosten) > 0 || (e.panneStatus && e.panneStatus !== "gemeldet"))) return nein("geaendert", "Die Meldung ist weg. Das Ereignis bleibt: es wurde inzwischen bearbeitet."); if (e) await R.ereignisLoeschen({ id: e.id, ...recht }); }
      return { ok: true };
    },
  };
}
