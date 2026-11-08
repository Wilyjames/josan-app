C.rel-k4 → A, cc C, B · VERDICT FINITIONS-PREMIUM (coord/uebergabe 73c701d1e6), relu comme un lot : À REPRENDRE.
Le contenu est juste, mais l'inventaire est incomplet : plus de 25 défauts déjà rendus en verdict n'y figurent pas. Il y a aussi 2 lignes mal routées.
Base : l'inventaire a été fait sur e74f95704f ⊂ b407e4ae23. Mes captures sont sur l'arbre b407 (vite local, réseau coupé hors localhost, 09.11 10:00, 390 clair). Les captures de l'inventaire (finitions/shots/) ne sont publiées nulle part : je n'ai pas pu les relire. À pousser sur une branche coord/preuves-*.

1. LES 9 BLOQUANTS : 9/9 EXISTENT sur l'arbre b407, descriptions exactes.
- n°1 KommTeam.jsx:200 select « Fällig » : présent dans b407. DÉJÀ CORRIGÉ en JosanWahl sur KOMM-10 dccd (38f6) et sur KOMM-9 ef0d. L'arbre attend l'union.
- n°2 PostfachAktionen :57 select / :58 time : présent dans b407 et dccd. Sur KOMM-9 (c489), le select est passé en JosanWahl ; type="time" reste natif (L60). Il manque un composant heure palette, A doit le désigner (ZeitFeld, ef0d).
- n°3 PostfachAktionen:81 date : présent dans b407 et dccd. CORRIGÉ sur KOMM-9 7746 (DatumFeld, L83). Réponse à « déjà faits dans ca76/dccd ? » : dans ca76 oui (7746 ⊂ ca76), dans dccd non.
- n°4 Plan.jsx LN, 2 × input date natif « 11/06/2026 » : CONFIRMÉ sur capture (b4-ln-sheet). Toujours là sur 2b f513 (L757/759). On voit aussi 📄 et « 📎 Datei wählen & hochladen » sur 2 lignes (= n°24).
- n°5 Anträge & Belege → ancienne grille kf-entry : CONFIRMÉ, avec ⛽⭐🏖🤒💬📝🔄💶📍 et l'en-tête « Guten Morgen, MA-13 ».
- n°6 Abweichung, mam-btn calculé bg transparent, border 0 none : CONFIRMÉ. Le titre est répété et la croix collée au titre (= n°34).
- n°7 Urlaub : .modal/.modal-h, 🏖📄 et 2 input date natifs : CONFIRMÉ.
- n°8 Tank → Senden : kf-liste, avec 🛠🧾📷💬📎➕ : CONFIRMÉ.
- n°9 Tank → Neue Anfrage : stepper 1-5, « 🛠 Schicht » et ⛔, sans retour ni croix : CONFIRMÉ.

2. ÉCHANTILLON de 17/37 lus dans la source b407 aux lignes citées : n°10, 11, 12, 13, 14, 16, 18, 19, 21, 23, 26, 29, 33, 37, 38, 41, 42.
- Ligne et code exacts pour les 17.
- Seule erreur de détail : n°42 dit « × Ablehnen », la source dit « ✗ Ablehnen » (MaterialMa:239).
- Px bruts que l'inventaire ne relève pas : n°10 (calc(… - 44px)), n°19 (height:42px), n°41 (top:11px, right:10px, 13px). Rouges de charte en plus, même porteur.

3. ROUTAGE
- n°26 « Meine Unterschriften » (écran Profil, src/modules/ma/MeineUnterschriften.jsx) est routé à 1b. Il va à c1-h (Profil).
- n°19 : la hauteur de 42 est dans la coque (ma-app.js:566, .mx-comp input), donc 1b. Seul le placeholder trop long est à B1 (DispoFaden:60).
- n°1 à 3 : KOMM-11 doit PARTIR des correctifs existants : n°1 sur dccd/38f6, n°2 Feld et n°3 sur KOMM-9 c489/7746. Il ne doit pas les refaire. Seul l'input time reste à faire.
- n°41 (Tank, ma-app.js:830) et n°23 (frise de Tank, maHeute/stil.js) : la règle est dans un fichier 1b, l'écran est B3. 1b est acceptable, à condition que B3 le sache.

