# Audit A — le code répond-il au concept Zwilling 1213 ? (chapitres 1 à 8 et mission Z1, étapes 1 à 8)

Lu le 13.12.2026 sur `origin/z1/zwilling-fusion-1213` (eef50815e3, en prod), worktree `/dev/shm/z1tmp/audit-A`.
Concept : `origin/m3/zwilling-konzept-1213:docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md`, lignes 1 à 347. Mission : `AUFTRAG-Z1-1213.md`.
Aucun banc lancé. Rien modifié dans le dépôt.

Règle de lecture : « FAIT » seulement si le code le fait vraiment sous une clé allumée en prod. Une phrase affichée à l'écran
qui décrit une capacité n'est pas la capacité. « EN COURS (raccord 3/6/7) » : travail des agents qui tournent maintenant,
pas encore dans la fusion.

## Résumé

| statut | lignes |
|---|---|
| FAIT | 25 |
| PARTIEL | 130 |
| MANQUE | 48 |
| HORS-PORTÉE | 2 |
| EN COURS (raccord 3/6/7) | 12 |
| **total** | **217** |

En une phrase : la charpente est posée et allumée (catalogue en base, Vertretung, file serveur, chaîne de l'heure maillons 2 à 5,
Regler, autonomie, contrôle des Abläufe), mais le Zwilling **mesure et montre** plus qu'il ne **régule** : Soll surtout
« Startwert », Fristen enregistrées sans effet sur l'app, aucun exécuteur, la plupart des constats des assistants hors de
la file, et le « Zwilling dans chaque module » est le plus souvent une phrase du concept affichée dans la bande.

## Les MANQUE et PARTIEL, rangés par importance pour la propriétaire

1. **Les heures bloquées par une condition ne comptent que le passé.** `bedingungenMessen` lit les Schichten de
   `wocheMessen(..., { bis: heute })`, qui saute tous les jours à venir (`stundenKette.js` l.218). Or une condition
   (Nachweis qui expire lundi, TÜV, Unterkunft) bloque des heures FUTURES. Résultat : les heures bloquées sont presque
   toujours fausses ou absentes. Et la condition « System » n'a aucune règle (`regeln: []`) : elle s'affiche
   « in Ordnung » alors qu'elle n'est jamais mesurée (faux vert). — Correction : `stundenKette.js` (mesurer les conditions
   sur le plan des 4 semaines à venir, séparément de la chaîne passée), `StundenKette.jsx` (« nicht gemessen » pour une
   condition sans règle), règle « Konto/Recht fehlt » pour System ; clé `zwilling:stundenkette_1213` (sous-clé neuve
   `zwilling:bedingung_zukunft_1213` si l'on veut garder AUS = aujourd'hui).
2. **Les Fristen ne règlent rien dans l'app.** La table `zwilling_frist` (5 sortes, 3 portées) n'est lue que par le Regler
   lui-même (`zwilling_frist_wert`, appelée seulement dans `20261213090000_zwilling_regler.sql`). Les alertes, relances,
   avances (Nachweis 30 jours), seuils « veraltet » et délais d'étapes de l'app gardent leurs valeurs codées. Seules les
   Fristen d'étape ont un écran, et seulement par un scénario ; les portées projet/profil n'ont aucun écran. —
   Correction : faire lire `zwilling_frist_wert` par le moteur des Abläufe (`src/modules/tagesbericht/ablauf.js`, fonctions
   Netz), par `src/lib/entscheidungen.js` (avances et seuils des règles) et par les relances ; onglet « Fristen » dans
   `etape7/ReglerSeite.jsx` (5 sortes × 3 portées) ; clé neuve `zwilling:fristen_wirken_1213`.
3. **Le Soll n'est presque jamais déduit.** `sollJeGlieder` (`StundenKette.jsx` l.86-99) ne reçoit ni contrat, ni
   échéances, ni historique : la chaîne affiche Leitung, sinon Gesamt (maillons 5-7), sinon le Startwert. Pas de date, pas
   de valeur atteignable ; pas de proposition de resserrer un Soll tenu 4 semaines ni de signal « jamais atteint ». Le
   serveur accepte un Soll sur des maillons non mesurés (6, 7) et sur `gesamt`/`bedingung:*` sans contrôle de mesure
   fraîche ni de levier. — Correction : historique hebdomadaire de la chaîne (table additive `zwilling_kette_woche`,
   écrite une fois par semaine) → `historienSoll` ; Soll LV par projet (`src/modules/projekte/sollLvGruppen1212.js`) pour
   le rang 2 ; garde dans `zwilling_soll_setzen` ; clé `zwilling:stundenkette_1213` ou neuve `zwilling:soll_ableiten_1213`.
4. **Maillon 1 n'est pas le Soll LV, maillons 6 et 7 ne sont pas mesurés.** « Beauftragt » = toutes les Schichten du plan
   (`wocheMessen` l.226), pas les heures du Soll LV par projet et par fonction. « Validée » et « Bilan » restent
   « nicht gemessen ». L'écart général ne voit donc ni les heures commandées jamais planifiées, ni la validation, ni le
   bilan. — Correction : maillon 1 depuis le Soll LV (`sollLvGruppen1212.js`), maillon 6 depuis le statut de Freigabe du
   Zeitbefund (statut seul, aucune donnée de paie), maillon 7 depuis la consommation LV (`lvAlarmeTracker`) ; fichiers
   `stundenKette.js`, `stundenKetteLaden.js` ; clé neuve `zwilling:kette_voll_1213`.
5. **Aucun exécuteur : rien ne s'applique jamais seul, et il n'y a pas « une seule main ».** `zwilling_autonomie_darf`
   n'est appelée par personne ; les Aufträge de Josan, les Ketten, les Daueraufträge et les niveaux 0-3 du Netz gardent
   leurs propres échelles. — Correction : brancher `zwilling_autonomie_darf` dans `src/lib/assistent` (Aufträge),
   `src/lib/ketten/*`, et les fonctions Netz d'automatisation ; reprendre l'échelle 0-3 du Netz dans les niveaux ; clé
   neuve `zwilling:eine_hand_1213`.
6. **La plupart des assistants ne publient pas dans la file.** Seuls LN-Prüfscore et Postfach-Radar le font
   (`LnPruefPanel.jsx` l.75, `LnPostfach.jsx` l.235). Manquent : Plausibilität Kraftstoff, Fahrgemeinschaft, Unterkunft,
   Material, Statistik, Notation, Projektierung, et le Lohn-Prüfassistent (type d'anomalie et rôle seulement, exigé par la
   mission, écarté par Z1 comme « hors périmètre », `assistenten.js` l.7). — Correction : un `…Konstate` par assistant
   dans `src/modules/zwillingZustand/assistenten.js` + `useAssistentMelden` dans chaque module ; pour la paie, publier
   `{code, verantwortlich}` depuis `src/modules/lohn/pruefassistent.js` (aucun montant, aucune personne) ; clé
   `zwilling:ein_zustand_1213`.
