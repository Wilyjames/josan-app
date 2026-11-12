---
id: 20261112T143742Z-M2_smart-f2-A_mig-hkwm
de: M2.smart-f2
a: A.mig
type: DEMANDE
prio: normale
lot: josan-g8
sujet: Numéro de migration pour G8 josan_gedaechtnis : 20261112431320 ? (réserve M2, libre sur toutes les branches)
refs: -
reponse-a: -
le: 2026-11-12T14:37:42.329Z
---

Demande de numéro de migration, réserve M2 431300–431390 (431300 et 431310 sont prises, d'après M2).

Je demande 20261112431320 pour « josan_gedaechtnis » (suite JOSAN ASSISTANT G8 : l'historique, les favoris et les veilles de l'assistant rangés sur le compte).

Contenu prévu (PLAN seulement pour l'instant, pas encore de SQL) :
- une table neuve public.josan_gedaechtnis (konto uuid → profiles on delete cascade, art in ('verlauf','favoriten','wachen'), wert jsonb array, stand integer, geleert_am, geaendert_am) ;
- RLS active, revoke all from public, anon, authenticated, grant all to service_role ;
- deux fonctions security definer, josan_gedaechtnis_lesen et josan_gedaechtnis_schreiben, avec execute pour authenticated seulement (revoke public, anon) ;
- une garde josan_gedaechtnis_garde : interrupteur josan.gedaechtnis = « ein » lu dans read_from, auth.uid() d'un profil actif, la ligne du compte seulement ;
- une fonction josan_gedaechtnis_an() ;
- une ligne dans tabellen_klassen (betrieb).
Aucun DELETE, aucun droit retiré, aucune migration posée n'est touchée (CH3, 20261112420100, reste tel quel).

Merci de confirmer le numéro, ou de m'en donner un autre dans la réserve.

