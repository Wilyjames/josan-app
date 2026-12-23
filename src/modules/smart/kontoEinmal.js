// ============================================================
//  S5-LAGE · 23.12.2026 — LES CINQ LISTES DU COMPTE EN UNE LECTURE.
//
//  MESURÉ : à l'ouverture, `josan_gedaechtnis_lesen` partait 3 fois et `smart_konto_lesen` 2 fois,
//  et encore autant après chaque minute (9 et 6 en trois passages).
//
//  `kontoEinmal` se met devant la porte du serveur des deux magasins (CH3 et G8) sans changer leurs
//  règles : la première liste demandée fait partir `josan_konto_lesen` (migration 20261223360000),
//  les autres prennent leur part de la même réponse. CHAQUE PART SERT UNE SEULE FOIS : une relecture
//  après un conflit d'écriture repart au serveur et lit du frais, jamais une réponse déjà utilisée.
//  Fonction absente du serveur, ou liste absente de la réponse : la lecture d'hier, liste par liste.
//  Clé josan:zwilling_eins_1223 ; éteinte, la porte d'hier telle quelle.
// ============================================================
const LESEN = new Set(["smart_konto_lesen", "josan_gedaechtnis_lesen"]);
export const KONTO_EINMAL_RPC = "josan_konto_lesen";
/** Au-delà, une réponse gardée n'est plus fraîche. */
export const KONTO_EINMAL_MS = 5000;
const FEHLT = new Set(["PGRST202", "42883"]);

/** `vorab(id)` : la même réponse déjà venue avec la première lecture de la Lage (lageErste.js), ou null. */
export function kontoEinmal({ rpc, konto, an, vorab = null, uhr = () => Date.now() }) {
  let lauf = null;      // { id, t, p, weg:Set } : la lecture en vol ou fraîche
  let ohne = false;     // la fonction n'est pas posée sur ce serveur
  return async function tuer(name, args) {
    const art = args && args.p_art;
    if (!LESEN.has(name) || !art || ohne || an() !== true) return rpc(name, args);
    const id = await konto();
    if (!id) return rpc(name, args);
    if (!lauf || lauf.id !== id || lauf.weg.has(art) || uhr() - lauf.t > KONTO_EINMAL_MS) {
      lauf = { id, t: uhr(), p: (async () => (vorab && await vorab(id)) || rpc(KONTO_EINMAL_RPC, {}))(), weg: new Set() };
    }
    lauf.weg.add(art);
    let alles;
    try { alles = await lauf.p; }
    catch (e) {
      if (!(e && FEHLT.has(e.code))) throw e;
      ohne = true;
      return rpc(name, args);
    }
    const teil = alles && typeof alles === "object" ? alles[art] : null;
    return teil && Array.isArray(teil.wert) ? teil : rpc(name, args);
  };
}
