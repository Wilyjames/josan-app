// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ⑥ les lectures d'un passage, demandées une fois, ensemble, et d'avance.
//  Mesuré en production : 392 demandes, 49 s, par étages qui s'attendent. Le Worker ne fait que lire (klient.js) et tout ce qu'il lit pendant UN passage est du même
//  instant ; donc, entre `beginn` et `ende` :
//   ① la même demande ne part qu'une fois ; ② les lectures d'une clé d'app_state, ou de la porte kv_tabellen_lesen, faites au même moment partent en une seule demande, et une
//     ligne déjà lue répond à toutes ses variantes (« seulement si la version a changé », « existe-t-elle ? ») comme le serveur l'aurait fait ;
//   ④ les petites lectures rpc d'un même instant partent par douze en une demande (buendel.js), aussi entre deux passages ;
//   ③ à la première ouverture, ce que le moteur a l'habitude de demander (vorrat.gen.js, relevé) part tout de suite, avant même que les Teile soient chargés.
//  Rien n'est deviné : une demande inconnue part telle quelle ; une réponse groupée qui échoue n'est pas interprétée, chacun redemande la sienne et reçoit SON erreur ;
//  seule une réponse 2xx est gardée ; rien ne survit au passage. Clé de repli : planspiel:direkt_vorrat_aus_1223 = « an » → chaque demande part comme avant.
// ============================================================
import { einsetzen } from './vorratDatum.js'
import { seitLesen, seitNeu, seitText } from '../../../../lib/nurNeues1224.js'
import { AUS_SCHALTER, BUENDEL, buendelNeu } from './buendel.js'

