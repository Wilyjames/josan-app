// D2.qm : das Leitwerk des Quality Managers für die Seite. Nur Texte (durch s()) und Plätze: b = Baustelle, p = Person in D1 ; -1 = nicht in der Stadt.
// t2 (Lot 2, teile/qmZwei.js) : Kontrollen, Audit, Woche in Zahlen ; z: [Name, Wert | null, Einheit, Vorwoche | null, Grund] ; ohne t2 sind sie noch unterwegs.
// Form : { ng } | { lage, satz, n, ue, t: [{ t, n, da, ue, leer, l: [Fall] }] } ; Fall wie in prets/QM-FORM.md, kurz benannt ; v = Adresse des Bildschirms in der App, null = für dieses Profil nicht offen.
// ko (Teil 4): [Kasten im Plan, Tag 0–6, heute? 1/0] für „Kontrolle jetzt machen“ ; den Bogen öffnet die App.
/** Der Montag der Woche eines Tages: Der Wochenplan öffnet sich dann schon in der richtigen Woche. */
const montagVon = (t) => { if (!t) return null; const d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) }
/** vg : { da: Vorwoche gemessen? 1/0, s: [jetzt, davor], l: [[Name, Teil, jetzt, davor]] } ; jetzt und davor = [neu, erledigt, mit Frist, rechtzeitig, verpasst, offen], beide bis zum selben Zeitpunkt der Woche. */
const sechs = (w) => [w.neu, w.erledigt, w.mitFrist, w.rechtzeitig, w.verpasst, w.offen]
const vergleichForm = (V, s) => ({ da: V.davorDa ? 1 : 0, s: [sechs(V.jetzt), sechs(V.davor)], l: V.zeilen.map((z) => [s(z.name), z.teil, sechs(z.jetzt), sechs(z.davor)]) })
export function qmForm(Q, { s, bsI, maI, schirm, offen, weg, zwei = null }) {
  if (!Q) return null; if (Q.ng) return { ng: s(Q.ng) }
  const x = (v) => (v == null ? null : s(v)), auf = (f) => offen(f.ziel.view)
  const fall = (f) => ({ id: f.id, r: f.regel, a: s(f.art), t: s(f.was), wen: x(f.wen), wo: x(f.wo), ob: x(f.objekt), b: bsI(f.wo), p: maI(f.wen), sid: f.sid, tag: f.tag, seit: f.seit, bis: f.bis, ue: f.ueberfaellig ? 1 : 0, w: x(f.warum), so: x(f.sonst), wer: f.wer, tun: s(f.tun),
    v: auf(f) ? weg(f.ziel.view, montagVon(f.tag)) : null, vn: auf(f) ? s(schirm(f.ziel.view)) : null, st: f.stueck, z: f.schwere === 'rot' ? 'x' : f.schwere === 'orange' ? 'w' : 's', q: s(f.quelle), ...(f.stelle != null ? { weg: f.stelle, mal: f.mal } : {}), ...(f.kontrolle ? { ko: [f.kontrolle.kasten, f.kontrolle.tag, f.kontrolle.jetzt ? 1 : 0] } : {}) })
  return { lage: Q.lage, satz: s(Q.satz), n: Q.n, ue: Q.ue, t: Q.teile.map((t) => ({ t: t.teil, n: s(t.name), da: t.gelesen ? 1 : 0, ue: t.ue, leer: s(t.leer), l: t.gelesen ? t.faelle.map(fall) : [] })), ...(zwei && zwei.vergleich ? { vg: vergleichForm(zwei.vergleich, s) } : {}), ...(zwei ? { t2: zwei.teile.map((t) => ({ t: t.teil, n: s(t.name), da: t.gelesen ? 1 : 0, ue: t.ue || 0, leer: s(t.leer || ''), l: (t.faelle || []).map(fall), ...(t.zahlen ? { z: t.zahlen.map((z) => [s(z.name), z.wert, s(z.einheit || ''), z.vorwoche ?? null, s(z.leer || '')]) } : {}) })) } : {}) }
}
