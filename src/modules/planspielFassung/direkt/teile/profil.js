// PROFILE (et PROFIL15, sa liste) : ce que la page montre de chacun des 17 profils (script d'origine : f/profil.js, fichier profile.json).
// Écarts voulus : la semaine vient de K.kw et le maillon le plus serré de STUNDE.engpass (c'étaient des constantes) ; les deux chiffres de l'Unterkunft étaient écrits
// à la main, ils sont lus ; « 1 Fall » au singulier ; un pas d'Ablauf compte pour un cas (le script ajoutait le nombre de pas de l'Ablauf) ; un chiffre dont la source n'est pas lue dit « nicht gelesen », jamais 0.
import { bauMit } from './glocke.js'
import { innenLeser } from '../hilfe/innenLauf.js'
import { wochenTag } from '../profile/woche.js'
const L = (x) => (Array.isArray(x) ? x : [])
const NG = 'nicht gelesen'
const ORT = { einsatzleiter: 'einsatzleitung', projektmanager: 'projektmanager', teamleiter: 'teamleiter', lnb: 'berichte', fuhrpark: 'fuhrpark', verwaltung: 'verwaltung', qm: 'qm', kraftstoff: 'kraftstoff', unterkunft: 'unterkunft', fahrgemeinschaft: 'fahrgemeinschaft', material: 'material', statistiker: 'statistiker', chefin: 'chefin', master: 'administrator', lohn: 'lohn' }
const ORT_REGEL = { fahrzeug_tuev_laeuft_ab: 'fuhrpark', fahrzeug_bedarf: 'fuhrpark', rechnung_fehlt: 'verwaltung', dokument_auffaelligkeit: 'verwaltung', pflicht_vor_einsatz: 'verwaltung', ma_nicht_planbar: 'verwaltung', material_nicht_bereit: 'material', schicht_offen: 'einsatzleitung', schicht_unbestaetigt: 'einsatzleitung', schicht_problem: 'einsatzleitung', planaenderung: 'wochenplan', ln_ruecklauf_zu_pruefen: 'berichte', ln_zeitbefund_offen: 'berichte', ln_fehlt: 'berichte', stunden_ohne_lv: 'projektmanager', kraftstoff_offen: 'kraftstoff', beleg_fehlt: 'kraftstoff', kette_schritt_wartet: 'zwilling', aufgabe_ueberfaellig: 'kommunikation', traeger_ohne_recht: 'zwilling', frist_droht: 'zwilling' }
const de = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('.') : null)
const EINS = { Fälle: 'Fall', Sachen: 'Sache', Entscheidungen: 'Entscheidung', Belege: 'Beleg', Wochen: 'Woche', Anfragen: 'Anfrage', Schichten: 'Schicht', Aufgaben: 'Aufgabe', Einträge: 'Eintrag' }
const std = (x) => (x == null ? null : Math.round(x * 10) / 10)
const ohneDoppel = (l) => [...new Set(l)]

/** Un cas → l'objet de la ville qu'il désigne, s'il y est ; sinon null (jamais deviné). */
export function objektFinder(BAU, WK) {
  const alle = [], klein = new Map()
  for (const b of Object.values(BAU)) for (const o of L(b && b.m && b.m.objekte)) if (!klein.has(o.id.toLowerCase())) { alle.push(o.id); klein.set(o.id.toLowerCase(), o.id) } else klein.set(o.id.toLowerCase(), o.id)
  const treffer = (k) => klein.get(String(k).toLowerCase()) || null
  return (f) => {
    const id = String(f.id || ''); let m
    if ((m = /^fahrzeug_tuev_laeuft_ab:(.+)$/.exec(id))) return treffer('fahrzeug:' + m[1])
    if ((m = /^pflicht_vor_einsatz:dokument:(.+):([^:]+)$/.exec(id))) return treffer('dokument:' + m[2]) || treffer('mitarbeiter:' + m[1].replace(/^person-/, ''))
    if ((m = /(dok-[\w]+)/.exec(id))) return treffer('dokument:' + m[1])
    if ((m = /engpass\|([^|]+)\|(.+)$/.exec(id))) { const [, a, b] = m; return alle.find((x) => x.startsWith('bedarf:') && x.toLowerCase().includes(a) && x.toLowerCase().includes(b)) || null }
    if ((m = /ohne-lv:([\w-]+)/.exec(id))) return treffer('projekt:' + m[1])
    if ((m = /schicht:([\d.-]+):(\d+):(\d+)/.exec(id))) return m[1] === WK ? treffer(`schicht:${m[2]}-${m[3]}`) : null
    if (f.sid) { m = /_(\d+)_(\d+)_\d+$/.exec(f.sid); return m && String(f.sid).startsWith(WK) ? treffer(`schicht:${m[1]}-${m[2]}`) : null }
    if ((m = /(fahrzeug|mitarbeiter|dokument|anfrage|abwesenheit):([\w-]+)/.exec(id))) return treffer(m[1] + ':' + m[2])
    return null
  }
}

