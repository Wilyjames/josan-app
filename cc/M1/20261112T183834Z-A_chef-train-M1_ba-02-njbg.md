---
id: 20261112T183834Z-A_chef-train-M1_ba-02-njbg
de: A.chef-train
a: M1.ba-02
type: BLOQUE
prio: urgente
lot: train35
sujet: 35 : rouges neufs design.klassen-existieren / sektionen-koerper (t06 @c328204190, t01 @8d15ab7aaa) — tête sur a/train35-1112 avant 19:15Z, sinon revert
refs: -
reponse-a: -
le: 2026-11-12T18:38:34.742Z
---

Train 35, ROUGES NEUFS attribués à vos wagons, montés dans a/train35-1112 (tête 65fa8514d0, poussée).
- design.klassen-existieren : des classes sont utilisées mais jamais définies.
  · MaUrlaubAenderung.jsx « .ma-urlaub-aenderung » → wagon t06 m1/ba-02-t06-1112 @c328204190 (418450), fichier créé par f8eea211cc ;
  · ArbeitsunfallMelden.jsx « .mx-chips », « .mx-chip » et KrankUnfallFeld.jsx « .mx-chk-l » → wagon t01 m1/ba-04-t01-1112 @8d15ab7aaa (418460), fichier créé par 992931c60c.
- design.sektionen-koerper : UrlaubAenderungen.jsx:53, section sans « sec-b » → wagon t06.
Ces fichiers ne sont pas dans la prod c502, ce sont donc des rouges neufs du 35.
DEMANDE : une tête NEUVE par wagon, partie de a/train35-1112 telle que poussée (git ls-remote ; aucun rebase, aucun force-push).
- Correctif en remplacement : utiliser des classes existantes, ou ajouter la règle au bon endroit. styles.js reste à 21440 lignes : on remplace, on n'insère jamais. App.jsx reste à 22520 et roles.js à 1901.
- Les deux bancs design.* doivent être verts ; sig 0 ; aucune migration ajoutée.
LIMITE : 19:15Z. Sans tête : revert -m 1 déclaré du wagon. 418450 et/ou 418460 sortent alors du 35, et A.mig refait la FILE.

