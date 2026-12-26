// ============================================================
//  Hooks Materialwirtschaft — TanStack Query autour du repository (P5).
//    useMaterial() : inventar du Lager + actions (invalident ["material"]).
//  Le stock disponible et les radars sont calculés côté logic à l'affichage
//  (lagerInventar/inventarRadar), en croisant l'inventaire avec le Verlauf
//  de la planification → suivi TEMPS RÉEL.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"; import { rueckgabenNachholenBeimOeffnen, ausstehendeSenden, ausstandStand, ausstandBeobachten } from "./rueckgabeTuer.js";   // K1-MATERIAL-FIX 31.10 : les Rückgaben garées, rattrapées (Schalter, Standard AUS)
import { materialPapierkorb } from "./papierkorb1224.js"; import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { materialRepository, MATERIAL_KEY } from "./repository.js"; import { useLeseFehler } from "../../lib/leseFehlerHook.js"; import { lagerUngelesen } from "./logic.js"; import { uebergabeAntworten } from "./uebergabeWarten.js";
import { materialNichtBereitQuelle } from "./nichterhalten.js";
import { materialRueckgabeQuelle } from "../../lib/vorschau/material.js";

const LEER = { inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [] };

export function useMaterial() {
  const q = useQuery({
    queryKey: ["material", "inventar"],
    queryFn: () => materialRepository.uebersicht(),
  });
  const wartendNr = useSyncExternalStore(ausstandBeobachten, ausstandStand, ausstandStand); /* Z3 26.12 : eine wartende Rückgabe ist raus, der Stand vom Server ist derselbe : die Schirme lesen ihre Liste trotzdem neu */ const lf = useLeseFehler(MATERIAL_KEY); const ungelesen = !!lf && !!(q.data && q.data.ohneStand); const gefallen = !!lf; const daten = q.data || LEER; useEffect(() => { if (q.data) { ausstehendeSenden().catch(() => {}); rueckgabenNachholenBeimOeffnen(); } }, [q.data]);   // K1-BAU-MAT3 (M2) : was auf das Netz wartete, geht über die Tür — ohne Schalter

  return useMemo(() => {
    // Une mutation Material n'est jamais locale a un seul ecran : Bestand,
    // QR-Verfolgung, Planung, fichiers, statistiques et cloches relisent leurs
    // projections. L'invalidation transversale garde les Abteilungen synchrones.
    const refresh = () => {
      for (const key of [["material"], ["notifications"], ["dateien"], ["ln"], ["statistik"], ["eingang"]])
        queryClient.invalidateQueries({ queryKey: key });
    };
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading, gelesen: q.data !== undefined && !ungelesen, fehler: (!!q.isError && q.data === undefined) || ungelesen, gefallen,   // A4 (23.12) : Lesung gefallen, nur der Grundkatalog da → nicht gelesen · Z1 audit-fix 13.12 : « gelesen » ≠ « leer » (ligne existante, hooks.js est cité par numéro)
      inventar: ungelesen || (q.isError && !q.data) ? lagerUngelesen(daten.inventar) : daten.inventar || [],
      bewegungen: daten.bewegungen || [],
      rueckgaben: wartendNr ? [...(daten.rueckgaben || [])] : daten.rueckgaben || [],
      // 30.09.2026 · F1 (update 12) — le quatrième tiroir du MÊME magasin :
      // la consommation confirmée. Elle ne rejoint pas `bewegungen` parce que
      // `artikelStand` compterait chaque ligne comme une sortie de plus (le
      // motif est écrit en tête de `repository.js`).
      verbrauch: daten.verbrauch || [],
      // 01.10.2026 · S4 (Wortlaut 268 §5) — LE CINQUIÈME TIROIR : les manques
      // signalés depuis la voie. `null` tant que la lecture n'a pas eu lieu —
      // `[]` dirait « plus rien ne manque », et la file en tirerait un zéro
      // mesuré qu'elle n'a jamais mesuré (n°450).
      nichtErhalten: q.data === undefined || ungelesen ? null : (daten.nichtErhalten || []),
      vorschlagEntscheidungen: daten.vorschlagEntscheidungen || {},
      qrEinzelKategorien: daten.qrEinzelKategorien || {},
      audit: daten.audit || [], miete: daten.miete || [], papierkorb: daten.papierkorb || [], wiederherstellen: aktion((a) => materialPapierkorb.wiederherstellen(a)),   // 10.11.2026 · Mietmaterial : le tiroir des locations (miete.js) — ligne neutre (hooks.js est cité par numéro)
      refresh,
      inventarSpeichern: aktion((a) => materialRepository.inventarSpeichern(a)),
      inventarFeld: aktion((id, feld, wert, opt) => materialRepository.inventarFeld(id, feld, wert, opt)),   // BA-05 : { rolle, schreibRechte } pour l'interrupteur material_inventarfeld_recht
      inventarLoeschen: aktion((id, grund, wer) => materialRepository.inventarLoeschen(id, grund, wer)),
      bewegungBuchen: aktion((a) => materialRepository.bewegungBuchen(a)),
      // F1 (update 12) — le fait confirmé, et son chemin de retour. Les deux
      // ensemble : une porte qui pose sans pouvoir se reprendre n'est pas
      // finie (clause 232).
      verbrauchBuchen: aktion((a) => materialRepository.verbrauchBuchen(a)),
      verbrauchZuruecknehmen: aktion((id, grund, wer, opt) =>
        materialRepository.verbrauchZuruecknehmen(id, grund, wer, opt)),
      // 01.10.2026 · S4 — le geste « Nicht erhalten » et son chemin de retour.
      // La Sakra-Mappe les appelle ; la file de décision en reçoit le fait.
      nichtErhaltenMelden: aktion((a) => materialRepository.nichtErhaltenMelden(a)),
      nichtErhaltenZuruecknehmen: aktion((id, grund, wer, opt) =>
        materialRepository.nichtErhaltenZuruecknehmen(id, grund, wer, opt)),
      // 01.10.2026 · décision 38 — la colonne du catalogue qui décide si un
      // Verbrauch solde ce qui est dehors. Elle est son propre chemin de
      // retour : la même action remet l'autre valeur, ou le vide.
      verbrauchsartSetzen: aktion((id, art, opt) =>
        materialRepository.verbrauchsartSetzen(id, art, opt)),
      bewegungLoeschen: aktion((id, wer, grund) => materialRepository.bewegungLoeschen(id, wer, grund)),
      bewegungenLeeren: aktion((wer, grund) => materialRepository.bewegungenLeeren(wer, grund)),
      uebergabeBestaetigen: aktion((id, maName, details) => uebergabeAntworten(id, maName, details)),
      // Cahier §8 (Bloc 4.1) : transfert lié + storno avec retour au stock.
      transferBuchen: aktion((a) => materialRepository.transferBuchen(a)),
      // BUGS-947 · S176-8 / S176-7 — les deux portes prennent desormais
      // `{ rolle, schreibRechte }`, comme les quatre portes de l'ARGENT plus
      // bas. Le hook le transporte ; c'est l'ecran qui le nomme.
      ausgabeStornieren: aktion((id, wer, grund, opt) =>
        materialRepository.ausgabeStornieren(id, wer, grund, opt)),
      fehlschlagVerbuchen: aktion((id, wer, grund) => materialRepository.fehlschlagVerbuchen(id, wer, grund)),
      // 04.09.2026, R6 — un Fehlschlag posé par l'automate se lève par un homme.
      fehlschlagAufheben: aktion((id, wer, grund, opt) =>
        materialRepository.fehlschlagAufheben(id, wer, grund, opt)),
      qrEinzelKategorieSetzen: aktion((kategorie, aktiv, wer, clientRequestId) => materialRepository.qrEinzelKategorieSetzen(kategorie, aktiv, wer, clientRequestId)), // 27.10.2026 · audit n°7 — la clef de l'émetteur traverse
      vorschlagEntscheiden: aktion((a) => materialRepository.vorschlagEntscheiden(a)),
      rueckgabeEinreichen: aktion((a) => materialRepository.rueckgabeEinreichen(a)),
      rueckgabeEntscheiden: aktion((a) => materialRepository.rueckgabeEntscheiden(a)),
      // 04.09.2026, R7 — la révision de la décision de Rückgabe. Elle vivait
      // au repository et à l'écran, jamais dans le hook : le bouton
      // « Entscheidung ändern » appelait donc `undefined` en vrai.
      rueckgabeNeuEntscheiden: aktion((a) => materialRepository.rueckgabeNeuEntscheiden(a)),
      // 04.09.2026, constructeur B — les quatre portes de l'ARGENT.
      bewegungMengeKorrigieren: aktion((id, menge, grund, wer, opt) =>
        materialRepository.bewegungMengeKorrigieren(id, menge, grund, wer, opt)),
      annahmeKorrigieren: aktion((bewegungId, daten, wer, opt) =>
        materialRepository.annahmeKorrigieren(bewegungId, daten, wer, opt)),
      stornoAufheben: aktion((id, grund, wer, opt) =>
        materialRepository.stornoAufheben(id, grund, wer, opt)),
      mieteSpeichern: aktion((a) => materialRepository.mieteSpeichern(a)), mieteRueckgabeBestaetigen: aktion((a) => materialRepository.mieteRueckgabeBestaetigen(a)), mieteRueckgabeZuruecknehmen: aktion((a) => materialRepository.mieteRueckgabeZuruecknehmen(a)), mieteArchivieren: aktion((a) => materialRepository.mieteArchivieren(a)), mieteWiederherstellen: aktion((a) => materialRepository.mieteWiederherstellen(a)), mieteKautionSetzen: aktion((a) => materialRepository.mieteKautionSetzen(a)),   /* 10.11.2026 · Mietmaterial : les cinq portes (repository.js, fin de fichier) */ verlustBuchen: aktion((a) => materialRepository.verlustBuchen(a)), defektErledigen: aktion((a) => materialRepository.defektErledigen(a)), // 27.10.2026 · audit n°12 — réparer ou mettre au rebut une pièce defekt
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isError, ungelesen, gefallen, wartendNr]);
}

