// Bauer `gesten` : jeder Handgriff bekommt seinen Bildschirm der App, jedes Ding ohne Handgriff seinen Grund (gesten/form.js). Liest nichts.
export const teil = {
  name: 'gesten', braucht: ['D1', 'DINGE'], liefert: ['Z_gesten'], tabellen: [],
  async rechne(K) { const { gestenForm } = await import('../gesten/form.js'); return { Z_gesten: gestenForm({ D1: K.D1, DINGE: K.DINGE, montag: K.montag }) } },
}
