// ============================================================
//  R34 · 27.10.2026 — DIE BAUSTELLENKONTROLLE, AUF PAPIER ODER IN DER APP.
//
//  Inhaber-Entscheid (27.10.2026, über den Koordinator) : « on doit pouvoir
//  choisir ». Je Bogen wählt der Kontrolleur : „Auf Papier ausfüllen“ (der
//  Standard, das Verhalten bis heute : die Abschnitte 3 bis 8 bleiben leer und
//  werden von Hand geschrieben) oder „In der App ausfüllen“.
//
//  WAS DIE APP DANN ERFASST, entlang der Abschnitte des Original-Bogens :
//    · die Bewertungen der zwei Prüfpunkte mit Kästchen (Abschnitt 3
//      „Sicherungsplan“, Abschnitt 6 „Sicherungsmaßnahme“), auf der Skala
//      des Bogens : „in Ordnung“ / „nicht in Ordnung“ ;
//    · die Tabelle des Abschnitts 4 (Name, Funktion, ELBA ID, gültig /
//      ungültig, Einsatznachweis, Ergebnis), sechs Zeilen auf dem Bogen ;
//    · die Bemerkungen der Abschnitte 2 bis 8, mit dem zweiten Antwortbereich
//      des Abschnitts 7 (Sicherungsposten, `bemerkung_7b`, vorher O8) ;
//    · die Mängel : Beschreibung, Frist, Verantwortlicher, Abschnitt, Fotos
//      (Datei-IDs des bestehenden Dateiwegs, `lib/files.js#saveFile`).
//
//  WO ES LIEGT : im Dokument selbst (`felder`, `tabellen`), wie jede andere
//  Angabe des Bogens. Keine zweite Ablage. Die Felder tragen die Schicht
//  „befund“ (der Kontrolleur STELLT FEST, er plant nicht).
//
//  DAS NACHFÜHREN (Wortlaut 452) baut den Bogen aus dem Plan neu. Ohne
//  `erfassungUebernehmen` hätte es die Erfassung gelöscht — oder, weil der
//  gespeicherte Bogen sich vom Planentwurf unterscheidet, bei jedem Öffnen
//  eine neue Version gezogen. Die Erfassung wandert deshalb unverändert in
//  jeden Entwurf, gegen den verglichen wird.
//
//  Rein : kein Magasin, keine Uhr (die Zeit kommt vom Aufrufer).
// ============================================================

export const ERFASSUNG = Object.freeze({ PAPIER: "papier", APP: "app" });
export const ERFASSUNG_FELD = "erfassung";

export const BEWERTUNG_SKALA = Object.freeze([
  { wert: "in_ordnung", label: "in Ordnung" },
  { wert: "nicht_in_ordnung", label: "nicht in Ordnung" },
]);
const SKALA_WERTE = BEWERTUNG_SKALA.map((s) => s.wert);

/** Die Prüfpunkte mit Kästchen, wie der Bogen sie druckt. */
export const PRUEFPUNKTE = Object.freeze([
  { feld: "bewertung_3", abschnitt: 3, label: "Sicherungsplan" },
  { feld: "bewertung_6", abschnitt: 6, label: "Sicherungsmaßnahme" },
]);

/** Die Bemerkungsfelder, in der Reihenfolge des Bogens. */
export const BEMERKUNGEN = Object.freeze([
  { feld: "bemerkung_2", abschnitt: 2, label: "Bemerkung (2. Kontrollierte Anlage)" },
  { feld: "bemerkung_3", abschnitt: 3, label: "Bemerkung (3. Sicherungsplanung vor Ort)" },
  { feld: "bemerkung_4", abschnitt: 4, label: "Bemerkung (4. Sicherungskräfte und Qualifikationen)" },
  { feld: "bemerkung_5", abschnitt: 5, label: "Bemerkung (5. PSA und Ausrüstung)" },
  { feld: "bemerkung_6", abschnitt: 6, label: "Bemerkung (6. Sicherungsmaßnahmen)" },
  { feld: "bemerkung_7", abschnitt: 7, label: "7. Die Sicherungsaufsicht wurde über folgende Punkte belehrt" },
  { feld: "bemerkung_7b", abschnitt: 7, label: "7. Die Sicherungsposten (namentlich) wurden über folgende Punkte belehrt" },
  { feld: "bemerkung_8", abschnitt: 8, label: "Bemerkung (8. Allgemeine Bemerkungen)" },
]);

