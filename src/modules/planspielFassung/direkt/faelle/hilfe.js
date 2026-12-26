// PLANSPIEL-FASSUNG, DIRECT · Fälle, seconde moitié : petits outils des cas 7 à 25. PUR. Aucun jour, aucun lieu, aucune personne en dur :
// chaque sorte prend le premier cas de SA liste, triée par une règle écrite à côté d'elle.
import { arbzgArbeitsMinuten } from '../../../../lib/pauseRegel.js'
import { werktagePlus } from '../../../tagesbericht/ablauf.js'
import { berlin } from '../kontext.js'

export const L = (x) => (Array.isArray(x) ? x : [])
export const tagPlus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
const WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
/** « TT.MM.JJJJ » (au début du texte) → « JJJJ-MM-TT », sinon null. */
export const isoAusDe = (t) => { const m = /(\d\d)\.(\d\d)\.(\d{4})/.exec(String(t || '')); return m ? `${m[3]}-${m[2]}-${m[1]}` : null }
export const runde = (n) => Math.round(n * 10) / 10
export const komma = (n) => String(runde(n)).replace('.', ',')
export const klein = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim()
/** Un morceau d'id : lettres et chiffres seulement. */
export const slug = (t) => klein(t).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
export const mz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`
/** Les objets d'une maison lue. Une maison qui n'a pas pu être lue n'est pas une maison vide : le cas qui en dépend est nommé « nicht gelesen ». */
export function hausVon(K, d) { const b = K.BAU[d]; if (!b || !b.m || !Array.isArray(b.m.objekte)) throw new Error(`${d}: ${b && b.art === 'verweigert' ? 'für dein Profil nicht sichtbar' : 'nicht gelesen'}`); return b.m.objekte }
/** Quand la maison ne donne qu'un lien : le cas vient d'ailleurs, il reste sans lien. */
export const linkHaus = (K, d) => L(K.BAU[d] && K.BAU[d].m && K.BAU[d].m.objekte)
/** Eine Zeile hinter der Zahl eines Falls. Wer „11“ antippt, sieht genau diese elf: so viele Zeilen, wie der Titel nennt. */
export const eintrag = (name, neben = [], zustand = 'offen', objekt = null) => ({ name: name || 'nicht gelesen', neben: L(neben).filter(Boolean).join(' · ') || null, zustand, objekt })
const link = (o, art) => { const x = L(o && o.links).find((y) => String(y).startsWith(art + ':')); return x ? String(x).slice(art.length + 1) : null }

/** Ce que les cas partagent pour un passage. `FW` : les outils de la première moitié (f0). */
export function hilfen(K, FW) {
  const { WK, WO, maMap, iso, de } = { ...FW, WO: FW.WO || K.WO }, eng = new Map(L(WO.welt.engagements).map((e) => [e.engagementId, e])), zut = L(WO.welt.personal && WO.welt.personal.zuteilungen)
  const klar = new Map([...maMap.keys()].map((id) => [String(id).toLowerCase(), id]))
  const H = {
    link, sonntag: tagPlus(K.montag, 6),
    /** Le lien du Wochenplan de l'app, avec ou sans Kasten. */
    planZiel: (eid) => { const j = tagPlus(K.montag, 3).slice(0, 4), m = /\|(\d+)\|\d+$/.exec(eid || ''); return `/?ort=${encodeURIComponent(`/plan/kw${String(K.kw).padStart(2, '0')}-${j}${m ? `/kasten-${m[1]}` : ''}`)}` },
    tagVon: (eid) => { const m = /\|(\d+)$/.exec(eid || ''); return m ? tagPlus(K.montag, +m[1]) : null },
    /** Les Schichten de la semaine où cette personne est eingeteilt ; `ab`, `bis` : jours inclus. */
    imPlan: (pid, ab = null, bis = null) => [...new Set(zut.filter((z) => z.ressourceId === pid && String(z.engagementId).startsWith(WK)).map((z) => z.engagementId))].filter((e) => { const t = H.tagVon(e); return (!ab || t >= ab) && (!bis || t <= bis) }).sort((a, b) => ((eng.get(a) || {}).segment || {}).von - ((eng.get(b) || {}).segment || {}).von),
    /** Les Schichten de la semaine, pas encore finies, dont une personne de l'équipe tient ce véhicule (la règle du moteur : simkern/lage.js#wagenVon). */
    mitFahrzeug: (fz) => {
      const b = L(WO.welt.fahrzeug && WO.welt.fahrzeug.belegt).filter((x) => x.rolle !== 'ausfall' && x.personId && String(x.ressourceId) === fz), min = K.jetzt / 60000; if (!b.length) return []
      return [...eng.values()].filter((e) => String(e.engagementId).startsWith(WK) && e.segment.bis > min && zut.some((z) => z.engagementId === e.engagementId && b.some((x) => x.personId === z.ressourceId && (!x.segment || (x.segment.von < e.segment.bis && e.segment.von < x.segment.bis))))).sort((a, c) => a.segment.von - c.segment.von).map((e) => e.engagementId)
    },
    rolleVon: (pid, eid) => { const z = zut.find((x) => x.ressourceId === pid && x.engagementId === eid); return z ? String(z.rolle) : null },
    schicht: (eid) => eng.get(eid) || null,
    /** Hält eine Sperre diese Person in dieser Schicht auf ? true, false, null = nicht gelesen (dieselbe Antwort wie der Rechner: `gesperrt` je Funktion). Ein Ja gilt immer ; ein Nein nur, wenn Akte und medizinische Nachweise gelesen sind. */
    gesperrt: (pid, eid) => { const e = eng.get(eid), q = L(WO.welt.personal && WO.welt.personal.ressourcen).find((x) => String(x.id) === String(pid)), f = e && q && ((q.eigenschaften || {}).funktionen || {})[H.rolleVon(pid, eid)]; if (!f) return null; if (L(f.gesperrt).some((s) => s.von < e.segment.bis && s.bis > e.segment.von)) return true; const akte = ((WO.welt.personal || {}).quellen || {})['Mitarbeiter-Dokumente']; return (akte && akte !== 'gelesen') || (WO.nichtGelesen || []).some((x) => /Medizinische Nachweise|Mitarbeiter-Dokumente/.test(String(x))) ? null : false },
    /** Heures de travail (Pause gesetzlich abgezogen, comme partout dans l'app) : pour une personne, ou pour toute l'équipe demandée. */
    std: (eids) => runde(L(eids).reduce((n, e) => { const x = eng.get(e); return n + (x ? arbzgArbeitsMinuten(x.segment.bis - x.segment.von) / 60 : 0) }, 0)),
    stdTeam: (eids) => runde(L(eids).reduce((n, e) => { const x = eng.get(e); return n + (x ? arbzgArbeitsMinuten(x.segment.bis - x.segment.von) / 60 * L(x.posten).reduce((m, p) => m + (Number(p.anzahl) || 0), 0) : 0) }, 0)),
    /** La personne qu'un fait nomme : par l'un des morceaux de son id (écrits en minuscules), jamais devinée. */
    personAus: (f) => { for (const t of String((f && f.id) || '').split(':')) { const p = klar.get(t.replace(/^person-/, '')); if (p) return p } return null },
    personAusObj: (o) => { const p = link(o, 'mitarbeiter'); return p && maMap.has(p) ? p : null },
    baustelle: (o) => link(o, 'baustelle'),
    /** Le plus ancien, le plus urgent : frist, puis première mesure, puis id. */
    nachFrist: (l) => [...l].sort((a, b) => String(a.frist || '9').localeCompare(String(b.frist || '9')) || String(iso(a.erste_am)).localeCompare(String(iso(b.erste_am))) || String(a.id).localeCompare(String(b.id))),
    seitWann: (l) => L(l).map((x) => iso(x.erste_am)).filter(Boolean).sort()[0] || null,
    seitTag: (f) => { const t = f && iso(f.erste_am); return t ? `gemeldet am ${de(berlin(Date.parse(t)).tag)}` : null },
    gemeldet: (f, text = null) => (f ? [{ t: iso(f.erste_am), text: text || 'Vom Zwilling gemeldet' + (f.titel ? ': ' + f.titel : ''), wer: 'Zwilling' }, { t: iso(f.letzte_am), text: 'Zuletzt geprüft, weiter offen', wer: 'Zwilling' }] : []),
    /** « 2 Werktage » avant l'échéance, « 2 Werktage, überfällig » après. */
    fristWort: (tage, bis) => `${tage}${bis && bis < K.heute ? ', überfällig' : ''}`,
    werktagePlus, ab: K.heute < tagPlus(K.montag, 6) ? tagPlus(K.heute, 1) : K.heute,
    tagName: (t) => `${WT[(new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7]} ${de(t)}`,
    faktTag: (f) => (f && f.frist ? String(f.frist && f.frist.toISOString ? f.frist.toISOString() : f.frist).slice(0, 10) : null),
    ds: (o) => L(o && o.bedingungen).map((b) => ({ titel: b.name, zustand: b.zustand })),
  }
  return H
}
/** Les heures en jeu, dans la mesure du calcul : celles des Schichten qui ne tiennent plus sans la personne. Les options se comptent pareil ; `eigene` (les heures de la personne) seulement quand le calcul ne dit rien. */
export const imSpiel = (FW, r, eigene) => FW.std(((r && r.summe) || {}).minuten) || eigene
/** « Si cette personne ne peut pas travailler de demain à dimanche » : le même calcul pour chaque preuve qui manque. */
/** `von`, `bis` : la fenêtre de l'absence si on la connaît ; hors d'elle, la personne travaille et rien n'est perdu. null : l'absence ne touche plus cette semaine. */
export const ausfallAb = (H, personId, von = null, bis = null) => { const a = von && von > H.ab ? von : H.ab, e = bis && bis < H.sonntag ? bis : H.sonntag; return a > e ? null : [{ art: 'ausfall', personId, von: a, bis: e }] }
