// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT (23.12.2026) — le socle commun.
//  Contrat : bus `reprise/plan-1217`, docs/plan-1217/planspiel-direkt-1223/CONTRAT-DIRECT-1223.md
//
//  Un TEIL est un petit module : il dit ce qu'il lui faut, ce qu'il livre et les tables dont il dépend, puis il calcule.
//    export const teil = { name, braucht: ['Q'], liefert: ['BAU'], tabellen: ['schichten'], async rechne(K) { return { BAU: … } } }
//  `gern` (facultatif) : ce qu'il prend s'il est là. Calculé avant lui, recalculé avec lui, mais son absence ne l'arrête pas : il dit lui-même ce qui manque.
//  Un BAUER a la même forme ; il livre un morceau des données de la page (D1, D2, Z_kern, Z_kom …).
//  Personne n'inscrit son module à la main : les dossiers `teile/` et `bauer/` sont lus d'un coup (aucun fichier partagé, aucun conflit).
//
//  Règles tenues ici :
//   . un Teil qui échoue n'arrête pas les autres ; ce qui dépend de lui est « ausgelassen », avec la raison, jamais remplacé par un faux zéro ;
//   . après un changement dans une table, seuls les Teile concernés et ceux qui en dépendent sont recalculés ;
//   . après un changement, un Teil relu qui rend LA MÊME chose n'entraîne pas la suite : elle garde ses résultats (`gleich` dans le compte rendu).
//     `egal: ['Q.leitstand.stand']` : chemins qui ne comptent pas (l'heure de la lecture) ; `spur(K)` : l'empreinte de ce que le Teil pose dans l'app sans le
//     livrer (la porte de confirmation) : si elle change, la suite est recalculée, sauf un Teil qui dit `nurWert: true` (il ne lit que les valeurs) ;
//   . une table ou une fonction serveur dont l'app avale l'échec (elle rend [] ou null) compte comme un échec du Teil : gefallen.js ; les clés d'`app_state` : frisch.js ;
//   . un Teil a un délai maximum (`maxMs`, 60 s si rien n'est dit) : passé ce délai il est « nicht gelesen », le reste continue ;
//   . entre deux Teile le navigateur reprend la main ; ce qui bloque l'écran est mesuré (`stau`, en ms) et nommé ;
//   . une lecture qui n'a rendu que la copie de l'appareil n'est pas une lecture (frisch.js) : le Teil est « nicht gelesen », sa dernière vraie valeur garde SON heure.
//     Un Teil dont `tabellen` dit tout `app_state` nomme ses clés : `schluessel: ['state:conf', 'plan:week']` ;
//     Un Teil fait de plusieurs lieux peut dire lui-même lequel est touché : `gefallen()` donne les clés tombées jusqu'ici, `luecke(keys, { worte, seit })` dit qu'il
//     les a traitées (hilfe/luecke.js). Il est alors « fertig » avec `luecke` dans le compte rendu, et relu dès que la clé revient. Une clé tombée qu'il tait le fait échouer ;
//     `behaelt: true` : un morceau de la page (Fälle, moteurs, coûts …) garde alors sa dernière valeur DU JOUR, avec SON heure (K.zeiten) et les mots de ce qui manque
//     (K.gehalten), aussi quand c'est un de ses besoins qui n'a eu que la copie ; sinon la page le croirait vide, ou réglé. `behaelt: ['APPSTAND']` : ces livraisons-là
//     seulement. Sans valeur d'avant, il échoue comme les autres. Un refus, un vrai échec : rien n'est gardé. L'autopilote ne décide rien dessus ;
//   . `allein: true` : ce Teil change un état partagé de l'app (session, profil), rien ne tourne à côté de lui ;
//   . une seule heure de lecture par passage (K.jetzt) : aucune constante de date dans un Teil.
// ============================================================
import { berlin, durchatmen } from './kontext.js'
import { worteFuer, istGlocke } from './hilfe/luecke.js'
import { gleicherWert } from './vergleich.js'
import { gefallenHoeren, nurNebensache, wortFuer } from './gefallen.js'
import { sitzungVergessen } from './vergessen.js'
import { zeugeNeu, kopieFehler } from './frisch.js'
const L = (x) => (Array.isArray(x) ? x : [])

