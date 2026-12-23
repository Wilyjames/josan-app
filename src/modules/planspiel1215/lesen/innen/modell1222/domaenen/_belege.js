// C2-PS-INNEN-W3 · 22.12.2026 — H.4 : une pièce reçue, dans la pièce du bâtiment où elle arrive, avec ses étapes : erhalten → zugeordnet → geprüft →
// angenommen (CONTRAT-INNEN-1222). PUR. Source : belege { zeilen, fehlt, statusFehlt } (host/innenW3Belege1222.js).
import { txt, liste, isoTag, deDatum, tageBis, objekt, bedingung } from "./_w3.js";
import { freiText } from "./_hilfeW2.js";

/** Le mot de chaque catégorie : une, plusieurs. */
const WORT = Object.freeze({ au: ["Nachweis zur Abwesenheit", "Nachweise zur Abwesenheit"], ma_dokument: ["Nachweis", "Nachweise der Mitarbeiter"], rechnung: ["Rechnungsdatei", "Rechnungsdateien"], ausgangsdokument: ["Dokument zur Unterschrift", "Dokumente zur Unterschrift"],
  systemerzeugt: ["Dokument aus der App", "Dokumente aus der App"], dokumentation: ["Dokumentation", "Dokumentationen"], anschlag: ["Aushang", "Aushänge"] });
const WER = Object.freeze({ au: "Verwaltung", ma_dokument: "Verwaltung", rechnung: "Statistik und Rechnung", ausgangsdokument: "Teamleitung", systemerzeugt: "Teamleitung", dokumentation: "Teamleitung" });
/** Autant de pièces en attente montrées une à une, par catégorie ; les autres sont comptées dans un seul paquet, jamais tues. */
export const EINZELN = 12;

const fertig = (z, tag) => (z.luecke ? false : z.aushang ? !!(z.frist && tag && isoTag(z.frist) < tag) || z.stand === "archiviert" : z.urteil === "ja" || z.urteil === "nein" || z.stand === "archiviert" || (z.urteil == null && z.stand === "bearbeitet"));

/** Une pièce. `raeume` = { neu, pruefung, fertig } → l'id de la pièce du bâtiment. */
export function belegObjekt(k, z, raeume) {
  const [wort] = WORT[z.kategorie], zu = fertig(z, k.tag), ohneDatei = !z.datei && !z.freigegeben, geprueft = z.urteil === "ja" || z.urteil === "nein" || z.stand === "bearbeitet" || z.stand === "archiviert" ? true : z.stand == null ? null : false;
  const wer = z.person ? k.wer(z.person) : null, von = k.buero ? txt(z.von) : "", seit = tageBis(z.am, k.tag), inArbeit = z.stand === "in_bearbeitung" || z.wartet === "unterschrift" || (geprueft && !zu);
  const angenommen = z.urteil == null ? null : bedingung("angenommen", "Angenommen", z.urteil === "ja" ? true : false);
  const stand = z.aushang ? (zu ? "Aushang beendet" : "Hängt aus") : z.luecke ? [z.luecke, ohneDatei && "die Datei fehlt"].filter(Boolean).join(", ") : ohneDatei ? "Die Datei fehlt" : z.urteil === "nein" ? "Abgelehnt" : z.urteil === "ja" ? "Angenommen" : z.wartet === "unterschrift" ? "Gesendet, Unterschrift fehlt" : zu ? "Geprüft"
    : z.zugeordnet === false ? "Erhalten, noch nicht zugeordnet" : geprueft ? "Geprüft, Annahme fehlt" : z.stand === "in_bearbeitung" ? "Wird geprüft" : z.stand == null ? "Erhalten, Prüfstand nicht gelesen" : "Erhalten, Prüfung fehlt";
  const g = z.kategorie === "au" ? k.geste("pruefen", "Nachweis prüfen", "abwesenheiten", { bereich: "abwesenheit" }) : z.kategorie === "ma_dokument" ? k.geste("pruefen", "Nachweis prüfen", "dokumente", { bereich: "verwaltung" }) : k.geste("pruefen", "Datei prüfen", "datencenter", { bereich: "dateien" });
  const ansehen = k.geste("ansehen", "Datei ansehen", "datencenter") || (z.kategorie === "au" ? k.geste("ansehen", "Nachweis ansehen", "abwesenheiten") : z.kategorie === "ma_dokument" ? k.geste("ansehen", "Nachweis ansehen", "dokumente") : null);   // chaque pièce reçue a son lien, close ou non
  return objekt({
    id: `beleg:${txt(z.id)}`, art: z.kategorie === "au" || z.kategorie === "rechnung" ? "beleg" : "dokument", name: [z.zurueck ? "Unterschriebenes Dokument zurück" : wort, txt(z.titel), wer || txt(z.baustelle)].filter(Boolean).join(" – "),
    stufe: zu ? (z.aushang && !(z.frist && k.tag && isoTag(z.frist) < k.tag) ? raeume.neu : raeume.fertig) : inArbeit ? raeume.pruefung : raeume.neu,
    zustand: z.aushang || (zu && !ohneDatei) ? "ok" : !ohneDatei && z.stand == null && z.urteil == null ? "ohne" : "offen",
    grund: [stand, z.freigegeben && "Datei im Speicher freigegeben", !zu && !z.aushang && seit > 0 && `seit ${seit === 1 ? "1 Tag" : `${seit} Tagen`}`], verantwortlich: zu || z.aushang ? null : WER[z.kategorie], frist: z.aushang ? z.frist : null,
    links: [z.person && `mitarbeiter:${z.person}`, z.baustelle && k.bau(z.baustelle), z.bezug],
    bedingungen: [bedingung("erhalten", k.buero && freiText(z.dateiname) ? `Datei erhalten: ${freiText(z.dateiname)}` : "Datei erhalten", !ohneDatei), ...(z.aushang ? [] : [z.zugeordnet == null ? null : bedingung("zugeordnet", "Zugeordnet", z.zugeordnet), bedingung("geprueft", "Geprüft", geprueft), angenommen])],
    fuenf: { geplant: z.aushang && deDatum(z.frist) ? `Gültig bis ${deDatum(z.frist)}` : wort, getan: deDatum(z.am) ? `Erhalten am ${deDatum(z.am)}${von ? ` von ${von}` : ""}` : null, beweise: z.freigegeben ? "Datei lag vor" : z.datei ? "Datei liegt vor" : null,
      fehlt: z.luecke ? "Eintrag im Rechnungsausgang" : ohneDatei ? "Datei" : zu || z.aushang ? "Nichts" : z.zugeordnet === false ? "Zuordnung" : z.wartet === "unterschrift" ? "Unterschrift" : geprueft ? "Annahme" : z.stand == null && z.urteil == null ? null : "Prüfung" },
    gesten: zu || z.aushang ? [ansehen] : [g || ansehen],
  });
}

