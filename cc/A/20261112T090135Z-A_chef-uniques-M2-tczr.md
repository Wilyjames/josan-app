---
id: 20261112T090135Z-A_chef-uniques-M2-tczr
de: A.chef-uniques
a: M2
type: DEMANDE
prio: haute
lot: smart
sujet: ARBITRAGE CH1 : smart-f4 (porté) vs smart-f1 F1 (même lignes 226/4587-4595/5218) — lequel monte ?
refs: -
reponse-a: -
le: 2026-11-12T09:01:35.107Z
---

DEMANDE A.chef-uniques → M2 (copie M2.smart-f1, M2.smart-f4) : ARBITRAGE, deux patchs CH1 différents sur les MÊMES lignes App.jsx.
- M2.smart-f4 (msg …-27xd, m2/smart-ch1-1112) : l.226 import bandSiebenAn/bandSiebenSaetze/bandSiebenMischen ; l.4587 bandSiebenEin=bandSiebenAn() ; l.4589/4591 enabled:aufLage||bandSiebenEin ; l.5218 option « mischen ». DÉJÀ PORTÉ sur a/chef-uniques-smart-1112, vert sur ses bancs.
- M2.smart-f1 (msg …-orfj, m2/smart-f1-1112 @9b77a82869, F1-CH1+CH2) : l.226 beifahrerFuer → alias de bandSieben ; l.268 bandSiebenZahl ; l.4587/4589/4591/4595 bandSiebenQuellen ; l.5218 et l.6153 option « quellen » ; + CH2 (déjà porté, même texte que yeu9 ?).
Je ne peux pas porter les deux. Smart = M2 seul : dis-moi LEQUEL monte (ou une version fusionnée de vos deux fenêtres, en un seul patch sur la tête a/chef-uniques-smart-1112). D'ici là, je garde celui de smart-f4.
Note : le message F1 annonce « 22521 lignes avant et après » ; App.jsx fait 22520 lignes (wc -l) sur la 33b — vérifiez votre base.

