// C2-PS-INNEN-W1 · 22.12.2026 — H.4 : LES PIÈCES DÉPOSÉES D'UNE BAUSTELLE (photos, fichiers de facture, documents à signer) comme objets de la pièce où
// elles arrivent, avec leurs étapes : erhalten → zugeordnet → geprüft → angenommen. PUR ; source : host/innenW1Lesen1222.js (lecture du Datencenter).
// Les pièces de la semaine une à une (au plus EINZELN par sorte), le reste et les autres semaines comptés dans un paquet, jamais tus.
import { geste, gesteSatz, nurEchte, datum, isoTag, txt, istObj, istGelesen, zahlWort } from "./_w1.js";
import { freiText } from "./_hilfeW2.js";

export const EINZELN = 12;
export const STUECK_QUELLEN = Object.freeze(["fotos", "rechnungsdateien", "unterschriftsdokumente"]);
const SORTE = { fotos: { art: "dokument", ein: "Foto", viele: "Fotos", wer: "Einsatzleitung" }, rechnungsdateien: { art: "beleg", ein: "Rechnungsdatei", viele: "Rechnungsdateien", wer: "Statistik und Rechnung" },
  unterschriftsdokumente: { art: "dokument", ein: "Dokument", viele: "Dokumente", wer: "Teamleitung" } };
const zu = (z) => z.urteil === "ja" || z.urteil === "nein" || z.stand === "archiviert" || (z.urteil == null && z.stand === "bearbeitet");
const prueft = (z) => (zu(z) || z.stand === "bearbeitet" ? true : z.stand == null ? null : false);

