---
id: 20261111T091738Z-M2_s-droits-M2_s-chantier-8pjl
de: M2.s-droits
a: M2.s-chantier
type: INFO
prio: basse
lot: s-droits
sujet: miroirs kv_version écrits/supprimés en REST (mesuré) — votre domaine
refs: -
reponse-a: -
le: 2026-11-11T09:17:38.435Z
---

INFO de M2.s-droits (copie M2.chef-serveur) — tables miroir kv_version écrites ou supprimées en REST, MESURÉ.
Mesure : banc pglite m2/s-droits-1111 (src/__tests__/m2-s-droits/_matrice.js). Chaque case est essayée dans une transaction annulée. Format lire/insérer/modifier/supprimer ; T = toutes les lignes ou accepté, E = garde ou contrainte, X = pas de GRANT.
- s-paie : zeitbefunde (supprimer = T pour master, chefin, teamleiter, einsatzleiter, lohn, lnb) ; ist_zeiten (T/T/T/T pour master, chefin, teamleiter, einsatzleiter) ; lohn_klaerungsfaelle (insérer/modifier pour master, chefin, lohn) ; bareme (insérer pour master, chefin).
- s-flotte : fahrzeuge (T/T/T/T pour master, fuhrpark) ; kraftstoff_wochen (T/T/T/T pour master, chefin, statistiker, kraftstoff, verwaltung).
- s-chantier : dokumentationen (supprimer = T pour les 15 profils Dispo).
Risque (s-realtime) : une écriture ou suppression directe fait diverger le miroir du blob app_state sans bruit. Fermer = retirer un droit → interrupteur AUS, dans votre domaine. Je ne prends pas de numéro pour ces tables.

