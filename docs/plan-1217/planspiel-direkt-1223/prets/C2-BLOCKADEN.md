**Épreuve à lancer avant la pose** : `npx vitest run --config src/__tests__/c2-blockaden-1223/epreuve.config.js` (34 essais, environ 1 minute ; une fois avec `TZ=UTC`, une fois avec `TZ=Europe/Berlin`)

# C2-BLOCKADEN — « An 263 Stellen geht es nicht weiter » (23.12.2026)

Branche `c2/blockaden-1223`, base `309f79cdf0e`. Rien n'a été écrit ni lu en production.

## PRÊT, dans l'ordre conseillé

| Lot | Ce qu'il change | Migration | Clé (toutes AUS) |
|---|---|---|---|
| 1 · `a41696f4a9f` | Planspiel : un message lu ne bloque plus, une info n'a pas de délai | – | aucune, défaut certain |
| 2 · `a93a6d1f13f` | Les dossiers des Abläufe supprimés le 17.12. ne se montrent ni ne se comptent plus (`liste`, `meine`). Le Monatsabschluss reste | – | suit `hotfix:alt_weg_1217`, déjà en place |
| 3 · `72f5a322a4c` | Un Vorschlag se prend (« Ja, ausführen »), une erreur se reprend ou se retire ; la carte se voit aussi dans « Mein Zwilling » (vue Fokus) ; 1 000 ordres lus au lieu de 200 | `20261223140000` | `zwilling:vorschlag_ja_1223` |
| 4 · `dacc5d30f78` | Un profil sans personne a un remplaçant ; un compte jamais ouvert ne compte pas comme une personne | `20261223141000` | `zwilling:ersatz_person_1223` |
| 5 · `17bdfb7e411` | Contrôle chaque heure, une cloche par jour à la Geschäftsführung, carte « Warum geht es nicht weiter? » ; retrait automatique des doublons et des faits disparus, avec la raison | `20261223142000` | `zwilling:warum_stau_1223`, `zwilling:selbst_aufraeumen_1223` |
| 6 · `045d486da53` | 14 jours sans réponse : « abgelaufen », revient après 7 jours si le fait existe encore ; vieilles cloches d'information du bureau retirées ; fonction qui ferme les anciens dossiers | `20261223143000` | `zwilling:selbst_aufraeumen_1223`, `zwilling:meldungen_ablegen_1223` |
| 7 · `ca641727a27` | La règle du lot 1 aux deux autres endroits (intérieur Signale, file dérivée) | – | aucune, défaut certain |
| 8 · `dc32ee4c4c7` | Le passage de l'heure reste court : 400 cloches de comptes désactivés et 1 000 vieilles informations au plus | `20261223143100` | aucune de plus |
| 9 · `f068116018b` | Bewertung tranchée, Nachweis repris dans l'Akte, Absage d'un jour passé : retirés avec la raison, anciens compris | `20261223143200` | `zwilling:meldungen_ablegen_1223` |
| 10 · `bc2d676d7e3` | Planspiel : 234 écarts d'heures = une ligne « Ist-Stunden Oktober und November prüfen: 234 Fälle », chez la Lohnbuchhaltung ; rien n'est fermé | – | aucune |

- Anciens dossiers : la migration ne ferme rien. Le geste est dans `docs/plan-1217/compte2/besoins/blockaden-1223-ALTE-DOSSIERS.sql` : d'abord compter, puis fermer. Le retour est écrit.
- Montée après 7 jours : c'est la cloche du jour (lot 5), qui compte les Vorschläge de plus de 7 jours chez la Geschäftsführung.
- Migrations dans l'ordre 140000 → 141000 → 142000 → 143000 → 143100 → 143200 → 144200 (chacune a besoin des précédentes). Inverses dans l'ordre contraire ; les trois tables restent.
- Chaque migration se pose AVANT d'allumer sa clé. 142000 crée le job `zwilling-stau-waechter` (minute 38) ; clés AUS, il ne fait rien.
- La limite de 1 000 lignes (140000) agit dès la pose, sans clé.
- Ordre d'allumage conseillé : `warum_stau` (il ne fait que compter), regarder un jour, puis `ersatz_person`, `vorschlag_ja`, enfin `selbst_aufraeumen`.
- **`zwilling:vorschlag_ja_1223` : après le « Ja », l'écriture part vraiment** (par exemple la demande de document au salarié).

## L'épreuve demandée
`src/__tests__/c2-blockaden-1223/blockaden-pglite.test.js` : rouge si un ordre, un fait, une étape ou une cloche peut attendre sans personne d'actif ou sans moyen d'être fermé.
**Limite** : elle est dans la liste d'exclusion PGlite, comme tous les bancs PGlite du dépôt. Elle ne tourne donc PAS seule dans la suite ; COORD2 la lance à part avant la pose (accord du 23.12., 14:31).

## Joué
- L’épreuve PGlite : 21/21 en UTC et à Berlin, inverses et nouvel aller compris.
- Dossiers touchés, à Berlin et en UTC : `lib/vernetzung`, `zwillingRegler`, `planspielFassung/direkt`, `modell1222/domaenen`, `tagesbericht` ; à Berlin seulement : `notifications`, `plan1222/ablaeufe`.
- Gardes de textes, de gestes, de migrations et de la liste PGlite ; build ; lint (aucune erreur nouvelle).
- Quelques essais dépassent 20 s quand plusieurs suites tournent ensemble ici ; rejoués seuls, ils sont verts.