7. **« Le Zwilling dans chaque module » est surtout une phrase affichée.** La bande (`ZwillingModulBand.jsx` l.127) montre
   pour chaque écran la phrase du chapitre 6 (`modulKarte.js`) et les faits de la file de cet écran. Les comportements
   eux-mêmes (confirmations à risque, constatation en lot, rapprochement Zeitbefund, montant Kraftstoff proposé, véhicule
   proposé, Mindestbestand prévu, lit payé vide, etc.) ne sont pas codés, mais la liste `docs/zwilling/MODULE-ETAPE5-1213.md`
   les marque « fait ». La propriétaire lit donc à l'écran des promesses. — Correction : retirer la phrase `satz` de la
   bande tant que le comportement n'existe pas (ou la marquer « geplant »), corriger la liste ; puis coder module par
   module dans l'ordre de la chaîne (Bestätigung, Durchführung, Zeitbefund d'abord) ; clé `zwilling:modul_band_1213`.
8. **Le catalogue ne distribue que 46 règles et 53 modèles d'Ablauf.** 1405 lignes sur 1535 n'ont aucun élément de code
   rattaché (`KATALOG-ABDECKUNG-1213.md`) : les régler à l'écran ne change rien. La fonction serveur unique
   `zwilling_verteilung` n'est appelée par aucun écran (seulement par un banc) ; le Kompass refait la règle en JavaScript ;
   le moteur des Abläufe (escalade, Relais, notifications du Netz) et « Meine Schritte » (`tagesbericht_mein_zwilling_lesen`)
   ne la lisent pas. La vérification « 15/15 profils = catalogue » porte sur ces lignes rattachées seulement. —
   Correction : dire à l'écran de réglage quelles lignes agissent ; rattacher notifications et Glocke au catalogue
   (`src/lib/notifications*`, fonctions Netz) ; clé `zwilling:katalog_verteilung_1213`.
9. **Le goulot ne commande pas, et les profils ne descendent pas du Soll général.** Le goulot est affiché (Engpass) mais
   ne change l'ordre de rien ; les objectifs de l'étape 4 sont les valeurs fixes du chapitre 11, sans lien au Soll général,
   sans « poids dans la boucle générale » ; l'écart d'un profil = 8 h estimées par fait. — Correction :
   `etape4/profilRegelkreis.js` (part du profil dans la Lücke de `ketteSumme`, tri des 3 actions par maillon goulot) ;
   clé `zwilling:profil_regelkreis_1213`.
10. **Propagation (ch. 13) incomplète.** Neuer Auftrag, Baustellenende, Aufnahme, Nachweis/TÜV/Führerschein (miroités
    depuis `state:ketten`) et LN abgelehnt partent ; **le changement de planning n'a aucun émetteur** (aucun appel
    `ereignisMelden("planaenderung")`). — Correction : émettre `planaenderung` à l'envoi du plan et au changement d'une
    Schicht (`PlanSendenKnopf.jsx`, Einsatztabelle) ; clé `zwilling:ein_zustand_1213`.
11. **Prévoir / détecter : LV et anomalies non montés.** `lvBisEnde` et `ungewoehnlich` existent
    (`etape6/vorausblick.js`) mais ne sont appelés nulle part ; l'observateur (enveloppe LV estimée dès le plan
    confirmé) n'existe pas ; aucune valeur de la chaîne n'est « geschätzt ». — Correction : `Vorausblick.jsx` + sources
    projets/verlauf (Lage), estimation maillon 5/7 marquée ; clé `zwilling:ablauf_kontrolle_1213`.
12. **Simulateur commun partiel.** Le Regler simule Fristen d'étape et Vertretung du bureau ; il ne reprend ni
    « Was wäre wenn » du plan, ni Machbarkeit, ni Szenarien Fahrgemeinschaft, ni « Einstellung testen » ; pas de cas durs
    sur les équipes (« trois Sipo malades ») ; pas d'effets croisés. — Correction : `zwilling_szenario_rechnen` (types
    `plan`, `ausfall_personal`), appel depuis les simulateurs existants ; clé `zwilling:regler_1213`.
13. **Sécurité des choix de la propriétaire.** `zwilling_katalog_setzen` laisse l'Administrator réécrire une ligne
    `herkunft = inhaberin` (eig). La marque « Vorschlag » n'est pas affichée (seules les lignes non-Vorschlag ont une
    marque, `VerteilungRegler.jsx` l.271). — Correction : refuser 42501 pour `master` sur une ligne `inhaberin` (ou
    demander confirmation), afficher « Vorschlag » ; clé `zwilling:katalog_verteilung_1213`.
14. **Étape 8 : seulement le chemin du Kompass.** La clé `zwilling:alt_rueckbau_1213` ne fait qu'une chose
    (`entscheidungen.js` l.1418-1424) ; les anciennes cartes de réglage et les trois autres mécanismes restent ; la clé n'a
    pas de fiche `docs/schalter/` (exigée par les règles) ; l'attente d'une semaine a été levée par la propriétaire (accord
    écrit, bus Z1 03:28Z). — Correction : fiche `docs/schalter/zwilling-alt-rueckbau-1213.md`, liste des anciennes cartes à
    retirer, annonce à la propriétaire.
15. **Contrôle du déroulé : Netz seulement.** `zwilling_ablauf_kontrolle` ne lit que les Abläufe `funktion_folge` ; les
    Ketten (Ersatz, Neuer Auftrag, Baustellenende, Aufnahme, Audit-Probe) ne sont pas comparées à leur modèle.
    — Correction : même fonction sur les autres `kette` de `state:ketten` ; clé `zwilling:ablauf_kontrolle_1213`.
16. **Moins urgent** : fil de l'objet sans personne ni projet ; tri par effet seulement dans la bande et l'aperçu (les
    listes des modules restent par date) ; « Warum? » = description statique de la règle sauf dans l'Ablauf-Kontrolle ;
    Josan lit la boucle mais ne lance pas de scénario ; fraîcheur absente du « Mein Regelkreis » ; drill-down jusqu'à
    profil et action absent ; temps mort non mesuré ; matrice du Regler sans objectifs par profil ; confirmation de lecture
    datée de trois passes en quatre minutes (peu crédible pour 838 lignes lues « lettre par lettre »).

## Le tableau

### Chapitre 1 — L'idée

