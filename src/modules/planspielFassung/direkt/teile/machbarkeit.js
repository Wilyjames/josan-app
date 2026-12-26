// Script d'origine : ausfuhr/f/m3.js. « Geht das? » pour les postes ouverts, par la même fonction que Wochenplan › « Diese Woche prüfen »
// (MACH.fuer(lundi, Baustelle)), et les trois modules de calcul que d'autres Teile appellent : KRI (crise), SZ (Szenarien), PR (Prognose).
// Le script lisait aussi zwilling_kette_woche et zwilling_prognose_woche, mais seulement pour les montrer : rien de cela n'était livré, rien n'est lu ici.
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms))

export const teil = {
  name: 'machbarkeit', braucht: ['AS'], liefert: ['MACH', 'KRI', 'SZ', 'PR'], tabellen: ['uhr'],   // l'heure : un poste passé n'est plus ouvert
  async rechne(K) {
    const [MB, KRI, SZ, PR] = await Promise.all([import('../../../planspiel1215/host/machbarkeit1221.js'), import('../../../planspiel1215/host/plan1222/simkern/krise.js'),
      import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/optimum/prognose.js')])
    // dieselben Nachweise wie das Teil `eingang` (planung:plan_ungeprueft_1226) ; Schlüssel aus : der Stand der App selbst, wie bisher
    const da = typeof K.AS.appStand === 'function' ? K.AS.appStand() : null, voll = await (await import('../../../einsatzsteuerung/besterPlan/nachweise1226.js')).nachweiseFuerPlan(da, { jetzt: K.jetzt, montag: K.montag })
    const app = {}; MB.machbarkeitAnlegen(app, { an: () => true, echtAn: () => true, jetzt: () => new Date(K.jetzt), ...(voll !== da ? { stand: () => voll } : {}) })
    const MACH = app.machbarkeit; for (let i = 0; i < 200 && MACH.fuer(K.montag).stand === 'laedt'; i++) await warte(25)
    const { stand } = MACH.fuer(K.montag)
    if (stand !== 'ok' && stand !== 'keineWoche') throw new Error(stand === 'ng' ? 'Wochenplan nicht gelesen' : 'Machbarkeit nicht gerechnet')   // « keineWoche » est une réponse : la semaine n'a pas de plan
    return { MACH, KRI, SZ, PR }
  },
}
