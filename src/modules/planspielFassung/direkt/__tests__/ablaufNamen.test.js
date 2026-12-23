import { describe, it, expect } from 'vitest'
import { ablaufName, katalogLesbar } from '../ablaufNamen.js'
import { teil } from '../teile/ablaufKatalog.js'
import { katalogHeute, heuteVon } from '../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js'
import K1216 from '../../../planspiel1215/lesen/ablaeufeV2_1216.gen.json'

const namen = (K) => K.ablaeufe.filter((a) => !a.lohn && !a.paie && a.bereich !== 'lohn').flatMap((a) => [a.name, ...a.schritte.filter((s) => s.profil !== 'lohn').map((s) => s.titel)])
// ce qui trahit le code : « X glocke », un identifiant, « Rechte Setzen », une flèche, une copie de nom de fichier
const CODE = [/ glocke$/, /_/, /[a-zäöü][A-Z](?!erf|SG|G)/, /\b(Roh|Kern|Kv|Fiche|Fakten?|Plafond|Veille|Client|Relais|Reglage|purge\w*|Server\w*|md5|Fil|GF|MA|TUEV)\b/, /→|->/, /^(Rechte|Backup|Files|Steuerung|Schreib Zeile|Dispatch|Purgen|Marke umschalten)\b.{0,20}$/]
const ERLAUBT = /ArbZG|MwSt|WhatsApp|SharePoint|„|Rechte vergeben|Rechte einer|Steuerung/

describe('ablaufNamen : les noms que le bureau comprend', () => {
  it('aucun titre des deux catalogues ne trahit le code', async () => {
    const T = await teil.rechne()
    const l = [...new Set([...namen(T.KH), ...namen(T.K1216)])].filter((t) => CODE.some((re) => re.test(t)) && !ERLAUBT.test(t))
    expect(l).toEqual([])
  })
  it('mêmes ids, mêmes étapes, même ordre ; aucun titre vide', () => {
    for (const K of [katalogHeute(), K1216]) {
      const L = katalogLesbar(K)
      expect(L.ablaeufe.map((a) => [a.id, a.schritte.map((s) => s.nr)])).toEqual(K.ablaeufe.map((a) => [a.id, a.schritte.map((s) => s.nr)]))
      expect(L.ablaeufe.every((a) => a.name && a.schritte.every((s) => s.titel))).toBe(true)
      expect(katalogLesbar(K)).toBe(L)
    }
  })
  it('les mots du Chef', () => {
    expect(ablaufName('Rechte: Rechte Setzen')).toBe('Rechte einer Rolle speichern')
    expect(ablaufName('Rechte: Je Konto Geben')).toBe('Recht einer einzelnen Person geben')
    expect(ablaufName('Ohne ersatz melden')).toBe('Schicht ohne Ersatz melden')
    expect(ablaufName('Client fehler server')).toBe('Fehler der App an den Administrator melden')
    expect(ablaufName('Neuen TÜV-Termin eintragen')).toBe('Neuen TÜV-Termin eintragen')
  })
  it('un Vorgang retrouve toujours son Ablauf : les titres d’origine ne bougent pas', () => {
    const a = katalogHeute().ablaeufe.find((x) => x.id === 'D5.plan.abgelehntOhneErsatz'), s = a.schritte[0]
    expect(s.titel).toBe('Ohne ersatz melden')
    expect(heuteVon(a.id, s)).toEqual({ id: a.id, nr: s.nr })
  })
})
