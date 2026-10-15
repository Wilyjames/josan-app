// ============================================================
//  Repository Verwaltung — source unique des dossiers RH & coûts
//  (PLAN-V2 §2.5 / §7-P5, Wortlaut décision 18.07).
//
//  Sidecar state:verwaltung {
//    dokumentTypen[], maDokumente[], schulungen[], kostenPositionen[],
//    urlaubKonto{maId→{anspruch,genommen,uebertrag,jahr}},
//    maFunktionen{maId→[funktionen]}, medizinischZugriffe[] (log DSGVO)
//  }
//
//  Backends (comme fuhrpark/kraftstoff) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de
//               recette exerçant EXACTEMENT le code de prod.
//    'tables' → miroir best-effort EN PLUS du sidecar (upsert par
//               source_key dans les tables de la migration P5). Non
//               consommé tant que la bascule tables n'est pas câblée
//               (le Statistiker P7 lira kosten_positionen côté serveur).
//
//  Le blocage « planbar » est calculé par la logic (miroir du trigger
//  mitarbeiter_planbar_setzen) ; l'ouverture d'un document médical passe
//  par un flux LOGGÉ (miroir de dokument_medizinisch_oeffnen, Art. 9 DSGVO).
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
// 28.09.2026 (F3) : le levier de lecture d'équipe, celui que System-Health pose.
import { backendFuer } from "../../data/backendFlag.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { isoDay, berlinDatum } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
// 11.09.2026 — le catalogue des fonctions est la SOURCE des Prüfungsscheine :
// ajouter une fonction au Nachweis ajoutera son Schein (sauf si la table des
// fusions la fait couvrir par le Schein d'une autre, comme SA W par SA).
import { FUNKTIONS_KATALOG, FRUEHERE_KUERZEL, funktionsKuerzel, funktionsLabel } from "../../lib/funktionen.js";
// n°473 : la MEME garde du catalogue que `funktionenBestaetigen` et que
// l ecran de la Zuordnung — une fonction ecrite ici part au miroir SQL,
// qui ne connait pas les anciennes graphies (voir le banc n°473).
import { normCodes } from "../../lib/funktionsliste.js";
// 05.09.2026 · S23 — la Schulung ne sonnait nulle part. Le payload vit dans
// `notifications/ereignisse.js` (l'endroit des payloads de la maison), pas
// ici : la Verwaltung décide, la cloche formule. (`notificationsRepository`
// est déjà importé plus bas dans ce même fichier — une seconde déclaration
// du même nom casse le module entier ; corrigé le 05.09 pendant S22.)
import { schulungAngekuendigtNotif } from "../notifications/ereignisse.js";

/** Trace best-effort (Bloc 2, mission 48) — jamais bloquante. */
async function spure(e) {
  try { await logEreignis({ domaene: "verwaltung", ...e }); }
  catch (err) { console.warn("[verwaltung] Verlauf", err); }
}

/** Notification best-effort — une cloche muette ne fait JAMAIS échouer
 *  l'action métier (miroir de `melde` chez antraege). */
async function melde(n) {
  if (!n) return;
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[verwaltung] notification", e); }
}

/** Les Nachweise (« Dokumente & Scheine ») que ZertPflege et le Mitarbeiter
 *  lui-même écrivent. Ils vivent hors de state:verwaltung, mais ils portent un
 *  `maId` : le retrait d'un homme doit les atteindre (décision du 02.09, voir
 *  `mitarbeiterEntfernt`). */
export const QUALIS_KEY = "state:qualis";

/** Archive les Nachweise d'un Mitarbeiter retiré : `deletedAt` + `archiviertGrund`,
 *  exactement comme le n°430 le fait des maDokumente, et une ligne au Verlauf par
 *  pièce (n°158 : pas d'écriture muette). Rend le nombre de pièces archivées.
 *  Best-effort : `state:qualis` n'appartient pas à ce module — s'il est hors de
 *  portée, le retrait des Dokumente ne doit pas échouer pour autant. */