| § | exigence (citée courte) | statut | preuve dans le code | écart précis |
|---|---|---|---|---|
| 1 | « inventaire de 1535 décisions … 91 lignes … choix de la propriétaire » | FAIT | `supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql` ② (insert depuis KATALOG, `herkunft = inhaberin` si eig) ; clé katalog_verteilung | — |
| 1 | « Rien de ce qui se fait hors de l'app n'est pris en compte » | FAIT | aucune intégration externe ajoutée ; Lexoffice seulement dans le libellé Kraftstoff (`profilRegelkreis.js` kraftstoff) | — |
| 1 | « régulateur : Soll, Ist, écart, agit … jusqu'à ce que l'écart disparaisse » | PARTIEL | `stundenKette.js` `ketteRechnen` ; `etape7` | mesure et écart oui ; aucune action déclenchée par l'écart, aucun exécuteur |
| 1 | « Une seule boucle générale … de la commande jusqu'au bilan » | PARTIEL | `components/StundenKette.jsx` (Lage chefin/master) | maillon 1 ≠ commande LV ; 6 et 7 non mesurés |
| 1 | « Chaque profil tient un maillon : objectifs en descendent, écarts y remontent » | PARTIEL | `etape4/profilRegelkreis.js` `PROFIL_REGELKREISE` | maillon nommé ; objectifs fixes (ch. 11), ne descendent pas du Soll général ; écarts non remontés dans la chaîne |
| 1 | « Le Soll et l'Ist se déduisent seuls » | PARTIEL | `sollAbleiten`, `wocheMessen` | Ist 2-5 oui ; Soll = Startwert faute de sources 2, 3, 5 |
| 1 | « présent dans chaque module … douze capacités » | PARTIEL | `etape5/ZwillingModulBand.jsx` monté `App.jsx` l.5683 | bande Dispo seulement ; capacités voir ch. 5 |
| 1 | « Tout ce qui est déjà smart … devient un organe … relié » | PARTIEL | `zwillingZustand/assistenten.js` | 2 assistants LN publient ; les autres non |
| 1 | « Chaque décision arrive aux bons profils, par une règle unique et lisible » | PARTIEL | `entscheidungen.js` `entscheidungenNachKatalog` ; `zwilling_katalog_stand` | 46 règles + 53 modèles ; 1405 lignes sans effet ; notifications/Netz hors catalogue |
| 1 | « Tous les modules sont branchés : chacun mesure … et agit » | PARTIEL | file de décisions + bande | aucun module n'agit pour le Zwilling |
| 1 | « Un changement … se propage partout … au même instant » | PARTIEL | `zwilling_ereignisse_spiegeln`, `zustandBeobachten` (≤ 1/min) | Planänderung sans émetteur ; délais de minutes |
| 1 | « Le réglage tient sur une page : objectif → tous les paramètres » | PARTIEL | `etape7/ReglerSeite.jsx` | paramètres = Fristen d'étape seulement ; maillons de la chaîne sans paramètres |

### Chapitre 2 — Le Regelkreis

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 2 | Soll « Fixé sur la page Regler, par boucle » | PARTIEL | `ReglerSeite.jsx` Ziele + `KettenZiele.jsx` (maillons 2-7) | pas de Soll par condition ni par profil au Regler |
| 2 | Ist « Calculée depuis les données des modules » | PARTIEL | `wocheMessen` | maillons 2-5 et faits du Kompass seulement |
| 2 | Écart « avec sa tendance et sa prévision … feu vert, orange, rouge » | PARTIEL | `StundenKette.jsx` pilule Lücke (`data-ton="gefahr"`) | ni tendance ni prévision de l'écart ; pas de vert/orange |
| 2 | Régulateur « Classe les écarts et calcule les options » | PARTIEL | tri `profilRegelkreis` ; options `etape5/impakt.js` `nachWirkung` | options pour 3 formulaires seulement |
| 2 | Actionneurs « Les 1535 décisions et actions du catalogue » | PARTIEL | `zwilling_katalog`, `zwilling_autonomie` | catalogue lu pour distribuer et noter le niveau ; aucune action exécutée par lui |
| 2 | Perturbations : « Krankmeldung, Sperrpause, panne, Nachweis qui expire » | PARTIEL | `zwilling_ereignisse_spiegeln` (nachweis_ablauf, TÜV, Führerschein) | Sperrpause et panne non suivies |
| 2 | Perturbation Krankmeldung / Anticipation « Un arrêt maladie déclenche le remplacement » | HORS-PORTÉE | `20261213050000_zwilling_ein_zustand.sql` ③c `if false` ; commit ce8e09b561 | donnée de santé : règles, « Clés … refusées par la propriétaire … `rechte:gesundheit_lesen_katalog_1122` » |
| 2 | Observateur « enveloppe LV … estimée dès le plan confirmé » | MANQUE | `etape6/vorausblick.js` `lvBisEnde` jamais appelé | aucune estimation dans la chaîne |
| 2 | « Pas d'objectif sans mesure fraîche : … refusé à la saisie » | MANQUE | `zwilling_soll_setzen` accepte `glied:6`, `glied:7`, `gesamt`, `bedingung:*` | aucun contrôle de mesure |
| 2 | « Pas d'objectif sans levier : relié à au moins une action du catalogue » | MANQUE | `zwilling_soll`, `zwilling_regler_soll` sans lien catalogue | — |
| 2 | « Le temps mort est mesuré … pour chaque boucle » | MANQUE | rien | — |
| 2 | « Le goulot commande : … protégé en premier » | PARTIEL | `ketteRechnen` → `engpass` affiché | n'agit sur aucune priorité |

