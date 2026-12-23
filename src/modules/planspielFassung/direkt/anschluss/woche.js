// C2-ANSCHLUSS-PLAN lot 5, 23.12.2026 : la Wochenbilanz de la semaine en cours et le groupe de la Disposition. PUR.
//  Bilanz : les mêmes fonctions que l'écran « Wochenbilanz » (lib/woche.js#computeWeek, base « geplant », sans absents ni refus) : le même nombre, ou rien. Aucun montant.
//  Groupe : combien, quand, qui n'a pas lu. Jamais le texte d'un message.
import { blockDays, computeWeek, geplanteSchicht, weekEinsaetze } from '../../../../lib/woche.js'
import { fmtH } from '../../../../lib/format.js'
import { L, O, berlinAus, link, mehr, namen, tt, txt } from './hilfe.js'

export const WOCHE_NAME = Object.freeze({ bilanz: 'Wochenbilanz' })
export const WOCHE_QUELLE = Object.freeze({ bilanz: ['Wochenbilanz', 'wochenplan'], gruppe: ['Gruppe der Disposition', 'kommunikation'], josan: ['Vorbereitungen des Josan-Assistenten', 'kommunikation'] })
const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], oeffnen = (name, view) => [{ id: 'oeffnen', name, ziel: link(view) }]

/** b = { week, abwesend(e), abgelehnt(e), abschnitte: ['01', …] } → la carte, ou null sans une seule Schicht. */
export function bilanzDing(b, montag) {
  const w = O(b).week; if (!w || !L(w.blocks).length) return null
  const alle = weekEinsaetze(w).filter(geplanteSchicht), weg = alle.filter((e) => b.abwesend(e)).length, nein = alle.filter((e) => !b.abwesend(e) && b.abgelehnt(e)).length
  const S = computeWeek(w, (e) => e.ab || e.gm, { basis: 'geplant', ausser: (e) => b.abwesend(e) || b.abgelehnt(e) }), darf = (n) => L(b.abschnitte).includes(n); if (!alle.length) return null
  const reihen = [], sag = (text, x = {}) => reihen.push({ k: 'bilanz', text, ...x })
  if (darf('01')) sag(`${mehr(S.schichten, 'Schicht', 'Schichten')}, ${fmtH(S.net)} Stunden netto, ${mehr(S.maCount, 'Mitarbeiter', 'Mitarbeiter')}, ${mehr(S.bstTage, 'Tag', 'Tage')} auf Baustellen.`)
  if (darf('01') && (weg || nein)) sag(`Nicht mitgezählt: ${[weg && `${mehr(weg, 'Schicht', 'Schichten')} von Abwesenden`, nein && `${nein} abgesagt`].filter(Boolean).join(', ')}.`)
  if (darf('02')) { const f = Object.entries(S.perFn).sort((x, y) => y[1].net - x[1].net); if (f.length) sag(`Stunden je Funktion: ${namen(f.map(([n, v]) => `${n.replace(/^\d+\s+/, '')} ${fmtH(v.net)}`), 6)}.`) }
  const frei = darf('08') ? blockDays(w).filter((x) => txt(x.status) !== 'Storniert' && !x.re) : []; if (darf('08')) sag(frei.length ? `Ohne Rechnungsfreigabe: ${mehr(frei.length, 'Tag', 'Tage')}, ${namen([...new Set(frei.map((x) => txt(x.name)).filter(Boolean))])}.` : 'Jeder Tag ist für die Rechnung freigegeben.', frei.length ? { ziel: link('bilanz') } : {})
  if (darf('09') && S.doppel.length) sag(`Doppelt eingeplant: ${namen(S.doppel.map((x) => `${txt(x.name)} am ${TAGE[x.tag]}`))}.`)
  if (!reihen.length) return null
  const doppelt = darf('09') && S.doppel.length > 0
  return { id: `bilanz:${montag}`, art: 'woche', name: 'Wochenbilanz', unter: `Woche ab ${tt(montag)}`, kurz: darf('01') ? `${fmtH(S.net)} Stunden geplant` : 'Bilanz dieser Woche', zustand: doppelt ? 'offen' : 'ok', grund: doppelt ? 'Jemand ist an einem Tag doppelt eingeplant.' : null, verantwortlich: doppelt ? 'Einsatzleitung' : null, auskunft: reihen, gesten: oeffnen('Wochenbilanz öffnen', 'bilanz'), fuenf: { geplant: 'Die Stunden, die im Wochenplan stehen.' } }
}

