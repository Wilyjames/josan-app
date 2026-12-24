// ============================================================
//  Hook DATENCENTER — agrège les documents de tous les domaines et applique
//  le tri choisi (persisté). Aucune écriture métier.
// ============================================================
import { zahlenUngewiss } from "../../lib/planUngelesen.js"; import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { aufSchreiben } from "../../lib/storage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { datencenterRepository, DATENCENTER_QK } from "./repository.js";
import { ALLE_QUELLEN, quellenVereinen, quellenImFlugVergessen, quellenFuerKategorie,
  quellenFuerSicht, DATENCENTER_SICHTBARE_QUELLEN } from "./quellenTeil.js";
import { schalterAn } from "../../data/backendFlag.js";   // B3 (14.11) : `datencenter:nur_sichtbare_quellen`, AUS au 41
import { sammleDokumente, sortiereDokumente, filtereDokumente, zaehleNachKategorie, wendeOverlayAn,
  nurMeineKategorien, nurSichtbareKategorien, bearbBilanz, datencenterBadge, sichtbareKategorien } from "./logic.js";

export const QUELLEN_QK = ["datencenter", "quellen"];

/** Clés KV dont dépend le centre — une écriture sur l'une d'elles (ici OU
 *  chez un collègue, via le temps réel) doit rafraîchir la liste. */
const QUELL_KEYS = ["state:ln", "state:fuelreq", "state:fuhrpark", "state:verwaltung",
  "state:antraege", "state:qualis", "state:lohn", "state:baustellenfotos",
  "state:rechnungzuordnung", "state:dateien_status",
  // 05.09.2026, S62 : publier un Aushang avec sa pièce jointe doit faire
  // apparaître le document ICI, sans recharger la page — Wortlaut 24.07 (20),
  // « dynamique et synchrone avec toute l'application ».
  "state:anschlaege",
  // 05.09.2026 (09 h 05), ordre de Proprietaire : envoyer un Bericht avec sa pièce
  // jointe doit faire apparaître le document ICI sans recharger la page — même
  // exigence que l'Aushang, même clé de source.
  "state:koordination",
  // 05.09.2026 · DÉCISION 28 : un fichier de paie qui sort doit apparaître ICI
  // sans recharger la page — et le REMPLACEMENT du fichier d'hier doit se voir
  // aussitôt, sans quoi le centre montrerait deux pièces pour un seul mois.
  "state:lohnexporte",
  // 05.09.2026 · S77 : supprimer un chantier archive ses pièces. Le centre
  // doit les montrer AUSSITÔT, sans recharger la page — sinon l'écran dit
  // « les pièces ont disparu » pendant tout le temps où elles sont là.
  "state:dateien_archiv",
  // 02.09.2026 (agents) : la Zuordnung d'une pièce du personnel porte
  // désormais le NOM de l'homme, lu dans ce blob — un nom corrigé doit donc
  // rafraîchir le centre comme n'importe quelle autre source.
  "app:stammdaten",
  // 30.09.2026 (défaut C8, fenêtre « Datencenter-Konzept Anpassung ») : le
  // repository lit AUSSI `state:dokumentationen` (livres de bord) et
  // `state:dokumente` (PDF tirés, retours signés, Wortlaut 246–263) ; sans
  // ces deux clés ici, une pièce écrite là n'apparaissait au centre qu'après
  // un rechargement — la clause (20) du 24.07 n'était pas tenue pour elles.
  // Le banc `quell-keys-decken-quellen.test.js` compare cette liste aux
  // lectures du repository, pour que la dérive ne revienne pas.
  "state:dokumentationen", "state:dokumente"];

/** Wortlaut 24.07 (20) : « le datencenter devrait être DYNAMIQUE et SYNCHRONE
 *  avec toute l'application ». Deux canaux, car une modification peut venir
 *  de CE navigateur (invalidation TanStack du domaine) ou d'un AUTRE
 *  utilisateur (temps réel sur app_state). */
