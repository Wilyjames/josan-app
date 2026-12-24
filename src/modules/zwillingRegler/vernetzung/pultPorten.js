// ============================================================
//  PUPITRE 1217 · P2 (clé planspiel:pupitre_regeln_1217) — les portes d'ÉCRITURE du Steuerpult du Planspiel.
//  Voisin de KettenRegler.jsx : les MÊMES fonctions serveur, aucune neuve, aucune écriture directe en base.
//   · ablauf  : zwilling_ablauf_stufe_setzen (migration 20261217120300) — Geschäftsführung seule (42501), Grund 3–300
//               (22023), paie refusée (0A000), clé vernetzung:kette_1217 AN (55000). Rend { ablauf, stufe, vorher, quelle }.
//   · kette   : zwilling_kette_stufe_setzen (même migration, P3) — mêmes refus ; la paie et les lignes « eigen » jamais touchées.
//   · stopp   : zwilling_bereich_stopp_lesen / _setzen / _aufheben (20261218450000, LOT 5) — Geschäftsführung, Lohn jamais.
//   · bereich : zwilling_selbststaendigkeit_setzen (20261214120200) par selbstPorten() — le geste « selbst » existant,
//               Geschäftsführung seule. Lohn n'est pas un Bereich.
//  Refus : { fehler: true, code } (jamais d'exception). Après une série (porte `fertig`) : les niveaux partagés
//  sont relus (ablaufStufenLaden, comme KettenRegler), pour que le reste de l'app voie la même Stufe.
// ============================================================
import { selbstPorten } from "../selbst/selbst.js";
import { ablaufStufenLaden } from "../../../lib/vernetzung/leser.js";
import { ketteEinzelnAn, ketteSetzenGeschuetzt } from "./ketteEinzeln.js";   // fix:regler_ketten_einzeln_1220
import { KETTEN } from "../../../lib/vernetzung/ketten.gen.js";

async function ketteRpc(args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc("zwilling_kette_stufe_setzen", args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

// LOT 5 (20261218450000) : le Stopp dur par Bereich — chaque nom en clair (garde : la fonction existe dans les migrations)
async function stoppRpc(name, args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = name === "lesen" ? await supabase.rpc("zwilling_bereich_stopp_lesen", {})
      : name === "setzen" ? await supabase.rpc("zwilling_bereich_stopp_setzen", args)
      : await supabase.rpc("zwilling_bereich_stopp_aufheben", args);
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

/** fix:stufe_loesen_1223 (20261223150800) : retire la Stufe propre ; `kette` remet celle de la Kette. */
async function loesenRpc(args) {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await supabase.rpc("zwilling_stufe_loesen", args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

/** Les portes réelles. `rpc` / `selbst` : les bancs. */
export function pultPorten({ rpc = ablaufRpc, kettenRpc = ketteRpc, loesen = loesenRpc, stopp = stoppRpc, selbst = null, nachher = ablaufStufenLaden, einzelnGate = ketteEinzelnAn, ketten = KETTEN } = {}) {
  const S = selbst || selbstPorten();
  return {
    ablauf: ({ ablauf, stufe, grund }) => rpc({ p_ablauf: ablauf, p_stufe: stufe, p_grund: grund }),
    loesen: ({ ablauf, grund, kette = null }) => loesen({ p_ziel: `ablauf:${ablauf}`, p_grund: grund, p_kette: kette }),
    bereich: ({ bereich, stufe }) => S.setzen({ stufe, bereich }),
    // P3 : une chaîne entière (lignes « kette » de ses membres hors paie, jamais une ligne « eigen »)
    // fix:regler_ketten_einzeln_1220 : clé AN, une Kette avec un Ablauf de Projekte (ou inconnue) est refusée ici, sans appel au serveur
    kette: ({ kette, stufe, grund }) => ketteSetzenGeschuetzt(kettenRpc, kette, { p_kette: kette, p_stufe: stufe, p_grund: grund }, { gate: einzelnGate, ketten }),
    // LOT 5 : Stopp dur (vernetzung_stufe → 0 pour le Bereich tant qu'il est posé ; aucune ligne de réglage touchée)
    stoppLesen: () => stopp("lesen", {}),
    stoppSetzen: ({ bereich, grund }) => stopp("setzen", { p_domaene: bereich, p_grund: grund || null }),
    stoppAufheben: ({ bereich, grund }) => stopp("aufheben", { p_domaene: bereich, p_grund: grund || null }),
    // une fois, après une série : les niveaux partagés relus (une relecture ratée : la prochaine ouverture relit)
    fertig: async () => { try { await nachher(); } catch { /* rien */ } },
  };
}
