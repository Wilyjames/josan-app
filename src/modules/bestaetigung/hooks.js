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
import { queryClient } from "../../data/queryClient.js"; import { zusagenMelden } from "../../components/loesen/zusagenStand.js";
import { bestaetigungRepository, rueckRepository, CONF_KEY, CONF2_KEY } from "./repository.js"; import { useLeseFehler } from "../../lib/leseFehlerHook.js"; import { antwortenUngelesen } from "../../lib/antwortenUngelesen.js";
// §14.1 — l'écran n'écrit plus : il COMMANDE. Les règles (qui a le droit,
// ce que le métier interdit, ce que l'acte entraîne, ce qu'il faut
// rafraîchir) vivent dans la commande, une fois, pour tous ses appelants.
import { schichtBestaetigen, wocheBestaetigen as wocheBefehl, projektionAus, antwortProjektion, wocheNachZellenBestaetigen } from "./befehle.js"; import { maeClientAn } from "./maeClient.js";   // D5 (39) : sous mae:client, une écriture par nom de CELLULE (M3)
import { unbestaetigteZeilen, faelleZuTun } from "./rueck.js"; import { geltendeAntworten } from "../../lib/planung/absageImPlan1223.js"; import { nichtAntretenPruefer } from "../abwesenheit/trittAn1224.js"; import { usePersonenLage } from "../abwesenheit/usePersonenLage1224.js"; import { personenLageAbonnieren } from "../abwesenheit/trittAn1224.js"; import { weekEinsaetze } from "../../lib/woche.js"; import { bestaetigungVersionDeponieren, BESTAETIGUNG_VERSION_SCHLUESSEL } from "../v2/quellen/bestaetigungVersion.js"; import { schalterAn as bvSchalterAn } from "../../lib/schalterKarte.js";   // A15 (QUELLEN) : fix:bestaetigung_version_1219, AUS = rien déposé
import { wochenplanListe, wochenplanBestaetigen } from "./wochenplanBestaetigen.js"; import { antwortGehalten, kollisionGehaltenAn, wocheGehalten } from "./kollisionGehalten.js";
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
  useEffect(() => personenLageAbonnieren(() => setMinute((m) => (m === Math.floor(m) ? m + 0.5 : Math.floor(m)))), []); return minute;   // JUMEAU-1 24.12. : les absences arrivent = un battement
}

/** D5 (39) · LAUF 4 · M3 — QUI est la session : sous mae:client, son maId d'abord ({ name, maId }) ;
 *  AUS (ou sans maId), EXACTEMENT `name` — même valeur, même type que le 38 (banc d5-wer-unter-aus). */
export function werFuer(name, maId) { return name && maId && maeClientAn() ? { name, maId } : name; }

