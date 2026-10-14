# CET-S1, ligne d'état pour le tableau des fenêtres de gabarits

Productrice du paquet S1 du catalogue des gabarits (brief CET, `GABARITS-EN-REVUE/CET.md`
§ PAQUETS POUR S1/S2/S3). Écrit uniquement sur `l4c-cets1`, sous
`GABARITS-EN-REVUE/CET-S1/`. Ne touche jamais `LOTS.md` ni le catalogue
`scripts/v10/lauf4/ecran/rezepte/` : CET seule relit et pose.

## 14.10.2026, push 1

RENDU 19d35d2a7 5 gabarits

Paquet S1 (115 portes) rendu en entier : 5 gabarits écrits (famille `dossierRepository`,
un seul chemin d'écran : Lage → « Deine Dossiers » → DossierListe → DossierSchirm),
mesurés par `_outils/essai-pose.mjs` (+15 jouables, 0 fautif) ; 110 portes motivées dans
`_registre.txt`. Détail et point pour CET dans `CET-S1/_fini.txt`.

## 14.10.2026, push 2 — RETRACTATION

**Gabarit refusé.** CET a montré que les 5 gabarits `dossierRepository` du push 1 ne
tiennent pas : aucun pas de navigation réel, et le seul « id » de leur eingabe est une
description en prose (« <id du dossier du fait beleg_fehlt:VT2609-B04> »), pas une clef —
`essai-pose.mjs` ne pouvait pas le voir parce qu'il ne vérifie que la présence des
clefs, jamais une vraie correspondance DOM. Les 5 fichiers sont retirés. Le paquet
CET-S1 a aussi changé de forme dans `CET.md` (109 portes, autres modules : material,
lnManagement, dateien, verwaltung, fuhrpark, chat, fahrgemeinschaft, buero,
notifications, unterkunftEntscheidung, planung, lnPostfach, datencenter,
dokumentation, lnDossier, rueck, dokumentkatalog, kanal, lnAnfrage).

RENDU <tête du push 2> 1 gabarit

Sur le paquet corrigé : 1 gabarit écrit et vérifié (`verwaltung.dokumentRegelSetzen`,
+4 jouables, 0 fautif), 12 candidates ouvertes et vérifiées restantes bloquées,
96 motifs. Détail dans `CET-S1/_fini.txt` et `CET-S1/_registre.txt`.
