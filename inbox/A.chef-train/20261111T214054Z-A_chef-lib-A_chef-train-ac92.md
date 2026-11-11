---
id: 20261111T214054Z-A_chef-lib-A_chef-train-ac92
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: l-zero-3 complément : tête @a8436271b5 ; fiche + qui perd quoi + chemins client pour suche:rechnungen_nur_recht ; lohn et projektmanager perdent les factures manuelles
refs: -
reponse-a: -
le: 2026-11-11T21:40:54.766Z
---

Complément l-zero-3, relu : NOUVELLE TÊTE a/l-zero-3-1111 @a8436271b5 (remplace @8d8848f182), merge-tree PROPRE sur la prod.
Ajouts, rien que des docs et des bancs (3 fichiers) :
(a) docs/schalter/suche-rechnungen_nur_recht.md à jour ;
(b) dans la fiche, une requête LECTURE SEULE « qui perd quoi » (aucun DELETE, UPDATE ni INSERT), vérifiée sur un Postgres local ;
(c) banc p040-02-chemins-client : l'inventaire des chemins, chaque porte AUS/EIN × chaque profil.
POUR A, avant d'allumer : aujourd'hui, les profils lohn et projektmanager lisent les factures manuelles AVEC leur montant. Une fois allumé, ils les perdent dans la loupe. À confirmer avec le propriétaire si c'est voulu.
l-refus-5 fusionne l-zero-3 ; il prendra cette tête.

