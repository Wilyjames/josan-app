# hotfix:meine_schritte_v2_1215 — « Meine Schritte » et Leitstand par profil, selon la répartition v2 (REPRISE, 15.12.2026)

**Clé** : `read_from["hotfix:meine_schritte_v2_1215"] = "an"`. Elle est AUS par défaut. C'est une clé client, **sans migration**.
Lot H3 de l'intégration du Planspiel (contrat `docs/planspiel-1215/INTEGRATION.md`, branche `reprise/planspiel-contrat-1215`).
Module pur : `src/modules/tagesbericht/meineSchritteV2.js` (`MS2_SCHALTER`, `ms2An`, `schrittProfile`, `profilSchritte`,
`profilTabelle`, `meineSchritteSicht`, `leitstandProfile`, `leitstandTitel`, `leitstandVerteilung`). Rendu :
`src/modules/tagesbericht/components/MeineSchritteV2.jsx`. Le module ne lève jamais d'erreur ; en cas d'erreur, il rend la
valeur d'aujourd'hui.

**Rückweg** : clé absente ou différente de `"an"` (« aus », « ein », « AN », carte illisible). Rien n'est rendu de plus et le
Leitstand garde les lignes du serveur : l'app est celle de 6346443653 à l'octet (banc ①).
**Affichage seul** : aucun routage ne change, aucune fonction serveur, aucune migration, rien n'est lu ni écrit de plus.

## Le constat

« Meine Schritte » et le Leitstand des Netzes comptaient les étapes par **fonction → Abteilung** (l'ancien rattachement du
catalogue 1204). Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker et Teamleiter n'y portaient aucune étape ; LN-Management
en portait trop (ses fonctions `tank_ln` et `rechnung_unterkunft` portent des étapes que la v2 a données à Kraftstoff et à
Unterkunft). La répartition en vigueur est la v2 : `src/modules/tagesbericht/profilVerteilungV2.json`
(clés `netz:profil_verteilung_1207` et `netz:profil_empfang_1206` « an » en prod).

## La règle de comptage (clé AN)

- Une étape de la v2 va à son `profil`, ou à chacun de ses `teile` (une étape à deux teile compte une fois pour chaque profil).
- Les 9 étapes que la v2 laisse où elles sont (`nicht_anwendbar` : 7 Lohn, 2 « vier Augen ») n'ont **aucun profil fixe** :
  le serveur les sert à la personne qui porte la fonction ce jour (`ueber_funktion`). Elles sont comptées **à part**, sur une
  ligne « 9 Schritte gehen an die Person, die die Funktion heute trägt (7 Lohn, 2 Vier-Augen) », et **jamais** dans le total
  d'un profil. Aucune Abteilung de fonction (catalogue 1204) n'est lue. Décision de cohérence avec O1, O8 et la prod (15.12).
- Une étape hors de la v2 (Ablauf plus récent) : même chose, sans profil fixe.
- La Geschäftsführung n'exécute aucune partie : elle voit la table de tous les profils et la ligne à part.

| Profil | avant (fonction → Abteilung) | après (v2) |
|---|---|---|
| Administrator | 26 Schritte / 23 Abläufe | 23 / 21 |
| Teamleiter | 0 / 0 | 4 / 3 |
| Einsatzleitung | 46 / 36 | 43 / 32 |
| Statistiker | 0 / 0 | 4 / 3 |
| Kraftstoff | 0 / 0 | **13 / 10** |
| Fuhrpark | 15 / 13 | 26 / 16 |
| Verwaltung | 38 / 26 | 36 / 25 |
| Lohnbuchhaltung | 17 / 13 | 15 / 13 |
| Materialwirtschaft | 17 / 10 | 17 / 8 |
| LN-Management | 47 / 24 | 23 / 10 |
| Projektmanager | 12 / 8 | 25 / 12 |
| Unterkunft | 0 / 0 | 18 / 10 |
| Fahrgemeinschaft | 0 / 0 | 4 / 4 |
| Qualitätsmanagement | 17 / 12 | 22 / 12 |
| ohne Abteilung | 16 / 8 | 0 / 0 |
| an die Person, die die Funktion heute trägt | — | 9 (7 Lohn, 2 Vier-Augen) |

