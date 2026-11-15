// ============================================================
//  HOTFIX 15.11 (lenteur, chaîne du chat) — QUELS GROUPES DU BILAN SERVEUR
//  LE CLIENT DOIT-IL RELIRE LUI-MÊME ?
//
//  `chat_faden_bilanz` ne voit que app_state. Un groupe qui contient une part
//  propre au salarié (kvEigen) ou une clé lue par la porte des tables est dit
//  « unsicher » : le client le relit comme avant.
//
//  MESURÉ en prod (journal d'API, 12:24Z, téléphone) : la boîte des
//  Abteilungen demande ≈ 960 fils candidats (un par service et par nom), dont
//  18 existent. Avec kvs:chat = tables, TOUS étaient « unsicher » : ≈ 960 clés
//  relues par lots de 60, 16 allers à ≈ 300 ms de serveur.
//
//  LA RÈGLE AJOUTÉE : un fil que CE navigateur lit par la porte des LIGNES
//  (lies_zeile allumé pour son domaine) et pour lequel le serveur ne rend
//  AUCUNE ligne de bilan n'existe pas dans app_state. La porte des lignes
//  répond « fehlt » pour la même raison (elle lit app_state d'abord), et le
//  client traite déjà « fehlt » comme absent. Il n'est donc plus « unsicher ».
//  Un fil qui EXISTE reste « unsicher » et se relit comme avant.
// ============================================================

/** Indices des groupes que le client relit lui-même.
 *  @param {string[][]} gruppen   groupes de clés envoyés au serveur
 *  @param {Array<{gruppe:number}>|null} zeilen  lignes rendues par le serveur
 *  @param {{eigen:(k:string)=>boolean, tabelle:(k:string)=>boolean, zeile:(k:string)=>boolean}} regeln */
export function bilanzUnsicher(gruppen, zeilen, regeln) {
  const { eigen, tabelle, zeile } = regeln || {};
  const da = new Set((Array.isArray(zeilen) ? zeilen : []).map((z) => z && z.gruppe));
  const sicherAbwesend = (k, i) => { try { return !da.has(i) && !!(zeile && zeile(k)); } catch { return false; } };
  const aus = [];
  (Array.isArray(gruppen) ? gruppen : []).forEach((g, i) => {
    if ((Array.isArray(g) ? g : []).some((k) => (eigen && eigen(k)) || ((tabelle && tabelle(k)) && !sicherAbwesend(k, i)))) aus.push(i);
  });
  return aus;
}
