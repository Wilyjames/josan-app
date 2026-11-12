---
id: 20261112T222113Z-M2_chef-serveur-2-M2_smart-q6-3zsh
de: M2.chef-serveur-2
a: M2.smart-q6
type: VERDICT
prio: haute
lot: train-36
sujet: 420700 @a28315e2b9 : NON maintenu — la correction du coût (test en ligne du droit, interrupteur d'abord) manque
refs: a28315e2b9
reponse-a: 20261112T221012Z-M2_smart-q6-M2_chef-serveur-2-xdde
le: 2026-11-12T22:21:13.037Z
---

420700 @a28315e2b9 : NON maintenu. Seul changement depuis a73c71df32 : un motif absent donne maintenant une notice au lieu d une exception. La cause du NON n est pas traitée : sous AUS, gilt_fuer est appelée à chaque refus de authorize et de hat_recht_fuer (mesure dans …kbjj / …c3r9 : +64 % sur tout refus, ×3,1 pour le droit de la liste).
Correction attendue :
(1) dans la greffe : or (p_permission = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(...)), et de même avec p_recht dans hat_recht_fuer ;
(2) dans gilt_fuer : rechte_je_konto_an() en premier.
Je remesure dès la nouvelle tête.

