// PLANSPIEL-FASSUNG, DIRECT : la liste de cas de CHAQUE profil, avec une seule session (pur : ni réseau, ni horloge).
//
// Le serveur ne rend à une session que SES cas (zwilling_fakten_lesen). Le script d'origine se connectait donc 15 fois. En direct, trois
// lectures ouvertes au bureau suffisent, et aucun droit n'est élargi :
//   . eigen   : les cas de la session, contenu complet (la direction reçoit presque tout) ;
//   . buero   : zwilling_buero_offen_lesen, tous les cas ouverts sauf la paie : numéro, échéance, gravité, destinataires, titre du catalogue ;
//   . katalog : zwilling_katalog_lesen, les destinataires de chaque ligne et qui remplace qui aujourd'hui.
// La règle d'adressage est celle du serveur (zwilling_fakten_lesen) : destinataire, ligne du catalogue, ou remplacement du jour ; un cas protégé ne va qu'à ses destinataires.
const L = (x) => (Array.isArray(x) ? x : [])

/** Qui remplace qui aujourd'hui : profil → les profils absents qu'il couvre. */
export function deckungVon(vertretungen) {
  const m = new Map()
  for (const v of L(vertretungen)) if (v && v.abwesend === true && v.vertretung && v.vertretung !== v.profil) m.set(v.vertretung, [...(m.get(v.vertretung) || []), v.profil])
  return m
}

/** Ce cas va-t-il à ce profil ? La règle du serveur, mot pour mot. */
export function gehtAn(profil, { inhaber, zeile, geschuetzt }, deckung) {
  const da = (l) => L(l).includes(profil), fuer = L(deckung && deckung.get(profil)), dort = (l) => L(l).some((p) => fuer.includes(p))
  return da(inhaber) || (!geschuetzt && (dort(inhaber) || da(zeile) || dort(zeile)))
}

/** La règle d'un cas dont on ne connaît que le numéro (kompass:<regel>:<reste>). */
export const regelAusId = (id) => { const m = /^kompass:([a-z0-9_]{2,60}):/.exec(String(id || '')); return m ? m[1] : null }

/**
 * @returns { je: { [profil]: fakten[] }, ohneInhalt: { [profil]: n }, ungeprueft: { [profil]: n } }
 *   ohneInhalt : cas connus par leur seule ligne de catalogue (pas adressés à la session) ; ungeprueft : cas adressés à ce profil dont la session ne connaît pas la fraîcheur, laissés dehors.
 */
export function listenJeProfil({ profile, ich, eigen, buero, katalog, inhaberVon, geschuetzt, textVon = () => null }) {
  const vonBuero = new Map(L(buero).map((o) => [o.id, o])), meine = new Map(L(eigen).map((f) => [f.id, f])), deckung = deckungVon(katalog && katalog.vertretungen)
  const zeilen = new Map(L(katalog && katalog.zeilen).map((z) => [z.id, L(z.v)])), schutz = new Set(L(geschuetzt)), alle = [], fremd = []
  // un préavis (« Frist morgen: … ») va aux destinataires du cas qu'il annonce : sa règle d'origine est dans ses données
  for (const f of meine.values()) { const o = vonBuero.get(f.id); alle.push({ f, voll: true, an: { inhaber: o ? o.inhaber : inhaberVon((f.daten && f.daten.quelle_regel) || f.regel), zeile: o ? o.profile : zeilen.get(f.katalog_id), geschuetzt: schutz.has(f.regel) } }) }
  for (const o of vonBuero.values()) {
    if (meine.has(o.id)) continue
    const kompass = regelAusId(o.id), regel = kompass || (/^netz:/.test(o.id) ? 'kette_schritt_wartet' : 'frist_droht')
    // une mesure de l'app vaut 24 heures ; la session devrait la voir et ne la voit pas : elle est périmée. Sans destinataire commun, on ne sait pas : dehors, et compté.
    if (kompass) { if (!gehtAn(L(ich)[0], { inhaber: o.inhaber, zeile: o.profile, geschuetzt: schutz.has(regel) }, deckung)) fremd.push({ inhaber: o.inhaber, zeile: o.profile, geschuetzt: schutz.has(regel) }); continue }
    alle.push({ f: { id: o.id, quelle: /^netz:/.test(o.id) ? 'netz' : 'ereignis', regel, titel: textVon(o) || o.titel, daten: {}, frist: o.frist || null, schwere: o.schwere, erste_am: null, neu: false }, voll: false, an: { inhaber: o.inhaber, zeile: o.profile, geschuetzt: schutz.has(regel) } })
  }
  const zeit = (x) => String(x || '9999'), reihe = alle.sort((a, b) => zeit(a.f.frist).localeCompare(zeit(b.f.frist)) || zeit(a.f.erste_am).localeCompare(zeit(b.f.erste_am)) || (String(a.f.id) < String(b.f.id) ? -1 : 1))
  const je = {}, ohneInhalt = {}, ungeprueft = {}
  for (const p of profile) {
    // la session elle-même : exactement ce que le serveur lui a rendu
    const l = L(ich).includes(p) && L(ich).length === 1 ? reihe.filter((x) => x.voll) : reihe.filter((x) => gehtAn(p, x.an, deckung))
    je[p] = l.map((x) => x.f); ohneInhalt[p] = l.filter((x) => !x.voll).length; ungeprueft[p] = fremd.filter((x) => gehtAn(p, x, deckung)).length
  }
  return { je, ohneInhalt, ungeprueft }
}
