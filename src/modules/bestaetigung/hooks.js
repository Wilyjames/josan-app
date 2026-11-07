// ============================================================
//  Hook Bestätigung — TanStack Query autour du repository.
//  Deux usages :
//    · MA   : useBestaetigung(week, name, { onLegacy }) — statuts + actions.
//             onLegacy(alleGruen) est appelé APRÈS chaque action avec la
//             projection v1 (state:conf) recalculée : le composant hôte
//             (vue MA legacy) pose/retire l'entrée via son setConf — la clé
//             v1 garde ainsi son unique écrivain historique.
//    · Dispo: useBestaetigung(week) — lecture seule (couleurs Wochenboard,
//             bilan « règle verte »).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { bestaetigungRepository, rueckRepository } from "./repository.js";
// §14.1 — l'écran n'écrit plus : il COMMANDE. Les règles (qui a le droit,
// ce que le métier interdit, ce que l'acte entraîne, ce qu'il faut
// rafraîchir) vivent dans la commande, une fois, pour tous ses appelants.
import { schichtBestaetigen, antwortProjektion, wocheNachZellenBestaetigen } from "./befehle.js";
import { unbestaetigteZeilen } from "./rueck.js";
import { wochenplanListe, wochenplanBestaetigen } from "./wochenplanBestaetigen.js";
import {
  wochenStatus, legacyProjektion, offeneVon, geaenderteVon, abgelehnteVon,
  wochenBilanz, farbeFuer, sKey, schnappschuss,
  neueSeitBestaetigung, nichtBestaetigbareTage, optimistischeAntwort,
} from "./logic.js";

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S096-7 — DEUX LISTES LISAIENT L'HEURE, ET RIEN NE
//  LES RECALCULAIT QUAND ELLE PASSAIT.
//
//  `faelligeVon` et `nichtBestaetigbareTage` prennent `new Date()` par défaut :
//  elles décident si la Schicht est déjà terminée, donc si le Mitarbeiter peut
//  encore la confirmer lui-même. Le `useMemo` qui les appelle ne dépendait que
//  de `tag`, `statusMap`, `isLoading` et `name` : une fois l'heure de fin
//  passée, l'écran gardait son compteur et son bouton jusqu'au prochain
//  refetch. La porte, elle, rejuge avec la même règle (`befehle.js`) — l'écran
//  promettait donc un geste que le magasin refuse.
//
//  Un battement d'une minute suffit : c'est la finesse de la règle (une heure
//  de fin s'écrit en minutes), et il ne réveille qu'un recalcul pur.
// ------------------------------------------------------------
// 16.10.2026 · BUGS-947 (apres-train) — EXPORTE, parce que le meme defaut
// vivait encore dans `UnbestaetigtBoard`. Un second batteur copie aurait
// donne deux horloges a un seul ecran : celui-ci est le seul.
export function useMinutenTakt() {
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60000));
  useEffect(() => {
    const id = setInterval(() => setMinute(Math.floor(Date.now() / 60000)), 60000);
    return () => clearInterval(id);
  }, []);
  return minute;
}

