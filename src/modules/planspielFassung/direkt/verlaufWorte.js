// Ordre du Chef, 23.12., 18:42, point 3 : chaque ligne du Verlauf dit de quoi il s'agit. Le journal range souvent seulement un numéro (la Tankanfrage, l'Artikel, la Kette) ;
// ici ce numéro redevient une chose nommée : d'abord dans la ligne, puis dans les autres lignes du même numéro, puis dans les magasins que cette personne peut déjà lire.
// Pur, rien n'est écrit. Fermé comme aujourd'hui : Lohn, Anträge, Notation, motifs, montants, valeurs personnelles, noms de fichiers.
import { tagAusText } from './zeit/daten.js'
import { funktionWort } from './klareSaetze.js'
import { DOMAENE_LABEL as PAPIERKORB } from '../../papierkorb/logic.js'
const S = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''), L = (v) => (Array.isArray(v) ? v : [])
/** Ce que l'app ou le serveur note pour lui-même (registres, index, nettoyages, sauvegardes de copie) : jamais dans le Verlauf que lit quelqu'un ; l'écran Verlauf de l'app garde tout. Le geste d'une personne reste (ABNAHME-2, 23.12.) : « Akte anlegen », un document rattaché à la main, la feuille d'une Projektierung. */
export const NUR_TECHNIK = /^(dokumentregister_(saat|vorschlaege)|projektierung_index_neu_aufgebaut|chatindex_repariert|legacy_migriert|zf06_spiegel_luecke|client_fehler|verlauf_archiv_grenze_ueberschritten|kaskade_foto_unlesbar|vorschlaege_berechnet|aufbewahrung_purge|notifications_gelesen_purge|v2_lesejournal_purge|(sonstige_)?antraege_umbenannt)$/
/** Une ligne de machine : sa sorte, ou un rattachement que l'app a seulement PROPOSÉ (herkunft « vorschlag »). */
export const nurTechnik = (akt, d) => NUR_TECHNIK.test(akt) || (/^dokumentregister_zeiger_(gesetzt|ergaenzt)$/.test(akt) && !!d && d.herkunft === 'vorschlag')
/** Un mot de machine reste dehors : un numéro, une adresse, un code, un nom de fichier. */
export const istKlartext = (v) => { const t = S(v); return t.length > 1 && t.length <= 90 && /[A-Za-zÄÖÜäöüß]/.test(t) && !/[_@{}[\]|\\]|https?:|\d{6,}|^[0-9a-f]{8}-/.test(t) && !/^[a-z0-9.:-]+$/.test(t) && !/^\d{3} [A-ZÄÖÜ]{2,}/.test(t) && !/\.(pdf|jpe?g|png|docx?|xlsx?|csv|heic|webp|eml)$/i.test(t) }
export const GESCHLOSSEN = /antrag|abwesenheit|krank|urlaub|vorschuss|lohn|gehalt|kündigung|abmahnung|schwanger|attest|arbeitsunfähig/i
/** Le titre d'une Aufgabe peut parler d'une demande ou d'une paie : alors seulement le sujet. */
const aufgabe = (t) => (!istKlartext(t) ? '' : GESCHLOSSEN.test(t) ? 'eine Aufgabe aus einem geschlossenen Bereich' : `„${S(t)}“`)
export const FELD = Object.freeze({ name: 'Name', vorname: 'Vorname', nachname: 'Nachname', telefon: 'Telefonnummer', tel: 'Telefonnummer', handy: 'Telefonnummer', email: 'E-Mail-Adresse', mail: 'E-Mail-Adresse', adresse: 'Adresse', strasse: 'Adresse', plz: 'Adresse', ort: 'Adresse', funktion: 'Funktion', funktionen: 'Funktionen', planKontingentH: 'Stunden der Planung', kontingentH: 'Stunden der Planung', einsatzbereich: 'Einsatzbereich', bueroArbeitstage: 'Arbeitstage', arbeitstage: 'Arbeitstage', eintritt: 'Eintritt', austritt: 'Austritt', geburtsdatum: 'Geburtsdatum', geburtstag: 'Geburtsdatum', aktiv: 'aktiv oder nicht', status: 'Stand', sprache: 'Sprache', qualifikationen: 'Qualifikationen', fuehrerschein: 'Führerschein', notiz: 'Notiz', bemerkung: 'Notiz', pause: 'Pause', personalnummer: 'Personalnummer', persNr: 'Personalnummer', preis: 'Preis', bestand: 'Bestand', mindest: 'Mindestbestand', kategorie: 'Art', einheit: 'Einheit', standort: 'Standort', verbrauch: 'Verbrauch', tuevBis: 'TÜV', versicherungBis: 'Versicherung', kennzeichen: 'Kennzeichen', plaetze: 'Plätze', betten: 'Betten', kostenMonat: 'Kosten', fahrer: 'Fahrer', mitfahrer: 'Mitfahrer', fahrzeugId: 'Fahrzeug', datum: 'Tag', baustelle: 'Baustelle', abfahrtZeit: 'Abfahrt', abfahrtOrt: 'Ort der Abfahrt', treffpunkt: 'Treffpunkt', titel: 'Titel', deadline: 'Frist', prioritaet: 'Dringlichkeit', beschreibung: 'Beschreibung', auftraggeber: 'Auftraggeber', von: 'Beginn', bis: 'Ende', beginn: 'Beginn', ende: 'Ende' })
const LOHNFELD = /lohn|gehalt|steuer|bank|iban|kasse|sozial|tarif|zuschlag|vorschuss/i
/** Un champ de la paie, ou un champ que cette liste ne connaît pas : sans nom ni sujet pour qui ne lit pas la paie. */
export const lohnfeld = (d) => { const f = S(d && d.feld); return LOHNFELD.test(f) || !FELD[f] }
const feldWort = (f) => (LOHNFELD.test(f) ? 'Angaben für den Lohn' : FELD[f] || '')
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const monat = (v) => { const m = /^(\d{4})-(\d\d)$/.exec(S(v)); return m && MON[+m[2] - 1] ? `${MON[+m[2] - 1]} ${m[1]}` : '' }

