# ECRANS — M8.css-desktop, nuit 1121 (1280 × 800, clair + sombre)

État au 2026-11-21T07:19:37Z (relève 2 ; relève 1 arrêtée à 02:14:30Z). Méthode : vite local (`?dev=dispo`, `?dev=ma`, données de démonstration, jamais staging ni prod), sonde `outils/balayage.mjs` (largeur de défilement, contrôle hors de sa carte / de l'écran, contraste WCAG du texte, texte coupé, chevauchement), en 1er niveau (67 vues + onglets), en profondeur (`--tief` : panneaux `<details>`, chaque bouton du contenu, fenêtres) et par profil ; chaque constat vérifié en capture. Thème sombre posé comme l'app (`data-theme=dark`).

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
| css-d-plan-bereitschaft (relève 2) | Wochenplan › Kasten ouvert, en-tête de jour (2 thèmes) | pastilles blanches « Beobachten » 3,24:1, « Heute bearbeiten » / « Punkte offen » 4,26:1 | m8/nuit-css-d-plan-bereitschaft-1121 (8cd7321694) | 3858760959 |
| css-d-assistent-fragen (relève 2) | Assistenz › Josan-Assistent (2 thèmes) | bouton flottant « J » sur 25 px du bouton « Fragen » | m8/nuit-css-d-assistent-fragen-1121 (9415a4ae5f) | 3858760959 |
| css-d-plan-kopie (relève 2) | Wochenplan › Kasten › « Tag duplizieren », « Übertragen » | sombre 2,43–2,76:1 ; « gelöscht » 2,36:1 en clair | m8/nuit-css-d-plan-kopie-1121 (2ddc397dee) | 05272f5564 (kunden-regeln) |
| css-d-plan-assistent (relève 2) | Wochenplan › Kasten › « 🧠 Assistent » (clair) | libellés et compléments des faits 2,20:1 | m8/nuit-css-d-plan-assistent-1121 (70a4775d98) | 2ddc397dee (plan-kopie) |
| css-d-ma-angeheftet (relève 2) | app Mitarbeiter › Team › Sakra-Kanal (sombre) | barre « Angeheftet » 1,93:1 | m8/nuit-css-d-ma-angeheftet-1121 (6436389171) | 8986bb8c7f (N1) |
| css-d-akte-probe-hover (relève 2, N2) | Baustellen-Postfach › Akte, « Audit-Probe » survolé (sombre) | libellé invisible 1,00:1 | m8/nuit-css-d-akte-probe-hover-1121 (b8e97594bd) | 2fa30c8c64 (N2) |
| css-d-survol (relève 2, N2) | Wochenplan « Filter » survolé (sombre) ; calendrier Meine Aufgaben survolé (clair) | 1,06:1 ; 1,88:1 | m8/nuit-css-d-survol-1121 (ed7175eb3f) | b8e97594bd |
| css-d-ckl-wer (relève 2, N2) | Checkliste, trace d'un point coché (sombre) | 2,57:1 | m8/nuit-css-d-ckl-wer-1121 (9551629c70 ; bancs fiabilisés sous charge) | ed7175eb3f |
| css-d-lohn-monat-survol (relève 2, N2, OUI M3 8kma) | Lohn-Monat › Lohnkosten für die Statistik, « ‹ › Heute » survolés (clair) | 2,36:1 → 6,7:1 | m8/nuit-css-d-lohn-monat-survol-1121 (a91c332ce5) | 2fa30c8c64 |
| css-d-206-nummer (relève 2, n°206 / FILE n°300, OUI M3 xcf4) | MA-App › Plan › Schicht, tuiles SAP-Nr. / Share-ID à 1280 | numéro coupé sans title (99 px pour 75, 76 pour 75) → title complet, mise en page inchangée | m8/nuit-css-d-206-nummer-1121 (918f81f4ea, + fusion 3314e4cae4, banc valable avec n°225) | HN6+7 b62be1f409 |
| css-mx-nums (relève 2, n°225, M6 atju 6) | MA-App › Plan › Schicht, tuiles à 1280 | 3 tuiles de 125 px, SAP-Nr. coupé → grille 152 px à toutes largeurs, 2 colonnes, rien coupé ; téléphone inchangé | m8/nuit-css-mx-nums-1121 (fbb3aa1f83) | 726322de76 |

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
| RELÈVE 2 — profondeur (--tief 20 : panneaux, boutons, fenêtres), toutes les vues du profil | Einsatzleitung (35 vues, 455 mesures) | défauts | défauts | lots kunden-regeln, dc-kategorien ; le reste recoupe uk-leerstand, uk-csv, frage-gefahr |
| idem | Materialwirtschaft, Fuhrpark, Kraftstoff (25 vues), Projektmanager (15), Verwaltung (26), LN-Management (15), Unterkunft (16) | sain | sain | aucun défaut propre à un profil ; recoupements seulement (dc-kategorien, Kraftstoff sombre pris par css-mobile, LNW « Quelle » 4,40:1) |
| Fenêtres derrière les boutons évités (löschen, senden, freigeben, export, hochladen, storno… : outils/gefahr.mjs, vrai clic, jamais confirmé) — 42 vues, 48 fenêtres | Administrator | sain | sain | seul constat : le bouton rouge des confirmations (lot css-d-frage-gefahr déjà rendu) |
| Wochenplan 2e et 3e niveau : Kasten ouvert, puis Schicht-Details, Soll, Tag duplizieren, Duplizieren, Übertragen, Team vom Vortag, Zwilling, + Mitarbeiter, + Material, 🗂, 🔍, 🧠 Assistent, 🗑 Zeile | Einsatzleitung | défauts | défauts | lots plan-bereitschaft, plan-kopie, plan-assistent ; les autres fenêtres saines |
| Leistungsnachweise › Dokument öffnen › ✎ Bearbeiten | Administrator | défaut | sain | lot lnw-bearbeiten |
| Cloche de la Disposition | Administrator | défaut | sain | lot glocke-schliessen |
| Assistenz › Josan-Assistent (barre de saisie) | tous | défaut | défaut | lot assistent-fragen |
| App Mitarbeiter à 1280, états profonds (outils/ma-tief.mjs : chaque bouton de chaque onglet, 64 mesures par thème, monde par défaut) | Mitarbeiter | constats marginaux | 1 constat | voir constats 7 à 9 ; rien de neuf à corriger en desktop |
| RELÈVE 2 — profondeur, toutes les vues | Teamleiter (35 vues), Geschäftsführung (66 vues, 923 mesures) | sain | sain | recoupements seulement (plan-ist-gold, kraftstoff-datum, lohn-kontrast, Feiertage → DEMANDE M3) |
| App Mitarbeiter, états profonds, monde palette (87 + 78 mesures) | Mitarbeiter | constats connus | défaut | lot ma-angeheftet ; titres et légende de document (styles.js l. 8792, 8833) déjà pris par css-sombre-lnw-dokument (css-mobile) |
| Recherche globale (« Suche in der ganzen App », résultats) ; Tutorial (« Diese Seite erklären ») | Administrator | sain | sain | sain |
| RELÈVE 2 — profondeur 60 boutons par vue (ordre du propriétaire : « balayer en profondeur le profil Administrator ») | Administrator (67 vues, 963 mesures) | sain hors lots | sain hors lots | TERMINÉ : aucun défaut neuf ; tout ce qui sort est déjà en lot (relèves 1 et 2) ou en constat. Deux alertes écartées : sélecteur d'émoji flottant au-dessus de la barre de mode du chat d'équipe (feuille flottante) ; Lohn › Klärung, deux boutons qui se touchent sur 4 px de haut (écran Lohn, marginal, non touché) |
| RELÈVE 2 — 3e niveau (outils/tief3.mjs : bouton → ce qui s'ouvre → chaque bouton sûr de ce qui s'est ouvert ; jamais confirmé) : unbest, bestaetigungen, ln, postfach, durchfuehrung, unterkunft, fzliste, fzzuord, fzprotokoll, fzpostfach, fzwartung, fzereignis, fzfahrten — 262 mesures | Administrator | défauts | défauts | lots akte-probe-hover, ckl-wer ; reste sain ou déjà connu (LNW « Quelle », champs Unterkunft « ruht » estompés exprès) |
| RELÈVE 2 — état SURVOL (outils/survol.mjs) : 67 vues, 2 863 boutons × 2 thèmes | Administrator | défauts | défauts | lot survol ; Lohn-Monat navigation → DEMANDE M3 (0x5b) → OUI 8kma → lot css-d-lohn-monat-survol ; « Zurück » Kommunikation 4,23:1 marginal |
| RELÈVE 2 — impression (outils/druck.mjs, média print) : 67 vues | Administrator | sain | DÉFAUT DE FAMILLE | imprimer depuis le thème sombre : textes 1,2–2,9:1 sur papier blanc (≈ 578 règles sombres à couleur fixe) — signalé (1uv2), piste beforeprint à décider, non codé |

## Constats non corrigés
1. LNW, clair : pastille « Quelle » (.wchip nue) 4,40:1 — marginal ; la .wchip nue n'est sous 4,5:1 que là et dans le Lohn-Monat (3,88:1, autre couple de couleurs) : pas un défaut général.
2. Lohn-Monat › Zuschläge & Feiertage, clair : pastilles de date 3,88:1 — écran Lohn, attend un OUI de M3.
3. Unterkunft › Verträge : pastille ambre d'une carte estompée (opacité .65) 2,76:1 / 3,70:1 — estompage voulu.
4. Kommunikation (Team) : bouton « Archiviert » « coupé de 7 px » — vérifié en capture : ligne sans bord, rien de visible n'est coupé. Fausse alerte, écartée.
5. MA-App : « 4 überfällig » (.mx-team-ueber) 3,87:1 en clair ; sous-titre du bouton or « QR-Code scannen » 3,62:1 — règles partagées avec le mobile.
6. Fausses alertes écartées : listes JosanWahl « hors écran » (clic synthétique sans défilement), chevauchements de la cloche et des feuilles au-dessus du contenu, émoji posé dans le champ du chat.
7. (relève 2) MA-App à 1280, clair, marginaux : bouton « Vollbild » de Team (.mx-team-voll, ma-app.js l. 1604, ≥ 1024 px) 4,20:1 ; aperçu d'un fil non lu (.mx-team-unread .mx-l2) 4,30:1 ; initiales d'avatar blanches 4,45:1 (couleur calculée par personne).
8. (relève 2) Document signé (DokumentAnsicht), sombre : légende de signature « Sachlich richtig durch … » (.dka-sign-f small, styles.js l. 8833) 2,76:1 — LIGNE DÉJÀ PRISE par un autre lot de la nuit, non touchée.
9. (relève 2) Wochenplan › Kasten › « 🧠 Assistent » : pastilles des personnes « schon eingeplant » estompées (opacité .55 → 2,15:1 / 2,80:1) — estompage voulu d'un choix indisponible.
10. (relève 2) Dokumentation › « 👁 Inhalt anzeigen », sombre : libellés « Abteilung », « Baustellen » 4,37:1 — marginal.
11. (relève 2) Lohn-Monat › Zuschläge & Feiertage : DEMANDE « POUR M3 » envoyée (xlgk) ; l'encre est en ligne dans App.jsx l. 16070, pas dans styles.js. Rien codé.
12. (relève 2) Règles `color:${C.slate2}` mesurées dans leur état : .vlf-zeit, .td-cal-wd, .antrag-tl-schritt, .lnp-nr SAINES (recouvertes plus bas) ; .nc-close, .nc-gruppe-pf, .lnwb-leer, .lnwb-grund, .wfakt .k/.r CORRIGÉES (lots) ; le « › » décoratif entre deux étapes d'un Antrag (.antrag-tl-schritt::before) reste pâle (séparateur, pas un texte) ; .lg-foot non rendu dans le monde local.
13. (relève 2) Fausses alertes écartées en vrai clic : liste JosanWahl « Alle Vorlagen » du Postfach, sommaire « Baustellen ▾ » du Wochenplan (feuille flottante), émoji / trombone posés dans le champ du chat de la MA-App, cloche ouverte au-dessus du contenu.

## Pas encore lu (relève 2)
- Profondeur des profils Qualitätsmanagement, Statistiker, Fahrgemeinschaft : balayage arrêté pour laisser la machine au profil Administrator (leurs vues sont un sous-ensemble des siennes ; 1er niveau sain en relève 1).
- Vues d'impression (@media print).
- 3e niveau hors Wochenplan : les fenêtres ouvertes DEPUIS une fenêtre (le Kasten du Wochenplan a donné 3 lots à ce niveau ; à refaire pour Bestätigung, Leistungsnachweis-Dossier, Unterkunft, Fuhrpark).

## Pas encore lu (relève 1, pour mémoire — traité ci-dessus)
- Profondeur (boutons, fenêtres) pour les profils autres qu'Administrator.
- Fenêtres derrière les boutons que la sonde évite (löschen, senden, freigeben, export, PDF, hochladen…), tutoriel, résultats de recherche, vues d'impression.
- États profonds de la MA-App à 1280 (feuilles, Antrag, signature).
- Famille `color:${C.slate2}` de styles.js (47 règles) : corrigées là où elles étaient rendues et fautives (.nc-zeit, .klr-zeit, .kf-bew-d, .kf-txmsg-d) ; restent à voir dans leur état : .vlf-zeit, .nc-close, .nc-gruppe-pf, .td-cal-wd, .antrag-tl-schritt, .lnwb-leer, .lnwb-grund, .lnp-nr, .wfakt, .lg-foot.
