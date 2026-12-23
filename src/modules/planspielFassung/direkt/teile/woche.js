// La semaine en cours du plan et sa porte de confirmation (script d'origine : ausfuhr/s0.js). Toute l'app calcule « bestätigt » par cette porte
// (lib/woche.js) : sans elle, ou avec une porte d'hier, les heures confirmées sont fausses. Elle est relue à chaque passage, une seule fois.
/** Lit les réponses de la semaine et pose la porte ; partagé par tous les Teile d'un passage. → { tag, wochen } ; rien de lisible → erreur, jamais une porte vide. */
export const torLaden = (K) => K.einmal('bestaetigungsTor', async () => {
  const [{ planungRepository }, { tagFuerMontag }, { bestaetigungRepository }, W, { konfigWarten }] = await Promise.all([
    import('../../../../data/repositories/planung.js'), import('../../../zwillingRegler/stundenKetteLaden.js'), import('../../../bestaetigung/repository.js'), import('../../../../lib/woche.js'), import('../../../../data/backendFlag.js')])
  await konfigWarten()   // les clés disent où l'app range ses données : avant toute lecture
  const wochen = await planungRepository.listWeeks()
  if (!Array.isArray(wochen)) throw new Error('Wochen des Plans nicht gelesen')
  const tag = tagFuerMontag(K.montag), { conf2 } = await bestaetigungRepository.list(tag)
  if (W.bestaetigungsTorLesen() == null) throw new Error('Bestätigungen nicht gelesen')
  const antworten = {}; for (const p of Object.values(conf2 || {})) for (const s of Object.values((p && p.schichten) || {})) if (s && s.st) antworten[s.st] = (antworten[s.st] || 0) + 1
  K.torSpur = kurzSpur(W.bestaetigungsTorLesen())
  return { tag: wochen.includes(tag) ? tag : null, wochen, antworten, spur: K.torSpur }
})
/** « Durchgeführt » se juge dans toute l'app par un état que l'App pose à son démarrage. Dans le Worker, personne ne le posait avant la fin du premier
 *  passage : le Leitstand l'attendait 11 s, puis rendait un plan vide (lib/lesungVollstaendig1222.js), et un compte sans lecture gardée ne voyait pas
 *  la ville (23.12., Fuhrpark). Lu ici, en même temps que le reste. Lecture tombée ou sans valeur : rien n'est posé (« nicht gelesen » n'est pas 0). */
export const durchLaden = (K) => K.einmal('durchfuehrungsStand', async () => {
  const [SG, W] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/woche.js')])
  const { wert, gefallen } = await SG.sGetStand('state:durchfuehrung', null)
  const da = !gefallen && !!wert && typeof wert === 'object'; if (da) W.setDurchfuehrung(wert)
  return da
})
/** L'empreinte courte d'un état (FNV-1a) : change dès qu'un caractère change ; ne se relit pas. */
export const kurzSpur = (o) => { const s = JSON.stringify(o) || ''; let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return s.length + ':' + (h >>> 0).toString(36) }
export const teil = {
  name: 'woche', braucht: [], liefert: ['WOCHE'],
  tabellen: ['plan_wochen', 'schicht_bestaetigungen', 'app_state#plan:index', 'app_state#state:conf', 'app_state#state:conf2', 'app_state#state:wa'],
  // tag : la semaine de l'app (« 21.12-27.12.26 »), null si elle n'est pas encore planifiée ; wochen : combien l'app en connaît ;
  // antworten : les réponses de la semaine telles qu'elles sont rangées ({ bestaetigt: 49, abgelehnt: 1 }), avant toute règle (malade, plan changé) : pas un chiffre à montrer ; spur : change dès qu'une réponse change
  async rechne(K) { const { tag, wochen, antworten, spur } = await torLaden(K); return { WOCHE: { tag, kw: K.kw, montag: K.montag, wochen: wochen.length, antworten, spur, bestaetigungGelesen: true } } },
}