/** Les mots de l'app qu'une personne ne comprend pas seule. */
export const WORT = Object.freeze({ unterkunft_el_marke_gesetzt: 'Im Plan markiert, dass ein Bett nötig ist', unterkunft_el_marke_entfernt: 'Im Plan gelöscht, dass ein Bett nötig ist', kasten_angelegt: 'Baustelle in den Wochenplan aufgenommen', kasten_dupliziert: 'Baustelle im Wochenplan kopiert', schicht_empfaenger_geaendert: 'Andere Personen eingeteilt',
  dokumentregister_angelegt: 'Dokument abgelegt', dokumentregister_ergaenzt: 'Ablage des Dokuments ergänzt', dokumentregister_zeiger_gesetzt: 'Dokument zugeordnet', dokumentregister_zeiger_ergaenzt: 'Zuordnung des Dokuments ergänzt', dokumentregister_zeiger_bestaetigt: 'Zuordnung des Dokuments bestätigt', dokumentregister_zeiger_geschlossen: 'Zuordnung des Dokuments beendet', dokumentregister_zeiger_wieder_geoeffnet: 'Zuordnung des Dokuments wieder geöffnet', dokumenttypen_dubletten_zusammengefuehrt: 'Doppelte Dokumentarten zusammengeführt',
  ausgangsdokument_version_archiv_fehler: 'Die vorige Fassung des Dokuments wurde nicht archiviert', ausgangsdokument_unterschrift_nicht_uebernommen: 'Unterschrift wurde nicht übernommen', aufgabe_abgelehnt: 'Aufgabe abgelehnt', chatindex_repariert: 'Liste der Chats repariert', aufgabe_blockiert: 'Aufgabe kommt nicht weiter', entscheidung_vertagt: 'Entscheidung vertagt, sie bleibt offen', entscheidung_abgelehnt: 'Entscheidung abgelehnt, die Pflicht bleibt',
  anfrage_eingereicht: 'Tankanfrage gestellt', anfrage_angenommen: 'Tankanfrage angenommen', anfrage_abgelehnt: 'Tankanfrage abgelehnt', kette_eroeffnet: 'Ablauf gestartet', kette_schritt_freigegeben: 'Schritt freigegeben', kette_schritt_erledigt: 'Schritt erledigt', kette_schritt_fehlgeschlagen: 'Schritt hat nicht geklappt', mitarbeiter_geaendert: 'Daten einer Person geändert', aufgabe_angelegt: 'Neue Aufgabe', bilanz_momentaufnahme_angelegt: 'Stand der Aufgabenliste festgehalten', legacy_migriert: 'Ältere Daten übernommen', aufgabe_unzureichend: 'Aufgabe zurückgegeben, sie muss nachgebessert werden', ziel_unzureichend: 'Ziel zurückgegeben, es muss nachgebessert werden', fahrer_entfallen: 'Fahrer fällt weg, er ist nicht mehr eingeteilt', mitfahrer_entfallen: 'Mitfahrer fällt weg, er ist nicht mehr eingeteilt', mitfahrt_abgesagt: 'Mitfahrt abgesagt, die Fahrgemeinschaft muss angepasst werden', nachfass_bestaetigt: 'Belegung geprüft, sie stimmt noch', material_verbrauchsart_gesetzt: 'Festgelegt, ob Material verbraucht wird' })