/** Erreurs de forme d'un Teil, en clair. Vide = bon. */
export function teilFehler(t) {
  const f = []
  if (!t || typeof t !== 'object') return ['kein Teil']
  if (typeof t.name !== 'string' || !t.name) f.push('name fehlt')
  for (const k of ['braucht', 'liefert', 'tabellen']) if (!Array.isArray(t[k])) f.push(k + ' ist keine Liste')
  if (t.gern !== undefined && !Array.isArray(t.gern)) f.push('gern ist keine Liste')
  if (!L(t.liefert).length) f.push('liefert nichts')
  if (typeof t.rechne !== 'function') f.push('rechne fehlt')
  return f
}

/** L'ordre de calcul d'après `braucht` / `liefert`. Un besoin que personne ne livre, un double livreur ou un cercle : dit, jamais deviné. */
export function ordnen(teile) {
  const von = new Map(), fehler = []
  for (const t of teile) for (const w of L(t.liefert)) { if (von.has(w)) fehler.push(`${w} wird zweimal geliefert: ${von.get(w).name} und ${t.name}`); else von.set(w, t) }
  const fertig = new Map(), folge = []
  const geh = (t, weg) => {
    if (fertig.get(t) === 2) return
    if (fertig.get(t) === 1) { fehler.push('Kreis: ' + [...weg, t.name].join(' → ')); return }
    fertig.set(t, 1)
    for (const b of L(t.braucht)) { const v = von.get(b); if (!v) fehler.push(`${t.name} braucht ${b}, und niemand liefert es`); else if (v !== t) geh(v, [...weg, t.name]) }
    for (const b of L(t.gern)) { const v = von.get(b); if (v && v !== t) geh(v, [...weg, t.name]) }
    fertig.set(t, 2); folge.push(t)
  }
  for (const t of teile) geh(t, [])
  return { folge, fehler: [...new Set(fehler)], von }
}

/**
 * Une table déclarée par un Teil et une table changée se touchent-elles ? Le magasin clé/valeur se nomme aussi clé par clé :
 * « app_state#state:conf2 » (une clé), « app_state#state:dt_* » (une famille), « app_state » (toutes). Le changement dit de même ce qu'il sait.
 */
