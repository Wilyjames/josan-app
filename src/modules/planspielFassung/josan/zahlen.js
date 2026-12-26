// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE FRAGEN MIT EINER ZAHL (S7-EINS, 23.12.2026). PUR.
//  Le nombre vient des mêmes blocs que la ville : D1 (les pièces des maisons, les sept gares) et D2.sh (la semaine). Aucun calcul à part :
//  la réponse de Josan, la maison de la ville et l'écran de l'app (éprouvé par direkt/pruefung/gleicheZahl.js) disent donc le même nombre.
//  Pas lu, ou caché à ce profil : null et la raison, jamais 0. Aucune question de paie ici.
//  Une question de plus = une ligne dans FRAGEN, et le test la prend tout seul.
// ============================================================
import { gefahrZahl } from './gefahr.js'
import { wertAntwort, istWert } from './werte1226.js'
import { leitstandAn } from '../direkt/leitstandSchalter.js'

const L = (x) => (Array.isArray(x) ? x : [])
const komma = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE')
const wort = (n, eins, viele) => `${n.toLocaleString('de-DE')} ${n === 1 ? eins : viele}`
/** Une Schicht annulée ou tombée ne compte à aucune gare (comme dans la page, seite/echt.js). */
const zaehlt = (o) => !(o && o.a === 'schicht' && /^(storniert|Ausfall)$/.test((L(o.w)[0] || [])[1] || ''))

const nicht = (grund) => ({ zahl: null, grund })
/** Une ou plusieurs pièces d'une maison, par leur nom à l'écran (D1.def : le nom de la ville, sinon D1.h[…].r[…].n : celui de l'app). */
/** Dieselbe Person zweimal im selben Raum und zwei wortgleiche Einträge sind in der Stadt EINE Zeile : hier zählen sie auch einmal. */
const einmal = (d, D1) => { const da = new Set(); return d.filter((i) => { const o = L(D1.o)[i]; if (!o) return true; const k = o.a === 'mensch' || o.a === 'helm' ? 'm|' + o.n : JSON.stringify(o); if (da.has(k)) return false; da.add(k); return true }) }
const raum = (haus, namen, satz, mehr = {}) => ({ haus, raum: namen[0], satzVon: satz, ...mehr, lies: ({ D1 }) => {
  const h = D1 && D1.h && D1.h[haus]; if (!h || !Array.isArray(h.r)) return nicht('nicht gelesen')
  const def = L(((D1.def || {})[haus] || {}).r), je = namen.map((n) => h.r.find((r, i) => r && (r.n === n || (def[i] || [])[0] === n))); if (je.some((r) => !r)) return nicht('nicht gelesen')
  // la page montre la longueur de la liste ; une maison à qui il manque une source garde ses nombres et le dit, une pièce vide y est « nicht gelesen »
  const d = je.flatMap((r) => einmal(L(r.d), D1)), ng = L(h.ng), zu = je.map((r) => /nicht gelesen|nicht sichtbar/i.exec(r.l || '')).find(Boolean)
  if (!d.length && (zu || ng.length)) return nicht(zu && /sichtbar/i.test(zu[0]) ? 'für dein Profil nicht sichtbar' : ng.length ? 'nicht gelesen: ' + ng.join(' und ') : 'nicht gelesen')
  const i0 = h.r.indexOf(je[0])
  return { zahl: d.length, satz: satz(d.length), dinge: d, zimmer: (def[i0] || [])[0] || je[0].n, ...(ng.length ? { fehlt: ng } : {}) }
} })
/** Une gare : quelles listes (0 kommt an, 1 hier hakt es, 2 geht weiter). */
const bahn = (nr, listen, satz) => ({ satzVon: satz, haus: 'g' + nr, raum: ['Kommt an', 'Hier hakt es', 'Geht weiter'][listen[0]], lies: ({ D1, D2 }) => {
  const b = L(D1 && D1.bahn)[nr - 1]; if (!Array.isArray(b)) return nicht('nicht gelesen')
  const ng = L((L(((D2 || {}).sh || {}).b)[nr - 1] || {}).j)[5]; if (ng) return nicht('nicht gelesen: ' + ng)
  const d = listen.flatMap((k) => L(b[k])).filter((i) => zaehlt(L(D1.o)[i])); return { zahl: d.length, satz: satz(d.length), dinge: d }
} })
/** Un nombre de la semaine (D2.sh). */
const woche = (haus, nimm, satz) => ({ haus, lies: ({ D2 }) => { const v = D2 && D2.sh ? nimm(D2.sh) : null; return typeof v === 'number' && Number.isFinite(v) ? { zahl: v, satz: satz(v, D2.sh), dinge: [] } : nicht('nicht gelesen') } })
/** Un cas de la liste qui porte déjà son nombre dans son titre ; sans ce cas, la pièce répond. */
const fall = (sorte, sonst) => ({ ...sonst, lies: (b) => { const f = b.D2 && Array.isArray(b.D2.f) ? b.D2.f.find((x) => x.n === sorte) : null, m = f && /\d[\d.]*/.exec(f.ti || ''); return m ? { zahl: +m[0].replace(/\./g, ''), satz: f.ti.replace(/\.?$/, '.'), dinge: [], fall: f.id } : sonst.lies(b) } })
const gare = (nr) => (sh) => { const j = L((L(sh.b)[nr - 1] || {}).j); return j[5] ? null : j[1] }

