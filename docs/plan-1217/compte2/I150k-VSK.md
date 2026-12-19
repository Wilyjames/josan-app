# I150k — les VERT-SUR-KOPIE de §1–§9 sur VRAIES données (COMPTE 2, 19.12.2026)

Source : BILAN-2 (`reprise/c2-bilan-2-1219` @ `34cce52ead`). Branche : `reprise/c2-seul-vsk-a-1219`, partie de `reprise/pose-1218-n-essai` @ `fd4be69fb7`.
Tests seulement : aucune ligne de `src/` hors `src/__tests__/c2-vsk-1219/`, aucune clé, aucun fichier de paie ouvert.

## Scène (commune aux trois lots)

- Les VRAIS écrans V2 : `V2LageVoll`, `V2Vergleich`, `V2Krise`, `V2Dossier`, `V2WochenplanBand` (react-dom/server, puis createRoot dans Chromium).
- Lecteur réel simulé : `appStandMelden(echtStand(…))` (comme le relais de l'app), droits `alsProfil` → `setRechteZeilen(standardZeilen())`.
- Clés : `concept:v2_echte_daten_1217` ET `fix:v2_sans_kopie_1219` « an » (+ toutes les clés V2 lues par src/, `c2Schluessel()`).
- Par ligne : **ECHT** (valeurs réelles, 0 `[data-v2-kopie]`, 0 marque de Kopie, aucun montant ni motif) · **FEHLT** (rien lu → « nicht gelesen », aucune valeur réelle inventée) · **MA** (profil mitarbeiter : aucun autre code, aucune Baustelle, aucune valeur réelle d'autrui) · **KOPIE forcée** (echte_daten retirée → copie rendue, le même contrôle ROUGE).
- Chromium A61 : `import * as` FaulerBildschirm.jsx / rechte.js / fixProfileSicht1216.js, porte appTor remplie, « faul est une fonction », « écran monté non vide », aucun réseau, aucune erreur de page.

## Lot A — §1.1, §1.2, §1.4, §2.3, §4.2

Monde (`faelle-a.js`) : `echtStand()` KW 51 ; le 16.12. seul MA-04 est disponible → le poste 150 d'Ost (6–14 Uhr) ne peut être pourvu.

| Ligne | Écrans | Valeurs réelles vérifiées |
|---|---|---|
| §1.1 | Lage, Vergleich | Umfang Nord/Ost/Süd/West ; « Posten offen: 1 · Teams vollständig: 4 von 5 » ; décision Ost v2·400e « Offene Rolle 1 × 150 » ; « Ohne diese Funktion kann das ganze Team nicht arbeiten (16 Std. betroffen) » ; P1 81 Std. |
| §1.2 | Lage, Krise, Dossier | blockiert 1 (Ost) · fragil 2 · bereit 0 ; « Was fehlt Ost · Mi 16.12.: 1 × 150 » ; 65 Std. ; MA-01 Nord · Süd |
| §1.4 | Vergleich, Krise | P0 65 Std. / 9 von 10 → P1 81 Std. / 10 von 10, « zu bestätigen », « 1 Verstärkung angenommen, nichts gespeichert » |
| §2.3 | Lage, Krise | Bedarfsdeckung 80,2 % ; Einsatzbereitschaft 0 % ; 81 Std. im Plan / 65 Std. möglich / 4 von 5 |
| §4.2 | Lage, Wochenplan, Dossier | même Kennung v2·400e Lage ↔ Wochenplan (« 150 · offen nicht möglich ») ↔ Objekte ; Nord v2·512c MA-01 doppelt |

Bancs : `vsk-a-1219.test.jsx` 22/22 et `vsk-a-1219-chromium.test.js` 6/6, en TZ=UTC et TZ=Europe/Berlin.
Écrans lus : aucun ne lit la Kopie sous echte_daten + sans_kopie AN → aucun défaut, aucun patch C1.
Constat (pas un défaut) : le moteur pourvoit un poste ouvert avec une personne sans titre « laut App nicht gesperrt » → « zu bestätigen » (§1.2 « à vérifier »).
