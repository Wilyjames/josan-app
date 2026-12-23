// Les textes du catalogue de l'app, lisibles à l'écran : pas de nom technique, pas de « -> », des Umlaute au lieu de ue/ae/oe. PUR.
// Origine : bauer/klar.py. Les textes de l'app ne changent pas ; seul l'affichage est nettoyé.
// Pas de lookbehind (vieux iPhones) : le caractère d'avant est pris dans un groupe et rendu.
const W = '\\p{L}\\p{N}_', VOR = `(^|[^${W}])`, NACH = `(?![${W}])`
const ZEICHEN = new RegExp(`[${W}]`, 'u')
const SN = '[a-z][a-z0-9]*(?:_[a-z0-9]+)+'   // nom_technique
const CAMEL = '(?:[a-z]+(?:[A-Z][a-z0-9]+)+|PlansperreJeFunktion|FgVorschlaege|FgVorschläge|GeoLauf|AbwesenheitWaechter|AbwesenheitWächter|PhaseC|PlanEdit|Notification[A-Za-z]*|[A-Za-z0-9_/]+\\.jsx?)'
const WORT = 'Fall|Glocke|Regel|Ereignis|Signal|Typ|typ|Status|Schalter|Kette|Ablauf|Anforderung|Meldung'
const innen = (x) => `(?:[^()]*[^()${W}])?${x}${NACH}[^()]*`   // quelque part entre deux parenthèses, mot entier
const REGELN = [
  [/event_log/g, 'Protokoll der Ereignisse'], [/notifications/g, 'Meldungen'], [/->/g, '→'], [/Meldung typ „[^“]*“/g, 'Die App erzeugt diese Meldung'],
  [new RegExp(`\\s*\\((?:${innen(SN)}|C2-Schalter)\\)`, 'gu'), ''], [new RegExp(`\\s*\\(${innen(CAMEL)}\\)`, 'gu'), ''],
  [/\s*;?\s*Schalter\s+[a-z0-9]+:[a-z0-9_]+/g, (m, o, t) => (m[0] === 'S' && o > 0 && ZEICHEN.test(t[o - 1]) ? m : '')],
  [new RegExp(`${VOR}(${WORT})\\s+${SN}(?:\\s*/\\s*${SN})*${NACH}`, 'gu'), '$1$2'],
  [/\s*→\s*(?:Ereignis|Fall)(?=\s*(?::|$))/g, ''],
]
const TECHNISCH = new RegExp(`${VOR}(${SN})${NACH}`, 'gu')
const SCHARF = [['schliess', 'schließ'], ['Schliess', 'Schließ'], ['gross', 'groß'], ['Gross', 'Groß'], ['ausser', 'außer'], ['Ausser', 'Außer'], ['heiss', 'heiß'], ['weiss', 'weiß'], ['maessig', 'mäßig'], ['mässig', 'mäßig'], ['gemaess', 'gemäß'], ['gemäss', 'gemäß'], ['Strasse', 'Straße'], ['strasse', 'straße']]
const umlaut = (t) => t.replace(/[A-Za-zÄÖÜäöüß]+/g, (x) => (/^[Zz]ue/.test(x) ? x : x.replace(/(^|[^aeqAEQ])ue(?!ll)/g, '$1ü').replace(/^Ue(?!ll)/, 'Ü').replace(/ae/g, 'ä').replace(/^Ae/, 'Ä').replace(/oe/g, 'ö').replace(/^Oe/, 'Ö')))
const ALLEIN = new Set(['Regel', 'Glocke', 'Signal', 'Ereignis', 'Kette', 'Ablauf', 'Anforderung', 'Meldung', 'Schalter'])

export function klar(t) {
  if (typeof t !== 'string' || !t) return t
  let x = t; for (const [r, n] of REGELN) x = x.replace(r, n)
  x = umlaut(x.replace(TECHNISCH, (_m, v, n) => v + n.replace(/_/g, ' ')))
  for (const [a, b] of SCHARF) x = x.split(a).join(b)
  x = x.replace(/\s+([,;:.])/g, '$1').replace(/\s{2,}/g, ' ').trim().replace(/^[ ;,]+|[ ;,]+$/g, '')
  return ALLEIN.has(x) ? x + ' der App' : x || 'Schalter der App'
}
