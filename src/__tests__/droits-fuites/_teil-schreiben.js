// ============================================================
//  DROITS-FUITES B1 (06.11.2026) — LE CHEMIN RÉEL DU CLIENT POUR UNE LIGNE
//  CACHÉE, à l'usage des bancs qui simulaient l'écriture du Mitarbeiter par un
//  UPDATE REST de la valeur entière.
//
//  Depuis 20261106120000, state:ist, conf, conf2, verf, wa, qualis et
//  durchfuehrung sont cachées à la session Mitarbeiter (part « ma ») : la
//  lecture REST rend « absente », la porte du magasin (src/supabase.js,
//  src/lib/kvEigen.js EIGEN_SCHLUESSEL) lit la part par
//  app_state_eigen_lesen et écrit dessus par app_state_eigen_schreiben — ou
//  par app_state_setzen_mit_entfernen quand la geste retire des entrées d'une
//  clé gardée (EXT-19, src/lib/schrumpfRefus.js).
//  `als(fn)` : la fonction du banc qui ouvre la session REST du compte.
// ============================================================
import { fehlendeEintraege } from "../../lib/schrumpfRefus.js";

/** La ligne existe, mais la RLS la cache à la session ouverte par `als`. */
export async function verborgenFuer(db, als, key) {
  const da = (await db.query("select 1 from public.app_state where key = $1", [key])).rows.length > 0;
  if (!da) return false;
  return als(async () => (await db.query("select 1 from public.app_state where key = $1", [key])).rows.length === 0);
}

/** Lit la part et écrit fn(part) par la porte de la part. Rend { ok, code, message }. */
export async function teilAendern(db, als, key, fn) {
  try {
    return await als(async () => {
      const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
      const vor = r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
      const wert = fn(structuredClone(vor ? vor.value : null));
      const weg = vor ? fehlendeEintraege(key, vor.value, wert) : [];
      const bewacht = (await db.query("select public.app_state_listen_bewacht($1) b", [key]).catch(() => ({ rows: [{ b: false }] }))).rows[0].b;
      if (weg.length && bewacht) {
        const x = (await db.query("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [key, JSON.stringify(wert), vor.version, weg])).rows[0].r;
        return x && x.ok ? { ok: true } : { ok: false, code: "0ROWS", message: "0 Zeilen (RLS/Kollision)" };
      }
      await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(wert), vor ? vor.version : null]);
      return { ok: true };
    });
  } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
}