/** Die Abschnitte, denen ein Mangel zugeordnet werden kann. */
export const MANGEL_ABSCHNITTE = Object.freeze([2, 3, 4, 5, 6, 7, 8]);

export const KRAEFTE_TABELLE = "sicherungskraefte";
export const MAENGEL_TABELLE = "maengel";
export const KRAEFTE_ZEILEN_AUF_DEM_BOGEN = 6;
export const KRAEFTE_SPALTEN = Object.freeze([
  { feld: "name", label: "Name" },
  { feld: "funktion", label: "Funktion" },
  { feld: "elba", label: "ELBA ID" },
  { feld: "gueltig", label: "gültig / ungültig", werte: ["gültig", "ungültig"] },
  { feld: "einsatznachweis", label: "Einsatznachweis" },
  { feld: "ergebnis", label: "Ergebnis", werte: BEWERTUNG_SKALA.map((s) => s.label) },
]);

const ERFASSUNG_FELDER = [ERFASSUNG_FELD, ...PRUEFPUNKTE.map((p) => p.feld), ...BEMERKUNGEN.map((b) => b.feld)];
const ERFASSUNG_TABELLEN = [KRAEFTE_TABELLE, MAENGEL_TABELLE];

const txt = (v) => String(v == null ? "" : v).trim();
const isoTag = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(txt(v)) ? txt(v) : "");
const feldWert = (dok, name) => {
  const f = dok && dok.felder ? dok.felder[name] : null;
  if (f == null) return "";
  return txt(typeof f === "object" ? f.wert : f);
};

/** „papier“ oder „app“. Ohne Angabe : Papier (das Verhalten bis heute). */
export function erfassungsModus(dok) {
  return feldWert(dok, ERFASSUNG_FELD) === ERFASSUNG.APP ? ERFASSUNG.APP : ERFASSUNG.PAPIER;
}

/** „30.10.2026“ aus „2026-10-30“. */
export const fristText = (iso) => {
  const t = isoTag(iso);
  return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "";
};

/** Die Erfassung, so wie das Formular sie bearbeitet. */
export function erfassungLesen(dok) {
  const tab = (dok && dok.tabellen) || {};
  const bemerkungen = {}, bewertungen = {};
  for (const b of BEMERKUNGEN) bemerkungen[b.feld] = feldWert(dok, b.feld);
  for (const p of PRUEFPUNKTE) bewertungen[p.feld] = SKALA_WERTE.includes(feldWert(dok, p.feld)) ? feldWert(dok, p.feld) : "";
  const kraefte = (Array.isArray(tab[KRAEFTE_TABELLE]) ? tab[KRAEFTE_TABELLE] : [])
    .map((r) => Object.fromEntries(KRAEFTE_SPALTEN.map((s) => [s.feld, txt(r && r[s.feld])])));
  const maengel = (Array.isArray(tab[MAENGEL_TABELLE]) ? tab[MAENGEL_TABELLE] : []).map((m, i) => ({
    id: txt(m && m.id) || `M${i + 1}`,
    abschnitt: MANGEL_ABSCHNITTE.includes(Number(m && m.abschnitt)) ? Number(m.abschnitt) : 8,
    beschreibung: txt(m && m.beschreibung), frist: isoTag(m && m.frist), verantwortlich: txt(m && m.verantwortlich),
    fotos: Array.isArray(m && m.fotos) ? m.fotos.map(txt).filter(Boolean) : [],
  }));
  return { modus: erfassungsModus(dok), bemerkungen, bewertungen, kraefte, maengel };
}

/** Die Sicherungskräfte vorschlagen : aus Anlage A (geplantes Personal),
 *  eine Zeile je Person, nur Name und Funktion — der Rest wird vor Ort
 *  festgestellt. */
export function kraefteVorschlag(dok) {
  const p = dok && dok.tabellen && Array.isArray(dok.tabellen.personal) ? dok.tabellen.personal : [];
  const gesehen = new Set(), out = [];
  for (const r of p) {
    const name = txt(r && r.name);
    if (!name || gesehen.has(name.toLowerCase())) continue;
    gesehen.add(name.toLowerCase());
    out.push({ name, funktion: txt(r.funktion), elba: "", gueltig: "", einsatznachweis: "", ergebnis: "" });
  }
  return out;
}