async function nachweiseArchivieren(mitarbeiterId, akteur, jetzt, kaskade = null) {
  let alle;
  try { alle = await sGet(QUALIS_KEY, []); }
  catch (err) { console.warn("[verwaltung] Nachweise des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "nachweise", err); return 0; }
  if (!Array.isArray(alle)) return 0;
  const betroffen = alle.filter((q) => q && q.maId === mitarbeiterId && !q.deletedAt);
  if (!betroffen.length) return 0;
  const ids = new Set(betroffen.map((q) => q.id));
  await sSet(QUALIS_KEY, alle.map((q) => (q && ids.has(q.id)
    ? { ...q, deletedAt: jetzt, archiviertGrund: "mitarbeiter_entfernt" } : q)));
  // 01.10.2026 : l'écran de l'AKTE lit les titres par sa propre requête
  // (`["qualis"]`) depuis que l'Audit-Probe les juge à la date des prestations.
  // Archiver les pièces d'un homme sorti doit donc se voir là-bas tout de
  // suite, et non au balayage global des quinze secondes.
  try { queryClient.invalidateQueries({ queryKey: ["qualis"] }); } catch { /* hors React */ }
  for (const q of betroffen) {
    await spure({ aktion: "nachweis_archiviert", akteur: akteur || null, ref: q.id,
      vorher: q.ablauf || "—", nachher: null, grund: "Mitarbeiter entfernt",
      details: { mitarbeiterId, bezeichnung: q.name || "", fname: q.fname || "" } });
  }
  return betroffen.length;
}

/** 03.09.2026 — LA FILE DE L'EINSATZLEITUNG SUIT LE RETRAIT (R04/A10).
 *  Les demandes de libération encore `offen` d'un Mitarbeiter retiré passent à
 *  `entfallen` : elles ne se décident plus (il n'y a plus personne à libérer),
 *  et elles ne se déguisent pas en refus. Trace n°158 : une ligne par demande,
 *  avec son avant → après et son motif. Rend le nombre de demandes fermées. */
async function freigabenEntfallen(mitarbeiterId, akteur, jetzt) {
  const S = norm(await sGet(VERWALTUNG_KEY, null));
  const alle = S.urlaubFreigaben || {};
  const betroffen = Object.values(alle)
    .filter((f) => f && f.maId === mitarbeiterId && f.status === "offen");
  if (!betroffen.length) return 0;
  const neu = { ...alle };
  for (const f of betroffen) {
    neu[f.antragId] = { ...f, status: "entfallen",
      grund: "Mitarbeiter entfernt — keine Freigabe mehr möglich",
      entschiedenVon: akteur || null, entschiedenAm: jetzt };
  }
  await sSet(VERWALTUNG_KEY, { ...S, urlaubFreigaben: neu });
  for (const f of betroffen) {
    await spure({ aktion: "einsatz_freigabe_entfallen", akteur: akteur || null,
      vorher: "offen", nachher: "entfallen", grund: "Mitarbeiter entfernt",
      ref: { antragId: f.antragId, maName: f.maName, von: f.von, bis: f.bis },
      details: { mitarbeiterId, schichten: (f.schichten || []).length } });
  }
  return betroffen.length;
}

/** Les Urlaub/Krank vivent dans `state:antraege`, qui n'a pas de repository
 *  (App.jsx l.873 le dit lui-même : `setAntraege` en est le SEUL écrivain). */
export const ANTRAEGE_KEY = "state:antraege";

/** 03.09.2026 — LES ANTRÄGE DU PARTANT (R18, même cascade).
 *  Mesuré : « aucune cascade Mitarbeiter supprimé → ses Anträge » — les
 *  demandes du demandeur parti survivaient entières, y compris celles encore
 *  en attente de décision. Doctrine n°430 : ARCHIVER (`deletedAt` +
 *  `archiviertGrund`), jamais détruire — le fait reste relisible, la file se
 *  vide. Best-effort comme `state:qualis` : cette clef n'appartient pas à ce
 *  module, son indisponibilité ne doit pas faire échouer le retrait.
 *  OFFEN : la porte propre est `antraegeRepository.mitarbeiterEntfernt(maId,
 *  akteur)` — elle n'existe pas, `src/modules/antraege/repository.js` ne
 *  couvre que `state:sonstige_antraege`. Tant qu'elle manque, on écrit ici,
 *  exactement comme le n°430 écrit dans `state:qualis`. */
async function antraegeArchivieren(mitarbeiterId, akteur, jetzt, kaskade = null) {
  let alle;
  try { alle = await sGet(ANTRAEGE_KEY, []); }
  catch (err) { console.warn("[verwaltung] Anträge des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "antraege", err); return 0; }
  if (!Array.isArray(alle)) return 0;
  // Doctrine U0.1 : l'identifiant d'abord — un Antrag qui SAIT de qui il parle
  // ne se laisse pas rapprocher par le nom (l'homonyme partirait avec lui).
  const betroffen = alle.filter((a) => a && !a.deletedAt
    && (a.mitarbeiterId === mitarbeiterId || a.maId === mitarbeiterId));
  if (!betroffen.length) return 0;
  const ids = new Set(betroffen.map((a) => a.id));
  await sSet(ANTRAEGE_KEY, alle.map((a) => (a && ids.has(a.id)
    ? { ...a, deletedAt: jetzt, archiviertGrund: "mitarbeiter_entfernt" } : a)));
  for (const a of betroffen) {
    await spure({ aktion: "antrag_archiviert", akteur: akteur || null, ref: a.id,
      vorher: a.status || "—", nachher: null, grund: "Mitarbeiter entfernt",
      details: { mitarbeiterId, typ: a.typ || null, von: a.von || null, bis: a.bis || null } });
  }
  return betroffen.length;
}

import {
  DOKUMENT_KATEGORIEN,
  dokumentFehler, dokumentTypFehler, schulungFehler, urlaubFehler, kostenFehler,
  psaArtikelFehler, psaBestellungFehler, urlaubstage,
  neueUrlaubstage, wirksameUrlaubstage, urlaubStornoPlan, jahreVonTagen,
  // Q22 (03.09.2026) — la poche `genommenJahre` est enfin LUE : le passage
  // d'année la replie dans `genommen`. Voir logic.js `jahresUebergang`.
  // 03.09.2026 — le déclencheur d'échéance vit désormais au magasin, plus dans
  // un `useEffect` d'onglet : il lui faut la liste et la règle des paliers.
  laeuftAbListe,
  veralteteAblaufMeldungen,
  // S35 (04.09.2026) — la porte du régime documentaire (voir en bas de
  // fichier) lit la règle et le compteur LÀ OÙ ILS VIVENT, sans en recopier
  // un mot : deux valeurs, leur libellé, et « qui n'est pas planifiable ».
  DOKUMENT_REGELN, dokumentRegel, dokumentRegelLabel, nichtPlanbar,
  // S22 (05.09.2026) — les paliers d'alerte arrivent de l'écran en texte
  // libre (« 60, 30, 7 ») : UNE seule grammaire, celle de la logic.
  WARNUNG_STANDARD, warnungTageParsen,
  // S22 (05.09.2026, correcteur « tous les défauts ») — LE BESTANDSSCHUTZ ÉTAIT
  // ÉCRIT ET N'ÉTAIT PAS BRANCHÉ. `maAblaufFaellig` / `MA_ABLAUF_STICHTAG`
  // vivaient dans la logic (avec leur récit) sans un seul appelant : la cloche
  // du porteur partait donc sur CHAQUE palier déjà franchi. C'est exactement le
  // risque que 22.fix.json ① chiffrait — le rattrapage historique des 66.
  maAblaufFaellig,
  // S39 (05.09.2026) — la règle « ce type est médical » vit à UN endroit
  // (logic.js) ; la trace de saisie la lit au lieu de comparer une chaîne.
  istMedizinisch,
  // 11.09.2026 (pupitre) — le semis v3 dérive les exemplaires par fonction du
  // Prüfungsschein générique : il lit les fonctions d'un homme et leur clef.
  funktionenVon, funktionsSchluessel,
  jahresUebergang, urlaubOpId, urlaubOpSchonGetan, urlaubOpMerken } from "./logic.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { notificationsRepository } from "../notifications/repository.js";
// 03.09.2026 — la cascade du retrait appelle la porte du voisin, elle ne
// recopie pas sa règle : `state:sonstige_antraege` est le magasin de R18.
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { tt } from "../../i18n.js";
// 04.09.2026 — LE VERROU DU MOIS CLOS ENTRE DANS LA VERWALTUNG. Relevé le
// 04.09 (ENTSCHEIDUNGEN §« ce qui manque », transversal) :
// `abschlussRepository.istGeschlossen` n'avait que DEUX appelants dans tout le
// dépôt, tous deux dans `durchfuehrung`. Toute reprise écrite ici le consulte.
import { abschlussRepository } from "../abschluss/repository.js";
// 04.09.2026, ronde 7 — LE DROIT SE LIT, IL NE SE RECOPIE PAS. `darfSchreiben`
// est la seule autorité de la maison sur « qui écrit où » ; les portes de
// retour ci-dessous la consultent au lieu de porter leur propre liste en dur.
// S35, le résidu (05.09.2026) : le droit du régime documentaire vit désormais
// avec les autres, dans la matrice — la porte du blob le lit de là, elle aussi.
import { darfSchreiben, SCHREIB_BEREICHE, DOKUMENTREGEL_ROLLEN, darfDokumentRegel } from "../../lib/roles.js";
// 05.09.2026, S39 (confirmation KONF2) — LE BINAIRE ET SA LIGNE D'INDEX. La
// purge Art. 17 emportait le pointeur et le `fname` de la Personalakte, jamais
// le fichier lui-même (`file:<dateiId>`, qui porte son `name` à l'intérieur)
// ni sa ligne de `state:fileindex` : le scanné médical restait au magasin et
// repartait dans chaque sauvegarde. L'effaceur vit chez l'écrivain de l'index
// (`lib/files.js`), la porte l'appelle — elle ne recopie pas sa discipline.
import { dateiEntfernen } from "../../lib/files.js";

/** 04.09.2026 — QUI REPREND UNE EINSATZ-FREIGABE DÉJÀ TRANCHÉE.
 *  La liste n'est pas un arbitrage : c'est EXACTEMENT celle que l'écran
 *  portait en dur (`abwesenheit/components/AbwesenheitenView.jsx`,
 *  `darfEntscheiden`) — « le décideur ou plus haut ». Elle vit désormais à UN
 *  seul endroit, à côté de la porte qu'elle garde, et l'écran la lit au lieu
 *  de la recopier. Un vrai domaine `SCHREIB_BEREICHE` (réglable par la
 *  Geschäftsführung) demanderait `src/lib/roles.js` — hors propriété de ce
 *  chantier ; la ligne à y poser est nommée dans le rendu. */
export const EINSATZ_FREIGABE_ROLLEN = ["einsatzleiter", "master", "chefin"];

/** 04.09.2026, ronde 7 — LE DROIT PASSE PAR LA MAISON, SANS TROU LE JOUR DU
 *  BRANCHEMENT. La ligne `einsatz_freigabe` de `SCHREIB_BEREICHE` appartient à
 *  `src/lib/roles.js` (hors de ce chantier). Tant qu'elle n'y est pas,
 *  `schreibRollen` rend `[]` pour un domaine inconnu — un swap sec aurait donc
 *  REFUSÉ TOUT LE MONDE, y compris la Geschäftsführung, le jour où il serait
 *  posé avant sa ligne. La porte lit donc `darfSchreiben` DÈS QUE le domaine
 *  existe, et retombe sinon sur la liste que l'écran portait déjà : le jour où
 *  la ligne arrive, la Geschäftsführung règle qui reprend une Freigabe, sans
 *  qu'une seule ligne ne bouge ici. */
export function darfEinsatzFreigabe(drole, schreibRechte = null) {
  const r = clean(drole);
  return SCHREIB_BEREICHE.einsatz_freigabe
    ? darfSchreiben("einsatz_freigabe", r, schreibRechte)
    : EINSATZ_FREIGABE_ROLLEN.includes(r);
}

/** 04.09.2026, ronde 7 — QUI REMET UNE PIÈCE DE LA VERWALTUNG DANS LE DOSSIER.
 *  Les portes de retour de ce module (document, Schulung, livraison PSA,
 *  marque de report) ne sont pas un arbitrage neuf : c'est EXACTEMENT le cercle
 *  qui pouvait déjà supprimer — l'écran « Verwaltung » (menu `verwaltung`) plus
 *  la Geschäftsführung. Elle vit à UN seul endroit, à côté des portes qu'elle
 *  garde, et l'écran la lit au lieu de la recopier (modèle
 *  `EINSATZ_FREIGABE_ROLLEN`, 04.09). */
export const VERWALTUNG_RUECKWEG_ROLLEN = ["master", "chefin", "verwaltung"];

/** Le refus de rôle des portes de retour — une seule phrase, un seul endroit. */
function rueckwegRolleWache(drole) {
  if (!VERWALTUNG_RUECKWEG_ROLLEN.includes(clean(drole)))
    throw new Error("Keine Berechtigung — die Verwaltung entscheidet darüber");
}

/** Le motif obligatoire (règle du 04.09 : une décision révisée NOMME pourquoi). */
function rueckwegGrundWache(grund) {
  const g = clean(grund);
  if (!g) throw new Error("Grund ist Pflicht — warum wird die Entscheidung zurückgenommen?");
  return g;
}

/** ⑤ LE VERROU DU MOIS CLOS, une seule fois écrit. Un magasin illisible ne se
 *  transforme PAS en refus (modèle `einsatzFreigabeZurueckziehen`) : on ne
 *  fabrique pas un « non » avec une panne de lecture. */
async function monatsWache(datum) {
  const monat = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return;
  let zu;
  try { zu = await abschlussRepository.istGeschlossen(monat); }
  catch { zu = false; }
  if (zu) throw new Error(`Monat ${monat} ist abgeschlossen — erst den Monat wieder öffnen`);
}

/** Une catégorie que le catalogue ne connaît pas ne condamne pas sa fiche :
 *  elle vaut « sonstiges ». Le catalogue est le miroir exact de l'enum
 *  `public.dokument_kategorie` — inventer une valeur ici ferait échouer
 *  l'écriture jumelle en base, pas seulement l'affichage. */
const kategorieOderSonstiges = (k) =>
  (DOKUMENT_KATEGORIEN.includes(k) ? k : "sonstiges");

export const VERWALTUNG_KEY = "state:verwaltung";
// n°403 (K-0166, 29.08 ; décision de Wilfrid du 02.09) — LA PORTE ÉCRAN N'EST
// PAS LA PORTE RÉSEAU. Un rôle kraftstoff lisait et écrivait state:verwaltung
// par REST alors que le menu lui cache « Dokumente & Scheine » et « Medizin.
// Unterlagen ». Fermer state:verwaltung casserait le Einsatzplan, la Paie, la
// vue du Mitarbeiter, le Teamleiter et le GF-Cockpit (tous lisent maDokumente
// pour la planification). La PERSONALAKTE — les fichiers, les notes et le
// journal des accès médicaux (Art. 9 DSGVO) — vit donc dans SA clé, fermée par
// RLS (migration 20260902140000_n403_personalakte.sql) ; state:verwaltung ne
// garde des documents que ce qui sert à planifier : type, dates, statut.
export const PERSONALAKTE_KEY = "state:personalakte";

// 28.09.2026 (F3) — CE LEVIER ETAIT UN LEVIER PEINT. Il rendait `"kv"` en dur,
// donc `app_config.read_from.verwaltung` ne commandait rien : poser le domaine
// à `tables` depuis System-Health n'avait aucun effet, et personne ne pouvait
// le savoir en lisant l'écran. Il passe par `backendFuer`, comme chat,
// kraftstoff, ln et notifications — défaut par défaut inchangé (`kv`), la
// migration du 12.09 posant elle-même `verwaltung` à `kv` dans `app_config`.
export function verwaltungBackend() {
  if (DEMO) return "kv";
  return backendFuer("verwaltung");
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "vw-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const LEER = {
  dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
  psaArtikel: [], psaBestellungen: [],
  // 04.09.2026, ronde 7 — LES CORBEILLES. Une pièce qui porte de l'argent ne
  // part pas par un `filter` sec : elle change d'étagère, et elle revient.
  schulungenPapierkorb: [], kostenPapierkorb: [],
  // 04.09.2026, ronde ABC (liste B) — LES TROIS DERNIERS `filter` SECS DE CE
  // MODULE. Un Dokumenttyp emporte la règle qui bloque la planification
  // (n°75) ; un PSA-Artikel emporte son stock ; une PSA-Bestellung emporte un
  // fournisseur, un montant et une date — de l'argent et une preuve. Les
  // trois déménagent maintenant d'étagère au lieu de disparaître.
  dokumentTypenPapierkorb: [], psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
  // Les types standard sont un point de départ, pas une règle qui répare le
  // catalogue à chaque ouverture. Une version persistée distingue le premier
  // semis des choix ultérieurs de la Verwaltung (renommer/supprimer inclus).
  dokumentTypenStandardVersion: 0,
  // 10.09.2026 — la fusion des doublons du catalogue s'est jouée une fois.
  dokumentTypenDublettenVersion: 0,
};
const norm = (s) => ({ ...LEER, ...(s || {}) });

// 11.09.2026 — v2 → v3 : LE PRÜFUNGSSCHEIN SE DÉCLINE PAR FONCTION.
// 11.09.2026 (17 h 50) — v3 → v4 : SA et SA W, ARB et ARB W partagent le leur.
const DOKUMENT_TYPEN_STANDARD_VERSION = 4;
const DOKUMENT_TYPEN_DUBLETTEN_VERSION = 1;

/** Les quatre pièces de base — celles qui ne nomment aucune fonction.
 *  Trois sont Pflicht (elles se demandent à tout le monde) ; le
 *  « Prüfungsschein » générique, lui, ne l'est pas : voir le bloc du semis
 *  v2 → v3 plus bas, où la raison est écrite au long. */
export const DOKUMENT_TYPEN_BASIS = [
  { name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true },
  { name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true },
  { name: "Prüfungsschein", kategorie: "pruefung", pflicht: false },
];

/** Le nom d'un Prüfungsschein de fonction, tel que la Verwaltung le lit dans
 *  son catalogue : « Prüfungsschein 375 HIB Hilfsbediener ». Le code, le sigle
 *  et le nom complet y sont, dans l'ordre du Nachweis — on ne demande à
 *  personne de connaître par cœur ce que vaut « 375 ». */
export const pruefungsscheinName = (f) => `Prüfungsschein ${f.code} ${f.kuerzel} ${f.name}`;

/** Le nom standard du Prüfungsschein d'un CODE — la même chaîne que ci-dessus,
 *  quand on n'a sous la main que « 175 » et non la ligne du catalogue. Rend ""
 *  pour un code que le catalogue ne connaît pas : on ne fabrique pas le nom
 *  d'un papier qui n'existe nulle part. */
export const pruefungsscheinNameVon = (code) => {
  const f = FUNKTIONS_KATALOG.find((x) => x.code === String(code));
  return f ? pruefungsscheinName(f) : "";
};

// ============================================================
//  07.10.2026 — LE NOM DU PRÜFUNGSSCHEIN SUIT LE SIGLE DE SA FONCTION.
//
//  Wilfrid, mot pour mot : « BE ( Bahnerder ) doit etre BAE et ATWS -B doit
//  etre ATWS -BED ». Le nom d'un Prüfungsschein standard porte le sigle
//  (« Prüfungsschein 250 BE Bahnerder ») ; un registre déjà semé le garderait
//  pour toujours, puisque le semis ne se rejoue pas (version). Ce passage
//  renomme le type, PAS les pièces : `typId` ne bouge pas, les exemplaires et
//  leur Prüfung suivent d'eux-mêmes.
//
//  IL NE TOUCHE QUE LE TYPE INTACT : nom EXACT de l'ancien standard, catégorie
//  « pruefung », vivant. Un type que la Verwaltung a renommé lui appartient.
//  S'il existe DÉJÀ un type vivant au nouveau nom, on ne renomme pas : deux
//  types du même nom feraient deux papiers indiscernables. Idempotent : après
//  le passage, plus aucun nom ancien ne correspond. Pur — l'appelant écrit.
// ============================================================
export function scheinSiglenNachziehen(dokumentTypen) {
  const liste = Array.isArray(dokumentTypen) ? dokumentTypen : [];
  const lebendeNamen = new Set(liste.filter((t) => t && !t.deletedAt).map((t) => clean(t.name)));
  const umbenannt = [];
  const out = liste.map((t) => {
    if (!t || t.deletedAt || t.kategorie !== "pruefung") return t;
    for (const [code, alte] of Object.entries(FRUEHERE_KUERZEL)) {
      const f = FUNKTIONS_KATALOG.find((x) => x.code === code);
      if (!f) continue;
      for (const k of alte) {
        const altName = pruefungsscheinName({ ...f, kuerzel: k });
        if (clean(t.name) !== altName) continue;
        const neuName = pruefungsscheinName(f);
        if (lebendeNamen.has(neuName)) return t;
        lebendeNamen.add(neuName);
        umbenannt.push({ id: t.id, vorher: altName, nachher: neuName });
        return { ...t, name: neuName };
      }
    }
    return t;
  });
  return { dokumentTypen: out, umbenannt };
}

// ============================================================
//  ORDRE DE WILFRID, 11.09.2026 (17 h 50), mot pour mot (Wortlaut n° 190 bis) :
//    « fusionne SA / SA W également ARB et ARB W dans les Prüfungsscheine ».
//
//  CE QUI FUSIONNE, ET CE QUI NE FUSIONNE PAS. Le catalogue des FONCTIONS ne
//  bouge pas d'une ligne : treize codes, « 175 SA W » reste une fonction que
//  la Schicht porte, que le Nachweis paie et que le Funktionszusatz connaît.
//  Ce qui fusionne, c'est le PAPIER : un seul Prüfungsschein couvre le Sakra
//  ET le Sakra Weiche, un seul couvre l'Arbeiter ET l'Arbeiter Weiche. Le
//  registre des types passe donc de treize Prüfungsscheine à ONZE, et les
//  deux survivants NOMMENT chacun leurs deux fonctions — l'écran le dit
//  (« ⚙ Voraussetzung für 150 SA · 175 SA W »), la règle les ferme ensemble,
//  et le refus nomme la fonction DEMANDÉE (« nicht planbar als SA W »).
//
//  LA TABLE EST LA SOURCE UNIQUE. Elle se lit « la fonction 175 est couverte
//  par le Schein de la fonction 150 ». Le semis, la migration v3 → v4, les
//  bancs et la recette d'écran la lisent ; personne ne la recopie.
// ============================================================
export const PRUEFUNGSSCHEIN_FUSIONEN = { "175": "150", "225": "200" };

/** Les fonctions qu'un Prüfungsschein couvre : la sienne d'abord, puis celles
 *  qu'il absorbe, dans l'ordre du Nachweis. C'est cet ordre que l'écran rend. */
export const pruefungsscheinFunktionen = (code) => [String(code),
  ...FUNKTIONS_KATALOG.filter((f) => PRUEFUNGSSCHEIN_FUSIONEN[f.code] === String(code))
    .map((f) => f.code)];

/** ORDRE DU CEO, 11.09.2026 (Wortlaut n° 190) : « Tu as toutes les fonctions
 *  possibles : adapte le blocage et le Prüfungsschein pro Fonction ». Onze depuis le
 *  17 h 50 du même jour : les onze lignes du catalogue qui ne sont pas
 *  absorbées, celles de SA et d'ARB portant chacune DEUX fonctions. Aucun
 *  n'est Pflicht : un homme qui n'est pas Hilfsbediener n'a rien à prouver
 *  comme Hilfsbediener. */
export const PRUEFUNGSSCHEIN_TYPEN_STANDARD = FUNKTIONS_KATALOG
  .filter((f) => !PRUEFUNGSSCHEIN_FUSIONEN[f.code])
  .map((f) => ({
    name: pruefungsscheinName(f),
    kategorie: "pruefung",
    pflicht: false,
    voraussetzungFuerFunktionen: pruefungsscheinFunktionen(f.code),
    warnungTage: [30, 7],
  }));

export const DOKUMENT_TYPEN_STANDARD = [...DOKUMENT_TYPEN_BASIS, ...PRUEFUNGSSCHEIN_TYPEN_STANDARD];

// ---------- n°403 : la Personalakte, à part ----------
/** Ce qui, d'un document, ne sert PAS à planifier : le fichier, son nom, la note. */
const SENSIBEL = ["dateiId", "fname", "notiz"];
const LEERE_AKTE = () => ({ dokumente: {}, medizinischZugriffe: [] });
/** Rend la Personalakte, ou null quand elle est hors de portée (RLS : la ligne
 *  n'est simplement pas rendue — pas un 401, pas une session morte). */
async function akteLesen() {
  try {
    const A = await sGet(PERSONALAKTE_KEY, null);
    if (!A || typeof A !== "object") return null;
    return { dokumente: A.dokumente && typeof A.dokumente === "object" ? A.dokumente : {},
      medizinischZugriffe: Array.isArray(A.medizinischZugriffe) ? A.medizinischZugriffe : [] };
  } catch { return null; }
}
/** La lecture que l'écran reçoit : les documents publics, complétés de leur
 *  part sensible quand la Personalakte est lisible. */
function zusammenfuehren(S, A) {
  if (!A) return { ...S, medizinischZugriffe: Array.isArray(S.medizinischZugriffe) ? S.medizinischZugriffe : [] };
  const maDokumente = (S.maDokumente || []).map((d) => {
    const s = A.dokumente[d.id];
    if (!s) return d;
    const { pruefungNotiz, ...rest } = s;
    const pruefung = pruefungNotiz != null && d.pruefung ? { pruefung: { ...d.pruefung, notiz: pruefungNotiz } } : {};
    return { ...d, ...rest, ...pruefung };
  });
  const zugriffe = A.medizinischZugriffe.length ? A.medizinischZugriffe : (S.medizinischZugriffe || []);
  return { ...S, maDokumente, medizinischZugriffe: zugriffe };
}
/** Un document sans sa part sensible — ce que state:verwaltung garde. */
function ohneSensibles(d) {
  const o = { ...d };
  for (const k of SENSIBEL) delete o[k];
  if (o.pruefung && o.pruefung.notiz != null) { const { notiz, ...p } = o.pruefung; void notiz; o.pruefung = p; }
  return o;
}
const zahl = (v) => (v == null || String(v) === "" ? null : +v);
// Statuts de Bestellung admissibles à la saisie (la livraison passe par liefern).
const PSA_STATUS_SET = new Set(["offen", "bestellt"]);

// ============================================================
//  Backend KV — sidecar state:verwaltung
// ============================================================
const kv = {
  async uebersicht() {
    // n°403 : la Personalakte complète la lecture quand elle est lisible.
    return zusammenfuehren(norm(await sGet(VERWALTUNG_KEY, null)), await akteLesen());
  },

  /** n°403 — LE DÉMÉNAGEMENT, idempotent : ce que state:verwaltung porte
   *  encore de sensible (fichiers, notes, accès médicaux) passe dans la
   *  Personalakte, et state:verwaltung ne garde que le planifiable. Appelé au
   *  montage de l'écran Verwaltung (rôles habilités) ; la migration SQL fait le
   *  même geste côté serveur pour ce qui dormait déjà en production. */
  async personalakteTrennen() {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const sensibleDocs = (S.maDokumente || []).filter((d) => d && (SENSIBEL.some((k) => d[k] != null) || (d.pruefung && d.pruefung.notiz != null)));
    const zugriffe = Array.isArray(S.medizinischZugriffe) ? S.medizinischZugriffe : [];
    if (!sensibleDocs.length && !zugriffe.length) return { verschoben: 0 };
    const A = (await akteLesen()) || LEERE_AKTE();
    const dokumente = { ...A.dokumente };
    for (const d of sensibleDocs) {
      const teil = {};
      for (const k of SENSIBEL) if (d[k] != null) teil[k] = d[k];
      if (d.pruefung && d.pruefung.notiz != null) teil.pruefungNotiz = d.pruefung.notiz;
      dokumente[d.id] = { ...(dokumente[d.id] || {}), ...teil };
    }
    const bekannt = new Set(A.medizinischZugriffe.map((z) => z && z.id));
    await sSet(PERSONALAKTE_KEY, { ...A, dokumente,
      medizinischZugriffe: [...zugriffe.filter((z) => z && !bekannt.has(z.id)), ...A.medizinischZugriffe] });
    await sSet(VERWALTUNG_KEY, { ...S, medizinischZugriffe: [], maDokumente: (S.maDokumente || []).map(ohneSensibles) });
    // n°158 : aucune écriture muette — un déménagement se dit, avec ses comptes.
    await spure({ aktion: "personalakte_getrennt", akteur: "System",
      details: { dokumente: sensibleDocs.length, medizinischZugriffe: zugriffe.length } });
    return { verschoben: sensibleDocs.length + zugriffe.length };
  },

  // ---------- Dokumenttypen (catalogue) ----------
  async dokumentTypSpeichern(typ) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    // DÉFAUT 21.08, deuxième moitié. Une catégorie déjà ENREGISTRÉE et
    // inconnue du catalogue condamnait sa fiche : toute réécriture repassait
    // par la validation, qui la refusait, et l'écran n'offre aucun moyen de
    // corriger un champ qu'il n'affiche même pas. On ramène donc une valeur
    // illisible sur « sonstiges » AVANT de valider — la saisie de l'écran,
    // elle, reste contrôlée, puisqu'un formulaire ne propose que des
    // catégories valables. On répare au passage, on ne bloque plus.
    const gereinigt = { ...typ, kategorie: kategorieOderSonstiges(typ && typ.kategorie) };
    const fehler = dokumentTypFehler(gereinigt, S.dokumentTypen);
    if (fehler) throw new Error(fehler);
    // S22 (05.09.2026) — LES PALIERS D'ALERTE SE RÈGLENT, ET ILS SE
    // NORMALISENT ICI. L'écran envoie ce que la main a tapé (« 60, 30, 7 »,
    // « 60/30/7 », un tableau déjà propre) ; le magasin n'écrit que des
    // entiers uniques, du plus large au plus serré. Une saisie vide retombe
    // sur WARNUNG_STANDARD : une échéance sans alerte serait un piège.
    const warnungTage = warnungTageParsen(
      gereinigt.warnungTage != null ? gereinigt.warnungTage : typ.warnungTage);
    // n°473 : les graphies que le catalogue ne reconnaît pas, mesurées AVANT
    // la normalisation — une par une, pour pouvoir les nommer.
    const verworfen = (Array.isArray(typ.voraussetzungFuerFunktionen) ? typ.voraussetzungFuerFunktionen : [])
      .filter((x) => !normCodes([x]).length);
    const felder = {
      name: clean(gereinigt.name),
      kategorie: gereinigt.kategorie,
      // n°473 (12.10.2026, constat VT2609 n°56) — LA LISTE PART AU MIROIR,
      // ELLE SORT DONC D'ICI DANS L'ÉCRITURE DU CATALOGUE. Le miroir SQL
      // (`funktions_code`, migration 20260911100000) compare par le code à
      // trois chiffres en tête et NE connaît PAS les anciennes graphies : son
      // commentaire dit en toutes lettres qu'il compte sur l'application pour
      // les avoir réécrites avant l'envoi. Ce champ était écrit BRUT : un
      // « HIBA » saisi ici restait « HIBA » au miroir, que le serveur ne
      // rapprochait d'aucune fonction, pendant que l'application le lisait
      // « 375 HIB ». `normCodes` ramène chaque graphie sur son libellé de
      // catalogue, sans doublon et triée par numéro.
      //
      // Rien n'est REFUSÉ ici, et c'est délibéré : un type déjà enregistré
      // dont une ligne ne désigne plus aucune fonction serait condamné (le
      // piège du 21.08 sur `kategorie`, juste au-dessus). Ce qui tombe est
      // donc NOMMÉ au Verlauf (`funktionenVerworfen`) plutôt que tu.
      voraussetzungFuerFunktionen: normCodes(typ.voraussetzungFuerFunktionen),
      // n°75 : PFLICHT = exigé de tout le monde — un Pflicht-Dokument
      // manquant/abgelaufen bloque le Mitarbeiter pour TOUTES les fonctions.
      //
      // 11.09.2026 — CE CHAMP NE SE DEVINE PLUS À PARTIR DES FONCTIONS. Il se
      // déduisait de `voraussetzungFuerFunktionen.length > 0` : un type exigé
      // pour la seule fonction HIB devenait donc Pflicht à l'enregistrement, et
      // fermait toutes les fonctions — la liste qu'on venait d'écrire ne
      // servait plus à rien. Depuis l'ordre du CEO du 11.09, ce sont deux
      // régimes distincts : Pflicht (tout le monde) OU une liste de fonctions
      // (celles-là seulement). Sans champ, un type n'est pas Pflicht ; s'il
      // porte des fonctions, ce sont elles qui décident (verwaltung/logic.js
      // `istVoraussetzung`).
      pflicht: !!typ.pflicht,
      warnungTage: warnungTage.length ? warnungTage : [...WARNUNG_STANDARD],
    };
    const alt = typ.id && S.dokumentTypen.find((t) => t.id === typ.id);
    const neu = alt ? { ...alt, ...felder } : { id: typ.id || uid(), ...felder };
    await sSet(VERWALTUNG_KEY, {
      ...S,
      dokumentTypen: alt ? S.dokumentTypen.map((t) => (t.id === neu.id ? neu : t)) : [...S.dokumentTypen, neu],
    });
    // n°415 (K-0215, mesuré en production le 28.08) : créer un type ou
    // basculer son Pflicht n'écrivait AUCUNE ligne au journal — alors que le
    // supprimer en écrivait une. Un registre « frei programmierbar » (n°70)
    // sans trace de ses gestes est un registre dont personne ne peut relire
    // l'histoire. La bascule Pflicht est nommée à part : c'est elle qui bloque
    // ou libère un Mitarbeiter pour TOUTES les fonctions (n°75).
    const pflichtGeaendert = alt && !!alt.pflicht !== !!neu.pflicht;
    // S22 (05.09.2026) — changer les paliers change QUAND la maison est
    // prévenue : la ligne doit dire l'avant et l'après, comme la bascule
    // Pflicht dit le sien (n°158 : aucune écriture muette).
    const stufenAlt = warnungTageParsen(alt && alt.warnungTage).join(", ");
    const stufenNeu = neu.warnungTage.join(", ");
    const stufenGeaendert = !!alt && !pflichtGeaendert && stufenAlt !== stufenNeu;
    await spure({
      aktion: !alt ? "dokumenttyp_angelegt"
        : pflichtGeaendert ? "dokumenttyp_pflicht_geaendert"
        : stufenGeaendert ? "dokumenttyp_warnstufen_geaendert" : "dokumenttyp_geaendert",
      akteur: typ.akteur || null, ref: neu.id,
      vorher: !alt ? null : pflichtGeaendert ? (alt.pflicht ? "Pflicht" : "optional")
        : stufenGeaendert ? stufenAlt + " Tage" : alt.name,
      nachher: pflichtGeaendert ? (neu.pflicht ? "Pflicht" : "optional")
        : stufenGeaendert ? stufenNeu + " Tage" : neu.name,
      details: { name: neu.name, kategorie: neu.kategorie, pflicht: !!neu.pflicht,
        funktionen: neu.voraussetzungFuerFunktionen, warnungTage: neu.warnungTage,
        // n°473 : ce que le catalogue n'a pas reconnu, dit au lieu d'être tu.
        ...(verworfen.length ? { funktionenVerworfen: verworfen } : {}) },
    });
    return neu;
  },

  /** n°402 (K-0151) — LA BASCULE PFLICHT LIT L'ÉTAT ÉCRIT, JAMAIS L'ÉCRAN.
   *  L'écran basculait avec `{ ...t, pflicht: !t.pflicht }` où `t` est le
   *  rendu capturé par la closure : deux clics coup sur coup lisaient le même
   *  `t` et écrivaient la même valeur — un seul bascule net sur deux gestes.
   *  Ici, la valeur cible se calcule sur ce que le magasin porte à l'instant
   *  de l'écriture (le repository est sérialisé par clé) : deux bascules
   *  font deux bascules. */
  async dokumentTypPflichtUmschalten(id, akteur) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const typ = S.dokumentTypen.find((t) => t.id === id);
    if (!typ) throw new Error("Dokumenttyp nicht gefunden");
    // La même lecture que dokumentTypSpeichern. 11.09.2026 : la bascule porte
    // sur le SEUL drapeau « exigé de tout le monde » — la liste de fonctions
    // vit à côté, et deux clics ne doivent pas l'effacer ni la contredire.
    return kv.dokumentTypSpeichern({ ...typ, pflicht: !typ.pflicht, akteur });
  },

  /** n°70 : le registre est FREI programmierbar — löschen inclus. Un typ
   *  encore porté par des Dokumente ne part pas en silence : on refuse,
   *  l'humain retire d'abord les documents (rien ne s'orphelinise). */
  async dokumentTypLoeschen(id, akteur, grund) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const typ = S.dokumentTypen.find((t) => t.id === id);
    if (!typ) throw new Error("Dokumenttyp nicht gefunden");
    const traeger = (S.maDokumente || []).filter((d) => d.typId === id && !d.deletedAt).length;
    if (traeger > 0)
      throw new Error(`Noch ${traeger} Dokument(e) dieses Typs — erst entfernen, dann löschen.`);
    // 17.09.2026 (Gate Sweep ⑤) — retirer un type de document, c'est LEVER une
    // règle qui bloque des hommes (n°75) : le journal doit dire pourquoi. Le
    // motif se demande APRÈS le refus le plus précis : à qui tente de
    // supprimer un type encore porté, on répond d'abord ce qui l'en empêche.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    // 04.09.2026, ronde ABC — LA CORBEILLE, PAS UN `filter` SEC. Un
    // Dokumenttyp `pflicht` est la RÈGLE qui bloque un homme pour toutes ses
    // fonctions quand son Schein a expiré (n°75) : le supprimer LÈVE ce
    // blocage pour toute la maison. Le recréer « à l'identique » lui donne un
    // id neuf — les documents déjà saisis ne le retrouvent pas. La pièce
    // déménage donc dans `dokumentTypenPapierkorb` (même magasin, autre
    // étagère : `dokumentTypen` reste la seule liste que lisent les quatre
    // lecteurs de règles) et elle revient par `dokumentTypWiederherstellen`.
    const korb = Array.isArray(S.dokumentTypenPapierkorb) ? S.dokumentTypenPapierkorb : [];
    const g = clean(grund) || null;
    await sSet(VERWALTUNG_KEY, { ...S,
      dokumentTypen: S.dokumentTypen.filter((t) => t.id !== id),
      dokumentTypenPapierkorb: [...korb.filter((x) => x && x.id !== id),
        { ...typ, geloescht: true, deletedAt: new Date().toISOString(),
          geloeschtVon: akteur || null, geloeschtGrund: g }] });
    await logEreignis({ domaene: "verwaltung", aktion: "dokumenttyp_geloescht",
      akteur: akteur || "Verwaltung", ref: id,
      vorher: typ.name, nachher: null, grund: g,
      details: { kategorie: typ.kategorie, funktionen: typ.voraussetzungFuerFunktionen,
        pflicht: !!typ.pflicht, papierkorb: true } });
    return true;
  },

  /** 04.09.2026, ronde ABC — LE RETOUR DU DOKUMENTTYP.
   *  ① rôle habilité ② motif obligatoire ③ Verlauf avant → après ④ cloche à la
   *  Verwaltung — le type revient avec SON id, donc les documents déjà saisis
   *  le retrouvent, et la règle `pflicht` qu'il portait reprend son effet sur
   *  la planification de tout le monde. ⑤ pas de mois : un catalogue de règles
   *  n'a pas de date d'argent — le mois clos ne dit rien ici, et inventer un
   *  refus sur le mois du CLIC ferait mentir la garde. */
  async dokumentTypWiederherstellen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.dokumentTypenPapierkorb) ? S.dokumentTypenPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("Dokumenttyp nicht im Papierkorb");
    if (S.dokumentTypen.some((t) => t.id === id)) throw new Error("Dokumenttyp ist bereits wiederhergestellt");
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, ...rein } = alt;
    void geloescht; void geloeschtVon; void geloeschtGrund;
    const neu = { ...rein, wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    await sSet(VERWALTUNG_KEY, { ...S,
      dokumentTypen: [...S.dokumentTypen, neu],
      dokumentTypenPapierkorb: korb.filter((x) => x && x.id !== id) });
    await spure({ aktion: "dokumenttyp_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "gelöscht", nachher: neu.name || "—", grund: g,
      details: { name: neu.name, kategorie: neu.kategorie, pflicht: !!neu.pflicht,
        entferntAm: deletedAt || null, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "dokumenttyp_wiederhergestellt", prioritaet: "normal",
        id: "dokumenttyp-zurueck-" + id,
        titel: "Dokumenttyp wiederhergestellt",
        text: (neu.name || "") + " · " + g, ziel: { view: "dokumente" } });
    } catch (err) { console.warn("[verwaltung] Glocke Dokumenttyp-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  /** Suppression définitive d'un type déjà placé dans la corbeille. Les
   *  documents actifs OU archivés qui le référencent doivent partir d'abord :
   *  autrement leur dossier perdrait son libellé et deviendrait orphelin. */
  async dokumentTypEndgueltigLoeschen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.dokumentTypenPapierkorb) ? S.dokumentTypenPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("Dokumenttyp nicht im Papierkorb");
    if (S.dokumentTypen.some((t) => t.id === id))
      throw new Error("Erst entfernen, dann endgültig löschen — der Dokumenttyp ist noch aktiv");
    const traeger = (S.maDokumente || []).filter((d) => d && d.typId === id).length;
    if (traeger > 0)
      throw new Error(`Noch ${traeger} Dokument(e) dieses Typs in den Akten — erst endgültig löschen, dann den Dokumenttyp endgültig löschen.`);
    await sSet(VERWALTUNG_KEY, { ...S,
      dokumentTypenPapierkorb: korb.filter((x) => x && x.id !== id) });
    await spure({ aktion: "dokumenttyp_endgueltig_geloescht", akteur: akteur || null, ref: id,
      vorher: alt.name || "Papierkorb", nachher: "endgültig gelöscht", grund: g,
      details: { name: alt.name || null, kategorie: alt.kategorie || null,
        entferntAm: alt.deletedAt || null, rolle: clean(drole) } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { id, endgueltig: true };
  },

  // ---------- Documents d'un MA (status dérivé par la logic) ----------
  async dokumentSpeichern(dok) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const fehler = dokumentFehler(dok);
    if (fehler) throw new Error(fehler);
    // n°403 : ce qui sert à planifier reste ici ; le fichier, son nom et la
    // note partent dans la Personalakte (voir SENSIBEL).
    const felder = {
      mitarbeiterId: dok.mitarbeiterId,
      typId: dok.typId,
      ausgestelltAm: dok.ausgestelltAm || null,
      ablaufAm: dok.ablaufAm || null,
    };
    const sensibel = {
      dateiId: dok.dateiId || null,
      fname: dok.fname || null,
      notiz: clean(dok.notiz) || null,
    };
    // Bloc 9 : la Verwaltung peut contrôler EN sauvegardant (checkbox
    // « geprüft ») — sinon le document reste « noch nicht kontrolliert »
    // et BLOQUE la planification jusqu'au contrôle.
    const alt = dok.id && S.maDokumente.find((d) => d.id === dok.id);
    // AUDIT 06.08 (JOSAN-P1-025) — `am` était horodaté à MAINTENANT à chaque
    // enregistrement. Renouveler l'échéance d'un document (le geste courant :
    // le BÜP a été refait, on saisit la nouvelle date) réécrivait donc sa date
    // de contrôle à aujourd'hui, sous le nom de celui qui l'avait contrôlé
    // des semaines plus tôt. Le Bloc 9 exige « personne ayant vérifié ; DATE DE
    // VÉRIFICATION » — une date qui bouge sans vérification ne documente rien,
    // elle maquille. On ne réhorodate donc que si le CONTRÔLE change vraiment.
    const pruefung = dok.pruefung && ["geprueft", "unklar", "ungueltig"].includes(dok.pruefung.status)
      ? (() => {
        const a = (alt && alt.pruefung) || null;
        const wer = clean(dok.pruefung.wer) || null;
        const unveraendert = a && a.status === dok.pruefung.status && (a.wer || null) === wer && a.am;
        return { status: dok.pruefung.status, wer,
          am: unveraendert ? a.am : new Date().toISOString(),
          notiz: clean(dok.pruefung.notiz) || null };
      })()
      : undefined;
    // n°403 : la note de contrôle est sensible — elle suit le fichier.
    const pruefungOeffentlich = pruefung ? { status: pruefung.status, wer: pruefung.wer, am: pruefung.am } : undefined;
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Wilfrid) — UN DOUBLE
    // ENVOI N'EST PAS DEUX PIECES AU DOSSIER. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux versements de la meme piece posaient 2 pieces au dossier de m01, dont l'echeance se rappelait ensuite deux fois.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` l.334 et
    // `berichtSpeichern` l.1152) : une clef deja vue rend l'ecriture deja
    // faite, sans erreur rendue a l'appelant et sans second effet.
    const clientRequestId = !dok.id ? (clean(dok.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.maDokumente.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt
      ? { ...ohneSensibles(alt), ...felder, ...(pruefungOeffentlich ? { pruefung: pruefungOeffentlich } : {}) }
      : { id: dok.id || uid(), ...felder, ...(pruefungOeffentlich ? { pruefung: pruefungOeffentlich } : {}),
          clientRequestId, deletedAt: null, createdAt: new Date().toISOString() };
    const A = (await akteLesen()) || LEERE_AKTE();
    await sSet(PERSONALAKTE_KEY, { ...A, dokumente: { ...A.dokumente,
      [neu.id]: { ...(A.dokumente[neu.id] || {}), ...sensibel, ...(pruefung ? { pruefungNotiz: pruefung.notiz } : {}) } } });
    await sSet(VERWALTUNG_KEY, {
      ...S,
      maDokumente: alt ? S.maDokumente.map((d) => (d.id === neu.id ? neu : d)) : [...S.maDokumente, neu],
    });
    // n°158 : le CONTRÔLE d'un document était tracé (dokumentPruefen) et sa
    // SAISIE ne l'était pas — or c'est elle qui porte l'Ablaufdatum, celui qui
    // bloque la planification J-30/J-7.
    // 05.09.2026, S39 — LE NOM DU FICHIER MÉDICAL FUYAIT PAR LA SAISIE.
    // Le n°403 range `fname` dans la Personalakte fermée pour qu'il ne se
    // promène pas, et A13 vérifie déjà que l'OUVERTURE d'un médical ne le
    // nomme pas. La SAISIE, elle, l'écrivait tel quel au Verlauf : après une
    // purge (Art. 17, `dokumentEndgueltigLoeschen`), « g25-frei-2025.pdf »
    // restait donc lisible dans le journal — la pièce détruite, son nom non.
    // Pour un médical, la ligne dit qu'un fichier EST là, jamais lequel.
    const medTyp = (S.dokumentTypen || []).find((t) => t.id === neu.typId) || null;
    const heikel = medTyp ? istMedizinisch(medTyp.kategorie) : false;
    await spure({ aktion: alt ? "dokument_geaendert" : "dokument_erfasst", ref: neu.id,
      vorher: alt ? (alt.ablaufAm || "—") : null, nachher: neu.ablaufAm || "—",
      details: { mitarbeiterId: neu.mitarbeiterId, typId: neu.typId,
        fname: heikel ? null : sensibel.fname,
        ...(heikel ? { datei: sensibel.fname ? "vorhanden" : "keine" } : {}) } });
    return { ...neu, ...sensibel, ...(pruefung ? { pruefung } : {}) };
  },

  // ------------------------------------------------------------
  //  05.09.2026, S39 — LE RETRAIT ÉTAIT ANONYME, ET L'HOMME N'EN SAVAIT RIEN.
  //
  //  MESURÉ (S39, « Das Medizinische ist löschbar — und alles andere bleibt ») :
  //  le RETOUR d'une pièce (`dokumentWiederherstellen`, juste dessous) porte
  //  depuis le 04.09 ses cinq conditions — rôle, motif, Verlauf nommé, cloche,
  //  mois clos. Le RETRAIT, lui, n'en portait AUCUNE : sa ligne de Verlauf
  //  partait sans `akteur` — le journal savait dire qu'un document médical
  //  avait disparu, jamais PAR QUI — et l'homme dont c'est la pièce n'apprenait
  //  rien du tout. Le scénario attend « ein medizinisches Dokument wurde
  //  gelöscht, am 28.09.2026, durch Sabine Reuter » plus une cloche chez lui :
  //  deux phrases que la maison ne savait pas dire.
  //
  //  CE QUI NE CHANGE PAS : le retrait reste une ARCHIVE (`deletedAt`), jamais
  //  une destruction — la purge est une AUTRE porte, plus haut gardée
  //  (`dokumentEndgueltigLoeschen`, juste dessous). Et la trace ne nomme JAMAIS
  //  le fichier ni la note : l'EXISTENCE se trace, le CONTENU jamais (Art. 9
  //  DSGVO, n°403 — le sensible vit dans la Personalakte, pas au Verlauf).
  //
  //  COMPATIBILITÉ : l'ancien appel `dokumentLoeschen(id)` reste vrai. Le
  //  second argument est optionnel — un appelant qui ne se nomme pas retombe
  //  sur l'acteur de session (`verlaufAkteur`), et à défaut la ligne dit ce
  //  qu'elle sait sans inventer un nom.
  // ------------------------------------------------------------
  async dokumentLoeschen(id, { akteur = null, grund = "" } = {}) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const altD = S.maDokumente.find((d) => d.id === id) || null;
    // 17.09.2026 (Gate Sweep ⑤ / ⑦) — le motif est dû, et un document déjà
    // archivé ne s'archive pas une seconde fois (ni sa cloche, ni sa ligne).
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (altD && altD.deletedAt) return { schon: true, dokument: altD };
    const wer = clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || null;
    const g = clean(grund);
    const typ = altD ? (S.dokumentTypen || []).find((t) => t.id === altD.typId) || null : null;
    const kategorie = typ ? kategorieOderSonstiges(typ.kategorie) : null;
    await sSet(VERWALTUNG_KEY, {
      ...S,
      maDokumente: S.maDokumente.map((d) => (d.id === id ? { ...d, deletedAt: new Date().toISOString() } : d)),
    });
    await spure({ aktion: "dokument_geloescht", akteur: wer, ref: id,
      ...(g ? { grund: g } : {}),
      vorher: altD ? (altD.ablaufAm || "—") : null, nachher: null,
      details: altD ? { mitarbeiterId: altD.mitarbeiterId, typId: altD.typId, kategorie } : null });
    // ④ LA CLOCHE À CELUI DONT C'EST LA PIÈCE. Elle part à LUI seul (`ma:`),
    // pas à la Disposition : c'est son dossier. Elle nomme le TYPE — il en est
    // le porteur, il a le droit de savoir laquelle — et jamais le fichier.
    if (altD && altD.mitarbeiterId)
      await melde({ an: "ma:" + altD.mitarbeiterId, typ: "dokument_geloescht",
        prioritaet: "wichtig", id: "dokument-geloescht:" + id,
        titel: tt("Dokument aus deiner Personalakte entfernt"),
        text: [(typ && typ.name) || tt("Dokument"), wer ? `${tt("durch")} ${wer}` : "", g]
          .filter(Boolean).join(" · "),
        ziel: { tab: "profil" } });
    return { id };
  },

  // ------------------------------------------------------------
  //  05.09.2026, S39 — LA PURGE N'EXISTAIT PAS, ET C'EST UN DROIT.
  //
  //  MESURÉ : `dokumentLoeschen` archive (`deletedAt`) et le sensible RESTE —
  //  `fname` et `dateiId` dorment dans la Personalakte pour toujours. Tant
  //  qu'il s'agit d'un BÜP retiré par erreur, c'est la bonne doctrine (n°430 :
  //  rien n'est détruit, tout se relit). Mais le salarié qui demande le retrait
  //  de sa pièce MÉDICALE exerce un droit (Art. 17 DSGVO) que l'archive ne
  //  satisfait pas : le nom du fichier médical restait indexé, lisible de qui
  //  ouvre le magasin. AUCUNE porte ne l'effaçait — le scénario S39 attend
  //  « 0 occurrence de g25-frei-2025.pdf » et ne pouvait pas l'obtenir.
  //
  //  LES CINQ CONDITIONS DU 04.09, PLUS UNE :
  //   ① rôle habilité (`VERWALTUNG_RUECKWEG_ROLLEN`) — qui peut ramener peut
  //     détruire, et personne d'autre ;
  //   ② MOTIF obligatoire — une destruction sans raison écrite n'existe pas ;
  //   ③ ligne de Verlauf avant → après, NOMMÉE, sans le nom du fichier : la
  //     trace de l'EXISTENCE survit à la pièce, c'est tout son objet (« la
  //     disparition sans aucune trace » est une signature d'échec du scénario) ;
  //   ④ la cloche au porteur, et une à la Verwaltung ;
  //   ⑤ le verrou du mois CLOS, sur le mois du RETRAIT (`deletedAt`) ;
  //   ⑥ LE PASSAGE PAR LA CORBEILLE D'ABORD. On ne purge que ce qui est déjà
  //     archivé : deux gestes, deux décisions, et entre les deux le retour
  //     reste ouvert. Un seul clic ne détruit rien — et un second clic sur la
  //     même pièce ne trouve plus rien à détruire (« Dokument nicht gefunden »),
  //     donc il ne peut pas emporter la voisine.
  // ------------------------------------------------------------
  async dokumentEndgueltigLoeschen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.maDokumente.find((d) => d.id === id) || null;
    if (!alt) throw new Error("Dokument nicht gefunden");
    if (!alt.deletedAt)
      throw new Error("Erst entfernen, dann endgültig löschen — das Dokument liegt noch in der Akte");
    await monatsWache(alt.deletedAt);
    const typ = (S.dokumentTypen || []).find((t) => t.id === alt.typId) || null;
    const kategorie = typ ? kategorieOderSonstiges(typ.kategorie) : null;
    const wer = clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || null;
    // Le sensible part AVEC la pièce : fichier, nom de fichier, note de
    // contrôle. C'est là que vivait `g25-frei-2025.pdf` (n°403).
    const A = (await akteLesen()) || LEERE_AKTE();
    const dokumente = { ...(A.dokumente || {}) };
    const sensibelWeg = !!dokumente[id];
    const dateiId = clean((dokumente[id] || {}).dateiId) || null;
    delete dokumente[id];
    await sSet(PERSONALAKTE_KEY, { ...A, dokumente });
    await sSet(VERWALTUNG_KEY, { ...S,
      maDokumente: S.maDokumente.filter((d) => d.id !== id) });
    // ⑦ LE FICHIER LUI-MÊME. Le pointeur vient de partir ; le binaire vivait
    // sous `file:<dateiId>` avec son `name` dedans, et sa ligne dans
    // `state:fileindex`. Sans cette porte, la purge Art. 17 laissait le
    // scanné médical au magasin — invisible de tout écran, présent dans
    // chaque sauvegarde. Un `dateiId` encore revendiqué par une AUTRE pièce
    // n'est pas détruit : on purge la sienne, jamais celle du voisin.
    const nochBeansprucht = !!dateiId
      && Object.values(dokumente).some((d) => d && d.dateiId === dateiId);
    const dateiWeg = dateiId && !nochBeansprucht ? await dateiEntfernen(dateiId) : null;
    await spure({ aktion: "dokument_endgueltig_geloescht", akteur: wer, ref: id,
      vorher: "Papierkorb", nachher: "endgültig gelöscht", grund: g,
      details: { mitarbeiterId: alt.mitarbeiterId, typId: alt.typId, kategorie,
        entferntAm: alt.deletedAt, rolle: clean(drole),
        datei: sensibelWeg ? "entfernt" : "keine",
        // Ce que la trace dit du FICHIER : qu'il a été détruit, jamais son
        // nom (Art. 9 — l'existence se trace, le contenu jamais).
        ...(dateiId ? { binaer: nochBeansprucht ? "noch beansprucht"
          : dateiWeg && dateiWeg.datei ? "vernichtet" : "nicht gefunden",
        indexzeile: dateiWeg && dateiWeg.zeile ? "entfernt" : "keine" } : {}) } });
    if (alt.mitarbeiterId)
      await melde({ an: "ma:" + alt.mitarbeiterId, typ: "dokument_geloescht",
        prioritaet: "wichtig", id: "dokument-endgueltig:" + id,
        titel: tt("Dokument endgültig gelöscht"),
        text: [(typ && typ.name) || tt("Dokument"), g].filter(Boolean).join(" · "),
        ziel: { tab: "profil" } });
    await melde({ an: "dispo:verwaltung", typ: "dokument_geloescht",
      prioritaet: "normal", id: "dokument-endgueltig-vw:" + id,
      titel: tt("Dokument endgültig gelöscht"), text: g,
      ziel: { view: "dokumente" } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { id, endgueltig: true, dateiEntfernt: sensibelWeg,
      binaerEntfernt: !!(dateiWeg && dateiWeg.datei),
      indexzeileEntfernt: !!(dateiWeg && dateiWeg.zeile) };
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LE DOCUMENT RETIRÉ N'AVAIT PAS DE RETOUR.
  //
  //  MESURÉ (audit SZENARIEN / ENTSCHEIDUNGEN-OHNE-RUECKWEG) :
  //  `dokumentLoeschen` (juste au-dessus) pose un `deletedAt` — la pièce est
  //  donc ARCHIVÉE, pas détruite — mais AUCUNE porte ne la ramène, et
  //  `dokumentSpeichern` recopie `alt` AVEC son `deletedAt` : ressaisir le même
  //  document ne le fait pas revenir non plus. Un Bahnarzt retiré par erreur
  //  laisse l'homme « nicht planbar » pour toujours : il ne part plus sur
  //  chantier, donc il n'est plus payé. C'est de la dignité ET de l'argent,
  //  pour un geste que la maison faisait déjà à moitié.
  //
  //  LES CINQ CONDITIONS DU 04.09 :
  //   ① un rôle habilité — celui qui pouvait supprimer (`VERWALTUNG_RUECKWEG_ROLLEN`) ;
  //   ② un MOTIF obligatoire ;
  //   ③ la ligne de Verlauf avant → après (n°158) ;
  //   ④ la cloche à la Verwaltung — le blocage `planbar` tombe, l'Einsatzleitung
  //     doit le savoir avant de planifier ;
  //   ⑤ le verrou du mois CLOS. Le mois retenu est celui du RETRAIT
  //     (`deletedAt`) : remettre la pièce rouvre rétroactivement la
  //     planifiabilité de ce mois-là — celui dont la paie est déjà arrêtée.
  // ------------------------------------------------------------
  async dokumentWiederherstellen({ id, grund, akteur, drole, schreibRechte = null } = {}) {
    rueckwegRolleWache(drole);
    void schreibRechte;      // la Verwaltung n'a pas (encore) son domaine SCHREIB_BEREICHE
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.maDokumente.find((d) => d.id === id) || null;
    if (!alt) throw new Error("Dokument nicht gefunden");
    if (!alt.deletedAt) throw new Error("Dokument ist nicht entfernt — nichts wiederherzustellen");
    await monatsWache(alt.deletedAt);
    const neu = { ...alt, deletedAt: null,
      wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(),
      wiederhergestelltGrund: g };
    await sSet(VERWALTUNG_KEY, { ...S,
      maDokumente: S.maDokumente.map((d) => (d.id === id ? neu : d)) });
    await spure({ aktion: "dokument_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "entfernt", nachher: neu.ablaufAm || "—", grund: g,
      details: { mitarbeiterId: alt.mitarbeiterId, typId: alt.typId,
        entferntAm: alt.deletedAt, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "dokument_wiederhergestellt", prioritaet: "normal",
        id: "dokument-zurueck-" + id,
        titel: "Dokument wiederhergestellt",
        text: g, ziel: { view: "dokumente" } });
    } catch (err) { console.warn("[verwaltung] Glocke Dokument-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  /** n°430 (K-0427, mesuré en production le 29.08) — UN MITARBEITER SUPPRIMÉ
   *  LAISSAIT SES DOCUMENTS ORPHELINS : l'alarme « läuft ab » ne redescendait
   *  jamais, aucun écran n'y menait plus, et leur Dokumenttyp ne pouvait plus
   *  être supprimé (n°70 compte les documents vivants). Décision de Wilfrid
   *  (02.09) : ARCHIVER — deletedAt, comme dokumentLoeschen, et une ligne au
   *  Verlauf par document ; rien n'est détruit, tout se relit. Même famille
   *  que n°168 (le taux horaire part avec lui), sur l'autre magasin. */
  //  05.09.2026, confirmation KONF2 (S33) : la cascade transporte désormais
  //  le NOM du partant en plus de son identifiant. Le Material en a besoin —
  //  une Ausgabe saisie au nom libre n'a pas d'`empfaengerId` et restait
  //  invisible à la marque (motif complet : material/repository.js, l.1583).
  //  Facultatif : sans nom, chaque branche se comporte comme avant.
  async mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName = null, grund = "") {
    // 04.09.2026, ronde 7 — le compte rendu porte une branche de plus (Fuhrpark) ;
    // le rendu « rien à faire » la nomme aussi, sinon il mentirait par omission.
    if (!mitarbeiterId) return { archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0,
      sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, material: 0 };
    // 17.09.2026 (Gate Sweep ⑤) — CE RETRAIT EMPORTE UN DOSSIER ENTIER :
    // documents archivés, Nachweise, véhicules rendus, lits libérés. Sa cause
    // est un fait de la maison (un départ) et elle s'écrit : l'appelant la
    // nomme, la porte l'exige, et chaque ligne de Verlauf la porte.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const jetzt = new Date().toISOString(); const kaskade = await austrittAbsicht(mitarbeiterId, akteur, grund, mitarbeiterName);
    const betroffen = (S.maDokumente || []).filter((d) => d.mitarbeiterId === mitarbeiterId && !d.deletedAt);
    if (betroffen.length) {
      const ids = new Set(betroffen.map((d) => d.id));
      await sSet(VERWALTUNG_KEY, {
        ...S,
        maDokumente: S.maDokumente.map((d) => (ids.has(d.id) ? { ...d, deletedAt: jetzt, archiviertGrund: "mitarbeiter_entfernt" } : d)),
      });
      for (const d of betroffen) {
        await spure({ aktion: "dokument_archiviert", akteur: akteur || null, ref: d.id,
          vorher: d.ablaufAm || "—", nachher: null, grund: "Mitarbeiter entfernt",
          details: { mitarbeiterId, typId: d.typId } });
      }
    } await austrittZweig(kaskade, "dokumente", betroffen.length);
    // 02.09.2026 — décision de Wilfrid, les 245 : LA CASCADE DU RETRAIT VA
    // AUSSI JUSQU'AUX NACHWEISE (`state:qualis`), archivés comme les
    // Dokumente et tracés de la même façon.
    // CE QUE CELA REMPLACE : la doctrine du n°168 telle qu'elle est écrite au
    // point d'appel (App.jsx, au-dessus du `del` des Stammdaten) — « le
    // retrait EMPORTE les réglages propres à la personne et LAISSE les faits
    // — plan, Verlauf, NACHWEISE, paie déjà produite ». Les Nachweise y
    // étaient nommément du côté de ce qui reste. Mesuré (R22) : ils restaient
    // dans « Mitarbeiter-Dokumente » du Datencenter avec un `maId` qui ne
    // désigne plus personne, pendant que le seul écran capable de les effacer
    // (ZertPflege) ne montre plus jamais un homme retiré — l'angle mort que
    // le n°168 dénonce lui-même : invisible là où on l'effacerait, visible là
    // où on ne peut rien en faire. Archiver, comme au n°430 : rien n'est
    // détruit, tout se relit au Verlauf.
    const nachweise = await nachweiseArchivieren(mitarbeiterId, akteur, jetzt, kaskade); await austrittZweig(kaskade, "nachweise", nachweise);
    // 03.09.2026 — LA CASCADE VA AUSSI JUSQU'À LA FILE DE L'EINSATZLEITUNG ET
    // JUSQU'AUX ANTRÄGE DU PARTANT (défauts mesurés le 03.09, R04/A10 et R18).
    // Mesuré : `mitarbeiterEntfernt` touchait `maDokumente` et `state:qualis`,
    // JAMAIS `urlaubFreigaben` — le retrait d'un homme laissait une demande de
    // libération « offen » dans la file de l'Einsatzleitung, pour quelqu'un qui
    // n'existe plus : la maladie du n°213 (« une liste que personne ne peut
    // vider ») par la dernière porte que la réparation du 02-03.09 avait
    // laissée ouverte ; et ses Anträge (Urlaub/Krank, `state:antraege`)
    // survivaient entiers. Doctrine n°430 : on ARCHIVE, on ne détruit pas —
    // « entfallen » n'est ni « abgelehnt » (personne n'a tranché) ni
    // « hinfaellig » (aucun storno) : le congé n'a pas été refusé, son
    // destinataire a quitté la maison. Une ligne au Verlauf par pièce (n°158).
    const freigaben = await freigabenEntfallen(mitarbeiterId, akteur, jetzt); await austrittZweig(kaskade, "freigaben", freigaben);
    const antraege = await antraegeArchivieren(mitarbeiterId, akteur, jetzt, kaskade); await austrittZweig(kaskade, "antraege", antraege);
    // Les Tausch/Vorschuss vivent chez R18 et ont, depuis le 03.09, LEUR porte
    // nommée (`antraegeRepository.mitarbeiterEntfernt`, écrite pour que cette
    // cascade-ci ait « une seule adresse à appeler »). On l'appelle : la règle
    // de leur magasin reste chez eux. Best-effort — un voisin injoignable ne
    // fait pas échouer le retrait, exactement comme pour `state:qualis`.
    let sonstige = 0;
    try {
      if (sonstigeAntraegeRepository && sonstigeAntraegeRepository.mitarbeiterEntfernt) {
        const r = await sonstigeAntraegeRepository.mitarbeiterEntfernt(mitarbeiterId, akteur);
        sonstige = Array.isArray(r) ? r.length : 0;
      } await austrittZweig(kaskade, "sonstige", sonstige);
    } catch (err) { console.warn("[verwaltung] Anträge (R18) des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "sonstige", err); }
    // ------------------------------------------------------------
    //  04.09.2026, ronde 7 — « UN HOMME PARTI GARDE SA VOITURE ».
    //  Garde G8 du 04.09, porte ROUGE ① : `fuhrparkRepository.mitarbeiterEntfernt`
    //  (fuhrpark/repository.js, façade :955) — écrite, testée, tracée, et SANS
    //  AUCUN APPELANT dans tout le dépôt. La cascade de l'Austritt s'arrêtait
    //  aux Dokumente, aux Nachweise, aux Freigaben et aux Anträge : elle
    //  n'allait jamais au Fuhrpark. Un salarié sorti restait donc titulaire
    //  d'un véhicule, avec une période de `zuordnung` OUVERTE — la flotte, les
    //  Fahrten et les amendes continuaient de le désigner, et la Kfz-Kosten
    //  s'imputaient sur un nom qui n'existe plus.
    //  C'est la ligne que le relevé de la ronde 6 nommait au mot près (point
    //  20 de [material+fuhrpark…], « HORS DE MA PROPRIÉTÉ ») : elle vit dans
    //  CE fichier, donc c'est ici qu'elle se pose. Best-effort, comme les deux
    //  cascades voisines : le retrait d'un homme ne meurt pas d'une cascade.
    // ------------------------------------------------------------
    let fahrzeuge = 0;
    try {
      const { fuhrparkRepository } = await import("../fuhrpark/repository.js");
      if (fuhrparkRepository && fuhrparkRepository.mitarbeiterEntfernt) {
        const r = await fuhrparkRepository.mitarbeiterEntfernt(mitarbeiterId, akteur);
        fahrzeuge = (r && (r.fahrzeuge || r.zuordnungen || (Array.isArray(r) ? r.length : 0))) || 0;
      } await austrittZweig(kaskade, "fuhrpark", fahrzeuge);
    } catch (err) { console.warn("[verwaltung] Fuhrpark des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "fuhrpark", err); }
    // ------------------------------------------------------------
    //  05.09.2026, scénario S33 — LES TROIS DERNIÈRES BRANCHES DE LA CASCADE.
    //
    //  Le tableau d'impact du scénario nomme, module par module, ce qu'un
    //  départ emporte. Quatre branches existaient (Dokumente, Nachweise,
    //  Freigaben/Anträge, Fuhrpark) ; TROIS n'avaient aucune porte, dans aucun
    //  module — la famille exacte du Fuhrpark de la veille, un cran plus loin :
    //  ici il n'y avait même pas de porte SANS appelant.
    //
    //    · Fahrgemeinschaft — le trajet SURVIT sans conducteur (`fahrerFehlt`),
    //      les passagers restent : supprimer le trajet, ce serait supprimer le
    //      transport de quatre hommes pour le départ d'un seul.
    //    · Unterkunft — le lit se libère À LA DATE, et le loyer s'arrête à la
    //      date : une Belegung ouverte compte des nuits que personne ne dort.
    //    · Material — RIEN ne se rend tout seul : ce qui est sorti à son nom
    //      reste sorti, MARQUÉ à traiter. C'est une signature d'échec nommée du
    //      scénario (« le matériel qui rentre tout seul »).
    //
    //  Best-effort comme les voisines : un module injoignable ne fait pas
    //  échouer le retrait. Chaque branche écrit SES lignes de Verlauf (n°158)
    //  et SA cloche à id déterministe — une par domaine, jamais un doublon.
    // ------------------------------------------------------------
    let fahrgemeinschaften = 0;
    try {
      const { fahrgemeinschaftRepository, fahrgemeinschaftenRepository } =
        await import("../fahrgemeinschaft/repository.js");
      // Le module tient DEUX registres (Fahrten saisies · FG traitées du §23b) :
      // n'en servir qu'un laisserait l'autre écran désigner un fantôme.
      if (fahrgemeinschaftRepository && fahrgemeinschaftRepository.mitarbeiterEntfernt) {
        const r = await fahrgemeinschaftRepository.mitarbeiterEntfernt(mitarbeiterId, akteur);
        fahrgemeinschaften += (r && r.fahrten) || 0;
      }
      if (fahrgemeinschaftenRepository && fahrgemeinschaftenRepository.mitarbeiterEntfernt) {
        const r = await fahrgemeinschaftenRepository.mitarbeiterEntfernt(mitarbeiterId, akteur);
        fahrgemeinschaften += (r && r.fahrten) || 0;
      } await austrittZweig(kaskade, "fahrgemeinschaft", fahrgemeinschaften);
    } catch (err) { console.warn("[verwaltung] Fahrgemeinschaft des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "fahrgemeinschaft", err); }
    let betten = 0;
    try {
      const { unterkunftRepository } = await import("../unterkunft/repository.js");
      if (unterkunftRepository && unterkunftRepository.mitarbeiterEntfernt) {
        const r = await unterkunftRepository.mitarbeiterEntfernt(mitarbeiterId, akteur);
        betten = (r && r.belegungen) || 0;
      } await austrittZweig(kaskade, "unterkunft", betten);
    } catch (err) { console.warn("[verwaltung] Unterkunft des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "unterkunft", err); }
    let material = 0;
    try {
      const { materialRepository } = await import("../material/repository.js");
      if (materialRepository && materialRepository.mitarbeiterEntfernt) {
        const r = await materialRepository.mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName);
        material = (r && r.positionen) || 0;
      } await austrittZweig(kaskade, "material", material);
    } catch (err) { console.warn("[verwaltung] Material des entfernten Mitarbeiters", err); await austrittZweigFehlt(kaskade, "material", err); }
    await austrittSchliessen(kaskade); return { archiviert: betroffen.length, nachweise, freigaben, antraege, sonstige, fahrzeuge,
      fahrgemeinschaften, betten, material };
  },

  /** Bloc 9 (mission 48) : le CONTRÔLE d'un document — « personne ayant
   *  vérifié ; date de vérification ». status : geprueft | unklar | ungueltig.
   *  unklar/ungueltig exigent un motif ; tout est tracé au Verlauf central. */
  async dokumentPruefen({ id, status, akteur, notiz }) {
    if (!["geprueft", "unklar", "ungueltig"].includes(status))
      throw new Error("Unbekannter Prüf-Status");
    if (status !== "geprueft" && !clean(notiz))
      throw new Error("Motiv fehlt — warum ist das Dokument " + status + "?");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.maDokumente.find((d) => d.id === id && !d.deletedAt);
    if (!alt) throw new Error("Dokument nicht gefunden");
    const pruefung = { status, wer: clean(akteur) || null, am: new Date().toISOString() };
    // n°403 : le motif du contrôle est une note — il suit le fichier, dans la Personalakte.
    const pruefungNotiz = clean(notiz) || null;
    const A = (await akteLesen()) || LEERE_AKTE();
    await sSet(PERSONALAKTE_KEY, { ...A, dokumente: { ...A.dokumente, [id]: { ...(A.dokumente[id] || {}), pruefungNotiz } } });
    await sSet(VERWALTUNG_KEY, { ...S,
      maDokumente: S.maDokumente.map((d) => (d.id === id ? { ...ohneSensibles(d), pruefung } : d)) });
    // 17.09.2026 (Gate Sweep ⑩) — UN DOCUMENT DECLARE « unklar » OU
    // « ungueltig » EST UN TRAVAIL POUR SON PORTEUR : c'est lui qui doit en
    // apporter un autre, et lui seul pouvait l'ignorer. La cloche ne dit PAS
    // le type de document (Art. 9 DSGVO — un Attest nomme dans une cloche que
    // d'autres relisent recreerait la fuite que le n°403 a fermee) : elle dit
    // qu'une piece attend, et l'ecran de l'homme montre laquelle.
    if (status !== "geprueft" && alt.mitarbeiterId)
      await melde({ an: "ma:" + alt.mitarbeiterId, typ: "dokument_" + status,
        id: `dok-pruefung:${id}`, prioritaet: "wichtig",
        titel: status === "ungueltig" ? "Dokument ungültig" : "Dokument unklar",
        text: `${pruefungNotiz || "Bitte bei der Verwaltung melden."}`,
        ziel: { view: "konto" } });
    await spure({ aktion: "dokument_" + status, akteur: akteur || null,
      vorher: (alt.pruefung && alt.pruefung.status) || "ungeprueft", nachher: status,
      grund: clean(notiz) || null, ref: { dokumentId: id, typId: alt.typId, mitarbeiterId: alt.mitarbeiterId },
      dateien: alt.dateiId ? [alt.dateiId] : null });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return pruefung;
  },

  // ============================================================
  //  12.10.2026 · n°483 (constat VT2609 n°12) — RÉCLAMER UNE PIÈCE, DEPUIS LÀ
  //  OÙ ON VOIT QU'ELLE MANQUE.
  //
  //  Le geste existait au Datencenter (`datencenterRepository.unterlageAnfordern`)
  //  et nulle part ailleurs. Or les deux écrans où la Verwaltung VOIT le trou
  //  sont ses radars et l'Unterlagenkasten : elle lisait « Bahnarzt (fehlt) »
  //  et devait changer d'écran, retrouver la pièce dans un autre magasin, et
  //  n'y arrivait pas du tout quand la pièce n'existe pas encore.
  //
  //  POURQUOI UNE PORTE ICI, ET PAS UN APPEL À CELLE DU DATENCENTER. Celle-là
  //  exige un DOCUMENT du centre (`if (!dokId || !maId) return null`, avec
  //  `herkunft.view === "stamm"`) : sur le radar, la pièce n'existe pas, c'est
  //  un TYPE qu'on réclame. Fabriquer à la main un document de la forme d'un
  //  autre module pour appeler sa porte tiendrait jusqu'au premier changement
  //  de forme. Deux sujets, deux portes ; ce qu'elles partagent est la cloche,
  //  et sa forme vit dans le module des cloches (`dokumentAngefordertNotif`).
  //
  //  ART. 9 DSGVO — LA CLOCHE NE NOMME PAS LE TYPE, et c'est la règle que
  //  `dokumentPruefen` s'est déjà donnée vingt lignes plus haut : un Attest
  //  nommé dans une cloche que d'autres relisent rouvrirait la fuite du n°403.
  //  Elle dit qu'une pièce est attendue ; l'écran de l'homme montre laquelle.
  //  La note de la Verwaltung, elle, voyage telle quelle : c'est elle qui
  //  l'écrit, et elle sait ce qu'elle peut écrire.
  //
  //  LA MÊME DEMANDE DEUX FOIS NE SE RACONTE PAS DEUX FOIS (bord ① de S68,
  //  Gate Sweep ⑦) : l'id de la cloche est déterministe, et si la cloche
  //  posée est identique mot pour mot, on la rend telle quelle sans seconde
  //  ligne de Verlauf — le dossier ne dira pas « redemandé » pour une demande
  //  que l'homme n'a jamais reçue une seconde fois.
  // ============================================================
  async dokumentAnfordern({ mitarbeiterId, typId, dokumentId = null, akteur = null, notiz = "" } = {}) {
    const maId = clean(mitarbeiterId);
    const tId = clean(typId);
    if (!maId) throw new Error("Mitarbeiter wählen");
    if (!tId) throw new Error("Dokumenttyp wählen");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const typ = (S.dokumentTypen || []).find((x) => x && x.id === tId && !x.deletedAt);
    // On ne réclame pas un papier que le catalogue ne connaît pas : l'homme
    // recevrait une demande qu'aucun écran ne sait lui montrer.
    if (!typ) throw new Error("Diesen Dokumenttyp gibt es nicht mehr");
    const grund = clean(notiz);
    const glocke = {
      an: "ma:" + maId, typ: "dokument_angefordert", prioritaet: "wichtig",
      id: `dokument-angefordert:${maId}:${tId}`,
      titel: "Dokument angefordert",
      text: grund || "Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen.",
      ziel: { view: "konto" },
    };
    const gestellt = ((await notificationsRepository.meldungenVomTyp([glocke.typ]).catch(() => [])) || [])
      .find((m) => m && m.id === glocke.id) || null;
    if (gestellt && gestellt.an === glocke.an && gestellt.text === glocke.text)
      return { angefordert: true, an: maId, typId: tId, meldung: gestellt, unveraendert: true };
    await melde(glocke);
    await spure({ aktion: "dokument_angefordert", akteur: akteur || null,
      vorher: dokumentId ? "vorhanden" : "fehlt", nachher: "angefordert",
      grund: grund || null,
      ref: { mitarbeiterId: maId, typId: tId, ...(dokumentId ? { dokumentId } : {}) },
      details: { mitarbeiterId: maId, typId: tId, typName: typ.name,
        ...(dokumentId ? { dokumentId } : {}), ...(grund ? { notiz: grund } : {}) } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { angefordert: true, an: maId, typId: tId };
  },

  /** Pose les types standard UNE FOIS. Auparavant, cette méthode cherchait les
   *  noms à chaque montage et recréait donc un standard supprimé ou renommé au
   *  prochain F5. La version vit dans le même état partagé : une fois le
   *  catalogue initialisé, les choix de la Verwaltung sont souverains.
   *
   *  Passage v1 -> v2 : les deux anciennes lignes Aufenthaltstitel et
   *  Arbeitserlaubnis sont réunies sans perdre leurs documents ; l'ancien id
   *  secondaire reste dans la corbeille pour garder un chemin de retour.
   *
   *  Passage v2 -> v3 (11.09.2026, ordre du CEO) : les Prüfungsscheine de
   *  fonction entrent au catalogue, et le Prüfungsschein générique rend son
   *  Pflicht. Rien n'est renommé, rien de supprimé ne revient.
   *
   *  Passage v3 -> v4 (11.09.2026, 17 h 50, ordre de Wilfrid) : le Schein de
   *  SA W rejoint celui de SA, celui d'ARB W celui d'ARB — onze types au lieu
   *  de treize, deux fonctions sur chacun des deux survivants. Les pièces
   *  suivent leur type ou vont à la corbeille des documents, jamais au néant. */
  async standardTypenSicherstellen() {
    let S = norm(await sGet(VERWALTUNG_KEY, null));
    // 07.10.2026 — les noms des Prüfungsscheine suivent le sigle (BE → BAE,
    // ATWS B → ATWS BED), AVANT la garde de version : le semis ne se rejoue pas.
    const siglen = scheinSiglenNachziehen(S.dokumentTypen);
    if (siglen.umbenannt.length) {
      S = { ...S, dokumentTypen: siglen.dokumentTypen };
      await sSet(VERWALTUNG_KEY, S);
      await spure({ aktion: "dokumenttypen_sigle_nachgezogen", akteur: "Systemmigration",
        vorher: siglen.umbenannt.map((u) => u.vorher).join(" · "),
        nachher: siglen.umbenannt.map((u) => u.nachher).join(" · "),
        grund: "Funktionskürzel umbenannt (BE → BAE, ATWS B → ATWS BED)",
        details: { umbenannt: siglen.umbenannt } });
    }
    // La forme du retour reste celle d'avant (`{ angelegt }`) ; `umbenannt`
    // n'y entre que s'il y a eu un renommage — trois bancs tiennent la forme.
    if (+S.dokumentTypenStandardVersion >= DOKUMENT_TYPEN_STANDARD_VERSION)
      return siglen.umbenannt.length ? { angelegt: 0, umbenannt: siglen.umbenannt.length } : { angelegt: 0 };

    let dokumentTypen = [...S.dokumentTypen];
    let maDokumente = [...(S.maDokumente || [])];
    let korb = [...(S.dokumentTypenPapierkorb || [])];
    let angelegt = 0;

    const bekannteStandardNamen = new Set([
      ...DOKUMENT_TYPEN_BASIS.map((t) => t.name.toLowerCase()),
      "aufenthaltstitel", "arbeitserlaubnis",
    ]);
    const hatStandardSpur = [...dokumentTypen, ...korb]
      .some((t) => bekannteStandardNamen.has(clean(t && t.name).toLowerCase()));

    // Registre réellement neuf — ou ancien registre purement personnalisé qui
    // n'a jamais reçu le semis : poser exactement les valeurs demandées.
    // Une trace active/corbeille d'un ancien standard prouve au contraire que
    // l'initialisation a déjà eu lieu ; les absences sont alors des choix.
    if (!hatStandardSpur) {
      // Le catalogue déclare lui-même son Pflicht et ses fonctions : trois
      // pièces de base sont exigées de tout le monde, les onze Scheine chacun
      // sur SA fonction (deux d'entre eux sur DEUX : SA/SA W, ARB/ARB W). Les
      // valeurs du catalogue passent APRÈS les défauts, sinon un semis neuf
      // effacerait ce que le n°75 et l'ordre du 11.09 ont chacun réglé
      // (c'était le défaut : `pflicht: true` écrasait).
      const neue = DOKUMENT_TYPEN_STANDARD.map((t) => ({ id: uid(),
        voraussetzungFuerFunktionen: [], pflicht: true, warnungTage: [30, 7], ...t }));
      dokumentTypen = [...dokumentTypen, ...neue];
      angelegt = neue.length;
    } else {
      const exakt = (name) => dokumentTypen.find((t) => clean(t && t.name).toLowerCase() === name.toLowerCase());
      // L'ancien semis exact (5 lignes, toutes optionnelles) n'était pas une
      // personnalisation : on le reconnaît avant de le migrer et on arme ses
      // quatre successeurs comme règles de planification. Dès que le catalogue
      // diffère de ce semis, les choix humains restent intacts.
      const altstandardVollstaendig = ["Psychologische Untersuchung", "Bahnarzt-Untersuchung",
        "Aufenthaltstitel", "Arbeitserlaubnis", "Prüfungsschein"].every((name) => !!exakt(name));
      let gemeinsam = exakt("Aufenthaltstitel und Arbeitserlaubnis");
      const aufenthalt = exakt("Aufenthaltstitel");
      const arbeit = exakt("Arbeitserlaubnis");
      if (!gemeinsam && aufenthalt && arbeit) {
        gemeinsam = { ...aufenthalt, name: "Aufenthaltstitel und Arbeitserlaubnis",
          kategorie: "aufenthalt_arbeit" };
        dokumentTypen = dokumentTypen
          .filter((t) => t.id !== arbeit.id)
          .map((t) => (t.id === gemeinsam.id ? gemeinsam : t));
        maDokumente = maDokumente.map((d) => d && d.typId === arbeit.id
          ? { ...d, typId: gemeinsam.id } : d);
        korb = [...korb.filter((t) => t && t.id !== arbeit.id),
          { ...arbeit, geloescht: true, deletedAt: new Date().toISOString(),
            geloeschtVon: "Systemmigration",
            geloeschtGrund: "Mit Aufenthaltstitel zusammengeführt" }];
      } else if (gemeinsam && gemeinsam.kategorie !== "aufenthalt_arbeit") {
        dokumentTypen = dokumentTypen.map((t) => t.id === gemeinsam.id
          ? { ...t, kategorie: "aufenthalt_arbeit" } : t);
      }
      const pruefung = exakt("Prüfungsschein");
      if (pruefung && pruefung.kategorie === "schein")
        dokumentTypen = dokumentTypen.map((t) => t.id === pruefung.id
          ? { ...t, kategorie: "pruefung" } : t);
      if (altstandardVollstaendig) {
        const standardNamen = new Set(DOKUMENT_TYPEN_BASIS.map((t) => t.name.toLowerCase()));
        dokumentTypen = dokumentTypen.map((t) => standardNamen.has(clean(t.name).toLowerCase())
          ? { ...t, pflicht: true } : t);
      }
    }

    // ============================================================
    //  v2 -> v3, 11.09.2026 — LES TREIZE PRÜFUNGSSCHEINE DE FONCTION.
    //
    //  Ordre du CEO, mot pour mot : « Un Mitarbeiter peut avoir plusieurs
    //  Prüfungsscheine : il peut être OK sur son Prüfungsschein en tant que
    //  Sipo et ne pas être OK sur son Prüfungsschein en tant que HiBa ; il
    //  doit être planifiable sur sa fonction qui est OK mais bloqué sur son
    //  Prüfungsschein en tant que HiBa. »
    //
    //  Ce que ce passage FAIT, et ce qu'il ne fait pas :
    //   · il AJOUTE les types de fonction qui n'existent pas encore — ni au
    //     catalogue, ni à la corbeille. Un type que la Verwaltung a supprimé
    //     porte son nom dans la corbeille : il ne revient pas (n°70, le
    //     registre est souverain) ;
    //   · il ne RENOMME rien et ne touche à aucun réglage existant. Un
    //     « Prüfungsschein 375 HIB Hilfsbediener » déjà créé à la main par la
    //     Verwaltung est reconnu par son nom et laissé tel quel ;
    //   · il ne DÉPLACE aucun document. Les exemplaires déjà saisis restent
    //     sur le type qui les porte.
    //
    //  LE PRÜFUNGSSCHEIN GÉNÉRIQUE. Il reste, avec son id et SON NOM — la
    //  précision du Wortlaut 04.08 (« sipo n est pas un schein le ducument typ
    //  c est prüfungsschein ») nomme ce type, et le renommer ferait mentir la
    //  clause. Ce qu'il perd, c'est son Pflicht : un Prüfungsschein qui ne dit
    //  PAS de quelle fonction il est la preuve ne peut fermer aucune fonction
    //  en particulier, et le laisser fermer TOUTES les fonctions est très
    //  exactement le défaut que le 11.09 fait corriger. Le retrait est tracé
    //  au Verlauf (aucune écriture muette, n°158) et se rattrape d'un clic sur
    //  la pastille « Pflicht » de l'écran — c'est une décision d'exploitation
    //  qui revient à la maison, pas une porte qu'on soude.
    //  Le geste ne vise QUE le type encore intact : nom exact
    //  « Prüfungsschein », catégorie « pruefung ». Renommé, il appartient à la
    //  Verwaltung et on n'y touche pas.
    // ============================================================
    const belegt = new Set([...dokumentTypen, ...korb]
      .map((t) => clean(t && t.name).toLowerCase()).filter(Boolean));
    const neueScheine = PRUEFUNGSSCHEIN_TYPEN_STANDARD
      .filter((t) => !belegt.has(t.name.toLowerCase()))
      .map((t) => ({ id: uid(), ...t }));
    if (neueScheine.length) {
      dokumentTypen = [...dokumentTypen, ...neueScheine];
      angelegt += neueScheine.length;
    }

    const generisch = dokumentTypen.find((t) => clean(t && t.name) === "Prüfungsschein"
      && (t.kategorie === "pruefung" || t.kategorie === "schein"));
    const generischEntpflichtet = !!(generisch && generisch.pflicht);
    if (generischEntpflichtet)
      dokumentTypen = dokumentTypen.map((t) => (t.id === generisch.id ? { ...t, pflicht: false } : t));

    // ============================================================
    //  v3 -> v4, 11.09.2026 (17 h 50) — DEUX PAPIERS EN MOINS, AUCUNE
    //  FONCTION EN MOINS.
    //
    //  Ordre de Wilfrid, mot pour mot : « fusionne SA / SA W également ARB et
    //  ARB W dans les Prüfungsscheine ». Un registre NEUF reçoit les onze tout
    //  de suite (PRUEFUNGSSCHEIN_TYPEN_STANDARD) ; un registre déjà semé en v3
    //  porte les treize, et c'est ce passage-ci qui les ramène à onze.
    //
    //  CE QU'IL FAIT, DANS CET ORDRE, ET POUR CHAQUE FUSION :
    //   ① il ne touche QUE le type absorbé encore INTACT — nom exact du
    //      standard (« Prüfungsschein 175 SA W Sakra Weiche ») et catégorie
    //      « pruefung ». Renommé, recatégorisé ou déjà supprimé par la
    //      Verwaltung, il lui appartient : on le laisse, et le type absorbant
    //      ne reçoit alors PAS le code — sinon la fonction 175 réclamerait
    //      DEUX papiers, l'exact contraire de la fusion demandée ;
    //   ② le type absorbant reçoit le code absorbé dans
    //      `voraussetzungFuerFunktionen`, sans doublon et à la fin de la
    //      liste : « 150 SA · 175 SA W », l'ordre que l'écran rend ;
    //   ③ les documents VIVANTS du type absorbé suivent leur type quand
    //      l'homme n'avait DÉJÀ aucun exemplaire vivant de l'absorbant. Tous
    //      suivent, pas seulement le dernier : deux exemplaires d'un même
    //      papier sont un renouvellement, et `maPlanbar` garde celui qui
    //      SATISFAIT (audit du 24.07). N'en rattacher qu'un pourrait laisser
    //      le périmé et jeter le valable — un homme fermé par la migration ;
    //   ④ l'homme qui portait DÉJÀ les deux papiers n'a plus besoin que d'un :
    //      ses exemplaires du type absorbé vont à la CORBEILLE des documents
    //      (`deletedAt`, lisibles sous « Archivierte Dokumente »), jamais
    //      effacés, avec un motif qui nomme la fusion. Son Schein 150 décide
    //      alors des deux fonctions : c'est très exactement ce que l'ordre
    //      demande, y compris quand il est le moins avantageux des deux ;
    //   ⑤ le type absorbé part à la corbeille DES TYPES (chemin de retour :
    //      `dokumentTypWiederherstellen`), avec « Systemmigration » pour
    //      auteur et un motif qui nomme la fusion.
    //
    //  IDEMPOTENT. Rejoué (version remise à 3), il ne trouve plus de type
    //  absorbé vivant : il ne fait rien, ne trace rien, ne déplace rien.
    // ============================================================
    const fusionen = [];
    for (const [von, ziel] of Object.entries(PRUEFUNGSSCHEIN_FUSIONEN)) {
      const vonName = pruefungsscheinNameVon(von);
      const zielName = pruefungsscheinNameVon(ziel);
      if (!vonName || !zielName) continue;
      const intakt = (t, name) => !!t && !t.deletedAt && clean(t.name) === name
        && t.kategorie === "pruefung";
      const alt = dokumentTypen.find((t) => intakt(t, vonName));
      const neu = dokumentTypen.find((t) => intakt(t, zielName));
      if (!alt || !neu || alt.id === neu.id) continue;

      const jetzt = new Date().toISOString();
      const grundDok = `Mit Prüfungsschein ${funktionsLabel(ziel)} zusammengeführt`;
      // ② les deux fonctions sur un seul type.
      const schon = funktionsSchluessel(neu.voraussetzungFuerFunktionen || []);
      const funktionen = schon.includes(String(von))
        ? [...(neu.voraussetzungFuerFunktionen || [])]
        : [...(neu.voraussetzungFuerFunktionen || []), String(von)];
      // ③④ les documents, avant que le type ne quitte le catalogue.
      const hatZiel = new Set(maDokumente
        .filter((d) => d && !d.deletedAt && d.typId === neu.id)
        .map((d) => d.mitarbeiterId));
      let umgehaengt = 0;
      let inDenPapierkorb = 0;
      maDokumente = maDokumente.map((d) => {
        if (!d || d.deletedAt || d.typId !== alt.id) return d;
        if (!hatZiel.has(d.mitarbeiterId)) {
          umgehaengt += 1;
          return { ...d, typId: neu.id, typIdAlt: d.typId, updatedAt: jetzt };
        }
        inDenPapierkorb += 1;
        return { ...d, deletedAt: jetzt, geloeschtVon: "Systemmigration", geloeschtGrund: grundDok };
      });
      // ⑤ le type absorbé change d'étagère.
      dokumentTypen = dokumentTypen
        .filter((t) => !(t && t.id === alt.id))
        .map((t) => (t && t.id === neu.id ? { ...t, voraussetzungFuerFunktionen: funktionen } : t));
      korb = [...korb.filter((t) => t && t.id !== alt.id),
        { ...alt, geloescht: true, deletedAt: jetzt, geloeschtVon: "Systemmigration",
          geloeschtGrund: `Prüfungsschein ${funktionsLabel(von)} mit Prüfungsschein ${funktionsLabel(ziel)} zusammengeführt` }];
      fusionen.push({ von, ziel, name: alt.name, behalten: neu.name,
        entfernt: alt.id, funktionen, dokumenteUmgehaengt: umgehaengt,
        dokumenteInDenPapierkorb: inDenPapierkorb });
    }

    // ============================================================
    //  11.09.2026, 17 h (pupitre) — LES EXEMPLAIRES SUIVENT LES TYPES.
    //  Sous le régime strict (`auch_fehlend`, celui du monde VT2609 et de toute
    //  maison qui l'a choisi), des types neufs SANS exemplaire ferment chaque
    //  homme sur chacune de ses fonctions le matin même du semis. Le Prüfungsschein
    //  générique valait jusqu'ici pour TOUTES les fonctions de l'homme : le semis
    //  en dérive donc, une fois, un exemplaire par fonction inscrite (mêmes dates,
    //  même Prüfung, même pièce), rattaché au générique (`abgeleitetVon`). Rien
    //  n'est perdu, la Verwaltung retouche ensuite homme par homme — c'est l'ordre
    //  du CEO. Idempotent : un homme qui porte déjà un exemplaire vivant du type
    //  n'en reçoit pas un second ; un générique supprimé ne dérive rien ; une
    //  fonction que le catalogue ne connaît pas n'a pas de type et ne dérive rien.
    //  11.09.2026 (17 h 50) — UN PAR TYPE, JAMAIS UN PAR FONCTION. Depuis la
    //  fusion, deux fonctions partagent un type : l'homme inscrit SA *et* SA W
    //  reçoit UN exemplaire, pas deux. C'est la clef de dédoublonnage qui le
    //  garantit — elle porte le TYPE (`typJeFunktion` rend le même pour les
    //  deux codes), pas la fonction. Onze exemplaires au plus, donc.
    // ============================================================
    const abgeleitete = [];
    if (generisch) {
      let sd;
      try { sd = await sGet(STAMMDATEN_KEY, null); } catch { sd = null; }
      const leute = (sd && sd.mitarbeiter) || [];
      const typJeFunktion = new Map();
      for (const t of dokumentTypen) {
        if (!t || t.deletedAt || t.kategorie !== "pruefung") continue;
        for (const k of funktionsSchluessel(t.voraussetzungFuerFunktionen || [])) if (!typJeFunktion.has(k)) typJeFunktion.set(k, t);
      }
      const lebend = (maId, typId) => maDokumente.some((x) => x && !x.deletedAt && x.mitarbeiterId === maId && x.typId === typId);
      const jetzt = new Date().toISOString();
      for (const d of maDokumente) {
        if (!d || d.deletedAt || d.typId !== generisch.id) continue;
        const ma = leute.find((m) => m && m.id === d.mitarbeiterId) || { id: d.mitarbeiterId };
        for (const k of funktionsSchluessel(funktionenVon(ma, S.maFunktionen || {}))) {
          const t = typJeFunktion.get(k);
          if (!t || lebend(d.mitarbeiterId, t.id) || abgeleitete.some((x) => x.mitarbeiterId === d.mitarbeiterId && x.typId === t.id)) continue;
          // 24.09.2026 — LA MISE A L ECART ETAIT REDONDANTE. On retirait `id`
          //  et `typId` par deconstruction pour les reposer aussitot dans le
          //  meme objet : les deux clefs qui suivent l etalement les ecrasent
          //  de toute facon. Deux liaisons jamais lues en moins, et le meme
          //  objet a la sortie, champ pour champ.
          abgeleitete.push({ ...d, id: uid(), typId: t.id, abgeleitetVon: d.id, createdAt: jetzt, updatedAt: jetzt });
        }
      }
      if (abgeleitete.length) maDokumente = [...maDokumente, ...abgeleitete];
    }

    await sSet(VERWALTUNG_KEY, { ...S, dokumentTypen, maDokumente,
      dokumentTypenPapierkorb: korb,
      dokumentTypenStandardVersion: DOKUMENT_TYPEN_STANDARD_VERSION });
    if (neueScheine.length || generischEntpflichtet || abgeleitete.length)
      await spure({ aktion: "dokumenttypen_pruefungsscheine_je_funktion", akteur: "Systemmigration",
        vorher: generischEntpflichtet ? "Prüfungsschein = Pflicht (alle Funktionen)" : null,
        nachher: generischEntpflichtet ? "Prüfungsschein = ohne Funktion, kein Pflicht" : null,
        details: { angelegt: neueScheine.map((t) => t.name),
          generischEntpflichtet, version: DOKUMENT_TYPEN_STANDARD_VERSION,
          abgeleitet: abgeleitete.length,
          abgeleitetJeMitarbeiter: abgeleitete.reduce((acc, x) => { acc[x.mitarbeiterId] = (acc[x.mitarbeiterId] || 0) + 1; return acc; }, {}) } });
    // v3 -> v4 : la fusion a SON acte. Un semis technique se tait (banc
    // « stille Schreibungen ») ; celui-ci ne se tait pas, parce qu'il RETIRE
    // un type du registre et déplace des pièces d'un dossier : deux gestes que
    // la Verwaltung doit pouvoir relire, et défaire (corbeille des types,
    // corbeille des documents). Une seule ligne pour les deux fusions.
    if (fusionen.length)
      await spure({ aktion: "dokumenttypen_pruefungsscheine_zusammengefuehrt", akteur: "Systemmigration",
        vorher: fusionen.map((f) => `Prüfungsschein ${funktionsLabel(f.von)}`).join(" · "),
        nachher: fusionen.map((f) => `Prüfungsschein ${funktionsLabel(f.ziel)}`).join(" · "),
        grund: "Zusammenführung SA/SA W und ARB/ARB W (Anordnung 11.09.2026)",
        details: { fusionen, version: DOKUMENT_TYPEN_STANDARD_VERSION } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { angelegt };
  },

  // ---------- 10.09.2026 · LES DOUBLONS DU CATALOGUE ----------
  //  Constaté en production (lu en lecture seule, par le miroir staging) : les
  //  quatre types standard existaient DEUX fois, deux identifiants par nom —
  //  huit cartes « 📄 » par Mitarbeiter au lieu de quatre, un document saisi
  //  sur l'une des deux cartes invisible depuis l'autre, un verrou de Freigabe
  //  et un « Wer ist nicht planbar » qui regardaient chaque exemplaire
  //  séparément. Décision de Wilfrid (10.09.2026) : fusionner, et
  //  « Aufenthaltstitel und Arbeitserlaubnis » reste NON Pflicht. La règle
  //  générale qui la porte : un type fusionné n'est Pflicht que si TOUS ses
  //  exemplaires l'étaient.
  //  Ce qui survit : l'exemplaire qui porte le plus de documents (à égalité,
  //  le premier du catalogue). Les documents des autres exemplaires sont
  //  rattachés au survivant (`typIdAlt` garde l'origine) ; les exemplaires
  //  retirés vont à la corbeille des types, jamais effacés (chemin de retour).
  //  Joué UNE fois (`dokumentTypenDublettenVersion`), tracé au Verlauf.
  async dokumentTypenDublettenZusammenfuehren() {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    if (+S.dokumentTypenDublettenVersion >= DOKUMENT_TYPEN_DUBLETTEN_VERSION) return { zusammengefuehrt: 0, fusionen: [] };
    const typen = (S.dokumentTypen || []).filter((t) => t && !t.deletedAt);
    const maDoks = Array.isArray(S.maDokumente) ? S.maDokumente : [];
    const schluessel = (t) => clean(t && t.name).toLowerCase();
    const gruppen = new Map();
    for (const t of typen) {
      const k = schluessel(t); if (!k) continue;
      if (!gruppen.has(k)) gruppen.set(k, []);
      gruppen.get(k).push(t);
    }
    const anzahlDoks = (typId) => maDoks.filter((d) => d && !d.deletedAt && d.typId === typId).length;
    let dokumentTypen = [...(S.dokumentTypen || [])];
    let maDokumente = [...maDoks];
    let korb = [...(S.dokumentTypenPapierkorb || [])];
    const fusionen = [];
    const jetzt = new Date().toISOString();
    for (const [, exemplare] of gruppen) {
      if (exemplare.length < 2) continue;
      // Tri stable : à égalité de documents, l'ordre du catalogue décide.
      const ueberlebt = [...exemplare].sort((a, b) => anzahlDoks(b.id) - anzahlDoks(a.id))[0];
      const andere = exemplare.filter((t) => t.id !== ueberlebt.id);
      const pflicht = exemplare.every((t) => !!t.pflicht);
      const voraussetzungFuerFunktionen = [...new Set(exemplare.flatMap((t) => t.voraussetzungFuerFunktionen || []))];
      const neu = { ...ueberlebt, pflicht, voraussetzungFuerFunktionen };
      const alteIds = new Set(andere.map((t) => t.id));
      let umgehaengt = 0;
      maDokumente = maDokumente.map((d) => {
        if (!d || !alteIds.has(d.typId)) return d;
        umgehaengt += 1;
        return { ...d, typId: neu.id, typIdAlt: d.typId };
      });
      dokumentTypen = dokumentTypen.filter((t) => !(t && alteIds.has(t.id))).map((t) => (t && t.id === neu.id ? neu : t));
      korb = [...korb.filter((t) => t && !alteIds.has(t.id)),
        ...andere.map((t) => ({ ...t, geloescht: true, deletedAt: jetzt, geloeschtVon: "Systemmigration",
          geloeschtGrund: `Dublette — zusammengeführt mit ${neu.id}` }))];
      fusionen.push({ name: neu.name, behalten: neu.id, entfernt: andere.map((t) => t.id), pflicht, dokumenteUmgehaengt: umgehaengt });
    }
    await sSet(VERWALTUNG_KEY, { ...S, dokumentTypen, maDokumente, dokumentTypenPapierkorb: korb,
      dokumentTypenDublettenVersion: DOKUMENT_TYPEN_DUBLETTEN_VERSION });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    if (fusionen.length) await spure({ aktion: "dokumenttypen_dubletten_zusammengefuehrt", akteur: "Systemmigration", details: { fusionen } });
    return { zusammengefuehrt: fusionen.length, fusionen };
  },

  // ---------- Ouverture d'un document MÉDICAL — accès LOGGÉ (DSGVO) ----------
  //  Miroir de dokument_medizinisch_oeffnen : chaque lecture est tracée
  //  (medizinischZugriffe) — le cadenas de l'UI n'ouvre QUE par ce chemin.
  async medizinischOeffnen({ dokumentId, akteur }) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const d = S.maDokumente.find((x) => x.id === dokumentId && !x.deletedAt);
    if (!d) throw new Error("Dokument nicht gefunden");
    const typ = S.dokumentTypen.find((t) => t.id === d.typId);
    if (!typ || typ.kategorie !== "medizinisch")
      throw new Error("Dokument ist nicht medizinisch — normaler Zugriff");
    const zugriff = {
      id: uid(), dokumentId, mitarbeiterId: d.mitarbeiterId,
      akteur: akteur || "Verwaltung", ts: new Date().toISOString(),
    };
    // n°403 : le journal des accès médicaux vit dans la Personalakte, et le
    // fichier qu'on ouvre aussi — un rôle qui ne la lit pas n'ouvre rien.
    const A = (await akteLesen()) || LEERE_AKTE();
    const s = A.dokumente[dokumentId] || {};
    await sSet(PERSONALAKTE_KEY, { ...A, medizinischZugriffe: [zugriff, ...A.medizinischZugriffe] });
    // 03.09.2026 — WILFRID TRANCHE : LA TRACE MUETTE SE POSE. Ce chemin
    // écrivait durablement (le journal DSGVO des accès) sans une ligne au
    // Verlauf : le module tenait un historique PRIVÉ et l'écran « Jede
    // Entscheidung der App steht hier » n'en savait rien — exactement le tort
    // reproché à abschluss (n°158, agenten-spur-stille-schreibungen).
    // CHOIX PRUDENT sur le CONTENU : la ligne dit QUI a ouvert, QUAND et SUR
    // QUI, jamais QUOI — ni nom de fichier, ni nom du type (Art. 9 DSGVO :
    // « Attest du Dr X » dans un Verlauf que d'autres rôles relisent
    // recréerait la fuite que le n°403 vient de fermer). `vorher/nachher` =
    // le compteur d'accès du dossier, pour que deux ouvertures se distinguent.
    const vorherN = A.medizinischZugriffe.filter((z) => z && z.dokumentId === dokumentId).length;
    await spure({ aktion: "medizinisch_geoeffnet", akteur: zugriff.akteur,
      ref: { dokumentId, mitarbeiterId: d.mitarbeiterId },
      vorher: String(vorherN), nachher: String(vorherN + 1),
      details: { dokumentId, mitarbeiterId: d.mitarbeiterId, kategorie: "medizinisch" } });
    return { dokumentId, mitarbeiterId: d.mitarbeiterId, dateiId: s.dateiId ?? d.dateiId ?? null, fname: s.fname ?? d.fname ?? null };
  },

  // ---------- Schulungen ----------
  async schulungSpeichern(s) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const fehler = schulungFehler(s);
    if (fehler) throw new Error(fehler);
    // 17.09.2026 (Gate Sweep ④) — une Schulung porte son coût (`kosten`) : il
    // appartient au mois de sa date, et un mois clos ne le reprend plus.
    await monatsWache(s && (s.von || s.datum));
    const felder = {
      mitarbeiterId: s.mitarbeiterId || null,
      thema: clean(s.thema),
      // n°72 : une Schulung est une PÉRIODE von–bis (pas une Bescheinigung
      // à Ablaufdatum). `datum` reste aligné sur `von` — la statistique et
      // les anciens lecteurs continuent de lire sans changement.
      von: s.von || s.datum || null,
      // 02.09.2026, agents (R07) — « la Schulung a deux fins : l'écran en
      // montre une, le verrou du planning obéit à l'autre ». `bis` ne lisait
      // JAMAIS `bisDatum` : toute Schulung de l'ancienne graphie (datum +
      // bisDatum) ressortait avec deux fins différentes — l'écran annonçait
      // « vorbei » pendant que `schulungsSperren` refusait encore l'homme
      // deux jours de plus, sans motif lisible. Une seule vérité, comme le
      // promet la ligne d'à côté.
      bis: s.bis || s.bisDatum || s.von || s.datum || null,
      datum: s.von || s.datum || null,
      // le lecteur historique (schulungsSperren/inSchulung, assistant) lit
      // `bisDatum` — même période, deux graphies, une seule vérité.
      bisDatum: s.bis || s.bisDatum || s.von || s.datum || null,
      ablaufAm: s.ablaufAm || null,
      // 05.09.2026 · S23 — LE CHANTIER QUE LA FORMATION PAIE. Cellule
      // « 1 240,00 € en coût général, 0,00 € sur B-A2-03 » : sans ce champ,
      // `schulungenKosten` ne savait rien imputer et rien innocenter. Vide =
      // coût général (le cas de la Gruppenschulung S23) ; nommé = ce chantier.
      baustelle: clean(s.baustelle) || null,
      // n°469 (12.10.2026) : la DURÉE d'une journée de formation. Vide = la
      // journée du contrat (ce que le Nachweis faisait déjà, en silence) ;
      // saisie = ce que la formation dure, et la paie la suit.
      stundenProTag: s.stundenProTag == null || String(s.stundenProTag).trim() === "" ? null : +s.stundenProTag,
      kosten: s.kosten == null || String(s.kosten) === "" ? 0 : +s.kosten,
      // n°72 : le statut de paiement se vérifie — offen tant que personne
      // n'a confirmé le règlement.
      bezahlt: s.bezahlt === "bezahlt" || s.bezahlt === true ? "bezahlt" : "offen",
      notiz: clean(s.notiz) || null,
    };
    // 15.10.2026 · D-IDEM, forme (a) tranchée par Wilfrid le 14.10.2026 — UNE
    //  FORMATION ENVOYÉE DEUX FOIS EST UNE SEULE FORMATION.
    //
    //  CE QUE ÇA COÛTAIT, ET C'EST DE L'ARGENT : `kosten` est ce que la
    //  Verwaltung paie et ce que la Statistik additionne. Un double clic
    //  posait DEUX formations identiques sur le même homme — mesuré : 700 €
    //  pour un recyclage de 350 € (banc `didem-22`).
    //
    //  LA CAUSE EST CELLE DES DOUZE PREMIÈRES PORTES DE CE LOT : la ligne
    //  `alt` ci-dessous protège une MODIFICATION rejouée et reste INERTE sur
    //  une CRÉATION, qui n'a pas encore d'id. La clause ② du banc le prouve :
    //  avec un `id`, rien ne double — la règle de la maison est juste, c'est
    //  son ARMEMENT qui manquait au chemin de la création.
    //
    //  POURQUOI PAS UNE GARDE DE CONTENU : un homme REFAIT une formation —
    //  un recyclage SiGe chaque année, même thème, même prix — et `ablaufAm`
    //  existe précisément pour ça. Refuser sur le contenu perdrait le
    //  recyclage RÉEL, celui qui prouve qu'un homme est à jour.
    //
    //  CETTE PORTE N'ÉTAIT ACCUSÉE PAR PERSONNE : elle n'est pas dans
    //  `BEFUNDE-M4-PART-D-APP.jsonl`. Elle sort d'un balayage de la famille
    //  « un chiffre doublé par un rejeu » sur les 513 portes écrivantes du
    //  Gate Sweep.
    const schulRuf = clean(s.clientRequestId) || null;
    if (schulRuf && !s.id) {
      const gleicherRuf = S.schulungen.find((x) => x && x.clientRequestId === schulRuf);
      if (gleicherRuf) return gleicherRuf;          // ni erreur, ni second effet
    }
    const alt = s.id && S.schulungen.find((x) => x.id === s.id);
    const neu = alt ? { ...alt, ...felder } : { id: s.id || uid(), ...felder, clientRequestId: schulRuf, createdAt: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, {
      ...S,
      schulungen: alt ? S.schulungen.map((x) => (x.id === neu.id ? neu : x)) : [...S.schulungen, neu],
    });
    // n°158 : une Schulung coûte, et rend le Mitarbeiter non planifiable —
    // c'est une décision, elle appartient au Verlauf comme les autres.
    // 05.09.2026 · S23 — LE PAIEMENT N'EST PAS UNE « MODIFICATION ».
    // Le bouton « Als bezahlt markieren » (VerwaltungBereich, l.833) repasse
    // par cette même porte : la ligne de Verlauf disait donc
    // « Schulung geändert · <thème> → <thème> » — vorher ÉGAL nachher, pas un
    // mot sur ce qui a bougé, pour 1 240,00 € réglés. Le scénario S23 attend
    // `schulung_bezahlt` au 25.09, et il a raison : une décision d'argent se
    // nomme. `vorher/nachher` portent alors le STATUT, la seule chose qui
    // change ce jour-là.
    const wirdBezahlt = !!alt && alt.bezahlt !== neu.bezahlt && neu.bezahlt === "bezahlt";
    await spure({ aktion: !alt ? "schulung_angelegt" : wirdBezahlt ? "schulung_bezahlt" : "schulung_geaendert",
      ref: neu.id,
      vorher: !alt ? null : wirdBezahlt ? (alt.bezahlt || "offen") : alt.thema,
      nachher: wirdBezahlt ? neu.bezahlt : neu.thema,
      details: { thema: neu.thema, von: neu.von, bis: neu.bis, kosten: neu.kosten,
        mitarbeiterId: neu.mitarbeiterId || null,
        // S23 : l'argent qui change de chantier se lit au Verlauf, pas
        // seulement au Kostenmodell.
        baustelle: neu.baustelle || null } });
    // 05.09.2026 · S23 — ET ELLE SONNE. Une Schulung ferme des journées à
    // celui qui la subit : il l'apprend maintenant par sa cloche, dans SA
    // langue, au lieu de le découvrir le matin sur un chantier où il n'est
    // plus posé. `ma:*` quand personne n'est nommé (n°425 : « alle » = tout
    // le monde) — une seule cloche écrite, chaque Mitarbeiter servi.
    // Aucune condition sur `alt` : la garde de répétition de `sende`
    // (« réémettre à l'identique n'est pas émettre », 08.08) rend l'entrée
    // d'origine quand rien du message n'a bougé — passer la fiche à
    // « bezahlt » ne refait donc sonner personne, tandis qu'une période
    // DÉPLACÉE, elle, prévient à nouveau : c'est le même fait, changé.
    await melde(schulungAngekuendigtNotif(neu));
    return neu;
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA SCHULUNG PARTAIT AVEC SON ARGENT.
  //
  //  MESURÉ : `filter` sec. La ligne ET son `kosten` (déjà comptés par le
  //  récapitulatif des coûts de formation) disparaissaient du magasin, sans
  //  retour d'aucune sorte, sur une simple `frage()` sans motif. Doctrine de la
  //  maison, posée le 04.09 : « une suppression = corbeille, jamais un filter
  //  sec sur une pièce qui porte de l'argent ou une preuve ».
  //
  //  LA CORBEILLE, PAS UN DRAPEAU DANS LA LISTE. Un `geloescht:true` laissé
  //  dans `schulungen` aurait fait mentir CINQ lecteurs qui n'ont rien demandé
  //  (`schulungsSperren`, `inSchulung`, le récap des coûts, l'assistant, la
  //  statistique) : ils comptent ce qu'ils trouvent. La pièce déménage donc
  //  dans `schulungenPapierkorb` — même magasin, autre étagère : aucun lecteur
  //  ne change de comportement, et rien n'est détruit.
  //  Le motif est FACULTATIF ici : l'ancien bouton n'en demandait pas, et
  //  refuser une suppression déjà en service casserait des écrans qui marchent.
  //  Il est demandé par l'écran, et le RETOUR, lui, l'exige (règle du 04.09).
  // ------------------------------------------------------------
  async schulungLoeschen(id, { grund = "", akteur = null } = {}) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.schulungen.find((x) => x.id === id) || null;
    // 17.09.2026 (Gate Sweep ⑤ / ⑦ / ④) — le motif est dû ; une Schulung déjà
    // partie ne repart pas ; et son coût appartient à un mois : clos, il ne
    // se retouche plus.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!alt) return { schon: true };
    await monatsWache(alt.von || alt.datum);
    const korb = Array.isArray(S.schulungenPapierkorb) ? S.schulungenPapierkorb : [];
    const g = clean(grund) || null;
    await sSet(VERWALTUNG_KEY, { ...S,
      schulungen: S.schulungen.filter((x) => x.id !== id),
      schulungenPapierkorb: alt
        ? [...korb.filter((x) => x && x.id !== id),
          { ...alt, geloescht: true, deletedAt: new Date().toISOString(),
            geloeschtVon: akteur || null, geloeschtGrund: g }]
        : korb });
    // n°158 : une suppression sans trace est la pire des écritures — l'objet
    // disparaît ET le fait qu'il ait existé.
    await spure({ aktion: "schulung_geloescht", akteur: akteur || null, ref: id,
      vorher: alt ? alt.thema : null, nachher: null, grund: g,
      details: alt ? { thema: alt.thema, von: alt.von, kosten: alt.kosten,
        papierkorb: true } : null });
    return { id };
  },

  /** 04.09.2026, ronde 7 — LE RETOUR DE LA SCHULUNG (et de son coût).
   *  ① rôle habilité ② motif obligatoire ③ Verlauf avant → après ④ cloche à la
   *  Verwaltung (le coût revient au récapitulatif, et l'homme redevient
   *  « in Schulung » sur la période) ⑤ verrou du mois CLOS — le mois retenu est
   *  celui du DÉBUT de la formation (`von`), celui dont les jours sont payés et
   *  dont le coût pèse déjà sur la rentabilité du chantier. */
  async schulungWiederherstellen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.schulungenPapierkorb) ? S.schulungenPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("Schulung nicht im Papierkorb");
    if (S.schulungen.some((x) => x.id === id)) throw new Error("Schulung ist bereits wiederhergestellt");
    await monatsWache(alt.von || alt.datum || alt.deletedAt);
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, ...rein } = alt;
    void geloescht; void geloeschtVon; void geloeschtGrund;
    const neu = { ...rein, wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    await sSet(VERWALTUNG_KEY, { ...S,
      schulungen: [...S.schulungen, neu],
      schulungenPapierkorb: korb.filter((x) => x && x.id !== id) });
    await spure({ aktion: "schulung_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "gelöscht", nachher: neu.thema || "—", grund: g,
      details: { thema: neu.thema, von: neu.von, bis: neu.bis, kosten: neu.kosten,
        mitarbeiterId: neu.mitarbeiterId || null, entferntAm: deletedAt || null,
        rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "schulung_wiederhergestellt", prioritaet: "normal",
        id: "schulung-zurueck-" + id,
        titel: "Schulung wiederhergestellt",
        text: (neu.thema || "") + " · " + g, ziel: { view: "schulungen" } });
    } catch (err) { console.warn("[verwaltung] Glocke Schulung-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- Urlaub-Verwaltung (par MA) ----------
  async urlaubSpeichern(maId, konto, akteur) {
    if (!maId) throw new Error("Mitarbeiter wählen"); if (!konto) throw new Error("Urlaubskonto fehlt");
    const fehler = urlaubFehler(konto);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    // AUDIT 06.08 (JOSAN-P1-026) — ce bloc reconstruisait le compte À NEUF avec
    // quatre champs, et EFFAÇAIT donc `gebuchteAntraege` : le registre de quels
    // Anträge ont déjà été décomptés, et de combien de jours chacun.
    // Le n°64.2 invite pourtant explicitement la Verwaltung à ajuster
    // l'Anspruch à la main. Après cet ajustement, le storno d'un congé approuvé
    // ne retrouvait plus son entrée et rendait **0 jour** : le salarié perdait
    // des congés qu'il n'avait pas pris. Silencieusement, comme toujours —
    // « pas d'entrée » est indiscernable de « rien à rendre ».
    // On PART donc de l'existant : la saisie corrige les chiffres, elle
    // n'efface pas l'histoire.
    const bisher = (S.urlaubKonto || {})[maId] || {};
    // 02.09.2026, agents (R04) — « la correction MANUELLE d'un compteur
    // d'Urlaub n'a ni humain ni trace ». n°227 : le compte ne bouge JAMAIS
    // sans un humain — `urlaubVerbuchen` et `urlaubStornieren` posaient déjà
    // `herkunftFelder(akteur)`, la seule porte VRAIMENT manuelle n'en posait
    // aucun. n°228 : toute correction a son chemin de retour — trois jours de
    // congé rendus à la main sont de l'argent, et le Verlauf n'en savait rien
    // alors que le téléversement d'un modèle, six lignes plus bas, s'y écrit.
    const wer = clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || "Verwaltung";
    // 03.09.2026 — WILFRID TRANCHE (Q22) : LA POCHE `genommenJahre` EST ENFIN
    // LUE. La coupe au 31.12 (Q13) mettait de côté les jours de l'AUTRE année
    // « prêts à être repris quand le compte passera à cette année-là » — et
    // rien ne les reprenait : six jours pris restaient invisibles au solde.
    // Cette porte-ci EST le passage d'année (c'est elle qui change `jahr`) :
    // elle replie la poche de l'année qui s'ouvre dans `genommen`, et range le
    // `genommen` de l'année qu'on quitte dans SA poche (rien ne disparaît).
    // Mesure : Anspruch 24, congé 28.12.2026→08.01.2027 = 10 jours ouvrés ;
    // compte 2026 genommen 4 + poche {2027:6} ; à l'ouverture de 2027 le
    // compte porte genommen 6, solde 18, et la poche 2026 garde ses 4.
    const zielJahr = konto.jahr || new Date().getFullYear();
    const ueb = jahresUebergang(bisher, zielJahr);
    // ------------------------------------------------------------
    //  03.09.2026 — LE FORMULAIRE ÉCRIT DÉSORMAIS SA DIFFÉRENCE, PAS SON
    //  CHIFFRE (défaut mesuré le 03.09, R04 · transversal/concurrence).
    //
    //  Mesuré : cette porte prenait les quatre chiffres du formulaire tels
    //  quels. Une fiche OUVERTE à 9 h (genommen 5), une approbation de congé
    //  passée à 9 h 02 par `urlaubVerbuchen` (genommen 10), un « Speichern » à
    //  9 h 05 : le compteur repartait à 5. Aucun argent n'était perdu (le
    //  registre `gebuchteAntraege` survit et le storno rend juste), mais le
    //  chiffre AFFICHÉ redevenait celui d'avant — et personne ne pouvait le
    //  savoir. `seriellesRepository` sérialise les appels : la course n'est pas
    //  entre deux écritures, elle est entre la LECTURE de l'écran et son
    //  écriture — relire ne suffisait donc pas, il fallait écrire l'INTENTION.
    //
    //  L'écran envoie `basis` : les trois chiffres tels qu'il les a LUS en
    //  ouvrant la fiche. On applique la différence saisie − basis à la valeur
    //  FRAÎCHE. Un champ auquel personne n'a touché (saisie === basis) laisse
    //  donc passer ce qui a été écrit entre-temps, au lieu de l'écraser.
    //  Sans `basis` (appelant ancien, banc, import), on retombe sur l'ancien
    //  comportement : la saisie fait foi — c'est le seul sens possible quand
    //  on ne sait pas ce que l'appelant avait sous les yeux.
    // ------------------------------------------------------------
    const basis = konto.basis || null; const opId = urlaubOpId(maId, zielJahr, basis, konto); if (urlaubOpSchonGetan(bisher, opId)) return bisher;
    const zahlOderNull = (v) => (v == null || v === "" ? null : +v);
    const feld = (name, frisch) => {
      const saisie = zahlOderNull(konto[name]);
      if (saisie == null) return 0;
      if (!basis) return saisie;
      const b = zahlOderNull(basis[name]);
      if (b == null) return saisie;
      return Math.max(0, (+frisch || 0) + (saisie - b));
    };
    const k = {
      ...bisher,
      ...(ueb.uebernommen ? { genommenJahre: ueb.konto.genommenJahre } : {}),
      anspruch: feld("anspruch", bisher.anspruch),
      // Le compteur repris prime sur la saisie : ces jours-là ONT été pris, la
      // fiche du nouvel an ne peut pas les remettre à zéro sans mentir.
      genommen: ueb.uebernommen
        ? ueb.konto.genommen
        : feld("genommen", bisher.genommen),
      uebertrag: feld("uebertrag", bisher.uebertrag),
      jahr: zielJahr,
      ...herkunftFelder(wer), ...urlaubOpMerken(bisher, opId),
    };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...S.urlaubKonto, [maId]: k } });
    await spure({ aktion: "urlaubkonto_korrigiert", akteur: wer,
      ref: { mitarbeiterId: maId, jahr: k.jahr },
      vorher: `${+bisher.anspruch || 0}/${+bisher.genommen || 0}/${+bisher.uebertrag || 0}`,
      nachher: `${k.anspruch}/${k.genommen}/${k.uebertrag}`,
      details: { mitarbeiterId: maId, jahr: k.jahr,
        anspruch: k.anspruch, genommen: k.genommen, uebertrag: k.uebertrag } });
    // n°158 : le passage d'année DÉPLACE des jours de congé — c'est un fait
    // distinct de la correction manuelle, il a sa propre ligne.
    if (ueb.uebernommen) await spure({ aktion: "urlaub_jahreswechsel", akteur: wer,
      ref: { mitarbeiterId: maId, jahr: k.jahr },
      vorher: `${ueb.vonJahr || "?"}: genommen ${+bisher.genommen || 0}`,
      nachher: `${k.jahr}: genommen ${k.genommen}`,
      details: { mitarbeiterId: maId, vonJahr: ueb.vonJahr, jahr: k.jahr,
        uebernommen: ueb.uebernommen, genommenJahre: k.genommenJahre } });
    return k;
  },

  /** Q22 (03.09.2026) — LA MÊME BASCULE, SANS PASSER PAR LE FORMULAIRE.
   *  `urlaubSpeichern` est la porte MANUELLE ; celle-ci est la porte de la
   *  PREMIÈRE LECTURE : un compte resté sur l'année d'avant qu'on ouvre en
   *  janvier doit porter ses jours déjà pris AVANT que l'écran n'affiche un
   *  solde. Elle ne touche RIEN quand il n'y a pas de poche pour l'année visée
   *  — appelée cent fois, elle n'écrit qu'une fois (et donc ne trace qu'une
   *  fois : pas de Verlauf qui grossit à chaque ouverture d'écran). */
  async urlaubJahrUebernehmen(maId, jahr, akteur) {
    if (!maId) throw new Error("Mitarbeiter wählen");
    const ziel = +jahr || new Date().getFullYear();
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const bisher = (S.urlaubKonto || {})[maId] || null;
    if (!bisher) return { uebernommen: 0, konto: null };
    const ueb = jahresUebergang(bisher, ziel);
    if (!ueb.uebernommen) return { uebernommen: 0, konto: bisher };
    const wer = clean(akteur) || (verlaufAkteur() && verlaufAkteur().name) || "System";
    const k = { ...ueb.konto, ...herkunftFelder(wer) };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...S.urlaubKonto, [maId]: k } });
    await spure({ aktion: "urlaub_jahreswechsel", akteur: wer,
      ref: { mitarbeiterId: maId, jahr: k.jahr },
      vorher: `${ueb.vonJahr || "?"}: genommen ${+bisher.genommen || 0}`,
      nachher: `${k.jahr}: genommen ${k.genommen}`,
      details: { mitarbeiterId: maId, vonJahr: ueb.vonJahr, jahr: k.jahr,
        uebernommen: ueb.uebernommen, genommenJahre: k.genommenJahre } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { uebernommen: ueb.uebernommen, konto: k };
  },

  // ---------- Kosten ----------
  /** Décompte des jours d'un congé APPROUVÉ sur le compte du Mitarbeiter.
   *  Idempotent par `antragId` : approuver deux fois (ou rouvrir puis
   *  re-valider) ne décompte jamais deux fois — sans cette garde, le solde
   *  fondrait à chaque clic.
   *  n°217 : idempotent aussi par JOUR — un jour qu'une autre entrée compte
   *  déjà ne s'ajoute pas une seconde fois (deux Anträge qui se chevauchent).
   *  L'Antrag est tout de même inscrit au registre, avec les seuls jours
   *  qu'il compte réellement, pour que son storno rende juste. */
  async urlaubVerbuchen({ maId, antragId, von, bis, akteur }) {
    if (!maId) throw new Error("Mitarbeiter fehlt");
    if (!(urlaubstage(von, bis) > 0)) return { tage: 0, konto: null };
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const konto = { ...((S.urlaubKonto || {})[maId] || {}) };
    const gebucht = { ...(konto.gebuchteAntraege || {}) };
    if (antragId && gebucht[antragId]) return { tage: 0, konto, schonGebucht: true };
    const tageListe = neueUrlaubstage(gebucht, von, bis);
    const tage = tageListe.length;
    if (antragId) gebucht[antragId] = { tage, tageListe, am: new Date().toISOString(), von, bis };
    // Q13, 02.09.2026, agents (R04) — « un congé à cheval sur le 31.12 se
    // décompte entièrement sur l'année en cours ». RÈGLE TRANCHÉE PAR
    // WILFRID : on COUPE AU 31.12 — les jours de janvier vont sur le droit de
    // l'année suivante. Le droit de l'année du compte ne porte donc plus que
    // SES jours ; les autres attendent dans `genommenJahre`, prêts à être
    // repris quand le compte passera à cette année-là (le report du 30.03 part
    // sinon d'un solde faux).
    const jahrKonto = +konto.jahr || +String(von).slice(0, 4) || new Date().getFullYear();
    const jeJahr = jahreVonTagen(tageListe);
    const eigene = jeJahr[String(jahrKonto)] || 0;
    const fremdeJahre = { ...(konto.genommenJahre || {}) };
    for (const [j, n] of Object.entries(jeJahr))
      if (+j !== jahrKonto) fremdeJahre[j] = (+fremdeJahre[j] || 0) + n;
    const neu = {
      ...konto,
      jahr: jahrKonto,
      genommen: (+konto.genommen || 0) + eigene,
      ...(Object.keys(fremdeJahre).length ? { genommenJahre: fremdeJahre } : {}),
      gebuchteAntraege: gebucht,
      ...herkunftFelder(akteur),
    };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...(S.urlaubKonto || {}), [maId]: neu } });
    // 02.09.2026, agents (R04) — « le décompte et le storno déplacent
    // `genommen` sans une ligne au Verlauf » : n°210 demande la trace VISIBLE,
    // pas seulement un champ `zugeordnetVon` dans un objet KV.
    await spure({ aktion: "urlaub_verbucht", akteur: akteur || null,
      ref: { mitarbeiterId: maId, antragId: antragId || null, von, bis },
      vorher: String(+konto.genommen || 0), nachher: String(neu.genommen),
      details: { mitarbeiterId: maId, antragId: antragId || null, von, bis,
        tage, jahr: jahrKonto, jeJahr } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { tage, konto: neu, schonGedeckt: tage === 0 };
  },

  // ---------- Le congé face au PLAN (Wortlaut 25.07, 33) ----------
  //  « pour les urlaub l influence sur le insatz doit au prealable etre
  //    freigegeben par le einsatzleiter »
  //
  //  La Verwaltung approuve le congé — c'est son domaine : les jours, le
  //  solde, le justificatif. Mais RETIRER quelqu'un d'une Schicht déjà
  //  planifiée n'est pas son domaine : seule l'Einsatzleitung sait si le
  //  chantier tient sans lui. Tant qu'elle n'a pas libéré, le congé existe et
  //  la Schicht aussi — le conflit est VISIBLE, pas résolu en douce.

  /** Le congé approuvé demande sa libération à l'Einsatzleitung. */
  async einsatzFreigabeAnfordern({ antragId, maId, maName, von, bis, schichten = [] }) {
    if (!antragId) throw new Error("Antrag fehlt");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const offen = { ...(S.urlaubFreigaben || {}) };
    if (offen[antragId] && offen[antragId].status !== "offen") return offen[antragId];
    // 03.09.2026 — REJEU n°158 : on retient l'état d'AVANT pour ne pas
    // raconter deux fois la même saisine.
    const schonOffen = !!offen[antragId];
    offen[antragId] = {
      antragId, maId: maId || null, maName: maName || null, von: von || null, bis: bis || null,
      schichten, status: "offen", angefordertAm: new Date().toISOString(),
      entschiedenVon: null, entschiedenAm: null, grund: null,
    };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubFreigaben: offen });
    // 03.09.2026 — ÉCRITURE MUETTE RÉPARÉE (dette n°158, rejeu fonctionnel).
    // La DÉCISION (`einsatzFreigabeEntscheiden`, juste dessous) écrivait sa
    // ligne ; la DEMANDE, non. Le Verlauf montrait donc
    // « einsatz_freigabe_freigegeben » sans antécédent : impossible de relire
    // QUAND la Verwaltung a saisi l'Einsatzleitung ni combien de Schichten
    // étaient en jeu à ce moment-là. Une demande qui immobilise un congé DÉJÀ
    // approuvé est une opération au sens du cahier §1 — elle se dit, avec son
    // avant → après. Une re-saisine d'une demande encore ouverte ne change
    // rien pour le lecteur : elle n'écrit pas de seconde ligne (doctrine A6).
    if (!schonOffen) {
      await spure({ aktion: "einsatz_freigabe_angefordert",
        vorher: null, nachher: "offen",
        ref: { antragId, maName: offen[antragId].maName, von: offen[antragId].von, bis: offen[antragId].bis },
        details: { schichten: (schichten || []).length, maId: maId || null } });
      // 17.09.2026 (Gate Sweep ⑩) — LA DEMANDE AVAIT UN DESTINATAIRE ET PAS DE
      // CLOCHE. Elle immobilise un conge deja approuve : tant que
      // l'Einsatzleitung n'a pas tranche, l'homme reste dans ses Schichten.
      // Elle l'apprenait en ouvrant sa file, si elle y pensait. L'identifiant
      // est determine par la demande : une re-saisine remplace, elle n'empile
      // pas.
      await melde({ an: "dispo:einsatzleiter", typ: "einsatz_freigabe_angefordert",
        id: `einsatz-freigabe:${antragId}`, prioritaet: "wichtig",
        titel: "Einsatz-Freigabe angefordert",
        text: `${offen[antragId].maName || "—"} · ${offen[antragId].von || "?"} → ${offen[antragId].bis || "?"}`
          + ` — ${(schichten || []).length} Schicht(en) betroffen.`,
        ziel: { view: "abwesenheiten" } });
    }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return offen[antragId];
  },

  /** L'Einsatzleitung tranche : « freigegeben » (le MA sort de ses Schichten)
   *  ou « abgelehnt » (le congé ne touche pas au plan — à discuter entre eux). */
  // ------------------------------------------------------------
  //  04.09.2026, ronde ABC (liste B, « Gardes et cohérence ») — LA DÉCISION
  //  ELLE-MÊME N'AVAIT NI RÔLE NI MOIS. Mesuré : seule la porte de RETOUR
  //  (`einsatzFreigabeZurueckziehen`, plus bas) portait les deux gardes ; la
  //  porte qui TRANCHE — celle qui sort un homme de ses Schichten, donc qui
  //  décide des jours payés — n'en portait aucune. Un profil sans droit
  //  atteignait `verwaltungRepository.einsatzFreigabeEntscheiden` par la
  //  console ou par un écran futur, et un mois DÉJÀ CLOS se laissait rouvrir
  //  par la bande : la Freigabe retire l'homme du plan après que la paie du
  //  mois a été arrêtée.
  //
  //  ① LA GARDE DE RÔLE lit `darfEinsatzFreigabe` — c'est-à-dire
  //     `darfSchreiben("einsatz_freigabe", …)` depuis que la ronde 7 a posé la
  //     ligne dans `SCHREIB_BEREICHE` : la Geschäftsführung règle qui tranche,
  //     et la porte de la décision lit EXACTEMENT la même autorité que la
  //     porte du retour. Un appelant qui ne NOMME pas de rôle (`drole`
  //     absent : les bancs du tronc, les graines de démo) n'est pas refusé —
  //     ce serait fabriquer un « non » avec un silence, et la maison ne le
  //     fait nulle part ailleurs (`monatsWache`, `darfEinsatzFreigabe`). Le
  //     jour où les derniers appelants du tronc nomment leur rôle, le `!= null`
  //     tombe : la ligne est nommée dans le rendu de cette ronde.
  //  ⑤ LE VERROU DU MOIS porte sur le mois du CONGÉ (`alt.von`), pas sur le
  //     jour du clic — c'est ce mois-là qui est payé.
  // ------------------------------------------------------------
  async einsatzFreigabeEntscheiden({ antragId, status, grund, akteur, drole = null, schreibRechte = null }) {
    if (status !== "freigegeben" && status !== "abgelehnt") throw new Error("Ungültige Entscheidung");
    if (drole != null && !darfEinsatzFreigabe(drole, schreibRechte))
      throw new Error("Keine Berechtigung — die Einsatzleitung entscheidet über die Freigabe");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = (S.urlaubFreigaben || {})[antragId];
    if (!alt) throw new Error("Freigabe nicht gefunden");
    if (alt.status !== "offen") throw new Error("Bereits entschieden");
    await monatsWache(alt.von);
    const neu = { ...alt, status, grund: clean(grund) || null,
      entschiedenVon: akteur || null, entschiedenAm: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubFreigaben: { ...(S.urlaubFreigaben || {}), [antragId]: neu } });
    await spure({ aktion: "einsatz_freigabe_" + status, akteur: akteur || null,
      vorher: "offen", nachher: status, grund: neu.grund,
      ref: { antragId, maName: alt.maName, von: alt.von, bis: alt.bis },
      details: { schichten: (alt.schichten || []).length, rolle: clean(drole) || null } });
    // 17.09.2026 (Gate Sweep ⑩) — LE VERDICT REVIENT A QUI L'ATTEND. La
    // Verwaltung a saisi l'Einsatzleitung et tenait le conge en suspens ; sans
    // cette cloche, elle apprenait la reponse en rouvrant l'ecran. Meme
    // identifiant que la demande : la cloche de la saisine est REMPLACEE par
    // celle du verdict, il n'en reste qu'une par affaire.
    await melde({ an: "dispo:verwaltung", typ: "einsatz_freigabe_" + status,
      id: `einsatz-freigabe:${antragId}`,
      prioritaet: status === "abgelehnt" ? "wichtig" : "info",
      titel: status === "freigegeben" ? "Einsatz-Freigabe erteilt" : "Einsatz-Freigabe abgelehnt",
      text: `${alt.maName || "—"} · ${alt.von || "?"} → ${alt.bis || "?"}`
        + (neu.grund ? ` — ${neu.grund}` : ""),
      ziel: { view: "abwesenheiten" } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  // ------------------------------------------------------------
  //  04.09.2026 — WILFRID TRANCHE : « une décision tranchée reste RÉVISABLE ».
  //  ENTSCHEIDUNGEN-OHNE-RUECKWEG §4, ligne « Einsatz-Freigabe entschieden » :
  //  verdict IRRÉVERSIBLE. `einsatzFreigabeEntscheiden` (juste au-dessus) pose
  //  `if (alt.status !== "offen") throw "Bereits entschieden"` — et l'écran
  //  (`abwesenheit/components/AbwesenheitenView.jsx`, liste « entschieden »)
  //  n'affichait plus qu'un texte figé. Une Einsatzleitung qui refuse par
  //  erreur immobilise un congé DÉJÀ approuvé : l'homme reste dans ses
  //  Schichten, et personne, pas même la Geschäftsführung, ne peut revenir
  //  dessus. C'est la doctrine inverse de celle que la maison écrit ailleurs
  //  (`projekte/nachtrag.js:143` — « un refus se retravaille, il ne s'efface
  //  pas ») et de la rangée `→ genehmigen · → ablehnen · → stornieren · → offen`
  //  des Anträge.
  //
  //  LA PORTE DE RETOUR, aux cinq conditions posées le 04.09 :
  //   ① un rôle habilité — le décideur lui-même ou plus haut ;
  //   ② un MOTIF obligatoire (l'écran le demande par `frage()`) ;
  //   ③ une ligne de Verlauf avant → après (n°158) avec `akteur` et `grund` ;
  //   ④ la cloche au demandeur — l'homme dont le congé était en jeu, et la
  //     Verwaltung qui avait saisi l'Einsatzleitung ;
  //   ⑤ le verrou du mois clos qui REFUSE (`abschlussRepository.istGeschlossen`)
  //     — rouvrir la question de savoir si un homme sort de ses Schichten
  //     change des jours DÉJÀ payés.
  //
  //  Ce qu'elle NE fait pas : ressusciter un `entfallen` (le Mitarbeiter est
  //  parti, il n'y a plus personne à libérer) ni un `hinfaellig` (le congé
  //  lui-même a été storné — la question a cessé de se poser). Rouvrir ces
  //  deux-là serait fabriquer une décision sans objet. Seules les décisions
  //  HUMAINES — `freigegeben` / `abgelehnt` — se reprennent.
  // ------------------------------------------------------------
  async einsatzFreigabeZurueckziehen({ antragId, grund, akteur, drole, schreibRechte = null } = {}) {
    // 04.09.2026, ronde 7 — la liste ne vit plus dans la porte : elle vit dans
    // la maison (`darfEinsatzFreigabe`), et `schreibRechte` voyage depuis
    // l'écran (`data.stammdaten.schreibrechte`) jusqu'ici.
    if (!darfEinsatzFreigabe(drole, schreibRechte))
      throw new Error("Keine Berechtigung — die Einsatzleitung entscheidet über die Freigabe");
    if (!clean(grund)) throw new Error("Grund ist Pflicht — warum wird die Entscheidung zurückgenommen?");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = (S.urlaubFreigaben || {})[antragId];
    if (!alt) throw new Error("Freigabe nicht gefunden");
    if (alt.status === "offen") throw new Error("Noch nicht entschieden — nichts zurückzunehmen");
    if (alt.status !== "freigegeben" && alt.status !== "abgelehnt")
      throw new Error("Nur eine getroffene Entscheidung lässt sich zurücknehmen");
    // ⑤ le mois de la Schicht — pas celui du clic.
    const monat = String(alt.von || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monat)) {
      let zu;
      try { zu = await abschlussRepository.istGeschlossen(monat); }
      catch { zu = false; } // magasin illisible : on ne transforme pas ça en refus
      if (zu) throw new Error("Monat ist abgeschlossen — erst den Monat wieder öffnen");
    }
    const neu = { ...alt, status: "offen", grund: null,
      entschiedenVon: null, entschiedenAm: null,
      zurueckgenommenVon: akteur || null, zurueckgenommenAm: new Date().toISOString(),
      zurueckgenommenGrund: clean(grund) };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubFreigaben: { ...(S.urlaubFreigaben || {}), [antragId]: neu } });
    await spure({ aktion: "einsatz_freigabe_zurueckgenommen", akteur: akteur || null,
      vorher: alt.status, nachher: "offen", grund: clean(grund),
      ref: { antragId, maName: alt.maName, von: alt.von, bis: alt.bis },
      details: { schichten: (alt.schichten || []).length, maId: alt.maId || null,
        entschiedenVon: alt.entschiedenVon || null, rolle: clean(drole) } });
    // ④ la cloche — `id` DÉTERMINISTE (notifications/repository.js:270-288 :
    // sans elle la cloche sonne deux fois et `created_at` repart à zéro).
    try {
      if (alt.maId) {
        // `ma:<mitarbeiterId>` — l'adresse de la maison (antraege/repository.js).
        await notificationsRepository.sende({ an: "ma:" + alt.maId,
          typ: "einsatz_freigabe_neu_offen", prioritaet: "normal",
          id: "einsatzfreigabe-zurueck-" + antragId,
          titel: "Einsatz-Freigabe wird erneut geprüft",
          text: clean(grund), ziel: { view: "abwesenheiten" } });
      }
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "einsatz_freigabe_neu_offen", prioritaet: "normal",
        id: "einsatzfreigabe-zurueck-vw-" + antragId,
        titel: "Einsatz-Freigabe wieder offen",
        text: (alt.maName || "") + " · " + clean(grund), ziel: { view: "abwesenheiten" } });
    } catch (err) { console.warn("[verwaltung] Glocke Freigabe-Rücknahme", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  /** Bloc 10 (mission 48) : « La Verwaltung doit pouvoir téléverser une
   *  Urlaubsantrag-Vorlage » — LE modèle officiel que chaque Mitarbeiter
   *  télécharge, remplit et re-téléverse avec sa demande. Tracé. */
  async urlaubVorlageSetzen({ fileId, fname, akteur }) {
    if (!fileId) throw new Error("Datei fehlt");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.urlaubVorlage || null;
    // 17.09.2026 (Gate Sweep ⑦) — le même fichier redéposé n'est pas un
    // nouveau modèle : on rend celui qui est en place.
    if (alt && alt.fileId === fileId) return alt;
    const neu = { fileId, fname: clean(fname) || "Urlaubsantrag-Vorlage",
      wer: clean(akteur) || null, ts: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubVorlage: neu });
    await spure({ aktion: "urlaubvorlage_hochgeladen", akteur: akteur || null,
      vorher: alt ? alt.fname : null, nachher: neu.fname, dateien: [fileId] });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  /** 24.09.2026 — LA VORLAGE N'AVAIT PAS DE RETOUR (décision proposée,
   *  bloc BE `verwaltung-urlaub-vorlage`).
   *  `urlaubVorlageSetzen` pose LE modèle officiel que chaque Mitarbeiter
   *  télécharge (App.jsx lit `state:verwaltung.urlaubVorlage`) ; aucune porte
   *  ne le retirait. Un mauvais fichier téléversé restait donc le formulaire
   *  de toute la maison, et le seul geste possible était d'en téléverser un
   *  autre — jamais de revenir à « noch keine ».
   *  CE QUE FAIT CETTE PORTE : l'inverse exact d'un premier dépôt.
   *  `urlaubVorlage` repart à `null`, et le binaire avec sa ligne d'index
   *  (`dateiEntfernen`, l'effaceur de l'écrivain de l'index) : un formulaire
   *  retiré n'a plus de lecteur, et la sauvegarde ne doit plus l'emporter.
   *  LES CONDITIONS DES PORTES DE RETOUR DE CE MODULE : le rôle
   *  (`VERWALTUNG_RUECKWEG_ROLLEN`), le motif obligatoire, la ligne de Verlauf
   *  avant → après qui nomme le fichier retiré (l'upload le nommait déjà). Pas
   *  de verrou de mois : un modèle de formulaire n'est pas daté dans un mois
   *  de paie. Pas de cloche : rien n'est décidé pour quelqu'un.
   *  Le même appel deux fois ne retire rien la seconde (`{ schon: true }`,
   *  ni écriture ni ligne). */
  async urlaubVorlageEntfernen({ grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.urlaubVorlage || null;
    if (!alt) return { schon: true };
    await sSet(VERWALTUNG_KEY, { ...S, urlaubVorlage: null });
    const datei = alt.fileId ? await dateiEntfernen(alt.fileId) : null;
    await spure({ aktion: "urlaubvorlage_entfernt", akteur: akteur || null,
      vorher: alt.fname || null, nachher: null, grund: g,
      details: { fileId: alt.fileId || null, hochgeladenVon: alt.wer || null, hochgeladenAm: alt.ts || null,
        binaer: datei ? (datei.datei ? "vernichtet" : "nicht gefunden") : "keins",
        indexzeile: datei && datei.zeile ? "entfernt" : "keine", rolle: clean(drole) || null } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { entfernt: true, vorher: alt, dateiEntfernt: !!(datei && datei.datei) };
  },

  /** Bloc 10 : la remise à zéro du reliquat au 30.03 est DERIVÉE à la
   *  lecture (urlaubRest — idempotente par construction, jamais exécutée
   *  deux fois). ICI on la DOCUMENTE : une seule trace par année, marque
   *  anti-double dans le magasin. */
  async uebertragVerfallBuchen({ jahr, betroffene = [], akteur } = {}) {
    const j = +jahr || new Date().getFullYear();
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const marken = S.uebertragVerfallGebucht || {};
    if (marken[j]) return { schonGebucht: true, jahr: j };
    await sSet(VERWALTUNG_KEY, { ...S, uebertragVerfallGebucht: { ...marken, [j]: new Date().toISOString() } });
    await spure({ aktion: "urlaub_uebertrag_verfallen", akteur: akteur || "System",
      nachher: "verfallen", grund: "Restanspruch des Vorjahres verfällt am 30.03 (automatisch)",
      details: { jahr: j, betroffene } });
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { schonGebucht: false, jahr: j };
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA MARQUE « VERFALLEN » NE SE RETIRAIT PAR RIEN.
  //  MESURÉ : `uebertragVerfallBuchen` pose `uebertragVerfallGebucht[jahr]` et
  //  sort au premier `if (marken[j]) return { schonGebucht: true }` — la marque
  //  est donc DÉFINITIVE. Posée sur la mauvaise année (ou par un système dont
  //  l'horloge avait un jour d'avance sur le 30.03), elle dit à toute la maison
  //  que le reliquat de l'an passé est perdu, et personne ne peut la démentir :
  //  ce sont des JOURS DE CONGÉ, donc de l'argent, sur tous les comptes à la
  //  fois. La marque se retire donc, nommément, par un rôle habilité, avec un
  //  motif ; l'annulation ne s'efface pas non plus — la trace garde les deux.
  //  Le verrou du mois porte sur MARS de l'année suivante, le mois où la
  //  déchéance a été bookée (30.03) et dont la paie a pu déjà en tenir compte.
  // ------------------------------------------------------------
  async uebertragVerfallAufheben({ jahr, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const j = +jahr || new Date().getFullYear();
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const marken = S.uebertragVerfallGebucht || {};
    if (!marken[j]) throw new Error("Für dieses Jahr ist kein Verfall gebucht");
    await monatsWache(`${j + 1}-03-30`);
    const vorher = marken[j];
    const rest = { ...marken };
    delete rest[j];
    await sSet(VERWALTUNG_KEY, { ...S, uebertragVerfallGebucht: rest });
    await spure({ aktion: "urlaub_uebertrag_verfall_aufgehoben", akteur: akteur || null,
      ref: String(j), vorher: "verfallen", nachher: "offen", grund: g,
      details: { jahr: j, gebuchtAm: vorher, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "urlaub_uebertrag_verfall_aufgehoben", prioritaet: "normal",
        id: "uebertrag-verfall-zurueck-" + j,
        titel: "Verfall des Übertrags aufgehoben",
        text: String(j) + " · " + g, ziel: { view: "urlaubverw" } });
    } catch (err) { console.warn("[verwaltung] Glocke Verfall-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { jahr: j, aufgehoben: true };
  },

  // ------------------------------------------------------------
  //  03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE N'EXISTAIT QUE L'ONGLET OUVERT.
  //
  //  Mesuré le 03.09 (R07, « ce qui reste » ⑤) : l'émission vivait dans un
  //  `useEffect` de `DokumenteTab` (`VerwaltungBereich.jsx`). Si personne
  //  n'ouvrait « Dokumente & Scheine », AUCUNE alerte d'échéance ne partait —
  //  jamais. Un Bahnarzt expirait, l'homme devenait « nicht planbar », et la
  //  cloche restait muette parce qu'un écran n'avait pas été visité. Bloc 9
  //  promet pourtant « des alertes AVANT expiration » : une alerte qui dépend
  //  du regard de celui qu'elle doit prévenir n'est pas une alerte.
  //
  //  L'émission descend donc ICI, dans une porte du magasin, appelée à
  //  l'ouverture de la Verwaltung (les SIX écrans, plus seulement l'onglet des
  //  documents). OFFEN : le vrai déclencheur est au boot (`App.jsx`), qui ne
  //  m'appartient pas — la porte est prête, il suffit de l'appeler.
  //
  //  IDEMPOTENTE POUR DE BON, ET SANS RIEN ÉCRIRE : la cloche déjà posée est
  //  sa propre marque (son identifiant est déterministe). Appelée cent fois,
  //  elle n'émet qu'une fois par palier — ni notification réémise, ni
  //  `created_at` rajeuni (le défaut que `meldungUnveraendert` documente chez
  //  les notifications), et pas une écriture muette de plus dans le magasin.
  //
  //  ET CHAQUE PALIER SONNE (défaut R07 · A4, réparé) : l'identifiant porte
  //  la STUFE (`warnStufe`) — un type réglé [60, 30, 7] émet à J-60, puis à
  //  J-30, puis à J-7, une fois chacun, au lieu d'une seule alerte à J-60.
  //  L'échéance reste dans l'identifiant : la renouveler change la cloche.
  //
  //  05.09.2026 · S22 — L'HOMME N'ÉTAIT JAMAIS PRÉVENU QUE SON PAPIER EXPIRE.
  //  Toute l'escalier (J-60 / J-30 / J-7, puis « abgelaufen ») ne sonnait que
  //  `dispo:verwaltung`. Or c'est LUI qui doit aller chercher le Bahnarzt, le
  //  G25 ou le Führerschein : le bureau constate, l'homme agit. Le porteur du
  //  document reçoit donc la même marche, à la même seconde, sur `ma:<id>` —
  //  avec le `ziel` de SA Personalakte (`tab: "profil"`, comme
  //  `datencenter.unterlageAnfordern`), jamais un écran du bureau.
  //  TROIS RÈGLES, reprises telles quelles de la porte voisine du Datencenter :
  //   · le TITRE part en ALLEMAND de source et se traduit CHEZ LUI (`tt()` à
  //     la lecture, `NotificationCenter` l.154) ; le corps voyage en morceaux
  //     (`textTeile`, n°163) — les mots se traduisent, la date et le nom du
  //     type se recopient. On n'écrit jamais du roumain figé dans un magasin ;
  //   · l'identifiant est DÉTERMINISTE et porte la marche
  //     (`dok-ablauf-ma:<dokId>:<échéance>:<stufe>`) : rejouer la porte cent
  //     fois ne fait pas cent cloches, et `meldungUnveraendert` rend l'entrée
  //     d'origine avec son âge réel — la cloche ne rajeunit pas ;
  //   · la date se lit en ALLEMAND (`berlinDatum`, JJ.MM.AAAA), jamais en ISO
  //     brut : c'est la même règle que S48 impose aux écrans.
  //  Un document dont le porteur a été retiré (`maFehlt`) ne fait sonner que
  //  le bureau : il n'y a personne à prévenir (audit 24.07, pruefeEmpfaenger).
  // ------------------------------------------------------------
  async dokumentAblaufMelden({ mitarbeiter = [], now = new Date() } = {}) {
    if (!Array.isArray(mitarbeiter)) throw new Error("Mitarbeiterliste fehlt"); const S = norm(await sGet(VERWALTUNG_KEY, null));
    const liste = laeuftAbListe(S.maDokumente, S.dokumentTypen, mitarbeiter, now);
    // L'IDEMPOTENCE SE LIT CHEZ LE DESTINATAIRE, ELLE NE S'ÉCRIT PAS ICI.
    // Une marque dans `state:verwaltung` aurait fait de l'OUVERTURE d'un écran
    // une écriture — et une écriture muette, que le garde n°158 refuse à juste
    // titre : il n'y a rien à raconter au Verlauf quand rien ne change. La
    // cloche déjà posée EST la marque : son identifiant est déterministe
    // (document + échéance + palier), donc il se relit. Conséquence : un
    // palier ne sonne qu'UNE fois — pas une par rendu, pas une par jour.
    let schonDa = new Set();
    try {
      const alt = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
      schonDa = new Set((alt || []).map((m) => String(m.id || "")));
    } catch (e) { console.warn("[verwaltung] Ablauf-Meldungen lesen", e); }
    // S22 — la même lecture, chez le PORTEUR : une liste par homme concerné,
    // lue une seule fois (pas une par document), et jamais écrite.
    const maSchonDa = new Map();
    for (const maId of new Set(liste.map((d) => d.mitarbeiterId).filter(Boolean))) {
      try {
        const alt = await notificationsRepository.list({ art: "ma", id: maId });
        maSchonDa.set(maId, new Set((alt || []).map((m) => String(m.id || ""))));
      } catch (e) {
        console.warn("[verwaltung] Ablauf-Meldungen des Mitarbeiters lesen", e);
        maSchonDa.set(maId, new Set());
      }
    }
    // 09.10.2026 : l'avis dont le document a changé de date (ou a disparu) part
    // de la cloche, chez le bureau et chez le porteur. Sans cela, un Schein
    // prolongé gardait « bis <ancienne date> » à la cloche pour toujours.
    const veraltet = veralteteAblaufMeldungen(schonDa, S.maDokumente);
    // `zurueckziehenAlle` prend au plus 50 identifiants par appel : on découpe.
    const inPaketen = async (ids, was) => {
      for (let i = 0; i < ids.length; i += 50) {
        try { await notificationsRepository.zurueckziehenAlle(ids.slice(i, i + 50)); }
        catch (e) { console.warn(`[verwaltung] veraltete Ablauf-Meldungen zurückziehen (${was})`, e); }
      }
    };
    if (veraltet.length) {
      await inPaketen(veraltet.map((v) => v.id), "Büro");
      await inPaketen(veraltet.map((v) => v.maId), "Mitarbeiter");
      for (const v of veraltet) schonDa.delete(v.id);
    }
    const gesendet = [];
    const anMitarbeiter = [];
    for (const d of liste) {
      const weg = d.status === "abgelaufen";
      const stufe = d.stufe == null ? (weg ? "abgelaufen" : "0") : String(d.stufe);
      const id = `dok-ablauf:${d.id}:${d.ablaufAm || ""}:${stufe}`;
      // Le texte dit la DATE, jamais un compte à rebours : un nombre qui
      // change chaque jour rajeunirait l'alerte (réparation du 03.09, R07/A12).
      const wer = `${d.maName || ""}${d.maFehlt ? " (" + tt("nicht mehr vorhanden") + ")" : ""}`;
      if (!schonDa.has(id)) {                  // ce palier n'a pas encore parlé
        gesendet.push({ id, dokumentId: d.id, stufe });
        try {
          await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "dokument_ablauf",
            prioritaet: weg ? "hoch" : "wichtig", id,
            titel: weg ? tt("Dokument ABGELAUFEN") : tt("Dokument läuft ab"),
            text: weg
              ? `${wer} · ${d.typName || ""} — ${tt("seit")} ${d.ablaufAm || "?"} ${tt("abgelaufen")} — ${tt("nicht mehr planbar")}`
              : `${wer} · ${d.typName || ""} — ${tt("bis")} ${d.ablaufAm || "?"}`,
            ziel: { view: "dokumente" } });
        } catch (e) { console.warn("[verwaltung] Ablauf-Meldung", e); }
      }
      // ---- et le PORTEUR, sur SA cloche (S22) ----
      // BESTANDSSCHUTZ (S22, 22.fix.json ①) : un palier FRANCHI AVANT le
      // Stichtag ne réveille personne. Sans lui, le premier chargement d'un
      // écran Verwaltung ferait sonner d'un coup, sur les téléphones des 66,
      // chaque marche déjà passée de chaque document — l'identifiant étant
      // déterministe, tout l'historique partirait ensemble. Le bureau, lui,
      // garde ses alertes sans changement (sa cloche n'a jamais eu de Stichtag).
      const faellig = maAblaufFaellig(d.ablaufAm, weg ? 0 : d.stufe);
      const maId = d.maFehlt || !faellig ? null : d.mitarbeiterId;
      const maBellId = `dok-ablauf-ma:${d.id}:${d.ablaufAm || ""}:${stufe}`;
      const maGehabt = (maId && maSchonDa.get(maId)) || null;
      if (maId && maGehabt && !maGehabt.has(maBellId)) {
        maGehabt.add(maBellId);
        anMitarbeiter.push({ id: maBellId, dokumentId: d.id, stufe, an: maId });
        const datum = d.ablaufAm ? berlinDatum(d.ablaufAm) : "—";
        try {
          await notificationsRepository.sende({ an: "ma:" + maId, typ: "dokument_ablauf",
            prioritaet: weg ? "hoch" : "wichtig", id: maBellId,
            // ALLEMAND de source — traduit chez le lecteur (n°163, S22).
            titel: weg ? "Dein Dokument ist abgelaufen" : "Dein Dokument läuft ab",
            text: weg
              ? `${d.typName || ""} — abgelaufen seit ${datum} · nicht mehr planbar`
              : `${d.typName || ""} — gültig bis ${datum} · Bitte lade das neue Dokument in deiner Personalakte hoch.`,
            textTeile: weg
              ? [{ v: d.typName || "" }, { v: "—" }, { t: "abgelaufen seit" }, { v: datum },
                { v: "·" }, { t: "nicht mehr planbar" }]
              : [{ v: d.typName || "" }, { v: "—" }, { t: "gültig bis" }, { v: datum },
                { v: "·" }, { t: "Bitte lade das neue Dokument in deiner Personalakte hoch." }],
            ziel: { tab: "profil" } });
        } catch (e) { console.warn("[verwaltung] Ablauf-Meldung an den Mitarbeiter", e); }
      }
    }
    // Cette porte ne touche PAS `state:verwaltung` : elle lit, elle sonne.
    // C'est ce qui la rend appelable au chargement d'un écran sans qu'un
    // simple regard devienne une écriture.
    return { geprueft: liste.length, gesendet: gesendet.length, meldungen: gesendet,
      anMitarbeiter: anMitarbeiter.length, maMeldungen: anMitarbeiter, zurueckgezogen: veraltet.length };
  },

  /** Les libérations en attente — la file de l'Einsatzleitung. */
  async einsatzFreigaben() {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    return Object.values(S.urlaubFreigaben || {})
      .sort((a, b) => String(a.von || "").localeCompare(String(b.von || "")));
  },

  /** Congé annulé / refusé après coup : on rend les jours.
   *  n°217 : un jour de l'entrée annulée qu'un autre Antrag GENEHMIGT couvre
   *  encore ne se libère pas — il se transfère à cet Antrag (le jour reste
   *  pris). Un jour qu'une entrée restante compte déjà disparaît sans rendre
   *  (double historique). Le plan est calculé en pur par `urlaubStornoPlan`. */
  async urlaubStornieren({ maId, antragId, akteur, grund = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — ANNULER UN CONGE DEJA COMPTE, c'est rendre
    // des jours et remettre un homme dans ses Schichten : le journal dit
    // pourquoi. L'ecran des Antraege pose la question avant d'appeler.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const konto = { ...((S.urlaubKonto || {})[maId] || {}) };
    const gebucht = { ...(konto.gebuchteAntraege || {}) };
    const eintrag = antragId && gebucht[antragId];
    // 17.09.2026 (Gate Sweep ⑦) — le meme storno deux fois ne rend pas les
    // jours deux fois : si l'entree n'est plus au registre et qu'aucune
    // demande de liberation n'attend, il n'y a rien a defaire.
    const offenJetzt = antragId ? (S.urlaubFreigaben || {})[antragId] : null;
    if (!eintrag && !(offenJetzt && offenJetzt.status === "offen"))
      return { tage: 0, konto, schon: true };
    // 03.09.2026, agents (REJEU de R04 ④) — LA FILE DE L'EINSATZLEITUNG AVAIT
    // ENCORE SA POCHE D'ORPHELINS. La réparation du 02.09 retire la demande de
    // libération (« hinfaellig ») dans le corps du bas — c'est-à-dire SEULEMENT
    // quand le congé avait laissé une entrée au registre. Or l'écran demande la
    // libération INDÉPENDAMMENT du décompte (App.jsx l.5671 puis l.5686 : deux
    // appels séparés, le second ne lit pas le résultat du premier). Deux
    // chemins réels laissent donc une demande « offen » que plus rien ne peut
    // fermer : un congé posé sur un week-end (`urlaubstage` = 0, aucune entrée
    // écrite — mais des Schichten du samedi, donc une Freigabe demandée), et un
    // décompte tombé hors ligne / sur un 401 (App.jsx l.5680 : l'échec n'est
    // que toasté, la Freigabe part quand même). L'Einsatzleitung gardait alors
    // dans sa file une décision à prendre sur un congé qui n'existe plus. On
    // retire la demande AVANT de sortir, jamais en l'effaçant (n°158) : même
    // statut, même motif et même ligne au Verlauf que le chemin nominal.
    if (!eintrag) {
      const offen0 = antragId ? (S.urlaubFreigaben || {})[antragId] : null;
      if (offen0 && offen0.status === "offen") {
        const weg = { ...offen0, status: "hinfaellig",
          grund: "Urlaub storniert — keine Freigabe mehr nötig",
          entschiedenVon: akteur || null, entschiedenAm: new Date().toISOString() };
        await sSet(VERWALTUNG_KEY, { ...S,
          urlaubFreigaben: { ...(S.urlaubFreigaben || {}), [antragId]: weg } });
        // 17.09.2026 (Gate Sweep ⑩) — L'HOMME DOIT L'APPRENDRE. Son conge est
        // annule : il retourne dans ses Schichten, et c'est lui que cela
        // concerne d'abord. Identifiant determine par la demande : une seule
        // cloche par Antrag, qui remplace la precedente.
        if (maId) await melde(urlaubStorniertNotif({ maId, antragId, von: offen0.von, bis: offen0.bis, grund }));
        // La phrase que l'homme lit a sa FABRIQUE (`urlaubStorniertNotif`, en
        // bas de ce fichier) depuis que le chemin NOMINAL sonne lui aussi :
        // un seul endroit où elle s'écrive, un seul id par Antrag, et les deux
        // chemins de cette porte ne peuvent plus diverger.
        await spure({ aktion: "urlaub_storniert", akteur: akteur || null,
          ref: { mitarbeiterId: maId, antragId, von: offen0.von, bis: offen0.bis },
          vorher: String(+konto.genommen || 0), nachher: String(+konto.genommen || 0),
          // Pas de prose ici : un DRAPEAU, que l'écran traduira s'il le
          // montre. (0 Werktage, ou décompte tombé hors ligne / sur un 401.)
          details: { mitarbeiterId: maId, antragId, tage: 0, freigabe: "hinfaellig",
            ohneVerbuchung: true } });
        try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
      }
      return { tage: 0, konto };
    }
    const plan = urlaubStornoPlan(gebucht, antragId);
    delete gebucht[antragId];
    for (const [zuId, tage] of Object.entries(plan.umbuchung)) {
      const e = gebucht[zuId];
      const liste = [...wirksameUrlaubstage(e), ...tage].sort();
      gebucht[zuId] = { ...e, tage: liste.length, tageListe: liste };
    }
    // Q13, 02.09.2026, agents (R04) — le compte coupe au 31.12 (règle de
    // Wilfrid) : ce qui revient revient à l'ANNÉE d'où c'était parti. Les
    // jours d'une autre année rentrent dans leur propre poche, pas dans le
    // droit du compte.
    const jahrKonto = +konto.jahr || +String(eintrag.von || "").slice(0, 4) || new Date().getFullYear();
    // les jours qui reviennent VRAIMENT au compte : ceux de l'entrée annulée
    // qu'aucun Antrag restant n'a hérités (`plan.umbuchung`).
    const umgebucht = new Set(Object.values(plan.umbuchung).flat());
    const jeJahrZurueck = jahreVonTagen(wirksameUrlaubstage(eintrag).filter((t) => !umgebucht.has(t)));
    const fremdeJahre = { ...(konto.genommenJahre || {}) };
    let fremdZurueck = 0;
    for (const [j, n] of Object.entries(jeJahrZurueck)) {
      if (+j === jahrKonto) continue;
      fremdZurueck += n;
      fremdeJahre[j] = Math.max(0, (+fremdeJahre[j] || 0) - n);
    }
    const neu = {
      ...konto,
      genommen: Math.max(0, (+konto.genommen || 0) - Math.max(0, plan.zurueck - fremdZurueck)),
      ...(Object.keys(fremdeJahre).length ? { genommenJahre: fremdeJahre } : {}),
      gebuchteAntraege: gebucht,
      ...herkunftFelder(akteur),
    };
    // 02.09.2026, agents (R04) — « orphelin : la demande de libération à
    // l'Einsatzleitung survit au storno de son conge ». Aucune ligne du dépôt
    // n'effaçait jamais une entrée de `urlaubFreigaben` : on réclamait une
    // décision sur un congé qui n'existe plus, et la file ne pouvait que
    // grandir. On ne l'efface pas non plus ici — n°158, rien ne disparaît en
    // silence : elle passe à « hinfällig », elle sort de la file des « offen »,
    // et le Verlauf dit pourquoi.
    const freigaben = { ...(S.urlaubFreigaben || {}) };
    const f = antragId && freigaben[antragId];
    if (f && f.status === "offen") {
      freigaben[antragId] = { ...f, status: "hinfaellig",
        grund: "Urlaub storniert — keine Freigabe mehr nötig",
        entschiedenVon: akteur || null, entschiedenAm: new Date().toISOString() };
    }
    await sSet(VERWALTUNG_KEY, {
      ...S,
      urlaubKonto: { ...(S.urlaubKonto || {}), [maId]: neu },
      urlaubFreigaben: freigaben,
    });
    // n°210 : le compteur bouge — le Verlauf le dit, comme pour la Vorlage.
    await spure({ aktion: "urlaub_storniert", akteur: akteur || null,
      ref: { mitarbeiterId: maId, antragId: antragId || null, von: eintrag.von, bis: eintrag.bis },
      vorher: String(+konto.genommen || 0), nachher: String(neu.genommen),
      details: { mitarbeiterId: maId, antragId: antragId || null, tage: plan.zurueck,
        jahr: jahrKonto, jeJahr: jeJahrZurueck, freigabe: f && f.status === "offen" ? "hinfaellig" : null } });
    if (maId) await melde(urlaubStorniertNotif({ maId, antragId, von: eintrag.von, bis: eintrag.bis, grund }));
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return { tage: plan.zurueck, konto: neu };
  },

  async kostenSpeichern(k) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const fehler = kostenFehler(k);
    if (fehler) throw new Error(fehler);
    // 17.09.2026 (Gate Sweep ④) — un coût s'inscrit dans un mois ; clos, il
    // est compté, et une ligne de plus le ferait mentir.
    await monatsWache(k && k.datum);
    const felder = {
      kategorie: k.kategorie,
      kategorieFrei: k.kategorie === "frei" ? clean(k.kategorieFrei) : null,
      bezeichnung: clean(k.bezeichnung) || null,
      betrag: +k.betrag,
      datum: k.datum || isoDay(new Date()),
      baustelle: clean(k.baustelle) || null,
      mitarbeiterId: k.mitarbeiterId || null,
      fahrzeugId: k.fahrzeugId || null,
      verteilungsregel: k.verteilungsregel || "direkt",
      erstelltRolle: k.erstelltRolle || "verwaltung",
    };
    const alt = k.id && S.kostenPositionen.find((x) => x.id === k.id);
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Wilfrid) — UN DOUBLE
    // ENVOI N'EST PAS DEUX POSITIONS DE COUT. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux envois d'une position de 120 EUR posaient 2 lignes, 240 EUR, que la regle de ventilation repartissait ensuite sur toutes les tetes qu'elle touche.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` et
    // `berichtSpeichern`) : une clef deja vue rend l'ecriture deja faite, sans
    // erreur rendue a l'appelant et sans second effet. Le premier fait foi.
    const clientRequestId = !k.id ? (clean(k.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.kostenPositionen.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt ? { ...alt, ...felder } : { id: k.id || uid(), ...felder, clientRequestId, createdAt: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, {
      ...S,
      kostenPositionen: alt ? S.kostenPositionen.map((x) => (x.id === neu.id ? neu : x)) : [...S.kostenPositionen, neu],
    });
    // n°158 : un coût remonte au Statistiker et pèse sur la rentabilité d'un
    // chantier — il ne peut pas entrer ni changer sans témoin.
    await spure({ aktion: alt ? "kosten_geaendert" : "kosten_erfasst", ref: neu.id,
      vorher: alt ? String(alt.betrag) : null, nachher: String(neu.betrag),
      details: { bezeichnung: neu.bezeichnung, kategorie: neu.kategorie,
        baustelle: neu.baustelle, datum: neu.datum } });
    return neu;
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — L'ARGENT QUITTAIT LA RENTABILITÉ SANS RETOUR.
  //  MESURÉ : `filter` sec sur `kostenPositionen` PLUS la purge de la
  //  Zuordnung du Statistiker (`state:statistik.zuordnungen[id]`) — deux
  //  écritures irréversibles pour un clic, sur une pièce qui porte un montant.
  //  La Kostenposition va désormais à la corbeille AVEC sa Zuordnung purgée
  //  gardée sous le bras (`zuordnungVorher`), pour que le retour puisse rendre
  //  au Statistiker EXACTEMENT ce qu'il avait tranché — la ligne, mais aussi la
  //  décision qui la classait.
  //  (Le constructeur « statistik » travaille le même mot sur un AUTRE magasin
  //  — `state:statistik`, ses « eigene Kosten ». Ici c'est `state:verwaltung`,
  //  ses `kostenPositionen` : deux corbeilles, deux clés, aucun recouvrement.)
  // ------------------------------------------------------------
  async kostenLoeschen(id, { grund = "", akteur = null } = {}) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const altK = S.kostenPositionen.find((x) => x.id === id) || null;
    // 17.09.2026 (Gate Sweep ⑤ / ⑦ / ④) — une position de coût est de
    // l'argent : elle ne part pas sans motif, ni deux fois, ni d'un mois clos
    // que la Statistik a déjà compté.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!altK) return { schon: true };
    await monatsWache(altK.datum);
    const statistik = await sGet("state:statistik", null);
    const hatZuordnung = !!(statistik && statistik.zuordnungen
      && Object.prototype.hasOwnProperty.call(statistik.zuordnungen, id));
    const zuordnungVorher = hatZuordnung ? statistik.zuordnungen[id] : null;
    const korb = Array.isArray(S.kostenPapierkorb) ? S.kostenPapierkorb : [];
    const g = clean(grund) || null;
    await sSet(VERWALTUNG_KEY, { ...S,
      kostenPositionen: S.kostenPositionen.filter((x) => x.id !== id),
      kostenPapierkorb: altK
        ? [...korb.filter((x) => x && x.id !== id),
          { ...altK, geloescht: true, deletedAt: new Date().toISOString(),
            geloeschtVon: akteur || null, geloeschtGrund: g, zuordnungVorher }]
        : korb });
    await spure({ aktion: "kosten_geloescht", akteur: akteur || null, ref: id,
      vorher: altK ? String(altK.betrag) : null, nachher: null, grund: g,
      details: altK ? { bezeichnung: altK.bezeichnung, kategorie: altK.kategorie,
        baustelle: altK.baustelle, papierkorb: true, zuordnung: hatZuordnung } : null });
    if (hatZuordnung) {
      const zuordnungen = { ...statistik.zuordnungen };
      delete zuordnungen[id];
      await sSet("state:statistik", { ...statistik, zuordnungen });
    }
    return { id };
  },

  /** 04.09.2026, ronde 7 — LE RETOUR DE LA LIGNE DE COÛT.
   *  ① rôle ② motif ③ Verlauf avant → après ④ cloche ⑤ verrou du mois CLOS sur
   *  le `datum` de la pièce — c'est ce mois-là que le montant rejoint, et c'est
   *  lui que la clôture a arrêté. La Zuordnung du Statistiker revient avec
   *  elle : la remettre sans son classement ferait réapparaître un montant
   *  « non attribué » que personne n'a décidé. */
  async kostenWiederherstellen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.kostenPapierkorb) ? S.kostenPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("Kostenposition nicht im Papierkorb");
    if (S.kostenPositionen.some((x) => x.id === id)) throw new Error("Kostenposition ist bereits wiederhergestellt");
    await monatsWache(alt.datum || alt.deletedAt);
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, zuordnungVorher, ...rein } = alt;
    void geloescht; void geloeschtVon; void geloeschtGrund;
    const neu = { ...rein, wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    await sSet(VERWALTUNG_KEY, { ...S,
      kostenPositionen: [...S.kostenPositionen, neu],
      kostenPapierkorb: korb.filter((x) => x && x.id !== id) });
    if (zuordnungVorher != null) {
      try {
        const statistik = await sGet("state:statistik", null);
        await sSet("state:statistik", { ...(statistik || {}),
          zuordnungen: { ...((statistik && statistik.zuordnungen) || {}), [id]: zuordnungVorher } });
      } catch (err) { console.warn("[verwaltung] Zuordnung zurück", err); }
    }
    await spure({ aktion: "kosten_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "gelöscht", nachher: String(neu.betrag), grund: g,
      details: { bezeichnung: neu.bezeichnung, kategorie: neu.kategorie,
        baustelle: neu.baustelle, datum: neu.datum, entferntAm: deletedAt || null,
        zuordnung: zuordnungVorher != null, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "kosten_wiederhergestellt", prioritaet: "normal",
        id: "kosten-zurueck-" + id,
        titel: "Kostenposition wiederhergestellt",
        text: (neu.bezeichnung || "") + " · " + g, ziel: { view: "kosten" } });
    } catch (err) { console.warn("[verwaltung] Glocke Kosten-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- Funktionen d'un MA (pilotent le blocage planbar) ----------
  async funktionenSetzen(maId, funktionen, akteur) {
    if (!maId) throw new Error("Mitarbeiter wählen");
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = Array.isArray(S.maFunktionen[maId]) ? S.maFunktionen[maId] : [];
    // n°473 (constat VT2609 n°56) — LA ZUORDNUNG PART AU MIROIR, ELLE SE
    // NORMALISE DONC ICI. `normCodes` ramène « HIBA » sur « 375 HIB », la
    // seule écriture que `funktions_code` du serveur sait rapprocher. Les deux
    // appelants d'aujourd'hui (l'écran de la Verwaltung, `funktionenBestaetigen`)
    // normalisent déjà : pour eux rien ne change, et la garde cesse d'être une
    // convention entre appelants pour devenir celle de la porte.
    //
    // Refuser une liste dont RIEN ne survit est le mot de `funktionenBestaetigen`
    // (Wortlaut 04.08, « pas de fonction sans code ») ; une liste VIDE reste un
    // geste légitime, c'est ainsi qu'on déclasse un homme.
    const roh = Array.isArray(funktionen) ? funktionen : [];
    const neu = normCodes(roh);
    if (roh.length && !neu.length) throw new Error("Keine dieser Funktionen steht im Katalog");
    // 17.09.2026 (Gate Sweep ⑦) — reposer la MÊME liste n'est pas une
    // décision : ni écriture, ni ligne de Verlauf (et `planbar` ne bouge pas).
    if (alt.length === neu.length && alt.every((f, i) => f === neu[i])) return neu;
    await sSet(VERWALTUNG_KEY, {
      ...S,
      maFunktionen: { ...S.maFunktionen, [maId]: neu },
    });
    // 03.09.2026 — WILFRID TRANCHE : LA TRACE MUETTE SE POSE. Les Funktionen
    // PILOTENT le blocage `planbar` : retirer « 150 SA » à un homme le sort de
    // ses Schichten et de la vue de l'Einsatzleitung. C'est une décision, elle
    // se faisait sans témoin. `akteur` est un 3ᵉ argument FACULTATIF — les
    // appelants d'aujourd'hui n'en passent pas, et `logEreignis` retombe alors
    // sur l'acteur de session : la trace a toujours un nom.
    await spure({ aktion: "funktionen_gesetzt", akteur: akteur || null,
      ref: { mitarbeiterId: maId },
      vorher: alt.join(", ") || "—", nachher: neu.join(", ") || "—",
      details: { mitarbeiterId: maId, vorher: alt, nachher: neu } });
    // n°473 : ce qui est RENDU est ce qui est ÉCRIT. `return funktionen`
    // rendait la liste reçue, donc l'appelant qui relisait son propre retour
    // (la cascade de `funktionenBestaetigen`, la cloche) pouvait parler d'une
    // graphie que le magasin n'a pas gardée.
    return neu;
  },

  // ---------- PSA & Kleidung : stock EPI ----------
  async psaArtikelSpeichern(a) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const fehler = psaArtikelFehler(a);
    if (fehler) throw new Error(fehler);
    const felder = {
      name: clean(a.name),
      groesse: clean(a.groesse) || null,
      einheit: clean(a.einheit) || "Stück",
      bestand: zahl(a.bestand) ?? 0,
      mindest: zahl(a.mindest),
    };
    // 15.10.2026 · D-IDEM, forme (a) tranchée par Wilfrid le 14.10.2026 — UNE
    //  FICHE ENVOYÉE DEUX FOIS EST UNE SEULE FICHE.
    //
    //  ET CE N'EST PAS « JUSTE UNE LIGNE EN TROP » : le `bestand` de cet
    //  article est ce que `psaBestellungLiefern` INCRÉMENTE à chaque livraison
    //  et ce que le seuil `mindest` compare pour crier le réapprovisionnement.
    //  Deux fiches pour un article, c'est un stock compté deux fois et une
    //  alerte de rupture qui ne part jamais — ou qui part sur la mauvaise
    //  fiche. Mesuré : 40 casques annoncés pour 20 reçus (banc `didem-23`).
    //
    //  LA CAUSE EST LA MÊME QUE SUR LES DOUZE PREMIÈRES PORTES DE CE LOT : la
    //  ligne `alt` ci-dessous est inerte sur une CRÉATION. Clause ② du banc :
    //  avec un `id`, rien ne double.
    //
    //  POURQUOI PAS UNE GARDE DE CONTENU : deux fiches portent légitimement le
    //  même nom dans des TAILLES différentes — « Helm » en M et en L sont deux
    //  articles (clause ④).
    const psaRuf = clean(a.clientRequestId) || null;
    if (psaRuf && !a.id) {
      const gleicherRuf = S.psaArtikel.find((x) => x && x.clientRequestId === psaRuf);
      if (gleicherRuf) return gleicherRuf;          // ni erreur, ni second effet
    }
    const alt = a.id && S.psaArtikel.find((x) => x.id === a.id);
    const neu = alt ? { ...alt, ...felder } : { id: a.id || uid(), ...felder, clientRequestId: psaRuf, createdAt: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, {
      ...S,
      psaArtikel: alt ? S.psaArtikel.map((x) => (x.id === neu.id ? neu : x)) : [...S.psaArtikel, neu],
    });
    // n°419 (K-0263, mesuré en production le 29.08) : le volet PSA était MUET
    // sur ses cinq gestes — créer, livrer, supprimer un article ou une
    // Bestellung — alors que Schulung et Dokumente tracent les leurs (n°158).
    // Une Bestellung livrée déplace du stock ET crée un coût : c'est une
    // décision, elle appartient au Verlauf.
    await spure({ aktion: alt ? "psa_artikel_geaendert" : "psa_artikel_angelegt", ref: neu.id,
      vorher: alt ? alt.name : null, nachher: neu.name,
      details: { name: neu.name, groesse: neu.groesse, bestand: neu.bestand, mindest: neu.mindest } });
    return neu;
  },

  /** 04.09.2026, ronde ABC — LE STOCK NE S'ÉVAPORE PLUS. Un PSA-Artikel porte
   *  un `bestand` (de la marchandise payée) et un `mindest` (le seuil qui fait
   *  sonner « unter Mindestbestand »). Le `filter` sec effaçait les deux : le
   *  radar cessait de réclamer des gants que personne n'avait plus, et la
   *  quantité en magasin disparaissait des comptes sans qu'une seule ligne
   *  d'inventaire ne le dise. La pièce déménage, motif à l'appui. */
  async psaArtikelLoeschen(id, { grund = "", akteur = null } = {}) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const alt = S.psaArtikel.find((x) => x.id === id) || null;
    // 17.09.2026 (Gate Sweep ⑤ / ⑦) — le motif est dû, et un article déjà
    // retiré ne se retire pas une seconde fois.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!alt) return { schon: true };
    const korb = Array.isArray(S.psaArtikelPapierkorb) ? S.psaArtikelPapierkorb : [];
    const g = clean(grund) || null;
    await sSet(VERWALTUNG_KEY, { ...S,
      psaArtikel: S.psaArtikel.filter((x) => x.id !== id),
      psaArtikelPapierkorb: alt
        ? [...korb.filter((x) => x && x.id !== id),
          { ...alt, geloescht: true, deletedAt: new Date().toISOString(),
            geloeschtVon: akteur || null, geloeschtGrund: g }]
        : korb });
    await spure({ aktion: "psa_artikel_geloescht", akteur: akteur || null, ref: id,
      vorher: alt ? alt.name : null, nachher: null, grund: g,
      details: alt ? { name: alt.name, bestand: alt.bestand, papierkorb: true } : null });
    return { id };
  },

  /** Le retour de l'article — avec SON id : les Bestellungen qui le citent par
   *  `artikelId` le retrouvent, et le stock revient au chiffre qu'il avait. */
  async psaArtikelWiederherstellen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.psaArtikelPapierkorb) ? S.psaArtikelPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("PSA-Artikel nicht im Papierkorb");
    if (S.psaArtikel.some((x) => x.id === id)) throw new Error("PSA-Artikel ist bereits wiederhergestellt");
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund, ...rein } = alt;
    void geloescht; void geloeschtVon; void geloeschtGrund;
    const neu = { ...rein, wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    await sSet(VERWALTUNG_KEY, { ...S,
      psaArtikel: [...S.psaArtikel, neu],
      psaArtikelPapierkorb: korb.filter((x) => x && x.id !== id) });
    await spure({ aktion: "psa_artikel_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "gelöscht", nachher: neu.name || "—", grund: g,
      details: { name: neu.name, bestand: neu.bestand, mindest: neu.mindest,
        entferntAm: deletedAt || null, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "psa_artikel_wiederhergestellt", prioritaet: "normal",
        id: "psa-artikel-zurueck-" + id,
        titel: "PSA-Artikel wiederhergestellt",
        text: (neu.name || "") + " · " + g, ziel: { view: "psakleidung" } });
    } catch (err) { console.warn("[verwaltung] Glocke PSA-Artikel-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- PSA & Kleidung : Bestellungen (commandes) ----------
  async psaBestellungSpeichern(b) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const fehler = psaBestellungFehler(b);
    if (fehler) throw new Error(fehler);
    await monatsWache(b && b.datum);
    const artikelName = clean(b.artikelName)
      || (b.artikelId ? (S.psaArtikel.find((a) => a.id === b.artikelId) || {}).name : "") || null;
    const felder = {
      artikelId: b.artikelId || null,
      artikelName,
      menge: +b.menge,
      lieferant: clean(b.lieferant) || null,
      betrag: zahl(b.betrag) ?? 0,
      datum: b.datum || isoDay(new Date()),
      status: PSA_STATUS_SET.has(b.status) ? b.status : "offen",
      notiz: clean(b.notiz) || null,
    };
    const alt = b.id && S.psaBestellungen.find((x) => x.id === b.id);
    // Une Bestellung déjà « geliefert » ne se ré-édite pas ici (le stock et la
    // Kostenposition ont déjà été bookés par psaBestellungLiefern).
    if (alt && alt.status === "geliefert") throw new Error("Gelieferte Bestellung kann nicht geändert werden");
    const neu = alt
      ? { ...alt, ...felder, status: alt.status }
      : { id: b.id || uid(), ...felder, geliefertAm: null, kostenId: null, createdAt: new Date().toISOString() };
    await sSet(VERWALTUNG_KEY, {
      ...S,
      psaBestellungen: alt ? S.psaBestellungen.map((x) => (x.id === neu.id ? neu : x)) : [...S.psaBestellungen, neu],
    });
    await spure({ aktion: alt ? "psa_bestellung_geaendert" : "psa_bestellung_angelegt", ref: neu.id,
      vorher: alt ? alt.artikelName : null, nachher: neu.artikelName,
      details: { artikelName: neu.artikelName, menge: neu.menge, betrag: neu.betrag, lieferant: neu.lieferant, status: neu.status } });
    return neu;
  },

  /** Livraison d'une Bestellung : incrémente le stock de l'article lié (si
   *  défini) ET crée une kosten_position « psa_kleidung » (→ Statistiker).
   *  Idempotent : sans effet si déjà livrée. */
  async psaBestellungLiefern(id) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const b = S.psaBestellungen.find((x) => x.id === id);
    if (!b) throw new Error("Bestellung nicht gefunden");
    if (b.status === "geliefert") return b;
    // 17.09.2026 (Gate Sweep ④) — la livraison POSE une Kostenposition
    // (ci-dessous) : elle tombe dans un mois, et un mois clos n'en reçoit plus.
    await monatsWache(b.datum);
    const artikelName = b.artikelName || (S.psaArtikel.find((a) => a.id === b.artikelId) || {}).name || "PSA";
    const kostenId = uid();
    const kosten = {
      id: kostenId, kategorie: "psa_kleidung", kategorieFrei: null,
      bezeichnung: `PSA-Bestellung: ${artikelName}${b.menge ? " ×" + b.menge : ""}`,
      betrag: +b.betrag || 0, datum: b.datum || isoDay(new Date()),
      baustelle: null, mitarbeiterId: null, fahrzeugId: null,
      verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung",
      quelle: "psa_bestellung", quelleId: id, createdAt: new Date().toISOString(),
    };
    const psaArtikel = b.artikelId
      ? S.psaArtikel.map((a) => (a.id === b.artikelId ? { ...a, bestand: (+a.bestand || 0) + (+b.menge || 0) } : a))
      : S.psaArtikel;
    const psaBestellungen = S.psaBestellungen.map((x) =>
      (x.id === id ? { ...x, status: "geliefert", geliefertAm: new Date().toISOString(), kostenId } : x));
    await sSet(VERWALTUNG_KEY, { ...S, psaArtikel, psaBestellungen, kostenPositionen: [...S.kostenPositionen, kosten] });
    await spure({ aktion: "psa_bestellung_geliefert", ref: id, vorher: "offen", nachher: "geliefert",
      details: { artikelName, menge: b.menge, betrag: +b.betrag || 0, kostenId, artikelId: b.artikelId || null } });
    return psaBestellungen.find((x) => x.id === id);
  },

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — « GELIEFERT » ÉTAIT UNE PORTE À SENS UNIQUE.
  //  MESURÉ (audit ENTSCHEIDUNGEN, PSA-Bestellung `geliefert`) : la livraison
  //  fait DEUX gestes d'argent — elle monte le `bestand` de l'article et crée
  //  une `kostenPosition` que le Statistiker répartit `pro_kopf_tag`. Cochée
  //  par erreur (la commande n'est pas arrivée), le seul recours était
  //  `psaBestellungLoeschen` : EFFACER LA COMMANDE ELLE-MÊME — donc perdre la
  //  commande, son fournisseur, son montant et sa date, pour corriger une case.
  //  Cette porte défait EXACTEMENT les deux gestes de `psaBestellungLiefern`,
  //  et RIEN de plus : la Bestellung revient à « bestellt » et reste lisible.
  //  ⑤ le verrou du mois clos porte sur le `datum` de la Kostenposition créée
  //  (le mois où l'argent est entré dans la rentabilité), pas sur le jour du clic.
  // ------------------------------------------------------------
  async psaLieferungStornieren({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const b = S.psaBestellungen.find((x) => x.id === id);
    if (!b) throw new Error("Bestellung nicht gefunden");
    if (b.status !== "geliefert") throw new Error("Nicht geliefert — nichts zurückzunehmen");
    const kosten = b.kostenId ? S.kostenPositionen.find((k) => k.id === b.kostenId) || null : null;
    await monatsWache((kosten && kosten.datum) || b.datum);
    const psaArtikel = b.artikelId
      ? S.psaArtikel.map((a) => (a.id === b.artikelId
        ? { ...a, bestand: Math.max(0, (+a.bestand || 0) - (+b.menge || 0)) } : a))
      : S.psaArtikel;
    const psaBestellungen = S.psaBestellungen.map((x) => (x.id === id
      ? { ...x, status: "bestellt", geliefertAm: null, kostenId: null,
        lieferungStorniertVon: akteur || null,
        lieferungStorniertAm: new Date().toISOString(), lieferungStorniertGrund: g }
      : x));
    await sSet(VERWALTUNG_KEY, { ...S, psaArtikel, psaBestellungen,
      kostenPositionen: b.kostenId ? S.kostenPositionen.filter((k) => k.id !== b.kostenId) : S.kostenPositionen });
    await spure({ aktion: "psa_lieferung_storniert", akteur: akteur || null, ref: id,
      vorher: "geliefert", nachher: "bestellt", grund: g,
      details: { artikelName: b.artikelName || null, menge: b.menge, betrag: b.betrag,
        kostenId: b.kostenId || null, bestandZurueck: b.artikelId ? (+b.menge || 0) : 0,
        rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "psa_lieferung_storniert", prioritaet: "normal",
        id: "psa-lieferung-zurueck-" + id,
        titel: "PSA-Lieferung zurückgenommen",
        text: (b.artikelName || "") + " · " + g, ziel: { view: "psakleidung" } });
    } catch (err) { console.warn("[verwaltung] Glocke PSA-Lieferung", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return psaBestellungen.find((x) => x.id === id);
  },

  async psaBestellungLoeschen(id, { grund = "", akteur = null } = {}) {
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const b = S.psaBestellungen.find((x) => x.id === id);
    // 17.09.2026 (Gate Sweep ⑤ / ⑦ / ④) — la commande porte un montant et une
    // livraison : motif dû, pas deux fois, et pas dans un mois clos.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!b) return { schon: true };
    await monatsWache(b.datum);
    // Supprime aussi la Kostenposition liée (évite un coût orphelin dans le récap).
    const kostenPositionen = b && b.kostenId
      ? S.kostenPositionen.filter((k) => k.id !== b.kostenId)
      : S.kostenPositionen;
    // Q52, 02.09.2026, agents (R07) — « la livraison PSA se défait à moitié :
    // l'argent s'en va, la marchandise reste ». `psaBestellungLiefern` fait
    // DEUX gestes (stock + Kostenposition) ; la suppression n'en défaisait
    // qu'un : dix paires restaient au Bestand sans plus aucune ligne pour les
    // payer, et `psaUnterMindest` croyait le minimum couvert par une
    // marchandise fantôme. Décision de Wilfrid : bug franc — la suppression
    // défait AUSSI le stock, exactement les deux gestes de la livraison.
    const geliefert = b && b.status === "geliefert" && b.artikelId;
    const psaArtikel = geliefert
      ? S.psaArtikel.map((a) => (a.id === b.artikelId
        ? { ...a, bestand: Math.max(0, (+a.bestand || 0) - (+b.menge || 0)) } : a))
      : S.psaArtikel;
    // 04.09.2026, ronde ABC — LA COMMANDE EST UNE PIÈCE COMPTABLE. Elle porte
    // un fournisseur, un montant, une date et — quand elle était livrée — la
    // `kostenPosition` que le Statistiker a déjà répartie. Le `filter` sec
    // emportait tout cela sans retour possible : une commande effacée d'un
    // clic sur la mauvaise ligne, et il ne restait que la ligne de Verlauf
    // pour la ressaisir à la main (avec un id neuf, donc sans son histoire).
    // La corbeille garde la commande ET la Kostenposition retirée
    // (`kostenVorher`), pour que le retour puisse remettre EXACTEMENT les deux
    // gestes que la suppression a défaits.
    const korb = Array.isArray(S.psaBestellungenPapierkorb) ? S.psaBestellungenPapierkorb : [];
    const g = clean(grund) || null;
    const kostenVorher = b && b.kostenId
      ? (S.kostenPositionen.find((k) => k.id === b.kostenId) || null) : null;
    await sSet(VERWALTUNG_KEY, {
      ...S, kostenPositionen, psaArtikel,
      psaBestellungen: S.psaBestellungen.filter((x) => x.id !== id),
      psaBestellungenPapierkorb: b
        ? [...korb.filter((x) => x && x.id !== id),
          { ...b, geloescht: true, deletedAt: new Date().toISOString(),
            geloeschtVon: akteur || null, geloeschtGrund: g,
            bestandZurueckgenommen: geliefert ? (+b.menge || 0) : 0,
            kostenVorher }]
        : korb,
    });
    await spure({ aktion: "psa_bestellung_geloescht", akteur: akteur || null, ref: id,
      vorher: b ? b.artikelName : null, nachher: null, grund: g,
      details: b ? { artikelName: b.artikelName, menge: b.menge, betrag: b.betrag, status: b.status,
        kostenId: b.kostenId || null, bestandZurueck: geliefert ? (+b.menge || 0) : 0,
        papierkorb: true } : null });
    return { id };
  },

  /** 04.09.2026, ronde ABC — LE RETOUR DE LA BESTELLUNG. Elle revient telle
   *  qu'elle est partie : même id, même statut, et — si elle était livrée —
   *  sa Kostenposition remise dans la statistique et son stock re-crédité.
   *  ⑤ le verrou du mois porte sur le mois de la Kostenposition (l'argent),
   *  à défaut sur le `datum` de la commande : remettre un coût dans un mois
   *  déjà arrêté changerait une rentabilité signée. */
  async psaBestellungWiederherstellen({ id, grund, akteur, drole } = {}) {
    rueckwegRolleWache(drole);
    const g = rueckwegGrundWache(grund);
    const S = norm(await sGet(VERWALTUNG_KEY, null));
    const korb = Array.isArray(S.psaBestellungenPapierkorb) ? S.psaBestellungenPapierkorb : [];
    const alt = korb.find((x) => x && x.id === id) || null;
    if (!alt) throw new Error("Bestellung nicht im Papierkorb");
    if (S.psaBestellungen.some((x) => x.id === id)) throw new Error("Bestellung ist bereits wiederhergestellt");
    await monatsWache((alt.kostenVorher && alt.kostenVorher.datum) || alt.datum || alt.deletedAt);
    const { geloescht, deletedAt, geloeschtVon, geloeschtGrund,
      bestandZurueckgenommen, kostenVorher, ...rein } = alt;
    void geloescht; void geloeschtVon; void geloeschtGrund;
    const neu = { ...rein, wiederhergestelltVon: akteur || null,
      wiederhergestelltAm: new Date().toISOString(), wiederhergestelltGrund: g };
    const menge = +bestandZurueckgenommen || 0;
    const psaArtikel = menge && neu.artikelId
      ? S.psaArtikel.map((a) => (a.id === neu.artikelId
        ? { ...a, bestand: (+a.bestand || 0) + menge } : a))
      : S.psaArtikel;
    const kostenPositionen = kostenVorher && !S.kostenPositionen.some((k) => k.id === kostenVorher.id)
      ? [...S.kostenPositionen, kostenVorher] : S.kostenPositionen;
    await sSet(VERWALTUNG_KEY, { ...S, psaArtikel, kostenPositionen,
      psaBestellungen: [...S.psaBestellungen, neu],
      psaBestellungenPapierkorb: korb.filter((x) => x && x.id !== id) });
    await spure({ aktion: "psa_bestellung_wiederhergestellt", akteur: akteur || null, ref: id,
      vorher: "gelöscht", nachher: neu.artikelName || "—", grund: g,
      details: { artikelName: neu.artikelName, menge: neu.menge, betrag: neu.betrag,
        status: neu.status, bestandZurueck: menge,
        kostenId: (kostenVorher && kostenVorher.id) || null,
        entferntAm: deletedAt || null, rolle: clean(drole) } });
    try {
      await notificationsRepository.sende({ an: "dispo:verwaltung",
        typ: "psa_bestellung_wiederhergestellt", prioritaet: "normal",
        id: "psa-bestellung-zurueck-" + id,
        titel: "PSA-Bestellung wiederhergestellt",
        text: (neu.artikelName || "") + " · " + g, ziel: { view: "psakleidung" } });
    } catch (err) { console.warn("[verwaltung] Glocke PSA-Bestellung-Rückweg", err); }
    try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
    return neu;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (le KV reste le modèle de
//  lecture jusqu'au câblage des ids uuid, comme fuhrpark/kraftstoff)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}
async function tUpsert(table, row, konflikt = "source_key") {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).upsert(row, { onConflict: konflikt });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[verwaltung] tables " + table, e); }
}
async function tAktivSetzen(table, sourceKey, aktiv) {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).update({ aktiv }).eq("source_key", sourceKey);
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[verwaltung] tables " + table, e); }
}
async function tEndgueltigLoeschen(table, sourceKey) {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).delete().eq("source_key", sourceKey);
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[verwaltung] tables " + table, e); }
}

// ============================================================
//  Façade
// ============================================================
const _verwaltungRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },

  async dokumentTypSpeichern(typ) {
    const neu = await kv.dokumentTypSpeichern(typ);
    if (dualSchreiben())
      await tUpsert("dokument_typen", {
        source_key: neu.id, name: neu.name, kategorie: neu.kategorie,
        voraussetzung_fuer_funktionen: neu.voraussetzungFuerFunktionen, warnung_tage: neu.warnungTage,
        // 11.09.2026 — LE DRAPEAU QUI NE TRAVERSAIT PAS. `pflicht` existe dans
        // l'app depuis le n°75 et n'a JAMAIS été écrit au miroir : la colonne
        // n'existait pas. La migration du 11.09 l'ajoute (elle n'est PAS
        // appliquée — geste de Wilfrid) ; jusque-là le miroir est coupé, et
        // `tUpsert` journalise sans jamais jeter.
        pflicht: !!neu.pflicht,
      });
    return neu;
  },
  // n°70 : le registre est frei programmierbar — löschen inclus.
  async dokumentTypLoeschen(id, akteur, grund) {
    const r = await kv.dokumentTypLoeschen(id, akteur, grund);
    if (dualSchreiben()) await tAktivSetzen("dokument_typen", id, false);
    return r;
  },
  async dokumentTypWiederherstellen(a) {
    const r = await kv.dokumentTypWiederherstellen(a);
    if (dualSchreiben()) await tAktivSetzen("dokument_typen", r.id, true);
    return r;
  },
  async dokumentTypEndgueltigLoeschen(a) {
    const r = await kv.dokumentTypEndgueltigLoeschen(a);
    if (dualSchreiben()) await tEndgueltigLoeschen("dokument_typen", r.id);
    return r;
  },
  // n°402 : la bascule Pflicht se calcule sur l'état écrit, jamais sur l'écran.
  async dokumentTypPflichtUmschalten(id, akteur) {
    const neu = await kv.dokumentTypPflichtUmschalten(id, akteur);
    if (dualSchreiben())
      await tUpsert("dokument_typen", {
        source_key: neu.id, name: neu.name, kategorie: neu.kategorie,
        voraussetzung_fuer_funktionen: neu.voraussetzungFuerFunktionen, warnung_tage: neu.warnungTage,
        // 11.09.2026 — LE DRAPEAU QUI NE TRAVERSAIT PAS. `pflicht` existe dans
        // l'app depuis le n°75 et n'a JAMAIS été écrit au miroir : la colonne
        // n'existait pas. La migration du 11.09 l'ajoute (elle n'est PAS
        // appliquée — geste de Wilfrid) ; jusque-là le miroir est coupé, et
        // `tUpsert` journalise sans jamais jeter.
        pflicht: !!neu.pflicht,
      });
    return neu;
  },
  // n°430 : les documents d'un Mitarbeiter supprimé sont archivés et tracés.
  async mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName = null, grund = "") {
    return kv.mitarbeiterEntfernt(mitarbeiterId, akteur, mitarbeiterName, grund);
  },
  // n°403 : la Personalakte à part — le déménagement, idempotent.
  async personalakteTrennen() { return kv.personalakteTrennen(); },
  async dokumentSpeichern(dok) {
    const neu = await kv.dokumentSpeichern(dok);
    if (verwaltungBackend() === "tables")
      // mapping typ_id/mitarbeiter_id v1↔uuid : arrive avec la bascule tables.
      console.warn("[verwaltung] Dokument tables übersprungen — uuid-Mapping fehlt");
    return neu;
  },
  // 05.09.2026, S39 — `opts` (akteur, grund) traverse la façade : sans lui, le
  // nom recueilli à l'écran s'arrêtait ici et la ligne de Verlauf repartait
  // anonyme (même leçon que `dokumentTypPflichtUmschalten`, hooks.js).
  async dokumentLoeschen(id, opts) { return kv.dokumentLoeschen(id, opts); },
  // 05.09.2026, S39 — la purge : ce que la corbeille ne sait pas faire.
  async dokumentEndgueltigLoeschen(args) { return kv.dokumentEndgueltigLoeschen(args); },
  // 04.09.2026, ronde 7 — le retour de la pièce archivée (dignité + planbar).
  async dokumentWiederherstellen(args) { return kv.dokumentWiederherstellen(args); },
  // Bloc 9 : contrôle des documents + types nommés de la mission.
  async dokumentPruefen(args) { return kv.dokumentPruefen(args); },
  // n°483 : la demande d'une pièce ne touche PAS les tables (ni document ni
  // type ne changent) — elle sonne et elle trace. Le magasin KV la porte,
  // dans les deux modes.
  async dokumentAnfordern(args) { return kv.dokumentAnfordern(args); },
  async standardTypenSicherstellen() { return kv.standardTypenSicherstellen(); },
  async dokumentTypenDublettenZusammenfuehren() { return kv.dokumentTypenDublettenZusammenfuehren(); },
  async medizinischOeffnen(args) { return kv.medizinischOeffnen(args); },

  async schulungSpeichern(s) {
    const neu = await kv.schulungSpeichern(s);
    if (dualSchreiben())
      await tUpsert("schulungen", {
        source_key: neu.id, thema: neu.thema, datum: neu.datum, ablauf_am: neu.ablaufAm, kosten: neu.kosten,
      });
    return neu;
  },
  async schulungLoeschen(id, opts) { return kv.schulungLoeschen(id, opts); },
  // 04.09.2026, ronde 7 — la corbeille des Schulungen (l'argent déjà compté).
  async schulungWiederherstellen(args) { return kv.schulungWiederherstellen(args); },

  async urlaubSpeichern(maId, konto, akteur) { return kv.urlaubSpeichern(maId, konto, akteur); },
  // Q22 (03.09.2026) — le passage d'année sans le formulaire : la poche
  // `genommenJahre` de l'année qui s'ouvre se replie dans `genommen`.
  async urlaubJahrUebernehmen(maId, jahr, akteur) { return kv.urlaubJahrUebernehmen(maId, jahr, akteur); },
  // Décompte automatique d'un congé approuvé (correction 25.07).
  async urlaubVerbuchen(args) { return kv.urlaubVerbuchen(args); },
  async urlaubStornieren(args) { return kv.urlaubStornieren(args); },
  // Libération par l'Einsatzleitung avant que le congé touche au plan (33).
  async einsatzFreigabeAnfordern(args) { return kv.einsatzFreigabeAnfordern(args); },
  async einsatzFreigabeEntscheiden(args) { return kv.einsatzFreigabeEntscheiden(args); },
  // 04.09.2026 — la porte de RETOUR sur une Einsatz-Freigabe déjà tranchée.
  async einsatzFreigabeZurueckziehen(args) { return kv.einsatzFreigabeZurueckziehen(args); },
  async einsatzFreigaben() { return kv.einsatzFreigaben(); },
  // 03.09.2026 — le déclencheur d'échéance des documents, appelé au chargement
  // de la Verwaltung (et non plus au rendu d'un seul onglet).
  async dokumentAblaufMelden(args) { return kv.dokumentAblaufMelden(args); },
  async urlaubVorlageSetzen(a) { return kv.urlaubVorlageSetzen(a); },
  // 24.09.2026 — le retour de la Vorlage (motif, rôle, Verlauf, binaire).
  async urlaubVorlageEntfernen(a) { return kv.urlaubVorlageEntfernen(a); },
  async uebertragVerfallBuchen(a) { return kv.uebertragVerfallBuchen(a); },
  // 04.09.2026, ronde 7 — la marque « verfallen » se dément (jours de congé).
  async uebertragVerfallAufheben(a) { return kv.uebertragVerfallAufheben(a); },

  async kostenSpeichern(k) {
    const neu = await kv.kostenSpeichern(k);
    if (dualSchreiben())
      await tUpsert("kosten_positionen", {
        source_key: neu.id, kategorie: neu.kategorie, kategorie_frei: neu.kategorieFrei,
        bezeichnung: neu.bezeichnung, betrag: neu.betrag, datum: neu.datum,
        verteilungsregel: neu.verteilungsregel, erstellt_rolle: neu.erstelltRolle,
      });
    return neu;
  },
  async kostenLoeschen(id, opts) { return kv.kostenLoeschen(id, opts); },
  // 04.09.2026, ronde 7 — la corbeille des Kostenpositionen (+ la Zuordnung).
  async kostenWiederherstellen(args) { return kv.kostenWiederherstellen(args); },

  async funktionenSetzen(maId, funktionen, akteur) { return kv.funktionenSetzen(maId, funktionen, akteur); },

  // ---------- PSA & Kleidung (stock EPI + Bestellungen → kosten psa_kleidung) ----------
  async psaArtikelSpeichern(a) { return kv.psaArtikelSpeichern(a); },
  async psaArtikelLoeschen(id, opts) { return kv.psaArtikelLoeschen(id, opts); },
  async psaArtikelWiederherstellen(a) { return kv.psaArtikelWiederherstellen(a); },
  async psaBestellungSpeichern(b) { return kv.psaBestellungSpeichern(b); },
  async psaBestellungLiefern(id) {
    const neu = await kv.psaBestellungLiefern(id);
    if (dualSchreiben() && neu && neu.kostenId)
      await tUpsert("kosten_positionen", {
        source_key: neu.kostenId, kategorie: "psa_kleidung", kategorie_frei: null,
        bezeichnung: `PSA-Bestellung: ${neu.artikelName || "PSA"}${neu.menge ? " ×" + neu.menge : ""}`,
        betrag: +neu.betrag || 0, datum: neu.datum,
        verteilungsregel: "pro_kopf_tag", erstellt_rolle: "verwaltung",
      });
    return neu;
  },
  async psaBestellungLoeschen(id, opts) { return kv.psaBestellungLoeschen(id, opts); },
  async psaBestellungWiederherstellen(a) { return kv.psaBestellungWiederherstellen(a); },
  // 04.09.2026, ronde 7 — « geliefert » coché par erreur : les DEUX gestes se défont.
  async psaLieferungStornieren(args) { return kv.psaLieferungStornieren(args); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const verwaltungRepository = seriellesRepository(VERWALTUNG_KEY, _verwaltungRepositoryRoh, { nurLesen: ["uebersicht"],
  // 17.09.2026 — LE DOSSIER DU PERSONNEL, D'UN SEUL TENANT. Le domaine
  // `verwaltung` est EXACTEMENT la liste des profils qui ouvrent aujourd'hui
  // « dokumente », « schulungen », « urlaubverw », « psakleidung »,
  // « medizinisch » et « kosten » : master, chefin, verwaltung.
  // QUATRE PORTES ONT UN AUTRE METIER, et il est nomme :
  //  · la FREIGABE d'un Einsatz se demande depuis les Abwesenheiten et se
  //    decide par `einsatz_freigabe` — le domaine que la porte lisait deja
  //    en dur (EINSATZ_FREIGABE_ROLLEN, entre dans la matrice le 04.09) ;
  //  · l'ALERTE d'expiration part au DEMARRAGE, pour le profil qui se
  //    trouve la (App.jsx#ablaufAmBootMelden) : c'est une cloche, elle
  //    releve de `meldungen`.
  // DEUX GESTES SYSTEME restent dehors (le catalogue standard, la fusion des
  // doublons) et une LECTURE (`einsatzFreigaben`).
  wache: torWache("verwaltung", {
    je: { einsatzFreigabeAnfordern: "abwesenheit", einsatzFreigabeEntscheiden: "einsatz_freigabe", einsatzFreigabeZurueckziehen: "einsatz_freigabe", dokumentAblaufMelden: "meldungen" },
    // `personalakteTrennen` (17.09) : le demenagement des donnees sensibles
    // vers `state:personalakte` (n^o403) tourne au CHARGEMENT de l'ecran, pour
    // le profil qui se trouve la, et il est idempotent — il ne decide rien et
    // n'efface rien, il range. Ce n'est pas un acte dont on demande le motif.
    ohneWache: ["standardTypenSicherstellen", "dokumentTypenDublettenZusammenfuehren", "einsatzFreigaben", "personalakteTrennen"],
  }),
});

// ============================================================
//  S35 (04.09.2026) — LE RÉGIME DOCUMENTAIRE N'AVAIT PAS DE PORTE.
//
//  MESURÉ. L'écran Stammdaten portait DEUX radios (`name="dokregel"`) dont
//  l'`onChange` appelait `setStammdaten({...sd, dokumentRegel:r})` — rien
//  d'autre. Trois manques, tous nommés par le scénario S35 :
//
//   ① AUCUNE TRACE. Sa voisine de section, la Pausenregel, écrit
//      « pausenregel_geaendert » à chaque cran ; le régime qui peut bloquer
//      les 66 salariés d'un coup ne laissait rien au Verlauf. Signature
//      d'échec du scénario, mot pour mot : « aucune trace du changement de
//      régime ». C'est n°158 exactement, sur le réglage le plus lourd de la
//      maison.
//   ② AUCUNE GARDE NOMMÉE. La section était cachée par `darfRegelnAendern`
//      (`DARF_RECHTE_AENDERN` — master · chefin · teamleiter), c'est-à-dire
//      par le droit de régler LA MATRICE DES DROITS, emprunté faute de
//      mieux. Conséquence mesurable : la Verwaltung — celle que le scénario
//      envoie basculer le régime à 20 h 50, et dont c'est le métier
//      (`VERWALTUNG_RUECKWEG_ROLLEN`) — ne voyait pas le réglage du tout.
//      Le droit porte donc son propre nom, et c'est celui que S35 nomme :
//      « droit `verwaltung` ».
//   ③ AUCUNE CLOCHE. Le passage au régime strict rend des hommes non
//      planifiables sans qu'aucun d'eux ne l'apprenne — ils se présentent au
//      chantier et découvrent le blocage sur place.
//
//  LE MOIS CLOS ne s'applique pas ici, et c'est une décision : un régime
//  n'est pas une écriture datée dans un mois, c'est une règle de lecture qui
//  vaut pour l'avenir. Le fermer derrière `monatsWache` reviendrait à
//  demander DE QUEL MOIS il s'agit, question sans réponse.
// ============================================================

/** Qui décide du régime documentaire. La Geschäftsführung, le Teamleiter (qui
 *  portaient déjà le réglage) et la Verwaltung, dont c'est le métier — même
 *  cercle que `VERWALTUNG_RUECKWEG_ROLLEN`, augmenté du Teamleiter que le
 *  Wortlaut §14.2 nomme pour les règles d'exploitation. L'Einsatzleitung n'y
 *  est pas : c'est le refus que S35 attend d'elle. */
//  05.09.2026, le résidu de S35 : la liste a DÉMÉNAGÉ dans `lib/roles.js`, sans
//  changer d'un nom. Raison : la porte du BLOB (`lib/lohnsaetze.js`,
//  `stammdatenSchreiben`) doit la lire elle aussi — une lib n'importe pas un
//  module, et deux copies d'une liste de droits divergent toujours. Les deux
//  noms restent exportés ici : l'écran (App.jsx l.35) et les bancs les lisent
//  sous cette adresse depuis le 04.09, et un renommage n'apprendrait rien.
export { DOKUMENTREGEL_ROLLEN, darfDokumentRegel };

// ============================================================
//  24.09.2026 — LA CLOCHE « NICHT PLANBAR » NE SAVAIT QU'ENTRER (§11.1,
//  n°266, famille (iii) : « le déclencheur manquant », côté SORTIE).
//
//  MESURÉ. La porte ci-dessous sonne à chaque homme que le régime vient de
//  fermer, sous un id déterministe `nicht-planbar:<regel>:<maId>`. Le retour
//  au régime souple, lui, ne calcule `neuGesperrt` que dans l'autre sens : la
//  liste est vide, la boucle ne tourne pas, et AUCUN chemin du dépôt ne
//  reprend les cloches déjà posées (grep « nicht_planbar » dans src/ : trois
//  lignes, toutes dans ce fichier). L'homme redevenu planifiable garde donc,
//  pour toujours et en « wichtig », un avis qui affirme « Nicht planbar —
//  Nachweis fehlt » : un fait qui n'est plus vrai. C'est exactement le
//  matériel « FINALTEST Funkgerät » intégralement rentré dont trois cloches
//  disaient encore le contraire (19.08), et le §11.1 le nomme : l'émetteur
//  retire sa cloche quand le fait est réglé.
//
//  LA SORTIE EST CELLE DE LA MAISON : se relire par SA marque, puis retirer
//  en lot — `meldungenVomTyp` + `zurueckziehenAlle`, le geste de
//  `raeumeFadenGlocken` (chat/repository.js) et des quatre Wächter.
//
//  ET ELLE SE CLASSE PAR L'HOMME, PAS PAR L'ID. L'id porte le régime SOUS
//  LEQUEL la cloche est partie ; une comparaison d'ids (le `sollIds` de
//  `raeumeAuf`) retirerait la cloche VRAIE d'un homme encore bloqué sous le
//  nouveau régime, au seul motif que l'estampille a changé. Ce qui décide est
//  donc : cet homme est-il ENCORE dans `nichtPlanbar` ?
//
//  ET ON NE BALAIE JAMAIS SUR UNE SOURCE QU'ON N'A PAS LUE — ET UN
//  TRY/CATCH N'EN DIT RIEN. `kv.uebersicht()` NE LÈVE PAS quand la lecture
//  échoue : `sGet` (lib/storage.js) rattrape hors ligne, sur un 401 et sur une
//  clé absente, et rend son repli — ici `null`, que `norm` transforme en
//  magasin VIDE. `nichtPlanbar` y répond alors « personne n'est bloqué », ce
//  qui n'est pas un fait mais l'absence de la question : sans un seul
//  Dokumenttyp, et sans un seul Mitarbeiter, la règle ne PEUT refuser
//  personne (logic.js, `maPlanbar` : tout part de `istVoraussetzung`). Un
//  balayage sur cette liste-là effacerait toutes les cloches de la maison, y
//  compris les vraies, et personne ne les reposerait — l'id déterministe ne
//  repart qu'à un CHANGEMENT de régime. C'est mot pour mot l'avertissement de
//  `hinfaelligeMeldungIds` (notifications/ereignisse.js) et « le garde-fou qui
//  cache le manque » : `null` n'est pas `[]`. La liste des bloqués reste donc
//  `null` — et rien n'est retiré — tant que la lecture n'a pas RAPPORTÉ de
//  quoi bloquer quelqu'un.
// ============================================================
const NICHT_PLANBAR_TYP = "nicht_planbar";
const NICHT_PLANBAR_PRAEFIX = "nicht-planbar:";
/** L'id déterministe de la cloche : la marque, le régime, l'homme. */
const nichtPlanbarGlockeId = (regel, maId) => `${NICHT_PLANBAR_PRAEFIX}${regel}:${maId}`;
/** L'homme dont parle une cloche de cette famille — le régime est au milieu,
 *  et un id de Mitarbeiter qui porterait lui-même un « : » reste entier. */
const nichtPlanbarGlockeMa = (id) => String(id || "").split(":").slice(2).join(":");

/** Retire les cloches « nicht planbar » que le nouveau régime rend fausses.
 *  `gesperrtJetzt` = les ids ENCORE bloqués, ou `null` quand la source n'a
 *  pas été lue — et alors rien n'est retiré. Rend le nombre réellement retiré.
 *  Muette à l'échec, comme l'émission juste au-dessus : une cloche qui ne
 *  part pas ne défait pas une décision déjà écrite. */
async function nichtPlanbarGlockenRaeumen(gesperrtJetzt) {
  if (!gesperrtJetzt) return 0;
  try {
    const posee = await notificationsRepository.meldungenVomTyp([NICHT_PLANBAR_TYP]);
    const hinfaellig = (posee || [])
      .filter((n) => n && n.id && String(n.id).startsWith(NICHT_PLANBAR_PRAEFIX))
      .filter((n) => !gesperrtJetzt.has(nichtPlanbarGlockeMa(n.id)))
      .map((n) => n.id);
    if (!hinfaellig.length) return 0;
    const r = await notificationsRepository.zurueckziehenAlle(hinfaellig);
    return (r && r.entfernt) || 0;
  } catch (err) {
    console.warn("[verwaltung] Glocken nicht_planbar zurückziehen", err);
    return 0;
  }
}

/** LA PORTE du régime documentaire. Rend
 *  `{stammdaten, geaendert, neuGesperrt, zurueckgezogen}`.
 *
 *  `schreiben(sdNeu)` est le point d'écriture de l'appelant (App.jsx passe
 *  `setStammdaten`) : le régime vit dans `app:stammdaten`, PAS dans
 *  `state:verwaltung` — le banc `agenten-axe-r07-t-quer` le fige (« le régime
 *  ne vit pas dans state:verwaltung ») et rien ici ne l'y déplace.
 *
 *  L'ORDRE : le droit, puis la valeur, puis l'écriture, puis les cloches
 *  POSÉES, puis les cloches REPRISES (§11.1 : le retour de l'émission vit
 *  dans le geste qui émet), puis la trace.
 *  Une cloche muette ou un Verlauf hors de portée ne défont jamais
 *  une décision déjà écrite (modèle `melde` de tout le dépôt) — mais une
 *  écriture refusée arrête tout avant elles. */
export async function dokumentRegelSetzen(regel, {
  drole = null, stammdaten = null, schreiben = null, jetzt = new Date() } = {}) {
  const neu = clean(regel);
  if (!DOKUMENT_REGELN.includes(neu))
    throw new Error("Unbekannte Sperrregel — die Planung kennt nur zwei");
  if (!darfDokumentRegel(drole))
    throw new Error("Keine Berechtigung — die Verwaltung entscheidet über die Sperrregel");
  const sd = stammdaten || {};
  const vorher = dokumentRegel(sd);
  // Le même régime deux fois n'est pas une décision : ni écriture, ni cloche,
  // ni ligne de Verlauf (sinon l'aller-retour de S35 en laisserait quatre).
  if (vorher === neu) return { stammdaten: sd, geaendert: false, neuGesperrt: [], zurueckgezogen: 0 };
  const sdNeu = { ...sd, dokumentRegel: neu };
  if (typeof schreiben === "function") {
    const ok = await schreiben(sdNeu);
    if (ok === false) throw new Error("Sperrregel nicht gespeichert — nichts geändert");
  }
  // QUI DEVIENT BLOQUÉ PAR CE SEUL GESTE — la différence des deux listes, pas
  // la liste d'arrivée : celui qui était déjà bloqué hier n'apprend rien.
  let neuGesperrt = [];
  // `null` tant que la source n'a pas été lue : la sortie ci-dessous ne
  // retire RIEN sur un magasin qu'elle n'a pas vu.
  let gesperrtJetzt = null;
  try {
    const S = await kv.uebersicht();
    const mitarbeiter = (sd.mitarbeiter || []);
    // Le réglage se passe EN CLAIR (interaktion.planbar-regel compte les
    // arguments de chaque appel) : d'abord l'ancien, puis le nouveau.
    const vorId = new Set(nichtPlanbar(mitarbeiter, S.maDokumente, S.dokumentTypen, S.maFunktionen, jetzt, sd).map((x) => x.id));
    const nachListe = nichtPlanbar(mitarbeiter, S.maDokumente, S.dokumentTypen, S.maFunktionen, jetzt, sdNeu);
    neuGesperrt = nachListe.filter((x) => !vorId.has(x.id));
    // LA SOURCE A-T-ELLE RAPPORTÉ DE QUOI BLOQUER QUELQU'UN ? Sans catalogue
    // et sans effectif, « la liste des bloqués est vide » ne distingue pas une
    // maison en règle d'un magasin qu'on n'a pas lu (voir le pavé ci-dessus :
    // `sGet` ne lève jamais). On ne retient la liste — donc on n'autorise le
    // balayage — que dans le premier cas. La fiche le dit déjà pour les
    // Stammdaten : « un magasin illisible ne casse pas la porte » ; il ne doit
    // pas non plus lui faire effacer les cloches des autres.
    if (mitarbeiter.length && (S.dokumentTypen || []).length)
      gesperrtJetzt = new Set(nachListe.map((x) => x.id));
  } catch (err) { console.warn("[verwaltung] Dokumentregel — wer neu gesperrt ist", err); }
  for (const m of neuGesperrt) {
    try {
      // `id` DÉTERMINISTE (voir la cloche de la Freigabe-Rücknahme) : le même
      // basculement ne sonne pas deux fois. Le titre reste en allemand, comme
      // toutes les cloches de la maison — c'est l'écran du destinataire qui
      // le traduit dans SA langue.
      await notificationsRepository.sende({ an: "ma:" + m.id,
        typ: "nicht_planbar", prioritaet: "wichtig",
        id: nichtPlanbarGlockeId(neu, m.id),
        titel: "Nicht planbar — Nachweis fehlt",
        // 11.09.2026 — LA CLOCHE DIT AUSSI POUR QUELLE FONCTION. Depuis
        // l'ordre du CEO, un homme peut être fermé comme Hilfsbediener et
        // rester ouvert comme Sicherungsposten : un texte qui ne nomme que le
        // type lui fait croire sa semaine perdue.
        //
        // POURQUOI PAS `sperrGrundText` ICI, alors que les quatre écrans
        // l'appellent (S24) : cette phrase-là passe par `tt()`, donc par la
        // langue de CELUI QUI CLIQUE — la Verwaltung. La cloche, elle, part
        // chez le Mitarbeiter et se traduit à l'arrivée (le titre le dit juste
        // au-dessus). Le sigle du catalogue, lui, ne se traduit pas : « HIB »
        // s'écrit HIB dans les six langues.
        text: (m.gruende || []).map((g) => {
          const typ = clean(g && g.typName);
          if (!typ) return "";
          const fn = ((g && g.funktionen) || []).map(funktionsKuerzel);
          return fn.length ? `${typ} (${fn.join(", ")})` : typ;
        }).filter(Boolean).join(", "),
        // « profil » : l'onglet Mitarbeiter qui porte sa Personalakte et ses
        // Nachweise — « konto » n'existe pas (interaktion.notif-ziele-existent).
        ziel: { tab: "profil" } });
    } catch (err) { console.warn("[verwaltung] Glocke nicht_planbar", err); }
  }
  // §11.1 — LE RETOUR DE L'ÉMISSION, dans le geste qui émet. Le régime
  // souple retrouvé rend planifiables des hommes à qui la maison a sonné
  // « Nicht planbar » : cet avis-là n'a plus d'objet, et personne d'autre ne
  // viendra le reprendre.
  const zurueckgezogen = await nichtPlanbarGlockenRaeumen(gesperrtJetzt);
  await spure({ aktion: "dokumentregel_geaendert", ref: "dokumentregel",
    vorher: dokumentRegelLabel(vorher), nachher: dokumentRegelLabel(neu),
    details: { vorher, nachher: neu, rolle: clean(drole) || null,
      neuGesperrt: neuGesperrt.length, zurueckgezogen } });
  return { stammdaten: sdNeu, geaendert: true, neuGesperrt, zurueckgezogen };
}

// ============================================================
//  Seed DÉMO — banc de recette (cohérent avec les MA de demoData)
//  Funktionen (issues du plan démo) :
//    dorian  100 SiPO · 325 BÜP   fabian 150 SA · 100 SiPO
//    timon   300 SAS · 100 SiPO   milan  200 ARB · 100 SiPO
//    bertil  325 BÜP
//  Documents variés dont :
//    · Bertil : BÜP-Schein EXPIRÉ (−10 j) → Voraussetzung {325 BÜP} → NON planbar
//    · Dorian : SiPO-Schein à J-15 → läuft ab (orange), reste planbar
//    · unbefristet (Arbeitsvertrag), medizinisch (cadenas, accès loggé)
// ============================================================
export function seedeDemoVerwaltung(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const jahr = jetzt.getFullYear();

  const dokumentTypen = [
    { id: "dt-sipo",   name: "SiPO-Schein (Sicherungsposten)", kategorie: "schein",   voraussetzungFuerFunktionen: ["100 SiPO"], warnungTage: [30, 7] },
    { id: "dt-buep",   name: "BÜP-Schein (Bahnübergangsposten)", kategorie: "schein", voraussetzungFuerFunktionen: ["325 BÜP"], warnungTage: [30, 7] },
    { id: "dt-sas",    name: "SAS-Schein (Sicherungsaufsicht)", kategorie: "schein",  voraussetzungFuerFunktionen: ["300 SAS"], warnungTage: [30, 7] },
    { id: "dt-fs",     name: "Führerschein", kategorie: "schein", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
    { id: "dt-g25",    name: "G25-Untersuchung (Fahr-/Steuertätigkeit)", kategorie: "medizinisch", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
    { id: "dt-vertrag", name: "Arbeitsvertrag", kategorie: "vertrag", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
    { id: "dt-eh",     name: "Erste-Hilfe-Nachweis", kategorie: "pruefung", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
  ];

  const maFunktionen = {
    "dorian-hellmann": ["100 SiPO", "325 BÜP"],
    "fabian-nack":     ["150 SA", "100 SiPO"],
    "timon-neuber":    ["300 SAS", "100 SiPO"],
    "milan-alder":     ["200 ARB", "100 SiPO"],
    "bertil-bornemann": ["325 BÜP"],
  };

  const maDokumente = [
    // Dorian : SiPO à J-15 (läuft ab, orange) — reste planbar ; BÜP gültig ; Vertrag unbefristet.
    { id: "md-d-sipo", mitarbeiterId: "dorian-hellmann", typId: "dt-sipo", ausgestelltAm: inTagen(-1080), ablaufAm: inTagen(15), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    { id: "md-d-buep", mitarbeiterId: "dorian-hellmann", typId: "dt-buep", ausgestelltAm: inTagen(-400), ablaufAm: inTagen(300), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    { id: "md-d-vertr", mitarbeiterId: "dorian-hellmann", typId: "dt-vertrag", ausgestelltAm: inTagen(-1200), ablaufAm: null, notiz: "Unbefristeter Vertrag", deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    // Bertil : BÜP EXPIRÉ (−10 j) → Voraussetzung {325 BÜP} → NON planbar.
    { id: "md-b-buep", mitarbeiterId: "bertil-bornemann", typId: "dt-buep", ausgestelltAm: inTagen(-1110), ablaufAm: inTagen(-10), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    // Fabian : SiPO gültig (+220 j) ; G25 medizinisch (cadenas).
    { id: "md-f-sipo", mitarbeiterId: "fabian-nack", typId: "dt-sipo", ausgestelltAm: inTagen(-500), ablaufAm: inTagen(220), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    { id: "md-f-g25", mitarbeiterId: "fabian-nack", typId: "dt-g25", ausgestelltAm: inTagen(-360), ablaufAm: inTagen(370), notiz: "Betriebsärztliche Untersuchung", dateiId: null, fname: "G25_Fabian.pdf", deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    // Timon : SAS gültig ; Erste-Hilfe à J-25 (läuft ab).
    { id: "md-t-sas", mitarbeiterId: "timon-neuber", typId: "dt-sas", ausgestelltAm: inTagen(-300), ablaufAm: inTagen(400), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    { id: "md-t-eh", mitarbeiterId: "timon-neuber", typId: "dt-eh", ausgestelltAm: inTagen(-700), ablaufAm: inTagen(25), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    // Milan : SiPO gültig ; G25 medizinisch.
    { id: "md-m-sipo", mitarbeiterId: "milan-alder", typId: "dt-sipo", ausgestelltAm: inTagen(-200), ablaufAm: inTagen(500), notiz: null, deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
    { id: "md-m-g25", mitarbeiterId: "milan-alder", typId: "dt-g25", ausgestelltAm: inTagen(-90), ablaufAm: inTagen(640), notiz: null, dateiId: null, fname: "G25_Milan.pdf", deletedAt: null, createdAt: jetzt.toISOString(), pruefung: { status: "geprueft", wer: "Verwaltung (Demo)", am: inTagen(-30) + "T09:00:00.000Z", notiz: null } },
  ];

  const schulungen = [
    { id: "sch-1", mitarbeiterId: "dorian-hellmann", thema: "SiPO-Auffrischung (Sicherungsposten)", datum: inTagen(-40), ablaufAm: inTagen(690), kosten: 320, notiz: null, createdAt: jetzt.toISOString() },
    { id: "sch-2", mitarbeiterId: "timon-neuber", thema: "Erste-Hilfe-Kurs", datum: inTagen(-700), ablaufAm: inTagen(25), kosten: 90, notiz: "Auffrischung fällig", createdAt: jetzt.toISOString() },
    { id: "sch-3", mitarbeiterId: null, thema: "Jährliche Sicherheitsunterweisung (alle)", datum: inTagen(-15), ablaufAm: inTagen(350), kosten: 0, notiz: "Gruppenschulung", createdAt: jetzt.toISOString() },
    { id: "sch-4", mitarbeiterId: "bertil-bornemann", thema: "BÜP-Wiederholung", datum: inTagen(-5), ablaufAm: inTagen(1085), kosten: 280, notiz: "Nach Ablauf des BÜP-Scheins", createdAt: jetzt.toISOString() },
  ];

  const urlaubKonto = {
    "dorian-hellmann":  { anspruch: 30, genommen: 12, uebertrag: 3, jahr },
    "timon-neuber":     { anspruch: 28, genommen: 20, uebertrag: 0, jahr },
    "fabian-nack":      { anspruch: 25, genommen: 5,  uebertrag: 5, jahr },
    "milan-alder":      { anspruch: 25, genommen: 25, uebertrag: 2, jahr },
    "bertil-bornemann": { anspruch: 25, genommen: 8,  uebertrag: 0, jahr },
  };

  const kostenPositionen = [
    { id: "kp-1", kategorie: "steuern", kategorieFrei: null, bezeichnung: "Kfz-Steuer Flotte (Jahr)", betrag: 1240, datum: inTagen(-30), baustelle: null, fahrzeugId: null, verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-2", kategorie: "steuern", kategorieFrei: null, bezeichnung: "Kfz-Versicherung Opel Corsa", betrag: 780, datum: inTagen(-25), baustelle: null, fahrzeugId: "fz-corsa", verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-3", kategorie: "leasing", kategorieFrei: null, bezeichnung: "Leasingrate VW Crafter (Monat)", betrag: 420, datum: inTagen(-10), baustelle: null, fahrzeugId: "fz-crafter", verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-4", kategorie: "psa_kleidung", kategorieFrei: null, bezeichnung: "Warnkleidung & Sicherheitsschuhe", betrag: 340, datum: inTagen(-18), baustelle: null, fahrzeugId: null, mitarbeiterId: null, verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-5", kategorie: "verpflegung", kategorieFrei: null, bezeichnung: "Verpflegung Nachtschicht", betrag: 96, datum: inTagen(-3), baustelle: "Bahnhof Bruchsal", fahrzeugId: null, verteilungsregel: "direkt", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-6", kategorie: "ausbildung", kategorieFrei: null, bezeichnung: "SiPO-Auffrischung Dorian", betrag: 320, datum: inTagen(-40), baustelle: null, fahrzeugId: null, mitarbeiterId: "dorian-hellmann", verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    { id: "kp-7", kategorie: "frei", kategorieFrei: "Büromaterial", bezeichnung: "Drucker & Papier", betrag: 145, datum: inTagen(-8), baustelle: null, fahrzeugId: null, verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", createdAt: jetzt.toISOString() },
    // Coût issu d'une Bestellung PSA déjà livrée (lié à psb-1 ci-dessous).
    { id: "kp-psa-1", kategorie: "psa_kleidung", kategorieFrei: null, bezeichnung: "PSA-Bestellung: Sicherheitsschuhe S3 ×10", betrag: 450, datum: inTagen(-14), baustelle: null, fahrzeugId: null, mitarbeiterId: null, verteilungsregel: "pro_kopf_tag", erstelltRolle: "verwaltung", quelle: "psa_bestellung", quelleId: "psb-1", createdAt: jetzt.toISOString() },
  ];

  // PSA & Kleidung (correction 18.07) : stock EPI + Bestellungen (la Bestellung
  // livrée psb-1 a déjà booké le stock et le coût kp-psa-1 ; Arbeitshandschuhe
  // sous le seuil → radar, une Bestellung offen est prête à réappro).
  const psaArtikel = [
    { id: "psa-schuhe",   name: "Sicherheitsschuhe S3", groesse: "gemischt", einheit: "Paar",  bestand: 18, mindest: 10, createdAt: jetzt.toISOString() },
    { id: "psa-jacke",    name: "Warnschutzjacke",      groesse: "gemischt", einheit: "Stück", bestand: 14, mindest: 8,  createdAt: jetzt.toISOString() },
    { id: "psa-helm",     name: "Schutzhelm",           groesse: null,       einheit: "Stück", bestand: 12, mindest: 6,  createdAt: jetzt.toISOString() },
    { id: "psa-handschuh", name: "Arbeitshandschuhe",   groesse: "gemischt", einheit: "Paar",  bestand: 4,  mindest: 10, createdAt: jetzt.toISOString() }, // SOUS le seuil → radar
    { id: "psa-gehoer",   name: "Gehörschutz",          groesse: null,       einheit: "Stück", bestand: 9,  mindest: 5,  createdAt: jetzt.toISOString() },
  ];
  const psaBestellungen = [
    { id: "psb-1", artikelId: "psa-schuhe",   artikelName: "Sicherheitsschuhe S3", menge: 10, lieferant: "Engelbert Strauss", betrag: 450, datum: inTagen(-14), status: "geliefert", notiz: null, geliefertAm: inTagen(-14), kostenId: "kp-psa-1", createdAt: jetzt.toISOString() },
    { id: "psb-2", artikelId: "psa-jacke",    artikelName: "Warnschutzjacke",      menge: 20, lieferant: "Engelbert Strauss", betrag: 380, datum: inTagen(-4),  status: "bestellt",  notiz: "Lieferung angekündigt", geliefertAm: null, kostenId: null, createdAt: jetzt.toISOString() },
    { id: "psb-3", artikelId: "psa-handschuh", artikelName: "Arbeitshandschuhe",   menge: 30, lieferant: "Würth",             betrag: 120, datum: inTagen(-1),  status: "offen",     notiz: "wegen Unterbestand", geliefertAm: null, kostenId: null, createdAt: jetzt.toISOString() },
  ];

  sSet(VERWALTUNG_KEY, {
    dokumentTypen, maDokumente, schulungen, kostenPositionen,
    urlaubKonto, maFunktionen, medizinischZugriffe: [],
    psaArtikel, psaBestellungen,
  });

  try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
}

/* ============================================================
 *  15.10.2026 · LAUF 4, lot D3 — « D-AVIS-QUI-NE-PART-PAS » : LE STORNO
 *  PRÉVENAIT L'HOMME QUAND IL N'Y AVAIT RIEN À DÉFAIRE, ET SE TAISAIT QUAND
 *  SON CONGÉ ÉTAIT VRAIMENT DÉCOMPTÉ.
 *
 *  MESURÉ (banc `d3-04-avis-qui-ne-part-pas.test.js`, clause ③). La porte
 *  `urlaubStornieren` a deux chemins :
 *    · le chemin DÉGÉNÉRÉ — aucune entrée au registre, mais une demande de
 *      libération encore « offen » (un congé de week-end, `urlaubstage` = 0 ;
 *      ou un décompte tombé hors ligne / sur un 401). Il sonnait depuis le
 *      17.09 (Gate Sweep ⑩) : « L'HOMME DOIT L'APPRENDRE. »
 *    · le chemin NOMINAL — le congé était VRAIMENT décompté : les jours
 *      reviennent au compte, l'entrée quitte le registre, la demande de
 *      libération passe à « hinfällig », l'homme retourne dans ses Schichten.
 *      Il traçait (n°210) et NE SONNAIT PAS.
 *  Celui qui avait le moins à apprendre était prévenu ; celui qui avait le
 *  plus à apprendre ne l'était pas. Le banc du Vollunternehmenstest l'a lu
 *  comme « aucun avis n'est parti » (NOTIFICATION, 30.11, Bettina Rau).
 *
 *  LA RÉPARATION. La phrase que l'homme lit sort des DEUX chemins par la
 *  même fabrique ci-dessous. Elle garde ce que le 17.09 avait posé : le type
 *  `urlaub_storniert`, la cible `ma:<maId>`, la priorité « wichtig », et
 *  SURTOUT l'id déterministe par Antrag — règle 19, « réémettre à
 *  l'identique n'est pas émettre » : un storno rejoué REMPLACE son avis, il
 *  ne l'empile pas. Un seul destinataire, donc un seul id : l'homme dont le
 *  congé part. (La déduplication de `sende` est GLOBALE sur l'id ; c'est
 *  pourquoi les cloches à PLUSIEURS destinataires, comme
 *  `uk-belegt-namenlos:${drole}:${id}` chez Unterkunft, portent le
 *  destinataire DANS l'id. Ici il n'y en a qu'un.)
 *
 *  La trace reste en plus de l'avis : un journal garde chaque acte (n°158),
 *  une cloche se lit puis s'oublie. Les deux disent la même chose à deux
 *  lecteurs différents.
 *
 *  POURQUOI CE BLOC EST ICI, EN BAS. Les fiches du Gate Sweep citent ce
 *  fichier à la LIGNE (jusqu'à 3450) et le banc des essais relit chaque
 *  motif dans une fenêtre de sept lignes autour de sa citation. Une
 *  correction qui pousse les lignes vers le bas fait mentir ces citations
 *  sans rien changer au code. Le correctif tient donc en deux lignes posées
 *  À LA PLACE d'autres, et son motif — qui a besoin de place — attend ici,
 *  après la dernière ligne citée.
 * ============================================================ */
function urlaubStorniertNotif({ maId, antragId, von, bis, grund }) {
  return { an: "ma:" + maId, typ: "urlaub_storniert", id: `urlaub-storno:${antragId}`,
    prioritaet: "wichtig", titel: "Urlaub storniert",
    text: `${von || "?"} → ${bis || "?"} — ${clean(grund)}`,
    ziel: { view: "konto" } };
}

/* ============================================================
 *  15.10.2026 · LAUF 4, lot D3 — « D-PORTE-CASSE-A-VIDE » : `urlaubSpeichern`
 *  PASSAIT SON PROPRE VALIDATEUR PUIS CASSAIT, ET `dokumentAblaufMelden`
 *  COMPTAIT UNE PHRASE.
 *
 *  MESURÉ (banc `d3-05-porte-cassee-a-vide.test.js`).
 *
 *  `urlaubSpeichern(maId, konto, akteur)` — sans `konto`, `urlaubFehler` rend
 *  `null` (il est écrit null-safe : `k && k[f]`), la porte croit donc la
 *  saisie bonne, puis lève « Cannot read properties of undefined (reading
 *  'jahr') » vingt lignes plus bas. Le compte qui manque se NOMME désormais,
 *  à côté du Mitarbeiter qui manquait déjà — et dans cet ordre : une clause
 *  du banc tient que « Mitarbeiter wählen » reste premier.
 *
 *  `dokumentAblaufMelden({ mitarbeiter })` — un `mitarbeiter` qui n'est pas
 *  une liste levait « (mitarbeiter || []).map is not a function ». Cette
 *  porte rend un COMPTE (`{ geprueft, gesendet }`), et c'est pourquoi elle
 *  REFUSE au lieu de se replier sur la liste vide : la règle que la
 *  coordination a tirée de la « famille du faux vert » est qu'une porte qui
 *  rend un compte ne rend JAMAIS 0 en silence sur une entrée qu'elle n'a pas
 *  su lire. Un repli à `[]` aurait rendu `geprueft: 0` — « rien n'expire »,
 *  dit avec l'aplomb d'une mesure. Et l'appelante de l'écran enveloppe son
 *  appel dans un `.catch(() => {})` (`VerwaltungBereich.jsx:2852`) : un
 *  zéro faux y serait passé sans que personne ne le voie jamais.
 *  `mitarbeiter` ABSENT garde son défaut `[]` — c'est le geste du boot, et
 *  une clause le tient.
 *
 *  CE QUE CELA NE CHANGE PAS : rien de ce qui passait ne passe, rien de ce
 *  qui refusait ne cesse de refuser ; quatre clauses de témoin contraire le
 *  tiennent, dont le chemin normal des deux portes.
 *
 *  ET LA CAUSE DU ROUGE DU BANC DU VOLLUNTERNEHMENSTEST EST DANS
 *  L'INSTRUMENT, PAS ICI. `urlaubSpeichern` prend trois arguments
 *  POSITIONNELS que le geste nomme tous les trois ; le joueur générique
 *  passait l'enveloppe en premier, si bien que `maId` recevait l'objet et
 *  `konto` restait vide. Et le `mitarbeiter` du geste de
 *  `dokumentAblaufMelden` est une PHRASE — « {les quinze Mitarbeiter des
 *  Stammdaten, m01 à m15} » — un marqueur de rédaction que rien n'a résolu en
 *  liste. **Aucune des deux n'a d'adaptateur dans
 *  `scripts/v10/lauf4/banc/aufrufer.mjs` à ce jour**, là où le train 81 en a
 *  posé pour les deux portes voisines du logement, au même diagnostic. Ce
 *  fichier est celui du lot K2 : ce lot mesure et nomme, il n'y écrit pas.
 * ============================================================ */

/* ============================================================
 *  15.10.2026 · LOT D3 — LE RETRAIT D'UN HOMME TENAIT SA CASCADE SANS
 *  JOURNAL D'INTENTIONS : « À MOITIÉ, ET PERSONNE NE LE SAIT ».
 *
 *  CE QUI ÉTAIT MESURÉ. `mitarbeiterEntfernt` rend un rapport de NEUF
 *  chiffres, et HUIT de ses branches sont best-effort : un `catch` qui
 *  prévient la console et laisse le compte à 0. Le best-effort lui-même est
 *  une DÉCISION — la maison le dit neuf fois (« un voisin injoignable ne fait
 *  pas échouer le retrait ») et toutes les branches font pareil. Elle n'est
 *  pas touchée ici : un retrait qui meurt parce que le Fuhrpark est
 *  injoignable serait la faute inverse, et bien pire.
 *
 *  LE DÉFAUT EST AILLEURS, et la porte l'écrit elle-même au-dessus de sa
 *  sortie dégénérée : « le rendu *rien à faire* la nomme aussi, SINON IL
 *  MENTIRAIT PAR OMISSION ». Rendre `0` pour « je n'ai pas pu regarder » est
 *  indistinguable de « il n'y avait rien », et un `console.warn` meurt avec
 *  l'onglet : après un retrait, RIEN, nulle part, ne disait qu'une branche
 *  n'avait pas été faite. Ni l'écran, ni le disque, ni le prochain démarrage.
 *
 *  ET LA MAISON AVAIT DÉJÀ ÉCRIT LE REMÈDE POUR CETTE CASCADE, NOMMÉMENT.
 *  `lib/kaskade-journal.js` s'ouvre sur « PANNE RÉSEAU EN PLEINE CASCADE : AU
 *  RETOUR, LA CASCADE EST SOIT ENTIÈRE SOIT NULLE, JAMAIS À MOITIÉ » et nomme
 *  les deux grandes cascades : le retrait d'un homme (CELLE-CI) et la
 *  suppression d'un chantier. Mesuré : la seconde l'utilise, celle-ci ne
 *  l'importait même pas. La maison dit pourquoi, la sœur fait pareil, celle-ci
 *  ne le faisait pas — c'est la définition d'un défaut, pas d'une décision.
 *
 *  CE QUI EST POSÉ, et pas un geste de plus : l'INTENTION avant la première
 *  branche, une MARQUE par branche (achevée ou tombée, avec son motif), la
 *  FERMETURE quand les neuf sont là. LE RAPPORT, LUI, N'EST PAS TOUCHÉ : ses
 *  neuf chiffres sont un CONTRAT qu'une clause de la maison cloue à l'égalité
 *  stricte — « ⑩ un id qui ne désigne personne ne détruit rien, et le rendu
 *  NOMME ses branches » (`agenten-szenario-s33-austritt-kaskade.test.js`).
 *  Y ajouter un champ, même juste, serait contourner une garde qui existe
 *  précisément pour que cette forme ne bouge pas sans qu'on le veuille. Le
 *  fait « telle branche n'a pas été faite » s'écrit donc là où la maison a
 *  décidé qu'il s'écrit : dans l'intention, qui SURVIT à l'onglet — ce que le
 *  `0` du rapport et le `console.warn` ne faisaient ni l'un ni l'autre. Si le
 *  rapport doit nommer `nichtErreichbar` en plus, c'est une seconde décision,
 *  et elle touche un contrat cloué : elle se demande, elle ne se prend pas.
 *  Le journal est best-effort PAR CONSTRUCTION (son en-tête dit pourquoi
 *  c'est sûr : une marque qui n'a pas pu s'écrire laisse la branche « non
 *  achevée », donc la reprise la rejouera — une fois de trop, jamais une fois
 *  de moins), donc il ne peut pas faire échouer un retrait.
 *
 *  LES TROIS PROTECTIONS DU 24.09 SONT HÉRITÉES, PAS RÉÉCRITES. La reprise de
 *  la Baustelle avait d'abord reparti à chaque ouverture de page (« 4
 *  intentions rejouées jusqu'à 46 fois »). Les trois remèdes vivent dans
 *  `kaskadenWiederaufnahme` elle-même — l'Abklingzeit de 6 h sur les rejeux
 *  stériles, le compteur de rejeu DISTINCT du clic humain
 *  (`wiederaufnahmeVermerken`, pris avant le rejoueur), et le partage de la
 *  promesse en vol (`inFlug`) — donc passer par elle les hérite toutes. Et
 *  `jetzt` / `abklingzeit` TRAVERSENT, pour la même raison que chez la sœur :
 *  une porte qu'on ne peut pas mesurer n'est pas une porte.
 *
 *  CE QUI N'EST PAS ICI, ET QUI A UNE ADRESSE : l'APPEL de la reprise, à côté
 *  de `kaskadenNachholen` dans `src/components/OfflineLeiste.jsx`. Une ligne,
 *  et elle n'est pas dans mes fichiers : elle est appairée par la
 *  coordination. Tant qu'elle manque, une intention de retrait restée ouverte
 *  est un FAIT ÉCRIT que personne ne rejoue encore — ce qui est exactement
 *  l'objet de ce correctif : réparer « personne ne le sait ».
 * ============================================================ */
const KASKADE_ART_AUSTRITT = "mitarbeiter_entfernt";
/** Les NEUF branches du rapport, dans l'ordre où la porte les joue. Le
 *  rapport rend neuf chiffres : l'intention en déclare neuf, sinon elle
 *  fermerait sur une cascade incomplète. */
const AUSTRITT_ZWEIGE = ["dokumente", "nachweise", "freigaben", "antraege",
  "sonstige", "fuhrpark", "fahrgemeinschaft", "unterkunft", "material"];

/** Le journal en import tardif — comme les cinq branches voisines de cette
 *  cascade, et pour la même raison : un module injoignable ne fait pas
 *  échouer le retrait. */
async function austrittJournal() {
  try { return await import("../../lib/kaskade-journal.js"); }
  catch (err) { console.warn("[verwaltung] Kaskade-Journal nicht erreichbar", err); return null; }
}

/** ① L'intention, AVANT la première branche. Rend l'identifiant de cascade,
 *  ou `null` si le journal n'a pas pu s'écrire — et dans ce cas les marques
 *  suivantes ne font rien, sans jamais jeter. */
async function austrittAbsicht(mitarbeiterId, akteur, grund, mitarbeiterName) {
  try {
    const J = await austrittJournal();
    if (!J) return null;
    const id = J.kaskadeId(KASKADE_ART_AUSTRITT, [mitarbeiterId]);
    await J.absichtSchreiben({ id, art: KASKADE_ART_AUSTRITT,
      wer: clean(akteur) || clean((verlaufAkteur() || {}).name) || null,
      drole: (verlaufAkteur() || {}).rolle || null,
      grund: clean(grund) || null, ziele: [mitarbeiterId], zweige: AUSTRITT_ZWEIGE,
      details: { name: clean(mitarbeiterName) || null } });
    return id;
  } catch (err) { console.warn("[verwaltung] Austritt-Absicht nicht geschrieben", err); return null; }
}

/** ② Une branche est là. */
async function austrittZweig(kaskade, zweig, ergebnis) {
  if (!kaskade) return;
  try {
    const J = await austrittJournal();
    if (J) await J.zweigErledigt(kaskade, zweig, ergebnis ?? null);
  } catch (err) { console.warn("[verwaltung] Austritt-Zweig nicht vermerkt", zweig, err); }
}

/** ③ Une branche est tombée : elle PERD sa marque, et son motif s'écrit. */
async function austrittZweigFehlt(kaskade, zweig, fehler) {
  if (!kaskade) return;
  try {
    const J = await austrittJournal();
    if (J) await J.zweigGescheitert(kaskade, zweig, fehler || null);
  } catch (err) { console.warn("[verwaltung] Austritt-Zweig-Fehler nicht vermerkt", zweig, err); }
}

/** ④ La fermeture — et ce que le rapport doit NOMMER. Rend la liste des
 *  branches restées ouvertes : `[]` quand la cascade est entière. C'est ce
 *  qui remplace le « 0 en silence » que la porte dénonçait elle-même. */
async function austrittSchliessen(kaskade) {
  if (!kaskade) return [];
  try {
    const J = await austrittJournal();
    if (!J) return [];
    const zu = await J.absichtSchliessen(kaskade);
    if (zu && zu.geschlossen) return [];
    const e = zu || (await J.kaskadeLesen(kaskade));
    return e ? J.offeneZweige(e) : [];
  } catch (err) { console.warn("[verwaltung] Austritt-Absicht nicht geschlossen", err); return []; }
}

/** LA REPRISE DE CETTE FAMILLE — le second exemplaire du patron que la
 *  Baustelle a déjà (`lib/baustelleCascade.js#baustelleKaskadenWiederaufnehmen`).
 *  Elle rejoue LA PORTE ENTIÈRE, et c'est sûr : chaque branche ferme ce qui
 *  est encore ouvert, donc une branche déjà faite ne trouve plus rien et
 *  n'écrit rien (ni Verlauf, ni cloche). L'identifiant de cascade étant
 *  déterministe, le rejeu écrit dans l'intention EXISTANTE ; quand les neuf
 *  branches y sont, elle se ferme et une seconde reprise ne trouve plus rien.
 *  QUI reprend : personne n'a recliqué, donc le droit ne se redemande pas —
 *  le journal a gardé le `wer` et le `drole` du moment où l'intention s'est
 *  écrite, et c'est celui-là qu'on repasse.
 *  L'APPEL de cette porte vit dans `components/OfflineLeiste.jsx` (à côté de
 *  `kaskadenNachholen`) : ce fichier n'est pas à ce lot, la ligne est
 *  appairée par la coordination. */
export async function verwaltungKaskadenWiederaufnehmen({ wer = null, jetzt, abklingzeit } = {}) {
  const J = await austrittJournal();
  if (!J) return [];
  return J.kaskadenWiederaufnahme(KASKADE_ART_AUSTRITT, async (eintrag) => {
    const maId = (eintrag.ziele || [])[0];
    if (!maId) return { uebersprungen: "ohne Ziel" };
    const fehlte = J.offeneZweige(eintrag);
    const ergebnis = await verwaltungRepository.mitarbeiterEntfernt(maId,
      clean(wer) || clean(eintrag.wer) || "System",
      (eintrag.details && eintrag.details.name) || null,
      clean(eintrag.grund) || "Mitarbeiter entfernt");
    // Ce qui reste ouvert se LIT sur l'intention — le rapport de la porte, lui,
    // garde ses neuf chiffres et son contrat (voir l'en-tête de ce bloc).
    const nachher = await J.kaskadeLesen(eintrag.id);
    const bleibtOffen = nachher && nachher.offen ? J.offeneZweige(nachher) : [];
    // n°158 — une reprise est un ACTE : elle a un auteur, une cause et un
    // résultat. Sans cette ligne, la maison verrait un retrait s'achever tout
    // seul, six heures après que personne n'a rien fait.
    try {
      await spure({ aktion: "kaskade_wiederaufgenommen",
        akteur: clean(wer) || clean(eintrag.wer) || "System", ref: eintrag.id,
        vorher: "unterbrochen",
        nachher: bleibtOffen.length ? "weiter offen" : "vollstaendig",
        grund: clean(eintrag.grund) || null,
        details: { kaskade: eintrag.id, mitarbeiterId: maId, versuche: eintrag.versuche || 1,
          nachgeholt: fehlte, bleibtOffen } });
    } catch { /* la trace ne fait jamais échouer la reprise */ }
    return ergebnis;
  }, { jetzt, abklingzeit });
}

/* ============================================================
 *  15.10.2026 · LAUF 4, lot D3 — POURQUOI L'AVIS DE `urlaubStornieren` EST
 *  CONDITIONNEL, ET POURQUOI CE N'ÉTAIT PAS LUI QUI MANQUAIT.
 *
 *  La coordination a classé `2026-11-30|gf|passage|…urlaubStornieren` comme un
 *  défaut d'app de ce lot, et son raisonnement était bon : des six avis que M4
 *  n'avait pas vus partir, quatre partaient d'une BOUCLE — le monde du banc
 *  rempli, la boucle n'est plus vide et l'avis part — tandis que celui-ci part
 *  d'une CONDITION, `if (maId) await melde(…)`, qu'un monde plus riche ne
 *  change pas.
 *
 *  LA MESURE LE DÉMENT, ET C'EST ELLE QUI A RAISON. Le geste du drehbuch porte
 *  `maId: "m15"` : la condition était VRAIE depuis le premier jour. Rejoué sur
 *  l'arbre fusionné avec la chaîne entière de son jour (banc de M4,
 *  `m4-avis-les-six.test.js`, 674 gestes) :
 *
 *      NOTIFICATION = PASS · avis { an: "ma:m15", typ: "urlaub_storniert" }
 *      retour de la porte { tage: 1 }
 *
 *  CE QUI MANQUAIT ÉTAIT L'ANTRAG, PAS LE DESTINATAIRE. Sans entrée au
 *  registre `gebuchteAntraege` et sans demande de libération ouverte, la porte
 *  sort par sa garde du Gate Sweep ⑦ — « le même storno deux fois ne rend pas
 *  les jours deux fois » — en rendant `{ tage: 0, schon: true }`, AVANT tout
 *  `melde`. UN STORNO QUI NE DÉFAIT RIEN NE SONNE CHEZ PERSONNE, et c'est
 *  juste : la loi de la maison sur les avis conditionnels, écrite le même jour
 *  dans `fahrgemeinschaft/repository.js`, dit que l'avis va à celui qui doit
 *  agir — ici personne n'a à agir, puisque rien n'a bougé.
 *
 *  LA RAISON DE LA CONDITION, ÉCRITE PLUTÔT QUE SUPPOSÉE : l'adresse d'une
 *  cloche de cette porte est `"ma:" + maId` (fabrique `urlaubStorniertNotif`).
 *  Sans `maId`, elle serait `"ma:"` NU — et le module des avis a une phrase
 *  pour ça (`pruefeEmpfaenger`, notifications/repository.js:1344) : « une
 *  notification adressée à un destinataire qui n'existe pas ne lève aucune
 *  erreur : elle est simplement livrée à personne. C'est le pire cas, parce que
 *  tout paraît fonctionner. » La condition n'étouffe donc pas un avis : elle
 *  refuse d'en fabriquer un qui n'arriverait nulle part. Les DEUX chemins de
 *  cette porte la portent à l'identique (l.2560 et l.2631), et le banc
 *  `src/__tests__/lauf4/d3-24-rien-a-defaire-ne-sonne-pas.test.js` tient les
 *  quatre faits : monde plein → cloche, monde vide → ni jour ni cloche, le même
 *  `maId` des deux côtés, et la libération ouverte sans décompte qui se ferme
 *  EN SE DISANT.
 *
 *  ET UNE CHOSE QUI N'EST PAS DE L'APP, POUR QUE PERSONNE NE LA LUI METTE SUR
 *  LE DOS : le relevé de M4 compte `sansDestinataire: 7187` sur ce rejeu. Pile
 *  mesurée : ces 7 187 cris « ohne Empfänger » viennent de
 *  `scripts/v10/lauf4/banc/sandkasten.mjs:143`, qui REPOSE les avis d'un
 *  instantané en appelant `sendeAlle` — c'est l'instrument qui réémet des
 *  entrées sans adresse au moment de restaurer le monde, pas une porte qui
 *  émet. Aucun de ces cris ne nomme `urlaub_storniert`.
 *
 *  Le bloc est en bas du fichier parce que les fiches du Gate Sweep citent ce
 *  fichier à la ligne : une ligne de plus au milieu ferait mentir les
 *  citations sans rien changer au code.
 * ============================================================ */
