# ECRANS — M8.css-desktop, nuit 1121 (1280 × 800, clair + sombre)

État au 2026-11-21T03:06:29Z (relève 2 ; relève 1 arrêtée à 02:14:30Z). Méthode : vite local (`?dev=dispo`, `?dev=ma`, données de démonstration, jamais staging ni prod), sonde `outils/balayage.mjs` (largeur de défilement, contrôle hors de sa carte / de l'écran, contraste WCAG du texte, texte coupé, chevauchement), en 1er niveau (67 vues + onglets), en profondeur (`--tief` : panneaux `<details>`, chaque bouton du contenu, fenêtres) et par profil ; chaque constat vérifié en capture. Thème sombre posé comme l'app (`data-theme=dark`).

Résultat d'ensemble : AUCUN débordement horizontal (scrollWidth) sur aucune vue, aucun profil, aucun thème. Aucun contrôle hors de sa carte. Les défauts trouvés sont des contrastes et deux boutons mal habillés.

## Lots rendus (9 en relève 1, puis ceux de la relève 2 en bas du tableau)
| lot | écran | défaut | branche (tête) | base |
|---|---|---|---|---|
| css-d-plan-ist-gold | Wochenplan, bandeau Plan / Ist | « 0 / n gemessen » 3,24:1 en clair | m8/nuit-css-d-plan-ist-gold-1121 (33c3c5467d) | 5e218490a6 |
| css-d-lohn-kontrast (OUI M3) | Lohn › Abzüge (sombre 2,44:1), Klärung (clair 2,30:1) | pastille ambre, horodatage | m8/nuit-css-d-lohn-kontrast-1121 (e0677115b1) | 3858760959 |
| css-d-chatname | MA › Team, fil (clair, ≥ 600 px) | nom d'expéditeur 1,62:1 | m8/nuit-css-d-chatname-1121 | b26c4f3315 (tête mobile) |
| css-d-frage-gefahr | toutes les confirmations « gefahr » | bouton rouge 2,06:1 (clair + sombre) | m8/nuit-css-d-frage-gefahr-1121 (8d22a7709a) | 3858760959 |
| css-d-glocke-zeit | cloche (clair, > 560 px) | heure 2,64:1 | m8/nuit-css-d-glocke-zeit-1121 (ca32891128) | 00b0610178 (tête mobile) |
| css-d-glocke-knopf | cloche MA (> 560 px) | boutons d'action sans retrait | m8/nuit-css-d-glocke-knopf-1121 (a03f710ace) | 9228c91d55 (tête mobile) |
| css-d-uk-leerstand | Unterkunft › Unterkünfte & Belegung (sombre) | montant du Leerstand 1,91:1 | m8/nuit-css-d-uk-leerstand-1121 (31ae5bda96) | 3858760959 |
| css-d-uk-csv | Unterkunft › Verträge & Zahlungen | 2 boutons « ⬇ CSV » natifs (sombre 3,97 et 2,11:1) | m8/nuit-css-d-uk-csv-1121 (f5162b1fba) | 3858760959 |
| css-d-kraftstoff-datum | Kraftstoff › Belege / Verlauf / chat (clair) | dates 2,64:1 et 2,30:1 | m8/nuit-css-d-kraftstoff-datum-1121 | 3858760959 |
| css-d-glocke-schliessen (relève 2) | cloche, tous profils (clair) | « ✕ » et flèches de groupe 2,64:1 | m8/nuit-css-d-glocke-schliessen-1121 (90aaed4ec3) | ca32891128 (glocke-zeit) |
| css-d-lnw-bearbeiten (relève 2) | Leistungsnachweise › Dokument öffnen › « ✎ Bearbeiten » (clair) | motifs et explications 2,20–2,64:1 | m8/nuit-css-d-lnw-bearbeiten-1121 (f9206dc88c) | 90aaed4ec3 |
| css-d-kunden-regeln (relève 2) | Stammdaten › Kunden › fiche client, « Rollencodes » (sombre) | 31 textes à 2,76:1 | m8/nuit-css-d-kunden-regeln-1121 | f9206dc88c |
| css-d-dc-kategorien (relève 2) | Datencenter › « ⇅ Kategorien ordnen » | note estompée 3,01:1 (clair), 3,73:1 (sombre) | m8/nuit-css-d-dc-kategorien-1121 (ab1606f5b9) | 3858760959 |

## Écrans
| écran (vue) | profil | clair | sombre | état |
|---|---|---|---|---|
| Profil wählen ; barre du haut ; barre latérale ; recherche ; cloche ; taille de police | Administrator | sain | sain | sain (cloche : lots glocke-zeit, glocke-knopf) |
| Assistenz : lage, assistent, entscheidungen | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Koordination : gfcockpit, berichte, koord, todosall, ziele, ueberwachung, todos | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Controlling : monat, finanzen (8 onglets), rentab, statzuord, statkosten, defizit | Administrator | sain | sain | sain (listes déroulantes vérifiées en vrai clic : elles se retournent et se limitent) |
| Disposition : plan | Administrator | défaut | sain | lot css-d-plan-ist-gold |
| Disposition : quartal, bilanz, postfach, datencenter, notation, cockpit | Administrator | sain | sain | sain ; cockpit « als abgerechnet markieren » → lot css-d-frage-gefahr |
| Leistungsnachweise : ln (3 onglets + profondeur) | Administrator | « Quelle » 4,40:1 | « Einsatzzeitraum lt. Rechnung » vert 2,50:1 | constats (clair : marginal ; sombre : contrastes LNW pris par M8.css-mobile) |
| Material : material, matverfolgung | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Kraftstoff : fuel | Administrator | défaut | « Freigegeben » 2,50:1, « Prüfung » 2,36:1 | clair : lot css-d-kraftstoff-datum ; sombre : pris par M8.css-mobile (styles.js l. 2744–3049) |
| Kommunikation : showroom, wa, unbest, durchfuehrung, antr, abwesenheiten | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Fuhrpark : 11 vues | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Unterkunft, Fahrgemeinschaft | Administrator | sain | défauts | lots css-d-uk-leerstand, css-d-uk-csv ; carte « kein Vertrag angelegt » volontairement estompée (opacité .65) : constat |
| Personal : dokumente (13 onglets), schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Lohn : lohnauto (8 onglets), lohn, lohnmonat, loehne | Administrator | défauts | défaut | lot css-d-lohn-kontrast ; lohnmonat › Zuschläge & Feiertage : pastilles de date 3,88:1 en clair = constat (Lohn, attend M3) |
| System : speicher, stamm, diagnose, konto | Administrator | sain | sain | sain ; diagnose « Journal leeren » → lot css-d-frage-gefahr |
| Projekte ; Qualität (3 vues) ; Protokoll (dokumentation, verlauf) | Administrator | sain | sain | sain (1er niveau + profondeur) |
| Toutes les vues, 1er niveau | Geschäftsführung, Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Lohnbuchhaltung, Verwaltung, LN-Management, Statistiker, Projektmanager, Kraftstoff, Fuhrpark, Materialwirtschaft, Qualitätsmanagement | sain | sain | sain (aucun constat propre à un profil) |
| App Mitarbeiter à 1280 : Heute, Plan, Stunden, Team, Tank, Material (2 mondes de démonstration) | Mitarbeiter | 2 constats | sain | Team : lot css-d-chatname ; « 4 überfällig » 3,87:1 et sous-titre « QR-Code scannen » 3,62:1 = constats signalés à M8.css-mobile (règles partagées) |

## Constats non corrigés
1. LNW, clair : pastille « Quelle » (.wchip nue) 4,40:1 — marginal ; la .wchip nue n'est sous 4,5:1 que là et dans le Lohn-Monat (3,88:1, autre couple de couleurs) : pas un défaut général.
2. Lohn-Monat › Zuschläge & Feiertage, clair : pastilles de date 3,88:1 — écran Lohn, attend un OUI de M3.
3. Unterkunft › Verträge : pastille ambre d'une carte estompée (opacité .65) 2,76:1 / 3,70:1 — estompage voulu.
4. Kommunikation (Team) : bouton « Archiviert » « coupé de 7 px » — vérifié en capture : ligne sans bord, rien de visible n'est coupé. Fausse alerte, écartée.
5. MA-App : « 4 überfällig » (.mx-team-ueber) 3,87:1 en clair ; sous-titre du bouton or « QR-Code scannen » 3,62:1 — règles partagées avec le mobile.
6. Fausses alertes écartées : listes JosanWahl « hors écran » (clic synthétique sans défilement), chevauchements de la cloche et des feuilles au-dessus du contenu, émoji posé dans le champ du chat.

## Pas encore lu
- Profondeur (boutons, fenêtres) pour les profils autres qu'Administrator.
- Fenêtres derrière les boutons que la sonde évite (löschen, senden, freigeben, export, PDF, hochladen…), tutoriel, résultats de recherche, vues d'impression.
- États profonds de la MA-App à 1280 (feuilles, Antrag, signature).
- Famille `color:${C.slate2}` de styles.js (47 règles) : corrigées là où elles étaient rendues et fautives (.nc-zeit, .klr-zeit, .kf-bew-d, .kf-txmsg-d) ; restent à voir dans leur état : .vlf-zeit, .nc-close, .nc-gruppe-pf, .td-cal-wd, .antrag-tl-schritt, .lnwb-leer, .lnwb-grund, .lnp-nr, .wfakt, .lg-foot.
