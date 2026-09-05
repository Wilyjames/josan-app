// ============================================================
//  LA FILE D'ÉCRITURE QUI SE VIDE AVANT DE MOURIR.
//
//  05.09.2026 · S10 (et le même incident mesuré le même jour sous S07 et
//  S08) — le semis du Wochenplan NE PERSISTAIT PAS : un nom posé sur une
//  cellule du Kasten disparaissait « à la navigation fraîche suivante »,
//  sans un mot, sans erreur, sans trace. Trois voies l'ont rencontré, et
//  aucune n'a pu établir le sol de septembre.
//
//  LA CAUSE, dans `App.jsx` : `saveWeekDebounced` posait un `setTimeout` de
//  400 ms et RIEN ne le rattrapait. Le minuteur vit dans la page ; si la
//  page s'en va — rechargement, fermeture d'onglet, retour au coffre, mise
//  en arrière-plan par le système — il meurt avec elle. Ce qui a été tapé
//  dans les 400 dernières millisecondes n'est jamais parti au magasin. Le
//  §14.3 avait donné à l'écriture une VOIX quand elle échoue ; il ne lui
//  avait pas donné de dernier souffle quand la page part.
//
//  Ce n'est pas une affaire de sonde : un planificateur qui pose un nom et
//  ferme son onglet dans la seconde perd la cellule, et l'app lui a dit
//  qu'elle était là — elle était à l'écran.
//
//  CE QUE FAIT CE FICHIER, et rien de plus : il tient la file (une valeur
//  en attente par clé), il la retarde, et il sait la VIDER sur ordre. Pur,
//  sans DOM, sans React : l'écran branche le dernier souffle (`pagehide`,
//  passage en arrière-plan, démontage) sur `spuelen()`.
//
//  Trois propriétés que le banc épingle :
//   · une clé ne porte qu'UNE valeur en attente — la dernière frappe gagne ;
//   · `spuelen()` écrit TOUT DE SUITE ce qui attend, et le minuteur qui
//     restait ne réécrit pas une seconde fois ;
//   · une écriture qui échoue ne fait jamais tomber l'appelant — elle passe
//     par `aufFehler`, exactement comme le `catch` du §14.3.
// ============================================================

/**
 * @param {object} o
 * @param {(schluessel:string, wert:any)=>Promise<any>} o.schreiben  la porte du magasin
 * @param {number} [o.verzoegerung]  le repos de la frappe, en ms
 * @param {(e:Error, schluessel:string, wert:any)=>void} [o.aufFehler]  la voix de l'échec
 */
export function schreibFile({ schreiben, verzoegerung = 400, aufFehler = null } = {}) {
  const minuteure = new Map();   // clé → id de setTimeout
  const wartend = new Map();     // clé → valeur en attente d'écriture

  const stoppen = (k) => {
    const t = minuteure.get(k);
    if (t != null) clearTimeout(t);
    minuteure.delete(k);
  };

  /** Écrit MAINTENANT ce qui attend sous cette clé. Ne lève jamais. */
  const jetztSchreiben = async (k) => {
    stoppen(k);
    if (!wartend.has(k)) return false;
    const wert = wartend.get(k);
    // On retire AVANT d'écrire : si l'écriture prend du temps et qu'une
    // nouvelle frappe arrive entre-temps, elle repose sa propre attente et
    // ne se fait pas manger par la fin de celle-ci.
    wartend.delete(k);
    try { await schreiben(k, wert); }
    catch (e) { if (aufFehler) { try { aufFehler(e, k, wert); } catch { /* la voix ne casse rien */ } } }
    return true;
  };

  return {
    /** Poser une valeur : elle partira après le repos, ou au premier souffle. */
    plane(schluessel, wert) {
      const k = String(schluessel);
      wartend.set(k, wert);
      stoppen(k);
      minuteure.set(k, setTimeout(() => { jetztSchreiben(k); }, verzoegerung));
    },
    /** Vider : une clé nommée, ou tout. Rend le nombre d'écritures parties. */
    async spuelen(schluessel = null) {
      const keys = schluessel != null ? [String(schluessel)] : [...wartend.keys()];
      let n = 0;
      for (const k of keys) if (await jetztSchreiben(k)) n += 1;
      return n;
    },
    /** Cette clé est-elle en cours de frappe ? (garde anti-écho du 06.08) */
    hatOffene(schluessel) { return wartend.has(String(schluessel)); },
    /** Ce qui attend encore — pour un écran qui veut le dire. */
    offeneSchluessel() { return [...wartend.keys()]; },
  };
}