/** Le même code sert à plusieurs domaines (« geändert », « freigegeben ») : ici le mot dit de quoi on parle. */
const F = 'Fahrgemeinschaft', JE = Object.freeze({
  fahrgemeinschaft: { bestaetigt: `${F} bestätigt`, abgelehnt: `Vorschlag für eine ${F} abgelehnt`, erneut_abgelehnt: `Vorschlag für eine ${F} erneut abgelehnt`, geaendert: `${F} geändert`, status_gesetzt: `Stand der ${F} geändert`, durchgefuehrt: `${F} ist gefahren`, durchfuehrung_zurueckgenommen: `${F} doch nicht gefahren`, empfang_bestaetigt: `Mitfahrt zugesagt`, ablehnung_aufgehoben: `Ablehnung der ${F} aufgehoben`, bestaetigung_aufgehoben: `Bestätigung der ${F} aufgehoben`, vorschlag_entfernt: `Vorschlag für eine ${F} entfernt`, vorschlaege_berechnet: `Vorschläge für ${F}en berechnet`, aktualitaet_geprueft: `${F}en geprüft`, storno_aufgeloest: `${F} aufgelöst, die Schicht ist storniert`, storno_zu_pruefen: `${F} muss geprüft werden, eine Schicht ist storniert`, problem_gemeldet: `Problem mit der ${F} gemeldet`, problem_geklaert: `Problem mit der ${F} geklärt`, problem_wieder_geoeffnet: `Problem mit der ${F} wieder offen`, regeln_geaendert: `Regeln für ${F}en geändert` },
  unterkunft: { angelegt: 'Neue Unterkunft', geaendert: 'Unterkunft geändert', geloescht: 'Unterkunft gelöscht', belegt: 'Bett belegt', freigegeben: 'Bett wieder frei', tag_gesetzt: 'Übernachtung eingetragen', tag_entfernt: 'Übernachtung entfernt', regeln_geaendert: 'Regeln der Unterkunft geändert' },
})
/** Un libellé sans parenthèses de service ni tirets. */
export const wortKlar = (akt, wort, dom = '') => (JE[dom] && JE[dom][akt]) || WORT[akt] || S(wort).startsWith('Antrag: ') && S(wort).replace(': ', ' ') || S(wort).replace(/_/g, ' ').replace(/ \((Dispo-Nachricht|Dubletten|Fehler|Sicherung|Ausgangswert)[^)]*\)/g, '').replace(/ [—–] /g, ', ').replace(/: /g, ', ')

