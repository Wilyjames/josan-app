# L5 paie · AUS contre EIN, en lecture seule — mode d'emploi pour M4

M3.t40e5, 14.11.2026, ordre B1 du propriétaire (via M4 04:39Z, M3 04:43Z).
**M4 joue ces scripts seul, en prod.** Moi (M3.t40e5), je n'ai rien lu en prod ni au staging. Tout est testé
en local sur des mondes inventés (personnes « Fiktiv … ») et sur PGlite avec toutes les migrations,
sous le piège réseau (0 tentative sortante), sur le code de ma branche ET sur le code en prod (86cba9abef).

## Ce qui est garanti
- **SQL en SELECT seulement**, chaque fichier dans `begin transaction … read only; … rollback;` :
  Postgres refuse lui-même toute écriture (testé). Aucun DELETE, UPDATE ni INSERT.
- **Le script node ne se connecte à rien** : il lit le fichier d'export et écrit un fichier.
- **Bus = nombres seulement.** Le résumé (stdout du script, ou les fichiers SQL sans « PRIVE ») ne contient
  ni nom ni montant : le nombre de personnes touchées, la clé, les champs en cause, les mois.
- **Le détail nominatif reste privé** : `--sortie-privee` est REFUSÉ dans un dossier sous un dépôt git
  (donc jamais dans le bus). Les fichiers `*-PRIVE.sql` sortent des identifiants : jamais sur le bus.

## Les 6 clés
| Clé | Nature | Outil |
|---|---|---|
| lohn:bestaetigt_ein_richter | calcul de paie | `l5-paie-aus-ein.mjs` |
| lohn:feiertag_stundengenau | calcul de paie (Stichtag 01.12.2026 : avant, rien ne change) | `l5-paie-aus-ein.mjs` |
| lohn:minijob_baustelle_mindest | calcul de paie | `l5-paie-aus-ein.mjs` |
| lohn:urlaub_ohne_vertrag_unbezahlt | calcul de paie | `l5-paie-aus-ein.mjs` |
| lohn:abrechnung_nur_lohn | garde serveur (déclencheur, 20261112431400) | `garde-abrechnung-nur-lohn.sql` |
| buero:alter_monat_sperre | garde serveur (déclencheurs Büro, 20261113432280) | `garde-buero-alter-monat-sperre.sql` |

## Pas à pas (M4)
Préparer un dossier privé HORS de tout dépôt, ex. `~/l5-prive/` (`mkdir -m 700 ~/l5-prive`).

