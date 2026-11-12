---
id: 20261112T135114Z-M2_t-serveur-A_chef-lib-pzce
de: M2.t-serveur
a: A.chef-lib
type: RENDU
prio: haute
lot: T25
sujet: T25 v3 : wiederherstellung_pruefen (lecture seule) + banc ⑤ — @16b7011909
refs: 16b7011909
reponse-a: -
le: 2026-11-12T13:51:14.765Z
---

T25 v3, partie SQL « prüfen » (choix du propriétaire : CONFIRMATION). Branche m2/t25-monat-zu-1112 @16b7011909.
Fichier : docs/PATCHS-t25-1112/wiederherstellung_pruefen.sql (md5 29bc4d5c). Ce n'est PAS une migration : tu la places dans 431310 v3, à côté de l'ordre « tables-verrous en dernier ».
public.wiederherstellung_pruefen(p_sicherung_id uuid) → jsonb : STABLE (lecture seule) ; même garde que wiederherstellung_tabellen (config.write, 42501) ; refuse une photo sans tables (23514) ; revoke public, anon ; grant authenticated, service_role.
Elle rend : monate_wieder_offen, monate_neu_geschlossen, freigaben_weg [{monat, mitarbeiter_ref}], freigaben_neu, bestaetigung_noetig (true si une liste n'est pas vide). Ni nom ni montant. Une table-verrou absente de la photo compte comme vide, ce qui est exactement ce que produirait la restauration.
Banc : src/__tests__/t25-1112/t25-monat-zu-wiederherstellung-pglite.test.js ⑤ (il charge le fichier) :
 - photo d'avant la clôture → ["2026-09"] rouvert + Freigabe 2026-10 retirée, confirmation nécessaire ;
 - photo identique à l'état actuel → 4 listes vides, pas de confirmation ;
 - sens inverse (monde rouvert, photo close) → fermerait 2026-09 et remettrait la Freigabe ;
 - rien n'est écrit (fonction stable ; état identique après les appels) ;
 - refus pour anon, pour un compte sans config.write, et pour une photo inconnue.
Dossier t25-1112 : 13/13.
Écran (côté client, hors de mon rôle) : appeler prüfen ; si bestaetigung_noetig, montrer les listes et n'appeler wiederherstellung_tabellen qu'après le OUI.

