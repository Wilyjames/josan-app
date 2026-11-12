// ============================================================
//  M2.t-serveur · T12 (12.11.2026) — ÉTAT CIBLE des interrupteurs de sécurité côté SERVEUR,
//  et comparaison avec l'état LU (sonde en lecture seule docs/schalter/sonde-etat-cible.sql).
//  Ne bascule rien, n'écrit rien, ne parle à aucun serveur : fonctions pures.
//  Le fichier versionné : docs/schalter/ETAT-CIBLE.json. Une entrée = { quelle, cle, prod, staging, fiche }.
//    quelle  c15             → app_state_c15_schalter.scharf de la porte `cle` (absente = false)
//            read_from       → app_config.read_from[cle] (absente = null)
//            schreib_zeile   → app_config.read_from["schreib_zeile.<cle>"]
//            lies_zeile      → app_config.read_from["lies_zeile.<cle>"]
//            kv_spiegel      → app_config.kv_spiegel[cle]
//            ma_schalter / matrix_schalter → colonne `cle` de la ligne unique
// ============================================================

/** La valeur LUE pour une entrée, depuis la sortie `ist` de la sonde SQL. */
export function gelesen(ist, quelle, cle) {
  const o = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const v = (x) => (x === undefined ? null : x);
  switch (quelle) {
    case "c15": return o(ist.c15)[cle] ?? false;
    case "read_from": return v(o(ist.read_from)[cle]);
    case "schreib_zeile": return v(o(ist.read_from)[`schreib_zeile.${cle}`]);
    case "lies_zeile": return v(o(ist.read_from)[`lies_zeile.${cle}`]);
    case "kv_spiegel": return v(o(ist.kv_spiegel)[cle]);
    case "ma_schalter": return v(o(ist.ma_schalter)[cle]);
    case "matrix_schalter": return v(o(ist.matrix_schalter)[cle]);
    default: throw new Error(`quelle inconnue : ${quelle}`);
  }
}

/** Les écarts entre le fichier cible et l'état lu, pour `welt` = "prod" | "staging".
 *  Rend aussi les portes c15 présentes en base mais absentes du fichier (nouvelle garde non décrite). */
export function abweichungen(cible, ist, welt) {
  if (welt !== "prod" && welt !== "staging") throw new Error(`monde inconnu : ${welt}`);
  const out = [];
  for (const e of cible.eintraege) {
    const soll = e[welt] === undefined ? null : e[welt];
    const lu = gelesen(ist, e.quelle, e.cle);
    if (JSON.stringify(lu) !== JSON.stringify(soll)) out.push({ quelle: e.quelle, cle: e.cle, voulu: soll, lu, fiche: e.fiche || null });
  }
  const bekannt = new Set(cible.eintraege.filter((e) => e.quelle === "c15").map((e) => e.cle));
  for (const t of Object.keys(ist.c15 || {}).sort()) if (!bekannt.has(t)) out.push({ quelle: "c15", cle: t, voulu: "(absente du fichier)", lu: ist.c15[t], fiche: null });
  return out;
}

/** Une ligne lisible par écart (pour le contrôle d'A). */
export function bericht(liste, welt) {
  if (!liste.length) return `ETAT-CIBLE ${welt} : 0 écart`;
  return [`ETAT-CIBLE ${welt} : ${liste.length} écart(s)`, ...liste.map((a) =>
    `  ${a.quelle} ${a.cle} : voulu ${JSON.stringify(a.voulu)}, lu ${JSON.stringify(a.lu)}${a.fiche ? ` (fiche ${a.fiche})` : ""}`)].join("\n");
}
