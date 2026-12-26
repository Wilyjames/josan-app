// PSA unter dem Mindestbestand, auch in der Verwaltung (A6, 26.12.2026): bestellt wird dort, gezeigt wurde es nur im Haus Material. Rein.
// Dasselbe Ding, keine Kopie: Kennung, Grund und Handgriff bleiben die vom Material. Wer PSA nicht sehen darf, in dessen Modell gibt es diese Dinge nicht ; dann entsteht auch kein Raum.
const L = (x) => (Array.isArray(x) ? x : [])
export const PSA_RAUM = Object.freeze({ id: 'psa', name: 'PSA nachbestellen', raum: { name: 'PSA nachbestellen', moebel: 'regal' }, text: 'PSA unter dem Mindestbestand. Das Haus Material zeigt dieselben Artikel.', leer: '' })
const knapp = (o) => /^psa:/.test(o.id || '') && L(o.bedingungen).some((b) => b.id === 'mindest' && (b.zustand === 'offen' || b.zustand === 'blockiert'))
/** @param m  das Modell der Verwaltung ; @param material  das Modell des Hauses Material oder null */
export function mitPsa(m, material) {
  if (!m || !m.achse) return m
  const psa = L(material && material.objekte).filter(knapp); if (!psa.length) return m
  return { ...m, achse: { ...m.achse, stufen: [...L(m.achse.stufen), PSA_RAUM] }, objekte: [...L(m.objekte), ...psa.map((o) => ({ ...o, stufe: PSA_RAUM.id }))] }
}
