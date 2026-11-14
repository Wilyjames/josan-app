# AUDIT PAR LES ORDRES — part M3 (M2, M3, anciens canaux), version 06:10Z 14.11 (comptes = occurrences du verdict)

| fichier | EN PROD | AU 39 | PAS EN PROD |
|---|---|---|---|
| ordres/ORDRES-app37-branches.md | 99 | 49 | 577 |
| ordres/ORDRES-app37.md | 216 | 0 | 208 |
| ordres/ORDRES-css37b.md | 188 | 203 | 340 |
| ordres/ORDRES-gf38.md | 0 | 0 | 55 |
| ordres/ORDRES-lnp3.md | 363 | 64 | 95 |
| ordres/ORDRES-lohnein-b.md | 20 | 2 | 6 |
| ordres/ORDRES-lohnein.md | 15 | 5 | 32 |
| ordres/ORDRES-paiea39-v2.md | 233 | 34 | 63 |
| ordres/ORDRES-paiea39.md | 13 | 6 | 115 |
| ordres/ORDRES-rech.md | 233 | 0 | 9 |
| ordres/VERIF-paiea39.md | 204 | 0 | 13 |
| ordres/VERIF-t40e5.md | 58 | 1 | 43 |

## À signaler en tête
- D1 lohn-mineurs (ACCEPTÉ) ni en prod ni au 39 (css37b) — rendu sur branche @734d02c181.
- A2-droits mineures 02/04/05/06 et écran D6 « Stunden ohne Person » pas en prod (css37b).
- Lohn QCM 11.11 PAS EN PROD : plafond NZ 6 h dès 01.10 (lnOptimierung.js:50 NZ_MAX_6H=false) et heure d'horloge dès 01.10 ; branche m2/lohn-entscheide-1111 @f430fb0cae ni prod ni 39 (css37b).
- Droits koordination T1 + R3 (un tiers modifie/annule la tâche d'autrui) : migrations 20261107135300/135400 RETIRÉES de la prod au train 25 (cbe1cb245d), jamais revenues (gf38).
- coord/lohn-ouverts @cfc21c8bb1 jamais posée : L-D7 Brutto de la Freigabe lisible par l'EL (20261107190100 absente), ÜZ par jour, Wartezeit chantier, Fixgehalt Büro, cloches chefin (gf38) ; prorata congés = refus du propriétaire.
- zf-mineurs ed58004a4 non posée : politiques MA d'écriture directe de ist_zeiten (20261107157500 absente) (gf38).
- Urlaub-Jahreswechsel : seul un geste manuel existe en prod ; échéance 01.01.2027 (rech).
- AUD-D17-009 écart Übersicht Leerstand / Statistik : retiré du lot, jamais repris (rech).
- F-PLAN-11 écrit sur a/l-audit-mix-1111, non monté ; 431200 W1 absent (css37b).

Détail : un fichier par fenêtre dans travail/M3/ordres/.
