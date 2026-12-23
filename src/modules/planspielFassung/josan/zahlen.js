// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE FRAGEN MIT EINER ZAHL (S7-EINS, 23.12.2026). PUR.
//  Le nombre vient des mêmes blocs que la ville : D1 (les pièces des maisons, les sept gares) et D2.sh (la semaine). Aucun calcul à part :
//  la réponse de Josan, la maison de la ville et l'écran de l'app (éprouvé par direkt/pruefung/gleicheZahl.js) disent donc le même nombre.
//  Pas lu, ou caché à ce profil : null et la raison, jamais 0. Aucune question de paie ici.
//  Une question de plus = une ligne dans FRAGEN, et le test la prend tout seul.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : [])
const komma = (v) => (Math.round(v * 10) / 10).toLocaleString('de-DE')
const wort = (n, eins, viele) => `${n.toLocaleString('de-DE')} ${n === 1 ? eins : viele}`
/** Une Schicht annulée ou tombée ne compte à aucune gare (comme dans la page, seite/echt.js). */
const zaehlt = (o) => !(o && o.a === 'schicht' && /^(storniert|Ausfall)$/.test((L(o.w)[0] || [])[1] || ''))

const nicht = (grund) => ({ zahl: null, grund })
/** Une ou plusieurs pièces d'une maison, par leur nom à l'écran (D1.def : le nom de la ville, sinon D1.h[…].r[…].n : celui de l'app). */
const raum = (haus, namen, satz, mehr = {}) => ({ haus, raum: namen[0], ...mehr, lies: ({ D1 }) => {
  const h = D1 && D1.h && D1.h[haus]; if (!h || !Array.isArray(h.r)) return nicht('nicht gelesen')
  const def = L(((D1.def || {})[haus] || {}).r), je = namen.map((n) => h.r.find((r, i) => r && (r.n === n || (def[i] || [])[0] === n))); if (je.some((r) => !r)) return nicht('nicht gelesen')
  // la page montre la longueur de la liste ; une maison à qui il manque une source garde ses nombres et le dit, une pièce vide y est « nicht gelesen »
  const d = je.flatMap((r) => L(r.d)), ng = L(h.ng), zu = je.map((r) => /nicht gelesen|nicht sichtbar/i.exec(r.l || '')).find(Boolean)
  if (!d.length && (zu || ng.length)) return nicht(zu && /sichtbar/i.test(zu[0]) ? 'für dein Profil nicht sichtbar' : ng.length ? 'nicht gelesen: ' + ng.join(' und ') : 'nicht gelesen')
  const i0 = h.r.indexOf(je[0])
  return { zahl: d.length, satz: satz(d.length), dinge: d, zimmer: (def[i0] || [])[0] || je[0].n, ...(ng.length ? { fehlt: ng } : {}) }
} })
/** Une gare : quelles listes (0 kommt an, 1 hier hakt es, 2 geht weiter). */
const bahn = (nr, listen, satz) => ({ haus: 'g' + nr, raum: ['Kommt an', 'Hier hakt es', 'Geht weiter'][listen[0]], lies: ({ D1, D2 }) => {
  const b = L(D1 && D1.bahn)[nr - 1]; if (!Array.isArray(b)) return nicht('nicht gelesen')
  const ng = L((L(((D2 || {}).sh || {}).b)[nr - 1] || {}).j)[5]; if (ng) return nicht('nicht gelesen: ' + ng)
  const d = listen.flatMap((k) => L(b[k])).filter((i) => zaehlt(L(D1.o)[i])); return { zahl: d.length, satz: satz(d.length), dinge: d }
} })
/** Un nombre de la semaine (D2.sh). */
const woche = (haus, nimm, satz) => ({ haus, lies: ({ D2 }) => { const v = D2 && D2.sh ? nimm(D2.sh) : null; return typeof v === 'number' && Number.isFinite(v) ? { zahl: v, satz: satz(v, D2.sh), dinge: [] } : nicht('nicht gelesen') } })
/** Un cas de la liste qui porte déjà son nombre dans son titre ; sans ce cas, la pièce répond. */
const fall = (sorte, sonst) => ({ ...sonst, lies: (b) => { const f = b.D2 && Array.isArray(b.D2.f) ? b.D2.f.find((x) => x.n === sorte) : null, m = f && /\d[\d.]*/.exec(f.ti || ''); return m ? { zahl: +m[0].replace(/\./g, ''), satz: f.ti.replace(/\.?$/, '.'), dinge: [], fall: f.id } : sonst.lies(b) } })
/** Un nombre de la fiche d'un profil (D2.pr.l[…].z : [nom, texte, …]). */
const kachel = (profil, name, haus, satz) => ({ haus, lies: ({ D2 }) => { const z = L((((D2 && D2.pr && D2.pr.l) || {})[profil] || {}).z).find((x) => name.test(x[0])), m = z && /^\d[\d.]*/.exec(String(z[1])); if (!m) return nicht('nicht gelesen'); const n = +m[0].replace(/\./g, ''); return { zahl: n, satz: satz(n), dinge: [] } } })
const gare = (nr) => (sh) => { const j = L((L(sh.b)[nr - 1] || {}).j); return j[5] ? null : j[1] }

