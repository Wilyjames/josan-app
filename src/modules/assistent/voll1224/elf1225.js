// S2, 25.12.2026 (elf Sätze « daneben » aus der Prüfung von Z0) — ZWEI PAPIERE, DIE MAN NUR SAGEN KANN : der Lieferschein für das Material einer Baustelle, und alle Leistungsnachweise einer Woche in EINER PDF-Datei.
// Beides liest nur und legt eine Datei auf dieses Gerät ; nichts wird gebucht, nichts geht an einen Kunden.
import { txt, klein, nein, orteImSatz } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { holen, frisch, recht, ohneRecht } from "./rsLesen.js"; import { lage } from "./rsMaterial.js"; import { eintraege } from "./lnPruefen.js"; import { zeitDit } from "./projektHilfe.js";

const zahl = (n) => String(n).replace(".", ","), FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|warum|welche\p{L}*|ist|hat|haben|gibt)(?!\p{L})/iu;

// ---- Lieferschein : was gerade auf dieser Baustelle ist, Artikel für Artikel, wie es die Material-Verfolgung zählt ------------------------
async function dort(q, ort) {
  const l = []; for (const a of (q.inventar || []).filter((x) => x && !x.deletedAt && !x.archiviert && txt(x.name))) { const t = (await lage(q, a)).bei.filter((x) => klein(x.ort) === klein(ort)); if (t.length) l.push({ name: txt(a.name), menge: t.reduce((s, x) => s + x.menge, 0), einheit: txt(a.einheit) || "Stück", bei: [...new Set(t.map((x) => x.name).filter(Boolean))].join(", ") }); }
  return l;
}
async function scheinLesen(o) {
  const O = orteImSatz(o.satz, o.welt); if (O.length !== 1) return { halt: "Für welche Baustelle? Zum Beispiel: Druck einen Lieferschein für Musterstadt" };
  const r = await holen(o, "rsMaterial"); if (r.halt) return r; const l = await dort(r.q, O[0]), kopf = [["Baustelle", O[0]]]; if (!l.length) return { zeilen: kopf, halt: `Für ${O[0]} ist gerade kein Material ausgegeben. Buch zuerst die Ausgabe, dann steht sie auf dem Lieferschein.` };
  return { zeilen: [...kopf, ...l.slice(0, 8).map((x) => [x.name, `${zahl(x.menge)} ${x.einheit}${x.bei ? `, bei ${x.bei}` : ""}`]), ...(l.length > 8 ? [["Dazu", `${l.length - 8} weitere Artikel`]] : [])], offen: ["Auf dem Blatt ist Platz für zwei Unterschriften. Am Bestand ändert sich nichts."], schritt: { porte: "materialLieferschein", args: { ort: O[0], ...recht(o) }, text: `Den Lieferschein für ${O[0]} als PDF erstellen` } };
}
export async function lieferscheinDok(ort, l, tag) {
  const { neuesDokument, tabelleBlock, textBlock } = await import("../../../lib/export/dokument.js");
  return neuesDokument({ titel: "Lieferschein", untertitel: ort, meta: [["Datum", anzeigeTag(tag)], ["Baustelle", ort], ["Artikel", String(l.length)]], bloecke: [tabelleBlock({ kopf: ["Nr.", "Artikel", "Menge", "Einheit", "Bei"], zeilen: l.map((x, i) => [String(i + 1), x.name, zahl(x.menge), x.einheit, x.bei || "—"]) }), textBlock("Übergeben von (Name, Datum, Unterschrift): ______________________________"), textBlock("Erhalten von (Name, Datum, Unterschrift): ______________________________")], dateiname: `Lieferschein_${ort.replace(/[^\p{L}\d]+/gu, "-")}_${tag}.pdf` });
}
const lieferschein = async ({ ort, ...p } = {}) => {
  const zu = ohneRecht("material", p); if (zu) return zu; const { q, zu: z } = await frisch("rsMaterial"); if (z) return z; const l = await dort(q, ort); if (!l.length) return nein("leer", "Dort ist inzwischen kein Material mehr ausgegeben. Es wurde keine Datei erstellt.");
  try { await (await import("../../../lib/export/pdf.js")).erzeugePremiumPdf(await lieferscheinDok(ort, l, berlinTag(new Date()))); return { ok: true, anzahl: l.length }; } catch (e) { console.warn("[lieferschein]", e && e.message); return nein("datei", "Die Datei wurde nicht erstellt. Bitte noch einmal."); }
};

