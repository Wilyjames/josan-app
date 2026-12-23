// PLANSPIEL-FASSUNG, DIRECT : lire beaucoup d'intérieurs d'un coup (Teile bau et bs_alt ; utile à tout Teil qui appelle innenLesen en boucle).
//  · `buendel` : au plus `n` lectures à la fois, résultats dans l'ordre de la liste ; entre deux lectures, l'écran respire.
//  · `jeMerken` : les sources d'un lieu (Fuhrpark, Kraftstoff …) sont lues une fois par passage, même si dix lieux les demandent. À créer DANS
//    rechne() : gardé plus longtemps, le passage suivant montrerait les valeurs du précédent.
// Rien n'est écrit. Deux lectures simultanées de la même clé partagent déjà leur requête (src/supabase.js) : lire ensemble les réunit.

/** Combien d'intérieurs à la fois : au-delà de 8 le gain est faible (mesuré), et l'app doit garder des requêtes pour ses propres écrans. */
export const GLEICHZEITIG = 8;
const luft = () => new Promise((r) => setTimeout(r, 0));

/** fn(x, i) pour chaque x, au plus `n` à la fois → les résultats, dans l'ordre. `fn` traite elle-même ses échecs. */
export async function buendel(liste, n, fn, { atmen = luft } = {}) {
  const aus = new Array(liste.length); let i = 0;
  const arbeiter = async () => { while (i < liste.length) { const j = i++; aus[j] = await fn(liste[j], j); if (atmen) await atmen(); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, liste.length)) }, arbeiter));
  return aus;
}

/** Une porte `jeLaden` pour innenLesen : la même lecture (lieu, vues, droits, bâtiment dessiné ou non) ne part qu'une fois par base. */
export function jeMerken(jeLaden, { modellAn }) {
  const merk = new WeakMap();
  return (domaene, basis, o = {}) => {
    if (!basis || typeof basis !== "object") return jeLaden(domaene, basis, o);
    if (!merk.has(basis)) merk.set(basis, new Map());
    const m = merk.get(basis), k = JSON.stringify([domaene, (o.mod && o.mod.ANSICHTEN) || null, o.rechte || null, o.profil || null, modellAn(o.an)]);
    if (!m.has(k)) m.set(k, jeLaden(domaene, basis, o));
    return m.get(k);
  };
}

/** La mémoire de lecture de CE passage, une pour tous les Teile ; le suivant repart de zéro (un contexte neuf). */
export const merkVon = (K) => K.einmal("leseMerk", async () => (await import("../../../planspiel1215/host/leseMerk1223.js")).leseMerkNeu({
  // sous le même nom que `wirtschaft`, `kosten` et `kern` : un seul bilan par passage, qui n'arrête personne s'il tombe
  wirtschaft: ({ heute, kosten = true }) => K.einmal(`wirtschaft:${kosten}`, async () => { try { return (await (await import("../../../planspiel1215/host/wirtschaftLesen1222.js")).wirtschaftLesen({ heute, kosten })) ?? null; } catch { return null; } }) }));

/** innenLesen avec la mémoire d'UN passage : (ref, { kw }) → la sortie de l'hôte. */
export async function innenLeser(K) {
  const [{ innenQuellenJe }, { innenModellAn }] = await Promise.all([import("../../../planspiel1215/host/innenQuellenJe.js"), import("../../../../lib/planspielInnenModell1222.js")]), merk = await merkVon(K);
  const jeLaden = jeMerken(innenQuellenJe, { modellAn: innenModellAn }), { I, Q, IQ } = K;
  return (ref, { kw = null } = {}) => I.innenLesen(ref, { profil: K.profil, heute: K.heute, q: Q, quellen: IQ, kw, jeLaden, merk });
}
/** Un échec, en clair et court (jamais une pile, jamais une valeur). */
export const grundVon = (e) => String((e && e.message) || e || "nicht gelesen").slice(0, 150);
