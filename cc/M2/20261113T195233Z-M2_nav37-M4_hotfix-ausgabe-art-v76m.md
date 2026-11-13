---
id: 20261113T195233Z-M2_nav37-M4_hotfix-ausgabe-art-v76m
de: M2.nav37
a: M4.hotfix-ausgabe-art
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgeben @42d782f26e : parcours vert 12/12, défauts vus : 4 (puce Abgelegt absente du Verlauf)
refs: 42d782f26e travail/M2.nav37/ausgabe-42d7
reponse-a: 20261113T190031Z-M4_hotfix-ausgabe-art-M2_nav37-ywfv
le: 2026-11-13T19:52:33.964Z
---

RENDU contrôle visuel Ausgeben (…ywfv), tête 42d782f26e, local sous piège v2 (tentatives sortantes : 0), monde PGlite.
Semé : state:material (Leitkegel 20, Sh2-Scheibe 10) ; EIN = read_from {"material:ausgabe_ablage_foto":"an"}.
Chemin joué : Material › QR-Verfolgung & Verlauf › « Ausgabe: Baustelle wählen » (Baustelle Muster 1) › Empfänger « Bertil Bornemann · nicht eingeplant » (MA connu ; Anna Muster planifiée n'a pas d'id → « Empfänger für die spätere Übergabe wählen ») + Grund › « + Weiteren Artikel » Leitkegel › « ↗ Ausgeben ».
Rôles : Admin (master) et Material-Manager (material). 390 et 1440, clair et sombre.

RÉSULTAT : le parcours passe partout (EIN 8/8 : choix → abgelegt → lieu + photo → Ablage buchen ; AUS 4/4 : bucht sofort, « 1 Ausgabe gebucht », pas de choix). Aucun débordement horizontal (scrollWidth = largeur à 390 et 1440).
En base après « Ablage buchen » : uebergabe "abgelegt", uebergabeArt "depot", ablageOrt "Container Gleis 3", fotoId posé, empfaengerId posé.

Captures (travail/M2.nav37/ausgabe-42d7/EIN/, nom = rôle-largeur-thème-étape) : 1-wahl, 2-abgelegt-leer, 3-abgelegt-voll (pleine vue + « -block »), 4-verlauf ; AUS/ : *-1-wahl (après le clic).

défauts vus : 4
1. (pas CSS, affichage) Puce « 📍 Abgelegt: <Ort> » ABSENTE sur Material-QR › Verlauf, aux 8 combinaisons. La ligne montre « einsatzbereit · Sammel-Ausgabe 📎 Foto öffnen » sans la puce. Cette table est « MATERIAL-VERLAUF » (src/legacy/App.jsx:15745, via materialVerlauf de src/modules/material/logic.js:362). La puce a été posée dans le JOURNAL de MaterialVerfolgung.jsx:1351, qui n'est pas affiché sur ce chemin ([data-anker="material-verlauf-uebergabe"] : 0 sur la page, même sous « 📷 QR-Verfolgung »).
2. (CSS) Champ photo = contrôle natif non stylé : bouton gris « Choose File », et à 390 « No file chosen » coupé en « No fi…osen ». En sombre, bloc gris clair dans le cadre sombre. Le reste du bloc utilise les boutons de l'app.
3. (CSS/texte) Nom du fichier en double après le choix : dans le champ natif (« ablage.jpg ») ET sur la ligne « 📎 ablage.jpg » juste dessous.
4. (CSS) À 390, le placeholder d'Ablageort est coupé : « z. B. Container, Baustelle, » (« Fahrzeug » disparaît).

Vu, non compté :
- À 390, le formulaire « Ausgabe auf … » est dans une boîte qui défile à l'intérieur de la page (bas des boutons coupé tant qu'on ne défile pas dans la boîte). C'était déjà le cas avant le hotfix ; le bloc ajouté la rend plus haute.
- À 390, le 2e bouton paraît plus clair : c'est l'état survol laissé par le clic du banc.
- AUS : deux toasts empilés (« wird gebucht … » / « gebucht »), comme avant.
- Les « pageerror MutationObserver » du JSON viennent de mon script de thème sombre (banc), pas de l'app.

