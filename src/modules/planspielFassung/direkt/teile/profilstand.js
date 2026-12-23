// SJE, SJEF, APPS, PSTAND, PM : l'état et le modèle de chacun des 15 profils (scripts d'origine : f/p4.js et le recalcul en tête de f/profil.js, réunis : PM n'est livré qu'une fois).
import { innenLeser } from '../hilfe/innenLauf.js'
import { wochenTag } from '../profile/woche.js'
export const teil = {
  name: 'profilstand', braucht: ['Q', 'I', 'IQ', 'APP', 'CONF2', 'WA', 'GRAPH', 'FUNK', 'PROFILKONTEN', 'FILES'], liefert: ['SJE', 'SJEF', 'APPS', 'PSTAND', 'PM'],
  tabellen: ['app_state', 'zwilling_soll', 'zwilling_autonomie'],
  // les clés qu'il lit vraiment, relevées sur le monde inventé (chefin) : une autre clé tombée ne le touche pas
  schluessel: ['app:stammdaten', 'state:antraege', 'state:auditmappen', 'state:conf', 'state:conf2', 'state:dateien_status', 'state:datencenter', 'state:dokumentationen', 'state:durchfuehrung', 'state:fahrgemeinschaft', 'state:fahrgemeinschaft_probleme', 'state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaften', 'state:fuelreq', 'state:fuhrpark', 'state:hinweise', 'state:ln', 'state:material', 'state:nichtkonformitaeten', 'state:notifstatus', 'state:notifv2', 'state:qualis', 'state:unterkunft', 'state:unterkunft_probleme', 'state:unterkunft_vertraege', 'state:unterkunft_zuordnungen', 'state:verwaltung', 'state:wa', 'state:wa_ohne'],
  async rechne(K) {
    const [M, SC, Q2, D, B, ZA, WL2, W, Z, EF] = await Promise.all([import('../../../planspiel1215/host/plan1222/motor/befunde.js'), import('../../../planspiel1215/host/plan1222/profile/schirme.js'), import('../../../planspiel1215/host/plan1222/profile/quellen1222.js'),
      import('../../../planspiel1215/host/plan1222/profile/daten.js'), import('../../../planspiel1215/host/plan1222/stunde/stand.js'), import('../../../planspiel1215/host/plan1222/stunde/ziele.js'), import('../../../v2/personal/lesen/wocheLesen.js'),
      import('../../../../lib/woche.js'), import('../../../../lib/v2Zufuhr.js'), import('../../../../lib/einFenster1222.js')])
    const { Q, FILES, FUNK, CONF2, WA } = K, jetzt = new Date(K.jetzt), wochen = (Q.leitstand && Q.leitstand.weeks) || []
    // la porte des confirmations : posée par l'app ; sinon lue une fois, comme l'app le fait
    if (W.bestaetigungsTorLesen() == null) { await Z.v2BestaetigungLaden(wochenTag(K.montag)).catch(() => null) }
    const SJE = {}, SJEF = {}, lesen = await innenLeser(K)
    await Promise.all(M.BEFUND_DOMAENEN.map(async (d) => { try { const r = await lesen({ domaene: d, ziel: null }); SJE[d] = (r && r.modell) || null } catch (e) { SJE[d] = null; SJEF[d] = String((e && e.message) || e) } }))
    const sicher = (f) => { try { return f() } catch { return null } }
    const APPS = { ...K.APP, _p22Schirme: { je: SJE, schichten: sicher(() => WL2.schichtenAusWochen(wochen)), zeit: jetzt.toISOString(), geteilt: sicher(() => SC.geteiltAus(K.GRAPH, K.heute)) } }
    const namen = Object.fromEntries(K.PROFILKONTEN.konten.filter((k) => k.name).map((k) => [k.id, k.name])), fk = { vertretungsplan: FUNK.vertretungsplan, stamm: FUNK.stamm, namen }
    const tor = W.bestaetigungsTorLesen() != null, PSTAND = {}, PM = {}
    // seule la file des cas change d'un profil à l'autre : les mesures de la semaine sont faites une fois, et oubliées avec ce calcul
    const merk = new Map(), gemerkt = (name, fn) => { if (!merk.has(name)) merk.set(name, fn()); return merk.get(name) }
    for (const p of D.PROFILE) {
      const f = FILES[p]
      // l'heure figée ne tient que le temps d'un calcul synchrone : l'app ouverte à côté ne la voit jamais
      EF._uhrSetzen(() => jetzt)
      try {
        PSTAND[p] = B.standBauen({ daten: Q.leitstand, faelle: f.faelle, faelleAm: f.am, regelStand: f.regelStand, bestaetigungen: tor, wirdGelesen: [], heute: K.heute, jetzt, zeitraum: null, conf2: CONF2, wa: WA, gemerkt })
        ZA.zieleAnhaengen(PSTAND[p], { profil: p, daten: Q.leitstand, faelle: f.faelle, heute: K.heute, jetzt, gemerkt })
        PM[p] = Q2.modellFuer({ app: { ...APPS, _profil: p, faelleLesen: () => f.faelle }, stand: PSTAND[p], profil: p }, null, fk)
      } finally { EF._uhrSetzen(null) }
      await new Promise((r) => setTimeout(r, 0))   // laisse l'écran respirer entre deux profils
    }
    return { SJE, SJEF, APPS, PSTAND, PM }
  },
}
