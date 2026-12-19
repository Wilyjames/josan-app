// ============================================================
//  V2 · STAMMQUALITÄT (plan 1217, compte 2, lot F14) — CE QUE LE BUREAU DOIT ENCORE SAISIR, VU PAR LA V2.
//  Les moteurs V2 (personal, ressourcen) disent « nicht gelesen » ou « unsicher » quand une fiche est vide ; ce moteur
//  dit LAQUELLE, et où on la complète. Quatre familles, rien d'autre :
//   · Qualifikationen   — Mitarbeiter actif du terrain (pas le bureau) sans AUCUNE Qualifikation dans state:qualis ;
//   · Führerschein-Klasse — permis saisi (numéro présent) sans classe ;
//   · Fahrzeug-Typ      — véhicule sans type connu du Fuhrpark (« auto » | « bus ») ;
//   · Mindestbestand    — article de Material sans Mindestbestand (vide, absent ou 0 : la valeur de création, logic.js).
//  Règles : rien n'est inventé (une source absente = « nicht gelesen », jamais 0 manque) ; lecture seule (rien n'est
//  écrit) ; les noms des Mitarbeiter seulement si `namenSichtbar` (profils du bureau) — sinon des nombres ; jamais de
//  ville, de motif d'absence, de montant. Le lien de chaque famille est une vue EXISTANTE de l'app (aucune nouvelle).
//  PUR : aucun React, aucune lecture réseau.
// ============================================================
import { clean, slug } from "../../../lib/format.js";
import { istBuero } from "../../../lib/einsatzbereich.js";

export const NICHT_GELESEN = "nicht gelesen";
const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** Les types que le Fuhrpark connaît (fuhrpark/suche/quellen.js TYP_WORT) — lu, pas importé. */
export const FAHRZEUG_TYPEN = Object.freeze(["auto", "bus"]);

/** Les quatre familles, dans l'ordre d'affichage. `ziel` = la vue existante où la fiche se complète. */
export const FAMILIEN = Object.freeze([
  Object.freeze({ art: "qualifikation", titel: "Qualifikationen", fehlt: "keine Qualifikation erfasst",
    wo: "Stammdaten › Mitarbeiter › Qualifikationen", ziel: Object.freeze({ view: "stamm", anker: "stammdaten.qualifikationen" }), person: true }),
  Object.freeze({ art: "fuehrerschein", titel: "Führerschein-Klassen", fehlt: "Klasse fehlt",
    wo: "Fuhrpark › Führerscheine", ziel: Object.freeze({ view: "fzteam", anker: "fuhrpark.fuehrerscheine" }), person: true }),
  Object.freeze({ art: "fahrzeugtyp", titel: "Fahrzeug-Typen", fehlt: "Typ fehlt",
    wo: "Fuhrpark › Fahrzeug › Typ", ziel: Object.freeze({ view: "fzteam", anker: "fuhrpark.fahrzeuge" }), person: false }),
  Object.freeze({ art: "mindestbestand", titel: "Mindestbestand Material", fehlt: "Mindestbestand fehlt",
    wo: "Material › Artikel › Mindestbestand", ziel: Object.freeze({ view: "material", anker: "material.artikel" }), person: false }),
]);

const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => Array.isArray(x);

/** Fiche active à la date `heute` (même règle que stammdaten/ficheLuecken.js#ficheAktiv, relue). */
export function aktivAm(ma, heute) {
  if (!ma || ma.aktiv === false) return false;
  const aus = String(ma.austritt || "");
  return !(ISO.test(aus) && heute && aus < heute);
}

function familie(art, gelesen, eintraege, gesamt) {
  const f = FAMILIEN.find((x) => x.art === art);
  return Object.freeze({
    art, titel: f.titel, wo: f.wo, ziel: f.ziel,
    quelle: gelesen ? "gelesen" : NICHT_GELESEN,
    gesamt: gelesen ? gesamt : null,              // combien de fiches de cette famille ont été lues
    offen: gelesen ? eintraege.length : null,     // combien sont à compléter ; null = non lu (jamais 0)
    eintraege: Object.freeze(gelesen ? eintraege.map((e) => Object.freeze({ ...e, fehlt: f.fehlt })) : []),
  });
}

function qualifikationen(sd, qualis, heute, namen) {
  const mas = objekt(sd) && liste(sd.mitarbeiter) ? sd.mitarbeiter : null;
  if (!mas || !liste(qualis)) return familie("qualifikation", false, [], 0);
  const hat = new Set();
  for (const q of qualis) if (q && clean(q.name) && q.maId != null) hat.add(String(q.maId));
  const aktiv = mas.filter((m) => aktivAm(m, heute) && !istBuero(m));
  const fehlt = aktiv.filter((m) => !hat.has(String(m.id || "")) && !hat.has(slug(m.name)));
  return familie("qualifikation", true, fehlt.map((m, i) => ({ id: namen ? String(m.id || slug(m.name)) : `ma-${i + 1}`, name: namen ? clean(m.name) || "—" : null })), aktiv.length);
}

