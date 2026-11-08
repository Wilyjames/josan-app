# DOKUMENTE-TETES — les listes lisent les têtes, pas le catalogue (LENTEUR point 6, D2)

Base : `a1f95e4a4`. Branche : `coord/dokumente-tetes`. Plage de migrations : 20261107110000-119999 (aucune prévue).

## 1. Constat (relevé du code, et non de la liste de LENTEUR.md)
La liste « 12 fichiers » de LENTEUR.md est en partie périmée : GfCockpit (Postfach), `ln/postfach.js` et `ln/menueQuellen.js`
lisent DÉJÀ les têtes depuis R3.4 (`postfachLage.js:96`, `:134`, `DOKUMENTE_KOEPFE_QK`). Ils ne citent `liste()` que dans des commentaires.

Le vrai coût : `listenLeser.js:31` ne donne les têtes QUE si `read_from["kvs:dokumente"] = tables`. La prod est en `kv`,
donc les 9 vues branchées sur `dokumenteListeAbfrage()` lisent le catalogue entier sous `DOKUMENTE_QK = ["dokumente"]`,
et le relisent à chaque écriture de document (`ablage.js:118`). `sGet` garde la valeur à version égale (`storage.js:425`), mais une écriture
fait monter la version : la valeur entière (1 445 859 o) est donc relue.

## 2. Les lecteurs du catalogue entier, et ce dont ils ont besoin
A. Relus à CHAQUE écriture de document (requête montée sous `["dokumente"]`) :
| # | lecteur | champs lus | têtes suffisent ? |
|---|---|---|---|
| 1 | `lib/dokument/listenLeser.js:34` (branche kv) → LnPostfach:175, LnwTab:164, ln/hooks:161, useLnDossiers:23, BaustellenPostfach:761, AkteAnsicht:189, MitteilungenZentrale:72, GlobalSearch:61, Zeiterfassung:1398 | tête seulement (postfachRechnen, abgeleiteteLnIndex, recherche) ; LnwTab : contenu de la grappe ouverte + quittance | oui, déjà prouvé sous `tables` (bancs `schalter/d2-leser-*`) ; LnwTab passe déjà par `useVolleDokumente` / `vollesDokument` |
| 2 | `modules/phasec/PhaseCSchirme.jsx:109` (écran ouvert) | liste : vorlage, anr, akte, baustelle, zeitraum, wurzel, version ; la fiche ouverte (`:184`) et sa chaîne (`:191`) : contenu | liste oui ; fiche ouverte + chaîne : `useVolleDokumente` (dokument_lesen) |

B. Lus à l'ouverture ou sur un geste (et non à chaque écriture) :
| 3 | `datencenter/repository.js:229` (veille du GfCockpit, `quellen`) | têtes (sammleDokumente, veille) | oui (déjà sous tables) |
| 4 | `lib/erfahrung/lesen.js:75` | têtes (faelleAusDokumenten) | oui (déjà sous tables) |
| 5 | `datencenter/nachweisPaketVorbereiten.js:73` | postfachRechnen = têtes | oui |
| 6 | `phasec/PhaseCSchirme.jsx:332` (geste « Checkliste mit Akte ») | vorlage, akte, baustelle, anr, zeitraum | oui |
| 7 | `ln/kastenNummern.js:105` (sGet direct, dupB) | lnUmnummerierung : `felder.lnNr` + id/sids | oui (`lnNr` ∈ KOPF_FELDER) |
| 8 | `lib/baustelleCascade.js:1163` | lnUmnummerierung | oui, mais le fichier est en vol (h2-bis) : NON TOUCHÉ |

