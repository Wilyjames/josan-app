# Écart mesuré, updates 6, 7 et 8

Relevé du 28.09.2026, branche `v2-socle`, dépôt `C:\Users\wilfr\josan-app`.
Travail en lecture seule. Aucun fichier de `src/` ni de `supabase/` n'a été touché.
Chaque fait porte son chemin et sa ligne. Ce qui n'a pas été lu dans le code est écrit « inconnu ».

Trois colonnes de jugement reviennent partout : **EXISTE** (présent et fonctionnel), **INSUFFISANT** (présent mais ne tient pas la promesse, la raison est dite), **MANQUE** (rien dans le code).

---

## UPDATE 6, BERICHTE

### 6.1 Les cinq questions posées, et leurs réponses mesurées

| Question | Réponse mesurée | Fichier et ligne |
|---|---|---|
| Où est exactement l'appel `frage(...)` qui lit un Bericht ? | **Deux appels jumeaux**, un par écran. Côté Geschäftsführung, `const lesen = async (b) => { … return frage({ titel, text: kopf(b), details: lesenText(b), okLabel }) }`. Côté Teamleiter, le même bloc recopié. | `src/modules/koordination/components/GfCockpit.jsx:543` (déclaration) et `:548` (l'appel) ; `src/modules/koordination/components/TeamleiterBereich.jsx:169` (déclaration) et `:174` (l'appel) |
| Quels statuts existent, et où sont-ils définis ? | Quatre états de cycle plus un drapeau d'archive orthogonal : `["neu","gelesen","in_bearbeitung","erledigt"]`, et `archiviert` qui n'est pas un statut mais un drapeau lu par `istArchiviert`. Les libellés, icônes et couleurs sont dans `BERICHT_STATUS_META`. | `src/modules/koordination/logic.js:716` (la liste), `:721` (les métadonnées), `:730` (`berichtStatus`), `:738` (`berichtStatusRoh`) |
| L'audit de lecture existe-t-il ? | **Partiellement.** Trois champs seulement sont écrits, et une seule fois : `gelesenAm`, `gelesenVon`, `gelesenRolle`. Le journal universel reçoit une ligne `bericht_status`. | `src/modules/koordination/repository.js:1083` (le calcul `erstesMal`), `:1086` (l'écriture des trois champs), `:1089` (la trace), `:1103` (`berichtGelesen`, idempotent) |
| Peut-on déjà joindre une pièce, et après dépôt ? | **À la création, oui. Après dépôt, non par l'écran.** Le formulaire de dépôt porte un champ de fichier et construit `anlagen`. Le dépôt accepte bien un tableau `anlagen` en remplacement, donc la porte le permettrait ; aucun bouton d'écran n'appelle ce chemin après coup. Le seul geste offert ensuite est le RETRAIT, et seulement tant que le rapport n'est pas lu. | Formulaire : `src/modules/todo/components/TodoEcke.jsx:120` (l'envoi porte `anlagen`) ; porte : `src/modules/koordination/repository.js:952` ; retrait : `src/modules/koordination/repository.js:1124` et la règle `darfAnlageEntfernen` en `src/modules/koordination/logic.js:820` |
| Existe-t-il déjà un lien Bericht vers tâche ? | **Non.** Le champ de liaison d'une tâche existe (`refTabelle` / `refId`), il est employé pour `leistungsnachweise`, `kraftstoff_anfragen`, `ma_dokumente`, `durchfuehrung`, `stellungnahmen`. Aucune occurrence ne vaut `berichte`, et aucun écran n'affiche ces deux champs. | Champ : `src/modules/koordination/repository.js:204` ; usages : `src/modules/todo/logic.js:238`, `src/modules/durchfuehrung/repository.js:405`, `src/modules/notation/logic.js:357` ; recherche `refTabelle` dans les `.jsx` : zéro résultat |

### 6.2 Ce qui existe et fonctionne

1. Le classement complet de la boîte. Filtre par état, par Abteilung, tri sur cinq clés, recherche plein texte, compteur par état, le tout dans une fonction pure unique partagée par les deux écrans (`berichteEingang`, `berichteZaehler`). Voir `src/modules/koordination/logic.js:876` à `:920`, et la barre d'écran `src/modules/koordination/components/BerichtEingang.jsx:50`.
2. L'accusé de réception chez l'auteur. La phrase « gelesen von X am JJ.MM.AAAA » est calculée en un seul endroit et rendue par un composant unique, y compris sur l'écran de l'auteur. Voir `src/modules/koordination/logic.js:751` et `src/modules/koordination/components/BerichtEingang.jsx:96`, monté chez l'auteur en `src/modules/todo/components/TodoEcke.jsx:165`.
3. Ouvrir vaut lire. La marque est posée avant que la boîte ne s'ouvre, une seule fois, et l'échec du droit n'empêche jamais la lecture. Voir `src/modules/koordination/components/GfCockpit.jsx:544` à `:547`.
4. La visibilité est gardée à la porte, pas au menu. Qui a `berichte_lesen` voit tout, qui ne l'a pas voit ses rapports et ceux de son Abteilung. Voir `src/modules/koordination/logic.js:853` (`sichtbareBerichte`) et `src/modules/koordination/repository.js:1074` (le refus à l'écriture de statut).
5. L'archive et la restauration motivée. `berichtArchivieren` en `src/modules/koordination/repository.js:1014`, `berichtWiederherstellen` en `:1036`, la question de motif à l'écran en `src/modules/koordination/components/GfCockpit.jsx:605`.

