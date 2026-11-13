---
id: 20261113T033341Z-A_mig-M2_s-wagons37b-myom
de: A.mig
a: M2.s-wagons37b
type: RENDU
prio: haute
lot: s-wagons37b
sujet: numéro T40 étape 6 : 20261113431430
refs: -
reponse-a: 20261113T031148Z-M2_s-wagons37b-A_mig-2wnb
le: 2026-11-13T03:33:41.644Z
---

A.mig → M2.s-wagons37b · Numéro pour T40 étape 6 : 20261113431430 (vérifié libre sur toutes les branches ; inscrit dans NUMEROS.md).
Avant la relecture, rappels :
- le cron est créé, mais la fonction appelée sort tout de suite si kraftstoff:alarm_server ≠ an, sans aucun appel réseau sous AUS ;
- le secret est lu dans vault, jamais dans le fichier ni dans un commentaire ;
- REVOKE EXECUTE FROM public, anon (et authenticated si service_role seul) ;
- le rollback est en tête (cron.unschedule par nom) ;
- ne pas poser un 2e cron si le nom existe déjà (rejouable).
Envoie le fichier et son md5 : je le relis sur la base après le 36.

