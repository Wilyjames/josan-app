// La semaine en cours du plan et sa porte de confirmation (script d'origine : ausfuhr/s0.js). Toute l'app calcule « bestätigt » par cette porte
// (lib/woche.js) : sans elle, ou avec une porte d'hier, les heures confirmées sont fausses. Elle est relue à chaque passage, une seule fois.
/** Pose l'état « Durchführung » de l'app. Dans le Worker, aucun écran ne le fait : lib/lesungVollstaendig1222.js l'attendait 11 s, puis retirait tout le Wochenplan,
 *  et la ville ne s'ouvrait pas. Lecture tombée, refusée ou clé absente → rien n'est posé : jamais un 0 à la place d'un « nicht gelesen » ; jamais d'erreur ici. */
export async function durchfuehrungSetzen(W, { stand = null } = {}) {
  try {
    const [lies, { schluesselKarteNormalisieren }] = await Promise.all([stand || import('../../../../lib/storage.js').then((m) => m.sGetStand), import('../../../../lib/format.js')])
    const r = await lies('state:durchfuehrung', null); if (!r || r.gefallen || !r.wert || typeof r.wert !== 'object') return false
    W.setDurchfuehrung(schluesselKarteNormalisieren(r.wert)); return true
  } catch { return false }
}
/** Lit les réponses de la semaine et pose la porte ; partagé par tous les Teile d'un passage. → { tag, wochen } ; rien de lisible → erreur, jamais une porte vide. */
export const torLaden = (K) => K.einmal('bestaetigungsTor', async () => {
  const [{ planungRepository }, { tagFuerMontag }, { bestaetigungRepository }, W, { konfigWarten }] = await Promise.all([
    import('../../../../data/repositories/planung.js'), import('../../../zwillingRegler/stundenKetteLaden.js'), import('../../../bestaetigung/repository.js'), import('../../../../lib/woche.js'), import('../../../../data/backendFlag.js')])
  await konfigWarten()   // les clés disent où l'app range ses données : avant toute lecture
  const durch = durchfuehrungSetzen(W)   // en même temps que les semaines : le Leitstand, lancé à côté, l'attend
  const wochen = await planungRepository.listWeeks(); await durch
  if (!Array.isArray(wochen)) throw new Error('Wochen des Plans nicht gelesen')
  const tag = tagFuerMontag(K.montag), { conf2 } = await bestaetigungRepository.list(tag)
  if (W.bestaetigungsTorLesen() == null) throw new Error('Bestätigungen nicht gelesen')
  const antworten = {}; for (const p of Object.values(conf2 || {})) for (const s of Object.values((p && p.schichten) || {})) if (s && s.st) antworten[s.st] = (antworten[s.st] || 0) + 1
  K.torSpur = kurzSpur(W.bestaetigungsTorLesen())
  return { tag: wochen.includes(tag) ? tag : null, wochen, antworten, spur: K.torSpur }
})
/** L'empreinte courte d'un état (FNV-1a) : change dès qu'un caractère change ; ne se relit pas. */
export const kurzSpur = (o) => { const s = JSON.stringify(o) || ''; let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return s.length + ':' + (h >>> 0).toString(36) }
export const teil = {
  name: 'woche', braucht: [], liefert: ['WOCHE'],
  tabellen: ['plan_wochen', 'schicht_bestaetigungen', 'app_state#plan:index', 'app_state#state:conf', 'app_state#state:conf2', 'app_state#state:wa', 'app_state#state:durchfuehrung'],
  // tag : la semaine de l'app (« 21.12-27.12.26 »), null si elle n'est pas encore planifiée ; wochen : combien l'app en connaît ;
  // antworten : les réponses de la semaine telles qu'elles sont rangées ({ bestaetigt: 49, abgelehnt: 1 }), avant toute règle (malade, plan changé) : pas un chiffre à montrer ; spur : change dès qu'une réponse change
  async rechne(K) { const { tag, wochen, antworten, spur } = await torLaden(K); return { WOCHE: { tag, kw: K.kw, montag: K.montag, wochen: wochen.length, antworten, spur, bestaetigungGelesen: true } } },
}
