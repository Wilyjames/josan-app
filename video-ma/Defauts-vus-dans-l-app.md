# Défauts vus dans l'app pendant les captures (pour le coordinateur)

Tout a été vu en local, monde de démo « palette » (`?dev=ma&welt=palette&mid=ma-13`), téléphone 390×844. Certains points peuvent ne concerner que ce monde de démo.

## Team
1. **Fil de Baustelle → « Alle Funktionen » plante** : « Dieser Bereich konnte nicht geladen werden — Cannot read properties of undefined (reading 'length') » (`MaChatSchichten.jsx`, `schicht.teamOhneMich` absent). Vu sur BS-014.
2. **« Alle Mitarbeiter » : écran vide** après appui sur la ligne (seuls l'en-tête et la barre d'onglets restent).
3. **Fils vides** : la liste annonce des messages (« MA-17: Signalhorn… », pastille 3) mais le fil ouvert dit « Noch keine Nachrichten » (monde de démo incomplet ; j'ai semé 4 messages MA-14/MA-17 pour la vidéo).
4. **Vue « Alle Funktionen » d'une Abteilung (390 px)** : en-tête serré, titre coupé (« Einsatzlei… »), sous-titre replié sur 5 lignes.
5. **Barre de réactions** (appui long) : elle recouvre la zone de saisie.
6. **Sprachnachricht** : l'envoi échoue sans serveur (« Das hat nicht geklappt ») — normal en local ; la vidéo s'arrête à « anhören ».
7. **Für dich** : la pastille dit 14 alors que l'écran dit « Offen · 0 — Alles erledigt ».
8. **Für dich › Gesendet** : toucher une entrée ouvre l'ancien écran Anträge (grille emoji, titre « Guten Morgen », pas de retour).
9. **Gesendet** : la 3e étape s'appelle « Erledigt » pour un Antrag en cours, « Genehmigt » une fois accordé.
10. **Groupe Unterweisung** : après « Gelesen & verstanden », mention « Beispielwelt: Es wird nichts gespeichert » (démo).

## Tank
11. **Texte interne à l'écran** : « Straße UND Ort sind Pflicht (n°76) » — le numéro de ticket est visible par l'utilisateur.
12. **Adresse de départ pré-remplie refusée** : « Depot Nord, Halle 2 » est proposé puis refusé (« Startadresse muss genau sein »).
13. **Monde de démo** : la saisie d'adresse tente quand même un appel externe (photon.komoot.io) — bloqué pendant les captures ; le reste du géocodage est bien coupé en démo.

## Material
14. **Ouvrir une carte depuis l'aperçu** affiche le toast « Dieser QR-Code wurde ersetzt — bitte das neue Etikett verwenden ».
15. **Formulaire de retour** : champ fichier natif non stylé, en anglais (« Choose File / No file chosen »).
16. **Übergabe** : « ⚠ Foto nicht verfügbar » dans le détail alors que l'aperçu propose « Foto ansehen » ; les compteurs diffèrent entre aperçu (4 / 8) et détail (5 / 14).
17. **Après « Ja, alles erhalten »** la page saute tout en haut.

## Heute / Plan / Schicht
18. **Heute → Aushang « Lesen »** et **« Unterweisung lesen und bestätigen »** mènent à la liste Team, sans ouvrir l'Aushang / le groupe.
19. **Heute → « PSA & Kleidung bestätigen »** ouvre la feuille Schicht tout en haut ; la section PSA est ~2000 px plus bas, repliée.
20. **Heute → « 3 Leistungsnachweise offen »** mène à la semaine en cours, pas à la Schicht concernée.
21. **Heute « Ich bin vor Ort »** : un toast d'avertissement « Demo » s'affiche sous la confirmation (démo).
22. **Feuille Schicht** : libellés « 🟢 anwesend / 🔴 abwesend » serrés/débordants ; liens « Problem melden / Kann nicht / Notfall » ~2000 px plus bas.
23. **Feuille Schicht** : le toast « Absage gemeldet… » recouvre la barre « Bestätigen / Ablehnen / Noch unsicher ».
24. **Glocke** : dates au format ISO (« 2026-09-28 »), « fällig in 0 Tag(en) », et une notification de démo hors du monde palette (lieu réel).
25. **Plan KW 45 (démo)** : un Auftraggeber porte un nom d'entreprise réel au lieu de « Auftraggeber A » (visible brièvement dans le chapitre 2).

## Anträge / Dokumente / Konto
26. **Krankmeldung** : aucun retour visuel après le choix du fichier AU ; texte du bas coupé derrière le bouton fixe.
27. **Écran document (Checkliste)** : style ancien, « Vorlage V1.0 · TEMPLATE_LEER » visible, gros bouton « Bauüberwacher unterschreiben lassen » alors qu'il n'y a pas de zone pour lui ; page très longue.
28. **Dialogue « Benachrichtigungen aktivieren »** (Plan → Push) : triangle et bouton rouges pour une action positive.
29. **Profil** : « Wird geladen … » ~1 s à l'ouverture.
30. **Écran de connexion** : le pied de page porte un nom de personne réel — non montré dans les vidéos.

## Demandé mais absent côté Mitarbeiter (donc pas dans les vidéos)
- « Nachrichteninfo » (qui a lu un message) ; réglage de langue ; aide « installer l'app » dans l'app elle-même ; Leistungsnachweis par photo (PDF/xlsx seulement) ; le trio « unterwegs / vor Ort / Feierabend » est dans Plan → feuille de la Schicht, pas sur Heute.