/** « Bestätigt » en tête de la ville : toute la semaine (seite/teile/b2-werte.js), pas la part déjà due du Bahnhof 3. Même mot, même nombre. */
const bestaetigt = (sh) => (sh.wo && sh.wo.bestaetigt !== undefined ? sh.wo.bestaetigt : (L((L(sh.b)[2] || {}).wo).find((q) => q[0] === 'erledigt') || [])[2])

/** id → { wann (regex sur la phrase aplatie), beispiel, haus (à ouvrir), lies } */
export const FRAGEN = Object.freeze({
  schichten_woche: { wann: /^wie viele schichten (haben|sind|gibt es|laufen)( wir)?( es)?( in)?( dieser?)? ?(woche)?( geplant| im plan)?$/, beispiel: 'Wie viele Schichten haben wir diese Woche?', ...woche('wochenplan', (s) => (s.wo || {}).schichten, (n) => `Diese Woche stehen ${wort(n, 'Schicht', 'Schichten')} im Plan.`) },
  stunden_woche: { wann: /^wie viele stunden (haben|sind|stehen)( wir)?( in)?( dieser?)? ?(woche)? ?(geplant|im plan)?$/, beispiel: 'Wie viele Stunden sind diese Woche geplant?', ...woche('wochenplan', (s) => (s.wo || {}).stunden, (n) => `Diese Woche stehen ${komma(n)} Std. im Plan.`) },
  stunden_verloren: { wann: /^wie viele stunden (haben|sind|gehen|verlieren)( wir)?( in)?( dieser?)? ?(woche)? ?(schon |bis jetzt )?(verloren)?$/, muss: /verl(or|ier)/, beispiel: 'Wie viele Stunden haben wir diese Woche verloren?', ...woche('g3', (s) => (s.su || {}).verloren, (n) => `Diese Woche sind bis jetzt ${komma(n)} Std. verloren.`) },
  stunden_bestaetigt: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?bestatigt$/, beispiel: 'Wie viele Stunden sind diese Woche bestätigt?', ...woche('g3', bestaetigt, (n, s) => `Diese Woche sind ${komma(n)} von ${komma((s.wo || {}).stunden || 0)} Std. bestätigt.`) },
  stunden_durchgefuehrt: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?durchgefuhrt$/, beispiel: 'Wie viele Stunden sind diese Woche durchgeführt?', ...woche('g4', gare(4), (n) => `Bis jetzt sind ${komma(n)} Std. durchgeführt.`) },
  stunden_nachgewiesen: { wann: /^wie viele stunden sind( in)?( dieser?)? ?(woche)? ?(bis jetzt )?nachgewiesen$/, beispiel: 'Wie viele Stunden sind diese Woche nachgewiesen?', ...woche('g5', gare(5), (n) => `Bis jetzt sind ${komma(n)} Std. nachgewiesen.`) },
  engpass: { wann: /^(was|wo) ist (gerade |heute |diese woche )?(der|unser) engpass( gerade| heute| diese woche)?$/, beispiel: 'Was ist der Engpass?', haus: null, lies: ({ D2 }) => { const e = D2 && D2.sh && D2.sh.eng; return !e || typeof e.stunden !== 'number' ? nicht('nicht gelesen') : { zahl: e.stunden, satz: `Am engsten ist es bei „${e.name}“: ${komma(e.stunden)} Std. fehlen.`, dinge: [], haus: e.bahnhof } } },
  unbesetzt: { wann: /(schichten|stellen|posten).*(unbesetzt|nicht besetzt|ohne person|offen)|unbesetzte (schichten|stellen)/, beispiel: 'Welche Schichten sind diese Woche unbesetzt?', ...bahn(2, [1], (n) => (n ? `${wort(n, 'Schicht ist', 'Schichten sind')} diese Woche nicht besetzt.` : 'Diese Woche ist jede Schicht besetzt.')) },
  unbestaetigt: { wann: /(schichten).*(nicht bestatigt|unbestatigt|ohne zusage|ohne bestatigung)|unbestatigte schichten|wie viele zusagen fehlen/, beispiel: 'Welche Schichten sind noch nicht bestätigt?', ...bahn(3, [1, 0], (n) => (n ? `${wort(n, 'Schicht ist', 'Schichten sind')} diese Woche noch nicht bestätigt.` : 'Diese Woche ist jede Schicht bestätigt.')) },
  nicht_durchgefuehrt: { wann: /schichten.*nicht als durchgefuhrt bestatigt/, beispiel: 'Welche Schichten sind noch nicht als durchgeführt bestätigt?', ...bahn(4, [1, 0], (n) => `${wort(n, 'Schicht dieser Woche ist', 'Schichten dieser Woche sind')} noch nicht als durchgeführt festgestellt.`) },
  ohne_fahrt: { wann: /(schichten|personen).*(ohne|keine|noch keine) (eingetragene )?(fahrt|mitfahrt|platz)/, beispiel: 'Welche Schichten haben noch keine Fahrt?', ...raum('fahrgemeinschaft', ['Ohne Fahrt'], (n) => (n ? `${wort(n, 'kommende Schicht hat', 'kommende Schichten haben')} noch keine Fahrt.` : 'Jede kommende Schicht hat eine Fahrt.')) },
  ohne_sakra: { wann: /schichten.*(ohne|keinen|noch keinen) sakra|wo fehlt (ein |noch ein |der )?sakra/, beispiel: 'Welche Schichten haben noch keinen Sakra?', ...raum('sakra', ['Sakra bestimmen'], (n) => (n ? `${wort(n, 'kommende Schicht hat', 'kommende Schichten haben')} noch keinen Sakra.` : 'Jede kommende Schicht hat einen Sakra.')) },
  ln_fehlen: { wann: /(leistungsnachweise|leistungsnachweis|ln) (fehlen|fehlt|stehen aus|sind offen|sind noch offen)( noch| diese woche)*$/, beispiel: 'Wie viele Leistungsnachweise fehlen?', ...raum('berichte', ['Nachweis einholen'], (n) => (n ? `${wort(n, 'Leistungsnachweis fehlt', 'Leistungsnachweise fehlen')} diese Woche für beendete Schichten.` : 'Diese Woche fehlt kein Leistungsnachweis.')) },
  ln_rueckstand: { wann: /(leistungsnachweise|ln).*(ruckstand|fruheren wochen|alte)|ruckstand.*(leistungsnachweise|ln)/, beispiel: 'Wie groß ist der Rückstand bei den Leistungsnachweisen?', ...raum('berichte', ['Rückstand'], (n) => `Im Rückstand aus früheren Wochen: ${wort(n, 'Eintrag', 'Einträge')}.`) },
  projekte: { wann: /projekte laufen/, beispiel: 'Welche Projekte laufen gerade?', ...raum('projekte', ['Läuft diese Woche'], (n) => `${wort(n, 'Projekt läuft', 'Projekte laufen')} diese Woche.`) },
  scheine_abgelaufen: { wann: /(scheine|nachweise|dokumente|unterlagen|papiere).*(abgelaufen|ungultig)/, nicht: /leistungsnachweis|\blaufen\b/, beispiel: 'Welche Scheine sind abgelaufen?', ...raum('verwaltung', ['Abgelaufen'], (n) => (n ? `${wort(n, 'Unterlage ist', 'Unterlagen sind')} abgelaufen.` : 'Keine Unterlage ist abgelaufen.')) },
  scheine_bald: { wann: /(scheine|nachweise|dokumente|unterlagen|papiere) laufen.*(bald|30 tage|monat|demnachst).*ab/, beispiel: 'Welche Dokumente laufen bald ab?', ...raum('verwaltung', ['Läuft in den nächsten 30 Tagen ab', 'Läuft diese Woche ab'], (n) => (n ? `${wort(n, 'Unterlage läuft', 'Unterlagen laufen')} in den nächsten 30 Tagen ab.` : 'In den nächsten 30 Tagen läuft keine Unterlage ab.')) },
  scheine_pruefen: { wann: /(scheine|nachweise|dokumente|unterlagen).*(noch nicht gepruft|ungepruft|zu prufen)/, nicht: /leistungsnachweis/, beispiel: 'Welche Dokumente sind noch nicht geprüft?', ...raum('verwaltung', ['Noch nicht geprüft'], (n) => `${wort(n, 'Unterlage ist', 'Unterlagen sind')} noch nicht geprüft.`) },
  antraege: { wann: /antrage.*(offen|warten)|offene[n]? antrage/, nicht: /tank|kraftstoff/, beispiel: 'Welche Anträge sind offen?', ...raum('antraege', ['Gestellt', 'Beim Kollegen', 'In Prüfung'], (n) => (n ? `${wort(n, 'Antrag wartet', 'Anträge warten')} auf eine Antwort, ohne Vorschuss.` : 'Kein Antrag wartet auf eine Antwort, ohne Vorschuss.')) },
  tankanfragen: { wann: /(tankanfragen|kraftstoff anfragen|kraftstoffanfragen|tankantrage).*(offen|warten)/, beispiel: 'Wie viele Kraftstoff-Anfragen sind offen?', ...raum('kraftstoff', ['Angefragt'], (n) => (n ? `${wort(n, 'Tankanfrage wartet', 'Tankanfragen warten')} auf eine Entscheidung.` : 'Keine Tankanfrage wartet.')) },
  tankbelege: { wann: /(tankbelege|kraftstoffbelege).*(fehlen|offen)|fehlende tankbelege/, beispiel: 'Wie viele Tankbelege fehlen?', ...raum('kraftstoff', ['Tankbeleg fehlt'], (n) => (n ? `${wort(n, 'Tankbeleg fehlt', 'Tankbelege fehlen')}.` : 'Kein Tankbeleg fehlt.')) },
  untergebracht: { wann: /(wer|wie viele personen).*(untergebracht|in einer unterkunft|wohnt heute)/, beispiel: 'Wie viele Personen sind heute untergebracht?', ...raum('unterkunft', ['Bewohnt'], (n) => `${wort(n, 'Person ist', 'Personen sind')} heute untergebracht.`) },
  bett_fehlt: { wann: /(noch keine unterkunft|ohne unterkunft|braucht (noch )?(ein bett|eine unterkunft)|brauchen (noch )?(ein bett|eine unterkunft))/, beispiel: 'Wer hat für den Plan noch keine Unterkunft?', ...kachel('uk', /^Unterkunft gebraucht/, 'unterkunft', (n) => (n ? `Diese Woche ${n === 1 ? 'ist' : 'sind'} ${wort(n, 'Entscheidung', 'Entscheidungen')} zu einem Bett offen.` : 'Diese Woche ist keine Entscheidung zu einem Bett offen.')) },
  material_lager: { wann: /material.*(im lager|lager bereit)/, beispiel: 'Wie viel Material ist im Lager?', ...raum('material', ['Im Lager bereit'], (n) => `Im Lager bereit: ${wort(n, 'Artikel', 'Artikel')}.`) },
  material_nachbestellen: { wann: /nachbestell/, beispiel: 'Was muss nachbestellt werden?', ...raum('material', ['Nachbestellen'], (n) => (n ? `${wort(n, 'Artikel muss', 'Artikel müssen')} nachbestellt werden.` : 'Nichts muss nachbestellt werden.')) },
  werkstatt: { wann: /(fahrzeuge|autos|wagen).*(werkstatt|panne|kaputt)/, beispiel: 'Welche Fahrzeuge sind in der Werkstatt?', ...raum('fuhrpark', ['Panne und Werkstatt'], (n) => `${wort(n, 'Fahrzeug steht', 'Fahrzeuge stehen')} wegen Panne oder Werkstatt.`) },
  abwesend: { wann: /^(wer|wie viele( personen| leute| mitarbeiter)?) (ist|sind|fehlt|fehlen) (heute |diese woche |gerade )*(abwesend|krank oder im urlaub)?$/, muss: /abwesend/, beispiel: 'Wer ist diese Woche abwesend?', ...raum('mitarbeiter', ['Abwesend'], (n) => `${wort(n, 'Person ist', 'Personen sind')} diese Woche abwesend.`) },
  ohne_schicht: { wann: /(wer|wie viele).*(ohne schicht|noch keine schicht|wartet auf eine schicht|warten auf eine schicht)/, beispiel: 'Wer ist diese Woche ohne Schicht?', ...raum('mitarbeiter', ['Wartet auf eine Schicht'], (n) => `${wort(n, 'Person hat', 'Personen haben')} diese Woche noch keine Schicht.`) },
  qm_offen: { wann: /^was ist (im|beim) qm offen$|abweichungen.*offen|offene abweichungen/, beispiel: 'Was ist im QM offen?', ...raum('qm', ['Festgestellt', 'Bewertet, Maßnahme fehlt', 'Maßnahme läuft', 'Wirkung prüfen'], (n) => (n ? `Im QM ${n === 1 ? 'ist 1 Fall' : `sind ${n} Fälle`} offen.` : 'Im QM ist kein Fall offen.')) },
  rechnung_fehlt: { wann: /(noch keine|ohne|fehlende[n]?) rechnung|rechnung(en)? fehl/, beispiel: 'Welche Baustellen haben noch keine Rechnung?', ...fall('Rechnung fehlt', raum('finanzen', ['Rechnung fehlt'], (n) => (n ? `Bei ${wort(n, 'Eintrag', 'Einträgen')} fehlt die Rechnung.` : 'Gerade fehlt keine Rechnung.'))) },
  rechnung_ueberfaellig: { wann: /rechnungen.*uberfallig|uberfallige[n]? rechnungen/, beispiel: 'Welche Rechnungen sind überfällig?', ...raum('finanzen', ['Zahlung überfällig'], (n) => (n ? `${wort(n, 'Rechnung ist', 'Rechnungen sind')} überfällig.` : 'Keine Rechnung ist überfällig.')) },
})

