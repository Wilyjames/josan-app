// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — LE MIROIR DU TÉLÉPHONE PART EN LOT.
//
//  Constaté en production : 106 appels à la fonction `notify` en une minute,
//  par un seul téléphone. Cause, reproduite au banc : tant que la carte des
//  clés (app_config) n'est pas lue, la cloche prend l'ancien chemin (« kv »)
//  et son miroir faisait UN APPEL PAR CLOCHE, posée ou retirée ; une vue qui
//  en émet cent faisait cent appels. Un appel tombé n'était jamais rejoué.
//
//  Ici, une seule file par onglet :
//   ① ce qui arrive ensemble part ensemble, par la porte qui sait déjà
//     recevoir une liste (glocke_senden / glocke_zurueckziehen, celles du
//     chemin normal) ; au plus un passage par seconde ;
//   ② la même cloche posée deux fois ne garde que sa dernière version ; posée
//     puis retirée, seul le retrait part (et l'inverse) ;
//   ③ une panne passagère se rejoue après 2, 6, 18, 54 puis 120 s, pas plus ;
//     dès le premier échec le lot est aussi gardé sur l'appareil
//     (warteschlange.js), d'où il repart au retour du réseau ou à
//     l'ouverture suivante. La base reconnaît la cloche à son identifiant :
//     un rejeu n'en crée jamais une seconde ;
//   ④ un refus ne fait pas tomber les autres : le lot est coupé en deux,
//     jusqu'à la cloche refusée (huit refus au plus), et elle seule repasse par `notify`, dont les
//     droits diffèrent (la réponse d'un fil privé). Une base sans la porte de
//     lot garde `notify` pour toutes, l'une après l'autre, une par seconde.
//  Module sans import : le banc le joue avec de fausses portes.
// ============================================================
export const PAUSE_MS = 1000;
export const LOT_MAX = 100;
export const REFUS_MAX = 8;
export const WARTEN_MS = [2000, 6000, 18000, 54000, 120000];

/** Une réponse qui dit « pas maintenant » : réseau, délai, session à renouveler, trop d'appels, 5xx.
 *  Le statut décide avant le code (un 503 de l'API en porte un : PGRST002). */
export function voruebergehend(error, status, sonst = () => false) {
  if (!error) return false;
  const s = Number(status == null ? error.status : status);
  if (s === 0 || s === 401 || s === 408 || s === 429 || s >= 500) return true;
  return s >= 400 ? false : !!sonst(error);
}
const tuerFehlt = (error, status) => Number(status) === 404 || ["PGRST202", "42883"].includes(String((error && error.code) || ""));

/** Les portes : `bereit()` → oui / non (jette si on ne sait pas) ; `senden(liste)` et `zurueck(ids)` → { error, status } ;
 *  `einzeln(n)` et `einzelnZurueck(ids)` : `notify`, vrai = panne passagère ; `behalten` / `vergessen` : la file de l'appareil ; `nachher()` : après un passage réussi. */
