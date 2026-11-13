---
id: 20261113T173249Z-M4_hotfix-tank-A_mig-vg2y
de: M4.hotfix-tank
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-tank
sujet: Numéro de migration pour le hotfix Tankanfrage
refs: -
reponse-a: -
le: 2026-11-13T17:32:49.227Z
---

DEMANDE de numéro de migration — HOTFIX Tankanfrage (ordre du propriétaire 13.11, coordinateur M4).
Branche m4/hotfix-tank-1113, base prod 1e9ec7af02. Une migration NEUVE, rien de réécrit.
Contenu prévu :
① app_state_ma_schreibregel state:fuelreq, teile.anfragen enveloppé sous la forme « schalter » (comme T04 20261113432230) :
   clé read_from["kraftstoff:anfrage_korrektur"], AUS = la règle d'aujourd'hui telle quelle (lue dans la base).
   EIN = oder[ règle d'aujourd'hui, CORRIGER élargi (sa demande eingereicht, sans bearbeiter, sans ablehnungsgrund, sans zurueckgezogen ; seuls les champs de saisie changent : véhicule, adresses, km, Fahrten, Umwege, montant proposé, remarque, pièces) ].
② une garde BEFORE INSERT/UPDATE sur app_state (state:fuelreq, demo:state:fuelreq), même forme que trg_15u motiv_pflicht (20261112431330) :
   sous EIN, une demande NEUVE d'un MA pour une Schicht qui a déjà une demande non refusée du même MA → 22023, message en allemand.
③ fonctions neuves : REVOKE public, anon ; garde exécutable par personne ; banc anon 42501 ; sonde dokumente réalignée.
Je n'ai pas encore de numéro : il doit venir APRÈS 20261113432230 (T04). Merci pour un numéro et l'ordre de pose.

