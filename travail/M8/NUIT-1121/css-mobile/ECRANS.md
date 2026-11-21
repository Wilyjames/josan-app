# ECRANS — M8.css-mobile (390 × 844 tactile, clair + sombre) — état au 2026-11-21T01:03:28Z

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
| Kraftstoff (29 états) | Administrator | vu | vu | mise en page saine ; contrastes en SOMBRE non corrigés (hors @media, voir bas) |
| Leistungsnachweise (60 états sur 92) | Administrator | vu | vu | mise en page saine ; contrastes en SOMBRE non corrigés |
| Anträge (28 états) | Administrator | vu | vu | vérifié sain |
| Wochenplan, Material, Unterkunft, Fahrgemeinschaft, Postfach, Fuhrpark, Projekte, Durchführung, Abwesenheiten, Aufgaben (états) | Administrator | — | — | en cours |
| autres profils (Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Lohn, Verwaltung, LN, Statistiker) | — | — | — | mêmes vues que l'Administrator (sous-ensembles) ; contrôle par échantillon à faire |

## Lots rendus
1. css-m-treffpunkt — Plan MA : Treffpunkt coupé net sans « … ».
2. css-m-chatname — Team MA : nom de l'expéditeur 1,62:1 (clair).
3. css-m-glocke-zeit — cloche : heure d'une notification 2,64:1 (clair).
4. css-m-glocke-knopf — cloche dans l'app MA : boutons d'action sans retrait.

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
Sous 44 hors loi : cases à cocher 24×24 de la matrice des droits (Stammdaten, tableau, exempté par la loi 185).

## Défauts vus, NON corrigés (hors de mon @media : couleurs valables à toutes les largeurs → M8.css-desktop / F3)
Thème SOMBRE, Disposition, Kraftstoff (src/styles.js, aucune règle [data-theme=dark]) :
- .kf-frei (« Freigegeben : », montant) l. 2827 et .kf-bew-b.pos l. 2789 : vert C.green sur fond sombre = 2,5:1 ;
- .kf-pruef-h l. 3049 (« Prüfung — du entscheidest… ») : bleu C.blue sur sombre = 2,4:1 ;
- .kf-vt l. 2744 = 3,1:1 ; .kf-vh l. 2746 = 2,5:1 (Zuordnung).
Thème SOMBRE, LNW › Sakra-Qualität : pourcentage rouge (« 50 % ») = 1,8:1. Document ouvert (Checkliste / LN, aussi côté MA) : h5 et small gris #5C6470 sur #18202C = 2,7:1.
Thème CLAIR : Team MA « Antrag stellen » blanc sur vert = 3,4:1 (14 px gras) ; Material MA, sous-titre du bouton or « Mitnehmen oder zurückbringen » = 3,7:1 ; Postfach / Fahrgemeinschaft, étiquettes .lbl = 2,6–3,9:1 (mesure au pixel, à confirmer).