// ---- Leistungsnachweise einer Woche in einer Datei -----------------------------------------------------------------------------------------
const LN = /(?:^|\s)(?:leistungsnachweise?n?|lnw?s?|lns)(?=[\s,.:]|$)/iu, EINE = /\b(?:eine[rnm]?|einzige[rnm]?|zusammen\p{L}*|gesammelt\p{L}*|sammel\p{L}*|alle|gemeinsame[rn]?)\b/iu;
async function sammelLesen(o) {
  const wann = zeitDit(o.satz, o.jetzt); if (!wann || wann.falsch) return { halt: "Welche Woche? Zum Beispiel: Stell die Leistungsnachweise von KW 51 als eine PDF-Datei zusammen" };
  const E = await eintraege(o, ["eingereicht", "akzeptiert"]); if (E.halt) return E; const O = orteImSatz(o.satz, o.welt), K = [...new Set(E.l.map((e) => txt(e.kunde)).filter(Boolean))].filter((k) => klein(o.satz).includes(klein(k))); if (!K.length && /\bkunden?\s+\p{Lu}/u.test(o.satz)) return { halt: "Für diesen Kunden liegt in dieser Zeit kein Leistungsnachweis." };
  const l = E.l.filter((e) => (!K.length || K.includes(txt(e.kunde))) && e.iso >= wann.ab && e.iso <= wann.bis && (!O.length || O.some((x) => klein(x) === klein(e.title)))).sort((a, b) => a.iso.localeCompare(b.iso) || a.title.localeCompare(b.title)), mit = l.filter((e) => txt(e.rec && e.rec.fileId)), ohne = l.length - mit.length;
  const zeilen = [...(K.length ? [["Kunde", K.join(", ")]] : []), ["Zeitraum", `${anzeigeTag(wann.ab)} bis ${anzeigeTag(wann.bis)}`], ["Dabei", mit.length ? `${mit.length} ${mit.length === 1 ? "Leistungsnachweis" : "Leistungsnachweise"}` : "keiner"]]; if (!mit.length) return { zeilen, halt: l.length ? "An den Leistungsnachweisen dieser Zeit hängt noch keine Datei." : "In dieser Zeit ist noch kein Leistungsnachweis eingereicht." };
  return { zeilen: [...zeilen, ...mit.slice(0, 6).map((e) => [e.title, anzeigeTag(e.iso)])], offen: ohne ? [`${ohne === 1 ? "Einer hat" : `${ohne} haben`} noch keine Datei und ${ohne === 1 ? "fehlt" : "fehlen"} darin.`] : [], schritt: { porte: "lnSammelPdf", args: { posten: mit.map((e) => ({ fileId: txt(e.rec.fileId), titel: e.title, iso: e.iso })), ab: wann.ab, bis: wann.bis, profil: o.kontext.drole }, text: "Alle in eine PDF-Datei legen" } };
}
/** Hängt PDF und Fotos hintereinander. @returns { bytes, drin, nicht } */
export async function zusammenlegen(posten, { lesen, bild }) {
  const { PDFDocument } = await import("pdf-lib"), pdf = await PDFDocument.create(), nicht = []; let drin = 0;
  for (const p of posten) try { let f = await lesen(p.fileId); if (!f || !f.data) { nicht.push(p); continue; } if (/^data:image\//u.test(f.data)) f = await bild(f); if (!/^data:application\/pdf/u.test(f.data)) { nicht.push(p); continue; } const quelle = await PDFDocument.load(f.data.slice(f.data.indexOf(",") + 1)); for (const s of await pdf.copyPages(quelle, quelle.getPageIndices())) pdf.addPage(s); drin += 1; } catch (e) { console.warn("[ln-sammel]", e && e.message); nicht.push(p); }
  return { bytes: drin ? await pdf.save() : null, drin, nicht };
}
const sammelPdf = async ({ posten = [], ab, bis, profil } = {}) => {
  const { ansichtenVon } = await import("../../../lib/roles.js"); if (!(ansichtenVon(profil) || []).includes("ln")) return nein("kein_recht", "Dein Profil sieht die Leistungsnachweise nicht."); const [{ getFile }, { lnBildAlsPdf }, { dateiAusgeben }] = await Promise.all([import("../../../lib/files.js"), import("../../../lib/lnPapier.js"), import("../../../lib/dateiAusgabe.js")]);
  const r = await zusammenlegen(posten, { lesen: getFile, bild: lnBildAlsPdf }); if (!r.bytes) return nein("datei", "Die Dateien lassen sich gerade nicht lesen. Es wurde nichts erstellt."); await dateiAusgeben({ blob: new Blob([r.bytes], { type: "application/pdf" }), name: `Leistungsnachweise_${ab}_${bis}.pdf` });
  return { ok: true, anzahl: r.drin, hinweis: r.nicht.length ? `Nicht dabei, weil die Datei nicht lesbar ist: ${r.nicht.slice(0, 4).map((p) => `${p.titel}, ${anzeigeTag(p.iso)}`).join("; ")}.` : null };
};

const g = (id, titel, ansichten, recht0, re, lesen, passt = () => true) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten, recht: recht0, re, passt: (s, w, k) => s.length < 300 && !FRAGE.test(s) && passt(s, w, k), lesen });
export const ELF1225_GESTEN = Object.freeze([
  g("mt_lieferschein", "Lieferschein drucken", ["material"], ["material"], /\blieferschein\b/iu, scheinLesen, (s) => /\b(?:druck|erstell|mach|schreib|erzeug|brauch|gib|schick)\p{L}*/iu.test(s) && !/\b(?:hochlad|foto|scan|fehl|prüf|zuordn|angekommen|geliefert)\p{L}*/iu.test(s)),
  g("ln_sammel", "Leistungsnachweise in einer Datei", ["ln"], null, /\b(?:pdf|datei|dokument|herunterlad\p{L}*|runterlad\p{L}*|export\p{L}*)/iu, sammelLesen, (s) => LN.test(s) && EINE.test(s) && !/\b(?:lösch|entfern|häng|rechnung)\p{L}*/iu.test(s)),
]);
export const elf1225Tueren = () => ({ materialLieferschein: lieferschein, lnSammelPdf: sammelPdf });