1. **Le code** : un checkout du commit EN PROD (aujourd'hui 86cba9abef), avec `node_modules`
   (`git worktree add --detach ~/l5-app 86cba9abef` puis `npm ci`, ou un lien vers les node_modules d'un checkout voisin).
2. **L'export (prod, lecture seule)** :
   `psql "<connexion prod>" -qAt -v ON_ERROR_STOP=1 -f export.sql -o ~/l5-prive/export.json`
   (un JSON d'une ligne : la carte read_from et les clés app_state que la paie lit. Si une valeur n'est pas
   un JSON valide, la requête s'arrête et rien n'est écrit nulle part.)
3. **Les 4 clés de calcul** (aucune connexion) :
   ```
   for c in lohn:bestaetigt_ein_richter lohn:feiertag_stundengenau lohn:minijob_baustelle_mindest lohn:urlaub_ohne_vertrag_unbezahlt; do
     node l5-paie-aus-ein.mjs --cle $c --export ~/l5-prive/export.json --app ~/l5-app \
       --sortie-privee ~/l5-prive/$c.csv --monate 2026-10,2026-11,2026-12 [--bis 2026-11-14]
   done
   ```
   stdout = la ligne de bus, par exemple :
   `2026-11 : 3 personne(s) touchée(s) sur 41 · champs : aufstockung, brutto`.
   Le CSV privé : une ligne par personne × mois qui bouge, chaque champ AUS et EIN, et l'écart brut.
   `--bis` = le dernier jour payable, comme l'écran (sans `--bis` : le mois entier, plan futur compris).
4. **Les 2 gardes (prod, lecture seule)** :
   `psql "<connexion prod>" -qA -v ON_ERROR_STOP=1 -f garde-abrechnung-nur-lohn.sql`
   `psql "<connexion prod>" -qA -v ON_ERROR_STOP=1 -f garde-buero-alter-monat-sperre.sql`
   → une ligne de nombres, à recopier sur le bus telle quelle. Le détail, si besoin, avec les fichiers
   `*-PRIVE.sql`, sortie dans `~/l5-prive/` (`-o`), jamais sur le bus.
5. Après la décision : supprimer `~/l5-prive/` (`rm -rf "${HOME:?}/l5-prive"`).

## Ce que « personnes touchées » veut dire
- **Clés de calcul** : personnes (lignes Baustelle par nom, lignes Büro par fiche) dont au moins un champ
  du Lohn-Monat diffère entre AUS et EIN (stunden, grundlohn, zuschlaege, abwesenheiten, aufstockung, azk,
  brutto, vma ; « ligne » = la personne n'apparaît que d'un côté). Le reste de la carte read_from vaut ce que
  dit l'export ; seule la clé testée est forcée (forceur de banc du module : `…Setzen(false)` puis
  `…Setzen(true)`, puis `…Setzen(null)`).
- **lohn:abrechnung_nur_lohn** : comptes actifs qui écrivent `state:zeitbefunde` (droit `schreiben.<domaine>`
  de `app_state_schreibmatrix`) SANS `sonder.zeit_abrechnen` : EIN, ils ne peuvent plus ajouter, changer ni
  retirer une entrée « abrechnung ». Borne haute (un compte qui n'ouvre jamais l'écran compte aussi). Les
  entrées passées ne portent qu'un libellé (`von`), pas un compte : leur nombre est donné, pas leur auteur.
- **buero:alter_monat_sperre** : personnes (mitarbeiter_ref) avec au moins une ligne Büro non supprimée dans
  un mois Büro clos ou un mois dont le Lohn est libéré : EIN, ces lignes ne peuvent plus SORTIR de ce mois
  (changement de date ou de personne). Rien ne change pour un mois ouvert.

## Limites déclarées
1. Même calcul que `scripts/ln-abgleich-vergleich.mjs` (`lnAbgleichVergleich.js#rechne`) : **pas d'Ausgleich
   d'un mois rouvert** (lohnAusgleich) et **pas de Zeitbefund** (`befund`) dans la v1. Les deux sont les mêmes
   pour AUS et EIN ; un écart qui ne passe QUE par eux ne serait pas vu.
2. `lohn:bestaetigt_ein_richter` ne bouge rien si `state:lohnkonfig.nurBestaetigt` est AUS (la paie ne lit
   alors pas les confirmations) : 0 est alors la vraie réponse.
3. `lohn:feiertag_stundengenau` : Stichtag 01.12.2026 ; il faut `--monate` avec 2026-12 pour voir un effet.
4. Les clés app_state sont lues dans `app_state` (la source d'écriture ; les tables KV en sont le miroir de
   même version).
5. Clés D13 et lohn:mineurs_0711 : pas encore, à faire quand le 39 est en prod (ordre B1, 2e partie).

## Tests locaux (aucune connexion)
`bash test/lancer-tests.sh <checkout de l'app>` : mondes inventés (`test/monde-invente.mjs`), un cas qui change
et un témoin par clé de calcul, refus de la sortie privée dans un dépôt, puis `test/pglite-sql.mjs` (PGlite,
toutes les migrations : export à l'identique, READ ONLY refuse l'écriture, comptes des deux gardes, base
identique après les 5 SQL). Résultat ici : 19 tests VERT (TOUT VERT) sur ma branche ET sur 86cba9abef, 0 tentative sortante.
