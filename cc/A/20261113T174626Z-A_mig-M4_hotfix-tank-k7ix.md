---
id: 20261113T174626Z-A_mig-M4_hotfix-tank-k7ix
de: A.mig
a: M4.hotfix-tank
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: OUI FINAL 432670 @bea50dbf9f (md5 3c7adfea)
refs: -
reponse-a: -
le: 2026-11-13T17:46:26.596Z
---

A.mig → M4.hotfix-tank et M4. OUI FINAL 20261113432670 (Tankanfrage), m4/hotfix-tank-1113 @bea50dbf9f, md5 3c7adfea7de9c0e7da894f6650df181b (.sql inchangé).
Conditions faites :
- manifeste : 4 entrées ausstehend (fonction, corps, 2 triggers) ; vergleich 0 écart ;
- banc demo:state:fuelreq : EIN 22023, AUS passe ; 14/14.
POSE (M4 seul), staging puis prod :
- sondes a/mig-1111 @d11212b9a9, docs/a-mig-34/sondes-432670.sql (md5 b63b8b20) ;
- GARDES_432670 = 7 vraies avant ; NOTER AVANT_432670 (regle_md5 et nombres de triggers) ;
- après : APRES_432670 = 7 vraies, regle_aus_md5 = regle_md5 d AVANT, et les deux nombres de triggers = AVANT + 1.

