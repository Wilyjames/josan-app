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
export function schreibFile({ schreiben, verzoegerung = 400, aufFehler = null, vormerken = null, belegen = null } = {}) {   // HOTFIX 13.11 plan : `belegen(k)` inscrit la clé au registre des saisies (modules/pwa/neue-version.js, eingabeBeginnt) tant qu'elle attend OU vole, et rend sa libération — le rechargement d'une mise à jour attend
  const minuteure = new Map(); const belegt = new Map(); const halten = (k) => { if (!belegen || belegt.has(k)) return; try { const frei = belegen(k); belegt.set(k, typeof frei === "function" ? frei : () => {}); } catch { /* le registre ne bloque jamais la saisie */ } }; const loslassen = (k) => { if (wartend.has(k) || laeuft.has(k)) return; const frei = belegt.get(k); if (!frei) return; belegt.delete(k); try { frei(); } catch { /* témoin */ } };   // clé → id de setTimeout · HOTFIX 13.11 plan : belegt = clé → libération rendue par `belegen`
  const wartend = new Map();     // clé → valeur en attente d'écriture
  const imFlug = new Map();      // D-1 (11.11.2026) : clé → valeur EN VOL (retirée de `wartend`, réseau pendant)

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
      // D-1 (11.11.2026, l-revue-d) : la valeur EN VOL aussi — sinon, page fermée pendant son réseau
      // (relecture de writeWeekZusammengefuehrt), elle n'est déposée nulle part. La plus neuve d'abord.
      const wert = wartend.has(k) ? wartend.get(k) : imFlug.has(k) ? imFlug.get(k) : undefined;
      if (!wartend.has(k) && !imFlug.has(k)) continue;
      try { vormerken(k, wert); n += 1; }
      catch { /* le notaire ne fait jamais tomber une sortie de page */ }
    }
    return n;
  };

  // ============================================================
  //  11.09.2026 · VT2609 — LA FILE RETARDAIT, ELLE NE SÉRIALISAIT PAS.
  //
  //  Trouvé par la campagne : quinze Schichten posées d'affilée dans la même
  //  semaine, cinq passent, dix se font refuser « Daten wurden zwischenzeitlich
  //  geändert ». Ce message n'arrive qu'APRÈS les dix reprises de la garde de
  //  version (storage.js, KOLLISION_MELDUNG) : quelque chose se battait avec
  //  lui-même sans relâche.
  //
  //  C'était cette file. `jetztSchreiben` est asynchrone et n'avait AUCUNE
  //  garde d'écriture en cours : pendant qu'une requête réseau volait pour une
  //  clé, le minuteur suivant de la MÊME clé en lançait une seconde. Les deux
  //  partaient avec la version lue avant le vol de la première ; la seconde
  //  arrivait donc toujours périmée, et la reprise s'épuisait à courir après
  //  une version que sa jumelle bougeait sous elle.
  //
  //  LA GARDE : une écriture en vol PAR CLÉ. Une seconde demande ne part pas
  //  en parallèle ; elle attend la fin de la première, puis écrit la DERNIÈRE
  //  valeur en attente — ce que l'utilisateur a tapé en dernier, jamais une
  //  valeur intermédiaire. La règle « une clé ne porte qu'une valeur en
  //  attente » est conservée, et rien ne se sérialise entre clés différentes :
  //  deux modules qui écrivent chacun le sien ne s'attendent pas.
  // ============================================================
  const laeuft = new Map(); const haelt = new Map();   // clé → promesse de l'écriture en vol · K11 23.12 : clé → { p, an, los } — tenue dès que l'écriture n'attend plus que le réseau

  /** Écrit MAINTENANT ce qui attend sous cette clé. Ne lève jamais.
   *  Rend `true` si une valeur est partie (ou partira au tour d'après, une
   *  écriture de la même clé étant déjà en vol). */
  const jetztSchreiben = async (k) => {
    stoppen(k);
    // Une écriture de CETTE clé vole déjà : on attend sa fin plutôt que d'en
    // lancer une seconde à côté. C'est la seule ligne qui manquait.
    if (laeuft.has(k)) { try { await laeuft.get(k); } catch { /* la voix a déjà parlé */ } }
    if (!wartend.has(k)) { loslassen(k); return false; }
    const wert = wartend.get(k);
    // On retire AVANT d'écrire : si l'écriture prend du temps et qu'une
    // nouvelle frappe arrive entre-temps, elle repose sa propre attente et
    // ne se fait pas manger par la fin de celle-ci. Cette frappe-là garde son
    // repos de 400 ms (banc ⑨ du 05.09) : la garde ne la précipite pas.
    wartend.delete(k);
    const frei = belegen && planFunklochAn() ? haltOffen() : null; if (frei) haelt.set(k, frei); else haelt.delete(k);   // K11 23.12 : l'attente du réseau rend la main à `fertig`
    const vol = (async () => {
      try { await (belegen ? mitFunkloch(k, wert, schreiben, { beginnt: () => frei && frei.los(), sagen: (e) => { try { if (aufFehler) aufFehler(e, k, wert); } catch { /* la voix ne casse rien */ } } }) : schreiben(k, wert)); }   // K11 23.12 : seule la file du plan passe `belegen` ; clé AUS = l'appel d'hier
      catch (e) { if (aufFehler) { try { aufFehler(e, k, wert); } catch { /* la voix ne casse rien */ } } }
    })();
    laeuft.set(k, vol); imFlug.set(k, wert);
    try { await vol; } finally { if (laeuft.get(k) === vol) { laeuft.delete(k); imFlug.delete(k); } loslassen(k); }
    return true;
  };

  return {
    /** Poser une valeur : elle partira après le repos, ou au premier souffle. */
    plane(schluessel, wert) {
      const k = String(schluessel);
      wartend.set(k, wert); halten(k); if (belegen) funklochAblegen(k, wert);   /* K11 23.12 : pendant l'attente, la plus neuve aussi est sur l'appareil (page tuée sans dernier souffle) */
      stoppen(k);
      minuteure.set(k, setTimeout(() => { jetztSchreiben(k); }, verzoegerung));
    },
    /** Vider : une clé nommée, ou tout. Rend le nombre d'écritures parties.
     *  `{letzterAtem:true}` — la page s'en va : le notaire passe d'abord sur
     *  toutes les clés, en synchrone, avant la moindre attente. */
    async spuelen(schluessel = null, optionen = null) {
      const keys = schluessel != null ? [String(schluessel)] : [...wartend.keys()];
      if (optionen && optionen.letzterAtem) notarLauf(schluessel != null ? keys : [...new Set([...keys, ...imFlug.keys()])]);
      let n = 0;
      for (const k of keys) if (await jetztSchreiben(k)) n += 1;
      return n;
    },
    /** K4-PLUS (29.10.2026) : rend une promesse tenue quand cette clé n'a plus
     *  rien en attente NI en vol — la valeur est partie (succès ou échec, la
     *  voix `aufFehler` a parlé). D'abord un tour de tâche : la mise à l'écran
     *  qui appelle `plane` peut encore être dans la file de React. Ne lève
     *  jamais ; au plus `maxRunden` attentes (une frappe continue relance le
     *  repos à chaque fois). */
    async fertig(schluessel, maxRunden = 50) {
      const k = String(schluessel);
      await new Promise((r) => setTimeout(r, 0));
      for (let i = 0; i < maxRunden; i++) {
        if (laeuft.has(k)) { const h = haelt.get(k); try { await (h ? Promise.race([laeuft.get(k), h.p]) : laeuft.get(k)); } catch { /* la voix a déjà parlé */ } if (h && h.an && laeuft.has(k)) return true; continue; }
        if (wartend.has(k)) { await new Promise((r) => setTimeout(r, verzoegerung)); continue; }
        return true;
      }
      return false;
    },
    /** Cette clé est-elle en cours de frappe ? (garde anti-écho du 06.08) */
    hatOffene(schluessel) { return wartend.has(String(schluessel)); }, schreibtGerade(schluessel) { return laeuft.has(String(schluessel)); },   // HOTFIX 13.11 plan : `schreibtGerade` = écriture EN VOL ; la garde anti-écho d'App.jsx la compte (une relecture pendant le vol effaçait la saisie)
    /** Ce qui attend encore — pour un écran qui veut le dire. */
    offeneSchluessel() { return [...wartend.keys()]; },
    /** La valeur encore en attente sous cette clé (ou `undefined`). */
    offenerWert(schluessel) { return wartend.get(String(schluessel)); },
  };
}
import { funklochAblegen, mitFunkloch, planFunklochAn } from "./planFunkloch.js";   // import en bas : les lignes du haut sont citées par numéro
function haltOffen() { const h = { an: false }; h.p = new Promise((r) => { h.los = () => { h.an = true; r(); }; }); return h; }