/**
 *  01.10.2026 · CLAUSE 305 (mission MENU-305) : LA SOURCE DU MENU.
 *
 *  La même requête que `useMaterial` (même clé, le cache la partage), mais
 *  sans son repli `LEER` : un magasin pas encore lu rend `undefined`, et la
 *  file écrit « nicht gemessen » au lieu de compter un Lager vide. Le calcul
 *  est `nichterhalten.js#materialNichtBereitQuelle`, pur ; `weeks` est le plan
 *  que l'écran Material passe à `materialEngpass` (`data.weeks`), pour que la
 *  pastille et l'alerte de l'écran comptent la même population.
 */
export function useMaterialMenueQuellen(weeks) {
  const jetzt = useBerlinJetzt();   // NUIT 21.11 : l'heure est une dépendance (tic minute), plus un `new Date()` gelé dans le memo
  const q = useQuery({
    queryKey: ["material", "inventar"],
    queryFn: () => materialRepository.uebersicht(),
  });
  return useMemo(() => {
    const d = q.data;
    if (d === undefined || d === null || typeof d !== "object") return { materialNichtBereit: undefined };
    // `repository.js#norm` rend les cinq tiroirs en listes : un tiroir qui ne
    // l'est pas n'a pas été lu, et la fonction pure rend alors `null`.
    const quelle = materialNichtBereitQuelle({
      inventar: d.inventar, bewegungen: d.bewegungen, nichtErhalten: d.nichtErhalten,
      weeks, now: jetzt,
    });
    return { materialNichtBereit: quelle === null ? undefined : quelle };
  }, [q.data, weeks, jetzt]);
}

