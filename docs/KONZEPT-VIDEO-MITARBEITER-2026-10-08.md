# Konzept : « Eine Woche mit Josan », le film du profil Mitarbeiter (version 3)

Rédigé le 8 octobre 2026, pour le start des Mitarbeiter le lundi 12 octobre 2026.

**Les demandes de Wilfrid, mot à mot, dans l'ordre :**

1. « je veux pour le unterweisng en profondeur du profil mitarbeiter puisque nous ferons le start pour lundi prochain je veux que u erzeugen une video motion graphique pour expliquer en profndeur comment fonctionn la profil mitarbeiter pour quil puisse voir...tu commence par e le fais avec le son. en allemand et en turc..tu commence par le tellechargement avec les differente ..sort moi dabord un concept tres moderne et magnifique pour cette video...le but c est de montrer au mitareiter toutes les fonctionalites possible de son compte mitarbeiter »
2. « Donne moi un concept optimiser et verbessern qui presente tt du debut aa la fin »
3. « J ao voulu eediger des unterweisung en 4 jour...mais personne n aimenlire...jebprefere now juste une video »
4. « Nn..pas sur mon message..ameliore verbessern..aligne surtt sur la presentation de tt les modules fpnctions..simule la vie de travail  d un mitarbeiter atravers l app »

**Ce qui en découle.** Le film REMPLACE les livrets : il est à lui seul l'Unterweisung du profil Mitarbeiter. Il ne suit pas le message du groupe, il suit la VIE DE TRAVAIL d'un Mitarbeiter, et il montre TOUS les modules et toutes les fonctions de son compte. Il commence par le téléchargement. Il parle allemand et turc, avec le son.