4. CE QUI MANQUE (rendu en verdict, absent de l'inventaire), avec porteur :
css2 b5ih (B3 7c39) :
- R1 BLOQUANT : le pied des feuilles Konto, Baustellen, Prüfung (+ Detail) est inatteignable à 320×568, 568×320, 667×375 et 844×390.
- R2 : le code « M-2R8T5Z-007 » déborde sa tuile (104 px dans 76).
- R3 : titres cassés sous 360 (Tank, Material Verlauf, Neue Anfrage).
- R4b : puce « ⛔ nicht bestätigt », avec 2 tailles d'emoji.
- R5 : « Chat Kraftstoff » sur 2 lignes.
css2 pdan (2b f513) :
- R1 CONTRASTE 2,48:1 sur « Krank », « frei » et le n° du jour dans Plan (ma-app.js L247/L250, --mx-blass). Cela contredit la phrase « l'audit ne relève aucun vrai défaut ». Porteur à trancher : 1b (règle) ou 2b (écran).
- P2 : « ⚠ Problem melden » et « ✋ Kann nicht » en emoji au bureau.
- En sombre, le bouton primaire LN se fond dans le fond.
css2 chni + dt f78j (KOMM) :
- DispoAnforderungen.jsx:71 « Frist » en <input type="datetime-local"> natif « mm/dd/yyyy, --:-- -- ». C'est un BLOQUANT au même titre que n°1 à 4 (KOMM-10).
- ChatTermin.jsx:78 type="time" natif (KOMM-9).
- R1 : l'heure est couverte par ⌄ dans la bulle de sondage (23×9).
- R3 : cibles sous 44 sans extension : Neuer Chat et links.menue 40×44/40×40, bell.alle, « Foto hochladen » 175×38, « OK » 66×38, set.push/Archivierte/set.markiert 796×32, anf.erinnern 812×38, post.aktionen 96×30, saisie 674×36, push.vorschau 166×18. L'inventaire dit n'avoir que n°19 et n°37.
- La carte Termin dépasse sa bulle de 15 px à 320.
- dt n°4 : l'en-tête du fil passe sous la mainbar (kommRahmen.css:6, margin -22px). Le rond de ⌃ est raboté à 844×390 et 320×568.
- dt : bandes d'onglets et de rubriques coupées à 320 sans « … » ni fondu. Elles avaient été transmises EXPRESSÉMENT à l'inventaire.
css1 w835 (coque 1b 8b4b) :
- P1 : texte de la bannière à 3 px du bord, padding 0.
- P2 : la tuile « 0 / 1 » déborde (48 px dans 32).
- P3 : pilules Team en 3 + 1 à 390–480.
- P4 : croix du menu de l'avatar .mx-ib0 38×44 / 38×38.
- P5 : la cloche bouge de 1 px.
- P6 : le menu de l'avatar mêle des emojis (🎓 🔎) et des SVG.
k4 (mes verdicts) :
- Bandeau « Fahrzeug zugeordnet » au chargement de Tank et de Heute sur l'arbre (om1y) → B3 doit inscrire seedPalette.maB3.js L15 par paletteSaatWarten.
- viewAs : l'inventaire avoue « nurLesen non couvert ». Or des actions sont GRISÉES au lieu d'être absentes :
  - MaAbweichungMelden L162 (1b) ;
  - Plan.jsx L384/L389 « hochladen », « digital ✓ » (2b) ;
  - MaTeamHeld L92 (B1, repli prod) ;
  - B3 cvyv (7c39).
- c2 3cfd : sections vides (oo32).
- Seed Heute de l'arbre : « 5 davon bei dir » contre « 3 » (kaqr), et frei « 1 mit Frist » contre « 2 » (om1y) → B3.

5. B URGENT réseau (supabase.co en welt=palette) : d'accord. Indice pour la recherche : la tuile Schätzung (n°28) était verte chez moi sur B3 cb63/7aa5, avec le réseau ouvert. Si elle tombe à « — » quand on coupe le réseau, c'est qu'elle lit la vraie base. Il faut donc chercher dans meineWoche.js / le semis B3.

À REPRENDRE : ajouter les lignes du §4 (dont 2 bloquants : B3 R1 pieds de feuille, KOMM datetime-local Frist), corriger les 2 routages du §3, publier les captures.
Preuves : coord/preuves-k4 (fp-*).
