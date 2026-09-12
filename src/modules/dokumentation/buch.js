// ============================================================
//  DOKUMENTATION — LE LIVRE DE BORD (pur : aucune I/O, aucun React).
//
//  ORDRE DE WILFRID (12.09.2026, Wortlaut 195) : « je ne veux pas la
//  documentation de ce qui a été changé, je veux la documentation de la vie
//  de l'app… pour le Einsatzleitung je veux la documentation de tout ce qui
//  s'est fait au chantier avec tout ce qui a été planifié… » — puis, sur les
//  quinze décisions du concept (Wortlaut 197) : « on suit tes
//  recommandations ».
//
//  CE FICHIER EST LE SQUELETTE COMMUN (concept, chapitre 3). Chaque Abteilung
//  construit un `Buch` (buecher/<abteilung>.js, pur) à partir de ce que son
//  lecteur a lu (leser/<abteilung>.js, I/O) ; `buchZuDokument` en fait LE
//  document — le modèle de `lib/export/dokument.js`, que l'écran lit et que
//  le moteur PDF dessine. Rien ne se calcule deux fois (clause 191).
//
//  LE LIVRE, EN HUIT PARTIES :
//   1. Kopf (meta) : Abteilung, Zeitraum, erstellt von, Rolle, Datenstand,
//      Nummer, Version, Stand (vorläufig / endgültig).
//   2. Auf einen Blick : les Kennzahlen (Soll, Ist, Abweichung, Eröffnung /
//      Schluss).
//   3. Auffälligkeiten : ce qui demande une action (regeln.js).
//   4. Die Chronik : un Abschnitt par OBJET du métier, avec ses tables et
//      ses paragraphes.
//   5. Offene Posten am Ende des Zeitraums.
//   6. Korrekturen und Rücknahmen im Zeitraum.
//   7. Anlagen (les pièces, nommées et numérotées).
//   8. Anhang (sur demande) : le Vorgangsprotokoll — le Verlauf.
//
//  LE VIDE SE DIT : une partie sans fait le dit en une phrase ; une colonne
//  vide sur toute la liste est NOMMÉE (tabelleAus) ; un livre sans rien du
//  tout porte LEER_TEXT. Un document qui rend « — » partout a l'air complet,
//  et il est vide.
// ============================================================
import { clean } from "../../lib/format.js";
import { neuesDokument, kpiBlock, textBlock, abschnittBlock, tabelleBlock } from "../../lib/export/dokument.js";
import {
  tabelleAus, tagLabel, tagVon, PERIODE_LABEL, dokuDateiname, LEER_TEXT,
  VERLAUF_SPALTEN, VERLAUF_JAHR_SPALTEN, verlaufZeile, verlaufZusammenfassung, JAHR_HINWEIS,
} from "./logic.js";

/** Un livre vide, à remplir par le constructeur d'une Abteilung. */
export function neuesBuch({ abteilungId, spanne, stufe = null } = {}) {
  return {
    abteilungId: clean(abteilungId),
    stufe: stufe || (spanne && spanne.art) || "tag",
    kennzahlen: [],        // [{ label, wert, sub? }]
    hinweise: [],          // [text] — les règles de lecture, en tête
    eroeffnung: [],        // [{ posten, anfang, ende }] — état au début et à la fin
    auffaelligkeiten: [],  // regeln.js#auffaelligkeit
    objekte: [],           // [{ art, id, titel, untertitel, bloecke:[block], anker? }]
    offen: [],             // [{ was, objekt, seit, wer }]
    korrekturen: [],       // [{ datum, zeit, wer, aktion, was, grund }]
    anlagen: [],           // [{ name, art, datum, wer, dateiId, objekt }]
    verlauf: { eintraege: [], ausArchiv: 0 },
    maskieren: [],
    warnungen: [],         // colonnes vides nommées, collectées par `tabelle`
    leer: false,           // vrai quand la période n'a rien vu
  };
}

// ------------------------------------------------------------
//  LES BRIQUES DES CONSTRUCTEURS — un objet, une table, un paragraphe.
// ------------------------------------------------------------
/** Un OBJET de la chronique (une Baustelle, un Fahrzeug, un Artikel, …). */
export function objekt({ art, id, titel, untertitel = "", bloecke = [] } = {}) {
  return { art: clean(art), id: clean(id) || clean(titel), titel: clean(titel) || "—",
    untertitel: clean(untertitel), bloecke: (bloecke || []).filter(Boolean) };
}

/** Une table à partir d'objets bruts — la projection de `tabelleAus`, et la
 *  colonne vide collectée dans le livre pour être nommée. */
