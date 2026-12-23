// P7-LOHN (23.12.2026) — LE SAMMEL-PDF NE PORTE PAS UNE FREIGABE PÉRIMÉE. Une Freigabe libère un MONTANT (AUDIT L-M8) : quand le Brutto
// du mois a changé depuis, le Lohn-Monat, le Verlauf et le DATEV ne la suivent plus ; le Sammel-PDF l'imprimait encore. Le Brutto vient
// des mêmes briques que l'écran Lohn-Monat. Un mois clos garde ses Freigaben : sa photo fait foi.
import { abschlussRepository } from "../abschluss/repository.js";
import { berechneLohnMonat } from "./logic.js";
import { kategorienJeMaBauer, lohnAusgleichBauer, lohnMonatArgumente } from "./lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "./azkAuszahlungMonat.js";
import { freigabeSchluessel, freigabeVeraltet, lohnZeilenVon } from "./repository.js";
import { sammelFreigegebene } from "./monatsende.js";

/** `{ freigaben, veraltet: [Namen] }` — die Karte ohne die Freigaben, deren Brutto nicht mehr stimmt. */
export function ohneVeraltete({ sd, monat, freigaben = {}, lohnRes }) {
  const aus = { ...freigaben }, veraltet = [];
  for (const ma of sammelFreigegebene({ sd, monat, freigaben })) {
    const k = freigabeSchluessel(monat, ma.id);
    if (!freigabeVeraltet(freigaben[k], lohnZeilenVon(lohnRes, ma.id, ma.name)[0] || null)) continue;
    delete aus[k]; veraltet.push(ma.name);
  }
  return { freigaben: aus, veraltet };
}

export async function frischeFreigaben({ sd, monat, einsaetze, konfig, statusMap = null, ist = {}, befund = null, sonderfaelle = undefined, quellen = {}, freigaben = {} }) {
  if (await abschlussRepository.istGeschlossen(monat)) return { freigaben, veraltet: [] };
  const q = quellen || {}, abschluesse = await abschlussRepository.list();
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege: q.antraege || [], verwaltung: q.verwaltung || null, sd, einsaetze, ist, befund });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen: q.azkEinstellungen || [], azkKorrekturen: q.azkKorrekturen || [], merk: q.merk || {} });
  const teile = { einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer };
  const ausgleichFuer = lohnAusgleichBauer({ abschluesse, altQuellen: { antraege: q.antraege || [], verwaltung: q.verwaltung || null, ...azkAuszahlungFuer.quellen }, ...teile });
  return ohneVeraltete({ sd, monat, freigaben, lohnRes: berechneLohnMonat(lohnMonatArgumente({ ...teile, monat, ausgleichFuer })) });
}
