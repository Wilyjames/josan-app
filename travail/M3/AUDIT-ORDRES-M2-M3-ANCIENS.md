# AUDIT PAR LES ORDRES — part M3 (M2, M3, anciens canaux), version 05:42Z 14.11

| fichier | EN PROD | AU 39 | PAS EN PROD | lu par |
|---|---|---|---|---|
| ordres/ORDRES-app37.md | 221 | 0 | 109 | app37 |
| ordres/ORDRES-app37-branches.md | 671 | 49 | 576 | app37 |
| ordres/ORDRES-css37b.md | 276 | 80 | 238 | css37b |
| ordres/ORDRES-paiea39.md | 127 | 6 | 115 | paiea39 |
| ordres/ORDRES-gf38.md | 55 | 0 | 55 | gf38 |
| ordres/ORDRES-rech.md | 238 | 0 | 9 | rech |

## À signaler en tête
- Lohn QCM 11.11 PAS EN PROD : plafond NZ 6 h dès 01.10 (lnOptimierung.js:50 NZ_MAX_6H=false) et heure d'horloge dès 01.10 ; branche m2/lohn-entscheide-1111 @f430fb0cae ni prod ni 39 (css37b).
- Droits koordination T1 + R3 (un tiers modifie/annule la tâche d'autrui) : migrations 20261107135300/135400 RETIRÉES de la prod au train 25 (cbe1cb245d), jamais revenues (gf38).
- coord/lohn-ouverts @cfc21c8bb1 jamais posée : L-D7 Brutto de la Freigabe lisible par l'EL (20261107190100 absente), ÜZ par jour, Wartezeit chantier, Fixgehalt Büro, cloches chefin (gf38) ; prorata congés = refus du propriétaire.
- zf-mineurs ed58004a4 non posée : politiques MA d'écriture directe de ist_zeiten (20261107157500 absente) (gf38).
- Urlaub-Jahreswechsel : seul un geste manuel existe en prod ; échéance 01.01.2027 (rech).
- AUD-D17-009 écart Übersicht Leerstand / Statistik : retiré du lot, jamais repris (rech).
- F-PLAN-11 écrit sur a/l-audit-mix-1111, non monté ; 431200 W1 absent (css37b).

Détail : un fichier par fenêtre dans travail/M3/ordres/.
