// ============================================================
//  T45 · M3 · 12.11.2026 — LA PAGE DE LECTURE « ENTREPRISE VIVANTE » ET DES
//  RESPONSABILITÉS, pour la Geschäftsführung (chefin) et l'Admin (master).
//
//  Constat (33a @bcf6e6d236) : `auditKennzahlen` (lib/audit/kennzahlen.js:130)
//  et la matrice des responsabilités (`zustaendigkeitLesen`,
//  lib/zustaendigkeit.js:117) sont calculés et n'ont aucun écran.
//
//  CE FICHIER NE CALCULE RIEN. Il appelle les deux fonctions telles quelles et
//  met leurs sorties en lignes d'écran. Une source non lue reste « nicht
//  gemessen » (la fonction le dit) ; une case de la matrice non nommée reste
//  un manque (la fonction le dit). Aucun nom n'est inventé.
//  Seule adaptation : le registre des NK (state:nichtkonformitaeten) porte la
//  vérification d'efficacité dans `wirksamkeit: { am, wirksam }` ; la fonction
//  attend `wirksamkeitGeprueftAm` / `wirksam` à plat (même valeur, renommée).
// ============================================================
import { auditKennzahlen } from "../../lib/audit/kennzahlen.js";
import { istAdmin } from "../../lib/roles.js";
import {
  zustaendigkeitLesen, zustaendigkeitLuecken, prozessRechte,
  PROZESSE, ROLLEN, ROLLEN_TEXT, ZUST_AUSSAGE,
} from "../../lib/zustaendigkeit.js";

// Le droit se lit dans role_permissions (« sonder.vollzugriff », standard master + chefin), jamais par un nom de rôle.
export const darfKennzahlenSchirm = (drole) => istAdmin(String(drole || ""));

/** Le registre des NK → la forme que `auditKennzahlen` lit. `null` reste `null`. */
export function nkFuerKennzahlen(register) {
  if (!Array.isArray(register)) return null;
  return register.filter(Boolean).map((n) => ({
    id: n.id,
    erfasstAm: n.erfasstAm || null,
    wirksamkeitGeprueftAm: (n.wirksamkeit && n.wirksamkeit.am) || null,
    wirksam: n.wirksamkeit ? n.wirksamkeit.wirksam : undefined,
  }));
}

/** Une mesure → une ligne d'écran. `wert` est exactement le champ de la
 *  fonction (anzahl pour un comptage, median pour une durée), `null` si non
 *  mesuré. */
export function messungZeile(m) {
  const zaehlt = m.einheit === "anzahl";
  return {
    schluessel: m.schluessel,
    bezeichnung: m.bezeichnung,
    nichtGemessen: !!m.nichtGemessen,
    einheit: m.einheit,
    wert: m.nichtGemessen ? null : (zaehlt ? m.anzahl : m.median),
    mittel: zaehlt ? null : (m.mittel ?? null),
    schlechtester: zaehlt ? null : (m.schlechtester ?? null),
    gemessen: m.population ? m.population.gemessen : null,
    gesamt: m.population ? m.population.gesamt : null,
    quelle: m.fehlendeQuelle || null,
  };
}

/** Toute la page, pure. `quellen` : seules les clés LUES sont présentes
 *  (une clé absente = non lue, la fonction le dit). */
export function kennzahlenSeite({ quellen = {}, matrixRoh = null, schreibrechte = null, jetzt = null } = {}) {
  const k = auditKennzahlen({ quellen, jetzt });
  const matrix = zustaendigkeitLesen(matrixRoh);
  const luecken = zustaendigkeitLuecken(matrix);
  const prozesse = PROZESSE.map((p) => ({
    prozess: p,
    text: matrix[p].text,
    rollen: ROLLEN.map((r) => ({ rolle: r, text: ROLLEN_TEXT[r], slot: matrix[p].rollen[r] })),
    rechte: prozessRechte(p, schreibrechte) || [],
  }));
  return {
    erstelltAm: k.erstelltAm,
    kennzahlen: k.messungen.map(messungZeile),
    kennzahlenAussage: k.aussage,
    prozesse,
    luecken: luecken.length,
    zustAussage: ZUST_AUSSAGE,
  };
}
