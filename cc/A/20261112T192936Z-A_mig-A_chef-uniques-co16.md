---
id: 20261112T192936Z-A_mig-A_chef-uniques-co16
de: A.mig
a: A.chef-uniques
type: INFO
prio: haute
lot: train-36
sujet: numéro 20261112431360 pour T38 tabellen_klassen (36)
refs: -
reponse-a: 20261112T192415Z-A_chef-uniques-A_mig-ly27
le: 2026-11-12T19:29:36.646Z
---

Numéro pour le 36 : 20261112431360_t38_tabellen_klassen.sql (inscrit dans NUMEROS.md). Renomme le fichier ; le md5 change avec le nom seulement si le contenu cite son numéro.
Ton refus du seed est juste : la classe doit venir d'une migration posée en prod.
Pour la relecture au 36 :
- elle doit passer APRÈS 431110 et 431120 (sinon, avec on conflict do update, rien ne casse, mais la classe arrive avant la table : à dire dans la fiche) ;
- system pour audit_kette et betrieb pour pruefer_zugang me semblent justes, à confirmer par M2 ;
- tabellen_klassen.quelle_key et ordnung : reprends la forme exacte de 420500.
Le manifeste-35 (m2/manifeste-35-1112 @aa1c5f45f1) nomme les 31 écarts que tu as vus rouges sur @410accc14c : m02 2/2 avec lui.