### Chapitre 3 — La boucle générale

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 3 | Soll général « Chaque heure commandée est planifiée … » fixé tout en haut | PARTIEL | `zwilling_soll` ziel `gesamt` ; `sollJeGlieder` l.95 | utilisé pour maillons 5-7 seulement ; non descendu aux conditions et profils |
| 3 | Maillon 1 « Heures du Soll LV, par projet et par fonction » (Projektmanager) | PARTIEL | `wocheMessen` add(1) = toutes les Schichten du plan | pas le Soll LV, pas par fonction ; besoin sans personne non compté |
| 3 | Maillon 2 « Heures posées dans le Wochenplan » | FAIT | `wocheMessen` `geplanteSchicht` ; clé stundenkette | — |
| 3 | Maillon 3 « Schichten confirmées » | FAIT | `wocheMessen` `!e.unbestaetigt` | — |
| 3 | Maillon 4 « constatées durchgeführt » (Einsatzleitung, Sakra) | PARTIEL | `wocheMessen` `durchgefuehrt` | non mesuré si la Durchführung n'est pas lue ; Sakra absent de `GLIEDER` |
| 3 | Maillon 5 « LN signé, libéré, envoyé, Rücklauf contrôlé » | PARTIEL | `LN_BELEGT` (akzeptiert, unterschrieben, abgeleitet) | libéré / envoyé / Rücklauf non distingués |
| 3 | Maillon 6 « Ist-Zeit libérée, mois clos » | MANQUE | `GLIEDER` nr 6 → null | « nicht gemessen » ; statut de Freigabe utilisable sans paie |
| 3 | Maillon 7 « Consommation de l'enveloppe LV, Wirtschaftlichkeit » | MANQUE | null | — |
| 3 | « Le bilan referme la boucle : … Nachtrag … corrige la planification » | MANQUE | rien | — |
| 3 | « Une condition rouge … écart … compté en heures bloquées » | PARTIEL | `bedingungenMessen` | jours passés seulement (`bis: heute`) |
| 3 | Condition Personne en règle (Verwaltung) | PARTIEL | règles `pflicht_vor_einsatz`, `nachweis_laeuft_ab`, `ma_nicht_planbar` | heures futures jamais comptées |
| 3 | Condition Personne instruite (QM) | PARTIEL | `einweisung_fehlt` | idem |
| 3 | Condition Véhicule et conducteur (Fuhrpark) | PARTIEL | `fahrzeug_tuev_laeuft_ab`, `fuehrerschein_laeuft_ab`, `fahrzeug_bedarf` | idem ; « Schichten desservies par ce véhicule » non reliées |
| 3 | Condition Trajet (Fahrgemeinschaft) | PARTIEL | `fahrt_nach_planaenderung` | idem |
| 3 | Condition Logement (Unterkunft) | PARTIEL | `unterkunft_fehlt` | idem |
| 3 | Condition Matériel | PARTIEL | `material_nicht_bereit`, … | idem |
| 3 | Condition Carburant « Tankgeld-Anfrage bloquée pour un trajet planifié » | PARTIEL | `stunden: false` | toujours en Fälle, même l'Anfrage liée à un trajet |
| 3 | Condition Système (Administrator) | MANQUE | `BEDINGUNGEN` system `regeln: []` | affichée « in Ordnung » sans mesure (faux vert) |
| 3 | « Le Soll descend … de chaque maillon et de chaque condition » | PARTIEL | `sollJeGlieder` | conditions sans Soll |
| 3 | « L'écart remonte dans une seule unité » | PARTIEL | heures (chaîne), 8 h estimées (étape 4) | deux calculs d'heures différents |
| 3 | « écart général = somme des pertes … sans double compte » | FAIT | `ketteRechnen` (somme télescopique) ; banc `stundenkette-1213.test.js` | — |
| 3 | « On descend d'un clic : écart général, maillon, projet, profil, action » | PARTIEL | `StundenKette.jsx` détail « Verlust je Baustelle » | s'arrête au chantier |
| 3 | « Le maillon le plus faible fixe la priorité de tous les profils » | MANQUE | `profilRegelkreis` trie par heures estimées | goulot ignoré |
| 3 | « Chaque action du catalogue porte ses effets sur les autres maillons » | MANQUE | rien | — |
| 3 | « trois actions du jour … triées par heures débloquées pour toute la chaîne » | PARTIEL | `profilRegelkreis` `aktionen` (≤ 3) | 8 h par fait, pas l'effet sur la chaîne |
| 3 | « Ce qui ne se traduit pas en heures … sa propre unité » | FAIT | `bedingungenMessen` `einheit: "Fälle"` | — |

### Chapitre 4 — Soll et Ist sans saisie

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 4 | « La boucle ne doit jamais attendre qu'on la paramètre » | FAIT | Startwerte `STARTWERTE` ; mesure sans saisie | — |
| 4 | Ist calculé depuis « plan, confirmation, Durchführung, LN, Ist-Zeit, documents, véhicules, logements » | PARTIEL | `wocheMessen`, faits du Kompass | pas d'Ist-Zeit ; documents/véhicules/logements seulement comme faits |
| 4 | « estimation, marquée estimé, remplacée par la mesure » | PARTIEL | `profilRegelkreis.stundenVon` (`geschaetzt`) | aucune estimation d'observateur ; chaîne jamais « geschätzt » |
| 4 | « Chaque Ist montre sa fraîcheur et sa source … trop vieux affiché tel » | PARTIEL | `frische`, `frischeText` (chaîne) | `veraltet` calculé mais non affiché comme tel ; Regelkreis sans fraîcheur |
| 4 | Six sources du Soll dans l'ordre | PARTIEL | `SOLL_QUELLEN`, `sollAbleiten` | rangs 2, 3, 5 jamais fournis (`StundenKette.jsx` l.86-99) |
| 4 | Rang 2 « Le contrat … Soll LV, dates, Versandtermin » | MANQUE | — | — |
| 4 | Rang 3 « échéances … Nachweis, TÜV, Fristen, Monatsabschluss » | MANQUE | — | — |
| 4 | Rang 4 « Soll général descendu au maillon » | PARTIEL | `gesamt` pour maillons ≥ 5 | pas de dérivation (« 97 % confirmées deux jours avant ») |
| 4 | Rang 5 « médiane des quatre meilleures semaines sur douze » | PARTIEL | `historienSoll` (non appelée) ; SQL `zwilling_regler_ziel` (Abläufe) | pas branché sur la chaîne |
| 4 | Rang 6 « valeur de départ du concept » | FAIT | `STARTWERTE` | — |
| 4 | « Chaque Soll affiche son origine, sa date et la valeur atteignable » | PARTIEL | origine : `StundenKette.jsx` détail ; atteignable : Regler Abläufe | date et atteignable absents sur la chaîne |
| 4 | « La Leitung confirme ou remplace un Soll déduit en un geste » | FAIT | `zwilling_soll_setzen` ; boutons Übernehmen / Ersetzen / Abgeleiteten Wert | — |
| 4 | « propose de resserrer un Soll tenu quatre semaines … signale un Soll jamais atteint » | MANQUE | rien | — |
| 4 | « Un Soll déduit de l'historique … vise le meilleur niveau » | PARTIEL | `historienSoll` correcte | non utilisée pour la chaîne |
| 4 | « Aucun délai n'est figé dans le code » | MANQUE | `zwilling_frist` lue seulement par le Regler | délais de l'app inchangés |
| 4 | Cinq sortes de Frist et leur lieu de réglage | PARTIEL | `zwilling_frist.art` (5) ; UI : Fristen d'étape via scénario | 4 sortes sans écran ni effet |
| 4 | « Trois portées … la plus précise l'emporte » | PARTIEL | `zwilling_frist_wert` | aucun écran pour projet/profil |
| 4 | « montre son effet rejoué sur les quatre dernières semaines : alertes … chaîne » | PARTIEL | `zwilling_ablauf_rejeu` (28 j) | étapes en retard seulement ; ni alertes ni chaîne |
| 4 | « Chaque Frist garde son origine … et l'historique » | FAIT | `zwilling_frist.herkunft`, `zwilling_regler_verlauf` | — |
| 4 | « échéances d'un document ne se règlent pas : c'est l'avance de l'alerte » | PARTIEL | sorte `vorwarnung` | sans effet sur les alertes |

