// ============================================================
//  27.10.2026 · W2 STUFE D — LE CÂBLAGE de lib/dateienSpeicher.js sur
//  l'adaptateur du magasin d'équipe (`supabaseSpeicher`, src/supabase.js).
//  Chargé par main.jsx juste APRÈS supabase.js, et non dans supabase.js :
//  ce fichier-là est cité par numéro de ligne et ses bancs relisent sa fin.
//  Coupé par défaut : `read_from.dateien` absent = `kv`, l'enveloppe appelle
//  alors l'adaptateur tel quel (le pourquoi : en-tête de dateienSpeicher.js).
// ============================================================
import { supabase, supabaseSpeicher } from "../supabase.js";
import { dateienModus } from "../data/backendFlag.js";
import { dateienAnbinden, DATEIEN_BUCKET } from "./dateienSpeicher.js";

dateienAnbinden(supabaseSpeicher, {
  bucket: () => supabase.storage.from(DATEIEN_BUCKET),
  modus: dateienModus,
  // La version des lignes qui existent, sans leur valeur (quelques octets) ;
  // une erreur remonte et l'enveloppe relit alors le KV, comme avant.
  versionen: async (keys) => {
    const { data, error } = await supabase.from("app_state").select("key,version").in("key", keys);
    if (error) throw error;
    const aus = {};
    for (const z of Array.isArray(data) ? data : []) if (z && typeof z.key === "string") aus[z.key] = z.version == null ? null : z.version;
    return aus;
  },
});
