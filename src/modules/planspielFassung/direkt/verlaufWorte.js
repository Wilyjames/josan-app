// Ordre du Chef, 23.12., 18:42, point 3 : chaque ligne du Verlauf dit de quoi il s'agit. Le journal range souvent seulement un numéro (la Tankanfrage, l'Artikel, la Kette) ;
// ici ce numéro redevient une chose nommée : d'abord dans la ligne, puis dans les autres lignes du même numéro, puis dans les magasins que cette personne peut déjà lire.
// Pur, rien n'est écrit. Fermé comme aujourd'hui : Lohn, Anträge, Notation, motifs, montants, valeurs personnelles, noms de fichiers.
import { tagAusText } from './zeit/daten.js'
const S = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''), L = (v) => (Array.isArray(v) ? v : [])
/** Ce que l'app note pour elle-même, sans personne : jamais dans le Verlauf que lit quelqu'un. */
export const NUR_TECHNIK = /^(dokumentregister_saat|client_fehler)$/
/** Un mot de machine reste dehors : un numéro, une adresse, un code, un nom de fichier. */
export const istKlartext = (v) => { const t = S(v); return t.length > 1 && t.length <= 90 && /[A-Za-zÄÖÜäöüß]/.test(t) && !/[_@{}[\]|\\]|https?:|\d{6,}|^[0-9a-f]{8}-/.test(t) && !/^[a-z0-9.:-]+$/.test(t) && !/^\d{3} [A-ZÄÖÜ]{2,}/.test(t) && !/\.(pdf|jpe?g|png|docx?|xlsx?|csv|heic|webp|eml)$/i.test(t) }
const GESCHLOSSEN = /antrag|abwesenheit|krank|urlaub|vorschuss|lohn|gehalt|kündigung|abmahnung|schwanger|attest|arbeitsunfähig/i
/** Le titre d'une Aufgabe peut parler d'une demande ou d'une paie : alors seulement le sujet. */
const aufgabe = (t) => (!istKlartext(t) ? '' : GESCHLOSSEN.test(t) ? 'eine Aufgabe aus einem geschlossenen Bereich' : `„${S(t)}“`)
export const FELD = Object.freeze({ name: 'Name', vorname: 'Vorname', nachname: 'Nachname', telefon: 'Telefonnummer', tel: 'Telefonnummer', handy: 'Telefonnummer', email: 'E-Mail-Adresse', mail: 'E-Mail-Adresse', adresse: 'Adresse', strasse: 'Adresse', plz: 'Adresse', ort: 'Adresse', funktion: 'Funktion', funktionen: 'Funktionen', planKontingentH: 'Stunden der Planung', kontingentH: 'Stunden der Planung', einsatzbereich: 'Einsatzbereich', bueroArbeitstage: 'Arbeitstage', arbeitstage: 'Arbeitstage', eintritt: 'Eintritt', austritt: 'Austritt', geburtsdatum: 'Geburtsdatum', geburtstag: 'Geburtsdatum', aktiv: 'aktiv oder nicht', status: 'Stand', sprache: 'Sprache', qualifikationen: 'Qualifikationen', fuehrerschein: 'Führerschein', notiz: 'Notiz', bemerkung: 'Notiz', pause: 'Pause', personalnummer: 'Personalnummer', persNr: 'Personalnummer', preis: 'Preis', bestand: 'Bestand', mindest: 'Mindestbestand', kategorie: 'Art', einheit: 'Einheit', standort: 'Standort', verbrauch: 'Verbrauch', tuevBis: 'TÜV', versicherungBis: 'Versicherung', kennzeichen: 'Kennzeichen', plaetze: 'Plätze', betten: 'Betten', kostenMonat: 'Kosten', fahrer: 'Fahrer', mitfahrer: 'Mitfahrer', fahrzeugId: 'Fahrzeug', datum: 'Tag', baustelle: 'Baustelle', abfahrtZeit: 'Abfahrt', abfahrtOrt: 'Ort der Abfahrt', treffpunkt: 'Treffpunkt', titel: 'Titel', deadline: 'Frist', prioritaet: 'Dringlichkeit', beschreibung: 'Beschreibung', auftraggeber: 'Auftraggeber', von: 'Beginn', bis: 'Ende', beginn: 'Beginn', ende: 'Ende' })
const LOHNFELD = /lohn|gehalt|steuer|bank|iban|kasse|sozial|tarif|zuschlag|vorschuss/i
const feldWort = (f) => (LOHNFELD.test(f) ? 'Angaben für den Lohn' : FELD[f] || '')
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const monat = (v) => { const m = /^(\d{4})-(\d\d)$/.exec(S(v)); return m && MON[+m[2] - 1] ? `${MON[+m[2] - 1]} ${m[1]}` : '' }

