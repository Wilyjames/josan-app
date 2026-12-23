// FUNK : les fonctions, leur plan de remplacement et les noms ; PROFILKONTEN : qui porte quel profil (scripts d'origine : f/p1.js, f/p12.js, tête de f/profil.js).
// Écart voulu : p12 ajoutait des comptes dans la copie avant de relire ; en direct on lit les comptes de l'app, rien n'est inséré.
const L = (x) => (Array.isArray(x) ? x : [])
const rpc = async (K, name, args = {}) => { const { data, error } = await K.sb.rpc(name, args); if (error) throw new Error(`${name}: ${error.message || error.code || 'nicht gelesen'}`); return data }
/** Un nom vide revient du serveur sous forme d'adresse : une adresse n'est pas un nom. */
const nameOder = (n) => { const s = String(n || '').trim(); return s && !s.includes('@') && s !== '—' ? s : null }

export const teil = {
  name: 'funk', braucht: [], liefert: ['FUNK', 'PROFILKONTEN'],
  // `state:antraege` : le serveur la lit (une absence au bureau change la Vertretung), l'app non : aucune copie de l'appareil n'est en jeu
  tabellen: ['app_state#state:antraege', 'profiles', 'zwilling_profil_traeger', 'zwilling_vertretung', 'zwilling_katalog', 'tagesbericht_fenster', 'tagesbericht_zuordnungen', 'tagesbericht_funktionen'],
  kopieSelbst: ['state:antraege'],
  async rechne(K) {
    const { funktionenLesen } = await import('../../../planspiel1215/host/plan1222/profile/quellen1222.js')
    const [FUNK, T, KAT, P] = await Promise.all([funktionenLesen({ profil: K.profil, heute: K.heute }), rpc(K, 'zwilling_traeger_lesen').then((r) => r, () => null), K.einmal('zwilling_katalog_lesen', () => rpc(K, 'zwilling_katalog_lesen')),
      K.alle('profiles', 'id,name,drole,droles,aktiv', (q) => q.order('id')).catch(() => null)])
    if (!T && !P) throw new Error('Konten: nicht gelesen')
    const konten = new Map()
    for (const k of L(T && T.konten)) konten.set(k.id, { id: k.id, name: nameOder(k.name), d: k.drole || null, droles: L(k.profile), aktiv: true })
    for (const p of L(P)) konten.set(p.id, { id: p.id, name: nameOder(p.name), d: p.drole || null, droles: L(p.droles), aktiv: p.aktiv === true })
    const gewaehlt = L(T && T.profile).flatMap((x) => L(x.gewaehlt).map((g) => ({ profil: x.profil, konto: g.konto })))
    return { FUNK, PROFILKONTEN: { konten: [...konten.values()], gewaehlt, vertretung: Object.fromEntries(L(KAT.vertretungen).map((v) => [v.profil, v.vertretung || null])), gewaehltGelesen: !!T } }
  },
}