/** Les magasins déjà ouverts à cette personne → numéro → { was, p, wer, bs, tag, sonder, kette }. Un magasin absent ne donne rien. */
export function sachenAus(k = {}) {
  const m = new Map(), setz = (dom, id, x) => { if (id != null && id !== '') m.set(dom + ':' + id, x) }, F = k.kraftstoff || {}, FP = k.fuhrpark || {}, anf = new Map(L(F.anfragen).map((a) => [a.id, a])), tx = new Map(L(F.transaktionen).map((t) => [t.id, t.anfrageId]))
  const fahrt = (a) => (a ? { p: a.maId, wer: a.name, bs: S(a.schichtInfo && a.schichtInfo.baustelle), tag: tagAusText(a.schichtInfo && a.schichtInfo.datum), sonder: !a.schichtInfo } : null)
  for (const a of anf.values()) setz('kraftstoff', a.id, fahrt(a)); for (const [t, a] of tx) if (anf.has(a)) setz('kraftstoff', t, fahrt(anf.get(a))); for (const b of L(F.belege)) { const a = anf.get(tx.get(b.transaktionId)); if (a) setz('kraftstoff', b.id, fahrt(a)) }
  for (const f of L(FP.fahrzeuge)) setz('fahrzeug', f.id, { was: S([f.kennzeichen, f.name].filter(Boolean).join(' · ')) }); for (const e of L(FP.ereignisse)) if (m.has('fahrzeug:' + e.fahrzeugId)) setz('fuhrpark', e.id, m.get('fahrzeug:' + e.fahrzeugId))
  for (const a of L((k.material || {}).inventar)) setz('artikel', a.id, { was: S(a.name) }); for (const b of [...L((k.material || {}).bewegungen), ...L((k.material || {}).rueckgaben), ...L((k.material || {}).bestellungen)]) { const a = m.get('artikel:' + b.artikelId); setz('material', b.id, { was: a ? a.was : S(b.name), bs: S(b.baustelle) }) }
  for (const t of L((k.koordination || {}).todos)) setz('koordination', t.id, { was: aufgabe(t.titel) }); for (const z of L((k.koordination || {}).ziele)) setz('koordination', z.id, { was: aufgabe(z.titel) })
  for (const x of L(k.ketten)) { const c = x.kontext || {}; setz('kette', x.id, { kette: x.kette, bs: S(c.baustelle), woche: S(c.weekTag), tag: tagAusText(c.datum) }) }
  for (const f of L((k.fahrgemeinschaften || {}).fahrgemeinschaften)) setz('fahrgemeinschaft', f.id, { bs: S(f.baustelle), tag: tagAusText(f.datum) }); for (const u of L((k.unterkunft || {}).unterkuenfte)) setz('unterkunft', u.id, { was: S(u.name), bs: S(u.baustelle) }); for (const p of L(k.zugaenge)) if (istKlartext(p.name)) setz('zugang', p.id, { wer: S(p.name) }); for (const p of L(k.projekte)) setz('projekt', p.id, { was: S(p.name || p.titel || p.baustelle) })
  return m
}
const NUMMER = [['fahrzeugId', 'fahrzeug'], ['artikelId', 'artikel'], ['anfrageId', 'kraftstoff'], ['transaktion', 'kraftstoff'], ['aufgabeId', 'koordination'], ['ketteId', 'kette'], ['unterkunftId', 'unterkunft'], ['projektId', 'projekt'], ['bewegungId', 'material'], ['userId', 'zugang']]
const REFDOM = { kraftstoff: ['kraftstoff', 'fahrzeug'], fuhrpark: ['fuhrpark', 'fahrzeug'], material: ['material', 'artikel'], koordination: ['koordination'], kette: ['kette'], ketten: ['kette'], fahrgemeinschaft: ['fahrgemeinschaft'], fahrgemeinschaften: ['fahrgemeinschaft'], unterkunft: ['unterkunft'], projekte: ['projekt'], projekt: ['projekt'], projektierung: ['projekt'] }
/** La chose d'une ligne, trouvée par son numéro. */
export function sacheVon(sachen, dom, ref, d0) {
  const r = ref && typeof ref === 'object' ? ref : {}, d = { ...r, ...d0 }; if (!sachen) return null; const id = typeof ref === 'string' ? ref : r.id
  if (id) for (const x of REFDOM[dom] || []) { const s = sachen.get(x + ':' + id); if (s) return s }
  for (const [feld, x] of NUMMER) if (typeof d[feld] === 'string') { const s = sachen.get(x + ':' + d[feld]); if (s) return s }
  return null
}
const NAMEN = ['titel', 'artikelName', 'artikel', 'bezeichnung', 'kennzeichen', 'fahrzeug', 'werkzeug', 'projekt', 'projektName', 'haus', 'unterkunft', 'vermieter', 'vorlage', 'thema', 'label', 'dokument', 'lieferant', 'partner', 'firma', 'kunde', 'auftraggeber', 'abteilung', 'bereich', 'zone', 'kanal', 'kategorie', 'typ', 'art']
const NAME_IST_SACHE = /^(material|fuhrpark|projekte?|projektierung|kunden?|auftraggeber|unterkunft|werkzeug|qm|verwaltung|dateien|dossier|einstellungen)$/
/** Ce que la ligne nomme elle-même, hors personnes, motifs, montants et fichiers. */
function eigeneSache(dom, d, akt = '') {
  if (dom === 'koordination') { const t = aufgabe(d.titel); if (t) return t }
  if (NAME_IST_SACHE.test(dom) && istKlartext(d.name) && !(d.mitarbeiterId || d.maId)) return S(d.name)
  const eigen = dom === 'statistik' ? d.massnahme : /^woerterbuch/.test(akt) ? d.wort : ''; if (istKlartext(eigen)) return S(eigen)
  for (const k of NAMEN) { if (k === 'titel' && dom !== 'koordination') { if (istKlartext(d.titel)) return GESCHLOSSEN.test(d.titel) ? '' : S(d.titel); continue } if (istKlartext(d[k])) return S(d[k]) }
  return ''
}
/** Des actes dont le nom de la chose est dans « nachher » (ou « vorher ») : jamais une personne, un montant ou un motif. */
const NEU_IST_NAME = /^(projekt_angelegt|nachtrag_erfasst|baustelle_benannt|nichtkonformitaet_erfasst|auditmappe_angelegt|anschlag_geaendert|baustellen_adresse_(verschoben|kopiert)|(doppel)?funktion_angelegt)$/, ALT_IST_NAME = /^(fahrzeug_geloescht|projekt_geloescht|baustelle_name_entfernt|(doppel)?funktion_entfernt)$/
/** Sans nom, au moins de quelle sorte de chose il s'agit. */
const SORTE = { push_geraet_eingetragen: 'ein Gerät für die Meldungen', push_geraet_ausgetragen: 'ein Gerät für die Meldungen' }
/** Ce qui touche toute l'app n'a pas d'autre nom ; ce qui reste fermé se dit fermé : jamais « Genaueres steht nicht » quand rien ne manque. */
const GANZE_APP = /^(regeln_geaendert|demo_global_|protokolle_geloescht|werksreset|backup_|dashboards_zurueckgesetzt|dokumenttypen_|dokumentkatalog_beobachtet|dokumentregel_geaendert|dokumentregister_vorschlaege|dokumentation_regeln|datev_einstellungen|verbrauch_(schwelle|einstellungen)|weg_toleranz|ln_korrektur_grundliste|material_dashboard_zurueck|personalakte_getrennt|projektierung_(index|regelwerk)|gf_leitlinien|legacy_migriert|verlauf_archiv_grenze|dispo_nachrichten_uebernommen|zwilling_(soll|profil_traeger|vorhersage)|urlaub_uebertrag_|urlaubvorlage_|kombination_|barem_gewechselt)/
const GESCHLOSSENES = /^(faden_|nachricht_bearbeitet|lesung_zurueck|arbeitsunfall_|datei_status_entfernt|dokumentregister_zeiger_)/, IM_DATENCENTER = /^datencenter_zurueckge/
const MENGE = { distanzen_entfernt: ['eine Entfernung', 'Entfernungen'], distanzen_gesetzt: ['eine Entfernung', 'Entfernungen'], distanzen_veraltet: ['eine Entfernung', 'Entfernungen'], faelle_entfernt: ['ein Fall', 'Fälle'], abwesenheit_abgeglichen: ['eine Schicht', 'Schichten'] }
const kwWort = (v) => { const m = /(\d{1,2})$/.exec(S(String(v))); return m ? 'KW ' + +m[1] : '' }
const NR = /^[A-ZÄÖÜ0-9][A-ZÄÖÜ0-9 ./-]{0,30}$/
/** Un numéro que l'écran montre lui-même : Nachtrag, Projektierung, Fall. */
function nummerWort(dom, akt, d, ref) {
  if (/^(dossier|smart)$/.test(dom) && Number.isFinite(+d.nr) && d.nr) return `Fall ${d.nr}`
  if (/^(nachtrag_|mehrleistung_)/.test(akt) && NR.test(S(String(d.nr ?? '')))) return `Nachtrag ${S(String(d.nr))}`
  if (dom === 'projektierung' && NR.test(S(String(d.nummer ?? '')))) return `Nummer ${S(String(d.nummer))}`
  if (akt === 'checkliste_punkt_geprueft' && typeof ref === 'string' && NR.test(S(ref))) return `Akte ${S(ref)}`
  return ''
}
/** Une proposition pour la Bewertung : de qui, pourquoi, et ce qu'elle change. Seulement pour un profil qui a l'écran Bewertung ; les autres apprennent qu'il y en a une. */
const QUELLE = { puenktlichkeit: 'Pünktlichkeit', tankbeleg_fehlt: 'ein Tankbeleg fehlt', dokument_verspaetung: 'ein Dokument kam zu spät', ln_verspaetung: 'ein Leistungsnachweis kam zu spät', ln_ablehnung: 'ein Leistungsnachweis wurde abgelehnt' }
const zahlDe = (n) => String(Math.abs(n)).replace('.', ','), punkte = (n) => `${zahlDe(n)} ${Math.abs(n) === 1 ? 'Punkt' : 'Punkte'}`
function bewertungSatz(akt, d, nachher, { darf, name, wann, wo }) {
  const fertig = akt === 'notenvorschlag_entschieden', ja = S(nachher) === 'angenommen', kopf = `Vorschlag für die Bewertung${fertig ? (ja ? ' angenommen' : ' abgelehnt') : ''}`
  if (!darf) return `${kopf}: für wen und warum, ist für dein Profil nicht sichtbar`
  const min = d.minutenVerspaetung == null ? NaN : +d.minutenVerspaetung, warum = d.quelle === 'puenktlichkeit' && Number.isFinite(min) ? (min <= 0 ? 'pünktlich gekommen' : `${min} ${min === 1 ? 'Minute' : 'Minuten'} zu spät gekommen`) : QUELLE[d.quelle] || 'der Grund steht nicht im Verlauf'
  const p = d.delta == null ? NaN : +d.delta, was = [name || 'die Person steht nicht im Verlauf', warum, wo, wann].filter(Boolean).join(', ')
  const folge = fertig ? (!ja ? 'Die Punkte bleiben, wie sie sind' : p ? `${punkte(p)} ${p < 0 ? 'weniger' : 'mehr'}` : '') : p ? `Wird er angenommen, ${Math.abs(p) === 1 ? (p < 0 ? 'geht' : 'kommt') : p < 0 ? 'gehen' : 'kommen'} ${punkte(p)} ${p < 0 ? 'ab' : 'dazu'}` : 'Die Punkte bleiben auch dann gleich'
  return `${kopf}: ${was}${folge ? (was.endsWith('.') ? ' ' : '. ') + folge : ''}`
}
const ZU = /^(antraege|abwesenheit|sonstige_antraege|notation|urlaub)$/

