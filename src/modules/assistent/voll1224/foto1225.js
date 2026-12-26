// ZWILLING-SMART-4, 25.12.2026 (ordre de COORD : « bien compris, mais la fonction manque ») — ZWEI FOTOS : das Zimmer zur Unterkunft, der unterschriebene Leistungsnachweis zur Baustelle. Clé `josan:zwilling_eins_1223`, appelé par haus.js.
// Wily kann kein Bild aus der Unterhaltung nehmen : nach « Ja » fragt FotoNehmen1225.jsx danach. Dann laufen die Türen, die es schon gibt : die Dateien der Unterkunft (`dateien`, auf der Hauskarte zu sehen), und « Papier-Leistungsnachweis erfassen » aus dem LN-Postfach, mit derselben PDF-Prüfung und demselben QR-Abgleich.
import { anzeigeTag, berlinTagPlus } from "../../../lib/dates.js"; import { txt, nein, orteImSatz, darf, RUECKNAHME } from "../handelnBueroHilfe.js"; import { recht, ohneRecht, schreiben, GEAENDERT } from "./rsLesen.js"; import { hausIm } from "./haus-unterkunft.js"; import { kurz } from "./haus-hilfe.js"; import { wocheDit, kwVonTag } from "./projektHilfe.js"; import { PAPIER_GESTEN, papierTueren } from "./papierFoto1226.js"; import { BESTELL_GESTEN, bestellTueren } from "./bestellPapier1226.js";

const FOTO = /\b(?:fotos?|bild(?:er)?|scans?|aufnahmen?)\b/iu, FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|warum|welche\p{L}*|ist|sind|hat|haben|zeig\p{L}*|gibt|such\p{L}*|lösch\p{L}*)(?!\p{L})/iu, HAUS = /\b(?:haus|zimmer|unterkunft|wohnung|pension|hotel|ferienhaus|gasthof|bett)\b/iu, LN = /\b(?:leistungsnachweis\p{L}*|lns?|lnws?|papier|zettel|blatt|schein|nachweis)\b/iu;
const wort = (r) => txt(r && r.refus && (r.refus.text || r.refus.grund)) || "Das wurde nicht angenommen.";
const nehmen = async (p) => (await import("./FotoNehmen1225.jsx")).fotoNehmen(p), KEINS = () => nein("nicht_bestaetigt", "Kein Foto gewählt. Es wurde nichts geändert."), lebt = (u) => u && !u.deletedAt && !u.archiviert && !u.geloescht;

