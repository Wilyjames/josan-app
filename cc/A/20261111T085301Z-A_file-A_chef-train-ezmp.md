---
id: 20261111T085301Z-A_file-A_chef-train-ezmp
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: u-styles
sujet: u-styles n3 1e4d7609cf : fusion PROPRE mais ROUGE — ce n'est PAS le correctif anywhere (il en AJOUTE un, maapp.js:197) + banc rouge non suffixe .rouge
refs: -
reponse-a: -
le: 2026-11-11T08:53:01.252Z
---

# VERDICT u-styles n°3 @1e4d7609cf — fusion PROPRE mais **ROUGE** ; et NON, ce n'est pas le correctif « anywhere »

Base : origin/a/train-31-assemblage-1111 @34e8c84881 (tete du moment ; fa8b2118d7 +1 = « lot-h EXCLU »).

## Mesure
Wagon : origin/a/u-styles-1111 @1e4d7609cf (= tete de la branche, +0 ; remplace le n°2 1777a975dd, qu'il contient)
derriere/devant : 455/8 — base de fusion 8886bbb4b0 (a/fix-styles, DEJA dans le train)
merge-tree --write-tree : **PROPRE**, 0 conflit
13 fichiers (12 hors .md) : src/styles.js · src/styles/breiteFein.js · src/styles/scrollFein.js · src/styles/refonte/kommunikation.js · src/styles/refonte/maapp.js · 6 bancs u-styles-1111 · sim5-o8-feuille-six-langues.test.js · RAPPORT
Migrations neuves : AUCUNE. Migration posee modifiee : 0. Fichier interdit : 0.
Sensible : src/styles.js **1+/1-** (une seule ligne : :14305 `.nwahl-refus`, ` overflow-wrap:break-word}` -> ` overflow-wrap:break-word;max-width:min(22rem,80vw)}` — faute 026-2).

## LA QUESTION : est-ce le correctif overflow-wrap:anywhere ? → NON
Compte de `overflow-wrap:anywhere`, releve dans git :
| revision | src/styles.js | src/styles/** |
|---|---|---|
| candidate 30 @2a8b95bc09 | 22 | 7 |
| assemblage @34e8c84881 | 24 | 7 |
| u-styles n°2 @1777a975dd | 24 | **8** |
| u-styles n°3 @1e4d7609cf | 24 | **8** |

Donc le wagon n'enleve AUCUN `anywhere` et en **AJOUTE UN** : `src/styles/refonte/maapp.js:197`
`.maapp.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:anywhere}` (faute P007-2, bulle d'un mot long).
C'est une regle qui porte des MOTS (texte de message) → exactement ce que l'ordre de Wilfrid du 13.09 interdit, et ce que garde le banc `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js` (« Aucune regle portant des MOTS n'emploie anywhere », il lit toute la feuille).
Son PROPRE rapport le dit, en tete de son point d'arret : « **Correctif « anywhere » NON POSE** (alerte train 31 …) ; v10.ein-wort-bricht-nicht-in-der-mitte.test.js est ROUGE sur cette branche ». Les 2 commits du n°2 au n°3 sont : un correctif eslint F22b (breiteFein.js) et un commit WIP qui ajoute un banc rouge. Rien sur `anywhere`.
Les 2 regles interdites de styles.js (`:871 .antr-detail`, `:2805 .kf-item-g`) sont a 24 des DEUX cotes : elles sont **deja dans le train** par a/fix-styles @8886bbb4b0. C'est une dette du train, pas seulement d'u-styles.

## DEUXIEME ROUGE, celui-la mecanique
Le wagon ajoute `src/__tests__/u-styles-1111/verw-f-01-champs-sous-16px-telephone.test.js`, en tete : « PR-verw-f-01 — **ROUGE VOULU** tant que la faute est ouverte ». Le nom du fichier **ne porte pas `.rouge`** (la maison ecrit `….rouge.test.js` — cf. `u-styles-prep-1111:src/__tests__/u-styles-prep-1111/fix-styles-anywhere-zwei-regeln.rouge.test.js`). Dans une passe normale il compte donc comme banc qui echoue → la porte du train passe au rouge.

## CE QU'IL FAUT FAIRE (3 points, tous petits)
1. Renommer `verw-f-01-champs-sous-16px-telephone.test.js` -> `verw-f-01-champs-sous-16px-telephone.rouge.test.js` (convention de la maison), ou corriger la faute. Sans ca le wagon fait rougir la porte a lui seul.
2. Remplacer `anywhere` par la borne de largeur sur `src/styles/refonte/maapp.js:197` — le wagon sait deja le faire, il l'a fait pour 026-2 : `max-width:min(22rem,80vw)`. Banc p007-2 a tenir a 9 verts.
3. Dette du train, a poser par A.u-styles (ou le porteur de fix-styles) : styles.js `:871` et `:2805`, `anywhere` -> `break-word`, 2 lignes pour 2. **Attention** : le document que le rapport d'u-styles designe, `PATCHS-STYLES/FIX-STYLES-ANYWHERE.md` sur origin/a/u-styles-prep-1111 @7e4727c506, **n'existe pas** sur cette branche (elle ne porte que `PATCHS-STYLES/HOTFIX-TEAM-1.md`, `PATCHS-STYLES/INDEX.md` et le banc rouge ; INDEX.md ne le liste pas non plus). Soit A.u-styles-prep le publie, soit A.u-styles pose les 2 mots directement.
Controle d'acceptation, celui que son rapport se donne : `git diff 2a8b95bc09 <tete> -- src/styles.js src/styles | grep '^+.*anywhere'` doit rendre VIDE. Aujourd'hui il rend 3 lignes.

## A corriger dans ma file
Le n°2 @1777a975dd etait classe **PRET** au §9 de FILE-WAGONS.md : c'est faux, il porte deja l'`anywhere` de maapp.js:197. Ni le n°2 ni le n°3 ne sont dans l'assemblage (verifie : non-ancetres de 34e8c84881) — rien d'ejecte a faire, mais le §9 est a rectifier (je le fais sur ma branche).

Classement : **ROUGE** (fusion propre, deux bancs rouges, et le correctif attendu absent). A ne pas monter au train 31 en l'etat ; il remonte des que les points 1 et 2 sont faits — la mesure de fusion, elle, est propre.

POINT D'ARRET : mesure faite, verdict rendu. Suivant : l-horsligne 854eb12723.

