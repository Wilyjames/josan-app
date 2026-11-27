# RENDU · M8 heute — le Bericht du jour d'abord (HOTFIX 27.11.2026)

Demande de la propriétaire (verbatim) : « le Tagesbericht du jour doit être rapidement disponible… le Mitarbeiter ne doit pas trop souffrir pour écrire son Tagesbericht du jour… la GF ne doit pas trop souffrir pour lire le Bericht du jour ».

- Branche : `m3/tb-heute`, partie de la prod `8e72f6ad8e`, puis fusion de `m3/tb-hotfix-espace` @6a492b45dd (la prod depuis 02:07Z) : même base que la prod.
- Tout est sous la clé `tagesbericht:design` SEULEMENT. Clé AUS : les octets de la prod, vérifiés par `heute-aus-empreintes.test.jsx` (empreintes prises sur 8e72f6ad8e par ce banc).
- Aucune migration, aucune table, aucun droit, aucune RPC neuve. CSS : un bloc NEUF « M8 heute » en fin de `src/styles/tagesbericht.js`, aucune règle existante touchée.

## Clics et écrans, avant → après

Comptés depuis l'entrée dans l'app (profil choisi), au bureau ; téléphone entre parenthèses (ouvrir le menu compte pour un geste).

| Parcours | Avant (prod) | Après (clé design) |
|---|---|---|
| **Écrire** : jusqu'au 1er caractère dans « Erledigt » | 2 clics, 1 écran : menu « Mein Tagesbericht », clic dans le champ. **+1** si la dernière vue gardée était Monat, KW ou Jahr. (Téléphone : 4 : menu, entrée, déplier l'Aufgabe, toucher le champ.) | **1 clic**, 1 écran : menu « Mein Tagesbericht » ; l'écran s'ouvre sur aujourd'hui, vue Tag, le curseur dans « Erledigt » de la première Aufgabe encore vide, dépliée. (Téléphone : 2 ; certains claviers virtuels ne s'ouvrent qu'au toucher d'un champ déjà focalisé : au pire 3.) |
| **Statut + heure** du jour | 2 gestes : la puce du statut, puis « Wie immer · 09:00–17:30 » | **1 geste** : « Wie immer · Büro · 09:00–17:30 » pose statut ET heure (habitude = statut du dernier rapport, heure = zeitVorschlag ; proposé, jamais écrit sans le geste) |
| **Lire** : savoir qui a rempli aujourd'hui | 2 clics : menu « Tagesberichte · Team », onglet Kalender, puis chercher la colonne du jour | **1 clic** : menu ; la carte « Heute » est en tête du Cockpit, avant les Kennzahlen, avec la date du jour |
| **Lire** : le Bericht du jour d'une personne | 3 clics : menu, Lesen, la personne (**+1** si la vue gardée du lecteur n'est pas Tag). Par la carte Schnellzugriff : le mois s'ouvre au 1er, puis Tag et « Heute » : 4 | **2 clics** : menu, la personne dans « Heute » (lecture, vue Tag, aujourd'hui) ; ou menu, onglet Lesen : le premier Bericht du jour pas encore ouvert |
| **Lire** : passer au Bericht suivant | 2 clics : « ‹ Andere Person », la personne | **1 clic** : « Weiter: <Name> › » ; au bout : « Alle Berichte von heute durchgesehen » |

## Ce qui a été fait

**A · Mitarbeiter** (`MeinTagesbericht.jsx`, `TagEditor.jsx`, `SchnellLeiste.jsx`)
- Sa propre saisie s'ouvre toujours sur aujourd'hui, vue Tag (la vue gardée reste gardée, elle ne s'impose plus à l'entrée).
- Curseur dans « Erledigt » de la première Aufgabe dont Erledigt est vide (sinon la première), dépliée. Une fois par jour monté ; jamais en lecture, jamais pour un jour futur, jamais par-dessus un focus déjà choisi, jamais avec une saisie proposée (40001, brouillon plus vieux). C'est un état d'écran : rien n'est écrit.
- « Wie immer · <Statut> · hh:mm–hh:mm » quand le statut est vide et qu'une habitude existe.
- Barre collante : la `.tb-schnell-leiste` existante (seule `position:sticky`), « Tag fertig », « x von n Aufgaben », et « ✓ Automatisch gespeichert · hh:mm ».
- Inchangé : rien n'est effacé ; brouillons, 40001 et Neu laden comme avant ; `kompaktZiel = false` (jamais « Zielbezug & Hindernisse ») ; un seul « Geplante Tätigkeiten », à la fin du jour.

