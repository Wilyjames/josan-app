// K9 · 23.12.2026 — un même chiffre est-il le même partout ? Tous les Teile et Bauer présents, joués ensemble sur le monde INVENTÉ. Lecture seule, aucun réseau.
//   KARTE=<clés>.tsv BANK_TMP=<dossier du monde> node scripts/planspiel-direkt-1223/gleiche-zahl.mjs [--an clé,clé] [--fg] [--profil <drole>] [--jetzt JJJJ-MM-TTTHH:MM]
//   --profil <drole> : la session de ce profil (« chefin » sinon) ; --jetzt JJJJ-MM-TTTHH:MM : l'horloge de l'app est avancée ou reculée (heure de Berlin, hiver).
//   --an : clés de plus, allumées ; --fg : les états des Fahrgemeinschaften tels que l'app les écrit (« Bestätigt », « Beendet » ; le monde commun les écrit autrement, C4-ABNAHME-3).
import fs from 'node:fs'
import { AN, bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', (e) => console.log('nicht gefangen:', String((e && e.message) || e).slice(0, 160)))
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1] }, mehr = (arg('--an') || '').split(',').filter(Boolean), ROLLE = arg('--profil') || 'chefin', UHR = arg('--jetzt')
const saat = async (db) => {
  for (const m of fs.readdirSync('supabase/migrations').filter((f) => /planspiel_(fassung|direkt|kom)/.test(f)).sort()) await db.exec(fs.readFileSync('supabase/migrations/' + m, 'utf8')).catch((e) => console.log('  Migration', m, String(e.message).slice(0, 100)))
  if (process.argv.includes('--fg')) console.log('Fahrgemeinschaften berichtigt:', (await db.query(`update public.app_state set value = replace(replace(value, '"bestaetigt"', '"Bestätigt"'), '"durchgefuehrt"', '"Beendet"') where key in ('state:fahrgemeinschaften', 'state:fahrgemeinschaft')`)).affectedRows, 'Schlüssel')
}
const bank = await bankNode({ drole: ROLLE, an: [...AN, ...mehr], saat }), D = '/src/modules/planspielFassung/direkt/', { KONTEN } = await import('../r33/boot-bank/welt.mjs'), k = KONTEN.find((x) => x.drole === ROLLE)
;(await bank.lade('/src/lib/verlauf.js')).setVerlaufAkteur({ id: k.id, name: 'Leitung (Übung)', rolle: 'disposition', drole: ROLLE, droles: [ROLLE] })
if (UHR) { const D0 = Date, v = new D0(UHR + ':00+01:00').getTime() - D0.now(); globalThis.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(D0.now() + v) } static now() { return D0.now() + v } } }
;(await bank.lade('/src/modules/verwaltung/medizinUrteil.js')).medizinProfilSetzen(ROLLE)   // comme l'app (rechteLive.js) : sans lui, les dossiers fermés à ce profil passeraient
const { kontextNeu } = await bank.lade(D + 'kontext.js'), { laufen, alleTeile } = await bank.lade(D + 'lauf.js'), { gleicheZahlen } = await bank.lade(D + 'pruefung/gleicheZahl.js'), P = await bank.lade(D + 'pruefung/zahlen.js')
const { teile } = await alleTeile(), K = kontextNeu({ sb: bank.sb, profil: ROLLE }), r = await laufen(K, teile), W = (n) => (K.werte.has(n) ? K.werte.get(n) : undefined)
console.log(`Profil ${ROLLE} · KW ${K.kw} · Stand ${K.heute} ${K.uhr} · ${r.bericht.filter((x) => x.zustand === 'fertig').length} von ${r.bericht.length} Teilen fertig`); for (const x of r.bericht) if (x.zustand !== 'fertig') console.log('  ', x.zustand, x.name, '·', String(x.grund || '').slice(0, 150))
// la semaine suivante, recomptée dans le Wochenplan
const WO = await bank.lade('/src/lib/woche.js'), EF = await bank.lade('/src/lib/einFenster1222.js'), LO = await bank.lade('/src/lib/lohn.js'), mo = new Date(Date.parse(K.montag + 'T12:00:00Z') + 7 * 864e5).toISOString().slice(0, 10), w = ((((W('Q') || {}).leitstand || {}).weeks) || []).find((x) => EF.montagDer(x) === mo)
const Z = gleicheZahlen(W, { jetzt: K.jetzt, naechste: w ? P.schichtenAus(WO.weekEinsaetze(w), { zaehlt: (e) => LO.statusWirkung(e.status).zaehlt === true }).length : null })
for (const z of Z) console.log(z.stand.padEnd(14), z.name.padEnd(40), z.stimmen.map(([wer, x]) => `${wer} ${x ?? 'nicht gelesen'}`).join(' · '))
console.log(['gleich', 'verschieden', 'nicht gelesen'].map((s) => `${s} ${Z.filter((z) => z.stand === s).length}`).join(' · ')); await bank.zu(); process.exit(0)