### 6.3 Ce qui existe mais de façon insuffisante

| Point | En quoi c'est insuffisant | Fichier et ligne |
|---|---|---|
| Le lecteur lui-même | Le corps du rapport est passé en `details`, c'est-à-dire une chaîne unique dans la boîte modale générique de la maison. Il n'y a ni paragraphes, ni zone défilante, ni largeur propre, ni redimensionnement. La chaîne est construite par concaténation de texte brut et de lignes `clé : valeur`. Le texte n'est pas tronqué (aucun `slice`), mais rien ne le met en page. | `src/modules/koordination/components/GfCockpit.jsx:515` à `:521` (la construction), `:548` (l'envoi dans `details`) ; le contrat de la boîte : `src/lib/frage.js:38` |
| L'en-tête du lecteur | Il ne porte que trois choses : Abteilung, période, plage de dates. L'AUTEUR n'y figure pas, alors que le champ `autor` existe et alimente le tri et la recherche. Ni chantier ni Schicht, qui n'existent nulle part sur l'objet Bericht. | `src/modules/koordination/components/GfCockpit.jsx:531` (le `kopf`) ; le champ `autor` lu ailleurs en `src/modules/koordination/logic.js:877` |
| Les pièces jointes dans le lecteur | Elles ne sont PAS dans la boîte de lecture. Elles sont sur la LIGNE, et seulement NOMMÉES : `BerichtAnlagen` n'ouvre un bouton que si la propriété `onOeffnen` lui est passée, et ni la Geschäftsführung ni le Teamleiter ne la passent. Aucun aperçu, aucun téléchargement. Le commentaire au-dessus de l'appel promet pourtant « le PDF de la Lage s'ouvre depuis la ligne » : la promesse est écrite, le code ne la tient pas. | Le composant : `src/modules/koordination/components/BerichtEingang.jsx:124` et le test ternaire `:132` ; les deux appels sans `onOeffnen` : `src/modules/koordination/components/GfCockpit.jsx:684` et `src/modules/koordination/components/TeamleiterBereich.jsx:245` ; la promesse écrite : `src/modules/koordination/components/GfCockpit.jsx:681` |
| La distinction « lu » et « traité » | Elle existe dans le modèle (`gelesen` puis `in_bearbeitung` puis `erledigt`), mais elle n'a AUCUN historique. Chaque changement d'état écrase `status` et n'ajoute aucune ligne de suivi sur l'objet ; il n'y a pas d'équivalent du `statusVerlauf` des tâches. Le fil retombe entièrement sur le journal universel. | `src/modules/koordination/repository.js:1085` (`{ ...b, status, … }`, sans historique) ; comparer avec `src/modules/koordination/repository.js:294` où une tâche empile son `statusVerlauf` |
| L'audit de lecture | Il ne retient QUE le premier lecteur. Un rapport ouvert successivement par le Teamleiter puis par la Geschäftsführung ne garde que le premier nom, parce que la porte sort immédiatement quand `gelesenAm` est déjà posé. Ce choix est volontaire et commenté ; il ne fournit pas l'historique de lecture demandé. | `src/modules/koordination/repository.js:1108` (`if (b.gelesenAm) return b;`) et `:1083` |
| Le double code de lecture | `lesen`, `lesenText` et `kopf` sont écrits DEUX FOIS, à l'identique, dans deux fichiers. Une refonte du lecteur devra toucher les deux, ou l'un des deux écrans gardera la petite boîte. | `src/modules/koordination/components/GfCockpit.jsx:515` à `:554` et `src/modules/koordination/components/TeamleiterBereich.jsx:154` à `:179` |

### 6.4 Ce qui manque entièrement

1. Le lecteur en page ou en panneau large et redimensionnable. Aucune route, aucun composant, aucun état d'ouverture. Il n'existe que l'appel `frage(...)` nommé plus haut.
2. L'ajout d'une pièce APRÈS dépôt, avec sa date de dépôt complémentaire et son droit propre. Rien n'appelle la porte dans ce sens, et aucune règle du type `darfAnlageNachreichen` n'existe dans `src/modules/koordination/logic.js`.
3. L'aperçu et le téléchargement d'une pièce depuis le Bericht. Le mécanisme existe pourtant ailleurs dans la maison : `DateiLink` est déjà employé pour les pièces d'une TÂCHE, en `src/modules/koordination/components/TeamleiterBereich.jsx:609`.
4. Le chantier et la Schicht sur un Bericht. L'objet n'a ni l'un ni l'autre. Les champs mesurés sont `id`, `abteilung`, `titel`, `text`, `periode`, `datum`, `autor`, `anlagen`, `kennzahlen`, `status`, `gelesenAm`, `gelesenVon`, `gelesenRolle`, `archiviert`, `createdAt`, `clientRequestId`. Voir `src/modules/koordination/repository.js:916` (la porte) et `:920` (le bloc des champs).
5. L'historique de traitement, au sens d'une liste datée d'états portée par le rapport.
6. La transformation d'un Bericht en tâche LIÉE. Ni bouton, ni porte, ni valeur `berichte` dans `refTabelle`, ni affichage de `refTabelle` dans un écran.

### 6.5 Les bancs qui protègent cette zone