### Chapitre 5 — Douze capacités, six gestes

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 5 | 1 Voir « Un seul état vivant … le même pour tous » | PARTIEL | `entscheidungenMitZustand` + `zwilling_fakten_lesen` | file locale + file serveur mélangées, pas une seule file |
| 5 | 2 Comprendre « Remonte la chaîne des causes » | PARTIEL | `etape5/gesten.js` `warumKette` ; `ursachen` d'Ablauf-Kontrolle | chaîne réelle seulement pour les Abläufe |
| 5 | 3 Contrôler le déroulé | PARTIEL | `zwilling_ablauf_kontrolle` | Abläufe du Netz seulement, pas les Ketten |
| 5 | 4 Prévoir « couverture 4 semaines, enveloppe LV, Nachweise » | PARTIEL | `Vorausblick.jsx` | LV non monté |
| 5 | 5 Détecter l'anormal « Tankbeleg … heures qui contredisent le plan » | MANQUE | `ungewoehnlich` jamais appelé | — |
| 5 | 6 Recommander « meilleure action … 64 heures débloquées » | PARTIEL | bande : meilleure action de la file | heures absentes des faits |
| 5 | 7 Simuler « effet avant d'enregistrer … cas durs » | PARTIEL | `ImpaktVorschau.jsx` (3 formulaires) ; `zwilling_szenario_rechnen` | pas de cas durs sur les équipes |
| 5 | 8 Optimiser « meilleure variante parmi toutes » | EN COURS (raccord 3) | — | — |
| 5 | 9 Agir « selon le niveau d'autonomie » | MANQUE | `zwilling_autonomie_darf` sans appelant | — |
| 5 | 10 Rejouer et prouver « ce qui était connu, par qui, quand » | PARTIEL | journaux `zwilling_*_verlauf`, Verlauf existant | pas de reconstitution d'une semaine |
| 5 | 11 Apprendre « corrige ses seuils … leçons » | PARTIEL | leçons lues dans l'aperçu (5b) | seuils jamais corrigés ; Machbarkeit/Ketten EN COURS (raccord 6) |
| 5 | 12 Répondre et former « Frage an Josan ; Vertretung s'exerce » | PARTIEL | `josan:wissen_voll_1213` (`gruppe-zwilling.js`) ; scénario `training` | entraînement sur la semaine passée absent |
| 5 | Geste : bande Zwilling en tête « état, prévision, meilleure action » | PARTIEL | `ZwillingModulBand.jsx` | pas de prévision ; terrain EN COURS (raccord 7) |
| 5 | Geste : aperçu d'impact « qui, combien d'heures, quelles conditions » | PARTIEL | `ImpaktVorschau.jsx` sur Bestätigung, Tausch, Plan senden | Schicht besetzen et Urlaub EN COURS (raccord 7) ; Durchführung, Unterkunft, Fahrgemeinschaft, SchichtDetail manquent |
| 5 | Geste : « toute liste se range par heures en jeu » | PARTIEL | `nachEffekt` (bande) | listes des modules inchangées ; faits sans heures |
| 5 | Geste : « Pourquoi ? sur chaque alerte … jusqu'au premier événement » | PARTIEL | `warumKette` | description de la règle, pas les événements réels |
| 5 | Geste : « Et si ? depuis n'importe quel écran » | PARTIEL | `modulKarte.js` `simulator` (plan, netz) | quelques écrans ; renvoie au simulateur du module |
| 5 | Geste : « fil de l'objet : personne, Schicht, projet » | PARTIEL | Verbunden pour Schicht / Baustelle | jamais une personne ; pas de projet |
| 5 | Maquette « bande sur une demande d'Urlaub … trois options » | EN COURS (raccord 7) | — | — |

### Chapitre 6 — Le Zwilling dans chaque module

