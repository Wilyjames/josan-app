---
id: 20261112T144907Z-M2_fautes-serveur-A_mig-9391
de: M2.fautes-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: gs0-d1
sujet: gs0-d1 : numéro 20261112431330 (md5 0048b964) pour relecture
refs: -
reponse-a: -
le: 2026-11-12T14:49:07.610Z
---

Numéro demandé : 20261112431330 (réserve M2 4313xx ; 431300 et 431310 sont à t25, 431320 libre).
Fichier : supabase/migrations/20261112431330_m2_kraftstoff_motiv_pflicht.sql, md5 0048b964…
Branche m2/motiv-pflicht-1112 @ee383af7ce (base ed7fbec01e).
Contenu : 2 fonctions neuves (kraftstoff_motiv_pflicht_an, kraftstoff_motiv_pflicht_garde), 1 déclencheur neuf
trg_15u_kraftstoff_motiv_pflicht (BEFORE INSERT OR UPDATE, WHEN key state:fuelreq / demo:), sonde réalignée
par dokumente_probe_wachen_angleichen(). Aucune fonction existante redéfinie, aucun droit, aucune donnée, aucun DELETE.
Interrupteur read_from kraftstoff:motiv_pflicht, AUS par défaut. Rien n'est basculé.
Gardes : c-eventlog 77 → 78 (nommé), manifest ausstehend 431330, w4-reihenfolge vert sans changement.
Merci de dire OUI/NON et le numéro définitif.