251 étapes en tout (53 Abläufe) : 242 avec profil, 9 sans profil fixe. Les étapes à plusieurs teile comptent chez chacun de
leurs profils.

## Ce que fait la clé

1. **Mein digitaler Zwilling › « Meine Schritte »** (Fokus, D1, Premium, l'écran simple) : un bloc « Deine Schritte nach
   Profil » dit « Als Kraftstoff trägst du 13 Schritte in 10 Abläufen. Nach der Profil-Verteilung v2. », et « Abläufe zeigen »
   (aria-expanded) liste Ablauf · Schritt · titre (« (Teil) » pour une partie), puis « Nicht mitgezählt: 9 Schritte gehen an
   die Person, die die Funktion heute trägt (7 Lohn, 2 Vier-Augen). »
   Le bloc vient aussi quand la personne n'a aucune fonction ce jour. Profil sans étape (Mitarbeiter) : rien.
   Les étapes en cours, leurs gestes et les compteurs du Fokus ne changent pas.
2. **Leitstand des Netzes** : la liste « Abteilungen » devient « Profile (Verteilung v2) ». Les mêmes compteurs (laufend,
   verspätet, ohne Träger, wartet …) sont recomptés depuis les étapes en cours que le serveur rend (`netz.laeufe`), par profil ;
   une étape sans profil fixe va sur la ligne « Über die Funktion (wer sie heute trägt) ».
   Une liste fixe « Schritte je Profil (Verteilung v2) » dit ce que chaque profil porte au total. Ce que le serveur montre à
   chacun (son filtre) ne change pas.

## Fichiers touchés

- Nouveaux : `tagesbericht/meineSchritteV2.js`, `tagesbericht/components/MeineSchritteV2.jsx`.
- Existants, des lignes **complétées**, aucune ajoutée : `tagesbericht/components/MeinZwilling.jsx` (7),
  `tagesbericht/components/MeinZwillingFokus.jsx` (2 : la place `vorne`, sous la tête), `tagesbericht/netzLeitstand.js` (2),
  `tagesbericht/components/NetzLeitstand.jsx` (3) ; le banc `src/__tests__/audit-schirm-rendu.test.js` (1 : le nouvel écran
  dans la liste « ne peint rien hors ligne », avec sa raison). NetzCockpit.jsx, App.jsx et AssistentFrage.jsx ne changent pas.
  La paie n'est pas touchée et aucune donnée de paie n'est lue.
- Générés par leurs scripts : `zwillingRegler/messung/schalterManifest.json`, `zwillingRegler/leitstand/fichenIndex.json`.

## Bancs

`src/__tests__/meine-schritte-v2-1215/meine-schritte-v2-1215.test.jsx`, en UTC et en Europe/Berlin, carte de la prod du
15.12.2026, données inventées.

- ① Clé AUS (absente, « aus », « ein », « AN », illisible) : Mein Zwilling (4 variantes × 4 profils × avec/sans étape) et le
  Leitstand sont égaux, à l'octet, au relevé `fixtures/aus-6346443653.json` écrit par ce même fichier sur les fichiers de
  6346443653 (`MS2_DUMP`).
- Visuel : `meine-schritte-v2-1215-chromium.test.jsx` (390 / 1440, clair, AN / AUS ; captures dans
  `docs/captures/meine-schritte-v2-1215/` avec `MS2_BILDER`).
- ② Clé AN : la table du module = un contre-calcul refait à la main sur profilVerteilungV2.json = la table ci-dessus ; les 9
  nicht_anwendbar sans profil, comptées à part (7 + 2) et absentes de tout total ; l'écran AN moins le bloc ajouté = l'écran AUS ; le Leitstand recompté par profil.
