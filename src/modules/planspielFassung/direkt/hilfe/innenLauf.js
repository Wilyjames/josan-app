// PLANSPIEL-FASSUNG, DIRECT : lire beaucoup d'intérieurs d'un coup (Teile bau et bs_alt ; utile à tout Teil qui appelle innenLesen en boucle).
//  · `buendel` : au plus `n` lectures à la fois, résultats dans l'ordre de la liste ; entre deux lectures, l'écran respire.
//  · `mitMeldungen` : les messages de la cloche de la personne connectée, ajoutés une fois aux sources. Sans eux, chaque maison dit « Signale: nicht gelesen ».
//  · `jeMerken` : les sources d'un lieu (Fuhrpark, Kraftstoff …) sont lues une fois par passage, même si dix lieux les demandent. À créer DANS
//    rechne() : gardé plus longtemps, le passage suivant montrerait les valeurs du précédent.
// Rien n'est écrit. Deux lectures simultanées de la même clé partagent déjà leur requête (src/supabase.js) : lire ensemble les réunit.

import { direktAn } from "../schalterDirekt.js"; import { liestGruppe } from "../lesesicht.js";
import { zeugeNeu, kopieFehler } from "../frisch.js";
import { leseAnsichten } from "../../../planspiel1215/host/serverSicht1223.js";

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
  wirtschaft: ({ heute, kosten = true }) => K.einmal(`wirtschaft:${kosten}`, async () => { try { return (await (await import("../../../planspiel1215/host/wirtschaftLesen1222.js")).wirtschaftLesen({ heute, kosten, gruppe: liestGruppe(K.wer ?? K.profil), gleich: (await merkVon(K)).gleich })) ?? null; } catch { return null; } }) }));

/** La cloche de la personne connectée, une fois par passage → [] | null. Trois lectures l'une après l'autre : le Teil « quellen » la demande dès le début, sans l'attendre. */
export const glockeLesen = (K, modul = () => import("../../../planspiel1215/host/innenMeldungen1220.js")) => K.einmal("glockeLesen", async () => {
  const M = await modul(), wer = M.innenMeldungenAn() ? M.sitzungsWer(K.profil) : null;
  return wer ? M.innenMeldungenLesen(wer, { porten: async () => ({ ...(await M.meldungenPortenLaden()), imCache: () => null }) }) : null;
});

/**
 * Les lectures de Baustelle et Mitarbeiter (W1, « plan envoyé »), demandées ensemble dès que la semaine est là, dans la mémoire du passage. La chaîne de
 * l'hôte les demandait l'une après l'autre : neuf allers-retours. Elle les trouve maintenant déjà en route. Mêmes portes, mêmes fonctions ; rien n'est
 * attendu ici, et un échec est redemandé par la chaîne, qui le dit.
 */
export const vorlesen = (K) => K.einmal("vorlesen", async () => {
  const [{ innenModellAn }, { W1_QUELLEN }, { planStandAn, PLAN_STAND_ORTE }, { ansichtenVon }, listen, listeBs, merk] = await Promise.all([import("../../../../lib/planspielInnenModell1222.js"), import("../../../planspiel1215/host/innenW1Lesen1222.js"), import("../../../planspiel1215/host/planStand1222.js"), import("../../../../lib/roles.js"), import("../../../planspiel1215/host/innenListen1220.js"), import("../../../planspiel1215/host/innenListenBaustelle1220.js"), merkVon(K)]);
  const { IQ, profil } = K, rechte = leseAnsichten(ansichtenVon(profil) || [], IQ), still = (p) => { Promise.resolve(p).catch(() => {}); };
  if (!IQ || !Array.isArray(IQ.weeks) || !["plan", "ln", "berichte", "projekte"].some((v) => rechte.includes(v))) return;
  // les listes que l'hôte ajoute ensuite, par ses propres fonctions : la fenêtre de lecture du passage ne renvoie pas la même requête une seconde fois
  still(listen.innenListenQuellen("mitarbeiter", IQ, { rechte, an: direktAn })); still(listeBs.innenListenBaustelle("baustelle", IQ, { rechte, an: direktAn }));
  const orte = ["baustelle", "mitarbeiter"];
  if (innenModellAn(direktAn)) for (const n of new Set(orte.flatMap((o) => W1_QUELLEN[o] || []))) if (typeof merk.w1[n] === "function" && !Array.isArray(IQ[n])) still(merk.w1[n](IQ, rechte, profil));
  if (planStandAn(direktAn) && rechte.includes("plan") && orte.some((o) => PLAN_STAND_ORTE.includes(o))) { still(merk.plan.faktDaten(IQ)); if (Array.isArray(IQ.mitarbeiter)) still(merk.plan.planVersand(IQ)); }
});