// ------------------------------------------------------------
//  26.10.2026 · W2 P13 — UNE CLÉ ÉCRITE NE RELIT QU'ELLE-MÊME.
//  Une écriture sur UNE source invalidait `QUELLEN_QK`, donc relisait les
//  seize magasins (dont `state:dokumente`, plusieurs Mo) pour un seul
//  changement. Désormais une clé SOURCE connue est relue SEULE et reportée
//  sur la lecture en cache (`quellenVereinen`), requête par requête active ;
//  le suivi (`state:dateien_status`) rafraîchit sa propre requête. Tout ce
//  qui n'est pas sûr retombe sur l'invalidation complète d'avant : pas de
//  données en cache, une lecture déjà en cours, un signal sans clé, un échec.
// ------------------------------------------------------------
const STATUS_QK = ["dateien", "status"];
const allesNeu = () => {
  try { queryClient.invalidateQueries({ queryKey: QUELLEN_QK }); } catch { /* hors React */ }
};
const wartend = new Set();
let kette = Promise.resolve();
let geplant = false;
async function gezieltLesen() {
  geplant = false;
  const keys = [...wartend];
  wartend.clear();
  if (!keys.length) return;
  const cache = queryClient.getQueryCache();
  const aktiv = cache.findAll({ queryKey: QUELLEN_QK, type: "active" });
  // Une requête inactive n'a personne à servir : on la marque périmée, elle se
  // relira entière le jour où un écran la redemande.
  if (cache.findAll({ queryKey: QUELLEN_QK, type: "inactive" }).length) {
    queryClient.invalidateQueries({ queryKey: QUELLEN_QK, type: "inactive", refetchType: "none" });
  }
  if (aktiv.some((q) => q.state.fetchStatus === "fetching" || !q.state.data || !q.state.data._stand)) { allesNeu(); return; }
  await Promise.all(aktiv.map(async (q) => {
    const nur = Array.isArray(q.state.data._stand.nur) ? q.state.data._stand.nur : null;
    const ziel = nur ? keys.filter((k) => nur.includes(k)) : keys;
    if (!ziel.length) return;
    const teil = await datencenterRepository.quellen({ nur: ziel });
    queryClient.setQueryData(q.queryKey, (alt) => quellenVereinen(alt, teil));
  }));
}
/** Une source a changé (`key`), ici ou ailleurs. */
export function quelleGeaendert(key) {
  try {
    if (key === "state:dateien_status") { queryClient.invalidateQueries({ queryKey: STATUS_QK }); return; }
    if (!key || !ALLE_QUELLEN.includes(key)) { allesNeu(); return; }
    wartend.add(key);
    if (geplant) return;
    geplant = true;
    kette = kette.then(gezieltLesen).catch(() => { geplant = false; allesNeu(); });
  } catch { allesNeu(); }
}

function useQuellenSynchron() {
  useEffect(() => {
    // (a) Écritures LOCALES : on écoute sSet lui-même — le point de passage
    //     unique de toute écriture. Se fier à l'invalidation de chaque module
    //     ne marchait pas : plusieurs méthodes écrivent sans invalider
    //     (p. ex. fahrzeugDokumentAnlegen) et le centre restait figé.
    const abCache = aufSchreiben((key) => { if (QUELL_KEYS.includes(key)) quelleGeaendert(key); });
    // (b) Écritures d'un AUTRE navigateur : temps réel sur les clés sources.
    //     Une lecture partie AVANT ce signal ne doit servir personne après lui.
    let abRt = null;
    try {
      if (typeof window !== "undefined" && window.storage && window.storage.subscribe) {
        abRt = window.storage.subscribe((ch) => {
          const key = ch && ch.key;
          if (!key || QUELL_KEYS.includes(key)) { quellenImFlugVergessen(); quelleGeaendert(key || null); } // pas de clé = rechargement global
        });
      }
    } catch { /* pas de temps réel (mode local/démo) */ }
    return () => {
      try { abCache && abCache(); } catch { /* déjà libéré */ }
      try { abRt && abRt(); } catch { /* déjà libéré */ }
    };
  }, []);
}

