// ============================================================
//  BA-05 TERRAIN (12.11.2026, M1.ba-05) — GESTE 3 : LE TEAMLEITER VOIT LES
//  VÉHICULES DE SON ÉQUIPE ET LEURS ÉCHÉANCES.
//
//  Mesuré : le profil `teamleiter` n'a AUCUNE vue fz* (lib/roles.js:269) ; le
//  TÜV et le permis ne se lisaient qu'au Fuhrpark, au Kraftstoff et à
//  l'Einsatzleitung. Cette lecture rend, pour une liste d'hommes donnée par
//  l'appelant (l'équipe), la voiture que chacun tient, le TÜV de cette voiture
//  et l'état de son permis (validité + dernière Kontrolle). LECTURE SEULE :
//  aucune écriture, aucun droit nouveau sur le Fuhrpark.
//
//  Les seuils sont ceux du module (tuevInfo, fuehrerscheinStatus), jamais
//  recopiés. Aucune périodicité de Kontrolle n'est inventée : on dit la date
//  de la dernière, ou « noch nicht kontrolliert ».
// ============================================================
import { clean } from "../../lib/format.js";
import { meinFahrzeug, tuevInfo, fuehrerscheinStatus } from "./logic.js";

const ORDNUNG = { rot: 0, orange: 1, gruen: 2, grau: 3 };

function kontrolleVon(fs) {
  if (!fs) return null;
  const p = fs.pruefung && typeof fs.pruefung === "object" ? fs.pruefung : null;
  const am = clean((p && p.am) || fs.geprueftAm).slice(0, 10) || null;
  const wer = clean((p && p.wer) || fs.geprueftVon) || null;
  return am || wer ? { am, wer } : null;
}

/** Une ligne par homme de l'équipe : { maId, name, fahrzeug, tuevBis, tuev, fuehrerschein, kontrolle, farbe }.
 *  `farbe` est la pire des deux échéances ; les lignes rouges viennent d'abord. */
export function teamFahrzeugLage({ fahrzeuge = [], protokolle = [], fuehrerscheine = {}, team = [], now = new Date() } = {}) {
  const bestand = { fahrzeuge, protokolle };
  const zeilen = (team || []).filter((m) => m && (clean(m.id) || clean(m.name))).map((m) => {
    const treffer = meinFahrzeug(bestand, { id: clean(m.id), name: clean(m.name) });
    const fz = treffer && treffer.fahrzeug ? treffer.fahrzeug : null;
    const tuev = fz ? tuevInfo(fz.tuevBis, now) : null;
    const fs = (fuehrerscheine || {})[clean(m.id)] || null;
    const st = fuehrerscheinStatus(fs, now);
    const farben = [st.farbe, tuev ? tuev.farbe : null].filter(Boolean);
    const farbe = farben.sort((a, b) => (ORDNUNG[a] ?? 9) - (ORDNUNG[b] ?? 9))[0] || "grau";
    return { maId: clean(m.id) || null, name: clean(m.name) || clean(m.id),
      fahrzeug: fz ? { id: fz.id, kennzeichen: fz.kennzeichen || fz.id, name: fz.name || null } : null,
      tuevBis: fz ? fz.tuevBis || null : null, tuev, fuehrerschein: st, kontrolle: kontrolleVon(fs), farbe };
  });
  return zeilen.sort((a, b) => (ORDNUNG[a.farbe] ?? 9) - (ORDNUNG[b.farbe] ?? 9) || a.name.localeCompare(b.name, "de"));
}

/** Le chiffre du haut de l'écran : combien d'échéances rouges / orange dans l'équipe. */
export function teamFahrzeugZaehler(zeilen) {
  return (zeilen || []).reduce((z, r) => ({ ...z, [r.farbe]: (z[r.farbe] || 0) + 1 }), { rot: 0, orange: 0, gruen: 0, grau: 0 });
}