/** Qui porte un profil : titulaire principal, autres titulaires, comptes sans nom. */
export function personenVon(p, { konten, gewaehlt }) {
  const von = new Map(konten.map((k) => [k.id, k])), a = konten.filter((k) => k.aktiv && (k.d === p || L(k.droles).includes(p))), b = gewaehlt.filter((x) => x.profil === p).map((x) => von.get(x.konto)).filter((x) => x && x.aktiv)
  const haupt = ohneDoppel(a.filter((k) => k.d === p && k.name).map((k) => k.name))
  return { haupt, mit: ohneDoppel([...b, ...a.filter((k) => k.d !== p)].filter((k) => k.name).map((k) => k.name)).filter((n) => !haupt.includes(n)), ohneNamen: a.filter((k) => !k.name).length }
}

/** Combien de fonctions sont tenues aujourd'hui. Pas lu : dit ; jour sans travail : dit, jamais « 0 von 17 ». */
/** Fehlt der Träger heute: bis wann. Nie der Grund, nie der Name. Sind alle da oder ist nichts gelesen: null. */
export const funktionZurueck = (x) => { const w = L(x && x.titular).filter((t) => t && t.abwesend); return w.length && w.length === L(x.titular).length ? { bis: w.map((t) => t.bis || null).some((b) => !b) ? null : w.map((t) => t.bis).sort((a, b) => a.split('.').reverse().join('').localeCompare(b.split('.').reverse().join('')))[0] } : null }
export function funktionenSatz(l) {
  if (!l.length || l.every((x) => x.heute === NG)) return 'Funktionen: nicht gelesen'
  const ohne = l.filter((x) => !x.vertretung.length).length, zwei = `${ohne} ${ohne === 1 ? 'hat' : 'haben'} keine Vertretung.`
  return l.every((x) => x.heute === 'Heute kein Arbeitstag') ? `Heute ist kein Arbeitstag. ${zwei}` : `${l.filter((x) => x.heute === 'Träger ist da').length} von ${l.length} Funktionen haben heute einen Träger. ${zwei}`
}

/** Die Stunde misst „Montag bis jetzt“, die Karte die ganze Woche: Der Name sagt es, sonst stehen zwei Zahlen unter einem Wort. */
export const gliedName = (label, fenster, montag) => (fenster && fenster.montag === montag && fenster.vorschau !== true ? `${label} bis jetzt` : label)

