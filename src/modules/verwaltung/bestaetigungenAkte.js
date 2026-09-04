// ============================================================
//  04.09.2026, ronde ABC (liste A n°4) — CE QUE LA PERSONALAKTE LIT DES
//  CONFIRMATIONS. Logique PURE, sans React : deux lectures des magasins de
//  la confirmation (`state:conf2`, `state:warueck`), filtrées sur UN homme.
//
//  Elle vit à part de l'écran pour deux raisons : un fichier de composant
//  n'exporte que des composants (règle de la maison, `react-refresh`), et
//  ces deux fonctions se jouent au banc sans monter quoi que ce soit.
// ============================================================
import { gleicherName, namensSchluessel } from "../../lib/format.js";

/** Les entrées de `state:conf2` qui concernent CE Mitarbeiter, à plat : une
 *  ligne par vacation répondue. La clé porte le jour et le nom
 *  (`${tag}_${namensSchluessel(name)}`, bestaetigung/logic.js `wKey`) — on ne
 *  devine pas le nom, on le compare par la clé de nom de la maison (n°321 :
 *  deux orthographes d'un même homme sont le même homme). */
export function bestaetigungenVon(conf2, name) {
  const schluessel = namensSchluessel(name || "");
  if (!schluessel) return [];
  const zeilen = [];
  for (const [k, eintrag] of Object.entries(conf2 || {})) {
    const trenner = String(k).indexOf("_");
    if (trenner < 0) continue;
    if (String(k).slice(trenner + 1) !== schluessel) continue;
    const tag = String(k).slice(0, trenner);
    for (const [schichtKey, e] of Object.entries((eintrag && eintrag.schichten) || {})) {
      if (!e || typeof e !== "object") continue;
      zeilen.push({ tag, schichtKey, st: e.st || "offen", ts: e.ts || eintrag.ts || null,
        quelle: e.quelle || "app", stellvertretend: !!e.stellvertretend,
        erfasstVon: e.erfasst_von || "", grund: e.grund || "",
        baustelle: (e.snap && (e.snap.b || e.snap.baustelle)) || "" });
    }
  }
  return zeilen.sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

/** Les retours transcrits pour CE Mitarbeiter (WhatsApp, téléphone), y
 *  compris ceux que personne n'a encore validés — c'est justement ceux-là
 *  qu'aucun autre écran ne montre au dossier. */
export function rueckmeldungenVon(rueck, name) {
  return (Array.isArray(rueck) ? rueck : [])
    .filter((r) => r && gleicherName(r.name, name))
    .sort((a, b) => String(b.empfangen_am || b.ts || "").localeCompare(String(a.empfangen_am || a.ts || "")));
}
