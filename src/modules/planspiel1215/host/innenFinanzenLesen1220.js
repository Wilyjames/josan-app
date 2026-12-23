// ============================================================
//  PS-C2 · 20.12.2026 — LE DÉPÔT DE LECTURE DU RECHNUNGSAUSGANG POUR L'INTÉRIEUR « FINANZEN » (clé fix:planspiel_innen_finanzen_lesen_1220, AUS).
//  Rapport PLANSPIEL-PROD-1220 § 2.3 et § 4 (point 9) : le Rechnungsausgang (registre state:rechnreg, { stand, rows }, importé
//  de l'Excel) n'avait pas de dépôt de lecture : l'intérieur Finanzen disait « rechnreg: nicht gelesen » (NICHT_HIER.rechnreg).
//  Ici : UN dépôt de lecture, `rechnungsausgangLeseRepository.lesen()`, qui lit la clé par sGet — la lecture que l'app fait déjà
//  (App.jsx, Statistik, LV-Tracker) — et rend { stand, rows } réduit aux colonnes que le lecteur nomme. Il n'a AUCUNE méthode d'écriture.
//  · Colonnes permises (lesen/innen/finanzen.js) : nr, datum, anr, von, bis, zeitraumText, netto, brutto, eingB, eingNetto, offen,
//    kunde, baustelle, faellig, status, ersatzNr, nichtMehrImRegister. Les montants sont ceux des FACTURES CLIENTS du registre.
//  · Aucun montant de paie, aucun module de paie, aucun Mitarbeiter, aucune autre colonne du registre.
//  · Valeur absente, illisible ou lecture en échec → null → « rechnreg: nicht gelesen » (jamais 0 inventé). Un registre lu avec
//    0 ligne est un vrai « 0 Rechnungen ».
//  AUS : le plan n'est pas consulté (innenQuellenJe rend l'objet reçu tel quel).
// ============================================================
export const FINANZEN_LESEN_SCHALTER = "fix:planspiel_innen_finanzen_lesen_1220";
export const RECHNREG_KEY = "state:rechnreg";   // la clé du Rechnungsausgang, littérale : ce module n'importe aucun module de l'app
export const RECHNREG_FELDER = Object.freeze(["nr", "datum", "anr", "von", "bis", "zeitraumText", "netto", "brutto", "eingB", "eingNetto",
  "offen", "kunde", "baustelle", "faellig", "status", "ersatzNr", "nichtMehrImRegister"]);

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** La clé, lue comme toutes les autres (read_from) : seul « an » allume ; illisible = AUS. */
export function finanzenLesenAn(an) {
  try { return typeof an === "function" && an(FINANZEN_LESEN_SCHALTER) === true; } catch { return false; }
}

/** PUR : la valeur brute de state:rechnreg → { stand, rows } aux colonnes permises, ou null (« nicht gelesen »). */
export function rechnungsausgangAufbereiten(roh) {
  if (!istObj(roh) || !Array.isArray(roh.rows)) return null;
  const rows = [];
  for (const z of roh.rows) {
    if (!istObj(z)) continue;
    const r = {};
    for (const f of RECHNREG_FELDER) if (z[f] != null) r[f] = z[f];
    rows.push(r);
  }
  return { stand: typeof roh.stand === "string" ? roh.stand : "", rows };
}

/** Le dépôt de lecture : `lesen(sGetFn)` rend { stand, rows } ou null ; échec → null. Rien n'est écrit. */
export const rechnungsausgangLeseRepository = Object.freeze({
  async lesen(lesenFn) {
    try { return rechnungsausgangAufbereiten(await lesenFn()); } catch { return null; }
  },
});

/** Le plan de lecture du domaine « finanzen » (même forme que JE_DOMAENE : nom attendu par le lecteur → lecture). */
export const JE_FINANZEN_1220 = Object.freeze({
  rechnreg: () => import("../../../lib/storage.js").then((m) => rechnungsausgangLeseRepository.lesen(async () => (await import("./rechnregZahlung1223.js")).mitZahlungseingang(await m.sGet(RECHNREG_KEY, null)))),
});
