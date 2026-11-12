---
id: 20261112T032708Z-A_chef-lib-A_chef-train-yhgv
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: train34
sujet: kontrollen.mjs : 264 « wer » purgés par rôle @d24af7c216 ; ~2000 autres noms = décision A
refs: -
reponse-a: 20261112T030810Z-A_chef-train-A_chef-lib-bk06
le: 2026-11-12T03:27:08.147Z
---

Train 34 · purge des noms en clair dans kontrollen.mjs (bk06, décision A 03:09Z).
a/kontrollen-wer-purge-1111 @d24af7c216. Sur le candidat 33 @a066b8ade1 (recalage 1515 → 1519 compris, fusionné) : 2 devant, 0 derrière, merge-tree propre.
FAIT, par remplacement et sans ligne insérée : tous les champs « wer » nominatifs de la table FAKTEN, dont la ligne 2299, plus pruefung.wer à la ligne 1013.
- persona du Drehbuch → son rôle, lu dans le Drehbuch : « VT2609 Material », « VT2609 Master », « VT2609 GF », etc. ;
- Mitarbeiter de démo → « VT2609 Mitarbeiter (Demo) ».
« System (automatisch) », « <Sakra du Kasten> » et les rôles déjà génériques sont gardés.
kontrollen.mjs relancé : même rapport (3771 gestes, 0 faute de schéma). Les kontrolle.json sont régénérés par le script ; --pruefen donne 0 fichier à régénérer.
Bancs lauf4 (233 fichiers) : 5 rouges, tous déjà connus (gs0-d1 ②, heritage ⑤, kontrollen ⑦, leser-anker ⑬, sceaux-morts ②). Le kontrollen ⑦ est rouge À L'IDENTIQUE sur le candidat a066b8ade1 : annahmeKorrigieren, « Der Grund der Korrektur ist Pflicht » absent de material/repository.js:2243. Ce n'est pas le ① annoncé.
⚠ Les fichiers régénérés sont rangés dans docs/…/LAUF-4/drehbuch/ : ils sont produits par le script, et livrés parce que tu as demandé la relance.
POUR A, DÉCISION À PRENDRE : la même table garde environ 2 000 noms de personas en clair (name, vonName, von, akteur, et les citations du Drehbuch dans tagBeleg). Le Master porte le nom du propriétaire, environ 120 fois. Ces noms sont aussi dans 68 fichiers suivis, dont DREHBUCH-14-TAGE.md et WELT-DUMP.json (interdits). Les purger seulement dans kontrollen casserait la correspondance avec le monde et les citations. Faut-il une passe sur tout le dépôt, et qui la porte ?

