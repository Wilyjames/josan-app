// Une petite semaine inventée pour les Teile des neuf moteurs : les livraisons des autres Teile, dans leur vraie forme. Aucun vrai nom.
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
export const JETZT = Date.UTC(2027, 0, 5, 9, 0)   // mardi 05.01.2027, 10:00 à Berlin, semaine 1
const m = (iso) => Date.parse(iso) / 60000, W = '04.01-10.01.27|'
const eng = (id, baustelle, von, bis, n) => ({ engagementId: W + id, baustelle, segment: { von: m(von), bis: m(bis) }, posten: [{ funktion: '100', anzahl: n }] })
const ids = ['ziel', 'geht', 'folgen', 'plan', 'halt', 'kommt', 'kosten', 'gelernt', 'selbst']
const option = { rang: 1, titel: '3 Fahrzeuge wechseln', satz: 'Erfunden.', minutenGerettet: 480, minutenSicher: 0, minutenOffen: 60, warum: ['x'], schritte: [1, 2, 3].map((t) => ({ text: 'Fahrzeug', schichtId: W + '0|' + t, personId: 'p1', fahrzeugId: 'f1', zuBestaetigen: [] })), aktionen: [{ art: 'fahrzeug' }], handarbeit: [{ text: 'Anrufen', profil: 'fuhrpark' }], effekte: [] }
const lage = { minuten: 1, minutenGedeckt: 600, minutenZuBestaetigen: 120, schichten: 2, schichtenOffen: 1, stunden: { offen: '1 Std.' } }
export const krise = { satz: 'Zwei in Gefahr.', ohneHandeln: { text: 'x' }, fristen: [{ schichtId: W + '0|1', baustelle: 'Nord', wann: 'x', restText: 'y', minutenOffen: 480, gruende: [], profil: 'fuhrpark' }], plaene: [{ key: 'bester', titel: 'B', fehlt: false, option }], empfohlen: 'bester',
  ergebnis: { ereignisse: [{ art: 'ausfall', satz: 'Eine Person ist nicht einsetzbar.' }, { art: 'tuev_ab', satz: 'ZZ-T 1: der TÜV ist ab 05.01.2027 abgelaufen, das Fahrzeug bleibt stehen.' }], schichten: [{ baustelle: 'Nord', verloren: ['p1'] }, { baustelle: 'Nord', verloren: ['p1'] }, { baustelle: 'Süd', verloren: [] }] } }