| Banc | Ce qu'il fige | Risque pour l'update 6 |
|---|---|---|
| `src/modules/koordination/__tests__/agenten-gf-berichte-lesen.test.js` | **Il lit le TEXTE SOURCE de `GfCockpit.jsx`** et exige mot pour mot `const lesen = async (b) => {`, `titel: b.titel \|\| tt("Bericht")`, `text: kopf(b)`, `details: lesenText(b)`, `okLabel: tt("Schließen")`, la formule exacte de `kopf`, et l'ordre « Lesen avant la corbeille ». | **Très élevé.** Remplacer `frage(...)` par un vrai lecteur casse au moins six assertions de ce seul fichier. |
| `src/modules/koordination/__tests__/agenten-bericht-tag-oder-woche.test.js` | Texte source de `GfCockpit.jsx`, `TeamleiterBereich.jsx`, `TodoEcke.jsx`, plus `logic.js` et `repository.js`. | Élevé, sur la période et sur les chips. |
| `src/modules/koordination/__tests__/agenten-phase2-verwaltung-berichte-eingang.test.js` | La boîte d'entrée, ses filtres, son compteur. | Moyen, si la liste est refondue. |
| `src/modules/koordination/__tests__/agenten-jede-abteilung-meldet.test.js` | Texte source des trois écrans plus les deux fichiers de logique. | Élevé. |
| `src/modules/koordination/__tests__/repository.test.js` et `logic.test.js` | Le comportement des portes et des fonctions pures. | Faible, tant que les portes ne changent pas. |

---

## UPDATE 7, KOORDINATION COMME POSTE DE DÉCISION

### 7.1 Où vivent ces vues

Six vues sont routées vers deux composants seulement. Le menu les déclare en `src/legacy/App.jsx:2115` pour le groupe GESCHÄFTSFÜHRUNG et `:2118` pour le groupe KOORDINATION. Le montage est en `src/legacy/App.jsx:3562` pour les quatre vues de coordination et `:3569` pour les deux vues de direction. Le routage interne est en `src/modules/koordination/components/TeamleiterBereich.jsx:1480` et `src/modules/koordination/components/GfCockpit.jsx:775`.

Le « Zahlen-Cockpit » cherché est la vue `gfcockpit`, rendue par le composant `ZahlenCockpit` de `src/modules/koordination/components/GfCockpit.jsx:288`. Le nom vient du libellé de menu et de l'en-tête de module (`src/modules/koordination/index.js:7`).

### 7.2 LA MATRICE

