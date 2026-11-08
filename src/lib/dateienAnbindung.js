// ============================================================
//  27.10.2026 · W2 STUFE D — LE CÂBLAGE de lib/dateienSpeicher.js sur
//  l'adaptateur du magasin d'équipe (`supabaseSpeicher`, src/supabase.js).
//  Chargé par main.jsx juste APRÈS supabase.js, et non dans supabase.js :
//  ce fichier-là est cité par numéro de ligne et ses bancs relisent sa fin.
//  Coupé par défaut : `read_from.dateien` absent = `kv`, l'enveloppe appelle
//  alors l'adaptateur tel quel (le pourquoi : en-tête de dateienSpeicher.js).
//  27.10.2026 · W4 : la fraîcheur se lit dans `kv_dateien_stand` (empreinte
//  serveur, migration 20261027104400) au lieu de la version de app_state.
// ============================================================
import { supabase, supabaseSpeicher } from "../supabase.js";
import { dateienModus } from "../data/backendFlag.js";
import { dateienAnbinden, DATEIEN_BUCKET } from "./dateienSpeicher.js";

dateienAnbinden(supabaseSpeicher, {
  bucket: () => supabase.storage.from(DATEIEN_BUCKET),
  modus: dateienModus,
  // L'empreinte et la version des lignes qui existent, sans leur valeur ; une
  // erreur (table pas encore posée) remonte et l'enveloppe relit le KV.
  stand: async (keys) => {
    const { data, error } = await supabase.from("kv_dateien_stand").select("key,version,sha256").in("key", keys);
    if (error) throw error;
    const aus = {};
    for (const z of Array.isArray(data) ? data : []) {
      if (z && typeof z.key === "string") aus[z.key] = { version: z.version == null ? null : z.version, sha256: z.sha256 || null };
    }
    return aus;
  },
});