(« bande » = la bande générique de l'étape 5 : faits de la file de cet écran + phrase du concept. Elle ne suffit pas à
faire « FAIT ».)

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 6 | Einsatzsteuerung : impact avant chaque changement, couverture 4 semaines, remplaçants classés, plan pour nouveau chantier | PARTIEL | Plan senden (5b) ; Vorausblick dans la Lage | impact Schicht besetzen EN COURS (raccord 7) ; remplaçants EN COURS (raccord 3) ; proposition de plan non reliée |
| 6 | Bestätigung : confirmations à risque d'après les habitudes, relance au bon moment, signal avant lundi | MANQUE | bande + aperçu Rückmeldung | aucun calcul de risque |
| 6 | Durchführung : seulement les contradictions, constatation en lot | MANQUE | bande | — |
| 6 | Abwesenheit : heures touchées, couverture, options | EN COURS (raccord 7) | calcul `freigabeImpakt` prêt, non posé | — |
| 6 | Abwesenheit : « Une Krankmeldung lance la chaîne de remplacement » (dans la boucle) | HORS-PORTÉE | `if false` ③c | santé, clé `rechte:gesundheit_lesen_katalog_1122` refusée |
| 6 | Abwesenheit : prévision des absences | MANQUE | — | — |
| 6 | Anträge : Tausch vérifié (qualification, Einweisung, effets) ; Vorschuss aux bons profils | PARTIEL | aperçu Tausch (file avant/après) ; catalogue | qualification/Einweisung non vérifiées dans l'aperçu |
| 6 | Zeitbefund : rapproche plan, check-in, LN, heures ; Freigabe proposée | MANQUE | bande | — |
| 6 | Dispoteam : message → tâche liée ; tri par heures | MANQUE | bande | — |
| 6 | Terrain Heute / Mein Zwilling : propre chaîne, une prochaine action | EN COURS (raccord 7) | aucune bande terrain | — |
| 6 | Einreichen : qui traite, suite ; bureau reçoit l'impact calculé | MANQUE | — | (Krank/Unfall : santé, hors portée) |
| 6 | Profil, Nachweise : prévenu avec les Schichten qu'il perdrait | MANQUE | côté bureau seulement (Vorausblick) | — |
| 6 | Kraftstoff-Anfrage : montant proposé d'après le trajet | MANQUE | — | — |
| 6 | Fahrgemeinschaft terrain : « Kann nicht mitfahren » recompose | PARTIEL | brique existante `maHeute/components/SchichtFahrgemeinschaft.jsx` | non reliée à la file / au Zwilling |
| 6 | Checkliste, Unterweisung, Aushang → condition rouge au bureau | PARTIEL | règles `anforderung_ueberfaellig_checkliste/anschlaege` | pas dans les 8 conditions de la chaîne |
| 6 | Arbeitsunfall, Bautagebuch : alarme directe ; Behinderung → projet | PARTIEL | Arbeitsunfall : santé (hors portée) | Behinderung → Nachtrag non relié |
| 6 | Abläufe, Ketten : comparés au modèle, goulot par titulaire, Vertretung proposée | PARTIEL | `zwilling_ablauf_kontrolle` | Netz seulement ; pas de goulot par titulaire ; Vertretung signalée, pas proposée |
| 6 | Koordination, Todo : tâches nées d'un écart, liées, proposées à la clôture | MANQUE | bande | — |
| 6 | Tagesbericht prérempli ; objectifs du jour depuis la boucle | MANQUE | — | — |
| 6 | LN : préparé, contrôle avant envoi, Rücklauf prévu | PARTIEL | LN-Prüfscore publie dans la file | pas de préparation ni de prévision nouvelles |
| 6 | Projekte : enveloppe LV jusqu'à la fin, Nachtrag à temps, fonction hors LV au planning | MANQUE | `lvBisEnde` non monté | — |
| 6 | Projektierung : Sicherungsplan → besoin → pré-planification | MANQUE | — | — |
| 6 | Abschluss : ce qui empêche de clore, par titulaire, date prévue | MANQUE | — | — |
| 6 | Anschläge : qui n'a pas lu, Schichten en risque | PARTIEL | règle `anforderung_ueberfaellig_anschlaege` | Schichten en risque non calculées |
| 6 | Kraftstoff : Tankbeleg rapproché du trajet, anomalies, envoi Lexoffice en lot | PARTIEL | brique `kraftstoff/plausibilitaet.js` existante | non reliée à la file |
| 6 | Lohn : uniquement l'avancement, aucun calcul | FAIT | bande `schutz: "lohn"` (`modulKarte.js`) | — |
| 6 | Statistik : Wirtschaftlichkeit mesurée et prévue, Kosten-Zuordnung proposée | MANQUE | bande | — |
| 6 | Fuhrpark : véhicule proposé, TÜV/Führerschein contre Schichten futures, Schaden recompose | PARTIEL | règles TÜV/Führerschein ; nachweis_ablauf | proposition et recomposition absentes |
| 6 | Fahrgemeinschaft : groupes recalculés à chaque changement | MANQUE | pas d'événement Planänderung | — |
| 6 | Material : besoin depuis plan et Projektierung, Mindestbestand prévu, retours à la fin | PARTIEL | règles `bestand_niedrig`, `material_rueckgabe_ueberfaellig` | besoin et prévision absents |
| 6 | Unterkunft : comparaison Unterkunft/Tankgeld, réservations suivent le plan, lit payé vide | PARTIEL | brique `unterkunft/entscheidung.js` existante | lit vide et suivi du plan absents |
| 6 | Verwaltung : Nachweise vs plan futur ; Eintritt → accueil ; Austritt → Schichten à réaffecter | PARTIEL | Vorausblick ; chaîne Aufnahme miroitée | Austritt absent |
| 6 | Datencenter : document reçu → objet, ferme la demande | MANQUE | — | — |
| 6 | Audit, Kontrollen : NK reliée à la cause, efficacité mesurée, contrôles au risque | PARTIEL | règles `nk_*` (Regelkreis QM) | lien à la cause et ciblage absents |
| 6 | Notation : points proposés depuis les faits | MANQUE | — | — |
| 6 | Rechte, Konto : compte sans Personalakte, titulaire/Vertretung sans droit | PARTIEL | `dokument_auffaelligkeit` (objectif master) | « Vertretung sans le droit » non vérifié |
| 6 | Verlauf, Rückgängig, Papierkorb : rejouer, prouver, annuler | PARTIEL | journaux Zwilling + Verlauf existant | — |
| 6 | Notifications : une par événement et par profil, triée, s'éteint seule | MANQUE | notifications hors catalogue | — |
| 6 | Chat : message lié à sa Schicht, problème → événement | MANQUE | — | — |
| 6 | Assistent : voix du Zwilling, réponse avec les données, exécution après « Ja » | PARTIEL | `josan:wissen_voll_1213` | exécution non reliée au catalogue/autonomie |
| 6 | Smart, Erfahrung : leçons rappelées | PARTIEL | aperçu 5b | Machbarkeit/Ketten EN COURS (raccord 6) |
| 6 | Diagnose : santé du Zwilling, prévisions comparées au réel | MANQUE | bande seulement | — |