export function useBestaetigung(week, name, { onLegacy, ausser = null, maId = null } = {}) {
  const tag = (week && week.tag) || null;
  // LAUF 4 · ma-erreichbarkeit · M3 (décision de la coordination, 06.11) — QUI
  // est la session : son maId d'abord (cellule au nom divergent, homonymes), le
  // nom en repli. La CLÉ de conf2 reste celle de la CELLULE (wKey(tag, e.name)) :
  // Dispo, Lohn, rappels D4 et droits-fuites la lisent déjà ainsi.
  const wer = name && maId ? { name, maId } : name;
  const minute = useMinutenTakt();
  const q = useQuery({
    queryKey: ["bestaetigung", tag || "?"],
    queryFn: () => bestaetigungRepository.list(tag),
    enabled: !!tag,
  });
  const daten = q.data || { conf: {}, conf2: {} };

  // onLegacy capture le state legacy (conf) de l'hôte : toujours la version
  // du DERNIER rendu, même si le useMemo ci-dessous n'est pas recréé.
  const onLegacyRef = useRef(onLegacy);
  useEffect(() => { onLegacyRef.current = onLegacy; });
  // 04.11.2026 · AUD-D06-G2-007 — une Schicht couverte par une absence ACCORDÉE
  // (Urlaub, Krank) n'est plus « fällig » : « 1 Schicht wartet auf deine
  // Bestätigung » ne se dit pas à un homme en congé. `ausser(e)` vient de
  // l'écran (le jour d'absence qu'il montre déjà).
  //  `ausser` (AUD-D06-G2-007) : appliqué par wochenplanListe, juge du bouton ET du clic (hotfix 06.11 b).

  const statusMap = useMemo(
    () => wochenStatus(week, daten.conf, daten.conf2),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week, q.data]
  );

  return useMemo(() => {
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag || "?"] });

    const antworten = async (e, status, grund) => {
      // La règle « après la fin de la Schicht, le MA ne se confirme plus
      // lui-même » n'est plus ici : elle est dans la commande, où elle vaut
      // aussi pour tout autre appelant.
      // R34 · B4 — le clic se voit avant la réponse du magasin ; un refus de
      // la porte remet l'écran exactement comme il était.
      const qk = ["bestaetigung", tag || "?"];
      const vorher = queryClient.getQueryData(qk);
      if (vorher) queryClient.setQueryData(qk, optimistischeAntwort(vorher, week, e, status, grund || null));
      let auswirkungen;
      try {
        ({ auswirkungen } = await schichtBestaetigen({
          week, einsatz: e, name: e.name, status, grund: grund || null }));
      } catch (err) {
        if (vorher) queryClient.setQueryData(qk, vorher);
        throw err;
      }
      // La projection v1 vient des IMPACTS de la commande — plus de seconde
      // lecture du magasin. Tour 3 (R6) : sous le nom de la CELLULE (befehle.js).
      const projektion = antwortProjektion(auswirkungen, e);
      if (onLegacyRef.current && projektion) onLegacyRef.current(...projektion);
      refresh();
    };

    // 06.11.2026 · ORDRE DE WILFRID — « Wochenplan bestätigen » : un bouton,
    // et après un update il ne confirme QUE l'update (wochenplanBestaetigen.js).
    const wocheBestaetigen = async () => {
      if (!name || !tag) return 0;
      // Le même juge que le compteur du bouton : sans ça la barre annonce (2)
      // et l'acte n'en confirme aucune. B.t25 (union train 25) : le juge du
      // hotfix 06.11 (wochenplanListe), sur `wer` (M3 : maId d'abord).
      const liste = wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 });
      if (!liste.faellige.length && !liste.aktualisiert.length) return 0;
      const n = await wochenplanBestaetigen({ liste,
        // M3 : une écriture par nom de CELLULE — chacune sous sa clé conf2.
        woche: (faellige) => wocheNachZellenBestaetigen({ week, maId,
          eigene: faellige
            // 477 : l'identifiant effectif voyage, pour solder les cloches.
            .map((e) => ({ name: e.name, schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: e.maId || null })),
          beiProjektion: (gruen, zelle) => onLegacyRef.current && onLegacyRef.current(gruen, zelle) }),
        // 06.11 (hotfix Schicht) : SEULEMENT l'update — chaque Schicht « geändert »
        // encore répondable passe par la porte de la carte, sous le nom de SA cellule.
        einzeln: async (e) => {
          const { auswirkungen } = await schichtBestaetigen({ week, einsatz: e, name: e.name, status: "bestaetigt", grund: null });
          const projektion = antwortProjektion(auswirkungen, e);
          if (onLegacyRef.current && projektion) onLegacyRef.current(...projektion);
        } });
      if (!n) return 0;
      refresh();
      return n;
    };

    return {
      laedt: q.isLoading,
      statusMap,
      conf2: daten.conf2,
      statusVon: (e) => statusMap.get(e.id) || { st: "offen" },
      farbeVonId: (id) => { const s = statusMap.get(id); return s ? farbeFuer(s.st) : null; },
      // §3.4 — ce qui est arrivé APRÈS « Ganze Woche bestätigen ».
      neueSeit: (wen) => neueSeitBestaetigung(week, wen || wer, daten.conf2, statusMap),
      offene: name ? offeneVon(week, wer, statusMap) : [],
      // TEST 27 — ce que le clic confirmera vraiment, et les jours qu'il ne
      // peut pas confirmer. Le hook rend l'INDEX du jour (`tag`) et le motif ;
      // c'est l'écran qui les nomme via son DAYS traduit — le hook reste sans
      // i18n, et la langue peut changer sans invalider ce useMemo.
      faellige: name ? wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 }).faellige : [],   // hotfix 06.11 b) : le juge du clic ; M3 : `wer`
      nichtBestaetigbar: name ? nichtBestaetigbareTage(week, wer, statusMap) : [],
      geaenderte: name ? geaenderteVon(week, wer, statusMap) : [],
      abgelehnte: name ? abgelehnteVon(week, wer, statusMap) : [],
      alleGruen: name ? legacyProjektion(week, wer, statusMap) : false,
      bilanz: wochenBilanz(week, statusMap),
      antworten, wocheBestaetigen, refresh,
    };
    // tag + statusMap résument week/données ; onLegacy est stable côté appelant.
    // `minute` (S096-7) : `faellige` et `nichtBestaetigbar` lisent l'heure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, statusMap, q.isLoading, name, maId, minute]);
}