/** À quoi un document est rattaché : la sorte seulement, jamais laquelle ni qui ; une demande (Antrag) reste fermée. */
const ZIEL = { person: 'zu einer Person', fahrzeug: 'zu einem Fahrzeug', unterkunft: 'zu einer Unterkunft', akte: 'zu einer Akte', schicht: 'zu einer Schicht', kasten: 'zu einer Baustelle', rechnung: 'zu einer Rechnung', beleg: 'zu einem Beleg', dokument: 'zu einem anderen Dokument' }
const BLATT = /^dr:q:projektierung:([A-Z]+-\d+-\d+):([a-z]\w*)$/, BLATTART = { weitere: 'weitere Projektierungen', lf: 'Lf-Signalisierung', einweisung: 'Einweisung' }
/** Les trois gestes d'une personne sur les registres → { wort, was }, ou null. */
function registerSatz(akt, d, ref, vorher, nachher, grund) {
  if (akt === 'akten_register_gesetzt') {
    const nr = typeof ref === 'string' && NR.test(S(ref)) ? S(ref) : '', wahl = /^Akte ([A-Z0-9-]{3,30}) gewählt \(/.exec(S(grund))
    if (nr) return { wort: +nachher > +vorher ? 'Akte angelegt' : 'Akte ergänzt', was: nr }
    return wahl ? { wort: 'Akte gewählt', was: wahl[1] } : { wort: 'Liste der Akten geändert', was: 'welche Akte, steht nicht im Verlauf' }
  }
  if (/^dokumentregister_(angelegt|ergaenzt)$/.test(akt)) { const m = BLATT.exec(S(typeof ref === 'string' ? ref : '')); return { was: m ? `Blatt der Projektierung ${m[1]}${BLATTART[m[2]] ? ', ' + BLATTART[m[2]] : ''}` : d.modul === 'projektierung' ? 'Blatt einer Projektierung' : 'welches, steht im Datencenter' } }
  if (/^dokumentregister_zeiger_(gesetzt|ergaenzt)$/.test(akt) && d.ziel && ZIEL[d.ziel.art]) return { was: ZIEL[d.ziel.art] }
  return null
}

/**
 * Les parties d'une phrase : { wort, was, wer, bs, tag, woche, extra, zu }. `person` : le nom de la personne de la ligne (déjà permis ici) ; `akteur` : qui l'a fait.
 * `zu` : domaine fermé, la phrase entière est donnée. Sans rien à nommer, `leer` : la phrase le dira avec des mots.
 */
export function teileVon({ akt, dom, d: d0, ref, vorher, nachher, grund, wort, person, akteur, sache, bewertung = {}, darfLohn = false, ketteWort = (c) => c, schrittWort = (c) => c }) {
  const d = { ...(ref && typeof ref === 'object' ? ref : {}), ...d0 }, w = wortKlar(akt, wort, dom), o = { wort: w }
  if (dom === 'notation' && /^notenvorschlag_(erstellt|entschieden)$/.test(akt)) return { satz: bewertungSatz(akt, d, nachher, bewertung), zu: true }
  if (ZU.test(dom) || /^vertrag_kontingent/.test(akt)) return { wort: w, was: 'der Inhalt bleibt geschlossen', zu: true }
  const rs = registerSatz(akt, d0 || {}, ref, vorher, nachher, grund); if (rs) return { wort: w, ...rs }
  if (dom === 'notifications') return { wort: w, was: +d.anzahl > 0 ? (+d.anzahl === 1 ? 'eine Meldung' : `${+d.anzahl} Meldungen`) : SORTE[akt] || 'eine Meldung', zu: true }   // une cloche garde pour elle son titre et son destinataire, comme hier
  if (sache) { if (sache.was) o.was = sache.was; if (sache.bs) o.bs = sache.bs; if (sache.tag) o.tag = sache.tag; if (sache.woche) o.woche = sache.woche; if (sache.wer) o.wer = sache.wer; if (sache.p) o.p = sache.p }
  if (dom === 'kraftstoff' && sache && !sache.was) o.vor = sache.sonder ? 'Sonderfahrt' : 'Fahrt'
  if (/^kette_/.test(akt)) { const c = d.kette || (sache && sache.kette); o.was = [c && ketteWort(c), d.schritt && schrittWort(d.schritt)].filter(istKlartext).join(', Schritt „') + (c && d.schritt && istKlartext(schrittWort(d.schritt)) && istKlartext(ketteWort(c)) ? '“' : '') }
  if (akt === 'mitarbeiter_geaendert') {
    if (LOHNFELD.test(S(d.feld))) return darfLohn ? { wort: w, was: 'Angaben für den Lohn', wer: person || '' } : { wort: w, was: 'der Inhalt bleibt geschlossen', zu: true }
    return { wort: w, was: feldWort(S(d.feld)) || 'ein Feld der Personalakte' }
  }
  if (/^(baustelle_umbenannt|bestaetigungen_umbenannt)$/.test(akt) && istKlartext(vorher) && istKlartext(nachher)) { o.was = `${S(vorher)} heißt jetzt ${S(nachher)}`; return o }
  if (!o.was) o.was = eigeneSache(dom, d, akt)
  if (/^papierkorb_/.test(akt)) o.was = `aus dem Bereich „${PAPIERKORB[d.domaene] || 'Büro'}“`
  if (akt === 'katalog_preis' && istKlartext(d.kunde)) o.was = [S(d.kunde), funktionWort(d.funktion)].filter(Boolean).join(', ')
  const w0 = NEU_IST_NAME.test(akt) ? S(nachher).split(' · ').pop() : ALT_IST_NAME.test(akt) ? S(vorher) : '', ausWert = /funktion_/.test(akt) ? w0.split(/\s*[/+]\s*/).map((x) => funktionWort(x)).filter(Boolean).join(' und ') : w0; if (!o.was && istKlartext(ausWert)) o.was = ausWert
  if (o.was && tagAusText(o.was) && /^[\d.\s-]+$/.test(o.was)) { o.tag = o.tag || tagAusText(o.was); o.was = '' }   // une date n'est pas le nom d'une chose : elle devient le jour
  const nw = nummerWort(dom, akt, d, ref); if (nw) o.was = o.was && o.was !== nw ? `${nw}, ${o.was}` : nw
  if (!o.was && MENGE[akt] && +d.anzahl > 0) o.was = +d.anzahl === 1 ? MENGE[akt][0] : `${+d.anzahl} ${MENGE[akt][1]}`
  if (!o.was && GESCHLOSSENES.test(akt)) o.was = 'der Inhalt bleibt geschlossen'; if (!o.was && IM_DATENCENTER.test(akt)) o.was = 'welche, steht im Datencenter'; if (!o.was && GANZE_APP.test(akt)) o.was = 'für die ganze Firma'
  if (!o.was && akt === 'dokumentation_monat_archiviert') o.mo = monat(S(typeof ref === 'string' ? ref : '').split('|').pop())
  if (/^ln_kw_/.test(akt) && S(String(d.kw ?? ''))) o.was = kwWort(d.kw)
  if (akt === 'baustelle_geloescht' && L(d.geloescht).some(istKlartext)) o.was = L(d.geloescht).filter(istKlartext).slice(0, 3).join(', ')
  if (akt === 'bestaetigung_erinnert' && +d.anzahl > 0) o.was = +d.anzahl === 1 ? 'eine Person' : `${+d.anzahl} Personen`
  const f = d.feld ? [d.feld] : L(d.felder), fw0 = f.map((x) => (typeof x === 'string' && (darfLohn || !LOHNFELD.test(x)) ? feldWort(x) : '')), fw = [...new Set(fw0.filter(Boolean))]; if (fw.length) o.extra = (/geaendert$/.test(akt) ? '' : 'geändert: ') + fw.slice(0, 4).join(', ')
  if (akt === 'tankbeleg_geprueft' || akt === 'tankbeleg_teil_geprueft') o.extra = d.korrektur || d.kontoKorrektur ? 'der Betrag wurde berichtigt' : 'der Beleg stimmt'
  if (person && !o.wer) o.wer = person
  if (o.wer && akteur && S(o.wer).toLowerCase() === S(akteur).toLowerCase() && (o.was || o.bs || o.vor)) delete o.wer   // la même personne est déjà nommée comme celle qui l'a fait
  const mo = monat(d.monat) || monat(d.periode) || monat(typeof ref === 'string' ? ref : '') || o.mo; if (mo) o.mo = mo
  if (!o.tag) o.tag = tagAusText(d.datum) || null
  const v = tagAusText(d.von), b = tagAusText(d.bis); if (!o.tag && v) { o.von = v; if (b) o.bis = b }
  return o
}
export const NICHTS = { person: 'wessen Zugang, steht nicht im Verlauf', sache: 'Genaueres steht nicht im Verlauf' }

/** Une personne répond : son nom d'abord. */
const ANTWORT = { schicht_bestaetigt: 'hat zugesagt', schicht_abgelehnt: 'hat abgesagt', woche_bestaetigt: 'hat die ganze Woche zugesagt', schicht_pendeln: 'pendelt und braucht kein Bett' }
const OHNE_BS = 'Baustelle steht nicht im Verlauf'
/** Les parties → la phrase. `wann` : le jour ou la semaine, déjà en mots. */
export function satzAus(o, { akt, dom, wo, ohneBs = false, wann, extra, person, kopfPerson }) {
  if (o.satz) return o.satz
  if (o.zu) return `${o.wort}: ${o.was}`
  const ort = wo || o.bs || '', a = ANTWORT[akt], n = a && (person || kopfPerson)
  if (akt === 'plan_kasten_uebernommen' && kopfPerson) return ort ? `${kopfPerson} plant jetzt ${[ort, wann].filter(Boolean).join(', ')}` : `${kopfPerson} plant jetzt${wann ? ' die ' + wann : ': Baustelle steht nicht im Verlauf'}`
  if (akt === 'plan_kasten_freigegeben') return ort ? `${[ort, wann].filter(Boolean).join(', ')}: Planung abgegeben` : `Planung abgegeben: ${[OHNE_BS, wann].filter(Boolean).join(', ')}`
  if (akt === 'personenzeile_geloescht' && !ort) return `${o.wort}: ${[OHNE_BS, wann].filter(Boolean).join(', ')}`
  const fahrt = o.vor ? [o.vor === 'Fahrt' && ort ? `Fahrt nach ${ort}` : o.vor, !ort && ohneBs ? OHNE_BS : ''] : [ort || (ohneBs ? OHNE_BS : '')], teile = [n ? '' : o.was, n ? '' : o.wer, ...fahrt, wann, o.mo, extra, o.extra].filter((x, i, l) => x && l.indexOf(x) === i)
  return `${n ? `${n} ${a}` : o.wort}: ${teile.length ? teile.join(', ') : NICHTS[dom === 'zugaenge' ? 'person' : 'sache']}`
}