/** Plusieurs pièces comptées ensemble. */
function paket(k, kat, l, stufe, zu) {
  const alt = l.map((z) => isoTag(z.am)).filter(Boolean).sort()[0], w = WORT[kat][1], neu = zu ? null : tageBis(alt, k.tag);
  return objekt({ id: `belege:${kat}:${zu ? "fertig" : "weitere"}`, art: kat === "au" || kat === "rechnung" ? "beleg" : "dokument", name: `${l.length} ${zu ? "" : "weitere "}${w}`, stufe, zustand: zu ? "ok" : "offen",
    grund: zu ? (kat === "anschlag" ? "Aushang beendet" : "Bearbeitung abgeschlossen") : ["Warten auf Prüfung", neu > 0 && `die älteste seit ${neu === 1 ? "1 Tag" : `${neu} Tagen`}`], verantwortlich: zu ? null : WER[kat] || null,
    fuenf: { geplant: w, getan: alt ? `Erhalten seit ${deDatum(alt)}` : null, fehlt: zu ? "Nichts" : "Prüfung" }, gesten: zu ? [] : [k.geste("alle", "Alle Dateien ansehen", "datencenter")] });
}

/**
 * Les pièces d'un bâtiment : en attente une à une (les plus anciennes d'abord), closes de la semaine montrée une à une, le reste compté.
 * `nimm(z)` écarte ce que le bâtiment montre déjà autrement ; `mit(z)` y ajoute ce que lui seul sait (`luecke` = ce qui manque encore ailleurs).
 */
export function belegObjekte(k, raeume, { nimm = () => true, mit = (z) => z } = {}) {
  const B = k.lies("belege", "objekt");
  if (!B) return [];
  for (const f of liste(B.fehlt)) if (WORT[f]) k.fehlt(WORT[f][1]);
  if (B.statusFehlt === true) k.fehlt("Prüfstand der Dateien");
  const inWoche = (z) => { const t = isoTag(z.am); return !!t && !!k.woche && t >= k.woche.von && t <= k.woche.bis; };
  const Z = liste(B.zeilen).filter((z) => z && txt(z.id) && WORT[z.kategorie] && (z.person ? k.sieht(z.person) : k.buero || z.aushang === true) && nimm(z)).map(mit), aus = [];
  for (const kat of Object.keys(WORT)) {
    const l = Z.filter((z) => z.kategorie === kat).sort((a, b) => (isoTag(a.am) || "9999").localeCompare(isoTag(b.am) || "9999") || txt(a.id).localeCompare(txt(b.id)));
    const offen = l.filter((z) => !fertig(z, k.tag)), zu = l.filter((z) => fertig(z, k.tag)), alte = zu.filter((z) => !inWoche(z));
    aus.push(...offen.slice(0, EINZELN).map((z) => belegObjekt(k, z, raeume)), ...zu.filter(inWoche).map((z) => belegObjekt(k, z, raeume)));
    if (offen.length > EINZELN) aus.push(paket(k, kat, offen.slice(EINZELN), raeume.neu, false));
    if (alte.length) aus.push(paket(k, kat, alte, raeume.fertig, true));
  }
  return aus;
}