| Vue ou carte actuelle | Source de données | Action offerte | Existe déjà ailleurs, et où | Décision unique ou doublon |
|---|---|---|---|---|
| `koord` · KOORDINATION, LAGE HEUTE (`TeamleiterBereich.jsx:327`) | `zielFortschritt(zieleDerPeriode(...))`, `todoZusammenfassung(ko.todos)`, `kz.kraftstoffOffen`, `kz.lnOffen` | Un bouton, « ＋ Aufgabe zuweisen », qui ROUTE vers `todosall` (`:330`) | Les quatre chiffres se retrouvent, mieux détaillés, dans les tuiles de `todosall` (`:844`) et dans le tableau de `ueberwachung` (`:1341`). Les Ziele se lisent en entier dans `ziele` | **Doublon d'affichage.** Aucune décision ne s'y prend ; le seul bouton renvoie ailleurs |
| `koord` · ESKALATIONEN & RADAR (`TeamleiterBereich.jsx:362`) | `eskalationen(...)` (`logic.js:1312`) nourri par `useKennzahlen` (`:74`) | « Öffnen » qui route vers la vue porteuse du geste (`:372`) | Le MORGEN-DIGEST de `gfcockpit` (`GfCockpit.jsx:352`) fait exactement la même chose, avec une liste voisine mais pas identique | **Décision unique à conserver**, c'est le seul arbitrage transversal du lot. Mais il fait doublon avec le digest de la direction |
| `koord` · BERICHTE DER ABTEILUNGEN (`TeamleiterBereich.jsx:212`, composant `BerichteBlock:139`) | `berichteEingang(ko.berichte)` | Lesen, changement d'état, Archivieren, bascule « toutes ou les dernières » | Identique, au 🗑 près, à `berichte` de la direction (`GfCockpit.jsx:623` et `:649`) | **Doublon de code assumé**, mais destinataires différents : le Teamleiter n'a pas la vue `berichte` dans `src/lib/roles.js:198`. Le bloc doit rester, le CODE doit fusionner |
| `koord` · ARCHIV (`TeamleiterBereich.jsx:260`) | `berichteEingang(..., { archiv: true })` | Lesen, Wiederherstellen motivé | Identique à `GfCockpit.jsx:707` | **Doublon de code** |
| `todosall` · ALLE AUFGABEN (`TeamleiterBereich.jsx:827`) | `todosFiltern` puis `todosNachRolle` (`logic.js:210` et `:234`) | Neuf filtres, quatre tuiles qui POSENT un filtre, bascule liste ou calendrier, « ＋ Aufgabe zuweisen », « Filter zurücksetzen » | Le coin todo (`TodoEcke.jsx:659`) montre le même magasin, filtré sur le porteur | **Décision unique.** C'est le seul écran où une tâche se donne à une Abteilung et se pilote |
| `todosall` · AUFGABEN AM <date> (`TeamleiterBereich.jsx:918`) | Le même magasin filtré sur `t.deadline` | Les mêmes gestes de ligne | Le calendrier du coin todo fait la même chose pour soi | Sous-vue du précédent |
| `ziele` · ZIELE, TAG & WOCHE (`TeamleiterBereich.jsx:1157`) | `ko.ziele` | Créer un Ziel, choisir la période, l'Abteilung | Nulle part ailleurs en écriture. En lecture, l'Abteilung les voit dans `MeineZiele`, monté dans le coin todo | **Décision unique** |
| `ziele` · TAGESZIELE et WOCHENZIELE (`ZielBlock`, `TeamleiterBereich.jsx:1015`) | `zieleDerPeriode` | Juger « erreicht », rendre « unzureichend », clore, supprimer | Nulle part ailleurs | **Décision unique** |
| `ueberwachung` · Kraftstoff-Abweichungen (`TeamleiterBereich.jsx:1314`) | `KraftstoffAbweichungen`, module Kraftstoff | Inconnu, composant hors périmètre de ce relevé | Le module Kraftstoff a ses propres écrans | À mesurer avant tout retrait |
| `ueberwachung` · ÜBERWACHUNG, ALLE ABTEILUNGEN (`TeamleiterBereich.jsx:1341`) | `todoZusammenfassung` par `besitzerRolle` | La ligne entière route vers `todosall` avec le filtre Abteilung déjà posé (`:1293`), ou à défaut ouvre une boîte de lecture `frage` (`:1275`) | Les mêmes quatre colonnes se recalculent dans les tuiles de `todosall` | **Doublon**, avec une seule chose propre à lui : le classement par Abteilung. La porte vers `todosall` est bonne, la table est redondante |
| `ueberwachung` · ÜBERWACHUNG, ZUGEWIESENE AUFGABEN (`TeamleiterBereich.jsx:1379`) | `ueberwachung(ko.todos)` | Accepter une organisation proposée, la retirer avec motif | Nulle part ailleurs | **Décision unique**, c'est le seul endroit où la Frist opposable se signe |
| `gfcockpit` · ZAHLEN-COCKPIT, GESAMTLAGE (`GfCockpit.jsx:320`) | `useGfZahlen` (`:127`) | Aucune, affichage seul | `cockpit`, `finanzen`, `monat` portent les mêmes euros | **Doublon d'affichage** pour le sujet Koordination. Il appartient au pilotage financier, pas à l'arbitrage |
| `gfcockpit` · MORGEN-DIGEST (`GfCockpit.jsx:352`) | `zahlen.digest` | « Öffnen » vers la vue porteuse | ESKALATIONEN & RADAR de `koord` fait la même chose sur une liste voisine | **Doublon fonctionnel** avec le radar. Deux listes d'alerte pour un seul métier |
| `gfcockpit` · DASHBOARDS JE ABTEILUNG (`GfCockpit.jsx:388`) | `abteilungsKacheln` | La carte entière route vers la vue de l'Abteilung (`:401`) | Chaque module a son écran | **Navigation**, pas décision |
| `gfcockpit` · MITARBEITER-DASHBOARD (`GfCockpit.jsx:424`) | `mitarbeiterDashboard` | La ligne route vers `stamm`, sans positionner la personne, ce qui est dit dans le code (`:449`) | `stamm`, `notation` | **Doublon d'affichage**, et la porte est imprécise |
| `gfcockpit` · AUFGABE ZUWEISEN (`ZuweisenBox`, `GfCockpit.jsx:222`) | Écriture directe `ko.todoSpeichern` | Formulaire court à cinq champs | `todosall` a le formulaire COMPLET (`AufgabeFormular`, `TeamleiterBereich.jsx:418`), avec collaborateurs, sous-tâches et pièces | **Doublon appauvri.** Deux formulaires de création pour le même objet, l'un sans pièces ni sous-tâches |
| `berichte` · BERICHTE DER ABTEILUNGEN, tuiles (`GfCockpit.jsx:623`) | `letzteBerichte` | Lesen, état, Archivieren, corbeille motivée | Le bloc du Teamleiter montre la même chose | Doublon de code |
| `berichte` · ALLE BERICHTE (`GfCockpit.jsx:649`) | `berichteEingang` | Filtres, Lesen, état, Archivieren, corbeille | Le bloc du Teamleiter, sans la corbeille | Doublon de code, droits différents |
| `berichte` · ARCHIV (`GfCockpit.jsx:707`) | `berichteEingang(..., archiv)` | Lesen, Wiederherstellen | Idem Teamleiter | Doublon de code |

### 7.3 Ce que le radar couvre, et ce qu'il ne couvre pas

La fonction d'alerte est `eskalationen`, en `src/modules/koordination/logic.js:1312`. Elle produit huit lignes possibles, et une seule de ces huit est un arbitrage de tâche.

