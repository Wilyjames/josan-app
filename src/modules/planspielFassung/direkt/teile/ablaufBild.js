// Ce que la page montre des Abläufe (script d'origine : ausfuhr/f/ablauf.js) → ABLAEUFE, KHN.
//  Les Stufen réglées : par la porte de l'app (zwilling_ablauf_stufen_lesen). Obergrenzen et suites : les fichiers dont leurs tables sont
//  générées (ces tables ne sont lisibles par aucun compte). Un véhicule n'est cherché que si un dossier en porte la trace.
import { innenLeser } from '../hilfe/innenLauf.js'
import { ablaeufeBauen, folgenListe, uuidTeil } from '../ablaufBauen.js'
export const teil = {
  name: 'ablaufBild', behaelt: true, braucht: ['ABL', 'KH', 'Q', 'I', 'IQ'], liefert: ['ABLAEUFE', 'KHN'],
  tabellen: ['app_config', 'zwilling_ablauf_stufe', 'fahrzeuge', 'fahrzeug_zuordnungen', 'fuhrpark_kv_eintraege'],
  async rechne(K) {
    const [{ nameVon }, LR, E, V8, auto, signale] = await Promise.all([import('../../../planspiel1215/host/plan1222/profile/daten.js'), import('../../../../lib/vernetzung/leserRpc.js'), import('../../../../lib/vernetzung/ereignisse.gen.js'), import('../../../../lib/vernetzung/luecken.gen.js'), import('../../../../lib/vernetzung/autoMax.gen.json'), import('../ablaufSignale.gen.json')]), { klarName } = await import('../../../planspiel1215/host/plan1222/heute/worte.js'), { verlaufAkteur } = await import('../../../../lib/akteurKarte.js')
    const nichtGelesen = []
    const [stufen, fahrzeuge] = await Promise.all([
      // sans acteur connu, la porte de l'app l'attend 15 s : ici le serveur juge tout de suite, un refus se dit
      (verlaufAkteur() ? LR.leserAufruf('zwilling_ablauf_stufen_lesen', {}) : !K.sb ? Promise.reject(new Error('keine Verbindung')) : K.sb.rpc('zwilling_ablauf_stufen_lesen', {}).then((r) => { if (r.error) throw r.error; return r.data })).then((d) => Object.fromEntries(Object.entries(d.stufen).map(([k, v]) => [k, v.stufe]))).catch(() => { nichtGelesen.push('Stufen der Abläufe'); return null }),
      (K.ABL.punkte || []).some((p) => uuidTeil(p.id)) ? K.einmal('innen:fuhrpark', () => innenLeser(K).then((lesen) => lesen({ domaene: 'fuhrpark', ziel: null }))).then((r) => r.modell.modell1222.objekte.filter((o) => o.art === 'fahrzeug')).catch(() => { nichtGelesen.push('Fahrzeuge der Vorgänge'); return null }) : null,
    ])
    if (!K.ABL.punkte) nichtGelesen.push('Laufende Abläufe')
    const deckel = Object.fromEntries(Object.entries((auto.default || auto).ablaeufe).filter(([, v]) => !v.paie).map(([k, v]) => [k, v.deckel]))
    return ablaeufeBauen({ KH: K.KH, ABL: K.ABL, stufen, deckel, folgen: folgenListe({ FOLGEN_ROH: E.FOLGEN_ROH, FOLGEN_V8: V8.FOLGEN_V8 }, signale.default || signale), fahrzeuge, profilName: nameVon, jetzt: K.jetzt, heute: K.heute, kw: K.kw, nichtGelesen, wort: klarName })
  },
}
