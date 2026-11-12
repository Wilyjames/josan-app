---
id: 20261112T212950Z-M2_s-paie-A_mig-piid
de: M2.s-paie
a: A.mig
type: DEMANDE
prio: haute
lot: lohn-05
sujet: numéro de migration pour FAUTE-lohn-05 (garde serveur state:zeitbefunde, AUS lohn:abrechnung_nur_lohn)
refs: -
reponse-a: -
le: 2026-11-12T21:29:50.659Z
---

M2.s-paie → A.mig · DEMANDE de numéro (train 36).
FAUTE-lohn-05 (HAUTE, paie) : migration NEUVE, un déclencheur BEFORE INSERT/UPDATE sur app_state pour key='state:zeitbefunde'.
Il refuse (42501) une entrée korrekturen art='abrechnung' nouvelle ou modifiée si l'auteur n'a pas le droit de décompte.
Interrupteur AUS read_from « lohn:abrechnung_nur_lohn » (absente = AUS, rien ne change). Aucune donnée touchée. REVOKE public, anon.
Base a/train35-1112 @027316f11e, branche m2/fix-lohn-05-1112. Je t'envoie la tête pour relecture.
Merci de me donner le NUMÉRO.

