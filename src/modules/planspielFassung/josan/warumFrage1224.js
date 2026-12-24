// JOSAN · « WARUM STEHT DAS HIER? » : seulement lire la phrase (P1, 24.12.2026). PUR et léger : kopf.js le charge avec l'assistant, la réponse (warum1224.js) à la première question.
import { flach } from './frage.js'

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? '').trim()
const W = '(?:warum|wieso|weshalb|weswegen)', NOCH = '(?: (?:immer|noch|denn|eigentlich|gerade|jetzt|uberhaupt))*', HIER = '(?:hier|in (?:meiner|der) (?:liste|lage)|auf (?:meiner|der) liste|bei mir)', DING = '(?:das|dies|diese[rs]?|die|es)(?: (?:sache|sachen|punkt|punkte|meldung|meldungen|warnung|warnungen|alarm|zeile|zeilen|hinweis))?'
const DAS = new RegExp(`^${W} (?:(?:steht|stehen|liegt|liegen|erscheint|erscheinen|ist|sind)${NOCH} ${DING}${NOCH} (?:${HIER}|da)|(?:sehe|bekomme|habe) ich${NOCH} ${DING}${NOCH}(?: ${HIER})?)$|^wie (?:bekomme|kriege|werde) ich ${DING}${NOCH}(?: von hier)? (?:weg|los)$`)
const SACHE = new RegExp(`^${W} (?:steht|stehen|liegt|liegen|erscheint|erscheinen|sehe ich)${NOCH} (.+?)${NOCH} ${HIER}$`), NUR = new RegExp(`^${W}(?: denn| das)?$`)
const FUELL = new Set('der die das den dem ein eine einen fur in im am an auf von zu und mit bei hier noch sache meldung'.split(' '))
const gezeigt = (f) => L(f && f.saetze).filter((x) => x && x.karte && /^zwilling_(liegt|sieht|thema)$/.test(s(x.block))).map((x) => `${x.karte.name}|${x.karte.zeile}`)

/** → null, ou { wovon : des mots ou null, karten : ce que Josan vient de montrer }. « Warum? » tout seul : seulement juste après la liste. */
export function warumFrage(text, zuletzt = null) {
  const n = flach(text), karten = gezeigt(zuletzt); if (!n) return null
  if (DAS.test(n) || (NUR.test(n) && karten.length)) return { wovon: null, karten }
  const m = SACHE.exec(n), wovon = m ? m[1].split(' ').filter((w) => w && !FUELL.has(w)) : []; return wovon.length && !wovon.includes('nicht') ? { wovon, karten: [] } : null
}