/** Prüft die Erfassung. `null` oder `{ code, text }`. */
export function erfassungPruefen(e) {
  for (const [i, m] of (e.maengel || []).entries()) {
    if (!txt(m.beschreibung)) return { code: "mangel_ohne_text", text: `Mangel ${i + 1}: Beschreibung fehlt.` };
    if (txt(m.frist) && !isoTag(m.frist)) return { code: "mangel_frist", text: `Mangel ${i + 1}: Frist ist kein Datum.` };
    if (isoTag(m.frist) && !txt(m.verantwortlich)) {
      return { code: "mangel_ohne_verantwortlich", text: `Mangel ${i + 1}: Mit Frist braucht es einen Verantwortlichen.` };
    }
  }
  for (const p of PRUEFPUNKTE) {
    const w = txt(e.bewertungen && e.bewertungen[p.feld]);
    if (w && !SKALA_WERTE.includes(w)) return { code: "bewertung", text: `${p.label}: unbekannte Bewertung.` };
  }
  return null;
}

/**
 *  Der Bogen mit dieser Erfassung. Leere Angaben werden ENTFERNT (ein
 *  geleertes Feld ist kein Befund). `stempel` : `{ am, von }`.
 */
export function erfassungAnwenden(dok, e, stempel = {}) {
  const felder = { ...((dok && dok.felder) || {}) };
  const tabellen = { ...((dok && dok.tabellen) || {}) };
  const setze = (name, wert) => {
    const w = txt(wert);
    if (!w) { delete felder[name]; return; }
    const alt = felder[name];
    if (alt && typeof alt === "object" && txt(alt.wert) === w) return;   // unverändert : alter Stempel bleibt
    felder[name] = { wert: w, schicht: "befund", herkunft: "kontrolleur",
      ...(stempel.am ? { am: stempel.am } : {}), ...(stempel.von ? { von: stempel.von } : {}) };
  };
  setze(ERFASSUNG_FELD, e.modus === ERFASSUNG.APP ? ERFASSUNG.APP : ERFASSUNG.PAPIER);
  for (const b of BEMERKUNGEN) setze(b.feld, e.bemerkungen && e.bemerkungen[b.feld]);
  for (const p of PRUEFPUNKTE) setze(p.feld, e.bewertungen && e.bewertungen[p.feld]);
  const kraefte = (e.kraefte || [])
    .map((r) => Object.fromEntries(KRAEFTE_SPALTEN.map((s) => [s.feld, txt(r && r[s.feld])])))
    .filter((r) => Object.values(r).some(Boolean));
  if (kraefte.length) tabellen[KRAEFTE_TABELLE] = kraefte; else delete tabellen[KRAEFTE_TABELLE];
  const maengel = (e.maengel || []).filter((m) => txt(m.beschreibung)).map((m, i) => ({
    id: txt(m.id) || `M${i + 1}`, nr: i + 1,
    abschnitt: MANGEL_ABSCHNITTE.includes(Number(m.abschnitt)) ? Number(m.abschnitt) : 8,
    beschreibung: txt(m.beschreibung), frist: isoTag(m.frist) || null, verantwortlich: txt(m.verantwortlich) || null,
    fotos: (m.fotos || []).map(txt).filter(Boolean),
  }));
  if (maengel.length) tabellen[MAENGEL_TABELLE] = maengel; else delete tabellen[MAENGEL_TABELLE];
  return { ...dok, felder, tabellen };
}

/**
 *  Wortlaut 452 — der Planentwurf, MIT der Erfassung des gespeicherten
 *  Bogens. So verliert das Nachführen nichts, und eine Erfassung allein ist
 *  kein Unterschied zum Plan (keine Version beim Öffnen).
 */