/** Les mots de l'app qu'une personne ne comprend pas seule. */
export const WORT = Object.freeze({ unterkunft_el_marke_gesetzt: 'Im Plan markiert, dass ein Bett nötig ist', unterkunft_el_marke_entfernt: 'Im Plan gelöscht, dass ein Bett nötig ist', kasten_angelegt: 'Baustelle in den Wochenplan aufgenommen', kasten_dupliziert: 'Baustelle im Wochenplan kopiert', schicht_empfaenger_geaendert: 'Andere Personen eingeteilt',
  dokumentregister_zeiger_gesetzt: 'Dokument zugeordnet', dokumentregister_zeiger_ergaenzt: 'Zuordnung des Dokuments ergänzt', dokumentregister_zeiger_bestaetigt: 'Zuordnung des Dokuments bestätigt', dokumentregister_zeiger_geschlossen: 'Zuordnung des Dokuments beendet', dokumentregister_zeiger_wieder_geoeffnet: 'Zuordnung des Dokuments wieder geöffnet', dokumenttypen_dubletten_zusammengefuehrt: 'Doppelte Dokumentarten zusammengeführt',
  ausgangsdokument_version_archiv_fehler: 'Die vorige Fassung des Dokuments wurde nicht archiviert', ausgangsdokument_unterschrift_nicht_uebernommen: 'Unterschrift wurde nicht übernommen', aufgabe_abgelehnt: 'Aufgabe abgelehnt', chatindex_repariert: 'Liste der Chats repariert', aufgabe_blockiert: 'Aufgabe kommt nicht weiter', entscheidung_vertagt: 'Entscheidung vertagt, sie bleibt offen', entscheidung_abgelehnt: 'Entscheidung abgelehnt, die Pflicht bleibt',
  anfrage_eingereicht: 'Tankanfrage gestellt', anfrage_angenommen: 'Tankanfrage angenommen', anfrage_abgelehnt: 'Tankanfrage abgelehnt', kette_eroeffnet: 'Ablauf gestartet', kette_schritt_freigegeben: 'Schritt freigegeben', kette_schritt_erledigt: 'Schritt erledigt', kette_schritt_fehlgeschlagen: 'Schritt hat nicht geklappt', mitarbeiter_geaendert: 'Daten einer Person geändert', aufgabe_angelegt: 'Neue Aufgabe', bilanz_momentaufnahme_angelegt: 'Stand der Aufgabenliste festgehalten', legacy_migriert: 'Ältere Daten übernommen', aufgabe_unzureichend: 'Aufgabe zurückgegeben, sie muss nachgebessert werden', ziel_unzureichend: 'Ziel zurückgegeben, es muss nachgebessert werden', fahrer_entfallen: 'Fahrer fällt weg, er ist nicht mehr eingeteilt', mitfahrer_entfallen: 'Mitfahrer fällt weg, er ist nicht mehr eingeteilt', mitfahrt_abgesagt: 'Mitfahrt abgesagt, die Fahrgemeinschaft muss angepasst werden', nachfass_bestaetigt: 'Belegung geprüft, sie stimmt noch', material_verbrauchsart_gesetzt: 'Festgelegt, ob Material verbraucht wird' })
