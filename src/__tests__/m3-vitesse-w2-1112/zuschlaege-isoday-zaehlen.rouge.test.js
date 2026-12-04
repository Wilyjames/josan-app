// ============================================================
//  12.11.2026 · M3.vitesse — W2 (CONCEPTS-vitesse-34.md : tâche longue Lohn).
//  Profil node (--cpu-prof, 80 hommes inventés, Lohn-Monat + AZK) : la pile
//  chaude n'est PAS maByName (29 appels par homme, linéaire) mais
//  src/lib/lohn.js#zuschlaegeFuer (665 ms en propre) et dates.js#isoDay
//  (447 ms) : pour chaque règle « feiertag », `fey.has(isoDay(d))` se calcule
//  à CHAQUE MINUTE de la Schicht (lohn.js:738), alors que `d` est UN objet Date
//  par jour (gelebteMinuten, lohn.js:1404, jamais modifié).
//  Ce banc COMPTE les isoDay par appel de zuschlaegeFuer (rouge : ~ minutes ×
//  règles ; vert : quelques-uns) et ÉPINGLE le résultat exact (sha256 du JSON
//  des Zuschläge, calculé sur la base sans patch) : pas un centime ne bouge.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createHash } from "node:crypto";

// Le sha256 épinglé a été calculé en heure de Berlin (nuit du 28.03, Silvester → Neujahr, fériés par jour) :
// le fuseau est épinglé AU CHARGEMENT, avant tout import, comme les autres bancs datés (M13, 04.12 : rouge en UTC,
// vert à Berlin). Aucun calcul touché.
const Z = vi.hoisted(() => { process.env.TZ = "Europe/Berlin"; return { iso: 0 }; });
vi.mock("../../lib/dates.js", async (orig) => { const o = await orig(); return { ...o, isoDay: (...a) => { Z.iso++; return o.isoDay(...a); } }; });
import { zuschlaegeFuer, normSd, ZUSCHLAG_DEF } from "../../lib/lohn.js";

const SD = normSd({ mitarbeiter: [], loehne: {}, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15"] }, vertragStunden: {} });
const S = (date, von, bis, net) => ({ e: { von, bis, net }, date });
const FAELLE = [
  S("2026-10-01", "07:00", "15:30", 480),     // jour ouvré
  S("2026-10-04", "20:00", "05:45", 540),     // dimanche → lundi, nuit
  S("2026-10-15", "06:00", "16:00", 555),     // jour férié (maison)
  S("2026-10-31", "22:00", "06:00", 435),     // nuit à cheval sur le mois
  S("2026-12-31", "18:00", "04:00", 555),     // Silvester → Neujahr (férié l'année suivante)
  S("2026-12-25", "00:00", "23:59", 1394),    // Weihnachten, presque 24 h
  S("2026-03-28", "22:00", "06:00", 420),     // passage à l'heure d'été
  S("2026-08-20", "07:00", "15:30", 480),     // avant le Stichtag LN (01.09)
];
const alle = () => FAELLE.map(({ e, date }) => zuschlaegeFuer(SD, e, date, 15));

describe("W2 · zuschlaegeFuer : isoDay une fois par jour, résultat inchangé", () => {
  it("isoDay par appel de zuschlaegeFuer : quelques-uns, plus un par minute et par règle", () => {
    alle();                                   // chauffe (mémos de gelebteMinuten et des Feiertage)
    Z.iso = 0;
    alle();
    const jeAufruf = Z.iso / FAELLE.length;
    expect(jeAufruf, "isoDay par appel (≈ minutes × règles feiertag avant W2)").toBeLessThanOrEqual(12);
  });
  it("même résultat, centime pour centime (sha256 épinglé sur la base sans patch)", () => {
    const json = JSON.stringify(alle());
    expect(json).toContain("Feiertag");
    expect(createHash("sha256").update(json).digest("hex")).toBe(GOLDEN);
  });
});
const GOLDEN = "2e8ea62344ca52982bb21c79e4e18754844c85ee61fa48cf58af49cf823e7a8a";