/** L'Assistent a préparé quelque chose sur ordre du compte et attend son oui. Combien, depuis quand ; jamais la phrase de l'ordre (elle est à la personne). */
export function josanDing(liste) {
  const w = L(liste).filter((v) => v && v.stand === 'wartet_auf_ja'); if (!w.length) return null
  const alt = berlinAus(w.map((v) => txt(v.faelligAm)).filter(Boolean).sort()[0])
  return { id: 'josan:vorbereitungen', art: 'nachricht', name: 'Josan wartet auf dein Ja', unter: alt ? `Die älteste ist vom ${tt(alt.tag)}, ${alt.uhr} Uhr` : '', kurz: mehr(w.length, 'Vorbereitung', 'Vorbereitungen'), zustand: 'offen', grund: `Josan hat ${mehr(w.length, 'Sache', 'Sachen')} für dich vorbereitet. Ohne dein Ja geschieht nichts.`, verantwortlich: 'Du', gesten: oeffnen('Vorbereitung öffnen', 'assistent'), fuenf: { geplant: 'Du entscheidest über jede Vorbereitung.' } }
}

/** Le groupe : ce que je n'ai pas lu, mes messages que quelqu'un n'a pas lus, un rappel encore ouvert. `ich` = mon compte. */
export function gruppeDinge(g, ich, wort = () => '') {
  const N = L(O(g).nachrichten).filter((n) => n && txt(n.id) && !n.zurueckgezogen_am), M = L(O(g).mitglieder), V = new Set(L(O(g).vermerke).filter((v) => v && v.g).map((v) => `${v.n}|${v.p}`)), aus = []; if (!ich || !M.some((m) => m && m.id === ich)) return aus
  const wer = (m) => txt(O(m).name) || wort(txt(O(m).drole)), name = (id) => wer(M.find((m) => m && m.id === id)), las = (n, p) => n.von === p || V.has(`${n.id}|${p}`), wann = (n) => { const b = berlinAus(n.ts); return b ? `am ${tt(b.tag)}, ${b.uhr} Uhr` : '' }, basis = { art: 'nachricht', zustand: 'offen', gesten: oeffnen('Gruppe öffnen', 'showroom') }
  const neu = N.filter((n) => !las(n, ich)), letzte = neu[neu.length - 1]
  if (letzte) aus.push({ stufe: 'ungelesen', o: { ...basis, id: 'gruppe:neu', name: 'Gruppe der Disposition', unter: `Zuletzt ${[name(letzte.von), wann(letzte)].filter(Boolean).join(' ')}`.trim(), kurz: `${mehr(neu.length, 'neue Nachricht', 'neue Nachrichten')}`, grund: `Du hast ${mehr(neu.length, 'Nachricht', 'Nachrichten')} noch nicht gelesen, von ${namen([...new Set(neu.map((n) => name(n.von) || 'einem früheren Mitglied'))])}.`, verantwortlich: 'Du', bedingungen: [{ id: 'gelesen', name: 'Gelesen', zustand: 'offen' }], fuenf: { geplant: 'Jeder liest die Nachrichten der Gruppe.' } } })
  for (const n of N.filter((x) => x.von === ich).slice(-3)) {
    const offen = M.filter((m) => m && !las(n, m.id)); if (!offen.length) continue
    aus.push({ stufe: 'ungelesen', o: { ...basis, id: `gruppe:${txt(n.id)}`, name: 'Deine Nachricht an die Disposition', unter: `Gesendet ${wann(n)}`.trim(), kurz: `${offen.length} noch nicht gelesen`, grund: `${M.length - 1 - offen.length} von ${M.length - 1} haben sie gelesen. Es fehlen: ${namen(offen.map((m) => wer(m) || 'ein Mitglied ohne Namen'), 4)}.`, verantwortlich: 'Wer sie noch nicht gelesen hat', bedingungen: [{ id: 'gelesen', name: 'Gelesen', zustand: 'offen' }], fuenf: { geplant: 'Jeder liest die Nachrichten der Gruppe.' } } })
  }
  for (const n of N.filter((x) => O(x.inhalt).art === 'erinnerung' && x.erledigt === false)) aus.push({ stufe: 'aufgabe', o: { ...basis, id: `gruppe:erinnerung:${txt(n.id)}`, name: 'Erinnerung aus der Gruppe', unter: `Gesendet ${wann(n)}`.trim(), kurz: 'noch nicht erledigt', grund: 'Du hast sie noch nicht als erledigt markiert.', verantwortlich: 'Du', fuenf: { geplant: 'Jede Erinnerung wird erledigt.' } } })
  return aus
}