/**
 * Les sources avec `meldungen` : la même lecture que la cloche du bureau, pour le profil et le compte connectés, jamais pour quelqu'un d'autre
 * (le serveur filtre aussi). Relue à chaque passage : la mémoire de la cloche peut avoir un message de retard sur la sonnette qui nous réveille.
 * UN objet pour tout le passage (`quellenVon`), sinon `jeMerken` et `leseMerk` ne reconnaîtraient plus leurs sources. Clé éteinte ou lecture
 * tombée : `quellen` lui-même (« nicht gelesen », jamais « 0 Signale »).
 */
export async function mitMeldungen(K, quellen, { modul = () => import("../../../planspiel1215/host/innenMeldungen1220.js"), tot = glockeTot } = {}) {
  if (!quellen || typeof quellen !== "object" || Array.isArray(quellen) || quellen.meldungen !== undefined) return quellen;
  try {
    const m = await glockeLesen(K, modul);
    // la lecture est tombée et l'app rend sa copie : « Signale: nicht gelesen », jamais les messages d'hier
    if ((await tot()).length) return quellen;
    return Array.isArray(m) ? { ...quellen, meldungen: m } : quellen;
  } catch { return quellen; }
}
/** Les clés de la cloche dont la dernière lecture est tombée. */
export const glockeTot = async () => { const [{ leseFehlerListe }, { istGlocke }] = await Promise.all([import("../../../../lib/leseFehler.js"), import("./luecke.js")]); return leseFehlerListe().map((f) => String(f.key)).filter(istGlocke); };
/** IQ avec la cloche, une fois par passage pour tous les Teile. */
export const quellenVon = (K) => { const { IQ } = K; return K.einmal("quellenMitMeldungen", () => mitMeldungen(K, IQ)); };

/**
 * innenLesen avec la mémoire d'UN passage : (ref, { kw }) → la sortie de l'hôte.
 * `lesen.mitMeldungen(liste | null)` : le même lecteur, sur les MÊMES sources déjà lues, avec d'autres messages (Teil « glocke ») ; null = « nicht gelesen ».
 */
export async function innenLeser(K) {
  const [{ innenQuellenJe }, { innenModellAn }] = await Promise.all([import("../../../planspiel1215/host/innenQuellenJe.js"), import("../../../../lib/planspielInnenModell1222.js")]), merk = await merkVon(K);
  const jeLaden = jeMerken(innenQuellenJe, { modellAn: innenModellAn }), { I, Q, profil, heute, uhr } = K, IQ = await quellenVon(K);
  const leser = (quellen, laden) => (ref, { kw = null } = {}) => I.innenLesen(ref, { profil, heute, uhr, q: Q, quellen, kw, jeLaden: laden, merk, an: direktAn });
  return Object.assign(leser(IQ, jeLaden), {
    meldungen: Array.isArray(IQ && IQ.meldungen) ? IQ.meldungen : null,
    mitMeldungen(liste) {
      const mit = (q) => { const o = { ...q }; if (liste) o.meldungen = liste; else delete o.meldungen; return o; }, neu = mit(IQ);
      return leser(neu, async (d, basis, o) => (basis === neu ? mit(await jeLaden(d, IQ, o)) : jeLaden(d, basis, o)));
    },
  });
}
/**
 * Pour un Teil qui déclare `kopieSelbst: ['state:fuelreq']` : à créer AVANT ses lectures ; appelé après, il dit si les Tankanfragen sont tombées depuis le début du passage.
 * Les lecteurs des maisons le demandent déjà (host/innenQuellen1220.js#ohneLeseFehler) ; leur clé éteinte, ils ne demandent rien : le Teil échoue alors tout entier, comme avant.
 */
export const TANK = "state:fuelreq";
export function tankZeuge(K, { zeuge = zeugeNeu, an = null } = {}) {
  const Z = zeuge({ uhr: () => K.jetzt });
  return async () => {
    const weg = Z.selbst({ kopieSelbst: [TANK] }).length > 0; Z.halt();
    if (weg && !(an || (await import("../../../planspiel1215/host/innenQuellen1220.js")).quellen1220An)()) throw kopieFehler([TANK]);
    return weg;
  };
}
/** Un échec, en clair et court (jamais une pile, jamais une valeur). */
export const grundVon = (e) => String((e && e.message) || e || "nicht gelesen").slice(0, 150);
/** Rien que les Tankanfragen sont tombées, et les lecteurs des maisons le demandent eux-mêmes (leur clé est allumée) : sans lecture d'avant, ce qu'ils viennent de lire se montre, avec ce trou dit. */
export const tankSelbst = async (keys, { an = null } = {}) => keys.length > 0 && keys.every((k) => k === TANK) && (an || (await import("../../../planspiel1215/host/innenQuellen1220.js")).quellen1220An)();
