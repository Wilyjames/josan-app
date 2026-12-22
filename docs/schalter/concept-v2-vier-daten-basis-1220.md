# concept:v2_vier_daten_basis_1220 — V2 · Zeit: die vier Daten eines Fakts (echte Daten) (n°105, lot 16, compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_vier_daten_basis_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et**
l'écran Zeit (`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN. Lue par le client seulement
(`src/modules/v2/ansicht/zeitluecken1220/vierDaten.js`, `vierDatenAn` : « an » strict des deux clés).

**Retour** : concept §13.2 l. 941 « conserver la date d'effet, la date de déclaration, la date de réception par Josan et la date de dernière
vérification ». L'écran Zeit montrait les quatre dates sur la copie de référence seulement ; la base n'en garde que deux.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Vier Daten je Fakt » (lecture seule) : pour chaque fait ouvert déjà
servi à ce profil (au plus 20, les plus récemment reçus), la sorte d'objet, la source et Wirkung · Meldung · Eingang bei Josan · Letzte Prüfung
en heure de Berlin (TT.MM.JJJJ hh:mm). Une date que la base ne garde pas → « nicht hinterlegt » (jamais reconstruite). Tant que la migration
n'est pas posée, la carte le dit : « Wirkung, Meldung, Letzte Prüfung: in der Datenbank nicht hinterlegt ».
Calcul : UNE fois, au montage de la carte ; rien au démarrage de l'app, rien dans le relais appStand ; clé AUS : rien n'est lu ni calculé.

**Profil** : Geschäftsführung und Administrator (ligne du plan : chefin, master) ; les faits sont ceux que zwilling_fakten_lesen sert déjà à
ce profil. Mitarbeiter : rien n'est lu. Faits de paie et d'absence (règles protégées) écartés et seulement comptés.

**Empfehlung: an** (22.12, C2-NICHT-GELESEN P6b, décision COORD2 06:37Z : le code marche sans la migration — dates « nicht hinterlegt » — ; avec la migration 20261222130100 posée, les dates d'un producteur sont hinterlegt).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun titre libre, aucun objet référencé,
aucun id à l'écran. La paie n'est ni lue ni importée.

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219`. Seul : aucun effet visible.

## Ce qui est lu (aucune requête neuve)

| Source | Champs | Règle |
|---|---|---|
| Faits déjà lus par la file du Zwilling (`zwilling_fakten_lesen`, porte `v2FaktenLesen`) | objekt_art, quelle, erste_am ; après la migration : letzte_am, wirkung_am, gemeldet_am | Porte non posée ou en erreur → « Fakten: nicht gelesen » |

## Migration — mise en forme pour la pose (22.12, P6b) : `supabase/migrations/20261222130100_vier_daten_basis_1220.sql`, inverse `supabase/rollback/20261222130100_vier_daten_basis_1220_inverse.sql`, preuve PGlite `src/__tests__/c2-nicht-gelesen-p6b-1221/vier-daten-basis-pglite.test.js` (8/8 UTC+Berlin). Aucune table créée : pas de ligne tabellen_klassen. Texte d'origine ci-dessous.

### Migration (écrite par le compte 3, 20.12)
`docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220.sql` et `…_inverse.sql` : deux colonnes nullables (`wirkung_am`,
`gemeldet_am`) sur `public.zwilling_fakten` ; un déclencheur recopie `daten.wirkung_am` / `daten.gemeldet_am` d'un producteur serveur ;
`zwilling_fakten_lesen` = corps de 20261219540000 + `letzte_am`, `wirkung_am`, `gemeldet_am`. Sans elle, le code marche (dates « nicht hinterlegt »).
Reste ouvert : aucun producteur ne fournit encore ces deux dates ; un fait publié par le client passe par `zwilling_daten_filtern`, qui ne
garde pas ces clés (à brancher par producteur, hors de ce lot).

## Standardwerte
`MAX_ZEILEN` = 20 lignes (lisibilité, pas un seuil métier) ; fuseau : Europe/Berlin (kern/zeit.js).

## Rückweg
Clé « aus » : `vierDatenDazu()` rend null — aucun hook, aucune lecture, aucun nœud : écran Zeit identique **à l'octet** (banc).
En base : l'inverse ci-dessus. Retrait complet : `ansicht/zeitluecken1220/vierDaten.js`, `VierDaten.jsx`, la fonction `vierDatenDazu` de
`dazu.js`, l'appel dans `V2ZeitBand.jsx`, l'ajout en fin de `zeit/genau.js`, la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/zeit/genau.js` (ajout `vierDatenBasis`), `src/modules/v2/ansicht/zeitluecken1220/{vierDaten.js,VierDaten.jsx,dazu.js}`,
`src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (2 lignes), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, la migration écrite.

## Bancs
`src/modules/v2/zeit/__tests__/vier-daten-basis-1220.test.js` (UTC + Europe/Berlin) ; `src/modules/v2/zeit/__tests__/vier-daten-basis-1220-pglite.test.js`
(PGlite, NON PROUVÉ sous la garde n°46 : à jouer par COORD2 en mode autorisé).
