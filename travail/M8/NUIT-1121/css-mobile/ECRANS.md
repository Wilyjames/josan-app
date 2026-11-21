# ECRANS — M8.css-mobile (390 × 844 tactile, clair + sombre) — état au 2026-11-21T01:31:14Z

Méthode : app locale (vite), mondes de démonstration `?dev=ma&welt=palette&mid=ma-13`, `?dev=ma&mid=enno-sandmark`, `?dev=dispo&welt=komm` (profil Administrator : il voit les 67 vues), réseau bloqué hors 127.0.0.1.
Sonde par écran et par état (chaque bouton cliqué, page rechargée entre deux) : défilement horizontal, éléments hors cadre, cibles < 44 px (option 1 de F3), textes coupés (y compris ellipse sur boîte flex), contraste RÉEL au pixel (< 4,5:1, < 3:1 en grand).

## Écrans

| écran | profil | clair | sombre | état |
|---|---|---|---|---|
| Heute (+ 24 états : cloche, menu, jours, tâches, Zur Unterschrift, Abweichung) | Mitarbeiter | vu | vu | vérifié sain ; cloche → lots css-m-glocke-zeit et css-m-glocke-knopf (RENDUS) |
| Plan (semaines, carte, feuille de la Schicht, hochladen, Wecker, Push, Notfall) | Mitarbeiter | vu | vu | défaut → lot css-m-treffpunkt (RENDU) ; le reste sain |
| Stunden (mois, Verlauf Tag/Woche/Monat, 7 feuilles de jour, Ist-Zeit) | Mitarbeiter | vu | vu | vérifié sain |
| Team (liste, 20 fils, Abteilungen, Neue Nachricht, Anträge & Belege) | Mitarbeiter | vu | vu | défaut → lot css-m-chatname (RENDU) ; contrastes mineurs non corrigés (voir bas) |
| Tank (Neue Anfrage, tuiles, 6 Anfragen, Senden, Konto) | Mitarbeiter | vu | vu | vérifié sain |
| Material (QR, tuiles, Übergabe, 4 cartes de retour) | Mitarbeiter | vu | vu | vérifié sain |
| mêmes six onglets, second monde (enno-sandmark) | Mitarbeiter | vu | vu | vérifié sain (pastille « Heute » d'un fil au titre long : coupée avec le titre, mineur, non corrigé) |
| 67 vues de la Disposition (état de base) | Administrator | vu | vu | aucun défilement horizontal, aucun hors cadre, aucune cible < 44 px hors tableau |
| Bestätigungen (21 états) | Administrator | vu | vu | vérifié sain |
| Kraftstoff (29 états) | Administrator | vu | vu | mise en page saine ; contrastes en SOMBRE → lot css-sombre-kraftstoff (RENDU, relève 2) |
| Leistungsnachweise (60 états sur 92) | Administrator | vu | vu | mise en page saine ; contrastes en SOMBRE → lot css-sombre-lnw-dokument (RENDU, relève 2) |
| Anträge (28 états) | Administrator | vu | vu | vérifié sain |
| Wochenplan (état de base + « Baustellen ▾ ») | Administrator | vu | vu | défaut → lot css-m-plan-inhalt (RENDU) |
| Profil du Mitarbeiter (menu du profil, 51 boutons) | Mitarbeiter | vu | vu | défaut → lot css-m-nachweis (RENDU) ; le reste sain |
| « Meine Anträge » (ancien écran, ligne eingereicht) | Mitarbeiter | sonde | sonde | défaut → lot css-m-antrag-zeile (RENDU) |
| Wochenplan (35 états), Material, Unterkunft, Fahrgemeinschaft, Postfach — bouton par bouton, 110 états | Administrator | vu | vu | dépouillés (relève 2) : défaut → lot css-m-uk-tabellen (RENDU) ; le reste sain (aucun défilement de page, aucun texte coupé ou écrasé, aucune cible < 44 px de haut hors tableau) |
| Fuhrpark (Fahrzeugliste, Auto ↔ Mitarbeiter, Protokolle, Fahrzeugpostfach, TÜV & Wartung, Ereignisse), Projekte, Durchführung, Abwesenheiten, Meine / Alle Aufgaben — bouton par bouton, 132 états | Administrator | vu | vu | dépouillés (relève 2) : mise en page saine partout (aucun défilement de page, rien hors cadre, aucun texte coupé ou écrasé, aucune cible < 44 px hors tableau) ; contrastes → lot css-sombre-team-kopfzahl (RENDU) et css-gefahr-knopf (RENDU) |
| Teamleiter (35 vues), Einsatzleitung (35), Unterkunft (16), Fahrgemeinschaft (18), Lohnbuchhaltung (23), Verwaltung (26), LN-Management (15), Statistiker (19) — état de base | chacun | vu | — | vérifié sain en clair (aucun défilement horizontal, aucun hors cadre, aucune cible < 44 hors tableau, aucun texte écrasé) ; sombre non rejoué par profil (mêmes vues que l'Administrator) |

## Lots rendus
1. css-m-treffpunkt — Plan MA : Treffpunkt coupé net sans « … ».
2. css-m-chatname — Team MA : nom de l'expéditeur 1,62:1 (clair).
3. css-m-glocke-zeit — cloche : heure d'une notification 2,64:1 (clair).
4. css-m-glocke-knopf — cloche dans l'app MA : boutons d'action sans retrait.
5. css-m-nachweis — Profil MA : nom d'un Nachweis écrasé à 29 px.
6. css-m-plan-inhalt — Wochenplan : liste « Baustellen ▾ » 145 px hors écran.
7. css-m-antrag-zeile — Meine Anträge : texte d'une demande écrasé à une colonne.
8. css-sombre-kraftstoff (relève 2) — Kraftstoff, sombre : cinq encres 2,4–3,1:1 → ≥ 6,9:1 (styles.js l. 2744, 2746, 2789, 2827, 3049).
9. css-sombre-lnw-dokument (relève 2) — LNW › Sakra-Qualität (Ablehnquote, encre en ligne dans LnManagementView.jsx l. 1430) et document ouvert (styles.js l. 8792, 8833), sombre : 1,9–2,8:1 → ≥ 6,5:1. Vu, non corrigé : .dka-leer (styles.js l. 8797, même gris #5F6672, pas à l'écran dans le monde de démonstration).

10. css-m-uk-tabellen (relève 2) — Unterkunft : trois tableaux coupés à droite sans défilement (styles.js l. 13443).
11. css-sombre-ckl-akte (relève 2) — Baustellen-Postfach › Checkliste, sombre : « Akte anlegen und Entwurf erzeugen » 1,08:1 (styles.js l. 16365).
12. css-sombre-team-kopfzahl (relève 2, base N1) — Team de la Disposition, sombre : total urgent des non-lus 2,78:1 (kommRahmen.css l. 274).
13. css-gefahr-knopf (relève 2, base N1) — boîte de confirmation dangereuse (Bestaetigen.jsx) : bouton « Ja, stornieren » 2,06:1 en clair et en sombre.

## À faire (relève 3) — point d'arrêt de la relève 2, 21.11
- n°161 (Kraftstoff Leitstand, « Verlauf (1) ▾ ») : MESURÉ sur N1, PAS de défaut de cible — le bouton fait 77×44 (règle styles.js:138, toutes largeurs) ; les 24 px sont la case à cocher, portée par un label de 144×44. Reste l'infobulle de la puce « ⚠ nicht in den Stammdaten » (attribut title, muet au doigt) : pas un défaut CSS, il faudrait écrire le texte dans le JSX (LeitstandBelege.jsx l. 571) — décision M6, non commencé.
- n°185 (Treffpunkt) : MESURÉ, lisible en entier dans la feuille de la Schicht (bloc « Treffpunkt », 2 lignes). Pas de lot.
- RENDU relève 3 (lot css-m-schicht-kacheln 836f37729d) : feuille de la Schicht du Mitarbeiter (Plan › une carte), 390 px : tuiles « SAP-NR. » et « SHARE-ID » coupées par « … » à 63 px (« 4500… » pour 4500120017, « SH-4… » pour SH-4M9D) ; seule « A-NR. » tient. Le bouton copier marche, mais le numéro ne se LIT pas. Sélecteur non cherché (b dans la tuile, 3 tuiles en ligne). Capture : mesures-161-185/n185-feuille-390.png. Lot CSS mobile probable (laisser le nombre passer à la ligne, ou 2 tuiles par rangée).
- RENDU relève 3 (lot css-sombre-ln-rechnung 9c4c7bee03, mesuré 2,5:1 sur N2, corrigé par lesbar) : LNW › Rechnungen › « Einsatzzeitraum lt. Rechnung », vert C.green posé en ligne (RechnungAbgleich.jsx l. 311) = 2,5:1 en sombre → même remède que LnManagementView (var(--st-ok)), écran JSX, chaîne LAUF 4.
- Mineurs listés plus bas (non corrigés) ; sombre par profil autre qu'Administrator non rejoué.
- Les contrastes des 242 états bouton par bouton sont dépouillés (outils/rap3.js) : rien d'autre que les lots rendus.
- Piège appris : ESLint lancé sur un fichier sature la mémoire du conteneur et redémarre la session — ne pas le lancer. Un banc qui fait un `vite build` (parcours-084) rougit dans une grosse tranche et passe seul. L'état « Noch keine Akte » de la Checkliste est tiré au sort par le monde de démonstration (≈ 1 chargement sur 15) : outils/ckl6.mjs boucle jusqu'à l'obtenir.

## Outils (travail/M8/NUIT-1121/css-mobile/outils/)
vite local : `TZ=Europe/Berlin npx vite --port 5199 --host 127.0.0.1 --strictPort` ; lier node_modules à côté des scripts. balai.mjs (sonde MESSE + contraste au pixel ; THEME=dunkel, PROFIL=<profil>, DSF=2) · ma1.mjs (6 onglets MA, base) · explo.mjs (MA, bouton par bouton ; onglets + « profil ») · dispo.mjs (toutes les vues d'un profil ; LEGER=1) · explo-d.mjs (Disposition, bouton par bouton) · menu.mjs · rap.js (rapport dédoublonné d'un mesures.json). Piège : ne jamais retirer un nœud du DOM de React (l'app tombe sur son écran d'erreur) ; cacher par CSS.

## Liste des boutons d'action à 44–47 px (si le propriétaire dit 48)
Règle générale : tout `button` hors tableau a min-height:44px (styles.js:138, loi 185) → la quasi-totalité des boutons mesure exactement 44 px. La barre du bas MA est à 49 px. Relevé nominatif, profil Mitarbeiter, 390 px :
- en-tête (tous onglets) : cloche 46×44 ; menu du profil 44×44 ; Team « Antrag stellen » 139×44.
- Heute : « Zum Plan » 65×44 ; « Öffnen und unterschreiben » 192×44 (×3) ; « Öffnen » 65×44 ; « Abweichung melden » 207×44 ; « Frag Josan » 142×44 ; « Im Profil ansehen » 120×44.
- Plan : « hochladen » 140×44 ; feuille : « Zeiten erfassen », « hochladen » 44 de haut.
- Stunden : mois ‹ › 44×44 ; « Tag / Woche / Monat » 48–64×44 ; « Urlaub beantragen » 326×46.
- Team : « Chats / Für dich » 80–89×44 ; « Ich bin da » 119×44 ; « Chat » 83×44 ; « Einschalten » 93×44 ; « Später » 44×44.
- Tank : « Senden » 70×44 (×2) ; « Verlauf ansehen » 135×44.
- cloche : « Öffnen », « ⏰ Erinnerung », « ⏰ 24 h » 44 de haut.
Disposition (Administrator) : Kraftstoff › Belege & Konten « Verlauf (n) ▾ » 77×44 ; Mietmaterial : boutons 44 (relevé du R9) ; Assistent « Heute » 41,7×44 (largeur sous 44, hauteur 44).
Unterkunft › Bedarf : liens .ukb-link (🚗 38×44, 35×44 : largeur sous 44, hauteur 44) ; dans le tableau Wochenbedarf, lien « Umkreis 30 km » 51×35 (tableau, exempté).
Sous 44 hors loi : cases à cocher 24×24 de la matrice des droits (Stammdaten, tableau, exempté par la loi 185).

## Défauts vus, NON corrigés (hors de mon @media : couleurs valables à toutes les largeurs → M8.css-desktop / F3)
Thème SOMBRE, Disposition, Kraftstoff (src/styles.js, aucune règle [data-theme=dark]) :
- .kf-frei (« Freigegeben : », montant) l. 2827 et .kf-bew-b.pos l. 2789 : vert C.green sur fond sombre = 2,5:1 ;
- .kf-pruef-h l. 3049 (« Prüfung — du entscheidest… ») : bleu C.blue sur sombre = 2,4:1 ;
- .kf-vt l. 2744 = 3,1:1 ; .kf-vh l. 2746 = 2,5:1 (Zuordnung).
Thème SOMBRE, LNW › Sakra-Qualität : pourcentage rouge (« 50 % ») = 1,8:1. Document ouvert (Checkliste / LN, aussi côté MA) : h5 et small gris #5C6470 sur #18202C = 2,7:1.
Thème CLAIR : Team MA « Antrag stellen » blanc sur vert = 3,4:1 (14 px gras) ; Material MA, sous-titre du bouton or « Mitnehmen oder zurückbringen » = 3,7:1 ; Postfach / Fahrgemeinschaft, étiquettes .lbl : INFIRMÉ (relève 2) — encre calculée #1C2027 sur fond clair, la mesure au pixel de 12 px était de l'anticrénelage. Fuhrpark › Ereignisse, dialogue de suppression : « Abbrechen » (.btn-ghost) #8A6A1F sur #EEEAE1 = 4,2:1 (14 px, mineur, non corrigé).