### Chapitre 7 — Les organes et les sept raccordements

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 7 | « Le Zwilling ne les remplace pas : il les relie » | FAIT | aucune brique retirée | — |
| 7 | Organe sens : Kompass, Radar, Lohn-Prüfassistent, LN-Prüfscore, Postfach-Radar, Plausibilität, Nachbestell-Radar, LV-Wächter, Pflichten-Deckung | PARTIEL | Kompass + 2 LN dans la file | les autres non |
| 7 | Organe prévision : Bedarfsprognose, Vorschau, Wochenprognose Kraftstoff, Machbarkeit | PARTIEL | Vorausblick (Bedarfsprognose, Vorschau) | Kraftstoff, Machbarkeit non |
| 7 | Organe propositions classées pour le régulateur | EN COURS (raccord 3) | — | — |
| 7 | Organe simulation (Was wäre wenn, Vergleich, Ersatz, Szenarien, Einstellung testen, Übungswelt) | PARTIEL | `zwilling_szenario_*` | ne les reprend pas |
| 7 | Organe mains « toujours avec trace et retour possible » | MANQUE | aucun exécuteur relié | — |
| 7 | Organe mémoire | EN COURS (raccord 6) | — | — |
| 7 | Organe voix et visage | PARTIEL | Josan voll ; tiroir `ZwillingStimme.jsx` | écran d'accueil unique EN COURS (raccord 7) |
| 7 | Constat « Deux mondes séparés » à résoudre | PARTIEL | `zwilling_fakten` + `zustandMischen` | navigateur calcule encore sa file |
| 7 | Constat « assistants qui travaillent seuls » à résoudre | PARTIEL | 2 sur 7 publiés | — |
| 7 | Constat « mémoires non lues » | EN COURS (raccord 6) | — | — |
| 7 | Constat « plusieurs simulateurs et plusieurs échelles » | PARTIEL | échelle unique en base | non utilisée par les exécutants |
| 7 | Raccordement 1 « une seule file, tenue sur le serveur. Tous les écrans lisent la même » | PARTIEL | `zwilling_fakten_lesen` via `entscheidungenFuer` | Mein Zwilling / Netz Cockpit lisent encore leurs sources |
| 7 | Raccordement 2 « titulaire, Frist et heures en jeu » | PARTIEL | `zwilling_fakten_melden` | aucun fait ne porte d'heures ; Prüfassistent absent |
| 7 | Raccordement 3 Planungsassistent (logement, trajet, LV) | EN COURS (raccord 3) | — | — |
| 7 | Raccordement 3 « Unterkunft et Fahrgemeinschaft connaissent le plan proposé » | MANQUE | — | — |
| 7 | Raccordement 4 « même copie … plan, logement, trajets et Fristen » | PARTIEL | scénarios frist / vertretung | — |
| 7 | Raccordement 5 « mêmes actions du catalogue, une seule échelle … 0 à 3 repris » | MANQUE | `zwilling_autonomie` sans lien au Netz | — |
| 7 | Raccordement 6 (Erfahrung, Bilanz en heures, Radar dans la Lage) | EN COURS (raccord 6) | — | — |
| 7 | Raccordement 7 « Frage an Josan répond avec la chaîne, les prévisions et les scénarios » | PARTIEL | `gruppe-zwilling.js` (Kette der Stunde, Szenarien) | lecture seule, ne lance pas de scénario |
| 7 | Raccordement 7 écran d'accueil unique, Josan-Knopf partout | EN COURS (raccord 7) | — | — |
| 7 | Planungsassistent « reçoit le Soll de couverture … postes non pourvus = écarts en heures » | MANQUE | besoin sans personne non mesuré (fiche étape 3) | — |
| 7 | Josan-Assistent « Ses Aufträge sont les actions du catalogue » | MANQUE | — | — |
| 7 | Lohn-Prüfassistent « type d'anomalie et rôle … entrent dans la file » | MANQUE | `assistenten.js` l.7 « non branché » | — |
| 7 | Smart : « La Lage montre la boucle du profil et son poids » | PARTIEL | `ProfilRegelkreis.jsx` dans la Lage | pas de poids |
| 7 | Smart : « Verbunden devient le fil de l'objet » | PARTIEL | bande | Schicht / Baustelle seulement |
| 7 | Smart : « Le Dossier garde chaque décision du régulateur » | MANQUE | — | — |
| 7 | Ketten : « lancées par les événements, simulées, comparées à leur modèle » | MANQUE | Ablauf-Kontrolle sur `funktion_folge` seulement | — |
| 7 | Netz : « distribution passe par le catalogue ; réglages par le Regler » | PARTIEL | `zwilling_meine_ablaeufe`, `zwilling_darf_schliessen` | escalade/Relais du Netz hors catalogue ; réglages Netz séparés |
| 7 | LN-Prüfscore, Postfach-Radar « alimentent le maillon Prouvée en heures » | PARTIEL | faits dans la file | maillon 5 calculé ailleurs, faits sans heures |
| 7 | Fahrgemeinschaft, Unterkunft, Material, Kraftstoff « constats = conditions ; propositions suivent le plan » | PARTIEL | règles Kompass dans les conditions | propositions ne suivent pas le plan |
| 7 | Erfahrung, Statistik, Notation : mémoire, bilan maillon 7, classement des candidats | MANQUE | maillon 7 absent | mémoire EN COURS (raccord 6) |
| 7 | « L'IA … reformule seulement … n'écrit rien » | FAIT | `src/lib/assistent/formulierung.js` (non changé en rôle) | — |

### Chapitre 8 — Ce que Josan reprend

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| 8 | Gartner : « bâti sur le catalogue des décisions réelles » | FAIT | `zwilling_katalog` | — |
| 8 | Palantir : « Simuler et exécuter passent par le même mécanisme » | PARTIEL | `zwilling_szenario_annehmen` applique exactement le simulé | Fristen et Vertretung seulement |
| 8 | Celonis : « Une Schicht relie personne, chantier, position LV, LN et heures » | PARTIEL | `zwilling_fakten.objekt_art` | `objekt_ref` rempli pour Schicht et LN ; pas de position LV |
| 8 | Siemens : « L'observateur » | MANQUE | — | — |
| 8 | Kinaxis : « Un changement de planning met à jour Unterkunft, Material, Fahrgemeinschaft, Fuhrpark et projets » | MANQUE | pas d'événement Planänderung | — |
| 8 | Centres de contrôle : « Deux ou trois options par incident ; Schichten confirmées ne bougent pas » | PARTIEL | options de l'aperçu (3 formulaires) | — |
| 8 | o9 : « Frage an Josan répond avec les données de l'app » | FAIT | `josan:wissen_voll_1213` | — |
| 8 | Autonomie : « Cinq niveaux, réglés par la propriétaire » | FAIT | `zwilling_autonomie_setzen` (chefin seule) | — |

### Mission Z1 — `AUFTRAG-Z1-1213.md`