| Blocage transversal demandé | Couvert aujourd'hui | Fait mesuré |
|---|---|---|
| Einweisung manquante avant une Schicht | **MANQUE** | Aucune entrée d'`eskalationen` ne nomme une Einweisung ou une Unterweisung |
| LN à signer ou en retard | **EXISTE**, deux lignes | `logic.js:1335` pour le LN manquant par chantier, `:1338` pour le refus répété |
| Contrôle à compléter | **PARTIEL** | Seule la voie « Mitarbeiter nicht planbar » nomme « nicht kontrolliert » (`logic.js:1348`) |
| Absence ou qualification manquante | **PARTIEL** | Même ligne `maNichtPlanbar`, alimentée par `nichtPlanbar` (`TeamleiterBereich.jsx:82`). Les absences pures ne sont pas nommées |
| Matériel non prêt | **MANQUE du radar** | Présent seulement dans le digest de la direction, `matUeberfaellig` en `GfCockpit.jsx:312` |
| Logement non réservé | **MANQUE** | Aucune entrée d'`eskalationen` ni du digest |
| Rapport critique | **MANQUE** | Un Bericht n'a pas de niveau de criticité ; aucun état ne remonte au radar |
| Tâche bloquée | **MANQUE** | Le radar compte les `überfällig` (`logic.js:1351`), jamais les `blockiert`, alors que `TODO_STATUS` porte cet état |
| Schicht non confirmée | **CÂBLÉ À ZÉRO** | `eskalationen({ … bestaetigungOffen: 0 … })` est écrit en dur dans le cockpit. La ligne d'alerte `logic.js:1341` ne peut donc JAMAIS sortir dans la vue `koord`, même quand des Schichten attendent | `src/modules/koordination/components/TeamleiterBereich.jsx:297` |

### 7.4 Ce qu'une suppression de vue devrait respecter

La sécurité demandée par l'énoncé, « sans supprimer les Berichte, taches ou evenements sous-jacents », est déjà réalisable : aucune de ces vues ne possède de données. Toutes lisent le même magasin par `useKoordination` (`src/modules/koordination/hooks.js`) et la même clef `KOORD_KEY` (`src/modules/koordination/repository.js`). Retirer une vue du menu ne retire donc rien du magasin.

En revanche, deux dépendances de navigation sont à reprendre si une vue disparaît.
Premièrement, `eskalationen` écrit en dur le nom de la vue cible de chaque alerte, dont `"todosall"` (`src/modules/koordination/logic.js:1351`) et `"ln"`, `"fuel"`, `"dokumente"`, `"plan"`, `"unbest"`. Retirer une cible sans corriger cette table laisse un bouton « Öffnen » qui ne mène nulle part, puisque l'affichage du bouton est déjà gardé par `istErreichbar(e.ziel)` (`TeamleiterBereich.jsx:372`) et disparaîtrait silencieusement.
Deuxièmement, les cloches pointent des vues nommées. `BERICHT_ZIEL` envoie le Teamleiter sur `koord` et la direction sur `berichte` (`src/modules/koordination/logic.js`, déclaration en `:944`), et l'escalade des tâches vise la vue des tâches. Une redirection devra donc être posée dans les deux tables, pas seulement dans le menu.

### 7.5 Les bancs qui protègent cette zone

Seize bancs de `src/modules/koordination/__tests__/` lisent le TEXTE SOURCE des écrans par `readFileSync`. Les plus contraignants pour cet update sont `agenten-bauD-koordination-frage-und-kacheln.test.js` (GfCockpit et TeamleiterBereich), `agenten-bauE-kachel-abteilungen.test.js`, `agenten-format-alle-aufgaben.test.jsx`, `agenten-szenario-s64-die-aufgabe-die-eine-abteilung-annimmt.test.js` et `n335-der-digest-nannte-ein-abgelaufenes-papier-bald.test.js`. Deux bancs montent un rendu réel, `agenten-eskalation-radar-oeffnen-ausgerichtet.test.jsx` et `agenten-bau-organisation-und-pruefung-zurueck.test.jsx`.

---

## UPDATE 8, AUFGABEN

### 8.1 Vérification de la constante annoncée

La liste annoncée dans la demande est **exacte, et complète**. Mesurée telle quelle en `src/modules/koordination/logic.js:68` :

`export const TODO_STATUS = ["offen", "zugewiesen", "in_arbeit", "blockiert", "erledigt", "unzureichend", "geprueft", "storniert", "verworfen"];`

Neuf états, dans cet ordre. Rien à corriger. Deux précisions utiles pour la suite. Le libellé d'écran de `in_arbeit` est « in Bearbeitung » (`logic.js:76`), l'identifiant est historique. Les neuf états se rangent en trois familles écrites une seule fois : ouvert pour `offen`, `zugewiesen`, `in_arbeit`, `blockiert` et `unzureichend` (`logic.js:118`), fait pour `erledigt` et `geprueft` (`logic.js:130`), abandonné pour `storniert` et `verworfen` (`logic.js:131`).

### 8.2 Quels champs la tâche porte-t-elle exactement aujourd'hui

Relevé sur le bloc `felder` de `todoSpeichern`, `src/modules/koordination/repository.js:173` à `:211`, complété par les champs que les autres portes ajoutent.

