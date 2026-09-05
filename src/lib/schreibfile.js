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

// ============================================================
//  05.09.2026 (soir) · S10 — LA CONFIRMATION A LU CE QUE LE BANC NE POUVAIT
//  PAS VOIR : `spuelen()` VIDAIT DANS LE VIDE.
//
//  Le banc du matin donnait à la file un `schreiben` de banc — il rendait sa
//  promesse, l'horloge feinte la tenait, tout était vert. À l'écran, non :
//  trois lauf de suite, un nom posé sur une cellule du Kasten puis un
//  rechargement IMMÉDIAT, et le nom n'était nulle part au retour
//  (S10.confirm.json, repariert[1]).
//
//  LA RAISON. Le vrai `schreiben` est une requête RÉSEAU, et un `pagehide`
//  ne rend jamais la main : la page est détruite au premier point d'attente.
//  La file partait bien — elle partait vers un chemin que la page mourante
//  ne peut pas parcourir. VIDER N'EST PAS DÉPOSER.
//
//  D'OÙ LE NOTAIRE (`vormerken`). Au DERNIER SOUFFLE seulement, la file
//  fait d'abord un tour SYNCHRONE — sans un seul `await` — où chaque valeur
//  en attente est confiée à un dépôt qui, lui, survit à la page (côté app :
//  la file hors-ligne P8, en `localStorage`). L'écriture réseau part
//  ensuite, comme avant : si la page vit, elle aboutit et le dépôt s'efface
//  de lui-même ; si la page meurt, le dépôt reste et repart au démarrage.
//
//  L'ORDRE EST LA CORRECTION ELLE-MÊME : le tour du notaire couvre TOUTES
//  les clés AVANT la première attente. Une boucle qui déposerait clé par
//  clé, chacune suivie de son `await`, ne déposerait que la première.
// ============================================================

/**
 * @param {object} o
 * @param {(schluessel:string, wert:any)=>Promise<any>} o.schreiben  la porte du magasin
 * @param {number} [o.verzoegerung]  le repos de la frappe, en ms
 * @param {(e:Error, schluessel:string, wert:any)=>void} [o.aufFehler]  la voix de l'échec
 * @param {(schluessel:string, wert:any)=>any} [o.vormerken]  le NOTAIRE du dernier
 *        souffle : appelé en SYNCHRONE, il doit déposer sans réseau. Jamais
 *        appelé par le minuteur ordinaire — seulement par `spuelen(k,{letzterAtem:true})`.
 */
export function schreibFile({ schreiben, verzoegerung = 400, aufFehler = null, vormerken = null } = {}) {
  const minuteure = new Map();   // clé → id de setTimeout
  const wartend = new Map();     // clé → valeur en attente d'écriture

  const stoppen = (k) => {
    const t = minuteure.get(k);
    if (t != null) clearTimeout(t);
    minuteure.delete(k);
  };

  // LE TOUR DU NOTAIRE — SANS UN SEUL `await`, ET SUR TOUTES LES CLÉS.
  // C'est l'ordre qui est la correction : au dernier souffle, la page
  // s'arrête au premier point d'attente de l'écriture vraie. Un dépôt fait
  // clé par clé, chacun derrière son `await`, ne couvrirait que la première.
  const notarLauf = (keys) => {
    if (!vormerken) return 0;
    let n = 0;
    for (const k of keys) {
      if (!wartend.has(k)) continue;
      try { vormerken(k, wartend.get(k)); n += 1; }
      catch { /* le notaire ne fait jamais tomber une sortie de page */ }
    }
    return n;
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
    /** Vider : une clé nommée, ou tout. Rend le nombre d'écritures parties.
     *  `{letzterAtem:true}` — la page s'en va : le notaire passe d'abord sur
     *  toutes les clés, en synchrone, avant la moindre attente. */
    async spuelen(schluessel = null, optionen = null) {
      const keys = schluessel != null ? [String(schluessel)] : [...wartend.keys()];
      if (optionen && optionen.letzterAtem) notarLauf(keys);
      let n = 0;
      for (const k of keys) if (await jetztSchreiben(k)) n += 1;
      return n;
    },
    /** Cette clé est-elle en cours de frappe ? (garde anti-écho du 06.08) */
    hatOffene(schluessel) { return wartend.has(String(schluessel)); },
    /** Ce qui attend encore — pour un écran qui veut le dire. */
    offeneSchluessel() { return [...wartend.keys()]; },
    /** La valeur encore en attente sous cette clé (ou `undefined`). */
    offenerWert(schluessel) { return wartend.get(String(schluessel)); },
  };
}