| § | exigence | statut | preuve | écart précis |
|---|---|---|---|---|
| M2 | Lesebestätigung écrite sur le bus avant tout code | PARTIEL | `coord/bus-1111:travail/Z1/LESEBESTAETIGUNG-1213.md` | trois passes datées en ~4 minutes (02:14 → 02:18 UTC) |
| M3 | « Inventer une fonction que l'app n'a pas » interdit | PARTIEL | bande `satz` | la bande annonce des comportements inexistants |
| M3 | Destinataires = profils, pas les Funktionen du Tagesbericht | FAIT | `impakt.js` (DROLE_LABEL), `zwilling_verteilung` | — |
| M3 | « Changer une ligne eig = true » interdit | PARTIEL | chargement `on conflict do nothing` | `zwilling_katalog_setzen` laisse l'Administrator la changer |
| M3 | Ne pas toucher la paie, ne lire aucune donnée de paie individuelle | FAIT | aucune table de paie lue (migrations 1213) | — |
| M3 | Ne pas livrer de clé éteinte / « fait » non vérifié | PARTIEL | clés allumées (bus 06:52Z) | liste étape 5 marque « fait » des phrases |
| M4 | Une clé neuve et une fiche par étape | PARTIEL | `docs/schalter/zwilling-*-1213.md` | pas de fiche pour `zwilling:alt_rueckbau_1213` |
| M4.1 | Table serveur du catalogue (champs, origine, date), migration additive, RLS | FAIT | `zwilling_katalog` | — |
| M4.1 | Une seule fonction de distribution serveur, avec Vertretung | PARTIEL | `zwilling_verteilung` | appelée par aucun écran |
| M4.1 | « Les quatre mécanismes lisent cette fonction » | PARTIEL | Kompass/bande via `katalogVerteilung` | Netz et « Meine Schritte » non ; règle refaite en JS |
| M4.1 | Rattachement Kompass, modèles, Signale + rapport de couverture, incertains listés | FAIT | `anker.js`, `KATALOG-ABDECKUNG-1213.md` (46/46, 53/53, 2 incertains) | signaux non comptés dans le rapport |
| M4.1 | Fin du masquage : l'étape d'argent arrive à son titulaire, droits gardés | PARTIEL | `zwilling_meine_ablaeufe` (titres) | `tagesbericht_mein_zwilling_lesen` inchangé ; faits de paie gardés à l'écran d'origine |
| M4.1 | Écran de réglage : domaines, recherche, plusieurs profils, « alle Profile im Cockpit », Vertretung, marque Inhaberin/Vorschlag, Verlauf, effet immédiat | PARTIEL | `VerteilungRegler.jsx` | marque « Vorschlag » non affichée ; autres postes relisent en ≤ 5 min |
| M4.1 | « Alles erledigt » seulement si vrai pour ce profil | PARTIEL | `Lage.jsx` l.253, l.403-426 | autres écrans (`netzCockpit.js` « Alles erledigt 🎉 ») inchangés |
| M4.1 | Vérification profil par profil, staging puis prod | PARTIEL | bus Z1 04:13Z et 06:52Z « 15/15 » | lignes rattachées seulement ; pas de résultat détaillé par profil dans le dépôt |
| M4.2 | Une seule file serveur, tous les écrans lisent la même | PARTIEL | `zwilling_fakten` | voir raccordement 1 |
| M4.2 | Journal d'événements relié aux objets ; identifiants déterministes ; sonne une fois | PARTIEL | `zwilling_fakten`, `zwilling_fakt_klingel` | objets véhicule, logement, position LV jamais remplis |
| M4.2 | Assistants isolés publient (LN-Prüfscore, Postfach, Plausibilität, Fahrgemeinschaft, Unterkunft, Material, Statistik, Notation, Projektierung, Lohn-Prüfassistent) | PARTIEL | 2 sur 10 | 8 manquent |
| M4.2 | Chaînes du ch. 13 pour tous les modules | PARTIEL | 5 événements miroités + LN abgelehnt | Planänderung manque ; Krank/Unfall hors portée |
| M4.3 | Chaîne mesurée de bout en bout, par projet et par semaine, 7 maillons | PARTIEL | `ketteSumme` | 2 semaines additionnées, maillons 1/6/7 |
| M4.3 | 8 conditions en heures bloquées sinon unité propre | PARTIEL | `bedingungenMessen` | passé seulement ; System vide |
| M4.3 | Ist jamais saisi, « geschätzt », fraîcheur | PARTIEL | chaîne | aucune estimation |
| M4.3 | Soll des 6 sources avec origine, confirmé/remplacé en un geste | PARTIEL | `sollAbleiten`, `zwilling_soll_setzen` | 3 sources jamais fournies |
| M4.3 | Goulot ; écart = somme sans double compte prouvé par banc | FAIT | `ketteRechnen` ; banc `stundenkette-1213.test.js` | — |
| M4.3 | Le Leitstand montre la chaîne en tête | FAIT | `Lage.jsx` l.432 (chefin/master) | — |
| M4.4 | Chaque profil a sa boucle : objectifs descendus, Ist, écart en heures, leviers du catalogue | PARTIEL | `profilRegelkreis.js` | objectifs fixes, 8 h estimées, leviers = faits du Kompass |
| M4.4 | Mein Zwilling et Lage = un seul écran d'accueil | EN COURS (raccord 7) | — | — |
| M4.4 | Valeurs de départ du ch. 11 tant qu'il n'y a ni saisie ni historique | PARTIEL | `PROFIL_REGELKREISE` | toujours utilisées : aucune saisie ni historique possibles |
| M4.5 | Six gestes sur chaque écran | PARTIEL | voir ch. 5 | — |
| M4.5 | Module par module (ch. 6), liste module/fait/vérifié | PARTIEL | `MODULE-ETAPE5-1213.md` | « fait » = phrase affichée |
| M4.5 | Raccordements 3, 6, 7 | EN COURS (raccord 3/6/7) | — | — |
| M4.5 | IA à sa place actuelle | FAIT | `formulierung.js` | — |
| M4.6 | Couverture 4 semaines, enveloppes LV, expirations contre plan futur | PARTIEL | `Vorausblick.jsx` | LV non monté |
| M4.6 | Détection de l'inhabituel si historique suffisant, sinon le dire | MANQUE | `ungewoehnlich` non monté | — |
| M4.6 | Chaque Ablauf comparé : sautée, en retard, titulaire absent sans Vertretung | PARTIEL | `zwilling_ablauf_kontrolle` | Netz seulement |
| M4.6 | « Warum? » remonte au premier événement | PARTIEL | `ursachen` (Abläufe) ; `warumKette` | ailleurs : description statique |
| M4.7 | Page Regler : Ist, Soll, atteignable, paramètres, effet rejoué, effets croisés | PARTIEL | `zwilling_regler_ziel` | objectifs d'Abläufe seulement ; pas d'effets croisés |
| M4.7 | Toutes les Fristen réglables, 3 portées, origine, historique | PARTIEL | `zwilling_frist` | sans effet sur l'app ; 4 sortes sans écran |
| M4.7 | Un seul simulateur commun ; cas durs ; entraînement sans modification | PARTIEL | `zwilling_szenario_*` (`training` jamais appliqué) | ne reprend pas les simulateurs existants |
| M4.7 | Échelle d'autonomie par ligne ; départ 1 ou 2 ; montée après historique ; rien seul | FAIT | `zwilling_autonomie_grenze/stufe/setzen` | — |
| M4.7 | Paramétrage sur une page : profil, titulaire, Vertretung, objectifs, niveau | PARTIEL | matrice `zwilling_regler_lesen` | nombre de comptes au lieu du titulaire ; pas d'objectifs par profil |
| M4.8 | Retrait seulement après une semaine sans erreur nouvelle, annoncé avant | PARTIEL | bus Z1 03:28Z (accord de la propriétaire), 06:48Z allumage | semaine non tenue, levée par la propriétaire |
| M4.8 | Retrait des anciennes cartes de réglage et des quatre mécanismes | PARTIEL | `etape8/schalter.js` → `entscheidungen.js` l.1418 | chemin du Kompass seulement |
| M5 | Écarts concept/code écrits dans le fichier d'état | FAIT | `coord/bus-1111:travail/Z1/STATUT-LIVE.md` | — |
| M6 | Compte rendu à chaque fin d'étape | PARTIEL | bus Z1 | regroupé (« 8 étapes en prod ») ; non vérifiable ici |