export function tabelle(buch, { titel = "", spalten = [], objekte = [], akzent = null, summe = null } = {}) {
  const t = tabelleAus({ titel, spalten, objekte, akzent });
  if (t.leereSpalten.length && buch) buch.warnungen.push(`${titel || "Tabelle"}: ${t.leereSpalten.join(", ")}`);
  if (summe && t.block) t.block.summe = summe.map((c) => (c == null ? "" : String(c)));
  return t.block;
}

/** Une table « Posten · Wert », pour les résumés d'un objet. */
export function postenTabelle(titel, posten = []) {
  return tabelleBlock({
    titel, kopf: ["Posten", "Wert"],
    zeilen: (posten || []).filter(Boolean).map(([k, v]) => [clean(k), v == null || v === "" ? "—" : String(v)]),
    ausrichtung: ["l", "l"],
  });
}

/** Un paragraphe narratif (les Umplanungen d'un jour, une remarque). */
export const absatz = (text) => textBlock(text, "absatz");

/** Un sous-titre (ebene 2) dans un objet — par exemple un jour de chantier. */
export const untertitel = (titel, sub = "") => abschnittBlock({ titel, untertitel: sub, ebene: 2 });

// ------------------------------------------------------------
//  LE DOCUMENT.
// ------------------------------------------------------------
const AUFF_SPALTEN = [["Datum", "tag", "datum"], ["Regel", "regel"], ["Objekt", "objekt"],
  ["Seit", "seit", "datum"], ["Hinweis", "text"]];
const OFFEN_SPALTEN = [["Was", "was"], ["Objekt", "objekt"], ["Seit", "seit", "datum"], ["Wer", "wer"]];
const KORR_SPALTEN = [["Datum", "datum", "datum"], ["Zeit", "ts", "zeit"], ["Wer", "wer"],
  ["Aktion", "aktion"], ["Was", "was"], ["Grund", "grund"]];
const ANLAGEN_SPALTEN = [["Nr.", "nr"], ["Datei", "name"], ["Art", "art"], ["Datum", "datum", "datum"],
  ["Hinterlegt von", "wer"], ["Objekt", "objekt"]];
const EROEFFNUNG_SPALTEN = [["Posten", "posten"], ["Am Anfang", "anfang"], ["Am Ende", "ende"]];

/** Le mot du Stand : avant la clôture du mois la pièce est « vorläufig ». */
export const STAND_TEXT = { vorlaeufig: "vorläufig", endgueltig: "endgültig" };

/**
 *  Le livre → le document.
 *
 *  @param buch          neuesBuch(...) rempli
 *  @param abteilung     entrée d'ABTEILUNGEN (id, label)
 *  @param spanne        periodeSpanne(...)
 *  @param erstelltVon   { name, rolle }
 *  @param nummer        la Nummer de la pièce (DOK-…), ou null avant l'archivage
 *  @param version       1, 2, … (l'archive la donne)
 *  @param stand         "vorlaeufig" | "endgueltig"
 *  @param datenstand    l'instant du dernier acte de la période (ISO), ou ""
 *  @param optionen      { mitVerlauf:false, variante:null|"kunde", fokus:null }
 *  @param aktionName    (code) => libellé, injecté (six langues, sans React)
 *  @param dateiNamen    { id → nom } des pièces du journal
 */
