// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026) — LIRE UNE CLÉ KV COMME L'APP, CÔTÉ SERVEUR.
//  L'app (src/supabase.js get → src/data/kvTabellenLesen.js) lit une clé par la porte kv_tabellen_lesen quand
//  read_from["kvs:<domaine>"] vaut dual ou tables (domaine du registre kvLeseQuellen.js, ouvert), sinon app_state.
//  Ici : la MÊME décision (leseModusFuer, importé tel quel, pur) sur la carte lue au moment de l'exécution.
//  `db` (posé par l'appelant : l'edge sur la clé service, le banc sur PGlite) :
//    db.appState(key) → texte de app_state.value, ou null si la ligne manque ; lève si la lecture tombe ;
//    db.tuer(keys)    → lignes de kv_tabellen_lesen, ou null si la porte manque / refuse (l'app relit app_state).
//  DIFFÉRENCES DÉCLARÉES avec le navigateur : (1) une lecture tombée lève (la source « manque », rien n'est écrit) ;
//  le navigateur, lui, peut servir son miroir local. Le serveur n'en a pas. (2) La porte refuse un appel sans compte
//  (voir kvLesen) : le serveur lit alors app_state.
// ============================================================
import { leseModusFuer } from "../../../src/data/kvTabellenLesen.js";

/** backendFlag.modusFuer sur une carte donnée. */
export function modusVonKarte(karte) {
  const k = karte && typeof karte === "object" && !Array.isArray(karte) ? karte : {};
  return (d) => { const w = k[d]; return w === "tables" || w === "dual" ? w : "kv"; };
}

const roh = (t) => (t == null ? null : JSON.parse(t));

/** sGet(key, fb) du point de vue du serveur. */
export async function kvLesen(db, key, karte, fb) {
  const modus = leseModusFuer(key, modusVonKarte(karte));
  if (modus !== "kv") {
    const zeilen = await db.tuer([key]);
    if (Array.isArray(zeilen)) {
      // « verweigert » / « eigen » : la porte juge la clé pour un COMPTE (auth.uid) ; l'edge n'en a pas (clé service).
      // Mesuré sur PGlite (13.11) : sans compte, la porte rend da=false, quelle « verweigert », en kv4 dual ET tables.
      // DÉCLARÉ : le serveur relit alors app_state, qui reste l'écrivain (kvTabellenLesen.js : « le KV reste l'écrivain »).
      const z = zeilen.find((x) => x && x.key === key && x.quelle !== "eigen" && x.quelle !== "verweigert");
      if (z) return z.da === false || z.value == null ? fb : roh(z.value);
    }
  }
  const v = roh(await db.appState(key));
  return v == null ? fb : v;
}

// Les deux sources sans normaliseur enfermé (M3 …b1pw : « peuvent déjà être branchées »). Le corps est celui de
// _roh.liste (unterkunft/repository.js:93) et de _roh.lesen (einsatzsteuerung/repository.js:281), mot pour mot ;
// le banc d'égalité les compare aux vrais repositories sur le même monde.
export const UNTERKUNFT_KEY = "state:unterkunft";
export const DISTANZ_KEY = "state:distanzmatrix";
export async function unterkuenfteLesen(db, karte) {
  const s = await kvLesen(db, UNTERKUNFT_KEY, karte, {});
  return Array.isArray(s.unterkuenfte) ? s.unterkuenfte : [];
}
export async function matrixLesen(db, karte) {
  const s = await kvLesen(db, DISTANZ_KEY, karte, {});
  return (s && typeof s.eintraege === "object" && s.eintraege) ? s.eintraege : {};
}