**B · GF** (`HeuteKarte.jsx` neuf, `TagesberichteTeam.jsx`, `PersonLeser.jsx`)
- Carte « Heute » en tête du Cockpit (avant Offene Punkte et les Kennzahlen) : date du jour, « x von n abgegeben », colonnes « Abgegeben » (un bouton par personne : statut, heure) et « Noch nicht abgegeben ».
- Un clic → l'onglet Lesen, la personne, aujourd'hui, vue Tag, en lecture. « Weiter » suit l'ordre de la carte.
- L'onglet Lesen, ouvert depuis un autre onglet sans personne choisie, se pose sur le premier Bericht du jour pas encore ouvert.
- Données : `useTeam(heute, heute)` (RPC existante `tagesbericht_team`) ; clé AUS, la requête ne part pas.

## Données qui manquent (non inventées)
- **« Envoyé »** : l'app n'a pas d'acte d'envoi (« Tag fertig » enregistre). « Abgegeben » = le jour compte comme saisi (`teamTagErfasst` : un texte, ou Urlaub/Krank/Frei), la règle du Cockpit.
- **« Lu / non lu »** : l'app ne garde AUCUNE trace serveur de la lecture d'un Bericht par la GF (le « gelesen » du Dialog ne vaut que pour les messages). « Premier non lu » = premier pas encore ouvert **dans cette session** (marque « geöffnet », état d'écran, rien n'est écrit). Une vraie trace demanderait une table et une RPC : hors de ce hotfix.

## Captures (démo de la maison, noms inventés)
`docs/tagesbericht/captures-heute/`, à 390, 768, 1024, 1440 et 1920 px, pleine page, souris hors écran :
- `avant-mein-*`, `avant-cockpit-*`, `avant-lesen-*` : la prod (6a492b45dd), clés de la prod + design ;
- `apres-mein-*` (curseur dans Erledigt), `apres-cockpit-*` (carte Heute), `apres-lesen-*` (Lesen sur le premier Bericht du jour), `apres-heute-lesen-*` (clic dans Heute), `apres-weiter-*` (après « Weiter »).
- Horloge : la démo est créée le 11.12.2026 puis l'horloge recule au vendredi 27.11.2026, pour que « aujourd'hui » soit rempli par deux personnes (Carla, David) et vide pour deux (Anna, connectée ; Ben). Outil : copie adaptée de `m3c/tools/cap.mjs`.
- Aucun débord horizontal relevé à aucune largeur (scrollWidth − clientWidth = 0).
- Clé `tagesbericht:diktat` éteinte pour les captures : dans Chromium sans tête, le sondage de dictée sur l'appareil fait planter l'onglet dès qu'un champ prend le focus. Reproduit sur la prod (6a492b45dd) par un simple clic dans « Erledigt » : défaut de l'environnement de capture, pas de ce lot. À noter : avec le focus automatique, ce sondage part à l'ouverture au lieu du premier clic (même appel).

## Bancs
`npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles`
- Neufs : `heute-aus-empreintes.test.jsx` (clé AUS = octets de 8e72f6ad8e, 6 cartes × 8 écrans, + sentinelle), `heute-an.test.jsx` (logique de la carte, rendu A et B), `heute-browser.test.js` (Chromium : focus, « Wie immer » en un geste, « Automatisch gespeichert », Heute avant les Kennzahlen, clic, Weiter, Lesen sur le premier non ouvert, clé AUS, aucun débord à 390/768/1024/1440/1920).
- Remesurés à dessein (clé design seulement) : `kompakt-aus-empreintes` (mein tag, mein gestern, mein band, team cockpit sous les deux cartes « saisie an ») ; `signale-ansicht` et `app2-signale-montage` retirent la carte « Heute » avant l'empreinte, comme l'en-tête du Stamm.
- Rouges connus, d'avant le lot (pglite, la date) : `uebergabe-quittung-pglite` ×2, `vorrat-pglite` ⑤.
- Résultat après la fusion du hotfix espace : 2772 verts, 8 rouges = les 3 pglite datés + 5 bancs navigateur qui tournaient en même temps que les captures (machine chargée : heute-browser A①/A②, design3-browser ①, m9-kontext ① ×2). Relancés seuls (`heute-browser`, `design3-browser`, `m9-kontext-browser`) : 56/56 verts.

## Ce qui reste
- Une trace serveur « gelesen » par Bericht (si la propriétaire veut un vrai « non lu ») : migration + RPC, hors hotfix.
- Faire de « Mein Tagesbericht » l'écran d'accueil d'un Mitarbeiter (0 clic) : c'est la coque (`legacy/App.jsx`, `startAnsicht`), hors de ce module.
- Le sondage de dictée qui fait planter Chromium sans tête (clé diktat) : à regarder à part.

droits : code et documents sur m3/tb-heute ; captures sur la démo de la maison ; aucune donnée personnelle