export const geber = () => ({
  Q: { leitstand: { weeks: [{ tag: '04.01-10.01.27' }, { tag: '11.01-17.01.27' }] } }, ST: { mitarbeiter: [{ id: 'p1', name: 'Erfunden  Eins' }] },
  BAU: { 'profil/einsatzleiter': { m: { objekte: [{ id: 'schicht:0-1', art: 'schicht', name: 'Nord', zustand: 'blockiert', grund: 'Person fehlt', frist: '05.01.2027, 14:00 Uhr', stunden: 8, bedingungen: [{ id: 'person', zustand: 'fehlt', text: 'niemand' }] }] } }, fuhrpark: { m: { objekte: [{ id: 'fahrzeug:f1', art: 'fahrzeug', name: 'ZZ-T 1', zustand: 'ok', bedingungen: [{ name: 'TÜV bis 20.01.2027' }] }, { id: 'q', art: 'aufgabe', name: 'Alt', zustand: 'wartet', grund: 'g', frist: '02.01.2027' }] } } },
  WO: { welt: { engagements: [eng('0|1', 'Nord', '2027-01-05T09:30:00Z', '2027-01-05T17:30:00Z', 2), eng('0|2', 'Nord', '2027-01-08T09:00:00Z', '2027-01-08T17:00:00Z', 1)] } },
  ABL: { punkte: [{ name: 'Ersatz', schritt: { position: 1, von: 3, titel: 'Suchen', profile: ['einsatzleiter'] }, frist: { tag: '2027-01-06', text: 'morgen' } }], links: [1] }, ROH: { dossiers: [1] },
  VORG: { vorgaenge: [{ id: 'v', titel: 'T', ort: 'x', minuten: 60, schichten: [{ id: W + '0|1' }], folge: 0, fristText: 'f', profile: [{ id: 'lnb', name: 'LN', rolle: 'handelt' }], pruefen: [], abschluss: [], ursachen: [{ titel: 'Ausfall' }, { titel: 'Ausfall' }] }] },
  FAELLE: [{ id: 'f', titel: 'F', stunden: 1, folgen: [{ ort: 'a' }, { ort: 'b' }] }], PROFIL15: [{ id: 'chefin', personen: { traeger: [1], weitere: [1] } }],
  VORSCHLAG: { ueberblick: 'Ü', lage: { danach: lage }, woche: [{ baustelle: 'Nord', minuten: 480, minutenOffen: 60 }], bedingungen: [{ key: 'fahrt', label: 'Fahrt', profil: 'fahrgemeinschaft', danach: null, faelle: 0 }], nichtGelesen: [], suche: { vollstaendig: true }, optionen: [option] },
  ZIEL: { mandat: ['m'], varianten: [], satz: 's', hinweise: [], nichtGelesen: [] }, FRAG: { text: 't', geprueft: 1, zeilen: [] }, KRISE: { ausgang: {}, verstehen: [], goulot: 'g' }, KRISEECHT: krise,
  SCHWACH: { wert: { satz: 's', geprueft: 2, vollstaendig: true, nichtGelesen: [], punkte: [], baustellen: [{ baustelle: 'Nord', punkte: 1, minuten: 60 }] }, welt: {} }, ZIELERG: [{ ziel: { id: 'woche', titel: 'die Woche hält' }, u: { erreichbar: 'mit_uns', satz: 's', minuten: { ziel: 60, offen: 0, mitUns: 60, mitZusatz: null }, option: { wahl: [{ besetzung: [{ neu: true, personId: 'p1', funktion: '100', gruende: [{ text: 'Zusage' }] }] }] }, schritte: [], nicht: [], uebernehmen: null } }],
  MACH: { fuer: () => ({ stand: 'ok', kurz: { posten: 1 }, baustelle: { zeilen: [] } }) }, SZERG: { a: { r: { titel: 'A', gelesen: true, grund: null, schritte: [{ t: 'krank', satz: 'Eine Person meldet sich krank.', ergebnis: { summe: { minuten: 60 }, lage: { danach: { minutenOffen: 0 } }, profile: [{ key: 'lnb' }], optionen: [option] } }] } } },
  WERTE: { um: '10:00' }, MOTORENZ: { zeilen: ids.map((id) => ({ id, name: 'N ' + id, macht: 'm', zustand: 'bereit', wort: 'bereit', gerade: 'g' })) }, HEUTEROT: { punkte: [] },
  MOTM: { stoerungen: { satz: 's', voraus: [] }, autopilot: { satz: 'a' }, lauf: { letzter: null, naechster: null, satz: 'Noch kein Durchgang.', getan: [], schlaegtVor: [{ titel: 'X', stufe: 2 }, { titel: 'X', stufe: 2 }] }, organe: { organe: [] }, assistenten: [], anschluesse: { zeilen: [] },
    autonomie: { satz: 's', summe: {}, jeStufe: [1, 2, 3, 4].map((n) => ({ n, name: 'S' + n })), zeilen: [{ bereich: 'planung', stufe: 4, grenze: 4, titel: 'P', ort: 'wochenplan', verlauf: { ausgefuehrt: 2 } }, { bereich: 'planung', stufe: 1, grenze: 1, titel: 'Geheim', lohn: true }, { bereich: 'neu', stufe: 2, grenze: 3, titel: 'N' }] } },
  AUTO: { faelle: { bereiche: { planung: { versuche: 3, geschlossen: 1 } } }, regler: { matrix: [{ profil: 'chefin', konten: 2, zeilen: 5, stufen: {} }] } },
  WIRT: { regeln: { margeGruen: 12, margeOrange: 5 }, bild: { projekte: [], ohneProjekt: [], quellen: { Rechnungsausgang: true }, gesamt: { unbekannt: 0, erloes: null } } },
  MOTLES: { auftraege: [{ n: 3, status: 'vorschlag', stufe: 2, von: '2027-01-01T23:30:00Z', bis: '2027-01-03T10:00:00Z', entschieden: 1, ausgefuehrt: 0 }], regler: [], geloest: { zahl: 3, mitte_tage: 1.26, je_regel: [{ regel: 'frist_droht', n: 2 }, { regel: 'erfundene_regel', n: 1 }] }, entscheidungen: 0, kette: [], selbst: [{ bereich: 'global', stufe: 4, am: '2027-01-01T10:00:00Z', grund: null }], grund: null },
})
/** `ohne` : ces livraisons manquent. Joue des Teile par le vrai socle (un besoin oublié dans « braucht » casse ici). `mehr` remplace des livraisons. */
export async function spiele(teile, mehr = {}, { ohne = [], ...o } = {}) {
  const K = kontextNeu({ jetzt: JETZT, ...o }), g = { ...geber(), ...mehr }, eigen = new Set(teile.flatMap((t) => t.liefert)), nur = [...new Set(teile.flatMap((t) => [...t.braucht, ...(t.gern || [])]))].filter((w) => !eigen.has(w) && !ohne.includes(w))
  const r = await laufen(K, [...nur.map((w) => ({ name: 'g_' + w, braucht: [], liefert: [w], tabellen: [], rechne: async () => ({ [w]: g[w] }) })), ...teile])
  return { K, ...r, schlecht: [...r.fehler, ...r.bericht.filter((e) => e.zustand !== 'fertig').map((e) => `${e.name}: ${e.grund}`)] }
}