export function buchZuDokument(buch, { abteilung, spanne, erstelltVon = null, nummer = null,
  version = null, stand = "vorlaeufig", datenstand = "", optionen = {},
  aktionName = (c) => c, dateiNamen = {} } = {}) {
  if (!buch) throw new Error("Buch fehlt");
  if (!abteilung) throw new Error("Abteilung fehlt");
  if (!spanne) throw new Error("Zeitraum fehlt");
  const opt = { mitVerlauf: false, variante: null, fokus: null, ...(optionen || {}) };
  const kunde = opt.variante === "kunde";
  const bloecke = [];
  const namen = [...new Set((buch.maskieren || []).map(clean).filter(Boolean))];

  // 2. Auf einen Blick
  const kpis = (buch.kennzahlen || []).filter((k) => k && k.label)
    .map((k) => ({ label: String(k.label), wert: String(k.wert == null ? "—" : k.wert), sub: k.sub || "" }));
  if (kpis.length) bloecke.push(kpiBlock(kpis));
  if (buch.leer) bloecke.push(textBlock(LEER_TEXT, "hinweis"));
  for (const h of (buch.hinweise || []).filter(Boolean)) bloecke.push(textBlock(h, "hinweis"));
  // ============================================================
  //  12.09.2026, ORDRE DE WILFRID — LA RÈGLE NE SORT PAS DANS LA PIÈCE.
  //  « Sur la documentation de l'Einsatzleitung, ça ne doit pas sortir sur le
  //  document PDF ou sur un commentaire que tu as pris le nom dans la colonne
  //  "abgerechnet als". » Le document nomme les hommes, un point ; il
  //  n'explique pas d'où vient le nom, ne cite pas la colonne, ne compte pas
  //  les remplacements. La règle reste entière dans le code et dans ce
  //  commentaire, qui ne voyage pas.
  // ============================================================
  if (buch.eroeffnung && buch.eroeffnung.length) {
    const t = tabelleAus({ titel: "Eröffnung und Schluss", spalten: EROEFFNUNG_SPALTEN, objekte: buch.eroeffnung });
    bloecke.push(t.block);
  }

  // 3. Auffälligkeiten — pas pour le client (décision ④ : rien d'interne)
  if (!kunde) {
    bloecke.push(abschnittBlock({ titel: "Auffälligkeiten", anker: "auffaelligkeiten",
      untertitel: "Was eine Handlung verlangt — nach den Regeln und Schwellen der Geschäftsführung." }));
    const auff = (buch.auffaelligkeiten || []).filter(Boolean)
      .slice().sort((a, b) => String(a.tag).localeCompare(String(b.tag)) || String(a.objekt).localeCompare(String(b.objekt)));
    if (auff.length) bloecke.push(tabelleAus({ titel: "", spalten: AUFF_SPALTEN, objekte: auff }).block);
    else bloecke.push(textBlock("Keine Auffälligkeiten in diesem Zeitraum.", "normal"));
  }

  // 4. Die Chronik — un Abschnitt par objet
  const objekte = (buch.objekte || []).filter(Boolean);
  for (const [i, o] of objekte.entries()) {
    bloecke.push(abschnittBlock({ titel: o.titel, untertitel: o.untertitel, ebene: 1,
      anker: o.anker || `${clean(o.art) || "objekt"}-${i + 1}` }));
    for (const b of (o.bloecke || []).filter(Boolean)) bloecke.push(b);
  }
  if (!objekte.length && !buch.leer)
    bloecke.push(textBlock("In diesem Zeitraum gibt es in dieser Abteilung kein Objekt mit Vorgängen.", "hinweis"));

  if (!kunde) {
    // 5. Offene Posten
    bloecke.push(abschnittBlock({ titel: "Offene Posten am Ende des Zeitraums", anker: "offen" }));
    const offen = (buch.offen || []).filter(Boolean);
    if (offen.length) bloecke.push(tabelleAus({ titel: "", spalten: OFFEN_SPALTEN, objekte: offen }).block);
    else bloecke.push(textBlock("Am Ende des Zeitraums ist nichts offen.", "normal"));

    // 6. Korrekturen
    bloecke.push(abschnittBlock({ titel: "Korrekturen und Rücknahmen im Zeitraum", anker: "korrekturen",
      untertitel: "Stornos, Widerrufe, Wiederherstellungen, Korrekturen — die einzigen Vorgänge, die Vergangenes umschreiben." }));
    const korr = (buch.korrekturen || []).filter(Boolean);
    if (korr.length) bloecke.push(tabelleAus({ titel: "", spalten: KORR_SPALTEN, objekte: korr }).block);
    else bloecke.push(textBlock("Keine Korrekturen in diesem Zeitraum.", "normal"));
  }

  // 7. Anlagen
  const anlagen = (buch.anlagen || []).filter(Boolean).map((a, i) => ({ ...a, nr: String(i + 1) }));
  if (anlagen.length || !kunde) {
    bloecke.push(abschnittBlock({ titel: "Anlagen", anker: "anlagen",
      untertitel: anlagen.length
        ? "Die Belege dieses Zeitraums, nummeriert wie im Archiv „Dokumentation mit Belegen“."
        : "" }));
    if (anlagen.length) bloecke.push(tabelleAus({ titel: "", spalten: ANLAGEN_SPALTEN, objekte: anlagen }).block);
    else bloecke.push(textBlock("Keine Belege in diesem Zeitraum.", "normal"));
  }

  // 8. Anhang : le Vorgangsprotokoll (sur demande — décision ⑨)
  const eintraege = ((buch.verlauf && buch.verlauf.eintraege) || []).filter(Boolean)
    .slice().sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  const ausArchiv = Math.max(0, Number((buch.verlauf && buch.verlauf.ausArchiv) || 0));
  if (opt.mitVerlauf && !kunde) {
    const istJahr = spanne.art === "jahr";
    bloecke.push(abschnittBlock({ titel: "Anhang: Vorgangsprotokoll", anker: "vorgangsprotokoll",
      untertitel: istJahr ? JAHR_HINWEIS
        : "Jeder Vorgang des Verlaufs mit Person, Zeit, Grund und Belegen — die Beweisführung der Chronik." }));
    const jz = istJahr
      ? tabelleAus({ titel: "", spalten: VERLAUF_JAHR_SPALTEN,
        objekte: verlaufZusammenfassung(eintraege, { aktionName }) })
      : tabelleAus({ titel: "", spalten: VERLAUF_SPALTEN,
        objekte: eintraege.map((e) => verlaufZeile(e, { aktionName, dateiNamen, maskieren: namen })) });
    bloecke.push(jz.block);
    if (ausArchiv > 0)
      bloecke.push(textBlock(`${ausArchiv} der Vorgänge stammen aus dem Verlaufs-Archiv: das laufende `
        + "Verlaufsbuch hält nur die letzten 500 Einträge, ältere werden archiviert. Beide Quellen sind "
        + "zusammengeführt und doppelte Einträge nur einmal gezählt.", "hinweis"));
  }

  // Les colonnes vides, nommées en tête — la leçon du garde-fou qui cache le manque.
  const warnungen = [...new Set((buch.warnungen || []).filter(Boolean))];
  if (warnungen.length)
    bloecke.splice(kpis.length ? 1 : 0, 0,
      textBlock("Spalten ohne jeden Inhalt in diesem Zeitraum — " + warnungen.join(" | "), "hinweis"));

  const meta = [
    ["Abteilung", abteilung.label],
    ["Zeitraum", `${tagLabel(spanne.von)} – ${tagLabel(spanne.bis)}`],
    ["Erstellt von", erstelltVon ? clean(erstelltVon.name) || "—" : "—"],
    ["Rolle", erstelltVon ? clean(erstelltVon.rolle) || "—" : "—"],
    ["Datenstand", datenstand ? `${tagLabel(tagVon(datenstand))} ${uhrzeit(datenstand)}`.trim() : "—"],
    ["Stand", STAND_TEXT[stand] || STAND_TEXT.vorlaeufig],
  ];
  if (nummer) meta.push(["Nummer", String(nummer)]);
  if (version) meta.push(["Version", String(version)]);
  if (opt.fokus && opt.fokus.label) meta.push(["Fokus", String(opt.fokus.label)]);

  const titel = kunde ? `Bautagebuch — ${abteilung.label}` : `Dokumentation — ${abteilung.label}`;
  return neuesDokument({
    titel,
    untertitel: `${PERIODE_LABEL[spanne.art] || spanne.art}: ${spanne.label || spanne.schluessel}`
      + (kunde ? " · für den Auftraggeber" : ""),
    meta,
    bloecke,
    querformat: true,
    dateiname: dokuDateiname({ abteilungId: abteilung.id, spanne, variante: opt.variante,
      fokus: opt.fokus && opt.fokus.label }),
  });
}

