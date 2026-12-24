// ============================================================
//  Z2-STEUERUNG — QUI VOIT QUOI (ordre du Chef, 24.12.2026, 00:09 : « tu adaptes les accès en fonction de chaque profil »).
//  La Geschäftsführung et l'Administrator voient toute la firme. Chaque autre profil voit les Bereiche où il porte au moins un Ablauf, le sien
//  d'abord, et n'y trouve que SES Abläufe. La table est celle de « Mein digitaler Zwilling » (zustaendig.gen.json) ; pas lue = rien n'est retiré.
//  Ce que l'on peut RÉGLER ne se décide pas ici : le serveur le dit (darf, darfStopp). Aucun droit ne change. PUR.
// ============================================================
export const GANZE_FIRMA = Object.freeze(["master", "chefin"]);
const L = (x) => (Array.isArray(x) ? x : []);

/** Les Abläufe de ce profil ; null = tous (la direction, un profil inconnu ici, ou la table n'est pas lue). */
export function eigeneVon(zustaendig, profil) {
  if (!profil || !zustaendig || GANZE_FIRMA.includes(profil) || !L(zustaendig[profil]).length) return null;
  return new Set(zustaendig[profil]);
}
/** Le Lohn a son propre bureau : ses Abläufe sont au profil « lohn ». */
export const mitLohn = (zustaendig, pult) => (!zustaendig || zustaendig.lohn || !pult || !pult.lohn ? zustaendig : { ...zustaendig, lohn: L(pult.lohn.ablaeufe).map((a) => a.id) });
/** Le Steuerpult de ce profil : ses Bereiche seulement, avec ses Abläufe seulement ; le plus chargé d'abord. `mein` null : le même objet. */
export function pultFuer(pult, mein) {
  if (!pult || !mein) return pult;
  const eng = (g) => (g ? { ...g, ablaeufe: L(g.ablaeufe).filter((a) => mein.has(a.id)) } : g);
  const domaenen = L(pult.domaenen).map(eng).filter((g) => g.ablaeufe.length).sort((a, b) => b.ablaeufe.length - a.ablaeufe.length), lohn = eng(pult.lohn);
  return { ...pult, domaenen, lohn: lohn && lohn.ablaeufe.length ? lohn : null };
}
/** Le Lohn se lit à la direction et au Lohnbüro, nulle part ailleurs. */
export const siehtLohn = (profil) => profil === "lohn" || GANZE_FIRMA.includes(profil);
/**
 * Les lignes du jour qui touchent ce profil, et combien d'étapes attendent SON « Ja » (`wartet_je`, par Ablauf). Un serveur qui ne donne que le nombre
 * de toute la firme : null, jamais ce nombre-là. Le jour du serveur est sans le Lohn : pour le Lohnbüro il n'est donc pas lu (null), jamais un faux zéro.
 */
export function heuteFuer(heute, mein, lohn = false) {
  if (!heute || !mein) return heute;
  if (lohn) return null;
  const liste = L(heute.liste).filter((a) => a && mein.has(a.ablauf)), zahl = {}, je = heute.wartet_je && typeof heute.wartet_je === "object" ? heute.wartet_je : null;
  for (const a of liste) zahl[a.status] = (zahl[a.status] || 0) + 1;
  return { ...heute, liste, zahl, wartet_ja: je ? [...mein].reduce((n, id) => n + (Number(je[id]) || 0), 0) : null };
}