/** Un libellé sans parenthèses de service ni tirets. */
export const wortKlar = (akt, wort) => WORT[akt] || S(wort).replace(/_/g, ' ').replace(/ \((Dispo-Nachricht|Dubletten|Fehler|Sicherung|Ausgangswert)[^)]*\)/g, '').replace(/ [—–] /g, ', ')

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
function eigeneSache(dom, d) {
  if (dom === 'koordination') { const t = aufgabe(d.titel); if (t) return t }
  if (NAME_IST_SACHE.test(dom) && istKlartext(d.name) && !(d.mitarbeiterId || d.maId)) return S(d.name)
  for (const k of NAMEN) { if (k === 'titel' && dom !== 'koordination') { if (istKlartext(d.titel)) return GESCHLOSSEN.test(d.titel) ? '' : S(d.titel); continue } if (istKlartext(d[k])) return S(d[k]) }
  return ''
}
/** Des actes dont le nom de la chose est dans « nachher » (ou « vorher ») : jamais une personne, un montant ou un motif. */
const NEU_IST_NAME = /^(projekt_angelegt|nachtrag_erfasst|baustelle_benannt|nichtkonformitaet_erfasst)$/, ALT_IST_NAME = /^(fahrzeug_geloescht|projekt_geloescht|baustelle_name_entfernt)$/
/** Sans nom, au moins de quelle sorte de chose il s'agit. */
const SORTE = { push_geraet_eingetragen: 'ein Gerät für die Meldungen', push_geraet_ausgetragen: 'ein Gerät für die Meldungen' }
const ZU = /^(antraege|abwesenheit|sonstige_antraege|notation|urlaub)$/

/**
 * Les parties d'une phrase : { wort, was, wer, bs, tag, woche, extra, zu }. `person` : le nom de la personne de la ligne (déjà permis ici) ; `akteur` : qui l'a fait.
 * `zu` : domaine fermé, la phrase entière est donnée. Sans rien à nommer, `leer` : la phrase le dira avec des mots.
 */