export async function zimmerFotoLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: "Die Unterkünfte sind nicht gelesen. Es wird nichts geändert." }; const h = hausIm(o.satz, q.filter(lebt)); if (h.viele) return { halt: "Mehrere Unterkünfte passen. Nenn bitte den ganzen Namen.", zeilen: [["Passen", kurz(h.viele.map((u) => txt(u.name)))]] }; if (!h.haus) return { halt: "Zu welcher Unterkunft gehört das Foto? Zum Beispiel: Leg ein Foto zu Haus Beispiel" };
  const u = h.haus, n = (u.dateien || []).length; return { zeilen: [["Unterkunft", txt(u.name)], ["Foto", "nimmst du gleich auf oder wählst es aus"], ["Schon da", n ? `${n} ${n === 1 ? "Foto" : "Fotos"}` : "noch keins"]], offen: ["Das Foto steht danach auf der Karte der Unterkunft. Wer die Unterkünfte sieht, sieht auch das Foto."], schritt: { porte: "unterkunftFoto1225", args: { unterkunftId: u.id, haus: txt(u.name), ...recht(o) }, text: `Das Foto bei ${txt(u.name)} ablegen` } };
}
export async function lnFotoLesen(o) {
  const orte = orteImSatz(o.satz, o.welt); if (orte.length !== 1) return { halt: "Von welcher Baustelle ist der Leistungsnachweis? Zum Beispiel: Leg den unterschriebenen Leistungsnachweis von Hanau ab" }; const P = await import("../../../lib/lnPapier.js"); const mo = wocheDit(o.satz, o.jetzt), so = mo ? berlinTagPlus(mo, 6) : null, weg = darf(["dokument_archivieren"], o.kontext);
  return { zeilen: [["Baustelle", orte[0]], ...((t) => (t ? [["Tag", t[0]]] : []))(/\d{2}\.\d{2}\.\d{4}/u.exec(txt(o.satz))), ["Woche", mo ? `KW ${kwVonTag(mo)}, ${anzeigeTag(mo)} bis ${anzeigeTag(so)}` : "trägst du im LN-Postfach ein"], [P.lnFotoPdfAn() ? "Foto" : "PDF", "nimmst du gleich auf oder wählst es aus"], ["Kommt an als", "Papier-Leistungsnachweis, zurück erhalten"]],
    offen: ["Wily liest die Unterschrift nicht. Annehmen tut ihn, wer die Leistungsnachweise prüft.", ...(weg ? [] : ["Zurücknehmen kann ihn danach nur, wer Leistungsnachweise archivieren darf."])], schritt: { porte: "lnPapierFoto1225", args: { baustelle: orte[0], zeitraum: mo ? { von: mo, bis: so } : null, ...(weg ? {} : { ohneZurueck: true }), ...recht(o) }, text: `Den unterschriebenen Leistungsnachweis zu ${orte[0]} ablegen` } };
}
export const FOTO_GESTEN = Object.freeze([...PAPIER_GESTEN, ...BESTELL_GESTEN,   // Z1 26.12 : Rechnung zum Fahrzeug, Lieferschein zur Baustelle
  { id: "ln_foto", titel: "Unterschriebenen Leistungsnachweis ablegen", auftrag: "aufgabe-zuweisen", ansichten: ["ln", "postfach"], recht: ["dateien"], re: /\b(?:unterschrieben\p{L}*|unterschrift)\b/iu, passt: (s, w) => LN.test(s) && !FRAGE.test(s) && !/\bLN-?\s?\d/iu.test(s) && (FOTO.test(s) || /^(?:bitte\s+)?leg\p{L}*\s/iu.test(s)) && orteImSatz(s, w).length === 1, lesen: lnFotoLesen },
  { id: "uk_foto", titel: "Foto zur Unterkunft", auftrag: "unterkunft-buchen", ansichten: ["unterkunft"], recht: ["unterkunft"], re: FOTO, passt: (s) => HAUS.test(s) && !FRAGE.test(s) && !/\b(?:kaputt|defekt|schimmel|schaden|mangel|problem|rechnung|vertrag|protokoll|nicht)\b/iu.test(s) && /\b(?:leg\p{L}*|speicher\p{L}*|häng\p{L}*|pack\p{L}*|tu|füg\p{L}*|lad\p{L}*|hochlad\p{L}*|ablegen)(?!\p{L})/iu.test(s), lesen: zimmerFotoLesen },
]);

