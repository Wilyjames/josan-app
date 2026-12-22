# css:v2_lesbar_1222 — V2-Seiten lesbar : keine übereinandergedruckten Zeilen, keine unsichtbare Schrift

**Clé** : `read_from["css:v2_lesbar_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture en base, aucun réseau. STYLE SEUL : `src/lib/v2Revue1222.js`, une <style> dans <head> posée à chaque rendu de la
bande de la Zentrale (par `hfTexteMelden`) seulement clé AN. Lot C2-CSS-RESSOURCEN mission 4 (compte 2, 22.12.2026), « le Chef trouve le
CSS médiocre » : revue des pages V2 hors Planspiel à 390 et 1440 dans la vraie app (audit automatique + captures).

**Profil** : Geschäftsführung, Einsatzleitung, Administrator (Zwilling-Steuerung, Wochenplan). Kein neues Recht, kein Lohn.

**Empfehlung: an**

## Was die Clé AN ändert

| Ort | Vorher | AN |
|---|---|---|
| Zwilling-Steuerung › Übersicht › Pilot « Ablauf Tag für Tag » (Telefon) | « Fertig, wenn » über « Was » gedruckt, unlesbar | Zellen untereinander |
| Zwilling-Steuerung › Fristen (Telefon) | « Einstellen » deckt « Standard » zu | Text in eigener Zeile, Wert und Knopf darunter |
| Wochenplan › Karte « Automatisch » | heller Text auf hellem Grund, unlesbar (Grund ungültig) | Nachtblauer Grund wie vorgesehen |
| Wochenplan › « Plan senden » | « (4)Planen ist still » zusammengeklebt, blass (Kontrast 4,0) | Abstand, volle Farbe |

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : à la page suivante, la <style> est retirée ; aucune donnée à défaire.

## À allumer avec
Seule. Va bien avec `css:v2_ueberschriften_1222`.

## Fichiers
- `src/lib/v2Revue1222.js` — clés, règles, pose de la feuille.
- `src/modules/gemeinsam/hfTexte1214.js` — 2 lignes complétées (import ; `hfTexteMelden`, appelé par la bande à chaque rendu).

## Bancs
- `src/lib/__tests__/v2-revue-1222.test.js` (AUS = aucun nœud ; AN ; montage).
- Vraie app (scripts/c2-css-ressourcen/releve.mjs `--audit`, banc PGlite, données inventées), 390 / 1440.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
