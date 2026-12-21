# Interrupteur `read_from["koordination:frist_pflicht_auftrag"] = "an"` (GF-19, K23.9, train 41)

14.11.2026. **Aucune migration** : l'interrupteur est lu dans l'app seule, par le lecteur PUR
`src/lib/schalterKarte.js` (`koordination/logic.js` reste un fichier de fonctions pures, sans import lourd).
Source réécrite sur la tête du jour : `feat/qcm-g1` @d2702ad865 (WIP « ungeprüft »), base du gel 39.
Banc : `src/modules/koordination/__tests__/gf19-frist-pflicht-auftrag.test.js` (5 essais).
État : **AUS partout** (aucune entrée). Rien ne change tant que la clé n'est pas posée.

Décision : Cockpit-Test K3, chapitre 23, K23.9 — « Ein Auftrag zur Bearbeitung braucht einen
Verantwortlichen und einen Termin », tranché par le propriétaire le 30.10 : « obligatoire pour une
tâche donnée à un autre service, facultative pour ses propres tâches ».

## Ce qui était mesuré
Le destinataire était exigé depuis toujours, le TERMIN jamais. Une Aufgabe assignée sans Termin
passait la porte ; elle s'affichait « ohne Termin » et ne devenait jamais überfällig (`istUeberfaellig`
lit `massgeblicheFrist`, donc `null`) : l'Überwachung ne la relance pas, et le service qui l'a reçue
n'a aucune date à opposer.

## Ce que l'interrupteur change
Une seule fonction : `fristPflichtFuerAuftrag(t)` (`src/modules/koordination/logic.js`, fin de fichier).

| cas | AUS | EIN |
|---|---|---|
| Aufgabe déléguée à un AUTRE service, sans Termin | acceptée | **refusée** : « Ein zugewiesener Auftrag braucht einen Termin (K23.9) » |
| même service des deux côtés (`besitzerRolle === zugewiesenVon`) | acceptée | acceptée |
| tâche qu'on se donne (`quelle` ≠ `zugewiesen`) | acceptée | acceptée |
| Vorschlag de la machine (`auto_vorschlag`) | acceptée | acceptée (il naît sans porteur, K26.8) |
| délégation sans auteur nommé (`zugewiesenVon` vide) | acceptée | acceptée |
| destinataire nommé sans service (`besitzerId` seul) | acceptée | **refusée** — on ne peut pas affirmer que c'est le même service ; c'est le côté prudent de l'entscheid, et l'écran propose déjà la date |

**Une seule autorité** : la porte l'exige (`todoFehler`), l'écran marque le champ d'une étoile
(`components/TeamleiterBereich.jsx:558`), le BerichtLeser demande la date
(`components/BerichtLeser.jsx:542`, repère `bericht-leser-aufgabe-frist`), le banc la lit — tous
appellent CETTE fonction, personne ne recopie la condition.

L'ordre des refus ne change pas : titre, destinataire, rôle, priorité, date illisible, statut, source,
**puis** le Termin de K23.9. Une date d'espaces donne toujours « Bitte Datum wählen. », le refus plus
ancien : la porte ne dit pas deux choses.

En édition, la règle porte sur la tâche TELLE QU'ELLE SERA : `koordination/repository.js:257` appelle
déjà `todoFehler({ ...bisher, ...t })` (« rev-koordination 3 »). Une correction partielle qui ne nomme
pas `deadline` ne se voit donc pas refuser une date qu'elle porte depuis le premier jour. Rien à
changer dans `koordination/repository.js`.

`berichtAufgabeVorlage(b, aufgaben, { frist })` prend la date en 3e argument, **saisie et jamais
déduite** de la période du rapport : déduire fabriquerait un engagement que personne n'a pris. Sans
date, la Vorlage part sans `deadline` et la porte refuse, avec son mot, à l'écran. Les deux premiers
arguments ne bougent pas : les appels d'aujourd'hui restent valables.

## Numéros de lignes
Aucun n'a bougé. `koordination/logic.js` (2370 l.), `components/TeamleiterBereich.jsx` (1913 l.) et
`components/BerichtLeser.jsx` (614 l.) ont le même nombre de lignes qu'avant : le bloc neuf est en fin
de fichier, les imports et les ajouts tiennent sur des lignes existantes. Seul `koordination/index.js`
gagne sa ligne d'export (1 citation dans l'arbre, hors de la zone).

## Allumer
```sql
update public.app_config set value = value || '{"koordination:frist_pflicht_auftrag": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : retirer la clé (le cache se relit toutes les 5 minutes, sans redéploiement).

## ETAT-CIBLE.json : non
`docs/schalter/ETAT-CIBLE.json` n'admet que les gardes lues par une **migration** : le banc
`src/__tests__/m2-t12/t12-etat-cible-pglite.test.js` passe au rouge sur une clé d'écran sans migration
(constat de M2.a2-durch, RENDU …xy32, qui a retiré `gf:kachel_nicht_gemessen` et `gf:profil_v2`).
Cette clé-ci est du même genre : elle n'y va pas. La fiche en tient lieu, comme pour GF-07.
À trancher par M4 : faut-il un registre des clés d'écran ?

## Écran à contrôler (nav37, sous « an »)
TeamleiterBereich, formulaire d'Aufgabe : l'étoile apparaît à « Deadline » dès qu'un autre service est
choisi comme destinataire, et disparaît pour son propre service. BerichtLeser : le champ « Termin der
Aufgabe (Pflicht) » est à côté du bouton « Als Aufgabe übernehmen » ; le bouton reste cliquable et
c'est la porte qui refuse, avec son mot.