| Champ | Écrit où | Correspond à l'exigence |
|---|---|---|
| `id`, `createdAt`, `updatedAt`, `clientRequestId` | `repository.js:224` | Technique |
| `titel` | `:188` | Titre actionnable, obligatoire (`todoFehler`, `logic.js:134`) |
| `beschreibung` | `:189` | Description |
| `besitzerRolle`, `besitzerId`, `besitzerName` | `:182` à `:185` | Responsable unique, service ou personne |
| `mitwirkende` | `:176` | Équipe explicite |
| `prioritaet` | `:190` | Priorité, parmi `TODO_PRIO` |
| `deadline` | `:191` | Échéance du demandeur |
| `organisationStatus`, `organisationDeadline`, `organisationAkzeptiertAm` | `:202`, `:203`, `:515` | Échéance négociée et acceptée |
| `status` | `:192` | État |
| `quelle` | `:193` | Source, parmi `auto_vorschlag`, `zugewiesen`, `selbst` |
| `zugewiesenVon`, `gesetztVon` | `:195`, `:201` | Créateur, lu par `aufgabePoseur` (`logic.js:1409`) |
| `refTabelle`, `refId` | `:204`, `:205` | Origine technique, JAMAIS affichée dans un écran |
| `dateien` | `:209` | Pièces |
| `unteraufgaben` | `:178` | Sous-tâches |
| `nachrichten` | `repository.js:544` | Commentaires datés |
| `statusVerlauf` | `:294` | Historique, ancien état, nouvel état, qui, quand |
| `nachbesserung`, `nachbesserungAm`, `nachbesserungVon` | `:300` | Motif de renvoi pour correction |
| `geprueftVon`, `geprueftAm`, `pruefungVerlauf` | `:302`, `:485` | Contrôle et son retrait daté |
| `erledigtAm` | `:295` | Date de fin |
| `vorschlagKey` | `:194` | Idempotence des propositions automatiques |

**Manquent entièrement** : le chantier, la Schicht, le motif de BLOCAGE, la DÉPENDANCE entre tâches, et la PREUVE de réalisation. Vérifié par recherche sur `blockGrund`, `blockiertGrund`, `blockierGrund`, qui ne donne aucun résultat dans `src/`, et par recherche de `baustelle` ou `schicht` dans le bloc `felder`, qui n'en contient aucun. La pièce jointe existe mais rien ne la désigne comme preuve d'une étape.

### 8.3 Quelles transitions sont autorisées, et par qui

Les gardes sont pures, dans `src/modules/koordination/logic.js`, et appliquées à la porte dans `src/modules/koordination/repository.js`. Le trait décisif est que **la garde ne s'applique que si l'appelant NOMME sa `rolle`**, ce qui est écrit noir sur blanc en `repository.js:282` et `:283`.

| Transition | Garde | Où | Appelée par quel écran |
|---|---|---|---|
| Vers `erledigt` | `darfAufgabeMelden`, l'Abteilung porteuse, ou `chefin` et `master` | `logic.js:1471` | Le coin todo NOMME sa rolle (`TodoEcke.jsx:587`). L'écran du Teamleiter ne la nomme PAS, volontairement (`TeamleiterBereich.jsx:551`) |
| Vers `geprueft` | `darfAufgabePruefen`, le poseur seul, ou `chefin` et `master` | `logic.js:1488` | `TeamleiterBereich.jsx:657` et `:664`, qui nomment bien `rolle` (`:555`) |
| Vers `unzureichend` | `darfAufgabePruefen`, plus un motif obligatoire | `logic.js:1488` et `repository.js:289` | `TeamleiterBereich.jsx:664`, motif saisi par `frage` |
| Retrait d'une Endabnahme | `darfPruefungAufheben`, celui qui l'a posée, le Teamleiter, ou plus haut | `logic.js:1386` | `TeamleiterBereich.jsx:532`, motif obligatoire |
| Retrait d'une organisation acceptée | `darfOrganisationZuruecknehmen` | `logic.js` (bloc R6) | `OrganisationRuecknahme`, `TeamleiterBereich.jsx:1210` |
| `in_arbeit`, `blockiert`, `offen`, `storniert` | **AUCUNE garde** | Le cycle est ouvert à qui voit la ligne, choix commenté en `TeamleiterBereich.jsx:548` | Les deux écrans |

### 8.4 L'auto-validation est-elle déjà empêchée

**Oui pour `geprueft`, et de deux manières concordantes.** À l'écran du porteur, aucun bouton ne pose `geprueft` : `AufgabeKarte` n'offre que « In Arbeit », « Erledigt », « Wieder öffnen », « Nachrichten » et la corbeille (`src/modules/todo/components/TodoEcke.jsx:577` à `:598`). À la porte, `darfAufgabePruefen` refuse le porteur dès que l'appelant nomme sa rolle.

**Trois réserves mesurées, toutes réelles.**

1. La garde est CONDITIONNELLE. Un appel sans `rolle` passe. `repository.js:282` lit `const alsRolle = (rolle === undefined || rolle === null || rolle === "") ? null : String(rolle);` et n'applique les deux refus que dans le `if (alsRolle)` qui suit. Un écran futur qui oublierait de nommer la rolle rouvrirait l'auto-validation sans qu'aucun banc de logique ne s'en aperçoive.
2. Le porteur peut DÉFAIRE une clôture par la petite porte. « Wieder öffnen » appelle `td.todoStatus({ id, status: "offen" })` SANS `rolle` (`TodoEcke.jsx:590`). Le garde-fou ne joue pas ici, car `offen` n'est pas un état gardé. Le cas `geprueft` vers `offen` est lui bien fermé à l'écran du porteur, puisque le bouton n'apparaît que si `t.status === "erledigt"`.
3. Une tâche sans poseur n'est jamais vérifiable. `aufgabePoseur` rend `null` pour `quelle: "selbst"` et `auto_vorschlag` (`logic.js:1409`), donc `darfAufgabePruefen` refuse TOUT LE MONDE sauf `chefin` et `master`. C'est cohérent avec la doctrine, mais cela veut dire qu'une règle « cette tâche exige vérification » ne peut aujourd'hui s'appliquer qu'aux tâches déléguées.