// une personne, un lieu, un autre temps : la phrase demande autre chose que la ville entière cette semaine ; Josan répond comme hier
const ENGER = / (letzte[nrs]?|vorige[nrs]?|nachste[nrs]?|kommende[nrs]?) (woche|monat|jahr) | (kw|kalenderwoche) \d| (gestern|morgen|ubermorgen) | (mein|meine|meinen|meiner|ich|mir|mich) | \d{1,2} \d{1,2} | lohn | (in|auf|fur) (?!der werkstatt|den nachsten|einer unterkunft|dieser? |den plan|eine )| bei (?!uns|den )/
/** `flach` : la phrase déjà aplatie (frage.js). → id de FRAGEN ou null. */
export function zahlFrage(flach) {
  const t = String(flach || ''); if (!t || ENGER.test(` ${t} `)) return null
  for (const [id, f] of Object.entries(FRAGEN)) if (f.wann.test(t) && (!f.muss || f.muss.test(t)) && (!f.nicht || !f.nicht.test(t))) return id
  return null
}
/** @returns { zahl, satz, dinge: [{ n, k }], haus, raum } ou { zahl: null, grund, haus } */
export function zahlAntwort(id, bloecke, { max = 6 } = {}) {
  const f = FRAGEN[id]; if (!f) return null
  const r = f.lies(bloecke), haus = r.haus || f.haus; if (r.zahl == null) return { zahl: null, grund: r.grund, haus, raum: f.raum || null }
  return { zahl: r.zahl, satz: r.satz, ...(r.fehlt ? { fehlt: r.fehlt } : {}), ...(r.fall ? { fall: r.fall } : {}), haus, raum: r.zimmer || f.raum || null, dinge: L(r.dinge).slice(0, max).map((i) => { const o = L(bloecke.D1 && bloecke.D1.o)[i] || {}; return { n: o.n || '', k: o.k || o.u || '' } }).filter((x) => x.n), mehr: Math.max(0, L(r.dinge).length - max) }
}