## Pas joué
- Les bancs PGlite voisins (`ausfuehrer-v5`, `bekannte-auftraege-1223`, `ja-veraltet-1220`, `wirkung-v6`, `fassung-ablegen`, `vertretung`) : exclus par la liste du dépôt.
- La suite entière. La carte « Warum geht es nicht weiter? » a été regardée dans Chromium (1200 et 390, données inventées, sans la feuille de style de l'app) ; l'app entière, non.
- La vitesse en production. Au banc (1 941 ordres, 5 000 cloches, 3 500 faits, inventés) : passage entier 422 ms au plus, lecture de la carte 63 ms (deux séries en même temps). Avant le lot 8 : 511 à 541 ms.

## Rouges qui étaient là avant (vérifiés sur la base)
- `n301-das-kreuz…` : le portail de `planspielFassung/stopp/StoppEmpfang.jsx` n'est pas inscrit.
- `app-kopplung` ⑤ : dépasse 20 s sur ce conteneur ; vert avec 60 s.

- `ueberwachung-r8` (la ligne citée de `ZwillingAuftraege.jsx`) et `dossier-warum-1219` (fichiers épinglés).
- `ville-autopilot-chromium` : son montage ne se construit pas (fichier manquant), pareil sur la base.

## Pas réparé ici
- Dans la carte, « Kritische Meldungen » n'a pas de bouton : la cloche n'a pas d'adresse dans l'app. Le texte dit quoi faire.
- Une Absage reste ouverte jusqu'à la fin de son jour, même si un Ersatz est posé avant. Une Absage sans date lisible dans son texte n'est jamais fermée par le serveur.
- Les Nachweise sans Sperre : chez C2-SPERRE. Les propositions groupées par sorte : chez Z1 (compte 4).
- Une alarme critique confirmée par une personne reste ouverte chez les autres.
- `zwilling_netz_spiegeln()` et l'ancien lanceur voient les vieux dossiers tant qu'ils sont ouverts ; une fois fermés, le premier les saute. `n3_traeger_ohne_recht()` n'est pas touché.
- La Lohnbuchhaltung n'a pas de remplaçant, exprès : l'écran le dit quand son profil n'a personne.

## Au compte 4
- Conflit attendu dans `ZwillingAuftraege.jsx` : garder leur version et y remettre `zusatzGeste` (trois boutons), `zeige` et `auftraegeDazu`. Trois fichiers générés sont aussi en conflit : relancer leurs scripts.
- Leur page « Zwilling-Steuerung » doit monter `<WarumStau />` ; leur « Mein Zwilling » doit offrir les mêmes boutons.
- Si `ProjektAuftraege` et `auftraegeDazu` sont montés ensemble, les ordres des projets se voient deux fois : n'en garder qu'un.
- Je n'ai touché ni `vernetzung_tick`, ni `zwilling_auftrag_nein`, ni `zwilling_bereich_stopp_aufheben`, ni `netz_motor_stufe`.

## Ajouté le 23.12., après 16:29
- La preuve pour le Chef, cause par cause, et la requête unique qui la vérifie : `C2-BLOCKADEN-NACHWEIS.md`.
- Le premier passage des ordres échus à l'ouverture de l'app : `bb5d0aeea23`.
- « Zuordnungsvorschläge suchen » au serveur : pas construit, un nombre est à lire d'abord : `C2-ZUORDNUNG-SUCHEN.md`.

## « Das macht: … » (COORD2 16:29, point 2)
Chaque étape du catalogue dit maintenant qui en répond, dans l'app et dans les données du Planspiel. Aucune migration, aucune clé, aucun droit changé. Détails et deux patchs à poser : `C2-WER-MACHT-ES.md`.
Joué en UTC et en Berlin : `c2-plafonds-1223`, `c2-blockaden-1223`, `plan1222`, `planspielFassung`. Restent rouges, avec ou sans ce lot : `ansicht-1222-chromium`, `ville-autopilot-chromium` ; et, joués en UTC seulement, `ablaeufe-v2-1216`, `dossier-warum-1219`, `ueberwachung-r8`.

## La recherche des Zuordnungen au serveur (COORD2 17:10)
Migration 20261223144100 (après 140000 et 141000), clé `zuordnung:suchen_server_1223`, éteinte. Le serveur propose chaque heure une Baustelle pour les Tankbelege et les pièces des demandes ; une personne décide. Détails : `C2-ZUORDNUNG-SUCHEN.md`.
Joué : `zuordnung-pglite` 11/11, `datencenter`, `r355-p20`, `t10-gs` en UTC et en Berlin ; en UTC aussi `m2-s-droits`, `zwillingRegler`, `lib/vernetzung`, `hygiene-base`. Restent rouges sans ce lot aussi : `dossier-warum-1219`, `ueberwachung-r8` (une ligne citée), `regler-1213-schirm` (délai de 20 s). Pas joué : une vraie base, l'écran dans un navigateur.

## Une vieille information n'est pas un travail (COORD2 17:43)
Migration 20261223144200, après 143200 ; aucune clé nouvelle (`zwilling:meldungen_ablegen_1223`). Les sortes et les règles sont dans `docs/schalter/zwilling-meldungen-ablegen-1223.md`.
Une différence voulue avec l'ordre : un rappel `netz_motor` dont l'étape est encore ouverte reste, même après 14 jours. Le retirer cacherait un travail.
Joué avec le lanceur du haut de cette fiche : 34/34 en UTC et en Berlin. Pas joué : une vraie base.