**La liste de vérité des fonctions** n'est pas la Unterweisung (65 étapes) mais le code : l'écran Mitarbeiter de `src/legacy/App.jsx` (lignes 17712 à 17973) et les modules qu'il appelle. L'inventaire du 8 octobre y a trouvé 29 fonctions que les livrets ne montraient pas (anniversaire, photo de profil, rappel au calendrier, « Bereitlegen », réponse « unsicher », bestätigen depuis la Glocke, position GPS en cas d'urgence, Abweichung melden, l'assistant « was fehlt? », remise de matériel avec état, message privé, Stellungnahme, panne de véhicule, et d'autres). Toutes ont leur scène. Le tableau de couverture du chapitre 7 le prouve, fonction par fonction.

Ce document est le concept. Rien n'est produit. Il attend le feu vert de Wilfrid sur les décisions du chapitre 10.


## 1. L'idée

**« Eine Woche mit Josan. »** En turc : « Josan ile bir hafta. »

On suit **Emre**, un Mitarbeiter inventé, pendant sa première semaine avec l'app, du dimanche soir où il reçoit ses accès jusqu'à la fin du mois où il ouvre sa fiche de paie. On ne visite pas un menu : on vit des journées. Chaque fois qu'Emre a besoin de quelque chose dans son travail, l'app le lui donne, et le film montre le geste exact, dans l'écran réel.

Pourquoi ça marche : un Mitarbeiter ne retient pas « l'onglet Anträge contient sept formulaires ». Il retient « le matin où Emre s'est réveillé malade, il a fait ça, puis il a appelé ». Le film lui donne un souvenir pour chaque situation de sa vraie vie.

Emre n'est jamais montré en personne. On le devine par ses mains (le cercle du toucher), par sa voix intérieure en une ligne de texte (« Wo ist morgen der Treffpunkt? »), et par son téléphone, toujours au centre.

**Le fil du temps.** En haut à gauche, une petite horloge dorée et le jour de la semaine : « Montag 05:40 », « Montag 07:12 Baustelle », « Freitag 18:30 ». Elle avance pendant le film. On sait toujours où on est dans la journée d'Emre.

**Le compteur des modules.** En haut à droite, sept points, un par onglet de l'app (Heute, Plan, Stunden, Chat, Material, Anträge, Profil). Chaque fois qu'un onglet est utilisé pour la première fois, son point s'allume en or. À la fin du film, les sept sont allumés : on a tout vu.


## 2. La direction artistique

**Palette.** Celle de la page /download, validée le 24.09 : bleu nuit profond (#0B1B2B vers #12304A, dégradé lent), or Josan (#C9A227), blanc cassé. La lumière change avec l'heure d'Emre : bleu froid à l'aube, lumière chaude à midi, bleu profond le soir. C'est le seul effet d'ambiance, et il raconte la journée sans un mot.

**Le héros visuel.** Un téléphone en titane qui flotte au centre, légèrement incliné, une lumière dorée qui glisse sur la tranche. Dans l'écran, toujours l'app RÉELLE (captures de démonstration, jamais un vrai salarié). Le soir, quand Emre est à la maison, le téléphone s'écarte et un ordinateur portable se pose à côté avec le même écran : même compte, partout.

**Le langage du mouvement.**

1. Le toucher : un cercle blanc translucide appuie, une onde dorée part du point de contact, un clic doux.
2. Le halo : l'image s'assombrit sauf le bouton dont parle la voix, entouré d'un anneau doré qui respire. C'est le geste du Tutorial de l'app ; le Mitarbeiter le reconnaîtra dans son propre téléphone.
3. La plongée : la caméra entre dans l'écran jusqu'à la zone utile (zoom de 1,0 à 1,8), puis ressort. Aucun texte ne reste trop petit pour un téléphone.
4. La pensée d'Emre : une ligne en italique, en haut, qui pose la question de la situation (« Ich bin krank. Was jetzt? »). La scène y répond.
5. Les mots qui montent : le geste à retenir s'écrit en grand, en serif avec un mot doré en italique (« Zeiten *erfassen*. »).
6. Le passage de journée : l'horloge tourne vite, la lumière change, le téléphone pivote d'un demi-tour ; au dos, le jour en or.
7. Les sous-titres toujours incrustés, sur une bande sombre : beaucoup regarderont au chantier, le son coupé.

**Ce que le film s'interdit.** Pas de personnage dessiné, pas d'images de chantier achetées, pas d'effet gadget, pas de texte qui file trop vite. Une seule chose bouge à la fois.


## 3. Le son

**Deux voix par langue.** Une voix de narration, calme et chaleureuse, qui explique au tutoiement comme l'app (« du », « sen »). Et, très court, la voix intérieure d'Emre qui pose la question de la scène (« Wo ist morgen der Treffpunkt? »). Deux timbres différents : l'oreille sait tout de suite qui pose la question et qui répond. Environ 130 mots par minute en allemand, un peu moins en turc.

**La musique.** Un tapis électronique lumineux (piano, nappes, pulsation légère) qui suit la journée : plus clair le matin, plus rythmé au chantier, plus doux le soir. Elle baisse de 12 dB dès que la voix parle. Musique sous licence écrite, gardée dans le dépôt.

**Le design sonore.** Quatre sons, toujours les mêmes : le clic (toucher), le souffle (passage), la clochette (une notification de la Glocke), l'accord de validation (« erledigt »). Le compteur des modules qui s'allume a son propre petit tintement.


## 4. Les formats

| Version | Format | Pour quoi |
|---|---|---|
| Le film complet | 16:9, 1920×1080, environ 20 min | projeté au start lundi, lié depuis l'app |
| Les épisodes | 9:16, 1080×1920, 1,5 à 3 min | un moment de la semaine par épisode, envoyé dans le groupe WhatsApp, regardé au téléphone |
| La bande annonce | 9:16, 45 s | envoyée en premier : « Montag startet Josan Cockpit » |

Deux films distincts, un allemand et un turc. Total : 2 films complets, 2 × 12 épisodes, 2 bandes annonces.


## 5. Le film, de la première à la dernière image

Douze épisodes. Chacun tient seul. Chacun suit le même rythme : l'horloge et la pensée d'Emre (5 s), les gestes pas à pas, puis trois coches dorées pour retenir (5 s). Les mots entre guillemets sont les libellés réels de l'app.

### Épisode 0 · Ouverture, environ 0:45

Noir, un battement de musique. Une ligne dorée dessine le contour du téléphone. Il s'allume sur l'écran de connexion Josan Cockpit. Les sept points des onglets apparaissent autour, éteints. Six drapeaux ronds se posent en arc (🇩🇪 🇫🇷 🇬🇧 🇹🇷 🇵🇱 🇷🇴) : « Die App spricht sechs Sprachen. Auch deine. » Titre : « Eine Woche mit *Josan*. »

### Épisode 1 · Sonntag 19:00, die App holen, environ 2:30

Pensée d'Emre : « Morgen geht's los. Wie komme ich rein? »

1. Un courriel arrive : ses accès, envoyés à l'adresse qu'il a donnée à l'entreprise. Halo sur le dossier Spam.
2. Le navigateur : josan-cockpit.de. Grand texte : « Sofort nutzbar, auch ohne Installation. »
3. Au pied de l'écran de connexion, « App installieren » : la page /download.
4. L'image se partage en quatre panneaux qui s'ouvrent en éventail, un par appareil, chacun avec son trajet animé : iPhone et iPad (Safari, Teilen, « Zum Home-Bildschirm »), Android (Chrome, « App installieren »), Windows (le programme Josan Cockpit), Mac.
5. Les panneaux se referment ; l'icône Josan tombe sur l'écran d'accueil et rebondit.

### Épisode 2 · Sonntag 19:20, der erste Start, environ 2:00

Pensée d'Emre : « Und jetzt? »

1. Connexion : la langue (menu des drapeaux en plongée), Mitarbeiter, e-mail, mot de passe. « Passwort vergessen? » en halo, pour plus tard.
2. L'accueil du premier démarrage : la langue, l'anniversaire, le contact d'urgence. « Später einrichten » existe aussi.
3. Profil : la photo de profil, « Meine Daten » (adresse de départ, téléphone ; l'avertissement « unvollständig » s'éteint quand tout est rempli).
4. « Anzeige » : clair ou sombre, taille et police du texte. La plongée montre le texte qui grossit pour de vrai.
5. « Benachrichtigungen » : Emre active les notifications. La clochette sonne pour la première fois.
6. Le premier point doré s'allume : Profil.

### Épisode 3 · Sonntag 19:35, mein Plan, environ 2:15

Pensée d'Emre : « Wo arbeite ich diese Woche? »

1. La barre du bas : les sept onglets se présentent un par un, un mot chacun.
2. Plan : la semaine, le changement de semaine, les « Freie Tage ».
3. La carte « Nächste Schicht » : heure, Baustelle, Treffpunkt, Ansprechpartner, « Mit » (l'équipe).
4. Répondre : ✓ Bestätigen, ? unsicher, ✕ Ablehnen (un refus demande son motif). Puis « Wochenplan bestätigen » : toute la semaine d'un geste.
5. « Wecker laden » : la Schicht entre dans le calendrier du téléphone ; « Browser-Erinnerung » pour un rappel.
6. Les outils de l'en-tête : la loupe « Suchen », le bouton 🎓 Tutorial (« wenn du nicht weiterweißt, zeigt dir die App den Weg »), le choix de la langue.
7. Le point Plan s'allume.

### Épisode 4 · Montag 05:40, vor der Schicht, environ 2:30

Pensée d'Emre : « Habe ich alles? »

1. Heute : la Schichtmappe. En tête, Baustelle, Treffpunkt, Funktion, Kunde, A-Nummer.
2. « Noch offen vor der Schicht », « Pflicht für diese Schicht ».
3. L'assistant « was fehlt? » : Emre pose la question, l'app répond et l'emmène au bon endroit.
4. « Bereitlegen » : la liste de ce qu'il faut préparer.
5. « PSA & Kleidung » : chaque pièce se coche en or, puis « PSA vollständig, hiermit bestätigt ». « Sicherheit » : l'Einweisung du chantier.
6. « Material der Maßnahme » : ce qu'Emre doit recevoir sur place.
7. Le point Heute s'allume.

### Épisode 5 · Montag 06:15, unterwegs, environ 2:15

Pensée d'Emre : « Wer fährt? Wo ist der Treffpunkt? »

1. « Route » : la carte s'ouvre en plongée. « Ansprechpartner » : l'appel en un geste.
2. « Meine Fahrgemeinschaft » : Abfahrt, Treffpunkt, Fahrer, Mitfahrer ; « Ich komme », ou « Kann nicht mitfahren ».
3. Si Emre conduit : « Mein Fahrzeug », la prise en charge par QR, le protocole, et « Panne melden » quand la voiture lâche.
4. « Meine Unterkunft », pour les chantiers loin de chez soi, et « Problem melden » si quelque chose ne va pas.
5. Pas de réseau sur l'autoroute : la barre « unterwegs » ; l'app garde tout et envoie dès que le réseau revient (une antenne barrée, puis rétablie).

### Épisode 6 · Montag 07:00, auf der Baustelle, environ 3:00

Pensée d'Emre : « Ich bin da. Was jetzt? »

1. Anträge, Check-in : « Ich bin vor Ort ».
2. Le matériel : « QR-Code scannen », puis « Übergabe am Einsatzort bestätigen » avec l'état (einsatzbereit, gebraucht, beschädigt, unvollständig, defekt) ; tout accepter, en partie, ou refuser. Ce qui manque : « Nicht erhalten ».
3. Un document à signer : il s'ouvre, Emre signe de son doigt. Quand le client doit signer, Emre lui tend le téléphone : le mode client ne lui montre que ce qu'il doit voir.
4. Quelque chose ne va pas : « Problem auf dieser Baustelle melden ». Un écart au travail : « Abweichung melden », avec ce qui s'est passé, quand, et une photo.
5. Le chat de la Schicht : l'équipe du chantier, ensemble.
6. L'urgence : Notfall. Les numéros, « Geschäftsführung anrufen », et « Meinen Standort senden » (le point GPS pulse sur la carte).
7. Les points Material et Chat s'allument.

### Épisode 7 · Montag 16:30, Feierabend, environ 2:45

Pensée d'Emre : « Wie lange habe ich heute gearbeitet? »

1. « Zeiten erfassen » : von, bis, les heures réelles. Deux tampons côte à côte : « gespeichert » et « freigegeben » ; la voix explique la différence.
2. Le Leistungsnachweis : la bonne Schicht, Baustelle, A-Nummer, période, une photo bien lisible (un cadre de visée se pose sur la feuille), envoyé. Le statut suit : digital erfasst, geprüft, abgelehnt.
3. Le plein d'essence : Kraftstoff, la demande, le Tankbeleg photographié.
4. Ce qui manque se voit : le grand avertissement rouge quand un Leistungsnachweis ou un Tankbeleg n'est pas là.
5. Le matériel du soir : « Noch bei mir », puis « Ins Lager zurückbringen » avec la photo du lieu de dépôt. « Mein Verlauf » garde tout.

### Épisode 8 · Montag 20:00, zu Hause, environ 2:15

Emre est sur son canapé. Le portable se pose à côté du téléphone : même compte.

1. La Glocke : une Schicht de mercredi a changé. Emre la confirme directement dans la notification, sans chercher.
2. « Geänderte Schichten bitte neu bestätigen » : le plan reste juste.
3. Chat : « Disposition », « An eine Abteilung schreiben » pour joindre le bon service, un message privé à un collègue, une pièce jointe. Un message parti trop vite se corrige, se supprime ou se retire. « Frühere Unterhaltungen » garde les anciens chantiers.
4. Le Schwarzes Brett : une annonce de l'entreprise, « gelesen & verstanden ».

### Épisode 9 · Mittwoch 05:30, wenn etwas dazwischenkommt, environ 2:45

Pensée d'Emre : « Ich bin krank. Was jetzt? »

1. Krankmeldung : de quand à quand, la photo de l'AU-Bescheinigung. Grand texte : « Und ruf die Einsatzleitung an. »
2. Une autre fois, une Schicht promise qu'il ne peut pas tenir : « Kann nicht, Einsatzleitung informieren ».
3. Schicht-Tausch : « Tausch mit » un collègue. Et quand un collègue lui demande un échange : « Tausch-Anfragen an mich », accepter ou refuser avec un mot.
4. Une demande partie par erreur : « Antrag zurückziehen ».

### Épisode 10 · Freitag 18:00, die Woche abschließen, environ 2:45

Pensée d'Emre : « Stimmen meine Stunden? »

1. Stunden : les heures nettes par jour, semaine, mois ; la courbe se dessine. Le Stundenkonto.
2. Le droit aux congés : pris, réservés, le report qui expire, « Resturlaub verfügbar ».
3. Urlaub : les dates, une remarque, un document ; le formulaire officiel à télécharger ou imprimer.
4. « Meine Verfügbarkeit, nächste 3 Wochen » : un tap par jour.
5. Vorschuss : le montant et le motif. Gespräch : le sujet et le rendez-vous souhaité. « Sonstiger Antrag » pour tout le reste.
6. Le statut de chaque demande, la question en retour, le motif d'un refus. Une « Stellungnahme erbeten » : Emre répond lui-même.
7. Le point Stunden et le point Anträge s'allument. Il en reste un.

### Épisode 11 · Monatsende, mein Profil, environ 2:00

Pensée d'Emre : « Wo finde ich meine Abrechnung? »

1. « Meine Lohnabrechnungen » : la fiche de paie, « Herunterladen ».
2. Après la clôture du mois, une heure manque : « Korrektur anfragen ».
3. « Meine Nachweise » (test de vue, aptitude, avec date d'expiration), « Meine Unterweisungen & Schulungen ».
4. « Passwort ändern ». Et trois cadenas dorés qui se ferment : ton accès est à toi, ne donne jamais ton mot de passe ; sur un appareil partagé, déconnecte-toi ; n'envoie que de vraies demandes.
5. « Josan folgen » : Facebook, Instagram, TikTok. Le jour de son anniversaire, l'app le lui souhaite.
6. Les sept points sont allumés.

### Épisode 12 · Schluss, environ 0:45

La semaine d'Emre défile en accéléré, une seconde par moment. Les sept points se rangent dans le téléphone. Grand texte : « Weniger Papier. Weniger Suchen. Mehr *Überblick*. » Dernière image : le logo, « Fragen? Meldet euch frühzeitig. Euer Josan-Team. »

**Pour les Sakra, en encart.** Deux fonctions n'existent que pour eux : « Team melden, wer war wirklich da? » et l'onglet Leistungsnachweise de leurs Anträge (corriger, renvoyer, retirer avec un motif). Elles apparaissent dans les épisodes 6 et 7 sous un bandeau doré « Nur für Sakra », pour que les autres sachent qu'ils ne les verront pas.


## 6. Exemple de texte, épisode 9

**Deutsch**

> *(Emre)* Ich bin krank. Was jetzt?
> *(Erzählerin)* Öffne Anträge und tippe auf Krankmeldung. Trag ein, ab wann und bis wann. Mach ein Foto von deiner AU-Bescheinigung und sende ab.
> Und ganz wichtig: Ruf zusätzlich die Einsatzleitung an. So weiß dein Team sofort Bescheid.

**Türkçe**

> *(Emre)* Hastayım. Şimdi ne yapmalıyım?
> *(Anlatıcı)* Talepler bölümünü aç ve Hastalık bildirimi’ne dokun. Hangi tarihten hangi tarihe kadar olduğunu yaz. Doktor raporunun fotoğrafını çek ve gönder.
> Çok önemli: Ayrıca Einsatzleitung’u ara. Böylece ekibin hemen haberdar olur.

Le texte turc complet sera relu par une personne de langue maternelle turque avant le rendu final (décision 5). Les libellés de l'app restent dans la langue où l'app les affiche réellement en turc.


## 7. La couverture : chaque fonction a sa scène

| Onglet | Fonctions | Épisode |
|---|---|---|
| Accès | courriel, navigateur, /download (iPhone, Android, Windows, Mac), connexion, langue, « Passwort vergessen? » | 1, 2 |
| En-tête | Glocke avec bestätigen et ablehnen, « Suchen », 🎓 Tutorial, langue, déconnexion | 3, 8 |
| Heute | Schichtmappe, « Noch offen », « Pflicht », assistant « was fehlt? », documents à signer et mode client, « Material der Maßnahme » et « Nicht erhalten », Abweichung melden, barre « unterwegs », grand avertissement | 4, 5, 6, 7 |
| Plan | semaines, Freie Tage, nächste Schicht, Bereitlegen, Wecker (.ics), Browser-Erinnerung, Bestätigen, unsicher, Ablehnen, Wochenplan bestätigen, Route, Ansprechpartner, Zeiten erfassen, Korrektur anfragen, Leistungsnachweis, Problem melden, Kann nicht, PSA, Sicherheit, Notfall et position GPS, Team melden (Sakra) | 3, 4, 5, 6, 7, 9, 11 |
| Stunden | heures nettes jour, semaine, mois ; droit aux congés et Resturlaub ; Stundenkonto | 10 |
| Chat | Schichten, Disposition, An eine Abteilung schreiben, Teamchat, message privé, pièces jointes, corriger, supprimer, retirer, Frühere Unterhaltungen, Schwarzes Brett et Lesebestätigung | 6, 8 |
| Material | QR scannen, Übergabe avec état, accepter en tout ou en partie, refuser, Mitnehmen, Noch bei mir, Ins Lager zurückbringen, photo du dépôt, Mein Verlauf | 6, 7 |
| Anträge | Check-in, Kraftstoff (demandes, Tankbeleg, compte, questions en retour), Leistungsnachweise (Sakra), Urlaub et formulaire officiel, Krankmeldung, Gespräch, Sonstiger Antrag, Schicht-Tausch et Tausch-Anfragen an mich, Vorschuss, Antrag zurückziehen, statut, Stellungnahme | 6, 7, 9, 10 |
| Profil | photo, Meine Daten, anniversaire, contact d'urgence, Anzeige, Benachrichtigungen, Verfügbarkeit, Nachweise, Unterweisungen, Lohnabrechnungen, Passwort ändern, Josan folgen, Mein Fahrzeug (QR, Panne, Fahrzeug anfragen), Meine Unterkunft, Meine Fahrgemeinschaft | 2, 5, 10, 11 |

Avant le rendu, ce tableau est rejoué contre le code : une fonction de l'écran Mitarbeiter sans scène, et le film n'est pas fini.


## 8. La fabrication

**Animation : Remotion.** Le film est écrit en React, comme l'app : chaque épisode est un composant, chaque capture une image, chaque mouvement une courbe. Quand un écran change, on refait la capture puis le rendu, sans remontage. Remotion apporte son propre ffmpeg (absent du poste). Tout vit à part, dans `video/mitarbeiter/`, avec ses propres dépendances : rien ne touche le paquet de l'app.

**Voix et minutage.** Chaque phrase devient un fichier audio dont on mesure la durée, et cette durée cale l'animation (le halo s'allume sur le mot). Un texte corrigé refait seul sa voix et son minutage. Les sous-titres sortent du même texte.

**Captures.** 160 captures existent déjà en allemand et en turc (`output/unterweisung-start/bilder`). Il en manque une vingtaine pour les fonctions que les livrets ne montraient pas (anniversaire, photo, Wecker, Bereitlegen, unsicher, Glocke avec bestätigen, assistant, Übergabe du matériel, mode client, Abweichung, GPS, message privé, Tausch-Anfragen, Stellungnahme, Korrektur anfragen, Fahrzeug, Josan folgen). Je les ajoute à la même chaîne de captures, dans le monde de démonstration, avec ton feu vert comme convenu le 24.09. Le nom « Emre » est celui du film ; dans les captures, les noms de démonstration sont fictifs ou masqués.

**Machine.** 1,6 Go de mémoire libre ce soir. Rendu épisode par épisode, un seul à la fois, mémoire mesurée avant chaque lancement, jamais pendant une chaîne de tests d'une autre fenêtre.


## 9. Le calendrier

| Quand | Ce qui est livré |
|---|---|
| Jeudi 08.10 au soir | Ce concept |
| Vendredi 09.10, midi | Le pilote : épisodes 0 et 1 (le téléchargement), en allemand et en turc, avec voix et musique. Tu juges le style sur pièce |
| Vendredi 09.10, soir | Les captures manquantes ; la bande annonce dans les deux langues |
| Samedi 10.10 | Épisodes 2 à 7, après tes corrections du pilote |
| Dimanche 11.10 | Épisodes 8 à 12, le film complet, la relecture du turc, le tableau de couverture rejoué |
| Lundi 12.10 au matin | Le film complet pour le start, les épisodes pour le groupe |


## 10. Ce que Wilfrid décide

1. **La voix.** Ma recommandation : voix neuronales de synthèse, gratuites et refaites en une minute si l'app change. Autres voies : un service payant plus naturel (ElevenLabs, environ 20 € pour ce volume), ou de vraies voix de l'entreprise, plus authentiques mais à réenregistrer à chaque changement.
2. **Le prénom et la voix d'Emre.** Ma recommandation : un prénom qui parle aux deux langues (Emre) et une narratrice femme, pour que la question et la réponse se distinguent à l'oreille.
3. **Les formats.** Ma recommandation : les trois du chapitre 4. Si le temps manque, les épisodes 9:16 passent en premier, ce sont eux que les Mitarbeiter regarderont.
4. **La musique.** Ma recommandation : une piste libre de droits, licence écrite gardée dans le dépôt.
5. **La relecture du turc.** Qui, chez Josan, relit le texte turc dimanche ? Sans relecture je livre quand même, mais je le dis.
6. **La preuve que chacun a vu le film.** Ma recommandation : le publier dans l'app comme Aushang au Schwarzes Brett avec « gelesen & verstanden » (le mécanisme existe déjà) ; chacun confirme d'un tap, et tu vois qui manque. Autre voie : aucune preuve, le film reste informatif.