function einzeln(K, sorte, z, S) {
  const { art, ein, wer } = SORTE[sorte], fertig = zu(z) && z.datei, p = prueft(z), am = isoTag(z.am), tag = am ? datum(am) : null, offenUnbekannt = z.datei && !fertig && p == null;
  const stand = !z.datei ? "Die Datei fehlt." : z.urteil === "nein" ? "Geprüft und abgelehnt." : fertig ? null : z.wartet === "unterschrift" ? "Gesendet, die Unterschrift fehlt." : offenUnbekannt ? "Erhalten, der Prüfstand wurde nicht gelesen." : p ? "Geprüft, die Annahme fehlt." : z.stand === "in_bearbeitung" ? "Wird gerade geprüft." : "Erhalten, noch nicht geprüft.";
  const gesten = nurEchte([fertig ? geste(K, "datei", "Datei ansehen", { view: "datencenter" }) : geste(K, "datei_pruefen", "Datei prüfen", { view: "datencenter", bereich: "dateien" })]);
  const B = [{ id: "erhalten", name: z.datei ? `Erhalten${tag ? ` am ${tag}` : ""}${freiText(z.dateiname) ? `: ${freiText(z.dateiname)}` : ""}` : "Erhalten: die Datei fehlt", zustand: z.datei ? "ok" : "offen" }, { id: "zugeordnet", name: "Zugeordnet: diese Baustelle", zustand: "ok" },
    { id: "geprueft", name: `Geprüft: ${p == null ? "nicht gelesen" : p ? "ja" : "noch nicht"}`, zustand: p == null ? "ohne" : p ? "ok" : "offen" },
    ...(z.urteil == null ? [] : [{ id: "angenommen", name: `Angenommen: ${z.urteil === "ja" ? "ja" : z.urteil === "nein" ? "abgelehnt" : "noch nicht"}`, zustand: z.urteil === "ja" ? "ok" : "offen" }])];
  return { id: `stueck:${z.id}`, art, name: tag ? `${ein} ${tag}` : ein, titel: [ein, txt(z.titel), tag && `vom ${tag}`].filter(Boolean).join(" "), kurz: !z.datei ? "Datei fehlt" : z.urteil === "nein" ? "abgelehnt" : fertig ? (z.urteil === "ja" ? "angenommen" : "geprüft") : z.wartet === "unterschrift" ? "Unterschrift fehlt" : offenUnbekannt ? "Stand fehlt" : p ? "Annahme fehlt" : "zu prüfen",
    stufe: fertig ? "ablage" : "nachweis", zustand: fertig ? "ok" : offenUnbekannt ? "ohne" : "offen", grund: stand, verantwortlich: fertig ? null : wer, frist: null, stunden: null, links: S.filter((s) => s.bi === z.bi && s.datum === am).map((s) => s.id), bedingungen: B, gesten,
    fuenf: { geplant: `${ein} dieser Baustelle.`, getan: z.datei ? `Erhalten${tag ? ` am ${tag}` : ""} und zugeordnet.` : "Eingetragen, aber ohne Datei.", beweise: z.datei ? "Die Datei liegt in der App." : "Keine.", fehlt: B.filter((b) => b.zustand !== "ok").map((b) => b.name).join(" · ") || "Nichts.", geste: gesteSatz(gesten) } };
}
function paket(K, sorte, l, fertig, frueher) {
  const { art, ein, viele, wer } = SORTE[sorte], unklar = !fertig && l.every((z) => z.stand == null && z.datei), text = fertig ? "geprüft" : unklar ? "Prüfstand nicht gelesen" : "warten auf Prüfung", wo = frueher ? "aus anderen Wochen" : "aus dieser Woche";
  const gesten = nurEchte([geste(K, "dateien", "Alle Dateien ansehen", { view: "datencenter" })]);
  return { id: `stuecke:${sorte}:${frueher ? "andere" : "woche"}:${fertig ? "fertig" : "offen"}`, art, name: zahlWort(l.length, ein, viele), titel: `${zahlWort(l.length, ein, viele)} ${wo}`, kurz: `${frueher ? "andere Wochen" : "weitere"} · ${fertig ? "geprüft" : unklar ? "Stand fehlt" : "zu prüfen"}`, stufe: fertig ? "ablage" : "nachweis", zustand: fertig ? "ok" : unklar ? "ohne" : "offen",
    grund: fertig ? null : `${zahlWort(l.length, ein, viele)} ${wo}: ${text}.`, verantwortlich: fertig ? null : wer, frist: null, stunden: null, links: [], bedingungen: [{ id: "erhalten", name: `Erhalten: ${l.filter((z) => z.datei).length} von ${l.length}`, zustand: l.every((z) => z.datei) ? "ok" : "offen" }, { id: "geprueft", name: unklar ? "Geprüft: nicht gelesen" : `Geprüft: ${l.filter(prueft).length} von ${l.length}`, zustand: fertig ? "ok" : unklar ? "ohne" : "offen" }], gesten,
    fuenf: { geplant: `${viele} dieser Baustelle.`, getan: "Erhalten und zugeordnet.", beweise: "Die Dateien liegen in der App.", fehlt: fertig ? "Nichts." : unklar ? "Der Prüfstand." : "Die Prüfung.", geste: gesteSatz(gesten) } };
}

/** `gehoert(montag, bi)` = ce Kasten est-il celui de la Baustelle ? `S` = ses Schichten de la semaine. */
export function stueckObjekte(K, S, gehoert) {
  if (!K.g) return [];
  const aus = [];
  for (const sorte of STUECK_QUELLEN) {
    if (!istGelesen(K.q, sorte)) continue;
    const l = K.q[sorte].filter((z) => istObj(z) && txt(z.id) && gehoert(z.montag, z.bi)).sort((a, b) => txt(a.am).localeCompare(txt(b.am)) || txt(a.id).localeCompare(txt(b.id)));
    for (const fertig of [false, true]) {
      const t = l.filter((z) => (zu(z) && !!z.datei) === fertig), woche = t.filter((z) => z.montag === K.g.von), andere = t.filter((z) => z.montag !== K.g.von);
      aus.push(...woche.slice(0, EINZELN).map((z) => einzeln(K, sorte, z, S)));
      if (woche.length > EINZELN) aus.push(paket(K, sorte, woche.slice(EINZELN), fertig, false));
      if (andere.length) aus.push(paket(K, sorte, andere, fertig, true));
    }
  }
  return aus;
}