### 8.5 Y a-t-il déjà filtres, tri, calendrier

| Élément | État | Fait mesuré |
|---|---|---|
| Filtres | **EXISTE, neuf critères** | Abteilung, statut, source, priorité, Mitarbeiter, recherche libre sur titre et description, Frist von, Frist bis, créé à partir de. `TeamleiterBereich.jsx:759` à `:772` pour les états, `:864` à `:905` pour les champs, `logic.js:210` pour la fonction |
| Filtres enregistrables | **MANQUE** | Aucune persistance. Recherche de `localStorage` dans `TodoEcke.jsx`, `TeamleiterBereich.jsx` et `GfCockpit.jsx` : zéro résultat. Le seul filtre qui voyage est l'Abteilung, en mémoire vive, de `ueberwachung` vers `todosall` (`TeamleiterBereich.jsx:1477`) |
| Vues rapides « à moi, en retard, bloquées, à vérifier » | **PARTIEL** | Quatre tuiles posent un filtre : offen, überfällig, kritisch, erledigt (`TeamleiterBereich.jsx:411` à `:416`). Ni « bloquées » ni « à vérifier ». Côté porteur, trois bereiche existent : Meine Aufgaben, Mein Arbeitstag, Fristen (`TodoEcke.jsx:665`) |
| Tri | **EXISTE, stable et unique** | `todosSortiert` : ouvertes d'abord, puis priorité décroissante, puis Frist opposable, puis les plus récentes (`logic.js:193`) |
| Calendrier | **EXISTE, mais DÉSYNCHRONISÉ** | Voir le point suivant |
| Détail en plein panneau | **INSUFFISANT** | `AufgabeDetail` (`TodoEcke.jsx:448`) est un dépliant à l'intérieur de la carte, pas un panneau. Il ne montre NI les pièces jointes NI le `statusVerlauf` |
| Commandes explicites | **PARTIEL** | Démarrer, bloquer, reprendre, terminer, renvoyer pour correction, vérifier et annuler existent (`TeamleiterBereich.jsx:641` à `:679`). **Attribuer n'existe pas comme commande** : réassigner une tâche existante passe par le formulaire de création réutilisé, il n'y a pas de geste « attribuer à » sur une ligne |

### 8.6 Le défaut le plus lourd de cet update, mesuré

Le calendrier et les filtres de date lisent `t.deadline`, alors que les compteurs, le retard et le tri lisent la Frist OPPOSABLE, c'est-à-dire `organisationDeadline` dès qu'elle est acceptée. La décision 22 est donc appliquée d'un côté seulement.

| Autorité | Ce qu'elle lit | Ligne |
|---|---|---|
| `massgeblicheFrist` | `organisationDeadline` si acceptée, sinon `deadline` | `src/modules/koordination/logic.js:177` |
| `istUeberfaellig` | `massgeblicheFrist` | `logic.js:185` |
| `todosSortiert` | `massgeblicheFrist` | `logic.js:199` |
| `todoZusammenfassung` | `istUeberfaellig`, donc `massgeblicheFrist` | `logic.js:260` |
| `deadlineTag`, donc TOUT le calendrier | `t.deadline` SEUL | `src/modules/todo/logic.js:53` |
| `todosFiltern`, critères `fristVon` et `fristBis` | `t.deadline` SEUL | `src/modules/koordination/logic.js:227` et `:228` |
| La liste du jour cliqué, coin todo | `t.deadline` SEUL | `src/modules/todo/components/TodoEcke.jsx:684` |
| La liste du jour cliqué, écran Teamleiter | `t.deadline` SEUL | `src/modules/koordination/components/TeamleiterBereich.jsx:801` |

Conséquence directe et vérifiable par lecture. La tuile « überfällig » affiche un compte calculé sur la Frist opposable, et le clic pose le filtre `fristBis = aujourd'hui` qui, lui, sélectionne sur `deadline`. Le chiffre de la tuile et le nombre de lignes affichées après le clic peuvent donc différer, exactement pour les tâches dont l'organisation a été acceptée à une autre date. C'est la même famille de faute que celle déjà réparée le 17.09 dans le tableau de l'Überwachung, commentée en `TeamleiterBereich.jsx:1322`, mais sur une autre autorité.

### 8.7 Les bancs qui protègent cette zone

