// ============================================================
//  Hooks Schwarzes Brett (Anschläge) — TanStack Query + Broadcast temps réel.
//  useAnschlaege : lecture filtrée par lecteur + accusés + actions.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { subscribeBroadcast } from "../../data/broadcast.js";
import {
  anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_TOPIC,
} from "./repository.js";
import {
  anschlaegeFuer, alleAnschlaege, leserTokens, leserId as leserIdOf,
  hatGueltigGelesen, lesungenBilanz, ungeleseneAnzahl, anschlagEmpfaenger, anschlagZiel,
  offeneLeser, dispoGelesenAnzahl,
} from "./logic.js";
import { notificationsRepository } from "../notifications/repository.js";
import { anschlagNotif } from "../notifications/ereignisse.js";

// ------------------------------------------------------------
//  05.09.2026 — S62 · LA RELANCE PART À L'ADRESSE DU PORTEUR, PAS À UNE
//  ADRESSE RECOMPOSÉE.
//
//  Le geste ③ collait « ma: » devant l'id de chaque personne ouverte. Tant que
//  `offeneLeser` ne rendait que des ouvriers, c'était juste ; dès qu'il nomme
//  aussi les profils de bureau (logic.js, `leserAdresse`), c'était FAUX deux
//  fois — une cloche adressée à `ma:einsatzleiter`, qui n'atteint personne, et
//  un `ziel` d'ouvrier posé sur un lecteur de bureau.
//
//  L'adresse et l'écran d'arrivée viennent donc de `anschlagNotif`, la MÊME
//  fabrique que la publication : un ouvrier lit ses Aushänge dans son onglet
//  « Chat », un profil de bureau dans son écran « Mitteilungen ». Deux
//  fabriques de cible finissent toujours par diverger — et c'est alors la
//  cloche qui survit à son écran.
//
//  Pure et exportée pour être MESURÉE : un hook ne se joue pas au banc.
// ------------------------------------------------------------
/** Les cloches d'un rappel « Lesebestätigung fehlt » — une par porteur encore
 *  ouvert, à SON adresse et vers SON écran. L'id est déterministe par annonce
 *  × destinataire : un second rappel REMPLACE le premier au lieu d'empiler
 *  deux avis identiques. */
export function erinnerungNotifs(anschlag, offen = []) {
  const id = (anschlag && anschlag.id) || "";
  return (offen || []).filter((p) => p && p.an).map((p) => ({
    ...anschlagNotif(p.an, anschlag || {}),
    typ: "anschlag_erinnerung",
    id: "anschlag_erinnerung:" + id + ":" + p.an,
    prioritaet: "wichtig",
    titel: "Lesebestätigung fehlt",
    text: (anschlag && anschlag.titel) || "",
  }));
}

/**
 * @param leser   { istDispo, drole, istSakra, id, name } — descripteur du lecteur.
 * @param opts    { verwalten: bool } — vue gestion (voit TOUTES les annonces).
 */
