// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE SCHWARZES BRETT VU PAR LE MA (AU-01…04, carte « retenu »).
//  Modèle pur sur ce que rend useAnschlaege (state:anschlaege + state:anschlag_lesungen) :
//  chaque Aushang est une carte ; « Gelesen & verstanden » tant que SA signature n'est pas
//  valide ; « erneut lesen » si le fond a changé après sa signature (lesungGueltig, S72).
//  Aucune horloge lue ici (« jetzt » vient de l'écran), aucune écriture.
// ============================================================
import { hatGueltigGelesen, lesungGueltig, ZIELGRUPPE_ALLE } from "../anschlaege/logic.js";
import { autorAnzeige } from "../anschlaege/autorAnzeige.js";
import { BRETT_KANAL_TEXT } from "../anschlaege/brettKanal.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { tagPille, uhrzeit } from "./maGruppeAnsicht.js";

const datum = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
};

/** La teinte du nom de l'auteur, en jetons MA (m1, C.rel-k4) : la Verwaltung en lila, la direction en or. */
// B1-r8 (rollen-inventar-wache) : une TEINTE par rôle d'auteur, pas un droit — table de teintes, aucune décision sur un nom de rôle
const AUTOR_TEINTE = Object.freeze({ verwaltung: "var(--lila)" });
export const autorFarbe = (r) => AUTOR_TEINTE[r] || "var(--mx-gold-tief)";

export function maBrettAnsicht(liste, { lesungen = {}, leserId = null, jetzt = null } = {}) {
  let vorher = null;
  const karten = (Array.isArray(liste) ? liste : []).slice()
    .sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")))
    .map((a) => {
      const tag = jetzt ? tagPille(a.ts, jetzt) : "";
      const neuerTag = !!tag && tag !== vorher;
      if (tag) vorher = tag;
      const signiertAm = leserId ? (((lesungen || {})[a.id] || {})[leserId] || null) : null;
      const gelesen = hatGueltigGelesen(a, lesungen, leserId);
      const fuer = a.zielgruppe === ZIELGRUPPE_ALLE ? "Für: Alle Mitarbeiter" : null;
      const bis = a.gueltigBis ? "gültig bis " + datum(a.gueltigBis) : null;
      return {
        id: a.id, tag: neuerTag ? tag : null, zeit: uhrzeit(a.ts),
        wer: autorAnzeige(a.von, a.vonRolle) || "Disposition", rolle: (a.vonRolle && DROLE_LABEL[a.vonRolle]) || "", farbe: autorFarbe(a.vonRolle),
        titel: a.titel, text: a.text || "", fuer: [fuer, bis].filter(Boolean).join(" · "),
        gelesen, erneut: !!signiertAm && !lesungGueltig(a, signiertAm), knopf: !gelesen,
      };
    });
  return {
    name: BRETT_KANAL_TEXT.titel, untertitel: BRETT_KANAL_TEXT.unter, hinweis: BRETT_KANAL_TEXT.hinweis,
    fuss: BRETT_KANAL_TEXT.fuss, knopf: BRETT_KANAL_TEXT.knopf,
    karten, offen: karten.filter((k) => k.knopf).length,
  };
}
