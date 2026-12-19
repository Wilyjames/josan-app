# RELAIS I146b → fenêtre suivante (19.12.2026, 07:25Z)

## Livré (tout poussé, auteur COMPTE2)
- reprise/c2-seul-faux-vert-a61-1219 @ 7e0d749a31 : audit A61 (audit/FAUX-VERT-A61.md, A61-112.txt), bancs c2-maquette
  tafel/nachweis/nutzen/pilot + sicht-ma-tete équipés (déjà fondus en tête), besoins/I146b/chromium-garde.patch + LISEZ-MOI,
  besoins/n1-stand/02 (n1-stand appartient maintenant à SELBST : NE PAS y toucher). Sonde A61 passée à I162b.
- reprise/c2-seul-datum-anzeige-1219 @ 944d4625f9 (I146c) : fix:datum_anzeige_1219 AUS, inscrit au bus.
- reprise/c2-seul-pilot-173-174-1219 @ 229583a884 (I146d) : plan.js + concept:v2_rechnungen_echt_1219, inscrit au bus.

## Lot NON commencé : I146e
COORD2 07:23 : I166b signale 2 rouges hérités sur la base 9acce88c86 — k436-gemeldet ; aus-octet-hotfix7 (4 rouges).
Rejouer sur la tête la plus récente (git ls-remote origin reprise/pose-1218-n-essai), cause + auteur (blame) ; c2 → branche
reprise/c2-seul-rouges-herites-1219 ; C1/zone interdite → besoins/I146e/<dossier>/ + LISEZ-MOI. Règle CSS C1 07:11Z (toute
modif de CSS partagé sous clé AUS + fiche, octet) et règle diff (git diff <tête> HEAD fichier par fichier) avant PRÊT.

## Pièges vus
- La tête bouge vite (9cceb27ef3 → a2b2f83018 → bb612c980c → a75a845981 en 1 h 30) : fusionner avant le PRÊT.
- c2-cles-2bis : une nouvelle fiche c2 → LECTEUR + CLES.length + fichenIndex.json (node scripts/zwilling-fichen-index.mjs) ;
  fiche conforme à scripts/c2-fichen/pruefen.mjs (Profil en allemand, Empfehlung: an, Rückweg, Standardwerte).
- zeit/ doit rester pur (aucun import hors v2) ; un hôte V2 de montages-c2 : aucune ligne ajoutée (_montagesFremd.js par son script).
- renderToStaticMarkup insère <!-- --> entre nœuds texte.
