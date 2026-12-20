// ============================================================
//  12.12 · projekte:soll_lv_gruppen_1212 — jeu de données INVENTÉ, à la forme des 4 projets d'Offenbach :
//  un Los dont le LV est la STRUCTURE de « Sicherungsleistungen 2027 » (positions, unités, quantités et prix du §5 de
//  NACHTRAG-MODELL-1203, tels qu'écrits par scripts/daten/offenbach-projekte-anlegen.mjs @11556a5380), Soll saisi
//  {150: 13750, 100: 8750} comme en prod. Noms, numéros et ids inventés ; aucune donnée lue en prod.
// ============================================================
export const LV_1212 = Object.freeze([
  ["01.01.0010", "h", "Einsatz Sicherungsaufsicht", 26, 13750],
  ["01.01.0020", "ZSS", "Zulage Sicherungsaufsicht, Nebenkosten", 30, 1375],
  ["01.01.0030", "h", "Zulage Sicherungsaufsicht, Nachtarbeit", 4.2, 4250],
  ["01.01.0040", "h", "Zulage Sicherungsaufsicht, Sonntag", 8.95, 1375],
  ["01.01.0050", "h", "Zulage Sicherungsaufsicht, gesetzlicher Feiertag", 26, 687.5],
  ["01.02.0010", "h", "Einsatz Sicherungspersonal", 25, 8750],
  ["01.02.0020", "ZSS", "Zulage Sicherungspersonal, Nebenkosten", 30, 875],
  ["01.02.0030", "h", "Zulage Sicherungspersonal, Nachtarbeit", 4.2, 2500],
  ["01.02.0040", "h", "Zulage Sicherungspersonal, Sonntag", 8.95, 875],
  ["01.02.0050", "h", "Zulage Sicherungspersonal, Feiertag", 25, 437.5],
  ["03.01.0010", "St", "Schutzhaltsignal (Sh2), auf- und abbauen", 10, 50],
  ["03.01.0020", "d", "Schutzhaltsignal (Sh 2), vorhalten und betreiben", 1, 500],
  ["03.01.0030", "St", "Schutzhaltsignal (Sh 2), umsetzen", 1, 100],
  ["03.01.0040", "St", "Schutzhaltsignal (Sh 2), außer/in Betrieb setzen", 4, 50],
  ["03.02.0010", "ZSS", "Zulage Bahnerdungsberechtigter", 20, 250],
  ["03.02.0020", "d", "Erdungsvorrichtung", 15, 250],
  ["03.02.0030", "d", "zusätzliches Erdungsseil einsetzen", 6, 250],
].map(([nr, einheit, text, preis, mengeLV]) => Object.freeze({ nr, kurztext: `[${einheit}] ${text}`, einheit, preis, mengeLV, mengeNT: 0 })));

/** Un projet « Offenbach » inventé (forme de projekteRepository.anlegen + lose + nachtragModell). */
export function projektLv(extra = {}) {
  return {
    id: "p-lv-1212", titel: "BS OFF Musterplatz (erfunden)", kunde: "Kunde Bahn (erfunden)", pnr: "G099999013",
    shareId: "", sap: "", anrs: [], baustellen: ["BS OFF Musterplatz (erfunden)"],
    budget: { gesamt: 732600 }, preise: { "150": 26, "100": 25 }, sollStunden: { "150": 13750, "100": 8750 },
    sollMaterial: [], sollPersonal: "", anforderungen: "", zeitraum: { von: "2026-11-01", bis: "2027-12-31" },
    nachtragModell: true,
    lose: [{ id: "los_G099999013", projektNr: "G099999013", titel: "BS OFF Musterplatz (erfunden)", kurz: "Los 013",
      zeitraum: { von: "2026-11-01", bis: "2027-12-31" }, bestellNr: "", positionen: LV_1212.map((x) => ({ ...x })), abrufe: [], rechnungsSchluessel: [] }],
    ...extra,
  };
}
