// ============================================================
//  23.12.2026 · Z5 — UN CAS ET SON PRÉAVIS : UNE SEULE LIGNE, AVEC SA FRIST (défaut trouvé par Z4).
//  read_from["fix:vorwarnung_eine_zeile_1223"] === "an" (AUS par défaut ; fiche docs/schalter/fix-vorwarnung-eine-zeile-1223.md).
//
//  Le serveur pose un préavis (« Frist heute: Rechnung fehlt », zwilling_vorwarnung_melden) à côté du cas « Rechnung fehlt ».
//  Le même manque comptait donc pour deux ; et comme les préavis partaient sans attendre la publication des cas, ils
//  existaient ou non selon le hasard du réseau : 26 ou 28 points pour la même journée.
//   · la ligne du cas reste seule et porte la Frist (« Frist heute: … »), au moins orange comme le préavis ;
//   · un préavis dont le cas n'est PAS dans la file de ce profil garde sa ligne : aucun n'est perdu.
//  Rien ne change au serveur : le préavis y reste. AUS : la liste reçue, le même objet. Pur (ni React ni réseau).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

export const VORWARNUNG_SCHALTER = "fix:vorwarnung_eine_zeile_1223";
export function vorwarnungEineZeileAn() { try { return schalterAn(VORWARNUNG_SCHALTER) === true; } catch { return false; } }

const klein = (id) => String(id || "").replace(/^kompass:/, "").toLowerCase();
const istVorwarnung = (f) => !!f && f.herkunft === "vorausblick" && !!f.daten && typeof f.daten === "object" && !!f.daten.quelle_fakt;
const WORT = /^Frist (heute|morgen): /;

/** @param liste  les entrées de la file d'un profil, déjà filtrées  @param fakten  la file brute du serveur */
export function einzeilig(liste, fakten, { an = vorwarnungEineZeileAn, heute = null } = {}) {
  if (!an() || !Array.isArray(liste) || !Array.isArray(fakten)) return liste;
  const tag = heute || berlinTag(new Date()), morgen = berlinTagPlus(tag, 1);
  const da = new Set(liste.map((e) => klein(e.id))), weg = new Set(), vor = new Map();
  for (const f of fakten) if (istVorwarnung(f) && da.has(klein(f.daten.quelle_fakt))) { weg.add(klein(f.id)); vor.set(klein(f.daten.quelle_fakt), f); }
  return liste.filter((e) => !weg.has(klein(e.id))).map((e) => {
    const v = vor.get(klein(e.id)), frist = String(e.frist || (v && v.frist) || "").slice(0, 10);
    // un cas servi par le serveur dont la Frist tombe aujourd'hui ou demain porte le mot même si son préavis n'est pas encore lu
    const nah = e.zwillingVia === "zustand" && e.regel !== "frist_droht" && (frist === tag || frist === morgen);
    if ((!v && !nah) || WORT.test(e.text)) return e;
    const wort = frist === tag ? "Frist heute: " : frist === morgen ? "Frist morgen: " : "";
    return { ...e, text: wort + e.text, frist: frist || null, schwere: e.schwere === "info" ? "orange" : e.schwere, vorgewarnt: true };
  });
}
