// LEIT (C2-KONZEPT-RECHTE, 23.12.2026) : les Schichten de la semaine avec leurs sept étapes et leurs huit conditions, pour un profil à qui l'app n'ouvre pas
// l'Einsatzleitung. Les gares et les ponts de la ville sont à tous ; le bâtiment, non.
//  Aucun droit élargi : c'est le lecteur de l'app (einsatzModellLesen) avec les écrans de CE profil ; une étape ou une condition dont la source lui est
//  fermée y est déjà « nicht gelesen », elle devient ici `zu`. Ne sortent que : chantier, jour, heures, étapes, conditions. Aucune personne, aucun geste.
//  L'Einsatzleitung ouverte à ce profil → LEIT = { schichten: null } : on lit la maison.
const ZU = /^nicht gelesen/i
const schmal = (o) => ({ id: o.id, art: 'schicht', name: o.name, stufe: null, zustand: o.zustand, grund: null, frist: null, stunden: o.stunden, unter: o.unter, zeit: (/^\d\d:\d\d(?:–\d\d:\d\d)? Uhr/.exec(String((((o.fuenf || {}).geplant) || [])[0] || '')) || [null])[0], kurz: o.unter ? String(o.unter).split(',')[0] : null,
  links: (o.links || []).filter((l) => /^baustelle:/.test(l)), weg: (o.weg || []).map((w) => ({ name: w.name, text: w.text, zustand: w.zustand })),
  bedingungen: (o.bedingungen || []).map((b) => ({ id: b.id, titel: b.titel, name: b.name, text: b.text, wer: b.wer, zustand: b.zustand, ...(ZU.test(b.text || '') ? { zu: true } : {}) })) })

export const teil = {
  name: 'wochenkette', braucht: ['BAU', 'IQ'], liefert: ['LEIT'], tabellen: [],
  async rechne(K) {
    const haus = K.BAU['profil/einsatzleiter']; if (!haus || haus.art !== 'verweigert') return { LEIT: { schichten: null } }
    const [{ einsatzModellLesen }, { einsatzleitungModell }, { ansichtenVon }] = await Promise.all([import('../../../planspiel1215/host/innenModellEinsatz1222.js'), import('../../../planspiel1215/lesen/innen/modell1222/einsatzleitung.js'), import('../../../../lib/roles.js')])
    const M = await einsatzModellLesen(K.IQ, { profil: K.profil, heute: K.heute, rechte: ansichtenVon(K.profil) || [] })
    if (!M || !M.gelesen) throw new Error('Wochenplan: nicht gelesen')
    return { LEIT: { schichten: einsatzleitungModell(M).objekte.filter((o) => o.art === 'schicht').map(schmal) } }
  },
}