export function erfassungUebernehmen(entwurf, dok) {
  if (!entwurf || !dok) return entwurf;
  const felder = { ...(entwurf.felder || {}) };
  const tabellen = { ...(entwurf.tabellen || {}) };
  // In der Reihenfolge des GESPEICHERTEN Bogens : der Abgleich vergleicht
  // die Inhalte als JSON, und eine andere Schlüsselfolge wäre ein Unterschied
  // ohne Änderung — also eine Version beim bloßen Öffnen.
  for (const n of ERFASSUNG_FELDER) delete felder[n];
  for (const n of Object.keys(dok.felder || {})) if (ERFASSUNG_FELDER.includes(n) && dok.felder[n] != null) felder[n] = dok.felder[n];
  for (const t of ERFASSUNG_TABELLEN) delete tabellen[t];
  for (const t of Object.keys(dok.tabellen || {})) if (ERFASSUNG_TABELLEN.includes(t) && Array.isArray(dok.tabellen[t])) tabellen[t] = dok.tabellen[t];
  return { ...entwurf, felder, tabellen };
}

/** Die Zeile eines Mangels, wie sie auf dem Bogen steht. */
export function mangelText(m) {
  const teile = [];
  if (m.frist) teile.push(`Frist ${fristText(m.frist)}`);
  if (m.verantwortlich) teile.push(`verantwortlich: ${m.verantwortlich}`);
  const n = Array.isArray(m.fotos) ? m.fotos.length : 0;
  if (n) teile.push(n === 1 ? "1 Foto" : `${n} Fotos`);
  return `Mangel ${m.nr || ""}: ${m.beschreibung}${teile.length ? ` (${teile.join(", ")})` : ""}`.replace("Mangel : ", "Mangel: ");
}

/** Der Text einer Bemerkung auf dem Bogen : die Bemerkung, dann die Mängel
 *  ihres Abschnitts (im Abschnitt 7 beim ersten Antwortbereich). */
export function bemerkungAufDemBogen(dok, feld) {
  const e = erfassungLesen(dok);
  const b = BEMERKUNGEN.find((x) => x.feld === feld);
  if (!b) return "";
  const maengel = feld === "bemerkung_7b" ? [] : (dok && dok.tabellen && Array.isArray(dok.tabellen[MAENGEL_TABELLE])
    ? dok.tabellen[MAENGEL_TABELLE] : []).filter((m) => Number(m.abschnitt) === b.abschnitt);
  return [e.bemerkungen[feld], ...maengel.map(mangelText)].filter(Boolean).join(" · ");
}

/**
 *  Die Mängel mit Frist, als Aufträge an das Nichtkonformitäten-Register
 *  (`herkunft: "kontrolle"`). `herkunftRef` ist je Mangel eindeutig : das
 *  Register erkennt einen zweiten Lauf (`schon_erfasst`), die Maßnahme ihr
 *  `clientRequestId`. Kein Mangel ohne Frist : er bleibt auf dem Bogen.
 */
export function maengelFuerNk(dok, { baustelle = "" } = {}) {
  const tab = dok && dok.tabellen && Array.isArray(dok.tabellen[MAENGEL_TABELLE]) ? dok.tabellen[MAENGEL_TABELLE] : [];
  const ort = txt(baustelle) || feldWert(dok, "baustelle") || txt(dok && dok.baustelle);
  return tab.filter((m) => m && isoTag(m.frist) && txt(m.verantwortlich)).map((m) => ({
    erfassen: {
      herkunft: "kontrolle", herkunftRef: `${dok.id}#${m.id}`,
      ziel: { art: "baustelle", id: ort || txt(dok.baustelle) || dok.id, bezeichnung: ort || null },
      titel: `Kontrolle: ${m.beschreibung}`.slice(0, 160),
      beschreibung: [m.beschreibung, `Abschnitt ${m.abschnitt}`, `Bogen ${dok.id} (Version ${dok.version || 1})`,
        Array.isArray(m.fotos) && m.fotos.length ? `Fotos: ${m.fotos.join(", ")}` : ""].filter(Boolean).join("\n"),
    },
    massnahme: { art: "korrektur", text: m.beschreibung, verantwortlich: m.verantwortlich, frist: m.frist,
      clientRequestId: `${dok.id}#${m.id}` },
  }));
}

/** Die Vorlage, für die die Erfassung gilt (= `KONTROLLE_VORLAGE_ID`,
 *  lib/kontrolle.js ; hier als Wert, damit die Tür des Magasins keinen
 *  Kreis über lib/kontrolle.js zieht — der Test vergleicht beide). */
export const ERFASSUNG_VORLAGE = "JOS-QM-FB-IBK-001";
