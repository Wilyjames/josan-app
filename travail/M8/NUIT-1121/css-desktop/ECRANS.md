# ECRANS — M8.css-desktop, nuit 1121 (1280 × 800, clair + sombre)

Méthode : vite local (`?dev=dispo`, données de démonstration), sonde `outils/balayage.mjs` (largeur de défilement, contrôle hors de sa carte ou de l'écran, contraste WCAG du texte, texte coupé, chevauchement), puis capture pour chaque constat. Le thème sombre est posé comme le fait l'app (`data-theme=dark` sur `<html>`). État au 2026-11-21T00:34:19Z.

États : **sain** = mesuré, rien de cassé · **lot** = défaut corrigé (branche) · **demande** = défaut décrit, attend un OUI · **constat** = défaut décrit, non corrigé · **à lire** = pas encore mesuré.

| écran (vue) | profil | clair | sombre | état |
|---|---|---|---|---|
| Profil wählen (cadre) | — | sain | sain | sain |
| Barre du haut, barre latérale, recherche, cloche, taille de police | Administrator | sain | sain | sain |
| Assistenz : lage, assistent, entscheidungen | Administrator | sain | sain | sain (1er niveau + panneaux) |
| Koordination : gfcockpit, berichte, koord, todosall, ziele, ueberwachung, todos | Administrator | sain | sain | sain |
| Controlling : monat, finanzen (8 onglets), rentab, statzuord, statkosten, defizit | Administrator | sain | sain | sain au 1er niveau ; liste déroulante de statzuord à contrôler |
| Disposition : plan (Wochenplan) | Administrator | **défaut** | sain | **lot css-d-plan-ist-gold** (« 0 / n gemessen » 3,24:1) |
| Disposition : quartal, bilanz, postfach (4 onglets), datencenter (3), notation, cockpit | Administrator | sain | sain | sain au 1er niveau ; cockpit : fenêtre « als abgerechnet markieren » à corriger (bouton 2,06:1) |
| Leistungsnachweise : ln (3 onglets) | Administrator | pastille « Quelle » 4,40:1 | sain | constat (.wchip nue, voir demande) |
| Material : material, matverfolgung | Administrator | sain | sain | sain au 1er niveau |
| Kraftstoff : fuel (2 onglets) | Administrator | sain | sain | sain au 1er niveau |
| Kommunikation : showroom, wa, unbest, durchfuehrung, antr, abwesenheiten | Administrator | sain | sain | sain au 1er niveau |
| Fuhrpark : fzliste … fzkosten (11 vues) | Administrator | sain | sain | sain au 1er niveau |
| Personal : dokumente (13 onglets), schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch | Administrator | sain | sain | sain au 1er niveau |
| Lohn : lohnauto › Abzüge | Administrator | sain | pastille ambre 2,44:1 | **demande** (OUI de M3) |
| Lohn : lohnauto › Klärung | Administrator | horodatage 2,30:1 | sain | **demande** (OUI de M3) |
| Lohn : lohnmonat › Zuschläge & Feiertage | Administrator | pastilles de date 3,88:1 | sain | constat (.wchip nue) |
| Lohn : autres onglets, lohn, loehne | Administrator | sain | sain | sain (lecture seule, rien touché) |
| System : speicher, stamm, diagnose, konto | Administrator | sain | sain | sain au 1er niveau |
| Projekte, Qualität (qmcockpit, abweichungen, auditmappe), Protokoll (dokumentation, verlauf) | Administrator | sain | sain | sain au 1er niveau |
| Unterkunft (3 onglets), Fahrgemeinschaft (3) | Administrator | sain | sain | sain au 1er niveau |
| App Mitarbeiter à 1280 : Heute, Plan, Stunden, Team, Tank, Material | Mitarbeiter | sain | (pas de thème sombre : la MA-App ne pose jamais data-theme) | sain ; 1 constat mineur : sous-titre du bouton « QR-Code scannen » 3,62:1 (règle partagée avec le mobile) |
| Profondeur (panneaux repliés, fenêtres, dépliages) : lage → quartal | Administrator | fait | fait | 2 constats (voir ci-dessus) |
| Profondeur : bilanz → konto | Administrator | en cours | en cours | à lire |
| Les 14 autres profils (vues au 1er niveau) | tous | à lire | à lire | à lire |
