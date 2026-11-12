# LE RESET DE SEPTEMBRE — CE QUI SURVIT, CE QUI PART

**Décision de le propriétaire**, 02.09.2026, verbatim : « on va commencer l'exploitation
de l'app en septembre.. tout ce qui es la comme donnée de test seront
completement effacer ..sauf les stamdaten , les bases de donnes des mitarbeiter
ou tout ce qui etait entrer avant le tout pemier test », précisée le même soir :
« tout ce qui etait avant tous les tests » survit.

Ce document ne supprime rien. Il **nomme**, sur la production mesurée le
02.09.2026 en lecture seule, ce que le geste devra emporter et ce qu'il devra
laisser. K-1333 au registre.

## La règle, en une phrase

Ce qui porte la marque d'un témoin de campagne part ; tout le reste survit. La
marque est un nom qui commence par `P-`, `T<chiffre>-` ou `TEST` — c'est la
convention que les ticks se sont donnée depuis le 20.07, jamais une supposition.

## Ce qui SURVIT — les chiffres mesurés

| Ce qui est en base | Total | Témoins de test | Survivent |
|---|---:|---:|---:|
| Mitarbeiter (Stammdaten) | 76 | 9 | **67** |
| Kunden (Stammdaten) | 8 | 0 | **8** |
| Fahrzeuge (Fuhrpark) | 48 | 4 | **44** |
| Material (Inventar) | 27 | 3 | **24** |
| Dokumenttypen (Verwaltung) | 7 | 1 | **6** |
| Unterkünfte | 5 | 5 | **0** |

Survivent aussi, sans condition : les **Stammdaten** eux-mêmes (le catalogue des
fonctions, les taux horaires, les règles de Pause, la configuration), les
**comptes et profils** des personnes réelles, l'**historique de paie** des mois
réellement travaillés, et le **Verlauf** (le journal de qui a fait quoi) — un
journal qu'on efface ne prouve plus rien.

## Ce qui PART — nommément

**Mitarbeiter (9)** — P-R01-BUERO, P-R01-GERING36, P-R01-TEILZEIT80,
P-R01-TZ80-OHNE-Z, P-R01-VOLLZEIT, P-R01-WERKSTUDENT, T14-MA-B, T14-MA-C,
T4-MA-STORNO.

**Fahrzeuge (4)** — P-N344-FZ, P-R12-FLOTTE, P-R12-PROTOKOLL, P-R12-WERKSTATT.

**Material (3)** — P-A3-ZYKLUS-KABEL, P-R11-A10-LOESCHEN-mtdwt609,
P-TEST40-Kegel.

**Unterkünfte (5, soit toutes)** — P-TEST49-Unterkunft, P-TEST51-FRIST-NAH,
P-TEST51-LEER-OHNE-BAUSTELLE, P-TEST51-TEILBELEGT, P-TEST69-VERTRAG. Aucune
Unterkunft réelle n'existe en base : ce territoire repart de zéro.

**Dokumenttyp (1)** — P-R07-A10-CASCADE-TYP. Les six autres sont les vrais
types (Bahnarzt-Untersuchung, Ausbildungs- & FIT-Zertifikate, Aufenthaltstitel,
Arbeitserlaubnis, Prüfungsschein, Psychologische Untersuchung).

**Semaines du plan — 13 sur 28.** Les semaines d'exploitation réelle vont de
juin à début octobre 2026. Les treize autres sont des artefacts de campagne, et
deux d'entre elles expliquent à elles seules le défaut n°412 (l'ancre du futur
qui dérapait) : `28.12-03.01.27`, `15.02-21.02.27`, `01.03-07.03.27`,
`08.03-14.03.27`, `04.04-10.04.27`, `14.08-20.08.28`, `11.08-17.08.36`,
`10.08-16.08.76`, `26.07-01.08.77`, `02.08-08.08.77`, `26.12-01.01.78`,
`02.01-08.01.78`, `30.01-05.02.78`.

**Le territoire `demo:`** — une soixantaine de clés `demo:state:*`,
`demo:plan:*`, `demo:app:stammdaten`. C'est le bac à sable de la démonstration,
séparé de la production depuis toujours : il part en bloc, sans examen.

## Ce qui reste à trancher avant le geste

1. **Les comptes de rôle de campagne** (`p-rolle-*@josan-test.invalid`, sept
   plus celui du Mitarbeiter de test) : ils ne sont pas des données, ce sont les
   instruments de mesure. Les garder permet de continuer à prouver les écrans
   après le passage en exploitation. Recommandation : **les garder**.
2. **Les témoins cités par des clefs encore ouvertes du registre** : effacer
   P-R01-VOLLZEIT emporte le sol de plusieurs sondes du dossier R01, et le
   compte Mitarbeiter de test qui le pointe. Recommandation : jouer d'abord les
   rejeux d'écran qui restent, effacer ensuite.
3. **Une sauvegarde datée avant le geste.** La base porte déjà
   `backup:werksreset:latest` et `backup:admin_reset:latest` : le mécanisme
   existe, il faut s'en servir et vérifier la sauvegarde AVANT, pas après.

## Comment le geste se fera

Jamais à la main, clé par clé. Par l'outil de l'app (le Werksreset de l'écran
Speicher, qui écrit sa propre sauvegarde), ou par un script unique, relu, qui
n'emporte que les noms listés ici et qui se prouve d'abord sur PGlite en double
application — la leçon du 02.09 sur la migration n°403 vaut ici aussi.

Mesuré en lecture seule le 02.09.2026 (`scripts/v10/tmp/_tmp-reset-inventar.mjs`,
`_tmp-reset-namen.mjs`, hors git).
