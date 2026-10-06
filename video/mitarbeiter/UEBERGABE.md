# Übergabe : le film du Mitarbeiter, rendu à la coordination

8 octobre 2026, vers 9 h 40. Fenêtre « Mitarbeiter-Profil Erklärvideo » (modèle Opus 5.5) vers la fenêtre de coordination, qui reprend avec Fable 5.1 sur l'ordre de Wilfrid (clause 492).

Rien ne tourne : aucun Chrome, aucun Vite, aucun rendu. Rien n'a été fusionné ni déployé (clause 491).


## 1. Ce que Wilfrid a dit, dans l'ordre

1. Concept puis vidéo motion design du profil Mitarbeiter, avec le son, en allemand et en turc, en commençant par le téléchargement.
2. « personne n aime lire... je prefere juste une video » : les livrets de la Unterweisung abandonnés.
3. « simule la vie de travail d un mitarbeiter a travers l app », tous les modules.
4. « mets stp tout les episode en 1 video », puis « 16 min mm c est long divise en 3 videos ».
5. 491 : rien dans l'app, seulement les fichiers en téléchargement.
6. 492 : captures laides, découpage par thème, Fable 5.1, planche de captures soumise avant le montage.


## 2. Ce qui est laid dans les captures actuelles (mon propre constat)

1. **Échelle** : la capture du téléphone (1075 de large) est posée dans un téléphone de 564 px sur une image de 1080, puis l'image est réduite à 720 : le texte de l'app sort à environ 6 px de haut, illisible, et chaque zoom agrandit une image déjà réduite, donc floue.
2. **Voile** : le halo assombrit tout le reste de l'écran à 62 % ; sur une app claire, l'écran devient gris sale.
3. **Artefacts de capture** : l'anneau ORANGE du script (`.jg-ring`) est cuit dans les images (sélecteur de langue, Notfall, Route, Heute offen), et le bandeau « STAGING · TEST » sur l'écran de connexion.
4. **Données de démonstration vides ou froides** : « nicht gemessen » en rafale (Deine Lage, Noch offen), « Noch keine Lohnabrechnungen », « Aktuell ist dir keine Unterkunft zugeordnet », « Zurzeit nicht abrufbar, permission denied for table schulungen », un profil Sakra (bloc « Zeiterfassung, mein Team ») qui n'est pas celui d'un Mitarbeiter ordinaire.
5. **Défaut réel de l'app** pris dans l'image : le panneau de la Glocke laisse voir le bloc du Plan à travers lui.
6. **Cadre** : téléphone dessiné en CSS (titane plat) autour d'une capture rectangulaire, sans coins d'écran réels ni barre d'état ; ordinateur portable dessiné de même.
7. **Police** : titres du film en Palatino, alors que l'app est en Inter : deux mondes.
8. **Turc** : l'écran « dokument » turc est resté une capture de l'app en allemand.
9. **Fichiers abîmés** : les épisodes allemands 10 et 11 du dernier rendu ont des zones de zéros (NAL size 0) ; le script de rendu relit maintenant chaque fichier.

Pistes : capturer en DPR 3 au format réel d'un téléphone (390 × 844) et afficher le téléphone en grand (au moins 80 % de la largeur), rendre en 1080 × 1920, remplacer le voile par un léger flou ou une simple loupe, retirer l'anneau du script (`body.shot .jg-ring` à neutraliser) et le bandeau de test, semer une démo d'un Mitarbeiter ordinaire avec des données pleines (paie, Unterkunft, Fahrgemeinschaft), prendre l'app en ligne (index-Ciki54au.js) au thème de l'app.


## 3. Les fichiers

Tout est dans l'arbre principal `C:\Users\wilfr\josan-app`, non suivi par git, sauf mention.

| Rôle | Chemin |
|---|---|
| Concept (v3, 12 épisodes, couverture des fonctions contre le code) | `docs/KONZEPT-VIDEO-MITARBEITER-2026-10-08.md` |
| Scénario DE et TR, plans, halos | `video/mitarbeiter/drehbuch.mjs` |
| Préparation (halos `ring` lus dans les manifestes par langue, onglets cumulés) | `video/mitarbeiter/bauen.mjs` |
| Voix (edge-tts : Seraphina et Florian, Emel et Ahmet) et minutage | `video/mitarbeiter/stimmen.py` |
| Musique synthétisée (propriété Josan, sans licence) et mixage, −16 LUFS | `video/mitarbeiter/mischen.py` |
| Moteur d'image (fonction pure du temps) | `video/mitarbeiter/film.html`, `film.js` |
| Rendu image par image (puppeteer-core de scripts/handbuch) | `video/mitarbeiter/rendern.mjs` |
| Assemblage en parties | `video/mitarbeiter/zusammenfuegen.mjs` (table `TEILE`) |
| Enchaînement, gardes mémoire et suites | `alles2.sh`, `mit-ram.sh`, `nach-suite.sh` |
| Captures (copie corrigée : JosanWahl, fermeture de fenêtre) | `scripts/handbuch/video-bilder.mjs` |
| Captures du design 444/447 | `output/video-mitarbeiter/bilder` |
| Voix et minutages produits | `output/video-mitarbeiter/{de,tr}/<épisode>/` |
| Vidéos livrées | `output/video-mitarbeiter/LIEFERUNG/de/Josan-DE-Teil-1-Der-Start.mp4` (19,0 Mo), `Teil-2-Der-Arbeitstag.mp4` (17,7 Mo) |
| Lecteur pour l'app, abandonné (491) | worktree `C:\Users\wilfr\AppData\Local\Temp\josan-video`, branche `video-mitarbeiter`, non commitée |

Outils Python dans le scratchpad de ma session (`py/` : edge-tts, imageio-ffmpeg, numpy) ; `FFMPEG` pointe sur le binaire d'imageio-ffmpeg. Commandes : `node video/mitarbeiter/bauen.mjs output/video-mitarbeiter`, puis `python video/mitarbeiter/stimmen.py output/video-mitarbeiter`, puis `sh video/mitarbeiter/alles2.sh output/video-mitarbeiter de` (avec `FFMPEG`, `PYTHONPATH`, `JOSAN_BILDER`).


## 4. Découpage par thème, proposition à juger

Le scénario actuel suit une semaine, ce qui mélange les thèmes. Pour « une vidéo par thème, close sur son thème », les sept onglets de l'app donnent le découpage naturel, précédé d'un Start bref :

1. Start (télécharger, se connecter, premier démarrage), bref.
2. Heute (Deine Lage, Mappe, Noch offen, matériel du jour).
3. Plan (semaine, zusagen, ablehnen, Route, PSA, Sicherheit, Notfall, Problem, Kann nicht, Zeiten erfassen).
4. Stunden (heures, congés, Stundenkonto).
5. Chat (Abteilung, Team, Schwarzes Brett).
6. Material (QR, remise, retour).
7. Anträge (Check-in, Urlaub, Krank, Tausch, Vorschuss, Kraftstoff, Leistungsnachweis, statut).
8. Profil (données, affichage, notifications, Fahrzeug, Unterkunft, Fahrgemeinschaft, paie, mot de passe).

Les plans existants du `drehbuch.mjs` se redistribuent presque tous tels quels dans ces huit thèmes ; les voix déjà produites restent valables pour les phrases inchangées.
