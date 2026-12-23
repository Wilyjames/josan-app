// L8 et L16 dans la forme de la page. Z_woche = ZUSATZ.woche (les douze semaines passées), Z_daten = ZUSATZ.daten (les dates d'un fait, par numéro de chose dans D1.o).
//   woche.w : [{ n, kw, von, bis, da, weil, bahn: [std ou null ×7], bw: [raison ou '' ×7], bs: [[nom, Schichten, Std., z, gemacht, belegt, abgesagt, [Personen]]], sch, std, leute, ev: { n, t, ab, l }, ng }]
//   daten.d : { [numéro]: [[nom, z, texte, précision] …] } ; z = 'da', 'leer', 'nie' ou 'ng'
export const teil = {
  name: 'bau-zeitreise', braucht: ['KENN'], gern: ['VERGANGEN', 'FAKTDATEN'], liefert: ['Z_woche', 'Z_daten'], tabellen: [],
  async rechne(K) { const da = (n) => (K.werte.has(n) ? K.werte.get(n) : null); return { Z_woche: wocheForm(da('VERGANGEN')), Z_daten: datenForm(da('FAKTDATEN'), K.KENN, K.montag) } },
}
export function wocheForm(V) {
  if (!V) return null
  return { stand: V.stand, w: V.wochen.map((w) => ({ n: w.n, kw: w.kw, von: w.montag, bis: w.bis, da: w.da ? 1 : 0, ...(w.weil ? { weil: w.weil } : {}), bahn: w.bahn && w.bahn.map((b) => b.std), bw: w.bahn && w.bahn.map((b) => b.weil || ''),
    bs: w.bs && w.bs.map((b) => [b.n, b.sch, b.std, b.z, b.fest, b.belegt, b.aus, b.leute]), sch: w.sch ?? null, std: w.std ?? null, leute: w.leute ?? null, ev: w.ev && { n: w.ev.n, t: w.ev.tage, ab: w.ev.ab, l: w.ev.l.map((e) => [e.d, e.z, e.l, e.wer, e.von, e.nach]) }, ng: w.ng })) }
}
export function datenForm(F, KENN, montag) {
  if (!F) return null
  const d = {}
  for (const [id, zeilen] of Object.entries(F.d)) {
    const m = /^schicht:(\d+-\d+)$/.exec(id), orte = [...(KENN[id] || []), ...(m ? KENN[`schicht:${montag}:${m[1]}`] || [] : [])]
    for (const o of orte) d[o[2]] = zeilen.map((z) => [z.n, z.z, z.t || '', z.was || ''])
  }
  return { stand: F.stand, d, ng: F.ng }
}
