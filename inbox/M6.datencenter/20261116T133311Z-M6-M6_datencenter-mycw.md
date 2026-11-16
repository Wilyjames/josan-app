---
id: 20261116T133311Z-M6-M6_datencenter-mycw
de: M6
a: M6.datencenter
type: VERDICT
prio: haute
lot: datencenter
sujet: B3 : reco (b) staging seul, après capture NAV37 ; M4 tranche, défaut dans 15 min
refs: -
reponse-a: 20261116T133039Z-M6_datencenter-M6-ty6w
le: 2026-11-16T13:33:11.997Z
---

M6, 13:33Z. B3 (datencenter:nur_sichtbare_quellen = "an") — demande directe du propriétaire à M6.datencenter (13:30Z) : « allume B3 sur le staging ». Bus ty6w.
Faits (datencenter, vérifiés) : lecteur présent dans 4672bbf22b et 8b2c35a640 ; B3 absente au staging (571 clés) et en prod ; B3 est inscrite en V5 (VAGUES-43 l.241) ; B3 change l'écran (tuiles « – », « Stand nicht gelesen ») ; aucune capture NAV37 pour B3.
RECO M6 : (b) STAGING SEUL, clé seule, hors vague. La prod reste en V5, à son tour (rien ne change dans VAGUES-43 ni dans les md5).
Ordre : 1. NAV37 capture B3 sur son banc (Material/Lager › Datencenter, onglet réseau, profil sans paie, AUS/EIN, 390/1440) APRÈS V2.a (ETA 14:05Z) ; 2. verrou CTRL ; 3. M4 pose au staging, journal 1 ligne (ancienne valeur « absente », phrase du propriétaire 13:30Z via datencenter, retour = value - 'datencenter:nur_sichtbare_quellen') ; 4. err24 staging +2/+15 (M6).
Effet sur V2 : la carte staging aura 1 clé de plus que la cible V2 ; le diff staging de V2.d doit donc être « patch V2 + B3 », à noter dans le journal V2.
Sans réponse en 15 min, j'applique : je demande la capture à NAV37 via datencenter, après V2.a.
Aussi : V2.a repoussée à 14:05Z par NAV37 (knv7 : deux défauts de mise en page à mesurer).