export function trifft(erklaert, geaendert) {
  if (erklaert === geaendert) return true
  const [t1, k1] = String(erklaert).split(/#(.*)/s), [t2, k2] = String(geaendert).split(/#(.*)/s)
  if (t1 !== t2) return false
  if (k1 === undefined || k2 === undefined) return true
  return k1.endsWith('*') ? k2.startsWith(k1.slice(0, -1)) : k1 === k2
}
/** Les Teile touchés par un changement dans ces tables, avec tout ce qui en dépend. */
/** Un changement touche-t-il ce Teil ? Une de ses tables, ou l'ordre de le refaire lui (« nochmal:quellen », dauerlauf.js). */
const trifftTeil = (t, y) => y === 'nochmal:' + t.name || L(t.tabellen).some((x) => trifft(x, y))
export function betroffen(teile, tabellen) {
  const tab = [...tabellen], { folge } = ordnen(teile), neu = new Set(), namen = new Set()
  for (const t of folge) if (tab.some((y) => trifftTeil(t, y)) || [...L(t.braucht), ...L(t.gern)].some((b) => neu.has(b))) { namen.add(t.name); for (const w of t.liefert) neu.add(w) }
  return namen
}

export const TEIL_MAX_MS = 60000
/** Un calcul presque fini vaut mieux qu'une deuxième livraison à la page. */
export const DANACH_MS = 1000
const mitFrist = (p, ms, steuer) => { let uhr; return Promise.race([p, new Promise((_, nein) => { uhr = setTimeout(() => { const e = new Error(`Zeit überschritten (${Math.round(ms / 100) / 10} s)`); steuer.abort(e); nein(e) }, ms) })]).finally(() => clearTimeout(uhr)) }

/**
 * Un passage. `K` est le contexte (voir kontext.js) ; les résultats y restent sous leur nom (K.werte.BAU, et K.BAU en lecture).
 * `nur` : un Set de noms (betroffen) ; les autres gardent leur dernière valeur, avec l'heure de leur lecture (K.zeiten).
 * `tabellen` : au lieu de `nur`, les tables changées ; la suite n'est recalculée que là où un résultat a vraiment changé.
 * `gleichzeitig` : combien de Teile indépendants attendent le réseau en même temps ; `abbruch` : un AbortSignal qui arrête le passage.
 * Un Teil reçoit (K, { signal, geaendert, alt, gefallen, luecke }) : le signal tombe quand son délai est passé ou le passage arrêté ; `geaendert` = les tables changées qui
 * le touchent et `alt` = ses propres résultats d'avant (null tous les deux si tout est à lire) : il peut alors ne relire que ce qui a changé.
 * `reihe` : Map nom → ms du passage d'avant ; à besoins égaux, les courts passent devant : la page reçoit quelque chose plus tôt.
 * `luecken` d'une ligne : les sources tombées d'un Teil livré quand même ; `gefallen` du passage : ce qui est tombé et qu'aucune ligne ne nomme.
 * `vorher` : les sources tombées au premier temps d'une ouverture (oeffnen.js) ; elles restent nommées tant qu'elles n'ont pas répondu.
 * `zeuge` : qui dit qu'une lecture est tombée sur la copie de l'appareil (frisch.js) ; null = ne pas demander.
 * Un Teil `eilig: true` (un geste d'un collègue à montrer tout de suite) passe avant les courts : sinon, plus long qu'eux, il attend toute la file.
 * Un Teil `daneben: true` calcule dans un Worker : il part dès que ses besoins sont là, avant les autres, et ne prend la place de personne.
 * Un Teil `danach: (K) => null | Promise` (un long calcul que le premier écran ne montre pas) le commence à côté, dès que ses besoins sont là ; null : rien à
 * calculer. Avec `spaeter: true`, personne ne l'attend plus de `DANACH_MS` quand tout le reste est fini : il est remis. Sa valeur d'aujourd'hui reste, avec son
 * heure ; sans elle, lui et ce qui en a besoin sont « spaeter », jamais « nicht gelesen ». Les noms remis : `spaet` du passage. Fini à temps : rien ne change.
 * Rend le compte rendu : par Teil { name, zustand, ms, stau, grund }, zustand = 'fertig' | 'fehler' | 'gesperrt' (pas le droit) |
 * 'ausgelassen' (il lui manque un résultat) | 'spaeter' (remis) | 'behalten' | 'abgebrochen'.
 */
export async function laufen(K, teile, { nur = null, tabellen = null, reihe = null, melde = null, atmen = durchatmen, maxMs = TEIL_MAX_MS, gleichzeitig = 1, abbruch = null, zeuge = zeugeNeu, vorher = [], spaeter = false, danachMs = DANACH_MS } = {}) {
  const { folge, fehler, von } = ordnen(teile), bericht = [], t0 = Date.now(), offen = [...folge], laeuft = new Map(), fertig = new Set(), neuWert = new Set(), neuSpur = new Set(), tab = tabellen ? [...tabellen] : null
  const ohr = K.ohr = gefallenHoeren(K.sb), vergiss = () => { if (K.einmalVergessen) K.einmalVergessen() }, luecken = K.luecken || new Map(), gehalten = K.gehalten || new Map(), nurKopie = K.nurKopie || new Map(), verdacht = new Set(), nurAllein = (t) => !!t.allein || verdacht.has(t.name), gesagt = new Set(), offenVon = (t) => L(t.liefert).some((w) => luecken.has(w)), spaet = [], neben = new Map(), warten = K.spaet || (K.spaet = new Set())
  const setz = (t, e) => { const z = { name: t.name, ...e }; bericht.push(z); if (melde) try { melde(z, t, K) } catch { /* l'écran ne casse pas la lecture */ } }
  // l'ancienne valeur ne passe pas pour une lecture fraîche : elle est retirée, gardée à part avec SON heure
  const weg = (t, ausser = []) => { for (const w of t.liefert) if (!ausser.includes(w)) { neuWert.add(w); gehalten.delete(w); nurKopie.delete(w); warten.delete(w) } K.spuren.delete(t.name); for (const w of t.liefert) if (!ausser.includes(w) && K.werte.has(w)) { K.letzte.set(w, { wert: K.werte.get(w), gelesen: K.zeiten.get(w) ?? null }); K.werte.delete(w); K.zeiten.delete(w) } }
  /** Remis à plus tard, sans valeur d'aujourd'hui : rien d'ancien ne reste, et ce n'est pas une panne. */
  const remis = (t) => { weg(t); for (const w of t.liefert) { K.letzte.delete(w); warten.add(w) } setz(t, { zustand: 'spaeter', ms: 0 }); fertig.add(t); return false }
  const zu = () => !!(abbruch && abbruch.aborted), Z = zeuge ? zeuge() : null
  K.selbstLeer = Z ? ('selbstLeer' in K && K.selbstLeer) || new Map() : null   // (le second temps d'une ouverture garde ce que le premier a dit) Teil → les clés tombées dans sa valeur, dites par lui (kopieSelbst) ; null : personne n'a regardé
  // l'écran est-il figé ? un battement toutes les 25 ms ; le plus long silence est compté aux Teile qui tournaient
  let schlag = Date.now(); const stauen = () => { const n = Date.now(), s = n - schlag - 25; schlag = n; if (s > 0) for (const m of laeuft.values()) m.stau = Math.max(m.stau, s) }
  const puls = setInterval(() => { stauen(); if (Z) Z.schau() }, 25)
  /** Ce Teil manque seulement parce qu'une clé n'a donné que la copie : ses livraisons le retiennent, pour ce qui en dépend. */
  const nurDaher = (t, kopie) => { if (kopie.length && !kopie.includes('*')) for (const w of t.liefert) if (!K.werte.has(w)) nurKopie.set(w, kopie) }
  // `behaelt` : la dernière valeur du jour reste, avec son heure. true : tout le Teil est gardé ; false : il manque (en entier, ou ce qu'il ne garde pas)
  const halten = (t, kopie, ms, stau) => {
    const namen = t.behaelt === true ? t.liefert : L(t.behaelt); if (!namen.length || !kopie.length || kopie.includes('*')) return false
    const da = namen.map((w) => (K.werte.has(w) ? { wert: K.werte.get(w), gelesen: K.zeiten.get(w) } : K.letzte.get(w))); if (!da.every((x) => x && typeof x.gelesen === 'number' && berlin(x.gelesen).tag === K.heute)) return false
    const worte = worteFuer(kopie), ganz = namen.length === t.liefert.length; if (!ganz) weg(t)
    namen.forEach((w, i) => { if (!K.werte.has(w)) { K.werte.set(w, da[i].wert); neuWert.add(w) } K.zeiten.set(w, da[i].gelesen); K.letzte.delete(w); nurKopie.delete(w); warten.delete(w); gehalten.set(w, worte) })
    if (ganz) setz(t, { zustand: 'fertig', ms, stau, kopie, gehalten: { worte, seit: Math.min(...da.map((x) => x.gelesen)) } }); return ganz ? true : 'teils'
  }
  const einer = async (t, m) => {
    const alt = tab && !offenVon(t) && L(t.liefert).every((w) => K.werte.has(w)) ? Object.fromEntries(t.liefert.map((w) => [w, K.werte.get(w)])) : null, geaendert = alt ? tab.filter((y) => trifftTeil(t, y)) : null
    const behandelt = new Set(), info = { worte: [], seit: null }, gefallen = () => (Z ? Z.fuer(t, t1) : [])
    const luecke = (keys, { worte = [], seit = null } = {}) => { for (const k of keys) behandelt.add(k); info.worte = worte; info.seit = seit }
    const erklaert = (n) => L(t.tabellen).some((x) => trifft(x, n)), t1 = Date.now(), m1 = ohr.marke(), steuer = new AbortController(), ende = () => steuer.abort(abbruch.reason); if (abbruch) abbruch.addEventListener('abort', ende, { once: true })
    try {
      const r = (await mitFrist(Promise.resolve().then(() => t.rechne(K, { signal: steuer.signal, geaendert, alt, gefallen, luecke })), t.maxMs || maxMs, steuer)) || {}
      if (zu()) { setz(t, { zustand: 'abgebrochen', ms: Date.now() - t1 }); return }
      // une clé que le Teil n'a pas traitée lui-même (`luecke`) ; accessoire et rien d'avant à montrer : il se livre, la source est nommée (gefallen.js#NEBENSACHE)
      const kopie = gefallen(), offeneK = kopie.filter((k) => k === '*' || !behandelt.has(k)), neben = offeneK.length > 0 && nurNebensache(t, offeneK) && !L(t.liefert).every((w) => !luecken.has(w) && (K.werte.has(w) || K.letzte.has(w)))
      if (offeneK.length && !neben) { stauen(); const h = halten(t, kopie, Date.now() - t1, m.stau); if (h === true) return; throw Object.assign(kopieFehler(kopie), { behalten: h === 'teils' ? L(t.behaelt) : [] }) }
      const eigen = Z && Z.selbst ? Z.selbst(t) : []   // il l'a dit lui-même : lu, mais à relire
      { const l = [...eigen, ...[...behandelt].filter((k) => !istGlocke(k))]; if (K.selbstLeer) { if (l.length) K.selbstLeer.set(t.name, l); else K.selbstLeer.delete(t.name) } }
      const leer = t.liefert.filter((w) => r[w] === undefined)
      if (leer.length) throw new Error('nicht geliefert: ' + leer.join(', '))
      // l'app a avalé une lecture dont ce Teil dépend : il n'est pas lu. La dernière bonne valeur tient, avec son heure
      const eben = new Set(ohr.seit(m1)), tot = t.sagtSelbst === true ? [] : ohr.seit(0).filter((n) => !n.startsWith('app_state')).filter((n) => erklaert(n) || (eben.has(n) && wortFuer(n))), halt = t.sagtSelbst === 'rpc' ? tot.filter((n) => !n.startsWith('rpc:')) : [...tot]
      if (neben) tot.push(...offeneK.map((k) => 'app_state#' + k)); for (const n of tot) gesagt.add(n)
      if (halt.length) {
        // un autre calculait au même moment : lequel des deux l'a demandée ? Il recommence tout de suite, seul, avant que rien n'en dépende
        // ou bien il a repris un calcul partagé fait pendant la panne : seul et sans cette mémoire, il la demande lui-même ou il est innocent
        if (!verdacht.has(t.name) && ((!m.allein && m.zuzweit) || ohr.erbeSeit(m1)) && !halt.some((n) => erklaert(n))) { verdacht.add(t.name); m.nochmal = true; return }
        throw Object.assign(new Error([...new Set(halt.map((n) => wortFuer(n) || 'weitere Angaben'))].join(', ') + ': nicht gelesen'), { quellen: halt })
      }
      for (const w of t.liefert) if (tot.length) luecken.set(w, tot); else luecken.delete(w)
      // la même chose qu'avant : l'ancien objet reste (avec l'heure de cette lecture), la suite n'a rien à refaire
      const spur = t.spur ? String(t.spur(K)) : '', selbe = !!alt && t.liefert.every((w) => gleicherWert(alt[w], r[w], t.egal || null, w)); if (K.spuren.get(t.name) !== spur) for (const w of t.liefert) neuSpur.add(w)
      K.spuren.set(t.name, spur); for (const w of t.liefert) { if (!selbe) { K.werte.set(w, r[w]); neuWert.add(w) } K.zeiten.set(w, K.jetzt); K.letzte.delete(w); gehalten.delete(w); nurKopie.delete(w); warten.delete(w) }
      stauen(); { const q = globalThis.__atem || {}; console.log('[teil] ' + Math.round(performance.now()) + ' ' + t.name + ' ' + (Date.now() - t1) + ' ms, Pausen bisher ' + q.n + ' / ' + Math.round(q.ms)) } setz(t, { zustand: 'fertig', ms: Date.now() - t1, stau: m.stau, ...(selbe ? { gleich: true } : {}), ...(tot.length ? { luecken: tot } : {}), ...(eigen.length ? { luecke: eigen } : {}), ...(t.nochmal && t.nochmal(r) ? { nochmal: true } : {}), ...(behandelt.size ? { kopie: [...behandelt], gehalten: info } : {}) })
    } catch (e) {
      stauen(); if (zu()) { setz(t, { zustand: 'abgebrochen', ms: Date.now() - t1 }); return }
      weg(t, L(e && e.behalten)); if (e && e.kopie) nurDaher(t, e.kopie); if (e && e.gesperrt) for (const w of t.liefert) K.letzte.delete(w)   // das Recht ist weg: auch der alte Wert ist nicht mehr zu zeigen
      // welche Lesung ihn gekostet hat, bleibt am Namen stehen, bis er wieder gelesen ist: Wer ihn nur „gern“ nimmt, liefert ohne ihn ; der Autopilot soll es trotzdem wissen (autopilotLesung.js)
      const weil = e && e.gesperrt ? [] : (e && e.quellen) || [...L(e && e.kopie).map((k) => 'app_state#' + k), ...ohr.seit(m1).filter((n) => !n.startsWith('app_state') && (erklaert(n) || wortFuer(n)))]
      for (const w of t.liefert) if (weil.length) luecken.set(w, weil); else luecken.delete(w)
      setz(t, { zustand: e && e.gesperrt ? 'gesperrt' : 'fehler', ms: Date.now() - t1, stau: m.stau, grund: String((e && e.message) || e).slice(0, 200), ...(e && e.kopie ? { kopie: e.kopie } : {}), ...(e && e.quellen ? { quellen: e.quellen } : {}) })
    } finally { if (abbruch) abbruch.removeEventListener('abort', ende); if (ohr.seit(m1).some((n) => !n.startsWith('app_state'))) vergiss() }
  }
  const bedient = (t) => [...L(t.braucht), ...L(t.gern)].every((b) => { const v = von.get(b); return !v || v === t || fertig.has(v) })
  // le long calcul part dès que ses besoins sont là, sans prendre de place ; il n'est prêt qu'une fois fini (réussi ou non : `rechne` le dira)
  const bereit = (t) => {
    if (!bedient(t)) return false; if (!spaeter || !t.danach || !beruehrtVon(t) || L(t.braucht).some((b) => !K.werte.has(b))) return true
    let n = neben.get(t); if (!n) { n = { fertig: false, p: null }; let p = null; try { p = t.danach(K, { signal: abbruch }) } catch { /* rechne le dira */ } if (p) n.p = Promise.resolve(p).then(() => {}, () => {}).then(() => { n.fertig = true }); else n.fertig = true; neben.set(t, n) }
    return n.fertig
  }
  const lang = () => [...neben].filter(([x, n]) => !n.fertig && offen.includes(x))
  const beruehrtVon = (t) => !L(t.liefert).every((w) => K.werte.has(w)) || (tab ? tab.some((y) => trifftTeil(t, y)) || [...L(t.braucht), ...L(t.gern)].some((b) => neuWert.has(b) || (!t.nurWert && neuSpur.has(b))) || offenVon(t) : !nur || nur.has(t.name))
  const nehmen = (t) => {
    offen.splice(offen.indexOf(t), 1)
    if (!beruehrtVon(t)) { setz(t, { zustand: 'behalten', ms: 0 }); fertig.add(t); return false }
    const fehlt = L(t.braucht).filter((b) => !K.werte.has(b))
    if (fehlt.length && fehlt.every((b) => warten.has(b))) return remis(t)
    if (fehlt.length) { const kopie = fehlt.every((b) => nurKopie.has(b)) ? [...new Set(fehlt.flatMap((b) => nurKopie.get(b)))] : []; if (halten(t, kopie, 0, 0) !== true) { weg(t); nurDaher(t, kopie); setz(t, { zustand: 'ausgelassen', ms: 0, grund: 'es fehlt ' + fehlt.join(', ') }) } fertig.add(t); return false }
    const n = neben.get(t)
    if (n && !n.fertig) {
      spaet.push(t.name); if (!L(t.liefert).every((w) => K.werte.has(w) && K.zeiten.has(w) && berlin(K.zeiten.get(w)).tag === K.heute)) return remis(t)
      setz(t, { zustand: 'behalten', ms: 0 }); fertig.add(t); return false
    }
    if (verdacht.has(t.name)) vergiss()
    const m = { stau: 0, allein: nurAllein(t) }; laeuft.set(t, m); if (laeuft.size > 1) for (const x of laeuft.values()) x.zuzweit = true; m.p = einer(t, m).then(() => { laeuft.delete(t); if (m.nochmal) offen.unshift(t); else fertig.add(t) }); return true
  }
  try {
    if (K.sb) await sitzungVergessen(tab)   // ce que l'app garde pour la session ne passe pas pour une lecture de ce passage (vergessen.js)
    while (offen.length || laeuft.size) {
      if (zu()) { for (const t of offen.splice(0)) setz(t, { zustand: 'abgebrochen', ms: 0 }); break }
      while (![...laeuft.values()].some((m) => m.allein) && !(laeuft.size && offen.some((x) => verdacht.has(x.name)))) {
        const voll = [...laeuft.keys()].filter((x) => !x.daneben).length >= Math.max(1, gleichzeitig), erst = (x) => (x.daneben ? 2 : x.eilig ? 1 : 0)
        // un cercle ne bloque pas la chaîne : sans rien de prêt ni en route, le premier est pris, et il lui manquera son besoin
        const da = offen.filter((x) => bereit(x) && !(nurAllein(x) && laeuft.size) && (!voll || x.daneben)), t = (da.length > 1 ? da.sort((a, b) => (reihe ? erst(b) - erst(a) || (reihe.get(a.name) ?? 0) - (reihe.get(b.name) ?? 0) : !!b.daneben - !!a.daneben)) : da)[0] || (!laeuft.size && !lang().length ? offen[0] : null)
        if (!t) break; nehmen(t)
      }
      const lg = lang()
      if (laeuft.size) await Promise.race([...[...laeuft.values()].map((m) => m.p), ...lg.map(([, n]) => n.p)])
      else if (lg.length && !zu()) { let uhr; await Promise.race([...lg.map(([, n]) => n.p), new Promise((ok) => { uhr = setTimeout(ok, danachMs) })]); clearTimeout(uhr); if (!zu()) for (const [x, n] of lg) if (!n.fertig) nehmen(x) }
      if (atmen) await atmen()   // laisse le navigateur dessiner entre deux Teile
    }
  } finally { clearInterval(puls); if (ohr.seit(0).length) vergiss(); K.ohr = null; ohr.ende(); if (Z) Z.halt() }
  return { bericht, fehler, gefallen: [...new Set([...L(vorher).filter((n) => !ohr.da(n)), ...ohr.seit(0), ...ohr.fehlend()])].filter((n) => !gesagt.has(n) && !bericht.some((e) => (e.kopie || []).some((k) => k === '*' || 'app_state#' + k === n))), ms: Date.now() - t0, gelesen: K.jetzt, abgebrochen: zu(), spaet }
}

/** Tous les Teile et Bauer du dossier, sans registre partagé. */
export async function alleTeile() {
  const dateien = { ...import.meta.glob('./teile/*.js'), ...import.meta.glob('./bauer/*.js') }, aus = [], fehler = []
  // ensemble : l'un après l'autre, 90 fichiers font 90 attentes
  for (const [pfad, m] of await Promise.all(Object.entries(dateien).map(async ([pfad, lade]) => [pfad, await lade()]))) {
    const t = m.teil, f = teilFehler(t)
    if (f.length) fehler.push(pfad + ': ' + f.join(', ')); else aus.push(t)
  }
  return { teile: aus.sort((a, b) => (a.name < b.name ? -1 : 1)), fehler }
}
