// ============================================================
//  PUPITRE 1217 · P2 (clé planspiel:pupitre_regeln_1217) — les portes d'ÉCRITURE du Steuerpult du Planspiel.
//  Voisin de KettenRegler.jsx : les MÊMES fonctions serveur, aucune neuve, aucune écriture directe en base.
//   · ablauf  : zwilling_ablauf_stufe_setzen (migration 20261217120300) — Geschäftsführung seule (42501), Grund 3–300
//               (22023), paie refusée (0A000), clé vernetzung:kette_1217 AN (55000). Rend { ablauf, stufe, vorher, quelle }.
//   · kette   : zwilling_kette_stufe_setzen (même migration, P3) — mêmes refus ; la paie et les lignes « eigen » jamais touchées.
//   · bereich : zwilling_selbststaendigkeit_setzen (20261214120200) par selbstPorten() — le geste « selbst » existant,
//               Geschäftsführung seule. Lohn n'est pas un Bereich.
//  Refus : { fehler: true, code } (jamais d'exception). Après une série (porte `fertig`) : les niveaux partagés
//  sont relus (ablaufStufenLaden, comme KettenRegler), pour que le reste de l'app voie la même Stufe.
// ============================================================
import { selbstPorten } from "../selbst/selbst.js";
import { ablaufStufenLaden } from "../../../lib/vernetzung/leser.js";

async function ketteRpc(args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc("zwilling_kette_stufe_setzen", args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

async function ablaufRpc(args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc("zwilling_ablauf_stufe_setzen", args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

/** Les portes réelles. `rpc` / `selbst` : les bancs. */
export function pultPorten({ rpc = ablaufRpc, kettenRpc = ketteRpc, selbst = null, nachher = ablaufStufenLaden } = {}) {
  const S = selbst || selbstPorten();
  return {
    ablauf: ({ ablauf, stufe, grund }) => rpc({ p_ablauf: ablauf, p_stufe: stufe, p_grund: grund }),
    bereich: ({ bereich, stufe }) => S.setzen({ stufe, bereich }),
    // P3 : une chaîne entière (lignes « kette » de ses membres hors paie, jamais une ligne « eigen »)
    kette: ({ kette, stufe, grund }) => kettenRpc({ p_kette: kette, p_stufe: stufe, p_grund: grund }),
    // une fois, après une série : les niveaux partagés relus (une relecture ratée : la prochaine ouverture relit)
    fertig: async () => { try { await nachher(); } catch { /* rien */ } },
  };
}