function fuehrerscheine(sd, fuhrpark, heute, namen) {
  const fs = objekt(fuhrpark) && objekt(fuhrpark.fuehrerscheine) ? fuhrpark.fuehrerscheine : null;
  if (!fs) return familie("fuehrerschein", false, [], 0);
  const mas = objekt(sd) && liste(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const nachId = new Map(mas.filter((m) => m && m.id).map((m) => [String(m.id), m]));
  const erfasst = Object.keys(fs).sort().filter((id) => fs[id] && clean(fs[id].nummer)).filter((id) => { const m = nachId.get(id); return !m || aktivAm(m, heute); });
  const fehlt = erfasst.filter((id) => !clean(fs[id].klasse));
  return familie("fuehrerschein", true, fehlt.map((id, i) => ({ id: namen ? id : `ma-${i + 1}`, name: namen ? clean(nachId.get(id) && nachId.get(id).name) || "—" : null })), erfasst.length);
}

function fahrzeugtypen(fuhrpark) {
  const fz = objekt(fuhrpark) && liste(fuhrpark.fahrzeuge) ? fuhrpark.fahrzeuge : null;
  if (!fz) return familie("fahrzeugtyp", false, [], 0);
  const alle = fz.filter((f) => f && f.id && clean(f.status) !== "stillgelegt");
  const fehlt = alle.filter((f) => !FAHRZEUG_TYPEN.includes(clean(f.typ).toLowerCase()));
  return familie("fahrzeugtyp", true, fehlt.map((f) => ({ id: String(f.id), name: clean(f.kennzeichen) || clean(f.name) || String(f.id) })), alle.length);
}

/** Un Mindestbestand est « posé » s'il vaut un nombre > 0 ; vide, absent, 0 (valeur de création) ou illisible : manque. */
export const mindestGesetzt = (a) => { const v = a ? a.mindest : null; if (v == null || v === "") return false; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) && n > 0; };

function mindestbestand(material) {
  const inv = objekt(material) && liste(material.inventar) ? material.inventar : liste(material) ? material : null;
  if (!inv) return familie("mindestbestand", false, [], 0);
  const alle = inv.filter((a) => a && a.id && a.aktiv !== false && !a.geloescht);
  const fehlt = alle.filter((a) => !mindestGesetzt(a));
  return familie("mindestbestand", true, fehlt.map((a) => ({ id: String(a.id), name: clean(a.name) || String(a.id) })), alle.length);
}

/**
 * La liste « vom Büro zu erfassen ».
 * @param a { sd, qualis, fuhrpark ({ fahrzeuge, fuehrerscheine }), material ({ inventar } ou liste), heute "AAAA-MM-JJ",
 *            namenSichtbar (profil du bureau) }
 * @returns { familien: [4], offen: nombre | null (null si une famille n'est pas lue), nichtGelesen: [titres] }
 */
export function stammQualitaet({ sd = null, qualis = null, fuhrpark = null, material = null, heute = "", namenSichtbar = false } = {}) {
  const namen = namenSichtbar === true;
  const familien = Object.freeze([
    qualifikationen(sd, qualis, heute, namen),
    fuehrerscheine(sd, fuhrpark, heute, namen),
    fahrzeugtypen(fuhrpark),
    mindestbestand(material),
  ]);
  const nichtGelesen = familien.filter((f) => f.quelle !== "gelesen").map((f) => f.titel);
  // I24 (relecture, B-S1) : rien de lu → null (jamais un 0 inventé) ; lecture partielle → la somme de ce qui est lu
  const offen = nichtGelesen.length === familien.length ? null : familien.reduce((s, f) => s + (f.offen || 0), 0);
  return Object.freeze({ familien, offen, vollstaendigGelesen: nichtGelesen.length === 0, nichtGelesen: Object.freeze(nichtGelesen) });
}

/** La phrase de tête, en allemand : jamais « 0 offen » quand une famille n'est pas lue. */
export function kopfSatz(r) {
  if (!r || r.offen == null) return `Stammdaten: nicht gelesen${r && r.nichtGelesen.length ? ` (${r.nichtGelesen.join(", ")})` : ""}`;
  const teil = r.vollstaendigGelesen ? "" : ` · nicht gelesen: ${r.nichtGelesen.join(", ")}`;
  if (r.offen === 0 && r.vollstaendigGelesen) return "Stammdaten vollständig — nichts zu erfassen";
  return `${r.offen} Angaben vom Büro zu erfassen${teil}`;
}
