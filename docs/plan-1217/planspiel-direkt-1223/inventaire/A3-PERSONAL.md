# A3-PERSONAL : Personal, Verwaltung, Abwesenheit, Stammdaten, Konten, droits, Dokumente (23.12.2026)

**Lot 1 (Verwaltung et Abwesenheiten) : 24 défauts corrigés. Le plus grave : changer l'année d'un compte de congés à la main doublait le report et effaçait les jours déjà pris.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la production), base 630a1ddafe2 (h96e). « Rouge avant » = le test échoue sur cette base et passe sur `c4/app-a3-personal-1223`. Images : `a3/lot1-*.jpg`, avant à gauche, après à droite.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Changer le « Kontojahr » à la main : report 4 → 8, jours pris 2 → 0 | Rouge avant | Les nombres tapés valent pour l'année choisie | Test vert | FAIT |
| 2 | Un Nachweis enregistré à deux endroits compte double : 4 Nachweise et 30 Schichten au lieu de 2 et 15 | Vu, `lot1-dokumente` ; rouge avant | Un seul dossier par Nachweis, ses Schichten réunies | Vu : 2 et 15 | FAIT |
| 3 | Dossier : « Übertrag 1 » alors que ce report est déjà perdu ; la liste disait autre chose | Vu, `lot1-urlaubverw` | « Übertrag: 0 (verfallen: 1) » | Vu | FAIT |
| 4 | PSA : annuler une remise puis la refaire crée du stock qui n'existe pas | Rouge avant | Le manque d'origine est retenu | Test vert | FAIT |
| 5 | Matrice verte pour un document non vérifié ou refusé | Lu dans le code | Vert seulement si le document vaut | Lu dans le code | FAIT |
| 6 | Cloche « nicht mehr planbar » pour un document qui ne bloque rien | Rouge avant | Seulement si le document bloque vraiment | Test vert | FAIT |
| 7 | Après « Abbrechen » (Kosten, Medizinisch, PSA, Bestellung), la saisie suivante était avalée sans un mot | Lu dans le code | La clé d'envoi repart à zéro | Lu dans le code | FAIT |
| 8 | Changement d'année : une lecture ratée passait pour « aucun compte » et on écrivait dessus | Lu dans le code | Lecture ratée = rien n'est écrit | Tests adaptés, verts | FAIT |
| 9 | « laut Register » comptait une demi-journée pour une entière | Rouge avant | 0,5 | Test vert | FAIT |
| 10 | Liste médicale : rien ne disait qu'une pièce est échue | Vu, `lot1-medizinisch` | « abgelaufen · 3 Tage überfällig », « läuft heute ab » | Vu | FAIT |
| 11 | « Keine Vorsorge … fällig » au-dessus d'une Vorsorge échue | Vu | « Keine Schicht durch fehlende Vorsorge gesperrt » | Vu | FAIT |
| 12 | « läuft ab · 0 Tage » ; « LÄUFT DEMNÄCHST AB » pour des pièces déjà échues | Vus | « läuft heute ab » ; « ABGELAUFEN ODER BALD ABLAUFEND » | Vus | FAIT |
| 13 | « 1 Urlaubskonten stehen » et autres pluriels faux | Vus | Singulier et pluriel justes | Vus | FAIT |
| 14 | AU manquante : une phrase cassée sur quatre lignes | Vu, `lot1-abwesenheiten` | Une ligne par personne | Vu | FAIT |
| 15 | Sélecteur de mois du navigateur, sans indication | Vu | Le champ de mois de l'app, « Monat wählen » | Vu | FAIT |
| 16 | Qui ne voit pas la raison lisait « KRANK (BESTÄTIGT) (0) · Niemand » : faux | Vu, Unterkunft | Ce bloc n'existe plus pour ce profil ; « ABWESEND (GRUND FÜR DEIN PROFIL NICHT SICHTBAR) ». Aucune raison montrée en plus | Vu | FAIT |
| 17 | Remise PSA : « ohne Unterschrift » ne comptait que les 50 premières | Lu dans le code | Toutes ; « — » si non lu | Lu dans le code | FAIT |
| 18 | Un code brut à la place du nom d'une personne partie | Lu dans le code | « Ausgeschiedene Person » | Lu dans le code | FAIT |
| 19 | Cloche « Urlaub storniert » avec des dates 2026-12-23 | Rouge avant | 23.12.2026 | Test vert | FAIT |
| 20 | Code technique dans un message d'erreur | Lu dans le code | « Details stehen im Verlauf » | Lu dans le code | FAIT |
| 21 | Chantier archivé affiché comme actif | Lu dans le code | « archiviert » | Lu dans le code | FAIT |
| 22 | Papierkorb : « Lädt … » à côté d'une erreur | Vu | L'erreur seule | Lu dans le code | FAIT |
| 23 | Recherche : même titre trompeur que la ligne 16 | Lu dans le code | Même phrase que l'écran | Lu dans le code | FAIT |
| 24 | Cloche et dossier parlaient de « 1 Nachweise » | Vus | Singulier | Vu | FAIT |
| 25 | **Le motif d'une Änderung de congé est lisible par qui ne lit pas le motif du congé** | Lu dans le code et la migration | Lot 2, en cours | | MANQUE |
| 26 | La cloche « Neu: Sonstiger Antrag » porte le texte privé entier | Lu dans le code | Lot 2, en cours | | MANQUE |
| 27 | Congé raccourci ou rouvert : la Freigabe de l'Einsatzleitung n'est plus redemandée ; la personne lit « Urlaub storniert » | Lu dans le code | Lot 2, en cours | | MANQUE |

## Questions pour le Chef (soldes réels : je n'y touche pas)

1. Congés au prorata : la clé `verwaltung:ad4_urlaub_anteilig` vaut « an », le code attend « ein ». Le prorata ne tourne donc pas. Le veut-il ?
2. Un congé de décembre corrigé après le changement d'année ne corrige pas le report. Faut-il le corriger ?
3. Un report peut devenir négatif. Est-ce voulu ?
4. L'Anspruch d'une année incomplète est recopié tel quel l'année suivante. Faut-il repartir de l'année entière ?