// ============================================================
//  07.10.2026 · SMART v2, lot J partie 1 (clauses 384 et 385) — LA SOURCE DE
//  LA VORSCHAU DU MATERIAL : les retours dus et dépassés, pour la file unique.
//  Même magasin que `useMaterialMenueQuellen`, producteur pur de
//  `lib/vorschau/material.js`, `undefined` tant que rien n'a été lu.
// ============================================================
export function useMaterialVorschauQuellen(weeks) {
  const q = useQuery({
    queryKey: ["material", "inventar"],
    queryFn: () => materialRepository.uebersicht(),
  });
  const jetzt = useBerlinJetzt();
  return useMemo(() => {
    const d = q.data;
    if (d === undefined || d === null || typeof d !== "object") return { materialRueckgabeUeberfaellig: undefined };
    const quelle = materialRueckgabeQuelle({
      inventar: d.inventar, bewegungen: d.bewegungen, weeks, rueckgaben: d.rueckgaben || [], jetzt,
    });
    return { materialRueckgabeUeberfaellig: quelle === null ? undefined : quelle };
  }, [q.data, weeks, jetzt]);
}

// ============================================================
//  11.11.2026 · REVUE c-material — L'HEURE QUI PASSE DOIT ÊTRE UNE DÉPENDANCE.
//
//  BUGS-947 · S174-7 l'a tranché pour le Wächter : « `new Date()` était lu DANS
//  le useMemo, dont les dépendances ne nomment que les données ; le memo ne se
//  recalculait donc jamais par le seul effet du temps — dans une session restée
//  ouverte (le poste du Lager, typiquement) un retour qui devient überfällig à
//  14 h n'était pas vu. » La REVUE 1111 · D4 a tranché la même chose côté
//  Abwesenheit (`useBerlinTag`). Les ÉCRANS du module, eux, étaient restés dans
//  l'ancien état : `MaterialVerfolgung` (les positions ouvertes ET les quatre
//  Kacheln), `MaterialBaustellen` (überfällig, « seit X Tage »),
//  `MaterialAusgabeRueckgabe` et la source de la Vorschau ci-dessus.
//
//  CORRIGÉ LE MÊME JOUR (c-material-fix, train 33, n°419) : « tout est
//  calendaire » était FAUX. `aelterAlsTage` ajoute 7 jours de Berlin à l'HEURE
//  de la sortie (`berlinPlusTage` garde heure, minute, seconde) : une Ausgabe
//  du 04.11 à 15 h devient überfällig le 11.11 à 15 h, pas à minuit. Une date
//  qui ne bouge qu'au changement de jour laissait l'écran QR à 0 pendant que
//  le radar de Bestand & Radar (App.jsx, `new Date()` battu à la minute par
//  `uhrTick`) disait 1 — exactement le différentiel de n°419. UNE horloge :
//  l'instant réel, battu à la minute, comme le radar.
// ============================================================
/** La date suivante à retenir : l'ANCIENNE tant que la MINUTE n'a pas changé
 *  (même référence → aucun rendu), l'instant neuf sinon — la cadence du radar
 *  d'App.jsx (`uhrTick`, 60 s). La règle est pure, le crochet ne fait que la
 *  battre. */
export const jetztNachTick = (alt, jetzt = new Date()) => (Math.floor(jetzt.getTime() / 60000) !== Math.floor(alt.getTime() / 60000) ? jetzt : alt);

export function useBerlinJetzt(intervallMs = 60000) {
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setJetzt((alt) => jetztNachTick(alt)), intervallMs);
    return () => clearInterval(id);
  }, [intervallMs]);
  return jetzt;
}