// ============================================================
//  useUnbestaetigt — board Einsatzplaner « Wer hat nicht bestätigt »
//  + file de validation des retours WhatsApp + planungs_faelle.
//  Sert aussi le badge du header Dispo (MA en attente + retours offen).
// ============================================================
export function useUnbestaetigt(week, { waState } = {}) {
  const tag = (week && week.tag) || null;
  const best = useBestaetigung(week); // tri-état lecture seule (couleurs & statuts)
  const q = useQuery({
    queryKey: ["unbestaetigt", tag || "?"],
    queryFn: () => rueckRepository.uebersicht(tag),
    enabled: !!tag,
  });
  const daten = q.data || { rueck: [], faelle: [], erinnerungen: {} };

  const zeilen = useMemo(
    () => unbestaetigteZeilen(week, best.statusMap, { waState: waState || {}, erinnerungen: daten.erinnerungen }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week, best.statusMap, q.data, waState]
  );

  return useMemo(() => {
    const refresh = () => Promise.all([   // SIM5 (revue O4 ⑥) : attendable — le bouton ne se rouvre qu'après la relecture
      queryClient.invalidateQueries({ queryKey: ["unbestaetigt", tag || "?"] }),
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag || "?"] }),
    ]);
    const offeneRueck = daten.rueck.filter((r) => r.st === "offen");
    const offeneFaelle = daten.faelle.filter((f) => f.status === "offen");
    return {
      laedt: q.isLoading || best.laedt,
      zeilen,                       // MA en attente (offen/pendeln/geändert)
      rueck: daten.rueck, offeneRueck,
      faelle: daten.faelle, offeneFaelle,
      statusMap: best.statusMap,
      // §3.4 — la Disposition doit distinguer « il ne répond pas » de « on
      // vient de lui ajouter une Schicht après qu'il a confirmé sa semaine ».
      neueSeit: best.neueSeit,
      badge: zeilen.length + offeneRueck.length + offeneFaelle.length,
      refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, zeilen, q.data, q.isLoading, best.laedt, best.statusMap]);
}
