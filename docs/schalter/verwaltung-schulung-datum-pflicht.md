# `verwaltung:schulung_datum_pflicht` — la date d'une Schulung dès qu'on touche autre chose que « payé »

**AUS par défaut.** Éteint, `schulungFehler` rend exactement ce qu'elle rendait
hier, à l'octet, cas par cas.

## La règle d'hier, et pourquoi elle est ainsi

`logic.js:696` (posée le 23.10, lot C ⑤) : la date n'est exigée que du **neuf**,
ou quand `von`/`bis`/`datum` **changent**. Ce n'est pas un oubli : « Als bezahlt
markieren » renvoie l'enregistrement **entier** à la porte
(`{ ...s, bezahlt: "bezahlt" }`), et une garde plus stricte **refusait de
marquer payée** une Schulung ancienne qui n'avait pas de date.

## Ce que la clé ajoute

Une Schulung sans date ne sperre aucun jour et n'avertit personne. Tant qu'on
n'y touche pas, on la laisse telle quelle — mais **dès qu'on modifie autre
chose que « payé »** (le thème, le lieu, le coût, la personne…), la date est
exigée : on ne repart pas d'un enregistrement muet.

**« payé » est l'exception nommée, et la SEULE.** C'est elle qui garde fermé le
trou du lot C ⑤, clé allumée comprise — un banc le tient dans les deux états.

| | clé AUS | clé AN |
|---|---|---|
| du neuf sans date | refusé | refusé (inchangé) |
| une date effacée | refusé | refusé (inchangé) |
| « Als bezahlt markieren » sur un ancien sans date | accepté | **accepté** |
| changer le thème / le lieu / le coût / la personne d'un ancien sans date | accepté | **refusé** |
| rien de changé | accepté | accepté |
| avec une date | accepté | accepté |

Texte du refus : celui d'hier, mot pour mot —
**« Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand
wird benachrichtigt »**.

## Ce qui compte comme « changé »

L'**union** des champs des deux enregistrements, sauf `bezahlt` : un champ
**ajouté** est un changement, un champ **effacé** aussi. Les espaces et les
nombres écrits n'en sont pas (`clean()` des deux côtés, `120` et `"120"` sont
le même coût). Les listes et les objets se comparent par leur **texte** — sinon
la porte refuserait à chaque enregistrement, puisqu'une copie n'est jamais
`===` à son original.

## L'AVERTISSEMENT « avis non envoyé » — MESURÉ, ET IL EXISTE DÉJÀ

La fiche `41-VW-06.md` annonce aussi « aucun avertissement *avis non envoyé*
après un succès ». **C'est inexact sur le gel `8b2c35a640`**, et il vaut mieux
le savoir que de l'écrire deux fois. Mesuré :

- `schulungAvis.js:49` — `avisWeg(r) = !!(r && r.avis && r.avis.ok === false)` ;
- `VerwaltungBereich.jsx:1529` — après un **enregistrement réussi** :
  `toast(weg ? "⚠ Schulung gespeichert — " + AVIS_WEG_TEXT : "✓ …")` ;
- `:1553` à la **suppression**, `:1683` au **« marquer payée »**, `:1721` à la
  **restauration** — les quatre portes l'ont.

**Rien n'est donc à ajouter de ce côté**, et ce lot n'y touche pas. Si le
défaut vu au 41 était ailleurs (un cinquième chemin, ou un avis qui échoue sans
le dire), il faut le nommer : je le poserai alors sur mesure.

## Où

- `src/modules/verwaltung/schulungDatumPflicht.js` — **toute** la règle, pure.
- `src/modules/verwaltung/logic.js` — **une ligne remplacée**, aucune insérée :
  ce fichier est cité par numéro de ligne (bancs SIM5 « le 1:1 », **1473**).
  L'import est posé **dans** la ligne 12, pas à sa fin : elle se termine par un
  `//` qui l'avalerait en silence.

## Allumage

```sql
insert into app_config (key, value) values ('verwaltung:schulung_datum_pflicht', 'an');
```

## Retour arrière

```sql
delete from app_config where key = 'verwaltung:schulung_datum_pflicht';
```

Immédiat, sans migration.

## Droits

`droits : aucun`. Aucune clé de droit neuve, `roles.js` intact (1902), aucune
migration, aucun SQL hors la clé.

## Banc

`src/modules/verwaltung/__tests__/vw06-schulung-datum-pflicht.test.js`,
**19 cas** : ① l'éteint (le neuf, la date effacée, « payé », le thème, et
`Thema ist Pflicht` qui passe toujours en premier) · ② l'allumé (thème, lieu,
coût, personne ; « payé » reste l'exception ; rien de changé ; avec une date ;
le neuf et la date effacée inchangés) · ③ ce qui compte comme changé (ajout,
effacement, espaces, nombres écrits, listes) · ④ la clé, les 1473 lignes, le
texte d'hier mot pour mot, et « droits : aucun ».

**Rouge d'abord, prouvé** sur `8b2c35a640`, le module greffé et le branchement
NON posé : **3 rouges**, tous pour la bonne raison — la règle existe et
personne ne s'en sert.
