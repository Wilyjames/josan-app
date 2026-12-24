// FILES : la liste de cas de chacun des 15 profils (script d'origine : f/p3.js, qui se connectait 15 fois). Une seule session ici : voir profile/publikum.js.
// Écart voulu : un cas qui n'est pas adressé à la session garde le titre de sa ligne de catalogue (sans donnée) ; FILES[p].ohneInhalt en donne le nombre.
// Écart voulu : ce qui touche la paie et n'est pas adressé à la session n'est pas rendu par le serveur ; ce n'est pas demandé autrement, et HINWEIS le dit.
import { listenJeProfil } from '../profile/publikum.js'
const rpc = async (K, name) => { const { data, error } = await K.sb.rpc(name, {}); if (error) throw new Error(`${name}: ${error.message || error.code || 'nicht gelesen'}`); return data }
/** La lecture de l'app elle-même (toutes les 2 minutes) sert si elle est assez jeune : pas de deuxième appel. */
const JUNG_MS = 60 * 1000

export const HINWEIS = 'Fälle, die auch die Lohnbuchhaltung betreffen und nicht an dein Profil gehen, sind hier nicht sichtbar.'

export const teil = {
  name: 'files', braucht: [], liefert: ['FILES'],
  // `state:antraege` : le serveur la lit (une absence au bureau change la Vertretung), l'app non : aucune copie de l'appareil n'est en jeu
  tabellen: ['app_state#state:antraege', 'zwilling_fakten', 'zwilling_katalog', 'zwilling_vertretung', 'tagesbericht_fenster', 'app_config'],
  kopieSelbst: ['state:antraege'],
  async rechne(K) {
    const [LA, ZU, AN, D, EN, RL, RS, SK, ST, Q2, WK] = await Promise.all([import('../../../zwillingZustand/laden.js'), import('../../../zwillingZustand/zustand.js'), import('../../../planspiel1215/host/plan1222/stunde/anschluss.js'),
      import('../../../planspiel1215/host/plan1222/profile/daten.js'), import('../../../../lib/entscheidungen.js'), import('../../../../lib/roles.js'), import('../../../../lib/rechteSpeicher.js'), import('../../../../lib/schalterKarte.js'), import('../../../zwillingRegler/stand.js'), import('../../../planspiel1215/host/plan1222/profile/quellen1222.js'), import('../../../zwillingZustand/werKann1224.js')])
    const da = ZU.zustandStand(), alter = da && da.gelesenAm ? K.jetzt - Date.parse(da.gelesenAm) : Infinity
    const [stand, buero, katalog] = await Promise.all([alter < JUNG_MS ? da : LA.zustandLesen({ an: () => true }), rpc(K, 'zwilling_buero_offen_lesen').then((r) => r, () => null), K.einmal('zwilling_katalog_lesen', () => rpc(K, 'zwilling_katalog_lesen'))])
    if (!stand) throw new Error('Offene Fälle: nicht gelesen')
    const nurRecht = SK.schalterAn(EN.NUR_RECHT_SCHALTER) === true, werKann = SK.schalterAn(EN.WER_KANN_SCHALTER) === true, memo = new Map()
    // les profils qui reçoivent une règle : ceux qui atteignent son écran (la règle avec laquelle l'app publie)
    const inhaberVon = (regel) => { if (!memo.has(regel)) { const r = EN.regelVon(regel); memo.set(regel, r ? D.PROFILE.filter((q) => (RL.ansichtenVon(q) || []).includes(EN.zielFuer(regel, q)) && (werKann && r.werKann ? r.werKann.some((x) => RS.rechtOderStandard(x, q, r.werKannFuer)) : !nurRecht || !r.nurRecht || RS.rechtOderStandard(r.nurRecht, q, r.nurFuer))) : []) } return memo.get(regel) }
    const { je, ohneInhalt, ungeprueft } = listenJeProfil({ profile: D.PROFILE, ich: stand.ich, eigen: stand.fakten, buero: buero ? buero.offen : [], katalog: { ...katalog, zeilen: (katalog.zeilen || []).map((z) => ({ id: z.id, v: ST.profileDerZeile(z.v) })) }, inhaberVon, geschuetzt: ZU.GESCHUETZT })
    const FILES = {}, leitung = Q2.istLeitung(K.profil)
    for (const p of D.PROFILE) {
      // un profil hors direction ne reçoit que sa liste : celle des autres serait incomplète, elle est dite « nicht sichtbar »
      if (!leitung && !stand.ich.includes(p)) { FILES[p] = { faelle: null, regelStand: {}, am: null, ich: [p], n: null, ohneInhalt: 0, grund: 'für dein Profil nicht sichtbar' }; continue }
      // sans la lecture du bureau, seule la session connaît sa liste ; les autres sont « nicht gelesen », jamais vides
      if (!buero && !stand.ich.includes(p)) { FILES[p] = { faelle: null, regelStand: {}, am: null, ich: [p], n: null, ohneInhalt: 0, grund: 'nicht gelesen' }; continue }
      je[p] = WK.nurWerKann(p, je[p])   // A1 24.12 : la même liste que celle que ce profil lit chez lui
      const f = AN.faelleDesProfils(p, { fakten: je[p], ich: [p], gelesenAm: stand.gelesenAm }, { jetzt: new Date(K.jetzt) })
      FILES[p] = { ...f, ich: [p], n: je[p].length, ohneInhalt: ohneInhalt[p], ...(stand.ich.includes(p) ? {} : { hinweis: HINWEIS }), ...(ungeprueft[p] ? { ungeprueft: ungeprueft[p] } : {}) }
    }
    return { FILES }
  },
}