export const teil = {
  name: 'profil', behaelt: true, braucht: ['I', 'Q', 'IQ', 'BAU', 'FILES', 'PM', 'PROFILKONTEN', 'STUNDE'], gern: ['MOTM', 'NAMEN', 'GLOCKE'], liefert: ['PROFIL15', 'PROFILE'],
  tabellen: ['unterkunft_entscheidungen'],
  async rechne(K) {
    const [D, Q2, RK, EN, ZU] = await Promise.all([import('../../../planspiel1215/host/plan1222/profile/daten.js'), import('../../../planspiel1215/host/plan1222/profile/quellen1222.js'), import('../../../../lib/rechteKatalog.js'), import('../../../../lib/entscheidungen.js'), import('../../../zwillingZustand/zustand.js')])
    const { FILES, PM, STUNDE, PROFILKONTEN: PK } = K, BAU = bauMit(K), NAMEN = K.werte.get('NAMEN') || null, MOTM = K.werte.get('MOTM'), jetzt = new Date(K.jetzt), WK = wochenTag(K.montag), KW = `KW ${K.kw}`, SO = new Date(Date.parse(K.montag + 'T12:00:00Z') + 6 * 864e5).toISOString().slice(0, 10)
    const ukWoche = await K.alle('unterkunft_entscheidungen', 'id,von,bis,wahl,zurueckgenommen', (q) => q.lte('von', SO).gte('bis', K.montag).order('id')).then((l) => l.filter((x) => !x.zurueckgenommen && x.wahl === 'unterkunft').length, () => null)
    const objAus = objektFinder(BAU, WK), GES = new Set(ZU.GESCHUETZT), fenster = (z) => RK.ANSICHT_LABEL[z] || null
    // la maison de Sakra se lit par son adresse de personne (prof.sakra), pas par un domaine
    const sakra = await (await innenLeser(K))('prof.sakra').then((r) => (r && r.modell && r.modell.modell1222) || null, () => null)
    const gelesen = D.PROFILE.some((p) => FILES[p].faelle), objekte = (d) => { const m = BAU[d] && BAU[d].m; return m ? L(m.objekte) : null }, zahlVon = (l, f = () => true) => (l ? l.filter(f).length : null)
    // le total d'une règle est porté par son cas « gesamt », chez n'importe quel profil qui le reçoit
    const ANZ = (r) => { for (const p of D.PROFILE) { const f = L(FILES[p].faelle).find((x) => x.regel === r && /gesamt/.test(x.id)); if (f) return f.anzahl } return null }
    // sans la liste des noms, une cause ne peut pas être nettoyée : elle n'est pas montrée
    const nameAus = (t) => { if (!NAMEN) return null; let s = String(t || ''); for (const n of L(NAMEN)) if (n && s.includes(n)) s = s.split(n).join('eine Person'); return s }
    // un pas d'Ablauf porte le nombre de pas de son Ablauf (« Schritt 2 von 4 »), pas un nombre de cas : il compte pour un
    const wieViel = (f) => (f.regel !== 'kette_schritt_wartet' && f.anzahl > 0 ? f.anzahl : 1)
    const ortFuer = (f, p) => ORT_REGEL[f.regel] || ORT[p] || null
    const naechster = MOTM && MOTM.lauf && MOTM.lauf.naechster ? MOTM.lauf.naechster.zeitText : null

    const dran = (p) => {
      const alle = FILES[p].faelle; if (!alle) return null
      const lohn = alle.filter((f) => /^lohn_/.test(f.regel)), je = {}, g = new Map(), top = []
      const l = alle.filter((f) => !/^lohn_/.test(f.regel) && !f.nichtGemessen).map((f) => ({ f, rang: EN.entscheidungRang(f, jetzt) })).sort((a, b) => b.rang - a.rang || String(a.f.frist || '9').localeCompare(String(b.f.frist || '9')))
      for (const { f } of l) { const e = (je[f.regel] ||= { regel: f.regel, name: f.text, zahl: 0, rot: 0, ort: ortFuer(f, p) }); e.zahl += wieViel(f); if (f.schwere === 'rot') e.rot++ }
      for (const { f, rang } of l) {
        const n = g.get(f.regel) || 0; if (n >= 2) continue
        g.set(f.regel, n + 1); const gs = GES.has(f.regel)
        top.push({ regel: f.regel, text: f.text, ursache: gs ? null : nameAus(f.ursache) || null, schwere: f.schwere, rang, baustelle: f.baustelle || null, person: gs ? null : f.person || null, objekt: gs ? null : objAus(f), was: gs ? null : L(f.objekte).slice(0, 2).join(', ') || null, tag: de(f.tag), frist: de(f.frist), anzahl: wieViel(f), ort: ortFuer(f, p), fenster: fenster(f.ziel), geschuetzt: gs || undefined })
        if (top.length === 8) break
      }
      return { gesamt: l.length, stand: 'gelesen', jeArt: Object.values(je).sort((a, b) => b.zahl - a.zahl), top, regel: 'Reihung der App (Abfahrt, Wirkung, Verzug, Schwere); hier je Art höchstens 2', lohn: lohn.length ? { zahl: lohn.length, text: 'Lohn bleibt geschlossen: nur die Anzahl.' } : null }
    }
    const mess = (h) => {
      if (h.art === 'glied') { const q = STUNDE.glieder[h.nr - 1].messung || {}, leer = q.nichtGelesen || q.ist == null; return { name: gliedName(h.label, STUNDE.fenster, K.montag), id: 'g' + h.nr, wert: q.nichtGelesen ? null : q.ist, text: leer ? NG : D.stdText(q.ist), soll: q.soll == null ? null : D.stdText(q.soll), abweichung: q.abstandStunden > 0 ? D.stdText(q.abstandStunden) + ' fehlen' : null, warum: q.nichtGelesen || null, quelle: q.istQuelle || null } }
      const b0 = STUNDE.bedingungen.find((x) => x.key === h.key) || {}, q = b0.messung || {}, leer = q.nichtGelesen || q.ist == null, ei = q.einheit && q.einheit !== 'h' ? q.einheit : null
      return { name: h.label, id: 'bed.' + h.key, wert: leer ? null : q.ist, text: leer ? NG : ei ? `${D.zahlText(q.ist)} ${q.ist === 1 && ei === 'Fälle' ? 'Fall' : ei}` : D.stdText(q.ist), soll: null, abweichung: null, warum: q.nichtGelesen || null, quelle: q.istQuelle || null, faelle: b0.faelle ?? null }
    }
    const N = (name, wert, einheit, quelle, mehr = {}) => ({ name, wert: wert ?? null, text: wert == null ? NG : `${D.zahlText(wert)} ${wert === 1 ? EINS[einheit] || einheit : einheit}`, quelle, ...mehr })
    const bed = (key, label) => mess({ art: 'bedingung', key, label }), S = STUNDE.summe || {}, eng = STUNDE.engpass || null, g3 = STUNDE.glieder[2].messung || {}
    const extra = (p, d, k) => {
      const reg = (r) => { if (!d) return null; const e = d.jeArt.find((x) => x.regel === r); return e ? e.zahl : 0 }, haelt = k.haelt.map(mess)
      switch (p) {
        case 'chefin': return [{ name: 'Verloren, diese Woche bis jetzt', wert: S.verlust ?? null, text: S.verlust == null ? NG : D.stdText(S.verlust), quelle: 'Kette der Stunde' }, eng ? { name: `Engster Bahnhof: ${eng.label}`, wert: eng.stunden, text: `${D.stdText(eng.stunden)} fehlen`, id: 'g' + eng.nr, quelle: 'Kette der Stunde' } : { name: 'Engster Bahnhof', wert: null, text: 'keiner unter seinem Ziel', quelle: 'Kette der Stunde' }]
        case 'teamleiter': return [N('Aufgaben überfällig', ANZ('aufgabe_ueberfaellig'), 'Aufgaben', 'Aufgabenliste'), N('Unterwegs, noch nicht abgeschlossen', S.offen, 'Std.', 'Kette der Stunde')]
        case 'master': return [...haelt, N('Träger ohne Recht', reg('traeger_ohne_recht'), 'Fälle', 'Rechte und Funktionen')]
        case 'lnb': return [N('LN fehlt', ANZ('ln_fehlt'), 'Schichten', 'Leistungsnachweise', { id: 'g5' }), N('LN-Rücklauf zu prüfen', reg('ln_ruecklauf_zu_pruefen'), 'LN', 'Leistungsnachweise')]
        case 'qm': return [N('Mitarbeiter nicht planbar', ANZ('ma_nicht_planbar'), 'Mitarbeiter', 'Nachweise'), bed('einweisung', 'Eingewiesen')]
        case 'unterkunft': return [N(`Unterkunft gebraucht, ${KW}`, ukWoche, 'Entscheidungen', 'Unterkunft'), N('Noch offen in der Unterkunft', zahlVon(objekte('unterkunft'), (o) => o.zustand !== 'ok'), 'Sachen', 'Unterkunft')]
        case 'fahrgemeinschaft': return [N('Schichten ohne eingetragene Fahrt', zahlVon(objekte('fahrgemeinschaft'), (o) => /^ohnefahrt:/.test(o.id)), 'Schichten', 'Fahrgemeinschaft'), bed('fahrt', 'Fahrt')]
        case 'kraftstoff': return [N('Tankbeleg fehlt', ANZ('beleg_fehlt'), 'Belege', 'Kraftstoff'), N('Anfrage offen', ANZ('kraftstoff_offen'), 'Anfragen', 'Kraftstoff')]
        case 'verwaltung': return [N('Rechnung zur Woche fehlt', reg('rechnung_fehlt'), 'Wochen', 'Rechnungen'), ...haelt]
        case 'statistiker': return [N('Stunden ohne LV-Position', reg('stunden_ohne_lv'), 'Fälle', 'Projekte'), ...haelt]
        case 'lohn': return [{ name: 'Lohn-Abweichungen', wert: d && d.lohn ? d.lohn.zahl : null, text: d && d.lohn ? `${d.lohn.zahl} offen, geschlossen` : NG, quelle: 'nur die Anzahl' }]
        case 'material': return [...haelt, N('Noch offen im Lager', zahlVon(objekte('material'), (o) => o.zustand !== 'ok'), 'Sachen', 'Material')]
        default: return haelt
      }
    }
    const haus = (m) => (m ? { antwort: m.antwort || null, frage: m.frage || null, objekte: L(m.objekte).length } : null)

    const aus = D.PROFILE.map((p) => {
      const m = PM[p], me = m.mein, k = me.kreis, rk = me.regelkreis, d = dran(p), w = personenVon(p, PK), v = PK.vertretung[p] || null
      const erst = { name: 'Offen in der Liste', wert: d ? d.gesamt : null, text: d ? `${FILES[p].ungeprueft ? 'mindestens ' : ''}${d.gesamt} offen` : FILES[p].grund || NG, davonRot: d ? d.jeArt.reduce((n, x) => n + x.rot, 0) : null, quelle: 'Liste des Profils' }
      const rest = [...extra(p, d, k), { name: 'Aktionen im Katalog', wert: me.last ? me.last.heute : null, text: me.last ? `${me.last.heute} Aktionen` : NG, quelle: 'Katalog der App' }, { name: 'Ziele erreicht', wert: k.ziele.filter((x) => x.stand === 'erreicht').length, text: k.zieleText, quelle: 'Regelkreis' }]
      const zahlen = [erst, ...rest.sort((x, y) => (x.wert == null) - (y.wert == null)).slice(0, 2)]
      return {
        id: p, name: k.name, ort: ORT[p] || null, rolle: k.rolle,
        personen: { traeger: w.haupt, weitere: w.mit, kontenOhneNamen: w.ohneNamen, text: w.haupt.length || w.mit.length ? null : 'nicht besetzt' },
        vertretung: v ? { profil: v, name: D.nameVon(v), text: `Vertretung: ${D.nameVon(v)}` } : { profil: null, name: null, text: 'Vertretung nicht festgelegt' },
        funktionen: m.funktionen.funktionen.filter((x) => x.abteilung === p).map((x) => ({ id: x.id, name: x.label, traeger: L(x.titular).map((t) => t.name), vertretung: L(x.vertretung).map((t) => t.name), heute: x.zustandText })),
        zahlen, weitereZahlen: rest.filter((x) => !zahlen.includes(x)), zustand: k.zustand, zustandText: k.zustandText, gebaeude: haus(BAU['profil/' + p] && BAU['profil/' + p].m),
        regelkreis: {
          ziel: rk ? rk.ziel : null, haelt: k.haelt.map((h) => ({ id: h.art === 'glied' ? 'g' + h.nr : 'bed.' + h.key, name: h.label })), soll: k.soll, ist: k.ist, abweichung: k.abstandText, verloren: k.verlustText, unterwegs: k.unterwegs, gewicht: k.gewicht.text, satz: rk ? rk.satz : null, haengt: rk ? rk.haengt : null,
          schritte: rk ? rk.schritte.map((s) => ({ id: s.id, name: s.name, wert: s.wert, neben: s.neben, zustand: s.zustand })) : [], ziele: k.ziele.map((x) => ({ text: x.text, stand: x.stand, standText: x.standText, anzahl: x.anzahl, stunden: x.stunden, grund: x.grund })), zieleText: k.zieleText,
          stoerungen: rk ? rk.stoerungen.map((s) => ({ text: s.text, anzahl: s.anzahl, stand: s.stand, zustand: s.zustand })) : [], braucht: rk ? rk.braucht.map((b) => ({ id: b.id, name: b.label, profil: b.profil, text: b.text, zustand: b.zustand })) : [], totzeit: rk ? rk.totzeit : null, naechsterBlick: `Nächster Durchgang des Zwillings: ${naechster || NG}`,
        },
        massnahmen: L(me.massnahmen).map((x) => ({ text: x.text, fall: x.fall, wo: GES.has(x.regel) || /^lohn/.test(x.regel) ? null : x.wo, anzahl: x.anzahl, anzahlText: x.anzahlText, stunden: std(x.stunden), stundenText: x.stundenText, grund: x.grund, fenster: fenster(x.ziel), geste: x.faelle && x.faelle[0] ? x.faelle[0].geste : null, objekte: GES.has(x.regel) ? [] : ohneDoppel(L(x.faelle).map((f) => { const y = /_(\d+)_(\d+)_\d+$/.exec(f.id); return y ? `schicht:${y[1]}-${y[2]}` : objAus({ id: f.id }) }).filter(Boolean)).slice(0, 12) })),
        hebel: k.hebel.map((h) => ({ text: h.text, stufe: h.stufe ? h.stufe.stufe : null, stufeText: h.stufe ? h.stufe.text : null })), erledigt: me.erledigt, dran: d, last: me.last ? { eigen: me.last.eigen, alle: me.last.alle, heute: me.last.heute, uebernommen: me.last.uebernommen ?? null, abgegeben: me.last.abgegeben ?? null, von: L(me.last.von), an: me.last.an || null, bis: me.last.bis || null, stand: me.last.stand || null } : null,
        ansichten: [...Q2.fensterVon(p)].map((a) => ({ id: a, name: fenster(a) })), module: k.module.map((x) => ({ id: x.id, name: x.label, fenster: fenster(x.ansicht) })),
      }
    })
    // les deux occupants sans boucle de réglage : la personne sur le terrain, l'assistante
    const LEER = { funktionen: [], weitereZahlen: [], zustand: null, zustandText: 'ohne eigenen Regelkreis', regelkreis: null, massnahmen: [], hebel: [], erledigt: null, dran: null, last: null, ansichten: [], module: [] }
    const mo = BAU.mitarbeiter && BAU.mitarbeiter.m, nMa = zahlVon(objekte('mitarbeiter')), nSa = sakra ? L(sakra.objekte).length : null, nichtPlanbar = ANZ('ma_nicht_planbar')
    aus.push({ ...LEER, id: 'mitarbeiter', name: 'Mitarbeiter', ort: 'mitarbeiter', rolle: 'Fährt, arbeitet, bestätigt, reicht ein.', personen: { anzahl: nMa, text: nMa == null ? NG : `${nMa} in der Stammdatei` }, vertretung: { profil: null, name: null, text: 'Ersatz über die Ersatzkette' },
      zahlen: [N('In der Stammdatei', nMa, 'Mitarbeiter', 'Mitarbeiter'), { name: 'Noch nicht bestätigt, bis jetzt', wert: g3.abstandStunden ?? null, text: g3.abstandStunden == null ? NG : D.stdText(g3.abstandStunden), id: 'g3', quelle: 'Kette der Stunde' }, N('Nicht planbar', nichtPlanbar, 'Mitarbeiter', 'Nachweise')],
      gebaeude: haus(mo), regelkreisHinweis: 'Die App führt Regelkreise für die 15 Büro-Profile. Mitarbeiter sind Teil dieser Kreise.', dranHinweis: 'Die gemeinsame Liste gibt es nur für Büro-Profile. Der Mitarbeiter sieht nur seine eigenen Schritte.' })
    aus.push({ ...LEER, id: 'sakra', name: 'Sakra', ort: 'sakra', rolle: 'Spricht mit Mitarbeitern und Büro.', personen: { text: 'Assistent der App' }, vertretung: { profil: null, name: null, text: 'keine' }, zahlen: [N('Im Gebäude', nSa, 'Einträge', 'Sakra')],
      gebaeude: haus(sakra), regelkreisHinweis: 'Sakra ist kein Büro-Profil und hat keinen Regelkreis.', dranHinweis: 'Sakra hat keine eigene Liste.' })

    const fun = PM.chefin.funktionen.funktionen.map((x) => ({ id: x.id, name: x.label, profil: x.abteilung, abteilung: x.abteilungText, traeger: L(x.titular).map((q) => q.name), vertretung: L(x.vertretung).map((q) => q.name), heute: x.zustandText, naechsteLuecke: x.naechsteLuecke, zurueck: funktionZurueck(x) }))
    return { PROFIL15: aus, PROFILE: {
      stand: jetzt.toISOString(), gerechnetFuer: jetzt.toISOString(), heute: K.heute, kw: KW, anzahl: aus.length, engpass: eng ? { bahnhof: 'g' + eng.nr, name: eng.label, stunden: eng.stunden } : null,
      summe: STUNDE.summe ? { stunden: S.stunden, verloren: S.verlust, unterwegs: S.offen } : null, listen: gelesen ? 'gelesen' : NG,
      funktionen: { satz: funktionenSatz(fun), liste: fun }, profile: aus } }
  },
}