C. Replis légitimes, gardés tels quels (ils ne lisent le catalogue que si la porte serveur tombe, ou en démo) :
`koepfe.js:95`, `maKatalog.js:115`, `unterwegs-sync.js:244`, `einDokument.js:50/54/127` (mode kv par conception), et App.jsx `maDokQ` (porte serveur d'abord).

Couverture des têtes : tout sauf `tabellen`, `felder` réduit à `anr / lnNr / baustelle`, trait des signatures → GIF 1×1.
Aucun lecteur A/B n'a besoin d'un autre champ : aucune migration n'est nécessaire.

## 3. Le geste proposé
- `listenLeser.koepfeAktiv` ne dépend plus de D2 : les têtes partout en mode équipe, avec le repli existant de `koepfe.js`
  (catalogue réduit si la porte manque, si elle refuse, en démo, en poste seul, ou si une écriture de documents de ce poste est en file).
- Le contenu (LnwTab, PhaseCSchirme : fiche ouverte et chaîne) passe par la porte `dokument_lesen` / `dokument_kette_lesen` aussi en mode kv.
  Le serveur y lit le KV sous le même droit, avec un repli catalogue si la porte tombe. Point à trancher : einDokument en kv lit aujourd'hui le catalogue.
- Lecteurs 2 à 7 → `dokumenteListeAbfrage()` / `dokumenteKoepfe()`.
- Écritures : inchangées (ablage.js) ; `speichern` refuse une tête (`kopfWache.js`). Aucune écriture de repli.
- Droits : la porte des têtes est `security invoker` sur `app_state` (même RLS que la lecture du KV). Un MA ne voit pas plus qu'avant
  (il ne lit pas la ligne, et il garde maKatalog). La garde médicale (verwaltung) n'est pas touchée.
- Fichiers en vol non touchés : storage.js, baustelleCascade.js, Zeiterfassung.jsx (h2-bis) ; App.jsx non touché.

## 4. Gain (sous un catalogue de la taille de la prod)
- Avant : 1 445 859 o par écriture de document, dès qu'une vue A est montée (une lecture, partagée par la clé), plus le delta des têtes.
- Après : le delta des têtes (`dokumente_koepfe_stand_seit`, la fiche touchée), et la fiche complète seulement pour la grappe ouverte de LnwTab ou de PhaseC.
- Le banc rouge mesurera les octets réels (compteur sur `window.storage.get("state:dokumente")` et sur les réponses RPC, monde PGlite, données inventées).

## État
- 06.11 — RENDU-plan, sans code (3f6f19423).
- 06.11 — Feu vert du coordinateur : einDokument passe par la porte serveur en kv, à trois conditions (a, b, c).
- 06.11 — LIVRÉ (code + bancs) :
  - CHANGEMENT DE CHEMIN : `listenLeser.koepfeAktiv` = tables, ou (mode équipe et pas de secours). En kv et en dual, les 9 vues lisent les têtes ;
    `volleLaden` et `vollesDokument` passent par `einDokument.lesen(id, { server: true })`, qui prend en kv le chemin de `tables`
    (la porte, puis le catalogue si elle tombe). dual est inchangé.
  - Secours (c) : `read_from["dokumente:koepfe"] = "aus"`, ce qui ramène kv et dual au catalogue sans redéploiement (cache de la carte : 5 min).
    Hors mode équipe : le catalogue, comme avant.
  - Lecteurs directs passés au listenLeser : nachweisPaketVorbereiten:73, PhaseCSchirme:332 (geste). datencenter/repository:229 et erfahrung/lesen:75
    suivent d'eux-mêmes (ils lisent `koepfeAktiv`).
  - NON fait : kastenNummern:105 (dupB). L'import paresseux du listenLeser fait dépasser son délai au banc `k4/duplikat-zwei-geraete-pglite`
    (deux appareils, resetModules). C'est un geste, et sGet rend la valeur gardée à version égale : il est laissé tel quel.
    PhaseCSchirme:109 (liste de l'écran ouvert) n'est pas fait non plus : ~10 gestes synchrones (`dokVon`, PDF, envoi) lisent le contenu.
    C'est un lot à part.
  - Bancs : `dokumente-tetes/dt-listen-koepfe.test.jsx` (rouge 8/14 sur la base, vert 13/13 ; 6 mutants tués),
    `dokumente-tetes/dt-droits-octets-pglite.test.js` (vert 5/5 ; mutant serveur tué : `dokument_lesen` sans `app_state_lesbar`).
  - Octets par écriture de document (PGlite, 527 fiches, ligne de 1 445 859 o) : avant 1 863 175 o (la ligne, telle qu'elle sort en JSON : 1 862 093,
    + le delta des têtes : 1 082) ; après 1 082 o ; 4 114 o si une grappe est ouverte (+ une fiche par dokument_lesen : 3 032).
  - Voisins : 72 fichiers, 1 063 tests verts. 1 rouge, déjà rouge sur la base : `k4/k4-plus-inventar`.
- 06.11 — VERDICT C.rel-doktet sur 5af90e8c1 : REJETÉ (1 Majeur). Corrigé :
  - Majeur : en kv, `server: true` lisait la porte même si une écriture de state:dokumente de ce poste attendait en file
    (fiche d'AVANT → quittance → saisie écrasée). `einDokument.mitServer` reste désormais sur le catalogue (la valeur en file) quand DOKUMENTE_KEY est en file
    (`dokumenteInFile`, la règle de koepfe.js:79). Au moindre doute : le catalogue.
  - Banc ③bis : rouge EXIT=1 (2 sur 16) → vert ; mutants M7, M8, M9 tués.
  - Mineurs : import de PhaseCSchirme mis sur sa propre ligne ; `schalter/d2-kopf-wache` ajouté aux voisins (73 fichiers, 1 073 verts ;
    1 rouge, déjà rouge sur la base : k4-plus-inventar).
- 06.11 — ACCEPTÉ par C.rel-doktet sur 4af39b082 (preuve 591000e37).
  Rebase sur la prod du train 23 (dcccbfb32) : branche neuve `coord/dokumente-tetes-t23`, par cherry-pick (sans conflit, sans force).
  - Delta après rebase : un banc pour le mineur Y3 (ausstehendeSchreibungen lève → le catalogue, 0 porte), mutant Y3 tué (EXIT=1).
  - storage.js a changé dans le train 23 (ajout de `wartetAufBestaetigung`) : la forme de `ausstehendeSchreibungen()` (`key`) est inchangée.
  - Bancs du lot + d2-kopf-wache + 71 voisins : 73 fichiers, 1 074 verts ; 1 rouge, aussi rouge sur dcccbfb32 : k4-plus-inventar. Lint EXIT=0. Aucun SQL.