/** `HH:MM` d'un ISO, ou "" — sans dépendre de la langue de l'écran. */
function uhrzeit(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Compte les lignes de toutes les tables de la chronique (les objets), pour
 *  les Kennzahlen et le banc. */
export function chronikZeilen(buch) {
  let n = 0;
  for (const o of (buch && buch.objekte) || [])
    for (const b of (o && o.bloecke) || []) if (b && b.typ === "tabelle") n += (b.zeilen || []).length;
  return n;
}

/** L'empreinte d'un document — FNV-1a 32 bits sur sa forme sérialisée, sans
 *  l'instant de création (deux générations du MÊME contenu ont la même
 *  empreinte, c'est ce qui permet de dire « rien n'a changé »). */
export function fingerprint(dok) {
  const kopie = dok && typeof dok === "object" ? { ...dok, erstelltAm: undefined } : dok;
  const s = JSON.stringify(kopie);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** Ce qui a changé entre deux versions : les tables dont le nombre de lignes
 *  diffère, et les Abschnitte apparus ou disparus — dit en phrases, pour la
 *  version suivante d'une pièce (décision ⑮). */
export function versionsUnterschied(alt, neu) {
  const zaehle = (dok) => {
    const out = new Map();
    let abschnitt = "";
    for (const b of (dok && dok.bloecke) || []) {
      if (!b) continue;
      if (b.typ === "abschnitt" && b.ebene === 1) { abschnitt = b.titel; if (!out.has(abschnitt)) out.set(abschnitt, 0); }
      if (b.typ === "tabelle") out.set(abschnitt, (out.get(abschnitt) || 0) + (b.zeilen || []).length);
    }
    return out;
  };
  const a = zaehle(alt), n = zaehle(neu);
  const saetze = [];
  for (const [k, v] of n) {
    if (!a.has(k)) saetze.push(`Neu: ${k || "Kopf"} (${v} Zeilen)`);
    else if (a.get(k) !== v) saetze.push(`${k || "Kopf"}: ${a.get(k)} → ${v} Zeilen`);
  }
  for (const k of a.keys()) if (!n.has(k)) saetze.push(`Entfallen: ${k || "Kopf"}`);
  if (!saetze.length && fingerprint(alt) !== fingerprint(neu)) saetze.push("Inhalt geändert, gleiche Gliederung");
  return saetze;
}
