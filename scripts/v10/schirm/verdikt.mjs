// ============================================================
//  V10 · SCHIRM — CE QU'UN LAUF A LE DROIT DE CONCLURE.
//
//  03.09.2026 (soir) — K-1761 §3 · LA GARDE DE K-1713 ETAIT MORTE DANS LE
//  MODE QUE LA MAISON A ADOPTE LE MEME JOUR.
//
//  K-1713 avait pose la bonne loi (« un lauf qui n'a PAS PU mesurer ne
//  rend pas un vert, il rend SANS MESURE ») mais sur UNE SEULE premisse :
//  le JETON VIT devant un ecran indecis. Depuis K-1715 §1, le couloir du
//  pool part `--ohne-sitzung` : au premier tour le jeton est ABSENT PAR
//  CONSTRUCTION, la premisse est donc TOUJOURS fausse — et un lauf qui
//  n'avait joue que 5 sondes sur 34 rendait « SCHIRM: VERT », exit 0
//  (SCHIRM-COULOIR-A-LOKAL2.json : 29 lignes « saut … », 5 vertes, code
//  0). Le lauf voisin, jeton vivant, rendait « OHNE MESSUNG » sur le MEME
//  nombre de sondes non jouees (30) : c'etait la vivacite du jeton, et
//  non l'absence de mesure, qui decidait du verdict.
//
//  LA PREMISSE JUSTE EST LE FAIT LUI-MEME : des sondes qui devaient etre
//  mesurees ne l'ont PAS ETE. Peu importe pourquoi, peu importe le jeton.
//  Le motif du jeton reste quand il existe — c'est lui qui repare — mais
//  il ne conditionne plus rien.
//
//  Cette decision vit ICI, en fonction PURE, pour qu'un banc puisse la
//  JOUER : schirm.mjs est un lauf autonome (top-level await, Chrome
//  ouvert a l'import) que personne ne peut importer pour l'interroger.
// ============================================================

/** LE VERDICT D'UN LAUF QUI N'A PAS TOUT MESURE.
 *
 *  @param sondes      les lignes du rapport (chacune porte son `verdict`)
 *  @param geplant     combien de sondes le lauf s'etait donne a jouer
 *  @param ohneMessung ce que la page de garde a deja conclu (K-1713)
 *  @param sprungGrund le motif que la page de garde a rendu, s'il existe
 *  @param verdict     le verdict des sondes jouees ("VERT" | "ROUGE")
 *  @returns {{verdict:string, ohneMessung:boolean, sprungGrund:string|null,
 *             uebersprungen:number, gespielt:number, exitCode:number}}
 */
export function laufVerdikt({ sondes = [], geplant = 0, ohneMessung = false, sprungGrund = null, verdict = "VERT" } = {}) {
  const sautes = sondes.filter((s) => s.verdict === "UEBERSPRUNGEN");
  const gespielt = sondes.length - sautes.length;

  // K-1761 §3 : l'absence de mesure suffit. Le jeton ne decide pas du verdict.
  let ohne = !!ohneMessung;
  let grund = sprungGrund || null;
  if (sautes.length && !ohne) {
    ohne = true;
    grund = grund
      || `SANS MESURE : ${sautes.length} sonde(s) sur ${geplant} n'ont PAS PU etre mesurees`
        + ` — ${sautes[0].motif || "motif non rendu"} (K-1761 §3 : l'absence de mesure suffit, le jeton ne decide pas du verdict)`;
  }

  // Le ROUGE l'emporte : un fait mesure et faux vaut plus qu'une absence
  // de mesure, et il porte une reparation (K-1713).
  const endgueltig = ohne && verdict === "VERT" ? "OHNE MESSUNG" : verdict;
  return {
    verdict: endgueltig,
    ohneMessung: ohne,
    sprungGrund: grund,
    uebersprungen: sautes.length,
    gespielt,
    // K-1713 : trois etats, trois codes. VERT 0, ROUGE 1, SANS MESURE 2.
    exitCode: endgueltig === "VERT" ? 0 : (endgueltig === "OHNE MESSUNG" ? 2 : 1),
  };
}