export function teileVon({ akt, dom, d: d0, ref, vorher, nachher, wort, person, akteur, sache, ketteWort = (c) => c, schrittWort = (c) => c }) {
  const d = { ...(ref && typeof ref === 'object' ? ref : {}), ...d0 }, w = wortKlar(akt, wort), o = { wort: w }
  if (dom === 'notation' && akt === 'notenvorschlag_erstellt') return { wort: 'Notation', was: 'ein Vorschlag', zu: true }
  if (ZU.test(dom) || /^vertrag_kontingent/.test(akt)) return { wort: w, was: 'der Inhalt bleibt geschlossen', zu: true }
  if (dom === 'notifications') return { wort: w, was: +d.anzahl > 0 ? (+d.anzahl === 1 ? 'eine Meldung' : `${+d.anzahl} Meldungen`) : SORTE[akt] || 'eine Meldung', zu: true }   // une cloche garde pour elle son titre et son destinataire, comme hier
  if (sache) { if (sache.was) o.was = sache.was; if (sache.bs) o.bs = sache.bs; if (sache.tag) o.tag = sache.tag; if (sache.woche) o.woche = sache.woche; if (sache.wer) o.wer = sache.wer; if (sache.p) o.p = sache.p }
  if (dom === 'kraftstoff' && sache && !sache.was) o.vor = sache.sonder ? 'Sonderfahrt' : 'Fahrt'
  if (/^kette_/.test(akt)) { const c = d.kette || (sache && sache.kette); o.was = [c && ketteWort(c), d.schritt && schrittWort(d.schritt)].filter(istKlartext).join(', Schritt „') + (c && d.schritt && istKlartext(schrittWort(d.schritt)) && istKlartext(ketteWort(c)) ? '“' : '') }
  if (akt === 'mitarbeiter_geaendert') { o.was = feldWort(S(d.feld)) || 'ein Feld der Personalakte'; return o }
  if (akt === 'baustelle_umbenannt' && istKlartext(vorher) && istKlartext(nachher)) { o.was = `${S(vorher)} heißt jetzt ${S(nachher)}`; return o }
  if (!o.was) o.was = eigeneSache(dom, d)
  const ausWert = NEU_IST_NAME.test(akt) ? S(nachher).split(' · ').pop() : ALT_IST_NAME.test(akt) ? S(vorher) : ''; if (!o.was && istKlartext(ausWert)) o.was = ausWert
  if (!o.was && dom === 'dossier' && Number.isFinite(+d.nr) && d.nr) o.was = `Fall ${d.nr}`
  if (akt === 'baustelle_geloescht' && L(d.geloescht).some(istKlartext)) o.was = L(d.geloescht).filter(istKlartext).slice(0, 3).join(', ')
  if (akt === 'bestaetigung_erinnert' && +d.anzahl > 0) o.was = +d.anzahl === 1 ? 'eine Person' : `${+d.anzahl} Personen`
  const f = d.feld ? [d.feld] : L(d.felder), fw = [...new Set(f.map((x) => (typeof x === 'string' ? feldWort(x) : '')).filter(Boolean))]; if (fw.length) o.extra = (/geaendert$/.test(akt) ? '' : 'geändert: ') + fw.slice(0, 4).join(', ')
  if (akt === 'tankbeleg_geprueft' || akt === 'tankbeleg_teil_geprueft') o.extra = d.korrektur || d.kontoKorrektur ? 'der Betrag wurde berichtigt' : 'der Beleg stimmt'
  if (person && !o.wer) o.wer = person
  if (o.wer && akteur && S(o.wer).toLowerCase() === S(akteur).toLowerCase() && (o.was || o.bs || o.vor)) delete o.wer   // la même personne est déjà nommée comme celle qui l'a fait
  const mo = monat(d.monat) || monat(d.periode) || monat(typeof ref === 'string' ? ref : ''); if (mo) o.mo = mo
  if (!o.tag) o.tag = tagAusText(d.datum) || null
  const v = tagAusText(d.von), b = tagAusText(d.bis); if (!o.tag && v) { o.von = v; if (b) o.bis = b }
  return o
}
export const NICHTS = { person: 'wessen Zugang, steht nicht im Verlauf', sache: 'Genaueres steht nicht im Verlauf' }

/** Une personne répond : son nom d'abord. */
const ANTWORT = { schicht_bestaetigt: 'hat zugesagt', schicht_abgelehnt: 'hat abgesagt', woche_bestaetigt: 'hat die ganze Woche zugesagt', schicht_pendeln: 'pendelt und braucht kein Bett' }
/** Les parties → la phrase. `wann` : le jour ou la semaine, déjà en mots. */
export function satzAus(o, { akt, dom, wo, wann, extra, person, kopfPerson }) {
  if (o.zu) return `${o.wort}: ${o.was}`
  const ort = wo || o.bs || '', a = ANTWORT[akt], n = a && (person || kopfPerson)
  if (akt === 'plan_kasten_uebernommen' && kopfPerson) return ort ? `${kopfPerson} plant jetzt ${[ort, wann].filter(Boolean).join(', ')}` : `${kopfPerson} plant jetzt${wann ? ' die ' + wann : ': Baustelle steht nicht im Verlauf'}`
  if (akt === 'plan_kasten_freigegeben') return ort ? `${[ort, wann].filter(Boolean).join(', ')}: Planung abgegeben` : `Planung abgegeben: ${wann || 'Woche steht nicht im Verlauf'}`
  const fahrt = o.vor ? [o.vor === 'Fahrt' && ort ? `Fahrt nach ${ort}` : o.vor] : [ort], teile = [n ? '' : o.was, n ? '' : o.wer, ...fahrt, wann, o.mo, extra, o.extra].filter((x, i, l) => x && l.indexOf(x) === i)
  return `${n ? `${n} ${a}` : o.wort}: ${teile.length ? teile.join(', ') : NICHTS[dom === 'zugaenge' ? 'person' : 'sache']}`
}
