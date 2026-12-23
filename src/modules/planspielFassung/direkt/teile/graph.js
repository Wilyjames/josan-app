// Script d'origine : ausfuhr/f/g2.js. L'état commun de la semaine (STUNDE) et le graphe des objets réels (GRAPH), par les modules de l'app.
// Trois points changés pour le direct :
//  . jour, lundi et heure viennent du passage (K) ;
//  . les réponses (state:conf, state:conf2) sont relues à CHAQUE passage : v2BestaetigungLaden ne les lit qu'une fois, une Zusage resterait invisible ;
//  . la file des cas est relue elle aussi (dans l'app, le Kompass la tient ; sans lui elle vaudrait « nicht gelesen »).
// Une lecture tombée vaut null : l'app rend dans ce cas son miroir de l'appareil, qui n'est pas une lecture fraîche.
const P1222 = {
  dinge: () => import('../../../planspiel1215/host/plan1222/dinge/laden.js'),
  anschluss: () => import('../../../planspiel1215/host/plan1222/stunde/anschluss.js'),
  stand: () => import('../../../planspiel1215/host/plan1222/stunde/stand.js'),
}

/** Une clé de l'app → { da, wert } ; da = le serveur vient de répondre (une clé absente : da, wert null). Un repli de l'appareil : pas lu. */
export async function frisch(SG, key) {
  try { const r = await SG.sGetStand(key, null); return r.gefallen ? { da: false, wert: null } : { da: true, wert: r.wert ?? null } } catch { return { da: false, wert: null } }
}
/** L'étiquette de semaine (« 21.12-27.12.26 ») du lundi demandé, dans les semaines lues ; null = cette semaine n'est pas au plan. */
export const wochenTag = (weeks, montag, montagVon) => { const w = (Array.isArray(weeks) ? weeks : []).find((x) => montagVon(x) === montag); return (w && w.tag) || null }

export const teil = {
  name: 'graph', braucht: ['Q', 'AS'], liefert: ['APP', 'CONF2', 'GRAPH', 'HEUTE', 'JETZT', 'MONTAG', 'STUNDE', 'WA'],
  tabellen: ['bestaetigung_kv_eintraege', 'schicht_bestaetigungen', 'wochenplan_versand', 'planung_kv_eintraege', 'statistik_kv_eintraege', 'zwilling_fakten', 'zwilling_katalog', 'app_state', 'kv_zeilen'],
  async rechne(K) {
    const [D, A, B, SG, W, { bestaetigungRepository }, Z, { montagVon }] = await Promise.all([P1222.dinge(), P1222.anschluss(), P1222.stand(), import('../../../../lib/storage.js'), import('../../../../lib/woche.js'),
      import('../../../bestaetigung/repository.js'), import('../../../zwillingZustand/laden.js'), import('../../../planspiel1215/host/plan1222/dinge/ausApp.js')])
    const HEUTE = K.heute, MONTAG = K.montag, JETZT = new Date(K.jetzt), ld = K.Q.leitstand || {}
    const [conf, conf2, wa] = await Promise.all(['state:conf', 'state:conf2', 'state:wa'].map((k) => frisch(SG, k)))
    // la porte de l'app est posée par son chemin à elle, après la preuve que les réponses sont fraîches ; sinon « Bestätigungen nicht gelesen »
    const gesetzt = conf.da && conf2.da && await bestaetigungRepository.list(wochenTag(ld.weeks, MONTAG, montagVon)).then(() => true, () => false)
    const tor = gesetzt && W.bestaetigungsTorLesen() != null, CONF2 = conf2.wert, WA = wa.wert
    // la file des cas : une réponse, ou « nicht gelesen » (jamais la file d'avant à la place)
    const datei = await Promise.resolve(Z.zustandNeuLesen()).catch(() => null)
    const f = datei ? A.faelleDesProfils(K.profil, datei, { jetzt: JETZT }) : { faelle: null, regelStand: {}, am: null }
    const STUNDE = B.standBauen({ daten: ld, faelle: f.faelle, faelleAm: f.am, regelStand: f.regelStand, bestaetigungen: tor, wirdGelesen: [], heute: HEUTE, jetzt: JETZT, zeitraum: null, conf2: CONF2, wa: WA })
    const APP = { _q: K.Q, _heute: HEUTE, _profil: K.profil }
    // le calcul de la semaine passe par le Worker de l'app (dingeLaden) : l'écran ne se fige pas
    const GRAPH = await D.dingeLaden({ app: APP, stand: STUNDE, profil: K.profil, montag: MONTAG })
    return { APP, CONF2, GRAPH, HEUTE, JETZT, MONTAG, STUNDE, WA }
  },
}