export function useBestaetigung(week, name, { onLegacy, ausser = null, maId = null } = {}) {
  const tag = (week && week.tag) || null;
  // LAUF 4 · ma-erreichbarkeit · M3 (décision de la coordination, 06.11) — QUI
  // est la session : son maId d'abord (cellule au nom divergent, homonymes), le
  // nom en repli. La CLÉ de conf2 reste celle de la CELLULE (wKey(tag, e.name)) :
  // Dispo, Lohn, rappels D4 et droits-fuites la lisent déjà ainsi.
  const wer = werFuer(name, maId);   // D5 : AUS → le nom seul, comme au 38
  const minute = useMinutenTakt();   // JUMEAU-1 24.12. : la Bilanz lit les absences ; arrivées après le plan (battement ci-dessus), elle se recompte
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
  const ausserSig = typeof ausser === "function" && week ? weekEinsaetze(week).filter((e) => { try { return !!ausser(e); } catch { return false; } }).map((e) => e.id).join("|") : "";   // rev 11.11 (D6)

  const statusMap = useMemo(
    () => bestaetigungVersionDeponieren(wochenStatus(week, daten.conf, daten.conf2), bvSchalterAn(BESTAETIGUNG_VERSION_SCHLUESSEL)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week, q.data]
  );

  return useMemo(() => {
    const refresh = () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag || "?"] }),
      queryClient.invalidateQueries({ queryKey: ["zwilling", "verhalten", "conf2"] }),   // rouge-t4 (13.12) : l'image du risque (fix 5, useBestaetigungRisiko) relit les réponses tout de suite ; clé AUS : requête inactive, sans effet (hier : —)
    ]).then(([r]) => r);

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
        if (vorher && !(kollisionGehaltenAn() && antwortGehalten(err, week, e, status))) queryClient.setQueryData(qk, vorher);   // n°72 : sous bestaetigung:kollision_gehalten_1121 (AUS), la réponse GARDÉE en file reste affichée
        throw err;
      }
      // La projection v1 vient des IMPACTS de la commande — plus de seconde
      // lecture du magasin. Tour 3 (R6) : sous le nom de la CELLULE (befehle.js).
      const projektion = antwortProjektion(auswirkungen, e);
      if (onLegacyRef.current && projektion) onLegacyRef.current(...(maeClientAn() ? projektion : [projektion[0]]));   // D5 : AUS → la projection seule, comme au 38
      refresh();
    };

    // 06.11.2026 · ORDRE DE PROPRIETAIRE — « Wochenplan bestätigen » : un bouton,
    // et après un update il ne confirme QUE l'update (wochenplanBestaetigen.js).
    const wocheBestaetigen = async () => {
      if (!name || !tag) return 0;
      // Le même juge que le compteur du bouton : sans ça la barre annonce (2)
      // et l'acte n'en confirme aucune.
      const liste = wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 });   // D5 : `wer` = le nom seul sous AUS
      if (!liste.faellige.length && !liste.aktualisiert.length) return 0;
      // M1.ba-10 (11.11.2026) : comme `antworten` (R34 · B4), le clic se voit avant la réponse du magasin —
      // sans cela l'écran restait « 2 Schichten warten auf deine Antwort » / « offen » jusqu'au rechargement,
      // en ligne comme hors ligne. Un refus remet l'écran exactement comme il était.
      const qk = ["bestaetigung", tag || "?"];
      const vorher = queryClient.getQueryData(qk);
      //  Hors ligne, une semaine ouverte sans réseau n'a rien en cache : on part du vide (ce que l'écran montre déjà).
      queryClient.setQueryData(qk, [...liste.faellige, ...liste.aktualisiert]
        .reduce((d, e) => optimistischeAntwort(d, week, e, "bestaetigt", null), vorher || { conf: {}, conf2: {} }));
      let auswirkungen = null;
      let n;
      try { n = await wochenplanBestaetigen({ liste,
        woche: async (faellige) => {
          // 477 : l'identifiant effectif voyage, pour solder les cloches.
          const eigene = faellige.map((e) => ({ name: e.name, schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: e.maId || null }));
          if (!maeClientAn()) { ({ auswirkungen } = await wocheBefehl({ week, name, faellige: eigene.map(({ name: _n, ...f }) => f) })); return; }
          // D5 · M3 (sous mae:client) : une écriture par nom de CELLULE, chacune sous sa clé conf2 (befehle.js) ; la projection v1 de chaque clé va à l'hôte.
          await wocheNachZellenBestaetigen({ week, maId, eigene,
            beiProjektion: (gruen, zelle) => onLegacyRef.current && onLegacyRef.current(gruen, zelle) });
        },
        einzeln: async (e) => {
          ({ auswirkungen } = await schichtBestaetigen({ week, einsatz: e, name: e.name, status: "bestaetigt", grund: null }));
        } });
      } catch (err) { const gehalten = wocheGehalten(err, week, [...liste.faellige, ...liste.aktualisiert]); if (gehalten) { try { err.wocheGehalten = true; } catch { /* erreur gelée : le toast garde sa phrase */ } } if (gehalten && kollisionGehaltenAn()) throw err;   /* n°97 : semaine GARDÉE en file — marquée pour le toast (sans clé) ; sous bestaetigung:kollision_gehalten_1121 (AUS) l'affichage reste */ if (vorher) queryClient.setQueryData(qk, vorher); else queryClient.removeQueries({ queryKey: qk, exact: true }); try { refresh(); } catch { /* relecture best-effort */ } throw err; }   // AUDIT2-1113 A2-gestes-15 : un échec PARTIEL (semaine écrite, une Schicht refusée) relit le magasin — l'écran ne remontre pas « offen » ce qui est confirmé
      const gruen = projektionAus(auswirkungen);
      if (onLegacyRef.current && gruen != null) onLegacyRef.current(gruen);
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
      faellige: name ? wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 }).faellige : [],   // hotfix 06.11 b) : le juge du clic
      nichtBestaetigbar: name ? nichtBestaetigbareTage(week, wer, statusMap) : [],
      geaenderte: name ? geaenderteVon(week, wer, statusMap) : [],
      abgelehnte: name ? abgelehnteVon(week, wer, statusMap) : [],
      alleGruen: name ? legacyProjektion(week, wer, statusMap) : false,
      bilanz: wochenBilanz(week, statusMap), minute,   // rev 11.11 (D4) : le battement, pour le board qui lit l'heure (un seul batteur par écran)
      antworten, wocheBestaetigen, refresh,
    };
    // tag + statusMap résument week/données ; onLegacy est stable côté appelant.
    // `minute` (S096-7) : `faellige` et `nichtBestaetigbar` lisent l'heure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, statusMap, q.isLoading, name, maId, minute, ausserSig]);   // rev 11.11 (D6) : `ausser` (absence accordée) par sa SIGNATURE — une fonction neuve à chaque rendu ne casse pas le memo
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
  const daten = q.data || { rueck: [], faelle: [], erinnerungen: {} }; const ungelesen = !!useLeseFehler([CONF_KEY, CONF2_KEY]) && antwortenUngelesen(); const lage = usePersonenLage();   // 24.12 : Anträge und Personal, die der Host schon hält
  const gilt = useMemo(() => geltendeAntworten({ week, statusMap: best.statusMap, msgs: lage.msgs, mitarbeiter: lage.mitarbeiter }), [week, best.statusMap, lage.msgs, lage.mitarbeiter]);   // 24.12 : « ✋ ABSAGE » nach einem Ja ist ein Nein
  const antritt = useMemo(() => (week ? nichtAntretenPruefer({ monday: week.monday, lage, beendet: false }) : null), [week, lage]); const zeilen = useMemo(
    () => unbestaetigteZeilen(week, gilt, { waState: waState || {}, erinnerungen: daten.erinnerungen, nichtAntreten: antritt }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [week, gilt, q.data, waState, best.minute, antritt]   // rev 11.11 (D4) : « überfällig », tri et badge suivent l'heure (battement d'une minute)
  );

  const stand = useMemo(() => {
    const refresh = () => Promise.all([   // SIM5 (revue O4 ⑥) : attendable — le bouton ne se rouvre qu'après la relecture
      queryClient.invalidateQueries({ queryKey: ["unbestaetigt", tag || "?"] }),
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", tag || "?"] }),
      queryClient.invalidateQueries({ queryKey: ["zwilling", "verhalten", "conf2"] }),   // rouge-t4 (13.12) : idem (hier : —)
    ]);
    const offeneRueck = daten.rueck.filter((r) => r.st === "offen");
    const offeneFaelle = daten.faelle.filter((f) => f.status === "offen");
    return {
      laedt: q.isLoading || best.laedt || ungelesen, ungelesen,   // 23.12. : Antworten nicht gelesen → niemand « hat nicht bestätigt », niemand wird erinnert
      zeilen,                       // MA en attente (offen/pendeln/geändert)
      rueck: daten.rueck, offeneRueck, abwesend: antritt ? (e) => antritt(e) === "abwesend" : null,   // JUMEAU-1 24.12. : krank ou congé accordé, lu dans les Anträge — pas dans une réponse qu'un autre écran écrira plus tard
      faelle: daten.faelle, offeneFaelle,
      statusMap: gilt,
      // §3.4 — la Disposition doit distinguer « il ne répond pas » de « on
      // vient de lui ajouter une Schicht après qu'il a confirmé sa semaine ».
      neueSeit: best.neueSeit,
      badge: zeilen.length + offeneRueck.length + faelleZuTun(week, offeneFaelle, zeilen).length,   // 24.12 : nur Fälle, die noch etwas verlangen ; die Liste zeigt alle
      refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tag, zeilen, antritt, q.data, q.isLoading, best.laedt, best.statusMap, gilt, ungelesen]);
  useEffect(() => { zusagenMelden(tag, stand.laedt || !q.isSuccess ? null : stand); }, [tag, stand, q.isSuccess]);   // CONTENU 25.12 : « Offene Zusagen: 2 » nennt den Knöpfen des Zwillings genau diese Personen
  return stand;
}
