// WILY · UMZUG IN EIN ANDERES HAUS (A5, 25.12.2026) — « setz alba ins haus übungsblick um » : eine Karte, ein « Ja ». Vorher waren es zwei Aufträge, der zweite blieb liegen.
// Hier wird nichts Neues geschrieben : der Auszug und die Buchung sind die zwei Aufträge, die es schon gibt (haus-unterkunft.js), mit ihren Prüfungen und ihrem Zurück. Geht einer nicht, geschieht keiner.
import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { txt, klein } from "../handelnBueroHilfe.js"; import { leuteIm, tagAuchVorbei } from "./haus-hilfe.js"; import { hausIm, UK_GESTEN } from "./haus-unterkunft.js";

const lesen = (id) => UK_GESTEN.find((g) => g.id === id).lesen, tagVon = (v) => txt(v).slice(0, 10);
export async function umzugLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: "Die Unterkünfte sind nicht gelesen. Es wird nichts geändert." };
  const m = /^(.*)\s(?:in|ins|nach|zum?r?)\s+(.+?)(?:\s+um)?[\s.!]*$/iu.exec(o.satz), h = m ? hausIm(m[2], q) : {}, bsp = "Zum Beispiel: Zieh Max Muster am Montag in Haus Linde um"; if (!h.haus) return { halt: `In welches Haus? Bitte eine Person je Satz. ${bsp}` };
  const { personen, halt } = leuteIm(o.satz, o, [h.haus.name, h.wort]); if (halt) return { halt }; if (personen.length !== 1) return { halt: `Wer zieht um? Nenn bitte eine Person. ${bsp}` }; const [p] = personen, heute = berlinTag(o.jetzt), tag = tagAuchVorbei(m[1], o.jetzt).tag || heute;
  const l = q.filter((u) => u && !u.deletedAt && !u.archiviert && !u.geloescht).flatMap((u) => (u.belegungen || []).filter((b) => b && !b.deletedAt && (p.maId && b.maId ? b.maId === p.maId : klein(b.name) === klein(p.name)) && tagVon(b.von) <= tag && (!b.bis || tagVon(b.bis) >= tag)).map((b) => ({ u, b }))), alt = l.find((x) => x.u.id !== h.haus.id);
  if (l.some((x) => x.u.id === h.haus.id)) return { halt: `${p.name} wohnt schon in ${txt(h.haus.name)}.`, zeilen: [["Person", p.name]] };
  const bis = alt && tagVon(alt.b.bis) > tag ? tagVon(alt.b.bis) : "", danach = alt ? q.map((u) => (u.id !== alt.u.id ? u : { ...u, belegungen: u.belegungen.map((b) => (b.id === alt.b.id ? { ...b, bis: tag } : b)) })) : q,   // die Buchung prüft den Stand nach dem Auszug
    B = await lesen("uk_buchen")({ ...o, lesen: { ...o.lesen, unterkuenfte: async () => danach }, satz: `Buche ${p.name} in ${txt(h.haus.name)} ab ${anzeigeTag(tag)} ${bis ? `bis ${anzeigeTag(bis)}` : "unbefristet"}` });
  if (!alt || B.halt || !B.schritt) return { ...B, zeilen: [...(alt ? [["Bisher", txt(alt.u.name)]] : [["Bisher", "in keiner Unterkunft"]]), ...(B.zeilen || [])] };
  const A = await lesen("uk_auszug")({ ...o, satz: `Trag den Auszug von ${p.name} aus ${txt(alt.u.name)} am ${anzeigeTag(tag)} ein` }); if (A.halt || !A.schritt) return A;
  return { zeilen: [["Person", p.name], ["Bisher", txt(alt.u.name)], ["Umzug am", anzeigeTag(tag)], ["Neu", txt(h.haus.name)], ["Bis", bis ? anzeigeTag(bis) : "offen"], ...B.zeilen.filter(([k]) => /^Belegt$/u.test(k))],
    offen: [...(B.offen || []).filter((t) => !t.startsWith(`${p.name} ist in dieser Zeit auch hier eingetragen: ${txt(alt.u.name)}`) && !/^(?:Zurücknehmen|Der Aufenthalt beginnt heute)/u.test(t)), "Vertrag und Miete der beiden Häuser ändern sich nicht."], schritte: [A.schritt, B.schritt] };
}
/** « elif und arvid ziehen um » : das Haus fehlt, also fragt die Karte danach. */
const OHNE_HAUS = /^[Zz]ieh\s+(?:\p{Lu}[\p{L}-]+\s+)+(?:und\s+(?:\p{Lu}[\p{L}-]+\s+)+)?(?:(?:am|ab)\s+\S+\s+)?um$/u;
export const UMZUG_GESTEN = Object.freeze([{ id: "uk_umzug", titel: "Umzug in ein anderes Haus", auftrag: "unterkunft-buchen", ansichten: ["unterkunft"], recht: ["unterkunft"], re: /^(?:bitte\s+)?(?:zieh|verleg|setz|bring)\S*\s.*\s(?:in|ins|nach|zum?r?)\s+.*\bum\s*[.!]*$|^zieh\s.+\sum$/iu, passt: (s) => OHNE_HAUS.test(s) || !/\b(?:bett|zimmer)\b|\?/iu.test(s) && /\b(?:haus|pension|hotel|wohnung|unterkunft|gasthof)\b/iu.test(s), lesen: umzugLesen }]);