/** « Bestätigt » en tête de la ville : toute la semaine (seite/teile/b2-werte.js), pas la part déjà due du Bahnhof 3. Même mot, même nombre. */
const bestaetigt = (sh) => (sh.wo && sh.wo.bestaetigt !== undefined ? sh.wo.bestaetigt : (L((L(sh.b)[2] || {}).wo).find((q) => q[0] === 'erledigt') || [])[2])

/** id → { wann (regex sur la phrase aplatie), beispiel, haus (à ouvrir), lies } */
//  Retirées le 23.12 (S1-FRAGEN, mesure ABNAHME-2) : absents, logés, lits, stock, à racheter, atelier, non confirmées, et Leistungsnachweise manquants (la pièce : 2 finis ; la Lage : 16 ouverts de la semaine). Une pièce de la ville montre où EN EST une chose, et chaque chose
//  n'est que dans une pièce : un absent encore planifié est chez « Einteilung ». Compter la pièce disait 2 absents pour 3, 9 logés pour 7, 2 articles pour 3. Les lecteurs de l'app
//  (lib/assistent/wissen/fragen) y répondent avec le nombre de l'écran.
//  Et, le même jour (INFO-STANDARD) : posten, scheine, antraege, tankanfragen, tankbelege, qm. Les lecteurs disent aussi depuis quand, jusqu'à quand et la suite ; la ville n'en donnait que les noms.
/** Vier Instrumente der Stadt (werte1226.js, zwilling:leitstand_1226) : ohne den Schalter liest niemand diese Sätze hier. */
const wert = (id, wann, beispiel) => ({ [id]: { an: leitstandAn, wann, beispiel, haus: null, lies: (b) => wertAntwort(id, b) } })
export const FRAGEN = Object.freeze({
  ...wert('motor_fristen', /^(welche|wie viele) fristen (laufen|enden|sind|gibt es|haben wir|stehen)( heute| jetzt| bald| gerade| diese woche| in den nachsten (7|sieben) tagen)*( ab| fallig| an| offen)?$|^was (ist|wird|lauft) (heute|diese woche|bald|jetzt|in den nachsten (7|sieben) tagen)( noch)?( alles)? (fallig|ab)$/, 'Welche Fristen laufen heute ab?'),
  ...wert('motor_mehrkosten', /^(wie hoch sind|wie viel sind|was sind) (die|unsere) mehrkosten( diese woche| fur den plan| fur diese woche| des plans)?$|^(was kostet|wie viel kostet|wie teuer ist) (uns )?(der|dieser|unser) (beste|bessere|empfohlene) plan( diese woche| zusatzlich| mehr| extra)*$|^was kostet (uns )?die empfehlung$/, 'Wie hoch sind die Mehrkosten?'),
  ...wert('motor_erfahrung', /^(wer|wie viele( personen| leute| mitarbeiter)?) (sagt|sagen) (oft|haufig|ofter|oefter|standig|meistens) ab$|^(wer|wie viele( personen| leute)?) (antwortet|antworten) (oft |immer |meistens )?(spat|zu spat)$/, 'Wer sagt oft ab?'),
  ...wert('motor_autopilot', /^(was|wie viel|wie viele auftrage|welche auftrage) (wartet|warten|liegt|liegen)( noch| gerade| jetzt)* (beim|im|vom) autopilot(en)?( noch| gerade)*( auf (ein|mein|dein|unser) ja| auf (eine )?freigabe)?$|^(was|wie viele auftrage) (will|wollen|braucht|brauchen) (der autopilot )?(ein|mein) ja( vom autopiloten)?$/, 'Was wartet beim Autopiloten auf ein Ja?'),
  // le calcul de la tuile « In Gefahr » de la ville (gefahr.js), plus la phrase de la maison Wochenplan : elle ne compte pas les cas (135 pour 157,5)
  stunden_gefahr: { wann: /^(wie viele stunden sind|welche schichten sind|was ist|wie viele schichten sind)( in)?( dieser?)? ?(woche)? ?(in gefahr|gefahrdet)( diese woche)?$/, beispiel: 'Wie viele Stunden sind diese Woche in Gefahr?', haus: 'wochenplan', lies: gefahrZahl },
  /* Z0 24.12 : « warten auf die Geschäftsführung » répondait 5 ici (toute la pièce, buts compris) et 46 au Teamleiter (Recht 8) : une seule liste, celle du serveur (koo-f4). Ici la pièce, par son nom. */
  entscheidungen_gf: { wann: /^was (liegt|ist|wartet)( noch| alles| gerade)? im chefburo$|^wie viel (liegt|ist|wartet)( noch| gerade)? im chefburo$/, beispiel: 'Was liegt im Chefbüro?', ...raum('chefin', ['Chefbüro'], (n) => (n ? `${wort(n, 'Sache liegt', 'Sachen liegen')} im Chefbüro.` : 'Im Chefbüro liegt nichts.')) },
  ohne_fahrt: { jeTag: 'Keine kommende Schicht ohne Fahrt.', wann: /(schichten|personen).*(ohne|keine|noch keine) (eingetragene )?(fahrt|mitfahrt|platz)/, beispiel: 'Welche Schichten haben noch keine Fahrt?', ...raum('fahrgemeinschaft', ['Ohne Fahrt'], (n) => (n ? `${wort(n, 'kommende Schicht hat', 'kommende Schichten haben')} noch keine Fahrt.` : 'Jede kommende Schicht hat eine Fahrt.')) },
  schichten_woche: { wann: /^wie viele schichten (haben|sind|gibt es|laufen)( wir)?( es)?( in)?( dieser?)? ?(woche)?( geplant| im plan)?$/, beispiel: 'Wie viele Schichten haben wir diese Woche?', ...woche('wochenplan', (s) => (s.wo || {}).schichten, (n) => `Diese Woche stehen ${wort(n, 'Schicht', 'Schichten')} im Plan.`) },
  stunden_woche: { wann: /^wie viele stunden (haben|sind|stehen)( wir)?( in)?( dieser?)? ?(woche)? ?(geplant|im plan)?$|^was (kommt|haben wir) (diese woche )?an stunden( diese woche)?( zusammen)?$/, beispiel: 'Wie viele Stunden sind diese Woche geplant?', ...woche('wochenplan', (s) => (s.wo || {}).stunden, (n) => `Diese Woche stehen ${komma(n)} Std. im Plan.`) },
  stunden_verloren: { wann: /^wie viele stunden (haben|sind|gehen|verlieren)( wir)?( in)?( dieser?)? ?(woche)? ?(schon |bis jetzt )?(verloren)?$/, muss: /verl(or|ier)/, beispiel: 'Wie viele Stunden haben wir diese Woche verloren?', ...woche('g3', (s) => (s.su || {}).verloren, (n) => `Diese Woche sind bis jetzt ${komma(n)} Std. verloren.`) },
  stunden_bestaetigt: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?bestatigt$/, beispiel: 'Wie viele Stunden sind diese Woche bestätigt?', ...woche('g3', bestaetigt, (n, s) => `Diese Woche sind ${komma(n)} von ${komma((s.wo || {}).stunden || 0)} Std. bestätigt.`) },
  stunden_durchgefuehrt: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?durchgefuhrt$/, beispiel: 'Wie viele Stunden sind diese Woche durchgeführt?', ...woche('g4', gare(4), (n) => `Bis jetzt sind ${komma(n)} Std. durchgeführt.`) },
  stunden_nachgewiesen: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?nachgewiesen$/, beispiel: 'Wie viele Stunden sind diese Woche nachgewiesen?', ...woche('g5', gare(5), (n) => `Bis jetzt sind ${komma(n)} Std. nachgewiesen.`) },
  engpass: { wann: /^(was|wo) ist (gerade |heute |diese woche )?(der|unser) engpass( gerade| heute| diese woche)?$/, beispiel: 'Was ist der Engpass?', haus: null, lies: ({ D2 }) => { const e = D2 && D2.sh && D2.sh.eng; return !e || typeof e.stunden !== 'number' ? nicht('nicht gelesen') : { zahl: e.stunden, satz: `Am engsten ist es bei „${e.name}“: ${komma(e.stunden)} Std. fehlen.`, dinge: [], haus: e.bahnhof } } },
  nicht_durchgefuehrt: { jeTag: 'Keine Schicht wartet darauf, als durchgeführt festgestellt zu werden.', zurueck: true, wann: /schichten.*nicht als durchgefuhrt bestatigt/, beispiel: 'Welche Schichten sind noch nicht als durchgeführt bestätigt?', ...bahn(4, [1, 0], (n) => `${wort(n, 'Schicht dieser Woche ist', 'Schichten dieser Woche sind')} noch nicht als durchgeführt festgestellt.`) },
  ohne_sakra: { jeTag: 'Keine kommende Schicht ohne Sakra.', wann: /schichten.*(ohne|keinen|noch keinen) sakra|wo fehlt (ein |noch ein |der )?sakra/, beispiel: 'Welche Schichten haben noch keinen Sakra?', ...raum('sakra', ['Sakra bestimmen'], (n) => (n ? `${wort(n, 'kommende Schicht hat', 'kommende Schichten haben')} noch keinen Sakra.` : 'Jede kommende Schicht hat einen Sakra.')) },
  ln_rueckstand: { wann: /(leistungsnachweise|ln).*(ruckstand|fruheren wochen|alte)|ruckstand.*(leistungsnachweise|ln)/, beispiel: 'Wie groß ist der Rückstand bei den Leistungsnachweisen?', ...raum('berichte', ['Rückstand'], (n) => `Im Rückstand aus früheren Wochen: ${wort(n, 'Eintrag', 'Einträge')}.`) },
  projekte: { wann: /projekte laufen/, beispiel: 'Welche Projekte laufen gerade?', ...raum('projekte', ['Läuft diese Woche'], (n) => `${wort(n, 'Projekt läuft', 'Projekte laufen')} diese Woche.`) },
  scheine_pruefen: { wann: /(scheine|nachweise|dokumente|unterlagen).*(noch nicht gepruft|ungepruft|zu prufen)/, nicht: /leistungsnachweis/, beispiel: 'Welche Dokumente sind noch nicht geprüft?', ...raum('verwaltung', ['Noch nicht geprüft'], (n) => `${wort(n, 'Unterlage ist', 'Unterlagen sind')} noch nicht geprüft.`) },
  ohne_schicht: { wann: /(wer|wie viele).*(ohne schicht|noch keine schicht|wartet auf eine schicht|warten auf eine schicht)/, beispiel: 'Wer ist diese Woche ohne Schicht?', ...raum('mitarbeiter', ['Wartet auf eine Schicht'], (n) => `${wort(n, 'Person hat', 'Personen haben')} diese Woche noch keine Schicht.`) },
  // « offen » heißt in der ganzen App: noch nicht bezahlt (Posteingang und Mahnbüro) ; was erst geschrieben werden muss, heißt « Rechnung fehlt »
  rechnung_offen: { wann: /^(welche|wie viele) rechnungen (sind|haben wir)( noch| immer)* (offen|unbezahlt|nicht bezahlt)$|^(welche|wie viele|haben wir|gibt es)( noch)? (offene[n]?|unbezahlte[n]?) rechnungen( (haben wir|gibt es|sind da))?( noch)?$/, beispiel: 'Welche Rechnungen sind noch offen?', ...raum('finanzen', ['Zahlung erwartet', 'Zahlung überfällig'], (n) => (n ? `${wort(n, 'Rechnung ist', 'Rechnungen sind')} noch nicht bezahlt.` : 'Keine Rechnung ist offen.')) },
  rechnung_fehlt: { wann: /(noch keine|ohne|fehlende[n]?) rechnung|rechnung(en)? fehl|^was (kann|konnen|darf) (ich|wir)( (heute|jetzt|schon|noch|alles|diese woche|diesen monat))* (abrechnen|in rechnung stellen|fakturieren)$/, beispiel: 'Welche Baustellen haben noch keine Rechnung?', ...fall('Rechnung fehlt', raum('finanzen', ['Rechnung fehlt'], (n) => (n ? `Bei ${wort(n, 'Eintrag', 'Einträgen')} fehlt die Rechnung.` : 'Gerade fehlt keine Rechnung.'))) },
  rechnung_ueberfaellig: { wann: /rechnungen.*uberfallig|uberfallige[n]? rechnungen|^(wer|welche[r]? kunden?) (hat|haben)( uns)?( noch)?( immer)? nicht (bezahlt|gezahlt|uberwiesen)$|^wer schuldet uns( noch)?( was| geld)?$/, beispiel: 'Welche Rechnungen sind überfällig?', ...raum('finanzen', ['Zahlung überfällig'], (n) => (n ? `${wort(n, 'Rechnung ist', 'Rechnungen sind')} überfällig.` : 'Keine Rechnung ist überfällig.')) },
})