| Banc | Ce qu'il fige |
|---|---|
| `src/modules/koordination/__tests__/agenten-aufgabe-rueckmeldung-pruefung.test.js` | Le cycle `erledigt` puis `geprueft` ou `unzureichend`, et ses deux gardes |
| `src/modules/koordination/__tests__/agenten-r20-aufgaben-schreibtor.test.js` | La porte d'écriture |
| `src/modules/koordination/__tests__/agenten-szenario-s64-die-aufgabe-die-eine-abteilung-annimmt.test.js` | Texte source de `TeamleiterBereich.jsx`, plus logique et dépôt. La décision 22 y est en jeu |
| `src/modules/koordination/__tests__/agenten-format-alle-aufgaben.test.jsx` | Texte source de la mise en page d'ALLE AUFGABEN |
| `src/modules/koordination/__tests__/agenten-bau7-verworfen-ist-absicht.test.js` | Le fait que `verworfen` reste lisible |
| `src/modules/koordination/__tests__/agenten-renvoi13-die-geloeschte-delegation.test.js` | La suppression motivée et sa cloche |
| `src/modules/todo/__tests__/agenten-aufgabe-detail-oeffnet-sich.test.jsx` | Texte source de `TodoEcke.jsx` pour le dépliant de détail |
| `src/modules/todo/__tests__/agenten-todo-die-tonne-fragte-nicht.test.js` | La corbeille qui demande avant d'effacer |
| `src/modules/todo/__tests__/agenten-r20-kalender-und-vorschlaege.test.js` | Le calendrier et les propositions automatiques. **Ce banc protège le calendrier actuel, donc le défaut 8.6** |
| `src/modules/todo/__tests__/n154-frist-am-ereignis.test.js` | L'échéance d'une proposition automatique |
| `src/modules/koordination/__tests__/agenten-bau-organisation-und-pruefung-zurueck.test.jsx` | Le retrait d'une organisation et d'une Endabnahme, par rendu réel |

---

## Synthèse des trois risques de régression

1. **Update 6.** Plus de quinze bancs lisent le texte source des écrans de Koordination. Celui qui bloque le plus est `agenten-gf-berichte-lesen.test.js`, qui exige littéralement la forme de l'appel `frage(...)`. Tout vrai lecteur le fera tomber. Le banc devra être RÉÉCRIT en même temps que l'écran, et non désactivé, sinon la règle « le texte entier, jamais tronqué » perd son gardien.
2. **Update 7.** Retirer une vue du menu ne suffit pas. Les noms de vues sont écrits en dur dans la table d'escalade (`logic.js:1312`, les `push` de `:1323` à `:1351`) et dans les tables de destination des cloches. Un retrait sans redirection produit des boutons « Öffnen » qui disparaissent en silence, parce que l'affichage est conditionné par `istErreichbar`.
3. **Update 8.** Aligner le calendrier sur `massgeblicheFrist` est une correction juste, et elle changera la position de tâches déjà affichées. Le banc `agenten-r20-kalender-und-vorschlaege.test.js` protège le comportement ACTUEL ; il faudra décider s'il fige un défaut ou une règle.

---

## Ce qui reste à trancher par le propriétaire

1. **Le lecteur de Bericht remplace-t-il la petite boîte partout, ou seulement chez la Geschäftsführung ?** Le code de lecture est écrit deux fois, aux lignes `GfCockpit.jsx:515` et `TeamleiterBereich.jsx:153`. Refaire un seul des deux laisserait deux lectures différentes du même rapport.
2. **Un Bericht doit-il porter un chantier et une Schicht ?** L'objet ne les a pas aujourd'hui. Les ajouter est une migration de forme sur tous les rapports existants, et l'énoncé de l'update 6 les demande dans le lecteur.
3. **Qui peut ajouter une pièce après dépôt, et jusqu'à quand ?** La règle symétrique existe pour le retrait, `darfAnlageEntfernen` bloque dès que le rapport est lu. Faut-il la même borne pour l'ajout, ou l'ajout reste-t-il ouvert avec sa date propre ?
4. **Combien de lecteurs un Bericht doit-il retenir ?** Aujourd'hui, un seul, le premier, par choix commenté. Un historique complet est une écriture de plus à chaque ouverture.
5. **Le radar de `koord` et le MORGEN-DIGEST de `gfcockpit` fusionnent-ils ?** Ce sont deux listes d'alerte voisines, jamais identiques, pour un seul métier. Si oui, laquelle porte le nom.
6. **Quelles vues sortent du menu ?** Sur la matrice du 7.2, quatre vues n'offrent aucune décision propre : la carte LAGE HEUTE, le tableau ÜBERWACHUNG ALLE ABTEILUNGEN, le MITARBEITER-DASHBOARD, et le formulaire court AUFGABE ZUWEISEN de la direction. Les retirer suppose de rediriger leurs anciens liens.
7. **`bestaetigungOffen: 0` est-il un oubli ou une décision ?** La ligne `TeamleiterBereich.jsx:297` empêche à jamais l'alerte « Schicht nicht bestätigt » de sortir dans la vue `koord`, alors que la règle existe et que le digest de la direction, lui, la compte.
8. **La correction du calendrier vers `massgeblicheFrist` est-elle rétroactive ?** Des tâches changeront de case le jour du correctif. Le banc `agenten-r20-kalender-und-vorschlaege.test.js` fige le comportement actuel.
9. **Faut-il fermer la garde conditionnelle de `repository.js:284` ?** Aujourd'hui, un appel qui ne nomme pas sa rolle passe. Fermer cette porte protégerait l'auto-validation contre tout écran futur, et fermerait du même coup le cycle de statut ouvert que la fiche `teamleiter-aufgabe-statut` décrit comme voulu.
10. **La commande « attribuer » sur une ligne existe-t-elle un jour ?** Réassigner passe aujourd'hui par le formulaire de création. C'est le seul verbe de l'update 8 qui n'a aucune surface.
11. **Le motif de blocage, la dépendance et la preuve de réalisation sont trois champs neufs.** Ils supposent une migration de l'objet tâche, que l'énoncé autorise à condition de l'expliquer. Le périmètre exact reste à fixer.
