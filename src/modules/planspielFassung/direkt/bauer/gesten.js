// Bauer `gesten` : jeder Handgriff bekommt seinen Bildschirm der App, jedes Ding ohne Handgriff seinen Grund (gesten/form.js). Liest nichts.
export const teil = {
  name: 'gesten', braucht: ['D1', 'DINGE'], liefert: ['Z_gesten'], tabellen: [],
  async rechne(K) {
    const wer = K.wer ?? K.profil   // die Knöpfe öffnen die Bildschirme DIESER Person
    const [{ gestenForm }, { katalogFuer }, { DISPO_ALLOW }, { menueVon }] = await Promise.all([import('../gesten/form.js'), import('../../../planspiel1215/lesen/innen/profil/kern.js'), import('../../../../lib/roles.js'), import('../gesten/menue.js')]), { hatRecht } = await import('../../../../lib/rechte.js')
    const menue = menueVon(wer), offen = (view) => menue.has(view)
    const fenster = new Map(); for (const p of Object.keys(DISPO_ALLOW)) if (p !== 'lohn') for (const g of katalogFuer(p).gesten) { const k = g.ablauf + '|' + g.nr; if (!fenster.has(k) && /^\//.test(g.link || '')) fenster.set(k, g.link) }
    return { Z_gesten: gestenForm({ D1: K.D1, DINGE: K.DINGE, montag: K.montag, schritt: (a, nr) => fenster.get(a + '|' + nr) || '', offen, bogen: K.heute && hatRecht('sonder.kontrolle_vorbereiten', wer) ? K.heute : '' }) }
  },
}