export function useAnschlaege(leser = {}, { verwalten = false, empfaengerQuellen = null } = {}) {
  const storeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = useQuery({ meta: { lesefehler: "Aushang-Lesungen" }, queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });

  // Temps réel : une annonce créée/lue ailleurs rafraîchit les deux stores.
  useEffect(() => subscribeBroadcast(ANSCHLAEGE_TOPIC, [ANSCHLAEGE_QK, LESUNGEN_QK]), []);

  const tokens = useMemo(
    () => leserTokens({ istDispo: !!leser.istDispo, drole: leser.drole, istSakra: !!leser.istSakra }),
    [leser.istDispo, leser.drole, leser.istSakra]
  );
  const mId = leserIdOf(leser);
  // R3.3 · Signatur je Person : on SIGNE sous `mId`, on reconnaît aussi les
  // anciennes clés de la même personne (`leser.frueher`, voir `dispoLeser`).
  const frueherKey = Array.isArray(leser.frueher) ? leser.frueher.join("|") : "";
  const mKeys = useMemo(() => [mId, ...(frueherKey ? frueherKey.split("|") : [])].filter(Boolean), [mId, frueherKey]);

  // Vue gestion = toutes les annonces ; vue lecteur = filtrées par Zielgruppe/validité.
  const liste = useMemo(
    () => (verwalten ? alleAnschlaege(storeQ.data) : anschlaegeFuer(storeQ.data, tokens)),
    [storeQ.data, tokens, verwalten]
  );
  const lesungen = useMemo(() => lesQ.data || {}, [lesQ.data]);
  const ungelesen = useMemo(() => ungeleseneAnzahl(liste, lesungen, mKeys), [liste, lesungen, mKeys]);

  const ref = useRef({});
  // 12.08 — LA LISTE DE DESTINATAIRES POUVAIT VIEILLIR DANS LE `ref`.
  //
  // Ce ref existe pour qu'`erstellen` lise TOUJOURS l'état courant sans se
  // recréer. Mais il ne se rafraîchissait que sur `[leser, mId]`, alors qu'il
  // mémorise AUSSI `empfaengerQuellen` — reconstruit à chaque rendu dans
  // App.jsx à partir de `data.stammdaten.mitarbeiter`.
  //
  // Conséquence : publier une annonce prévenait les destinataires tels qu'ils
  // étaient au dernier changement de lecteur. Un Mitarbeiter embauché depuis
  // n'était pas prévenu, un parti l'était encore — sans que rien ne le dise.
  // Même famille que les n°53 et n°56 : une liste de destinataires qui cesse
  // d'être vraie, en silence.
  //
  // Pas de tableau de dépendances : « garder un ref à jour » veut dire à
  // CHAQUE rendu. Une liste partielle rouvrirait le même trou au premier
  // champ ajouté — le lint le dit, et il avait raison.
  useEffect(() => {
    ref.current = { leser, mId, empfaengerQuellen };
  });

  return useMemo(() => {
    const refetch = () => Promise.all([storeQ.refetch(), lesQ.refetch()]).then(() => {}, (e) => console.warn("[anschlaege] Auffrischung", e));
    return {
      laedt: storeQ.isLoading, fehler: !!storeQ.isError, erneut: storeQ.refetch,   // K1-FEHLERTEXTE-2 (G6) : eine gefallene Lesung ist keine leere Liste
      liste,
      lesungen,
      ungelesen,
      leserId: mId,
      // S72 — « lu » veut dire « lu DANS SA VERSION ACTUELLE » : la signature
      // posée avant le dernier changement de fond ne compte plus (elle reste,
      // elle date un fait — voir logic.js `lesungGueltig`). D'où l'annonce
      // passée à la place de son seul id : le verdict a besoin d'elle.
      anschlagVon: (id) => (liste || []).find((x) => x && x.id === id) || null,
      hatGelesen: (id) => hatGueltigGelesen((liste || []).find((x) => x && x.id === id), lesungen, mKeys),
      bilanz: (id, gesamt) => lesungenBilanz(lesungen, id, gesamt,
        (liste || []).find((x) => x && x.id === id) || null),
      erstellen: async (payload) => {
        const { leser: L, empfaengerQuellen: Q } = ref.current;
        // S72 — la porte relit la MEME matrice que l'écran, surcharges des
        // Stammdaten comprises : elles voyagent avec le lecteur.
        const r = await anschlaegeRepository.erstellen({
          ...payload, von: payload.von || L.name || "—", vonRolle: payload.vonRolle || L.drole || null,
          schreibRechte: (L && L.schreibRechte) || null,
        });
        // n°52 : l'annonce PRÉVIENT ceux qu'elle vise. Best-effort — un échec
        // de cloche ne doit jamais annuler une publication déjà écrite.
        try {
          // R16 A13 (02.09.2026, agents) — « l'Aushang publié arrivait à la
          // cloche sans son identité ». On lisait `r.id` ; `erstellen` rend
          // { store, anschlag } : la cible partait sans id, et une cloche sans
          // id s'EMPILE au lieu de remplacer (banc n°52 ⑬). La cible se bâtit
          // désormais sur l'annonce telle qu'écrite — voir anschlagZiel().
          const cible = anschlagZiel(payload, r);
          const adressen = anschlagEmpfaenger(cible, Q || {});
          if (adressen.length) {
            await notificationsRepository.sendeAlle(adressen.map((an) => anschlagNotif(an, cible)));
          }
        } catch (e) { console.warn("[anschlaege] Benachrichtigung", e); }
        await refetch();
        return r;
      },
      // 02.09.2026 — décision de Wilfrid, les 245 : le retrait d'un Aushang
      // écrit au Verlauf. Un journal qui dit « System » ne répond pas à la
      // question pour laquelle il existe ; on lui passe donc la personne qui
      // a cliqué, comme `erstellen` le fait déjà pour l'auteur.
      // 04.09.2026 — RÈGLE (1) : la boîte demande maintenant un MOTIF avant
      // d'effacer. Un motif qui s'arrête à l'écran n'est pas une trace : il
      // traverse la porte et devient la colonne `grund` du Verlauf (n°158).
      // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — cet adaptateur TRANSPORTE la
      // clef de l'envoi, il ne la fabrique pas : il est traverse a chaque
      // livraison, donc une clef frappee ici serait neuve a chaque clic et la
      // porte ne verrait jamais rien. Elle vient de l'ecran, qui l'a frappee
      // une fois.
      loeschen: async (id, grund, clientRequestId = null) => {
        const { leser: L } = ref.current;
        await anschlaegeRepository.loeschen({ id, grund: grund || null,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
          schreibRechte: (L && L.schreibRechte) || null, clientRequestId });
        await refetch();
      },
      alsGelesen: async (id) => {
        const { mId: id2 } = ref.current;
        if (!id2) return;
        await anschlaegeRepository.alsGelesen({ id, leserId: id2 });
        await refetch();
      },
      // ------------------------------------------------------------
      //  04.09.2026 — R7 · LES TROIS GESTES QUI MANQUAIENT AU BRETT.
      // ------------------------------------------------------------
      //  ① CORRIGER un avis SANS perdre les signatures : l'annonce garde son
      //  id, donc ses accusés ; ceux qui l'ont signée sont RE-PRÉVENUS, parce
      //  qu'ils ont signé un texte qui vient de changer. La cloche est
      //  best-effort — un avis corrigé et écrit ne se dé-écrit pas parce
      //  qu'une notification est tombée.
      aendern: async (id, felder, grund) => {
        const { leser: L, empfaengerQuellen: Q } = ref.current;
        const r = await anschlaegeRepository.aendern({
          ...felder, id, grund,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
          schreibRechte: (L && L.schreibRechte) || null,
        });
        try {
          const adressen = anschlagEmpfaenger(r.anschlag, Q || {});
          if (adressen.length) {
            await notificationsRepository.sendeAlle(adressen.map((an) => ({
              ...anschlagNotif(an, r.anschlag),
              id: "anschlag_geaendert:" + r.anschlag.id + ":" + an,
              prioritaet: "wichtig",
              titel: "Anschlag geändert",
              text: r.anschlag.titel || "",
            })));
          }
        } catch (e) { console.warn("[anschlaege] Änderungs-Benachrichtigung", e); }
        await refetch();
        return r;
      },
      //  ② RETIRER une signature posée par erreur (la sienne, ou celle qu'un
      //  gestionnaire doit corriger sur la fiche de quelqu'un).
      lesungZuruecknehmen: async (id, leserId, grund) => {
        const { leser: L, mId: id2 } = ref.current;
        const r = await anschlaegeRepository.lesungZuruecknehmen({
          id, leserId: leserId || id2, grund,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
        });
        await refetch();
        return r;
      },
      //  ③ RAPPELER nommément ceux qui n'ont pas signé (S62). Ce n'est pas
      //  une écriture sur l'Aushang : c'est une cloche, avec un id
      //  déterministe par personne et par annonce — un second rappel REMPLACE
      //  le premier au lieu d'empiler deux avis identiques.
      //  05.09.2026, S62 — et elle atteint LES DEUX populations que l'avis
      //  vise : les ouvriers et les profils de bureau. Le compte rendu au
      //  toast (« N Erinnerung gesendet ») est donc enfin celui du
      //  dénominateur « N ohne Lesebestätigung », et non sa moitié.
      erinnern: async (id) => {
        const { empfaengerQuellen: Q } = ref.current;
        const a = (liste || []).find((x) => x && x.id === id);
        if (!a) return { erinnert: 0 };
        const offen = offeneLeser(a, lesungen, Q || {});
        const notifs = erinnerungNotifs(a, offen);
        if (!notifs.length) return { erinnert: 0 };
        await notificationsRepository.sendeAlle(notifs);
        return { erinnert: notifs.length };
      },
      dispoGelesen: (id) => {
        const { empfaengerQuellen: Q } = ref.current;
        const a = (liste || []).find((x) => x && x.id === id);
        return a ? dispoGelesenAnzahl(a, lesungen, Q || {}) : 0;
      },
      offeneLeser: (id) => {
        const { empfaengerQuellen: Q } = ref.current;
        const a = (liste || []).find((x) => x && x.id === id);
        return a ? offeneLeser(a, lesungen, Q || {}) : [];
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liste, lesungen, ungelesen, mId, mKeys, storeQ.isLoading, storeQ.isError, storeQ.refetch]);
}
