# Rapport T-C · V2 L5 Résilience (16.12.2026)

Branche `reprise/v2-t-c-1216`, partie de `origin/reprise/v2-socle-1216` puis avance rapide sur `origin/reprise/v2-r-a-1216` (4d7d1bfab1, kern de R-A : docs + `src/modules/v2/kern`, rien d'autre). Dossier `src/modules/v2/resilienz/`. Clé `concept:v2_resilienz_1216`, livrée AUS.

Lignes lues : 1800/1800 (concept, par tranches de 200), CONTRAT.md en entier (103 lignes), `docs/sync/SYNC-AUTRE-COMPTE.md` sur `origin/reprise/sync-autre-compte`, `docs/v2-1216/ADAPTATION.md` de R-A (ch. 08–09).


# Vague 2 (16.12) · L5 sur données réelles

Commit de code : `30f7f97e4e`. Base : ma branche vague 1, dans laquelle j'ai fusionné trois choses :
- `origin/reprise/v2-r-a-1216` @8865ff3eb3 (kern vague 2 : le kern lui-même est inchangé, R-A a ajouté `v2/zeit`) ;
- `origin/reprise/v2-r-c-1216` @fb183280b1 (moteur ressources) ;
- la correction de REPRISE `b4829f8781`, reprise par cherry-pick (`buero.js` avec `traegerAm` injecté, banc `keine-lohn`).

Je n'utilise aucune copie locale du kern.

## Périmètre (lecture intégrale)

| Fichiers | Pourquoi |
|---|---|
| `src/modules/v2/resilienz/**` (code, `lesen/`, `__tests__/`) | Mon lot |
| `src/modules/v2/ressourcen/{fahrzeug,betten,kernBruecke,zuteilung,index,buero}.js`, `src/modules/v2/ressourcen/lesen/*` | Moteur R-C branché, et ses lecteurs |
| `src/modules/v2/kern/{index,verdikt,vertrag,zeit}.js`, `kern/__tests__/reinheit.js` | Socle importé |
| `src/modules/v2/__tests__/keine-lohn.test.js` | Banc de REPRISE |
| `src/modules/tagesbericht/traegerAm.js` | Règle de suppléance, **injectée** et non importée |
| `scripts/v2-resilienz/bruchstellen-lesen.mjs`, `scripts/kollision/messung.mjs` (réutilisé), `scripts/reparatur/_rahmen.mjs` (modèle) | Lecteur prod |

Hors périmètre, et pourquoi :
- `src/modules/unterkunft/logic.js` (2395 lignes) : dépendance transitive de `ressourcen/betten.js`, qui appartient au périmètre de R-C. T-C ne l'importe pas directement.
- Les fichiers de migration : seuls les blocs `create table` des tables lues ont été lus (voir « Tables lues »).
- `ressourcen/material.js` : non branché par L5.
- La paie : exclue, jamais ouverte.

Sortie de `node scripts/lecture/registre-pruefen.mjs docs/v2-1216/rapports/registre-T-C.json <périmètre ci-dessus>` :

```
périmètre : 44 fichiers, 4082 lignes ; registre : 44 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## Ce qui change

| Point | Fait |
|---|---|
| **Moteur R-C branché** | `ruptur.js` rejoue `fahrzeugePruefen` (`v2/ressourcen/fahrzeug.js:93`) et `bettenPruefen` (`v2/ressourcen/betten.js:78`) sans la ressource retirée. L5 ne recalcule plus ces deux domaines. L'interface locale `ersatz.js` reste utilisée par `entfernen`, `einzelpunkte`, `reserve` et l'épreuve 9.4 (équipes de personnes avec prix). Raison : R-B n'expose pas d'affectation commune personnes + ressources avec un retrait `ohne`, et R-C ne traite pas les personnes. À remplacer quand une fonction de ce type existera. |
| **Rejeu de chaque retrait** | `bruchstellen()` (`ruptur.js`) rejoue le retrait de chaque véhicule, de chaque logement et de chaque titulaire (profil `haupt` de `tagesbericht_zuordnungen`). Pour chaque engagement touché : état avant et après, repli **indépendant**, dernier instant utile (`letzterMoment` avec les Fristen et les durées de préparation fournies ; sans durées : « vorlauf: nicht gemessen », décision au plus tard au début), engagements réaffectés. |
| **Points de rupture en données** | `rangliste` : rang, type, ref, touchés, sans repli, unité (Personenstunden / Personennächte / Aufgaben), heures, nuits, première décision. Tri : sans repli, puis heures, puis nombre touché, puis ref (stable). Destinée à l'écran futur, aucune UI. |
| **Repli à dépendance commune** | `modell.js gemeinsameAbhaengigkeit`. Quand on retire X, ce qui dépend de X (cascade `haengtAn`) **et** ce qui partage une dépendance avec X (même conducteur unique, même bailleur, même agence) est exclu de la recherche du repli. Ces ressources sont listées dans `nurAbhaengigerErsatz`, jamais comptées. La même règle s'applique aux relais de bureau (`abhaengig`). Corrigé aussi dans `entfernen` : en vague 1, un tel repli était compté avec `unabhaengig: false`. |
| **Bureau sans paie** | Correction de REPRISE reprise : `traegerAm` est injecté. Mon banc de pureté de vague 1 ne voyait pas la paie (l'aide de R-A ne cherche que supabase). C'était mon erreur. |
| **Lecteur en défaut corrigé** | `lesen/suchauftrag.js` importait `unterkunft/entscheidung.js` (supabase et paie). `suchLinks` et `suchFiche` sont maintenant **injectés** par l'appelant, comme dans `ressourcen/lesen/werkzeuge.js`. Le banc keine-lohn est vert pour tout `v2/resilienz`. |
| **Lecteur prod** | `scripts/v2-resilienz/bruchstellen-lesen.mjs`. 9 requêtes SELECT nommées, sans aucune colonne de nom, d'adresse, de téléphone, de courriel ni de plaque. `nurLesend` (de `scripts/kollision/messung.mjs`) est vérifié avant chaque envoi. Modes : `--abfragen`, `--lesen-aus` (une requête absente est un REFUS), `--ref` (API read only, jeton jamais imprimé). Sortie : agrégats seulement, refs hachées (`fnv64`). |

## Prod

**Prod nicht gelesen.** Deux raisons :
- le brief initial de T-C interdit la lecture en staging ou en prod ;
- aucun accès autorisé n'existe dans cette session ; je n'ai rien contourné et je n'ai pas consulté l'environnement.

Le lecteur est écrit et testé sur des données **inventées** de même forme (`__tests__/fixtures/prod-form-erfunden.json`, uuids fictifs). Résultat sur la fixture : 2 véhicules rejoués, 1 rupture unique ; 1 logement, 1 rupture ; 2 titulaires, 1 rupture ; 1 Schicht sans horaire comptée dans `fehlt`. Pour lire la prod, REPRISE lance `node scripts/v2-resilienz/bruchstellen-lesen.mjs --ref=prod --heute=<jour>` par sa voie read only, ou `--abfragen` puis `--lesen-aus`.

## Section → fichier → test

| § | Contenu | Fichier(s) | Test(s) |
|---|---|---|---|
| 8.3 Remplaçants indépendants | Retrait puis autre affectation complète, ressources secondaires comprises ; dépendance commune exclue | `fragilitaet.js` (entfernen), `ruptur.js`, `modell.js` (gemeinsameAbhaengigkeit, unbrauchbar) | `stoerung09.test.js` (9.4 ①, agence commune) ; `ruptur.test.js` (« un repli qui dépend de la même ressource… », logements « même bailleur », relais dépendant) |
| 8.3 Point unique de rupture | Retrait successif, classement | `fragilitaet.js` (einzelpunkte), `ruptur.js` (rangliste) | `stoerung09.test.js` (point unique) ; `ruptur.test.js` (classement en données) ; `bruchstellen-lesen.test.js` (agrégats) |
| 8.3 Réserve mobilisable | Après réservation de l'existant ; ressource commune | `fragilitaet.js` (reserve) | `stoerung09.test.js` (réserve 2 → 0) |
| 8.3 Marge de temps | Dernier instant moins maintenant | `letzterMoment.js`, `ruptur.js` (moment, fristMinute) | `letzterMoment.test.js` ; `ruptur.test.js` (FP-1 : marge 16 Std.) |
| 8.3 Capacité de suppléance | 4 listes, droits, capacité | `buero.js`, `ruptur.js` (bueroRejeu) | `buero.test.js` ; `ruptur.test.js` (titulaires) |
| 8.3 Effet d'une acquisition | Rejouer avec une ressource en plus | `ersatz.js` / `ruptur.js` (même monde plus une ressource) | `ruptur.test.js` (« avec un troisième véhicule indépendant, le repli est V-3 ») ; `stoerung09.test.js` (E-A2 sans dépendance = vrai repli) |
| 8.4 Options qui expirent | À rebours, parallèles, frist plus tôt, décision ≠ départ, Berlin, été/hiver | `letzterMoment.js`, `ruptur.js` | `letzterMoment.test.js` (20:15, 18:00, parallèles, R05) ; `ruptur.test.js` (Fristen été/hiver, nuits de 7 et 9 Std.) |
| (vague 1) 9.4, 11.2, 12.1, 7.4, 7.8 | Voir plus bas | — | `stoerung09.test.js`, `buero.test.js`, `betten-kosten.test.js` |

## Tests et build

- `TZ=UTC npx vitest run src/modules/v2/resilienz` : **86/86** ; `TZ=Europe/Berlin` : **86/86**.
- `TZ=UTC` et `TZ=Europe/Berlin npx vitest run src/modules/v2` (kern, l0, zeit, propagation, recette, ressources, resilienz, keine-lohn) : **324/324** chacun, 18 fichiers.
- `npx eslint src/modules/v2/resilienz scripts/v2-resilienz` : propre.
- Build avec adresses factices : vert, **137** assets. 0 occurrence du lot dans `dist`. L'hôte de prod y figure toujours **une fois**, via `src/supabase.js:41`, qui existait avant le lot. `App.jsx` : 22520 lignes.

## Tables lues (blocs `create table`, lecture seule)

| Table | Définition | Colonnes lues |
|---|---|---|
| `fahrzeuge` | `supabase/migrations/20260717200000_p3_fuhrpark_dateien.sql:124` | id, status, typ |
| `fahrzeug_zuordnungen` | même migration, `:155` | fahrzeug_id, mitarbeiter_id, von, bis |
| `schichten` | `20260717000002_tables_kern.sql:151` | id, baustelle_id, datum, von, bis, status |
| `schicht_zeilen` | `20260912140000_m1_planung_schichten_eigene_tabellen.sql` | schicht_id, mitarbeiter_id, mit_auto |
| `unterkuenfte` | `20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:106` | id, status, baustelle_id, plaetze |
| `unterkunft_belegungen` | même migration, `:170` | id, unterkunft_id, mitarbeiter_id, bett, von, bis |
| `tagesbericht_funktionen` | `20261124210000_tagesbericht_basis.sql:88` | id |
| `tagesbericht_zuordnungen` | même migration, `:113` | profil_id, funktion_id, art, gueltig_ab, gueltig_bis |
| `tagesbericht_fenster` | `20261125200000_tagesbericht_vertretung.sql:83` | profil_id, von, bis (jamais un motif) |

## Données manquantes (vague 2, en plus de la vague 1)

1. Places d'un véhicule : **aucune colonne** dans `fahrzeuge`. R-C les lit par l'outil `sitzplaetze`. Le lecteur T-C ne l'importe pas (chaîne impure) → « Plätze nicht gemessen ».
2. Permis : `fuehrerscheine` n'est pas lu par le script → « unbekannt » → les véhicules restent « zu bestätigen ».
3. `haengtAn` / `abhaengig` (conducteur unique, bailleur, agence, relais qui dépend d'un titulaire) : aucune source. Les ruptures par dépendance commune ne sortent donc qu'avec une donnée fournie.
4. Besoin de lit par nuit : aucune table. Le lecteur le déduit des Belegungen existantes : le retrait d'une maison mesure les nuits **déjà prouvées** qui tombent.
5. Tâches de bureau avec durée : aucune. Le lecteur rejoue des « Funktionstage » (chaque fonction, chaque jour ouvré) de durée inconnue → liste ③.
6. Durées de préparation et de trajet par engagement, et Fristen de devis ou de location : aucune source → « vorlauf: nicht gemessen ».
7. Le plan réel (`schichten` contre la lecture KV selon `read_from`) : à confirmer par REPRISE avant une lecture prod.

## Décisions (vague 2)

- **Prod non lue** : le brief initial l'interdit, et la vague 2 permet ce repli.
- **traegerAm absent du lecteur prod** : le script ne l'importe pas (sa chaîne atteint la paie). Il utilise une règle de suppléance **simplifiée**, signalée `regelBuero: "vereinfacht"`, sans fériés RP ni « Kann nicht ». Les résultats bureau restent donc à confirmer.
- **Unités séparées** : véhicules en Personenstunden (segment × taille de l'équipe), logements en Personennächte, bureau en tâches. Elles ne s'additionnent jamais dans le classement.
- **Retrait d'un logement** : le repli « capacité dans une autre maison » vaut toujours « zu bestätigen » (capacité ≠ preuve).
- `docs/LECTURE-INTEGRALE.md` et `scripts/lecture/registre-pruefen.mjs` sont récupérés de `reprise/lecture-integrale-1216` pour la preuve, **non commités** sur ma branche (ils appartiennent à REPRISE).

## Questions pour REPRISE / R-A / R-B / R-C

- **R-B** : une affectation commune personnes + ressources avec retrait (`ohne`, `fest`) permettrait de retirer `ersatz.js`.
- **R-C** : ajouter `haengtAn` (ou un champ équivalent) au contrat des véhicules et des maisons ?
- **REPRISE** : lancer le lecteur en read only sur la prod quand tu le décides, et confirmer la source du plan (`schichten` ou KV).

## Complément vague 2 (bus REPRISE f4601fe84e)

- `origin/reprise/v2-integration-1216` (@b4829f8781) est fusionnée dans ma branche (`c8c3a60ea0`), sans conflit. R-A et R-C y étaient déjà inclus. Le merge ne modifie aucun fichier de `resilienz`.
- `resilienz/buero.js` garde `traeger` injecté. `resilienz/lesen/suchauftrag.js` n'a plus **aucun** import (outils injectés).
- Résultats sur la base intégrée :
  - `TZ=UTC` et `TZ=Europe/Berlin npx vitest run src/modules/v2/resilienz` : **86/86** chacun ;
  - banc `keine-lohn` filtré sur `resilienz` : 13/13 verts ;
  - eslint propre ; build factice : 137 assets, 0 occurrence du lot ; App.jsx : 22520 lignes.
- `src/modules/v2` entier sur la base intégrée : 585/588. Les **3 échecs** sont tous dans le banc keine-lohn, sur `dossier/lesen/{index,projekte,wochenplan}.js` : ce n'est pas mon lot, je n'y touche pas. Le banc commun ne sera donc vert en entier que lorsque le lot `dossier` aura été corrigé.
- Planspiel : non touché.

---

# Vague 1 (16.12, matin)

## ADAPTATION

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| 8.3 Retirer un titulaire, chercher un remplaçant | Moteur au **serveur** : `verhalten/ersatzNachWirkung.js:33` (RPC `zwilling_ersatz_optionen` via `leitstand/laden.js`, donc supabase). Il classe trois remplaçants par charge, pour UNE case. Il ne connaît ni les ressources secondaires, ni l'équipe, ni le véhicule. | On ne l'importe pas : il est impur. Nouveau moteur pur sur copie, `ersatz.js:51 besteZuteilung`. Il travaille sur la forme du kern, avec équipe indivisible, retour sur les choix et ressources secondaires. **Interface locale** à remplacer par R-B et R-C dès que leurs branches existent (elles n'existaient pas : `git fetch` → « couldn't find remote ref »). |
| 8.3 Ressource commune (même véhicule, logement, qualification) | Aucune notion de dépendance commune. `leitstand/simulator.js:29` « Personal fällt aus » compte des personnes par fonction. | `eigenschaften.haengtAn` sur la Ressource. `modell.js:58 unbrauchbar` suit les dépendances de proche en proche, sans boucle, avec le chemin expliqué (« V-R → S1 »). |
| 8.3 Point unique de rupture | Aucun | `fragilitaet.js:105 einzelpunkte` retire successivement chaque ressource du plan, puis tente un repli. |
| 8.3 Réserve réellement mobilisable | `etape6/vorausblick.js` additionne des déficits par fonction (journées-personnes). | `fragilitaet.js:122 reserve` ajoute des postes simultanés au plan figé, un à la fois, jusqu'à l'échec. Une personne compte une fois. |
| 8.4 Derniers instants utiles | Aucun (ADAPTATION R-A ch. 08 : « Aucun »). | `letzterMoment.js:36` calcule à rebours en minutes absolues et affiche l'heure de Berlin avec `kern/zeit.js` (berlinTeile, berlinMinuten, schichtSegment). Aucune horloge lue : `jetzt` est passé en argument. |
| 11.2 Suppléance de bureau, 4 listes | Qui porte la fonction : `tagesbericht/traegerAm.js:174 traegerAm` (pur, jumeau du serveur `tagesbericht_traeger_am`). L'essai « Szenarien » (`reglerPremium/modell.js:173 ersatzVergleich`, `SzenarienPremium.jsx:22`) compte seulement des **lignes de catalogue sans destinataire**. | `buero.js:32 bueroAbwesenheit` **réutilise `traegerAm`**. L'absence est ajoutée comme `fenster` sur une copie du monde. La capacité vient des minutes disponibles fournies en entrée. Une ligne de catalogue ou une durée absente donne « unbekannt » ; aucune durée n'est tirée d'un nombre de règles (R29). |
| 7.4 / 12.1 Conducteur retiré → tous les passagers | `verhalten/fahrgemeinschaftZwilling.js:31` : conducteur sorti → « Gruppe neu zusammensetzen », les autres membres sont « zu informieren ». Sa chaîne (`fahrgemeinschaft/logic.js`) tire `@supabase/supabase-js` transitivement (vérifié avec `kern/__tests__/reinheit.js`, 233 fichiers). | Même règle, reprise sur la forme V2 : `mobilitaet.js:22 mitfahrerBetroffen`. Pas d'import (pureté). Ni nom ni km inventés. |
| 7.8 Lits nuit par nuit, retrait d'un lit | `unterkunft/logic.js:43 deckt` lit `bis` comme **inclus**. `hausKonflikte` (`:192`) et `bettKonflikte` (`:138`) **avertissent sans bloquer** (règle 15). | `betten.js:24 naechteDecken` applique la règle du concept (arrivée incluse, départ exclu, via `kern aufenthaltNaechte`). Le lecteur `lesen/unterkunft.js:10` convertit `bis` de l'app en `abreise = bis + 1`. La faisabilité « lits » détaillée reste à R-C : ceci est l'interface locale de L5. |
| Logement : lit manquant | `externeSuche` existe (`unterkunft/ukBedarf.js:110`), elle est éteinte. `suchLinks` et `suchFiche` existent (`unterkunft/entscheidung.js:772`, `:789`), mais `entscheidung.js` est impur (226 fichiers, dont supabase). | Le moteur produit `suchAuftrag` (`betten.js:72`) avec le verdict « zu_bestaetigen ». Le lecteur `lesen/suchauftrag.js:9` y ajoute les liens existants. externeSuche n'est jamais importée (vérifié par test). Josan ne réserve jamais. |
| R08 Retour, contrôle, transfert avant réemploi | Fuhrpark : `fuhrpark/logic.js:20 FAHRZEUG_STATUS` (verfuegbar, werkstatt, stillgelegt) et `:631` (panne). Aucune durée de retour. | `eigenschaften.nachlaufMin` prolonge l'occupation (`modell.js:45 belegtSegment`). Une panne se modélise par `verfuegbar: []`. Donnée de retour absente dans l'app : voir « Données manquantes ». |
| Coût après réservation | Prix renfort : `machbarkeit.js:716 auftrag.fremdPreise` (en mémoire). Lit : `unterkuenfte.kosten_monat` (`supabase/migrations/20260912190000_unterkunft_fahrgemeinschaft_tabellen.sql:116`) et `erfahrung.js:38 preisProNachtAus`. Location : rien. Frais d'annulation : rien. | `kosten.js:44 kostenNachBuchung` et `modell.js:74 preisVon` donnent un montant seulement si la source est citée (`{tabelle, spalte}` ou « Testdaten »). Sinon « nicht gemessen », jamais 0. Les prix du ch. 09 n'existent que dans `__tests__/_welt09.js`. |
| Clé déterministe d'opération | `autopilotRessourcen/planer.js:8` (schluessel = clientRequestId) | `teilErgebnis` (`anwendung.js:45`) liste `nichtWiederholen` : une ressource déjà obtenue n'est jamais redemandée. L'exécution réelle reste aux portes Autopilot (L7, hors lot). |

## Ce qui est fait

Moteurs PURS (import du kern R-A seulement, plus `tagesbericht/traegerAm.js` pour le bureau, chaîne pure de 14 fichiers vérifiée) :

| Fichier | Fonctions | Rôle |
|---|---|---|
| `modell.js` | `SCHALTER`, `passt`, `verfuegbarFuer`, `belegtSegment`, `stoertSich`, `unbrauchbar`, `preisVon`, `engagementsVon` | Forme du monde (Welt), dépendances communes, prix avec source |
| `ersatz.js` | `besteZuteilung`, `postenVon` | Affectation commune avec ou sans ressources. Protégés d'abord, puis le volume, puis le coût connu. Recherche exhaustive bornée, « abgebrochen » au-delà de la borne. Contrôle final par `kern zuteilungKonflikte`. |
| `fragilitaet.js` | `entfernen`, `einzelpunkte`, `reserve`, `exposition`, `engagementVerdikt` | Retrait : engagements touchés (direct et étendu), heures distinctes, repli sans déplacement puis repli avec déplacement (`umbau`), indépendance du repli, Verdikt kern (« bereit » rétrogradé si une source n'est pas lue) |
| `letzterMoment.js` | `letzterMoment`, `optionenNachDringlichkeit`, `uhrText` | Limite de décision, début physique, départ, marge |
| `buero.js` | `bueroAbwesenheit` | Les quatre listes plus la première échéance à risque |
| `betten.js` | `naechteDecken`, `suchAuftrag` | Nuitées-personnes, conflits de lit, annulations, capacité sans répartition nominative, retrait d'un lit |
| `mobilitaet.js` | `mitfahrerBetroffen` | Conducteur ou véhicule retiré |
| `anwendung.js` | `vorAnwendungPruefen`, `teilErgebnis`, `ablehnen` | Avant application (R15), dossier partiel (R17), refus de C |
| `kosten.js` | `betragLesen`, `summe`, `kostenNachBuchung` | Coût contre la décision initiale, coût évitable, mandat |

Lecteurs (`lesen/`, pas réexportés par `index.js`) : `suchauftrag.js` et `unterkunft.js`.

### Recettes couvertes (attendu = obtenu, données fictives)

| Recette | Attendu (concept) | Obtenu |
|---|---|---|
| 9.3 / R12 (base) | P0 320 €, P1 465 €, +145 € | 320, 465, 145 (Testdaten) |
| 9.4 ① E-A se retire | Nouvelle référence 400 € (S1 sur A, E-B sur B). P2 à 545 € = +145 € (contre +225 € à l'ancienne référence). P0 et P1 périmés. | 400, 545, +145, +225. P0/P1 : `fehlendeRessourcen` = [E-A]. Depuis P0 : S1 passe de B à A, `umbau` = B:E-B. |
| 9.4 ② V-L disparaît | P1 et P2 inapplicables, V-R reste à B, autre mobilité pour C | C non couvert, il manque « fahrzeug » ; V-R sur B ; A et B intacts |
| 9.4 ③ lit + équipement sur C | Exposition unique de 16 h. Le lit seul ne rend pas l'équipe prête. | 16 Std., gain de chaque levée isolée = 0, gain conjoint = 16 Std. |
| 9.4 ④ / R13 S1 indisponible | 720 € ; 865 € avec C | 720, 865 ; repli E-B en « zu_bestaetigen » |
| 9.4 ⑤ V-R indisponible | B non couvert jusqu'à preuve | `nicht_moeglich` : « B ist nicht gedeckt, bis eine andere Lösung belegt ist », fehlend = fahrzeug |
| 9.4 ⑥ C refusé | Seules les dépendances de C tombent, dépense signalée | A et B conservés ; Bett-C1, Bett-C2, R-C, S2 et V-L libérés ; V-L 90 € (Testdaten) signalé |
| 8.3 point unique | — | Ruptures uniques : R-A, R-B, V-A, V-R. S1 et E-A ont un repli. |
| 8.3 ressource commune | Une réserve de 2 ne résiste pas à la perte commune | Réserve 2 (X, Y) → 0 si V-X est retiré |
| 8.4 exemple | 22:00 − 30 − 75 → 20:15 ; renfort expirant à 18 h → décision à 18 h | 20:15 (départ 20:45) ; décision 18:00 (frist) ; marge 2 Std. à 16:00 |
| R05 | Minuit, heure d'été, heure d'hiver | Nuit dim.→lun. = 480 min ; 29.03 : 04:00 − 120 → 01:00 ; 25.10 : 03:00 − 90 → 02:30 (première occurrence) ; nuits de 420 et 540 min |
| R29 | Un titulaire, puis le profil complet | 1 absent : EL-2 reprend 3 tâches, 1 « unbekannt » (catalogue), 1 sans destinataire. Profil complet : V-1 (rang 1) reprend 2 tâches, 1 « unzureichend » (1,5 Std. nécessaires pour 1 Std.), 1 « unbekannt ». 10 lignes de catalogue → aucune durée. |
| R09 | Tous les passagers retrouvés, à confirmer | M1 et M2 ; nouveau conducteur M1, véhicule libre, « zu_bestaetigen » ; sans conducteur : « nicht_moeglich » |
| R15 | Actions dépendantes invalidées, A+B conservés | a2, a3, a4 invalidées ; a1 valable ; « Nichts wird auf der alten Version gebucht » |
| R17 | Dossier partiel, véhicule gardé, aucune double location | « teilweise » ; nichtWiederholen = [V-L] ; reprise « Anderes Bett suchen » ; repli « ab 320 €, Storno nicht gemessen » |
| R42 | 1 nuit sur 5 ; le séjour antérieur ne compte pas | 1/5, tâche de recherche 16.→20.12 ; 0 pour le séjour qui finit à l'arrivée |
| R43 | Aucun lit donné deux fois, annulation exclue, capacité ≠ preuve | 1 couverte, 1 conflit (H:X), b3 exclue, capacité sans nom = 1, « zu_bestaetigen » |
| R06 | 20 / 1 / 19 | 20 / 1 / 19 |
| R08 | Usage simultané refusé, retour/contrôle avant réemploi | Simultané : 1 seul engagement. 06:30 refusé, 07:00 admis (nachlauf 60) |
| R19 / R60 (coût après réservation) | 480 €, +15 €, mandat dépassé de 10 € ; repli 320 € / 410 € ; poursuivre 160 € / 70 € | Identique |

## Tests

- `TZ=UTC npx vitest run src/modules/v2/resilienz` : **59/59**.
- `TZ=Europe/Berlin npx vitest run src/modules/v2/resilienz` : **59/59**.
- Pureté (`__tests__/reinheit.test.js`, avec l'aide `kern/__tests__/reinheit.js` de R-A) : chaque moteur passe, sans supabase, réseau ni stockage, même transitivement. **Erreur de vague 1, corrigée par REPRISE (b4829f8781) :** cette aide ne détecte pas la paie, et `traegerAm.js` (comme `entscheidung.js`, importé par le lecteur suchauftrag) atteint `lib/lohnEinstellungenWirkung` par `tagesbericht/logic → lib/feiertageLand`. Voir la vague 2. Aucun moteur n'importe `lesen/` ni `externeSuche`. Aucun fichier hors du lot n'importe `v2/resilienz`. Aucun `.jsx`.

## Build

`VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x npm run build` : vert, **137 fichiers** sous `dist/assets` (≤ 140). Aucun fichier du lot dans `dist` (0 occurrence de « resilienz »). **Attention pour REPRISE :** `dist/assets/index-*.js` contient l'hôte de prod `uvtruhrykxkvjutbzkup.supabase.co`. Il vient de `src/supabase.js:41` (table `produktion`), du code **antérieur** à ce lot et non touché. Ce n'est pas causé par T-C, mais le critère « 0 hôte de prod dans dist » n'est pas vérifiable à 0 sur cette base. `dist` supprimé ensuite. `App.jsx` : 22520 lignes, intouché.

## Clé

`concept:v2_resilienz_1216` existe seulement comme constante (`modell.js:22 SCHALTER`). Aucun écran ne la lit ni n'importe le lot : clé AUS = app identique. **Non enregistrée dans `docs/schalter/`.** Les scripts générés modifient alors `fichenIndex.json` et `schalterManifest.json`, deux fichiers embarqués dans le bundle (1042 → 1043 clés) : l'app ne serait plus identique à l'octet. La fiche est rédigée et prête (annexe ci-dessous) ; REPRISE la pose quand l'écran sera validé.

## Données manquantes (aucune table créée, aucune migration)

1. Durée de retour, contrôle et transfert d'un véhicule ou d'un article avant réemploi (`nachlaufMin`) : rien dans `fuhrpark` ni dans `material`.
2. Dépendance commune (`haengtAn` : qui dépend de quel véhicule, logement ou qualification d'un autre) : aucune colonne. Le lien conducteur ↔ passagers existe seulement dans Fahrgemeinschaft.
3. Durées de préparation, de trajet et de validation par engagement (8.4) : aucune source. `letzterMoment` rend « Daten fehlen: Dauer von … ».
4. Fins de devis ou d'option (frist) d'un renfort ou d'une location : aucune table de devis ni de location.
5. Prix de location de véhicule et frais d'annulation : aucune colonne (→ « nicht gemessen »).
6. Durée de traitement des tâches de bureau et capacité journalière d'un relais (11.2) : seules des lignes de catalogue existent (→ « unbekannt »).
7. État « bestätigt » d'un renfort externe : seul `auftrag.fremdPreise` existe, sans confirmation.

## Décisions prises

- Kern de R-A disponible : avance rapide sur `reprise/v2-r-a-1216`, aucune copie `vertrag.local.js`, kern jamais modifié.
- R-B et R-C absents : solveur local `besteZuteilung`, avec la même entrée et la même sortie que le contrat, à remplacer par leurs fonctions.
- Repli en deux temps : d'abord sans toucher aux autres engagements. Sinon, rejeu complet du plan, et le déplacement nécessaire (`umbau`) est rendu explicite.
- Plusieurs Bedarfe peuvent porter le même `engagementId` (l'équipe de nuit et le lit de la nuit suivante, qui ont des segments différents) : l'engagement est leur union.
- Une ressource interne sans prix ne compte aucun surcoût. Une ressource `extern` sans prix sourcé donne « nicht gemessen ».
- `bestaetigt: false` donne toujours « zu_bestaetigen » (R14).
- Les week-ends et jours fériés RP suivent `traegerAm` : personne n'y est appelé.

## Questions pour REPRISE / R-A–R-D (sans attendre)

- **R-B / R-C** : exposez une fonction `besteZuteilung(welt, { engagements, geschuetzt, ohne, fest })` (ou un équivalent documenté) pour que L5 l'importe à la place de `ersatz.js`. `haengtAn` et `nachlaufMin` sont à reprendre dans `eigenschaften`, ou à remplacer par votre forme.
- **R-A** : faut-il `haengtAn` et `nachlaufMin` dans `kern/vertrag.js` ?
- **R-D** : la maquette doit montrer `umbau` (le repli qui déplace une autre affectation) et distinguer « Entscheidung bis » de « Losgehen / Abfahrt ».
- **REPRISE** : hôte de prod dans `dist` via `src/supabase.js` (préexistant), et enregistrement de la clé (fiche prête) au moment de l'écran.

## Annexe · fiche prête (`docs/schalter/concept-v2-resilienz-1216.md`, à poser par REPRISE)

```markdown
# Runbook · Schalter `concept:v2_resilienz_1216` — V2 L5 Resilienz (Ressource entfernen, letzte nützliche Zeitpunkte, Bürovertretung)

16.12.2026, T-C im Auftrag von REPRISE (Konzept V2, Kap. 8.3, 8.4, 9.4, 11.2, 12.1, 7.4, 7.8). **Geliefert AUS** — AUS = die App von reprise/v2-socle-1216, aufs Byte.

- Schlüssel: read_from["concept:v2_resilienz_1216"] = "an". Heute liest ihn KEIN Bildschirm: die Motoren unter `src/modules/v2/resilienz/` sind reine Funktionen, von keinem Bildschirm importiert. Keine Migration, kein Serveraufruf, kein Eintrag in ETAT-CIBLE.json.
- Rückweg: Schlüssel auf AUS — nichts zurückzuspielen (es wird nichts geschrieben).
- Was AN später ändert (erst nach Freigabe der Maquette R-D): Ressource entfernen → betroffene Engagements, unabhängiger Ersatz, Einzelpunkte, mobilisierbare Reserve; letzte nützliche Entscheidung und Abfahrt (Europe/Berlin); vier Listen der Bürovertretung; Kosten nach Buchung nur mit Preis aus der App, sonst „nicht gemessen“.
- Was AN NICHT ändert: nichts wird gebucht, gesendet oder in den Plan geschrieben. Josan bucht nie selbst; ein fehlendes Bett wird ein Suchauftrag (suchLinks / suchFiche), Urteil „zu bestätigen“. externeSuche bleibt aus. Lohn wird weder gelesen noch berührt.
- Bank: src/modules/v2/resilienz/__tests__/ (UTC und Europe/Berlin), inkl. Reinheitstest (kein supabase, auch nicht transitiv).
```

(Vague 1 livrée : V2 PRÊT T-C e351040c53.)

V2 PRÊT T-C vague 2 c8c3a60ea0