// une personne, un lieu, un autre temps : la phrase demande autre chose que la ville entière cette semaine ; Josan répond comme hier
const ENGER = / (letzte[nrs]?|vorige[nrs]?|nachste[nrs]?|kommende[nrs]?) (woche|monat|jahr) | (kw|kalenderwoche) \d| (gestern|morgen|ubermorgen) | (mein|meine|meinen|meiner|ich|mir|mich) | \d{1,2} \d{1,2} | lohn | (in|auf|fur) (?!gefahr|die geschaftsfuhrung|die chefin|der werkstatt|den nachsten|einer unterkunft|dieser? |den plan|eine )| bei (?!uns|den )/
// 25.12.2026 (ZWILLING-SMART-2) : « Wer ist am Freitag ohne Schicht? » bekam die ganze Woche. Ein Tag wird mitgerechnet, wo jede Schicht ihren Tag trägt (`jeTag`) ;
// jedes andere Wort, das diese Frage nicht kennt (nachts, eine Funktion, ein Name, ein Monat), gehört zum Gewünschten : dann antwortet Wily, der es kombiniert.
const TAG = / (?:(?:von|vom|zwischen|ab|seit|bis|bis zum|am|und|den|dem|kommenden|diesen|fur) )*(?:heute|morgen|ubermorgen|am (?:mo|di|mi|do|fr|sa|so)|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende|\d{1,2} \d{1,2}(?: \d{4}| \d{2})?)(?= )/g
const FUELL = new Set('welche welcher welches welchen wie viele viel wer was wo haben hat habe sind ist gibt es noch immer gerade jetzt aktuell momentan derzeit zurzeit im moment der die das den dem ein eine einen diese dieser woche wir uns bei alle alles denn eigentlich bitte mal schon also sag sage mir zeig zeige kein keine keinen keiner nicht schichten schicht stehen personen leute mitarbeiter baustellen kunden da nun insgesamt eigentlich ubrigens an von zu so sowas heissen lauten gross hoch viel'.split(' '))
const WORTE = new Map(), worteVon = (f) => { if (!WORTE.has(f)) WORTE.set(f, new Set([...f.wann.source.matchAll(/[a-z]{2,}/g)].map((m) => m[0]))); return WORTE.get(f) }
const kennt = (f, t) => { const da = worteVon(f); return t.trim().split(' ').every((w) => !w || FUELL.has(w) || da.has(w) || /^(?:rechnung|leistungsnachweis|schicht|projekt|dokument|nachweis|unterlage|schein)\w{0,2}$/.test(w)) }
/** `flach` : la phrase déjà aplatie (frage.js). → id de FRAGEN ou null. */
export function zahlFrage(flach) {
  const roh = String(flach || ''); if (!roh) return null
  const suche = (t) => { for (const [id, f] of Object.entries(FRAGEN)) if ((!f.an || f.an()) && f.wann.test(t) && (!f.muss || f.muss.test(t)) && (!f.nicht || !f.nicht.test(t))) return id; return null }
  const ohne = ` ${roh} `.replace(TAG, '').replace(/\s+/g, ' ').trim(), motor = suche(roh); if (istWert(motor)) return motor   // ganze Sätze : „auf ein Ja“ nennt keinen Ort
  const id = ENGER.test(` ${roh} `) ? null : motor
  if (id && kennt(FRAGEN[id], roh)) return id
  if (ohne === roh || ENGER.test(` ${ohne} `)) return null
  const j = suche(ohne); return j && FRAGEN[j].jeTag && kennt(FRAGEN[j], ohne) ? j : null
}
const WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], isoVon = (d) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d || ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : '' }
/** Der Tag einer Schicht der Stadt : ihr Datum, sonst « Mi · … » in der Woche der Lesung. '' : nicht zu sagen. */
export function tagVonDing(o, heute) {
  const d = isoVon(o && o.f); if (d) return d; const i = WT.indexOf((/^(Mo|Di|Mi|Do|Fr|Sa|So) ·/.exec((o && o.k) || '') || [])[1]); if (i < 0 || !heute) return ''
  const t = new Date(heute + 'T12:00:00Z'); return new Date(+t + (i - ((t.getUTCDay() + 6) % 7)) * 864e5).toISOString().slice(0, 10)
}
/** `zeit` : { von, bis, wort } — nur die Dinge dieser Tage (Fragen mit `jeTag`). @returns { zahl, satz, dinge: [{ n, k }], haus, raum } ou { zahl: null, grund, haus } ; null : ein Ding trägt keinen Tag, die Zahl wäre geraten */
export function zahlAntwort(id, bloecke, { max = 6, zeit = null } = {}) {
  const f = FRAGEN[id]; if (!f || (zeit && !f.jeTag)) return null
  let r = f.lies(bloecke)
  if (zeit && r.zahl != null) { const O = L(bloecke.D1 && bloecke.D1.o), h = (bloecke.kern || {}).heute, T = r.dinge.map((i) => tagVonDing(O[i], h)); if (T.includes('')) return null; const d = r.dinge.filter((_, i) => T[i] >= zeit.von && T[i] <= zeit.bis); r = { ...r, dinge: d, zahl: d.length, satz: `${zeit.wort}: ${d.length ? f.satzVon(d.length) : f.jeTag}` } }
  const haus = r.haus || f.haus, motor = r.motor == null ? {} : { motor: r.motor }; if (r.zahl == null) return { zahl: null, grund: r.grund, haus, raum: f.raum || null, ...motor }
  return { zahl: r.zahl, satz: r.satz, ...motor, ...(r.zusatz ? { zusatz: r.zusatz, luecken: r.luecken } : {}), ...(r.fehlt ? { fehlt: r.fehlt } : {}), ...(r.fall ? { fall: r.fall } : {}), ...(r.karten ? { karten: r.karten, regel: r.regel } : {}), haus, raum: r.zimmer || f.raum || null, dinge: L(r.dinge).slice(0, max).map((i) => { const o = L(bloecke.D1 && bloecke.D1.o)[i] || {}; return { n: o.n || '', k: o.k || o.u || '' } }).filter((x) => x.n), mehr: Math.max(0, L(r.dinge).length - max) }
}