export { AUS_SCHALTER }
export const LEIH_AB = 4096, LEIH_MAX = 24
export const SAMMEL_MS = 4, ZEILEN_MAX = 40, KV_MAX = 15, SPUREN = 20, ALT_MS = 120000
const SPALTEN = ['key', 'value', 'version', 'updated_at'], JSON_KOPF = { 'content-type': 'application/json; charset=utf-8' }
const nenne = (k) => (/^[\w:.\-/#]+$/.test(k) ? k : `"${k.replace(/(["\\])/g, '\\$1')}"`)
const liste = (t) => { const m = /^\((.*)\)$/s.exec(t); if (!m) return null; const aus = []; for (const x of m[1].matchAll(/"((?:[^"\\]|\\.)*)"|([^,]+)/g)) aus.push(x[1] !== undefined ? x[1].replace(/\\(.)/g, '$1') : x[2]); return aus }
const kopfVon = (h) => { const k = new Headers(h || {}); const a = k.get('accept') || ''; return { accept: a === '*/*' ? '' : a, prefer: k.get('prefer') || '', range: k.get('range') || '' } }
const einfach = (k) => (!k.accept || /^application\/json/.test(k.accept)) && !k.prefer && !k.range

/** « app_state?select=…&key=eq.… » → { spalten, keys, neq, da } ; null : une autre question, elle part telle quelle. */
export function zeilenFrage(url) {
  const u = new URL(url); if (!/\/rest\/v1\/app_state$/.test(u.pathname)) return null
  const p = [...u.searchParams], q = Object.fromEntries(p); if (p.length !== Object.keys(q).length || p.some(([n]) => !['select', 'key', 'version', 'value', 'or'].includes(n)) || !q.select || !q.key) return null
  const spalten = q.select.split(','), keys = q.key.startsWith('eq.') ? [q.key.slice(3)] : q.key.startsWith('in.') ? liste(q.key.slice(3)) : null
  if (!keys || !keys.length || spalten.some((s) => !SPALTEN.includes(s))) return null
  const v = q.version === undefined ? null : /^neq\.\d+$/.test(q.version) ? Number(q.version.slice(4)) : undefined; if (v === undefined || (q.value !== undefined && q.value !== 'not.is.null')) return null
  // « nur, was sich seitdem geändert hat » (supabase.js#getViele) : nur allein, und für genau diese Schlüssel
  const seit = q.or === undefined ? null : seitLesen(q.or); if (q.or !== undefined && (!seit || v !== null || q.value !== undefined || keys.some((k) => !seit.has(k)))) return null
  return { spalten, keys, neq: v, da: q.value !== undefined, ...(seit ? { seit } : null) }
}
const kvFrage = (url, body) => {
  const m = /\/rest\/v1\/rpc\/kv_tabellen_lesen(_versioniert)?$/.exec(url); if (!m || typeof body !== 'string') return null; let b; try { b = JSON.parse(body) } catch { return null }
  if (!Array.isArray(b.p_keys) || !b.p_keys.length || b.p_keys.some((k) => typeof k !== 'string') || Object.keys(b).some((k) => !['p_keys', 'p_versionen'].includes(k)) || (b.p_versionen && b.p_versionen.length !== b.p_keys.length)) return null
  return b.p_keys.map((k, i) => [k, m[1] && b.p_versionen && b.p_versionen[i] != null ? Number(b.p_versionen[i]) : null])
}

/** Die Tür des Wochenplans, Woche für Woche: { p_tags } → die Wochen, jede einmal ; null: eine andere Frage. */
const WOCHEN_MAX = 40, PLAN_TUER = /\/rest\/v1\/rpc\/plan_wochen_lesen$/
const wochenFrage = (url, body) => { if (!PLAN_TUER.test(url) || typeof body !== 'string') return null; let b; try { b = JSON.parse(body) } catch { return null } const l = b && b.p_tags; return Array.isArray(l) && l.length > 0 && l.length <= WOCHEN_MAX && l.every((x) => typeof x === 'string') && Object.keys(b).length === 1 ? [...new Set(l)] : null }

/** 24.12 (Z1) : diese kleinen Lesungen wartet das erste Bild ab (Leitstand, Häuser, Sakra) ; sie gehen zusammen in den ersten Paketen, nicht mit dem Katalog, der allein über ein Megabyte wiegt. */
export const BILD_RUFE = new Set(['client_fehler_uebersicht', 'app_state_eigen_lesen', 'netz_schritt_ende_lesen', 'netz_dossier_profil_lesen', 'tagesbericht_vertretungsplan', 'netz_signal_regler_waechter_tage', 'tagesbericht_team', 'tagesbericht_stand', 'verbandbuch_lesen', 'v2_erinnerungen_zurueckgezogen'])
const fuersBild = (pfad) => (BILD_RUFE.has(pfad.slice(pfad.lastIndexOf('/') + 1)) ? 1 : 0)

export function vorratNeu({ hole, an = () => true, planen = (f, ms) => setTimeout(f, ms), jetzt = () => Date.now(), geraet = null }) {
  // Z1 24.12 : was die Seite schon gelesen hat (leihen) und was hier je gelesen wurde : die nächste Frage danach heißt « geändert seitdem ? », der Server urteilt.
  const L = { zeilen: new Map(), kv: new Map() }, schwer = (z) => !!z && typeof z.value === 'string' && z.value.length >= 256 && z.version != null
  let E = null; const Z = { gefragt: 0, netz: 0, vorab: 0, genutzt: 0 }
  const B = buendelNeu({ hole: (u, i) => { Z.netz++; return hole(u, i) }, an, planen, sammelMs: SAMMEL_MS, geraet }), netz = B.fetch
  const neu = () => ({ am: jetzt(), antworten: new Map(), zeilen: new Map(), koepfe: new Map(), kv: new Map(), wochen: new Map(), sammeln: null, vorab: false })
  // ——— ① une demande quelconque
  const lesbar = (u) => { try { return decodeURIComponent(u) } catch { return u } }
  const eine = (e, url, init, m) => {
    const k = kopfVon(init.headers), key = `${m} ${lesbar(url)} ${init.body || ''} ${JSON.stringify(k)}`; let a = e.antworten.get(key)
    if (!a) {
      a = netz(url, { ...init, signal: undefined }).then(async (r) => { const x = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] }; if (!r.ok) e.antworten.delete(key); return x }, (x) => { e.antworten.delete(key); throw x })
      a.catch(() => {}); e.antworten.set(key, a)
    }
    return a.then((x) => new Response([204, 205, 304].includes(x.status) ? null : x.text, { status: x.status, statusText: x.statusText, headers: x.headers }))
  }
  // ——— ② les demandes d'un même instant, réunies
  const sammle = (e, art, k, extra, url, init) => {
    const S = e.sammeln || (e.sammeln = { zeilen: new Map(), koepfe: new Map(), kv: new Map(), wochen: new Map() }); if (!S.uhr) { S.uhr = true; planen(() => { if (e.sammeln === S) e.sammeln = null; for (const [n, los] of [['zeilen', zeilenHolen], ['koepfe', koepfeHolen], ['kv', kvHolen], ['wochen', wochenHolen]]) { const l = [...S[n].values()]; const max = n === 'kv' ? KV_MAX : ZEILEN_MAX; for (let i = 0; i < l.length; i += max) los(l.slice(i, i + max)) } }, SAMMEL_MS) }
    const da = S[art].get(k); if (da) { if (art === 'kv' && da.extra !== extra) da.extra = null; return da.p }
    const x = { k, extra, basis: url.slice(0, url.indexOf('/rest/v1/') + 9), headers: init.headers }; x.p = new Promise((ok, nein) => { x.ok = ok; x.nein = nein }); x.p.catch(() => { if (e[art].get(k) === x.p) e[art].delete(k) }); e[art].set(k, x.p); S[art].set(k, x); return x.p
  }
  const paket = async (l, url, init, fertig) => {
    try { const h = new Headers(l[0].headers); for (const n of ['prefer', 'range', 'range-unit']) h.delete(n); h.set('accept', 'application/json'); const r = await netz(l[0].basis + url, { ...init, headers: h }); if (!r.ok) throw new Error('Paket ' + r.status); fertig(new Map((await r.json()).map((z) => [z.key, z]))) } catch (f) { for (const x of l) x.nein(f) }
  }
  const zeilenTeil = (l, seit) => paket(l, `app_state?select=${SPALTEN.join(',')}&key=in.(${l.map((x) => encodeURIComponent(nenne(x.k))).join(',')})${seit ? `&or=(${encodeURIComponent(seitText(l.map((x) => [x.k, { version: L.zeilen.get(x.k).version, am: L.zeilen.get(x.k).updated_at }])))})` : ''}`, { method: 'GET' },
    (m) => { for (const x of l) { const z = m.get(x.k) || (seit ? L.zeilen.get(x.k) : null) || null; if (schwer(z) && z.updated_at) L.zeilen.set(x.k, z); else L.zeilen.delete(x.k); x.ok(z) } })
  const zeilenHolen = (l) => {
    const alt = l.filter((x) => L.zeilen.has(x.k)).sort((a, b) => L.zeilen.get(b.k).value.length - L.zeilen.get(a.k).value.length).slice(0, LEIH_MAX)
    if (alt.reduce((n, x) => n + L.zeilen.get(x.k).value.length, 0) < LEIH_AB) return zeilenTeil(l, false)
    const rest = l.filter((x) => !alt.includes(x)); if (rest.length) zeilenTeil(rest, false); return zeilenTeil(alt, true)
  }
  const koepfeHolen = (l) => paket(l, `app_state?select=key,version,updated_at&value=not.is.null&key=in.(${l.map((x) => encodeURIComponent(nenne(x.k))).join(',')})`, { method: 'GET' }, (m) => { for (const x of l) x.ok(m.get(x.k) || null) })
  const kvHolen = (l) => { for (const x of l) if (x.extra == null && L.kv.has(x.k)) { x.extra = L.kv.get(x.k).version; x.leih = L.kv.get(x.k) } const alt = l.some((x) => x.extra != null); return paket(l, `rpc/kv_tabellen_lesen${alt ? '_versioniert' : ''}`, { method: 'POST', body: JSON.stringify({ p_keys: l.map((x) => x.k), ...(alt ? { p_versionen: l.map((x) => x.extra) } : {}) }) }, (m) => { for (const x of l) { const z = m.get(x.k); if (z && z.quelle === 'unveraendert') { x.ok(x.leih && String(x.leih.version) === String(z.version) ? { ...z, value: x.leih.value, quelle: 'tabellen' } : z); continue }
    if (schwer(z) && z.da && !['eigen', 'verweigert'].includes(z.quelle)) L.kv.set(x.k, { value: z.value, version: z.version }); else L.kv.delete(x.k); x.ok(z) } }) }
  // 24.12 (gemessen in der Produktion: 15 Wochen, dann 26, fast dieselben, je 1,64 MB): eine Woche geht je Durchgang nur einmal über die Leitung
  const wochenHolen = async (l) => {
    try { const h = new Headers(l[0].headers); h.set('accept', 'application/json'); const r = await netz(l[0].basis + 'rpc/plan_wochen_lesen', { method: 'POST', headers: h, body: JSON.stringify({ p_tags: l.map((x) => x.k) }) }); if (!r.ok) throw new Error('Paket ' + r.status); const j = await r.json(); if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Paket ohne Wochen'); for (const x of l) x.ok(j[x.k]) } catch (f) { for (const x of l) x.nein(f) }
  }
  const wochen = async (e, tags, url, init) => { const l = await Promise.all(tags.map((k) => e.wochen.get(k) || sammle(e, 'wochen', k, null, url, init))); return antwort(Object.fromEntries(tags.map((k, i) => [k, l[i]]).filter(([, w]) => w !== undefined))) }
  const antwort = (z) => new Response(JSON.stringify(z), { status: 200, headers: JSON_KOPF })
  const zeilen = async (e, f, url, init) => {
    const nurKopf = !f.spalten.includes('value') && f.da && f.neq === null
    const l = await Promise.all(f.keys.map(async (k) => { if (nurKopf && !e.zeilen.has(k)) return e.koepfe.get(k) || sammle(e, 'koepfe', k, null, url, init); const z = await (e.zeilen.get(k) || sammle(e, 'zeilen', k, null, url, init)); return z && f.da && z.value === null ? null : z }))
    return antwort(l.filter((z) => z && (f.neq === null || z.version !== f.neq) && (!f.seit || seitNeu(z, f.seit.get(z.key)))).map((z) => Object.fromEntries(f.spalten.map((s) => [s, z[s]]))))
  }
  const kv = async (e, f, url, init) => {
    const l = await Promise.all(f.map(async ([k, bekannt]) => {
      let z = await (e.kv.get(k) || sammle(e, 'kv', k, bekannt, url, init))
      if (z && z.quelle === 'unveraendert') { if (z.version === bekannt) return z; e.kv.delete(k); z = await sammle(e, 'kv', k, null, url, init); return z }   // un autre la connaissait déjà, celui-ci non
      return z && bekannt !== null && z.version === bekannt && z.da && !['eigen', 'verweigert'].includes(z.quelle) ? { key: k, value: null, version: z.version, da: true, quelle: 'unveraendert', abweichung: null } : z
    }))
    return antwort(l.filter(Boolean))
  }
  const mitAbbruch = (p, s) => (!s ? p : new Promise((ja, nein) => { const ab = () => nein(s.reason || new DOMException('Aborted', 'AbortError')); if (s.aborted) return ab(); s.addEventListener('abort', ab, { once: true }); p.then(ja, nein).finally(() => s.removeEventListener('abort', ab)) }))
  return {
    stand: () => ({ ...Z }),
    /** Von der Seite, beim Start : `{ zeilen: [[Schlüssel, { value, version, am }]], kv: [[Schlüssel, { value, version }]] }` (supabase.js#gelesenLeihen). */
    leihen(l) { for (const [k, e] of (l && l.zeilen) || []) { const z = { key: k, value: e.value, version: e.version, updated_at: e.am }; if (schwer(z) && z.updated_at && !L.zeilen.has(k)) L.zeilen.set(k, z) } for (const [k, e] of (l && l.kv) || []) if (schwer(e) && !L.kv.has(k)) L.kv.set(k, e) },
    async fetch(ein, init = {}) {
      Z.gefragt++; const e = E, url = typeof ein === 'string' ? ein : ein instanceof URL ? ein.href : null, m = String(init.method || 'GET').toUpperCase()
      if (!e || !url || !an() || !['GET', 'POST'].includes(m) || (init.body != null && typeof init.body !== 'string')) return netz(ein, init)
      if (jetzt() - e.am > ALT_MS) { E = null; return netz(ein, init) }
      if (einfach(kopfVon(init.headers))) {
        const f = m === 'GET' ? zeilenFrage(url) : null, g = m === 'POST' ? kvFrage(url, init.body) : null, w = m === 'POST' ? wochenFrage(url, init.body) : null
        if (w) return mitAbbruch(wochen(e, w, url, init).catch(() => netz(ein, init)), init.signal)
        // une version qu'on n'a pas encore lue : la question « seulement si elle a changé » reste la moins chère
        if ((f && ((f.neq === null && !f.seit) || f.keys.every((k) => e.zeilen.has(k)))) || g) return mitAbbruch((f ? zeilen(e, f, url, init) : kv(e, g, url, init)).catch(() => netz(ein, init)), init.signal)
      }
      return mitAbbruch(eine(e, url, init, m), init.signal)
    },
    /** Un passage commence : rien d'avant ne sert, sauf ce qui vient d'être demandé d'avance pour lui. */
    beginn() { if (E && E.vorab) { E.vorab = false; return } E = neu() },
    ende() { if (E && !E.vorab) E = null },
    /** ③ `rufe` : [[méthode, chemin, corps, accept]], `heute` : JJJJ-MM-TT, `profil`, `schicken(chemin, init)` : par le client, avec sa session. */
    async vorholen({ rufe = [], heute, profil, schicken, spuren = SPUREN }) {
      if (!an()) return; const e = E = neu(); e.vorab = true; const klein = (r) => r[0] === 'POST' && !r[3] && BUENDEL.has(r[1].slice(r[1].lastIndexOf('/') + 1)), l = rufe.filter((r) => B.ohne() || !klein(r)).sort((a, b) => PLAN_TUER.test(b[1]) - PLAN_TUER.test(a[1]))   // der Plan zuerst: seine Fragen gehen im selben Augenblick und werden eine
      const einer = async () => { for (let r = l.shift(); r; r = l.shift()) await los(r) }, los = async (r) => { if (E !== e) return; const [m, pfad, leib, accept] = r; Z.vorab++; await Promise.resolve().then(() => schicken(einsetzen(pfad, heute, profil), { method: m, headers: { ...(accept ? { accept } : {}), ...(leib ? { 'content-type': 'application/json' } : {}) }, ...(leib ? { body: einsetzen(leib, heute, profil) } : {}) })).catch(() => null) }
      await Promise.all([...Array.from({ length: spuren }, einer), ...(B.ohne() ? [] : rufe.filter(klein).sort((a, b) => fuersBild(b[1]) - fuersBild(a[1])).map(los))])   // les petites toutes ensemble : elles ne font que quelques demandes
    },
  }
}