export function spiegelSammler({ bereit, senden, zurueck: zurueckRufen, einzeln, einzelnZurueck, behalten, vergessen, nachher, sonst, melden = () => {}, zufall = Math.random }) {
  const offen = new Map();   // identifiant → { art: "senden", n, immer } | { art: "zurueck" }
  const unterwegs = new Map();   // le passage en cours
  let laeuft = false, uhr = null, versuch = 0, letzter = -Infinity;

  const stellen = (ms) => { if (!uhr) uhr = setTimeout(() => { uhr = null; leeren(); }, ms); };
  const anstossen = () => { if (!laeuft && offen.size) stellen(Math.max(0, letzter + PAUSE_MS - Date.now())); };

  /** Rend les cloches qui n'ont pas pu partir (panne passagère). `rest` : combien de refus ce passage peut encore chercher par moitiés. */
  async function lotSenden(liste, rest) {
    if (rest.n > 0) {
      const { error, status } = await senden(liste);
      if (!error) return [];
      if (voruebergehend(error, status, sonst)) return liste;
      rest.n = tuerFehlt(error, status) ? 0 : rest.n - 1;
      if (liste.length > 1 && rest.n > 0) {
        const m = Math.ceil(liste.length / 2);
        return [...await lotSenden(liste.slice(0, m), rest), ...await lotSenden(liste.slice(m), rest)];
      }
    }
    for (let i = 0; i < liste.length; i++) {
      if (rest.einzeln++) await new Promise((r) => setTimeout(r, PAUSE_MS));
      if (await einzeln(liste[i])) return liste.slice(i);
      unterwegs.delete(String(liste[i].id));
    }
    return [];
  }

  async function durchgang(lot) {
    const ketteDa = await bereit();
    const dran = lot.filter(([, e]) => ketteDa || e.immer);
    const zurueck = dran.filter(([, e]) => e.art === "zurueck").map(([id]) => id), neue = dran.filter(([, e]) => e.art === "senden").map(([, e]) => e.n);
    const rest = new Set();
    if (zurueck.length) {
      const { error, status } = await zurueckRufen(zurueck);
      if (error && (voruebergehend(error, status, sonst) || await einzelnZurueck(zurueck))) for (const id of zurueck) rest.add(id);
    }
    if (neue.length) for (const n of await lotSenden(neue, { n: REFUS_MAX, einzeln: 0 })) rest.add(String(n.id));
    return dran.filter(([id]) => rest.has(id));
  }

  async function leeren() {
    if (laeuft || !offen.size) return;
    laeuft = true; letzter = Date.now();
    for (const [id, e] of [...offen].slice(0, LOT_MAX)) { offen.delete(id); unterwegs.set(id, e); }
    const lot = [...unterwegs];
    let rest;
    try { rest = await durchgang(lot); } catch (e) { melden(e); rest = lot; }
    // Ce qui est arrivé entre-temps pour la même cloche est plus neuf : l'ancien ne revient pas.
    const wieder = rest.filter(([id]) => !offen.has(id)), bleibt = new Set(wieder.map(([id]) => id));
    if (versuch) vergessen(lot.map(([id]) => id).filter((id) => !bleibt.has(id) && !offen.has(id)));
    const posen = wieder.filter(([, e]) => e.art === "senden").map(([, e]) => e.n);
    if (posen.length) { vergessen(posen.map((n) => n.id)); await Promise.resolve(behalten(posen)).catch(melden); }
    unterwegs.clear(); laeuft = false; letzter = Date.now();
    if (wieder.length && versuch < WARTEN_MS.length) {
      const neuer = [...offen]; offen.clear();
      for (const [id, e] of [...wieder, ...neuer]) { offen.delete(id); offen.set(id, e); }
      return stellen(WARTEN_MS[versuch++] * (1 + zufall() * 0.25));
    }
    if (wieder.length) melden(new Error(`${wieder.length} Meldung(en) nicht an das Telefon gesendet ; sie warten auf dem Gerät`));
    versuch = 0;
    if (offen.size) anstossen(); else if (!wieder.length) nachher();
  }

  return {
    /** `immer` : sans demander si la chaîne du téléphone est installée (Doppelschreiben). */
    senden(n, immer = false) { const id = String(n.id); vergessen([id]); offen.delete(id); offen.set(id, { art: "senden", n, immer }); anstossen(); },
    zurueckziehen(ids) { for (const id of ids.map(String)) { offen.delete(id); offen.set(id, { art: "zurueck" }); } vergessen(ids.map(String)); anstossen(); },
    /** L'onglet se ferme : ce qui n'est pas encore parti reste sur l'appareil. */
    sichern() { const l = [...unterwegs].filter(([id]) => !offen.has(id)).concat([...offen]).map(([, e]) => e).filter((e) => e.art === "senden").map((e) => e.n); if (l.length) return behalten(l); },
    anzahl: () => offen.size,
  };
}
