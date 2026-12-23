// C2-NICHT-GELESEN · 23.12.2026 — JEDER RAUM DER STADT: sein Satz, seine Zahl, und was gezählt wird. Erfundene Welt, nichts außerhalb des Prozesses.
//   KARTE=<Schalter>.tsv BANK_TMP=<Ordner> node scripts/planspiel-direkt-1223/raeume-zahlen.mjs [Haus …]
import fs from 'node:fs'
import { bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', () => {})
const nur = process.argv.slice(2), sagt = console.log
const bank = await bankNode({ saat: async (db) => { for (const m of fs.readdirSync('supabase/migrations').filter((f) => /planspiel_|20261223/.test(f)).sort()) await db.exec(fs.readFileSync('supabase/migrations/' + m, 'utf8')).catch(() => {}) } })
const { KONTEN } = await import('../r33/boot-bank/welt.mjs'), k = KONTEN.find((x) => x.drole === 'chefin'); (await bank.lade('/src/lib/verlauf.js')).setVerlaufAkteur({ id: k.id, name: 'Leitung (Übung)', rolle: 'disposition', drole: 'chefin', droles: ['chefin'] })
const { kontextNeu } = await bank.lade('/src/modules/planspielFassung/direkt/kontext.js'), { laufen, alleTeile } = await bank.lade('/src/modules/planspielFassung/direkt/lauf.js'), { teile } = await alleTeile()
const K = kontextNeu({ sb: bank.sb, jetzt: Date.now(), alt: null }); await laufen(K, teile, { tabellen: null })
const D = K.werte.get('D1'), DI = K.werte.get('DINGE')
for (const [h, H] of Object.entries(D.h)) {
  if (nur.length && !nur.includes(h)) continue
  sagt(`\n# ${h} · ${H.a}`); for (const x of H.x) sagt('   ! ' + x)
  for (const r of H.r) { sagt(`  ${String(r.d.length).padStart(3)} ${r.n} · ${r.t || r.l}${process.env.LEER && !r.d.length ? ` ¦ ${r.l}` : ""}`); const g = new Map()
    for (const i of r.d) { const o = DI[i][0].o, s = `${/^bestand:|-ruhig$/.test(o.id) ? o.id + ' = ' + o.name : String(o.id).split(':')[0]} [${D.o[i].z}]`; g.set(s, (g.get(s) || 0) + 1) }
    for (const [s, n] of g) sagt(`        ${n} × ${s}`)
    if (process.env.ALLES) for (const i of r.d) sagt(`          - ${DI[i][0].o.id} | ${D.o[i].n} | ${D.o[i].u} | ${D.o[i].z} | ${D.o[i].g} | ${D.o[i].f} | ${D.o[i].v} | ${D.o[i].h[0] || ""} | ${(DI[i][0].o.links || []).map((x) => x.id || x).join(' ')}`) }
}
await bank.zu(); process.exit(0)
