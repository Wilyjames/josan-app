// ============================================================
//  M1.ba-01 · 12.11.2026 — T42 · « Anreise am Vorabend / Abreise am Folgetag » et
//  « Als Unterkunft anlegen » depuis l'offre retenue (travail/concepts/T42.md).
//
//  Constat sur la 33a @bcf6e6d236 : le calcul des nuits (`naechteRechnen`, entscheidung.js:377)
//  sait compter l'arrivée la veille et le départ le lendemain, et l'écran lisait
//  `f.anreiseVorabend` / `f.abreiseFolgetag` (UnterkunftEntscheidung.jsx:1127) — mais
//  AUCUNE case ne les posait, et le dossier (`entscheidungFuerMitarbeiter`) ne les recevait
//  pas : le prix par nuit comptait n+1 nuits, le dossier n. Ici : les deux faits se lisent
//  UNE fois (le cas, sinon l'offre saisie), et le dossier comme le prix les reçoivent.
// ============================================================
import { clean, euro } from "../../lib/format.js"; const betragText = (v) => { const n = Number(String(clean(v)).replace(",", ".")); return Number.isFinite(n) ? euro(n) : clean(v); };   // T42 au 37 : euro() (banc n91), sinon le texte saisi tel quel

/** Les deux faits du séjour : ceux du cas s'il les porte, sinon les cases de l'offre. */
export function anreiseAbreise(fall = {}, ang = {}) {
  return {
    anreiseVorabend: !!((fall && fall.anreiseVorabend) || (ang && ang.anreiseVorabend)),
    abreiseFolgetag: !!((fall && fall.abreiseFolgetag) || (ang && ang.abreiseFolgetag)),
  };
}

/** Le dossier a-t-il compté l'arrivée la veille ? (lu dans ses nuits, l'autorité unique) */
export function dossierMitVorabend(d) {
  return !!(d && d.naechte && Array.isArray(d.naechte.teile) && d.naechte.teile.some((t) => t && t.was === "Anreise am Vorabend"));
}

/** L'offre externe peut-elle devenir une Unterkunft ? (nommée, pas déjà une maison à nous) */
export function angebotAnlegbar(ang = {}) {
  return !!(ang && clean(ang.name) && !clean(ang.unterkunftId));
}

/**
 * La fiche Unterkunft PRÉREMPLIE depuis l'offre retenue et le dossier.
 * Rien n'est inventé : un champ inconnu reste vide. Le loyer mensuel reste 0 (une offre
 * se paie à la nuit ; le contrat se pose ensuite dans « Verträge »).
 */
export function unterkunftAusAngebot({ ang = {}, d = {}, aufenthalt = {} } = {}) {
  const kap = Math.trunc(Number(String(ang.kapazitaet ?? "").replace(",", ".")));
  const notiz = [
    "Aus Angebot (Unterkunft-Entscheidung)",
    clean(d.mitarbeiterName) ? `für ${clean(d.mitarbeiterName)}` : "",
    clean(ang.quelle) ? `Quelle: ${clean(ang.quelle)}` : "",
    clean(ang.lien) ? `Link: ${clean(ang.lien)}` : "",
    clean(ang.preis) ? `Preis/Nacht: ${betragText(ang.preis)}` : (clean(ang.gesamt) ? `Gesamtpreis: ${betragText(ang.gesamt)}` : ""),
    clean(ang.stornoBedingungen) ? `Storno: ${clean(ang.stornoBedingungen)}` : "",
    clean(ang.geprueftAm) ? `geprüft am ${clean(ang.geprueftAm)}` : "",
  ].filter(Boolean).join(" · ");
  return {
    name: clean(ang.name),
    adresse: "",
    baustelle: clean(d.baustelle),
    plaetze: kap > 0 ? kap : 1,
    kostenMonat: 0,
    typ: "",   // UNTERKUNFT_TYPEN (Wohnung, Haus, Pension, Hotel) : une offre ne le dit pas — à choisir sur la fiche
    kontakt: clean(ang.quelle),
    verfuegbarVon: clean(aufenthalt.anreise),
    verfuegbarBis: clean(aufenthalt.abreise),
    notiz,
    status: "Aktiv",
  };
}