export function useDatencenter(weeks, { drole = "", nurMeineStart = true, nurKategorie = null } = {}) {
  useQuellenSynchron();
  const einstQ = useQuery({ queryKey: DATENCENTER_QK, queryFn: () => datencenterRepository.einstellungen() });
  // 26.10.2026 · W2 P13 — une vue d'UNE catégorie (le sélecteur ouvert sur
  // les LN) ne lit que les sources de cette catégorie, reclassements de la
  // couche d'affichage compris (`quellenFuerKategorie`, qui attend donc les
  // réglages). Sans catégorie, ou origine inconnue : les seize, clé partagée.
  // 14.11.2026 · B3 (audit G5, 22-1/22-4) — SANS catégorie choisie, l'écran ne
  // lit plus les seize sources : seulement celles des catégories que le profil
  // peut voir. Le voile cachait la paie et la santé APRÈS les avoir fait
  // descendre ; un voile n'est pas un droit. Derrière l'interrupteur
  // `datencenter:nur_sichtbare_quellen` : ÉTEINT, la lecture est celle d'avant.
  const b3An = schalterAn(DATENCENTER_SICHTBARE_QUELLEN);
  const nurQuellen = useMemo(
    () => (nurKategorie && einstQ.data ? quellenFuerKategorie(nurKategorie, einstQ.data.dokumente || {})
      : !nurKategorie && einstQ.data ? quellenFuerSicht(sichtbareKategorien(drole), einstQ.data.dokumente || {}, b3An)
      : null),
    [nurKategorie, einstQ.data, drole, b3An]);
  const teilweise = !!nurKategorie;
  const quellenQ = useQuery({
    queryKey: nurQuellen ? [...QUELLEN_QK, "nur", nurQuellen.join(",")] : QUELLEN_QK,
    queryFn: () => datencenterRepository.quellen(nurQuellen ? { nur: nurQuellen } : undefined),
    // B3 ALLUMÉ : on attend la couche d'affichage (elle borne les sources) ;
    // si elle est illisible, on lit TOUT — on ne cache jamais une pièce due.
    enabled: b3An ? (!!einstQ.data || einstQ.isError) : (!teilweise || !!einstQ.data),
  });
  // Cycle de vie repris de l'Eingang — même sidecar, donc même historique.
  const statusQ = useQuery({ queryKey: ["dateien", "status"], queryFn: () => datencenterRepository.bearbStatusList() });
  const [suche, setSuche] = useState("");
  const [kategorie, setKategorie] = useState(null);
  // « Mon domaine » (routage Eingang) vs « tout le centre » — le profil ouvre
  // sur SES pièces, mais peut toujours consulter l'ensemble.
  // 16.10.2026 · BUGS-947 S103-7 — le scope de DEPART se nomme a la porte.
  // La coque ouvre sur « Mein Bereich » ; le selecteur de document, lui, sert
  // Wortlaut 24.07 (21) « tout importer du datencenter » et doit regarder
  // TOUTE la maison des le premier rendu (un effet d'elargissement n'existe
  // pas au rendu statique, et une liste vide au premier coup d'oeil est le
  // genre de defaut qu'on repare, pas qu'on fabrique). Elargir la vue ne
  // donne AUCUN droit : le voile `nurSichtbareKategorien` (n°468) tient des
  // deux cotes, juste dessous.
  const [nurMeine, setNurMeine] = useState(nurMeineStart);
  const [nurOffen, setNurOffen] = useState(false);

  // Objet stable : recréé à chaque rendu, il ferait retourner tous les useMemo
  // qui en dépendent (tri, filtre) — donc une liste « qui bouge » à l'écran.
  // R3.3 — DIE ANZEIGE-WAHL WIRKT SOFORT, AUCH OHNE SCHREIBRECHT. Sortieren
  // und « Kategorien ordnen » gingen nur über die Porte des Magasins (Wache
  // `dateien`) : QM, Statistik, Material … klickten, und nichts geschah (die
  // Ablehnung lief ungefangen ins Leere). Die Wahl gilt jetzt zuerst in dieser
  // Sitzung ; gespeichert wird sie nur, wo die Rolle `dateien` schreiben darf.
  const [anzeigeLokal, setAnzeigeLokal] = useState(null);
  const einst = useMemo(
    () => ({ ...(einstQ.data || { sortFeld: "datum", sortRichtung: "desc", kategorien: null }), ...(anzeigeLokal || {}) }),
    [einstQ.data, anzeigeLokal]
  );
  const [papierkorb, setPapierkorb] = useState(false);
  const roh = useMemo(
    () => sammleDokumente({ weeks: weeks || [], ...(quellenQ.data || {}) }),
    [weeks, quellenQ.data]
  );
  // Couche document : renommage / re-classement / retrait — sans toucher au métier.
  // « Corbeille ouverte : le badge de navigation et le bandeau KPI comptent la
  // corbeille » (02.09.2026, agents). `papierkorb` est un état d'ÉCRAN (un
  // bouton) et il entrait dans la liste qui nourrit LES CHIFFRES : cliquer sur
  // 🗑 pour regarder faisait passer « Neu » de 0 à 1 et le badge de 0 à 1,
  // alors que rien n'était arrivé et qu'aucune pièce n'attendait. On sépare
  // les deux lectures : `aktive` = ce que la maison porte vraiment (elle ne
  // dépend d'aucun bouton), `alle` = ce que le tableau MONTRE.
  const aktive = useMemo(
    () => wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb: false, statusOverlay: statusQ.data || {} }),
    [roh, einst.dokumente, statusQ.data]
  );
  const alle = useMemo(
    () => (papierkorb
      ? wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb: true, statusOverlay: statusQ.data || {} })
      : aktive),
    [aktive, roh, einst.dokumente, papierkorb, statusQ.data]
  );
  // n°468 : « Ganzes Haus » élargit la vue, il ne donne pas un droit. Le voile
  // de la santé et de la paie (`nurSichtbareKategorien`) tient des deux côtés.
  const meine = useMemo(
    () => (nurMeine ? nurMeineKategorien(alle, drole) : nurSichtbareKategorien(alle, drole)),
    [alle, nurMeine, drole]);
  const meineAktive = useMemo(
    () => (nurMeine ? nurMeineKategorien(aktive, drole) : nurSichtbareKategorien(aktive, drole)),
    [aktive, nurMeine, drole]);
  // 16.10.2026 · BUGS-947, famille S103-7 — CE QUE CE PROFIL A LE DROIT DE
  // VOIR, sans egard pour le bouton « Mein Bereich / Ganzes Haus ». `meine`
  // melange deux questions : le DOMAINE (un reglage d'ecran) et le DROIT (le
  // voile de n°468). Les lecteurs qui cherchent UNE piece par son identifiant
  // — la fiche rouverte par son adresse, le regard qui renvoie a sa ligne — ou
  // qui AFFICHENT UN COMPTE n'ont que faire du domaine : ils ont besoin du
  // droit, et rien d'autre. Ils lisaient `alle`, la liste brute, et tombaient
  // donc du mauvais cote du voile.
  const alleSichtbar = useMemo(() => nurSichtbareKategorien(alle, drole), [alle, drole]); const quellKategorien = useMemo(() => new Map(alle.filter((d) => d && d.quellKategorie).map((d) => [String(d.id), d.quellKategorie])), [alle]);   // P056-2 : la catégorie SOURCE des pièces reclassées (rien d'autre), pour que les regards voilent comme la liste
  const zahlen = useMemo(() => bearbBilanz(meineAktive), [meineAktive]);
  // 16.10.2026 · BUGS-947 S104-2 — LE BADGE COMPTAIT CE QU'IL NE MONTRAIT
  // PAS. Ce nombre partait de la liste BRUTE : il comptait les pieces
  // confidentielles retirees (paie, sante) qu'aucun profil non habilite ne
  // peut voir. Deux consequences, et la seconde est la vraie : le badge
  // annoncait « 🗑 3 » puis la corbeille ouverte n'en montrait qu'une, et un
  // NOMBRE disait tout de meme qu'il existe trois pieces de plus. Un nombre
  // est une information : le voile de n°468 le couvre aussi. Il est compte
  // par le MEME filtre que la liste ouverte (`meine` ci-dessus), pour que le
  // badge et la liste ne puissent plus se contredire.
  const imPapierkorb = useMemo(
    () => (nurMeine ? nurMeineKategorien : nurSichtbareKategorien)(
      wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb: true }), drole).length,
    [roh, einst.dokumente, nurMeine, drole]
  );
  const zaehler = useMemo(() => zaehleNachKategorie(meine), [meine]);
  const sichtbar = useMemo(() => {
    const basis = nurOffen
      ? meine.filter((d) => d.bearbStatus === "neu" || d.bearbStatus === "in_bearbeitung")
      : meine;
    return sortiereDokumente(
      filtereDokumente(basis, { suche, kategorie }),
      { feld: einst.sortFeld, richtung: einst.sortRichtung, kategorien: einst.kategorien });
  }, [meine, suche, kategorie, einst, nurOffen]);
  // WORTLAUT 455, LOT D : la recherche avec les mots de la maison et le texte
  // des pièces (`lib/dokument/suche.js`) filtre elle-même ; elle part de la
  // même liste, SANS la sous-chaîne d'aujourd'hui (deux filtres en série
  // auraient rendu « A-104 » introuvable dès que le nom ne le porte pas).
  const sichtbarOhneSuche = useMemo(() => {
    const basis = nurOffen
      ? meine.filter((d) => d.bearbStatus === "neu" || d.bearbStatus === "in_bearbeitung")
      : meine;
    return sortiereDokumente(
      filtereDokumente(basis, { suche: "", kategorie }),
      { feld: einst.sortFeld, richtung: einst.sortRichtung, kategorien: einst.kategorien });
  }, [meine, kategorie, einst, nurOffen]);

  const anzeigeSetzen = (patch) => {
    setAnzeigeLokal((v) => ({ ...(v || {}), ...patch }));
    if (!darfSchreiben("dateien", drole, schreibRechteAktuell())) return Promise.resolve(null);
    return datencenterRepository.einstellungenSpeichern(patch).catch(() => null);
  };
  return {
    // S104-3 : la couche de suivi (`statusQ`) est l'une des trois lectures
    // dont cet ecran depend — son chargement comptait pour rien, et l'ecran
    // se declarait pret en affichant des Stand vides.
    laedt: einstQ.isLoading || quellenQ.isLoading || statusQ.isLoading || (teilweise && !quellenQ.data),
    // B3 (22-3) : une couche de suivi illisible ne se lit pas « Neu ». L'écran
    // le DIT (« Stand nicht gelesen ») au lieu d'afficher un chiffre faux.
    statusUngelesen: (b3An && !!statusQ.isError) || (!alle.length && zahlenUngewiss()),   // MA-3 23.12 : rien de lu et une source tombée → « – », jamais 0
    alle, alleSichtbar, meine, sichtbar, sichtbarOhneSuche, zaehler, papierkorb, setPapierkorb, imPapierkorb,
    bilanz: zahlen, badge: datencenterBadge(aktive, drole),
    nurMeine, setNurMeine, nurOffen, setNurOffen, quellKategorien,
    // 03.09.2026 — K-1725 : l'écran connaît déjà son profil (`drole`), il le
    // NOMME désormais à la porte, qui le juge par la matrice « dateien ».
    // 04.09.2026, S68 — `notiz` est OPTIONNEL et volontairement non défauté :
    // le `<select>` de la colonne « Stand » appelle à trois arguments et ne
    // doit rien effacer, la boîte de Prüfung en passe quatre.
    bearbStatusSetzen: (id, st, akteur, notiz) => datencenterRepository.bearbStatusSetzen(id, st, akteur, drole, notiz),
    // 04.09.2026, S68 — réclamer la pièce à celui qui la porte (cloche
    // `wichtig` + trace n°158). Le profil voyage jusqu'à la porte comme
    // partout ailleurs dans ce centre.
    unterlageAnfordern: (dok, akteur, notiz) => datencenterRepository.unterlageAnfordern(dok, { akteur, drole, notiz }),
    // 04.09.2026 — l'écran connaissait son profil et ne le disait qu'à UNE des
    // deux portes (K-1725 avait réparé le voisin, pas celle-ci) : la corbeille
    // du centre s'ouvrait à tout le monde. Il le nomme désormais aux deux.
    dokumentSetzen: (id, patch, akteur) => datencenterRepository.dokumentSetzen(id, patch, akteur, drole),
    suche, setSuche, kategorie, setKategorie,
    einst,
    sortSetzen: (feld, richtung) => anzeigeSetzen({ sortFeld: feld, sortRichtung: richtung }),
    kategorienSetzen: (ids) => anzeigeSetzen({ kategorien: ids }),
    // S104-3 : « rafraichir » relisait deux magasins sur trois. Le Stand et
    // la note d'une piece (`state:dateien_status`) restaient a leur ancienne
    // valeur jusqu'au prochain rafraichissement que react-query decidait
    // lui-meme — et `standSetzen` appelle justement `refresh()` sur un refus,
    // pour repeindre la colonne sur l'etat REEL : sans cette troisieme
    // relecture, le geste refuse restait peint.
    refresh: () => { einstQ.refetch(); quellenQ.refetch(); statusQ.refetch(); },
    // WORTLAUT 455, LOT D : les magasins bruts et la couche de suivi, pour que
    // les trois regards lisent par le lecteur commun SANS relire les sources.
    quellen: quellenQ.data || null,
    statusOverlay: statusQ.data || null,
    // 30.10.2026 · G6 (22 #2, #3) — CE QUI N'A PAS ÉTÉ LU SE DIT AU-DESSUS DE LA
    // LISTE. Une source tombée (`_stand.fehlendeQuellen`) ou une lecture en échec
    // (sources, couche de suivi) ne se déguise plus en « Noch keine Dokumente ».
    fehlendeQuellen: (quellenQ.data && quellenQ.data._stand && Array.isArray(quellenQ.data._stand.fehlendeQuellen))
      ? quellenQ.data._stand.fehlendeQuellen : [],
    quellenFehler: !!quellenQ.isError || (!alleSichtbar.length && zahlenUngewiss()),   // MA-3 23.12 : « konnten nicht geladen werden » au lieu de « Noch keine Dokumente »
    statusFehler: !!statusQ.isError,
  };
}