const ukRepo = async () => (await import("../../unterkunft/repository.js")).unterkunftRepository, hausVon = async (R, id) => (await R.liste()).find((u) => u && u.id === id && lebt(u)), neueId = (i) => `ukfoto-${Date.now().toString(36)}${i}${Math.random().toString(36).slice(2, 7)}`;
export const fotoTueren = ({ holen = nehmen } = {}) => ({
  ...papierTueren({ holen }), ...bestellTueren({ holen }),
  unterkunftFoto1225: async ({ unterkunftId, haus, von: wer, ...p } = {}) => {
    const zu = ohneRecht("unterkunft", p); if (zu) return zu; const R = await ukRepo(); if (!(await hausVon(R, unterkunftId))) return nein("weg", "Diese Unterkunft gibt es nicht mehr."); const bilder = await holen({ titel: `Foto für ${haus}`, text: "Nimm ein Foto auf oder wähl eins aus. Es kommt auf die Karte der Unterkunft.", okLabel: "Ablegen", mehrere: true }); if (!bilder) return KEINS();
    const F = await import("../../../lib/files.js"), neu = []; return schreiben(async () => {
      try { for (const [i, b] of bilder.entries()) { const f = await F.prepFile(b), id = neueId(i); await F.saveFile(id, f); neu.push({ dateiId: id, name: txt(f.name || b.name) || "Foto" }); } const u = await hausVon(R, unterkunftId); await R.aendern(unterkunftId, { dateien: [...(u.dateien || []), ...neu] }, wer); }   // nach dem Bild noch einmal gelesen : was inzwischen dazukam, bleibt
      catch (e) { for (const x of neu) await F.dateiEntfernen(x.dateiId).catch(() => {}); throw e; } return { ok: true, ids: neu.map((x) => x.dateiId) };
    });
  },
  unterkunftFoto1225Zurueck: async ({ unterkunftId, von: wer, ergebnis, ...p } = {}) => {
    const zu = ohneRecht("unterkunft", p); if (zu) return zu; const ids = (ergebnis && ergebnis.ids) || [], R = await ukRepo(), u = await hausVon(R, unterkunftId); if (!u || !ids.length || !ids.every((id) => (u.dateien || []).some((d) => d && d.dateiId === id))) return nein("geaendert", GEAENDERT); const { dateiEntfernen } = await import("../../../lib/files.js");
    return schreiben(async () => { await R.aendern(unterkunftId, { dateien: u.dateien.filter((d) => !ids.includes(d && d.dateiId)) }, wer); for (const id of ids) await dateiEntfernen(id); return { ok: true }; });
  },
  lnPapierFoto1225: async ({ baustelle, zeitraum, von: wer, ...p } = {}) => {
    const zu = ohneRecht("dateien", p); if (zu) return zu; const [P, F, A, B, N] = await Promise.all([import("../../../lib/lnPapier.js"), import("../../../lib/files.js"), import("../../../lib/dokument/ablage.js"), import("../../ln/projektBuero.js"), import("../../../lib/dokument/nurPdf.js")]);
    const l = await holen({ titel: `Leistungsnachweis ${baustelle}`, text: "Fotografier das ganze Blatt, gerade und ohne Schatten. Alle vier Ecken sollen zu sehen sein.", okLabel: "Ablegen", accept: P.lnFotoPdfAn() ? P.LN_FOTO_ACCEPT : "application/pdf,.pdf" }); if (!l) return KEINS();
    return schreiben(async () => {
      const pdf = await P.lnFotosAlsPdf(l[0]); await N.nurPdfPruefen(pdf); const datei = await F.prepFile(pdf);
      if (B.lnProjektBueroAn()) { const { lnQrRueckgabeVersuchen } = await import("../../ln/lnQr.js"), t = await lnQrRueckgabeVersuchen({ datei, dokumente: await A.dokumentAblage.liste(), ablage: A.dokumentAblage, von: wer }); if (t.art === "treffer") return t.r && t.r.refus ? nein("abgelehnt", wort(t.r)) : { ok: true, qr: true }; }
      const r = await A.dokumentAblage.papierLnAnlegen({ datei, herkunft: "Foto über Wily", empfangAm: new Date().toISOString(), zuordnung: { baustelle, ...(zeitraum ? { zeitraum } : {}) }, von: wer }); if (r.refus) return nein("abgelehnt", wort(r)); if (r.wiederholung) return nein("schon_da", "Genau dieses Blatt liegt schon im LN-Postfach. Es wurde nichts doppelt abgelegt."); return { ok: true, id: r.dokument.id };
    });
  },
  lnPapierFoto1225Zurueck: async ({ von: wer, ergebnis, ...p } = {}) => {
    const zu = ohneRecht("dokument_archivieren", p); if (zu) return zu; if (!ergebnis || !ergebnis.id) return nein("qr", "Das Blatt hängt über seinen QR-Code an seinem Leistungsnachweis. Das nimmst du bitte im LN-Postfach zurück."); const A = await import("../../../lib/dokument/ablage.js"), d = (await A.dokumentAblage.liste()).find((x) => x && x.id === ergebnis.id); if (!d || d.zustand === "archiviert" || (d.verlauf || []).length !== 1) return nein("geaendert", GEAENDERT);
    return schreiben(async () => { const r = await A.dokumentAblage.archivieren(d.id, { grund: RUECKNAHME, von: wer, nurDiese: true }); return r.refus ? nein("abgelehnt", wort(r)) : { ok: true }; });
  },
});
