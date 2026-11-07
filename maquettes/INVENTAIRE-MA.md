# Inventaire MA — maquette (ma-mitarbeiter-app.html) ↔ prod 6683a75aa

Lecture de code seule, faite par A. Abréviations : A = src/legacy/App.jsx, M = src/modules/. À revérifier par la fenêtre MA.

NB : l'onglet Team de la maquette charge team.html#ma dans une iframe (index.html:813, 1508). La référence Team MA est donc la partie « #ma » de maquettes/team.html : elle EST dans le périmètre. Le côté Dispo de team.html est hors périmètre (Wilfrid refait le Dispo).

## MANQUE / ÉCART par onglet

### Heute (A:19961-20004 ; LageMitarbeiter.jsx ; SakraMappe.jsx)
- MANQUE : bouton héros « 📍 Ich bin vor Ort » / « Vor Ort seit … · pünktlich ». Il n'existe que dans l'onglet caché antr (MaSonstigeAntraege.jsx:103, A:21527), alors que MaEinreichen dit « im Reiter Heute ».
- ÉCART : la carte « Prochaine Schicht » n'a pas la barre « läuft », la liste d'équipe ni le rôle Sakra.
- ÉCART : les boutons héros Route, Fahrgemeinschaft et Schicht-Chat ne sont pas dans la carte.
- ÉCART : l'état « Heute frei » + « Nächste Schicht » n'a pas la formulation de la maquette.
- ÉCART : liste à faire groupée Dringend / Heute & morgen / Später, avec un anneau x/n. La prod a seulement 5 types de tâches, sans groupes ni échéances.
- MANQUE comme tâches : PSA, Einweisung, Präsenz de l'équipe, Unterweisung, Fahrgemeinschaft « Ich komme? », Verfügbarkeit, Tankbeleg.
- ÉCART : « Alles zur Schicht » est déplié dans la page ; la maquette veut des lignes compactes qui ouvrent un panneau. « Arbeit & Sicherung » doit être renommé.
- ÉCART : « Diese Woche » doit aller du lundi au dimanche (et non 7 jours glissants).
- MANQUE : « Neu in Team » (les 3 derniers messages).
- Déjà en prod : Zur Unterschrift, Material du jour, Aushänge, Abweichung melden, Frag Josan, Josan denkt mit, bannière LN/Tank.

### Plan (MaPlan A:20492)
- ÉCART : le bloc « Meine Fahrgemeinschaft » (Ich komme / Kann nicht / Problem) est dans Profil ; il faut l'ajouter dans la Schicht.
- ÉCART : semaine vide → il faut un bouton vers la Verfügbarkeit.
- À vérifier : absences dans le calendrier, boutons « copier » SAP / Share-ID.
- Le reste est en prod.

### Stunden (MaStunden A:21221)
- MANQUE : flèches mois précédent / suivant.
- MANQUE : tuiles Stundenkonto / Resturlaub / « Ist-Zeit fehlt → nachtragen ».
- ÉCART : pastilles de ligne Ist / abgerechnet / wird geprüft / Ist fehlt / geplant.
- ÉCART : le clic sur un jour doit ouvrir un panneau détail (Plan / Ist / Abgerechnet, pauses) au lieu du Plan.
- ÉCART : barres « Netto je Woche » avec la ligne Soll 40 h et une légende.
- MANQUE : bouton « Urlaub beantragen ».

### Team côté MA (MaChat A:21385) — référence : team.html#ma
- ÉCART : segments Chats / Für dich / Gesendet.
- MANQUE : « Für dich » (Anforderungen avec Frist ; client M/anforderungen/index.js:26) et les cartes Anforderung. Décision de Wilfrid en attente : demander à A avant de coder.
- ÉCART : « Gesendet » avec 3 étapes Eingereicht → In Bearbeitung → Ergebnis.
- MANQUE : recherche, raccourci « Heute · BS-… ».
- ÉCART : Schwarzes Brett comme canal en lecture seule avec « Gelesen ».
- MANQUE côté MA : Sakra-Kanal, groupes (TeamGruppen n'est monté que côté Dispo), Unterweisung avec Lesebestätigung (GruppenNachweise jamais monté).
- MANQUE : « Bitte erledigen » + « Erledigt melden » (logique : M/todo/teamAufgabe.js:119), bulle « Eingang bestätigt » avec étapes, barre de Schicht dans le chat Baustelle (+ check-in), 4 tuiles rapides en tête de Einreichen.
- Déjà en prod : chats Baustellen / Abteilungen / Archiv, Alle Mitarbeiter, composer, réactions, modifier / supprimer, Einreichen et ses formulaires.

### Tank (KraftstoffBereich.jsx)
- ÉCART : héros « Erst anfragen, dann tanken » + Neue Anfrage + 3 compteurs (in Prüfung, Belege offen, Saldo).
- BUG : le lien « ‹ Zurück zu den Anträgen » est inerte dans Tank (KraftstoffBereich.jsx:25 ; onZurueck toujours passé A:21494).
- ÉCART : carte groupée « Tankbeleg fehlt (n) » avec relances 3/7/14 jours (seuils dans logic.js:811).
- À vérifier : frise du détail Anfrage.
- Le reste est en prod.

### Material — en prod (sauf « Etiketten zum Ausprobieren », qui est de la démo).

### Profil — en prod (les 14 sections).

### Barre du bas / en-tête
- MANQUE : pastilles sur Plan (à confirmer) et Tank (Belege).
- ÉCART : la pastille Team doit compter les non-lus de tous les chats, pas seulement ceux de la Disposition.
- ÉCART : icône Heute = maison.
- MANQUE : date / KW sous la salutation, indicateur « 🌙 Nicht stören ».

## Priorités
1. Check-in sur Heute.
2. Liste à faire de Heute complète et groupée.
3. Team MA (groupes, Unterweisung, Bitte erledigen, Sakra ; Für dich après décision).
4. Fahrgemeinschaft dans la Schicht et dans Heute.
5. Tank : bug du lien, héros, relances.
6. Pastilles de la barre.
7. Stunden.
8. Reste de Heute (Neu in Team, boutons héros, lignes compactes).
9. Reste de Team (recherche, Brett, barre de Schicht).
10. En-tête.
