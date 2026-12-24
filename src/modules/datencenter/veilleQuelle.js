// ============================================================
//  K3 · 01.10.2026 : LA SOURCE DE LA VEILLE, POUR LE MONDE DE LA FILE.
//
//  Le crochet que l'écran qui bâtit le monde de la file (cockpits) appelle
//  pour fournir `dokumentAuffaelligkeiten` à la règle `dokument_auffaelligkeit`.
//  Il lit les mêmes magasins que le Datencenter (mêmes clés de requête : le
//  cache est partagé), passe la lecture commune avec la passerelle du
//  registre, puis la veille pure.
//
//  TROIS ÉTATS : `undefined` tant que la lecture n'a pas répondu (la fabrique
//  du monde n'écrit pas la source, la file dit « nicht gemessen ») ; `[]`
//  quand la veille a regardé et ne trouve rien ; une liste sinon.
//
//  LES INDEX DE CIBLE : seulement ceux que la lecture porte EN ENTIER (les
//  personnes de l'effectif, les véhicules du Fuhrpark). Les Kästen, Schichten
//  et AKTE ne sont pas lus en entier ici (le plan chargé ne couvre que
//  quelques semaines) : la veille ne juge donc pas leurs Zeiger, et le dit
//  (`stand.zielIndex`), plutôt que de crier « introuvable » sur une semaine
//  simplement non chargée.
// ============================================================
// La MEME clef que le hook du Datencenter : son invalidation ciblee (hooks.js,
// `useQuellenSynchron`) vaut donc aussi pour la veille, sans attendre le balayage.
import { QUELLEN_QK } from "./hooks.js";
import { useSpaeter } from "../../lib/start1223/spaeter.js";
import { useQuery } from "@tanstack/react-query"; import { berlinTag } from "../../lib/dates.js";
import { datencenterRepository } from "./repository.js";
import { registerRepository } from "./registerRepository.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { veille, auffaelligkeitenQuelle } from "../../lib/dokument/veille.js";

/** Pur : la source, à partir de ce qui a été lu (banc et crochet). */
export function auffaelligkeitenAusQuellen({ quellen = null, register = null, zeiger = null, weeks = [] } = {}) {
  if (!quellen || !Array.isArray(register) || !Array.isArray(zeiger)) return undefined;
  const { eintraege, stand } = leseDatencenter({ quellen, weeks: Array.isArray(weeks) ? weeks : [], register, zeiger });
  if (!stand || !Array.isArray(stand.fehlendeQuellen) || stand.fehlendeQuellen.length) return undefined;
  const fz = quellen.fuhrpark && Array.isArray(quellen.fuhrpark.fahrzeuge) ? quellen.fuhrpark.fahrzeuge : null;
  const objekte = {
    person: Array.isArray(quellen.mitarbeiter) ? new Set(quellen.mitarbeiter.map((m) => String(m.id))) : undefined,
    fahrzeug: fz ? new Set(fz.map((f) => String(f.id))) : undefined,
  };
  return auffaelligkeitenQuelle(veille(eintraege, { objekte, ausgangsdokumente: Array.isArray(quellen.ausgangsdokumente) ? quellen.ausgangsdokumente : null, heute: berlinTag(new Date()) }));
}

/** Pur : la veille COMPLÈTE (art, wurzeln, werte, vorschlag) sur la lecture que le
 *  Datencenter a déjà faite — pour l'AFFICHER, là où `auffaelligkeitenQuelle`
 *  n'en garde que la file. `null` tant qu'une source n'est pas lue : la veille
 *  ne dit « rien trouvé » que sur ce qu'elle a lu. */
export function veilleAusLesung({ eintraege = null, stand = null, quellen = null } = {}) {
  if (!Array.isArray(eintraege) || !quellen) return null;
  if (!stand || !Array.isArray(stand.fehlendeQuellen) || stand.fehlendeQuellen.length) return null;
  const fz = quellen.fuhrpark && Array.isArray(quellen.fuhrpark.fahrzeuge) ? quellen.fuhrpark.fahrzeuge : null;
  const objekte = {
    person: Array.isArray(quellen.mitarbeiter) ? new Set(quellen.mitarbeiter.map((m) => String(m.id))) : undefined,
    fahrzeug: fz ? new Set(fz.map((f) => String(f.id))) : undefined,
  };
  const erg = veille(eintraege, { objekte, ausgangsdokumente: Array.isArray(quellen.ausgangsdokumente) ? quellen.ausgangsdokumente : null, heute: berlinTag(new Date()) });
  return Array.isArray(erg.anomalien) ? erg : null;
}

/** Le crochet du cockpit. */
export function useDokumentAuffaelligkeiten(weeks = [], { aktiv = true } = {}) {   // 11.11 rev (086 P086-1, TRANCHÉ voie 1) : la coque peut la MESURER pour les profils qui en ont besoin (`aktiv`) ; sans eux, aucune lecture
  const q = useQuery({ queryKey: QUELLEN_QK, queryFn: () => datencenterRepository.quellen(), enabled: !!aktiv });
  const r = useQuery({ queryKey: ["dokumentregister"], queryFn: () => registerRepository.liste(), enabled: !!aktiv });
  const z = useQuery({ queryKey: ["dokumentregister", "zeiger"], queryFn: () => registerRepository.zeiger(), enabled: !!aktiv });
  return useSpaeter(() => auffaelligkeitenAusQuellen({ quellen: q.data, register: r.data, zeiger: z.data, weeks }),
    [q.data, r.data, z.data, weeks], { bereit: !!(weeks && weeks.length && q.data) });
}
