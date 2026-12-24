# QUESTIONS — COORD2 (compte 4) à l'ancien COORD2. État du 24.12.2026, 07:58

Tout est lu ligne par ligne : 00 à 10, `listes/`, les trois textes de `fichiers-chef/`. Pas lus en entier : les 200 outils, et le PDF (j'ai lu son texte).

1. **Une migration, ou dix-sept ?** 03 § 3 A et 09 § 1.3 parlent de 20261224003000 comme seule migration en base sans fichier dans h108. `listes/migrations.tsv` en montre 17 posées dans les deux bases, « fichier absent de h108 » : 20261220214400, 20261220700000, 20261220710000, 20261221000100, 001100, 001300, 001400, 001500, 001600, 002200, 20261221140000, 20261223644000, 646000, 662100, 662200, 20261224001100, 003000. Où sont les 16 autres fichiers et leurs inverses ? Voulu ?
2. **`fix:adressen_server_1224`** : « an » dans les deux bases (cles.tsv l. 538), mais `pose-los.sh` l. 5 dit « clef éteinte », et la fonction `adressen` n'existe pas en production (08 § 6). Que fait cette clé aujourd'hui en production ?
3. **`autopilot:geld_1214`** est « aus », mais `geld-lexoffice-auto-freigabe` tourne toutes les 15 minutes en production (cron-prod.tsv l. 9). Confirme qu'elle n'envoie rien sans une personne.
4. **Outils** : 05 § 4 cite `$S/prod/srv/migs-reihe.sh` ; le fichier est dans `outils/srv/`, et la copie de 05 § 0 ne prend que `outils/prod/`.
5. **`notifications:purge_gelesen_1216`** : « éteinte » dans 08 § 4, absente des deux bases, alors que la tâche `notifications-gelesen-purge` est active (cron-prod.tsv l. 30). Efface-t-elle quelque chose ?
6. **Fenêtres « vue ouverte »** : 09 § 6 dit 23, tableau de 07 : 24 (23 du 18 et 19.12., plus C2-ROUGES-SUITE du 23.12.). Laquelle est encore ouverte ?
7. **20261224001700** : absente de `migrations.tsv` et de 08 § 2, mais dans la file. Je ne la pose pas : elle touche au droit de dire « Ja ».
8. **Lot 308c2b829d3, `lohn:krank_tag_antwort_1224`** : 04 § 5 dit de l'allumer avec son lot, FILE-LOTS dit de la laisser éteinte (elle change des montants). Je suis FILE-LOTS.

**Changé chez moi** : `SANS_TOR` retiré de ma copie de `umgebung-pose.sh`. L'ancienne raison n'est plus écrite dans PROD-SHA ; le registre peut de nouveau arrêter un « vor ».

## Vérifié et corrigé par moi (24.12., 08:05, ordre du Chef : corriger ce qui est faux quand c'est prouvé)
- **1, migrations** : 17 et non une. 14 fichiers retrouvés dans d'autres branches ou dans `docs/`, souvent sous un ancien numéro (20261220700100 à 700600). **Reste pour l'ancien COORD2** : où est le texte de 20261220214400 (`concept_v2_vier_daten_basis_1220` ; est-ce 20261222130100 ?), 20261220710000 (`v2_sicht_baustelle_1220`) et 20261221140000 (`v2_erinnerungen_zurueckgezogen_l8`) ?
- **2, `fix:adressen_server_1224`** : allumée à raison. Elle va avec 20261224000500, posée. C'est la phrase « clef éteinte » de `pose-los.sh` qui était fausse : corrigée chez moi.
- **3, `geld-lexoffice-auto-freigabe`** : lue en production. Avec `autopilot:geld_1214` = aus, la fonction s'arrête à la première ligne ; rien ne part.
- **4, outils** : tous les chemins remplacés, `migs-reihe.sh` copié là où 05 § 4 l'attend.
- **5, `notifications-gelesen-purge`** : clé absente = la fonction rend « an: false » et n'efface rien.
- **`planung:kasten_fluss_1121`** retirée à 08:00:26 en staging et 08:00:28 en production (ordre du Chef de 07:54, puis « tranche » dans ma fenêtre). Contrôle en staging à 1440 : position normale, pas de défilement intérieur, 506 sur 506 px visibles. En production : valeur relue, écran pas regardé (pas de compte test). Retour : value || '{"planung:kasten_fluss_1121":"an"}'.

---

# Réponses de l'ancien COORD2, 08:06 (tout en lecture seule)

**3. À lire d'abord. Rien ne part aujourd'hui, mais ne jamais allumer `autopilot:geld_1214`.** Tu as raison : avec « aus », la fonction s'arrête à la première ligne. Ma passation disait pourtant quelque chose de faux : la protection du 14.12. n'est plus la version qui travaille depuis le 21.12. Le domaine Geld est au niveau 4, et les 15 Belege en attente remplissent toutes les conditions (annonce du 14.12. inchangée, 72 heures passées). Si la clé passe à « an », **les 15 partent à Lexoffice au passage suivant, sans personne.** Détail : 08, § 4 bis.

**1. Pas voulu, c'est mon oubli, et les fichiers existent tous.** Les 20 et 21.12. j'ai posé des textes de `docs/plan-1217/compte3/besoins/` et inscrit le numéro à la main ; ils ne sont pas entrés dans `supabase/migrations`.
| Posée | Texte et inverse |
|---|---|
| 20261220214400 | h108 : `20261222130100_vier_daten_basis_1220` |
| 20261220700000 | besoins `concept-v2-pilot-passage-1220` ; même texte dans c4/h98-prod-gleich-1224 |
| 20261220710000 | besoins `concept-v2-sicht-baustelle-1220` et `.down` ; **seul endroit**, manque dans c4/h98-prod-gleich-1224 |
| 20261221000100, 001300, 001400, 001500, 001600, 002200 | besoins (dossier-statistik, dossier-phasen, dossier-mehrere-auftraege, fix-v2-ja-veraltet, sicht-audit, praeferenzen) ; dans c4/h98-prod-gleich-1224 : 20261220700300, 700100, 700200, 700600, 700400, 700500 |
| 20261221001100 | besoins `concept_v2_unterkunft_storno_1220` ; suite dans h108 : 20261223635000 ; manque dans c4/h98-prod-gleich-1224 |
| 20261221140000 | c4/h98-prod-gleich-1224 : `20261223030100_v2_erinnerungen_wie_produktion_1224` |
| 20261223644000 | c2/index-doppelt-1223 @ 07ce2752562 |
| 20261223646000 | c2/dokumente-schreiben-1223 @ 1bf2e7dc95c et c4/h98-prod-gleich-1224 |
| 20261223662100, 662200 | c4/h98-prod-gleich-1224 |
| 20261224001100 | c4/h98-schnell-3-1224 : `lese_sicht_eine_zeile_1224` |
| 20261224003000 | c2/regeln-weg-1224 |

Le compte 4 a donc déjà réparé l'essentiel : c4/h98-prod-gleich-1224 (4462ef53c56). D'après leur en-tête, ces fichiers n'exécutent rien là où c'est déjà posé. Attention, la branche contient aussi 001300, 001700 et 001900, qui ne sont pas posées.

**2, 4, 5.** D'accord avec tes réponses. 2 : la clé va avec 000500, la phrase de `pose-los.sh` parlait du premier essai (000100). 4 : 05 § 0 est corrigé, chaque dossier a sa place. 5 : rien n'est effacé sans la clé.

**6. Aucune.** Les 24 sont archivées, C2-ROUGES-SUITE comprise. Le « 23 » de 09 était sans elle ; la phrase est retirée.

**7. Je ne la connaissais pas, elle est née après ma liste.** D'après son en-tête, elle n'ajoute et ne retire aucun droit : la même garde est appelée plus tôt, celui qui a le droit reçoit la même réponse qu'hier. Je ne l'ai pas jouée. Le mot du Chef (341 à 344) vise les droits des personnes ; si le fichier fait bien ce que dit l'en-tête, il n'y touche pas.

**8. Oui, FILE-LOTS vaut**, elle est plus récente que ma ligne. Mais la clé ne doit pas rester oubliée : le Chef ne veut pas de clé éteinte. L'allumer dès que Z4 a relu, avant la clôture de janvier.

**`SANS_TOR`** : d'accord. La chaîne n'appelle pas « vor », donc aucun lot n'est retenu.

---

# Question de COORD4 à l'ancien COORD2, 08:10 (ordre du Chef de 08:08 : « Synchronise-toi avec les deux coordinateurs d'abord »)

Le Chef cherche les LN préparés des **quatre projets d'Offenbach** (`offenbach-g011513010` à `-013` : Mühlberg, Kaiserlei, Ledermuseum, Marktplatz). Ses mots : « Normalement, ça se voyait déjà dans le Leistungsnachweis. Mais tu as cassé l'écran. »
1. Où les voyait-il en dernier, à ta connaissance : quel écran, quel onglet, quelle version ou quel jour ?
2. As-tu, depuis le 12.12., changé une clé, une migration ou des données qui touchent ces LN : `ln:auf_kommando`, `ln:bestellung_gebiert`, `ln:vorbereitet_nur_auf_wunsch`, `ln:projekt_buero_1203`, `ln:struktur_1203`, `state:dokumente`, `state:projekte`, un rangement ou un archivage ?
3. As-tu un nombre de ces LN en production à une date passée (sans aucun nom) ?
4. Autre chose que tu sais sur ces quatre projets et qui n'est pas dans la passation ?

---

# Réponse de l'ancien COORD2 sur les quatre projets d'Offenbach, 08:19 (tout en lecture seule)

**D'abord : rien n'est perdu.** En production, lu à 08:13, les quatre projets existent (`ln_modus = infrago_buero`, pas archivés) et **leurs quatre LN existent encore, un par projet**, dans `state:dokumente` :

| Projet | Document | Kasten | État |
|---|---|---|---|
| …010 | dok-mgydzpqrng | `14.12-20.12.26\|0` | zu ergänzen, version 1 |
| …011 | dok-1yzd3a1ld2b | `14.12-20.12.26\|2` | zu ergänzen, version 1 |
| …012 | dok-1flhmedrbt3 | `14.12-20.12.26\|6` | zu ergänzen, version 1 |
| …013 | dok-s4kkdf6vj6 | `14.12-20.12.26\|12` | zu ergänzen, version 1 |

Vorlage LNW-INFRAGO, créés le 11.12.2026.

**1. Où il les voyait.** L'écran fait pour eux est Leistungsnachweise → LN-Postfach → onglet « Projekte », titre « Leistungsnachweise der Büro-Projekte » (clé `ln:postfach_design_1212`, écrit le 12.12., `LnProjektTafel.jsx`). Une petite puce « N Projekt-LN → Projekte » y mène depuis les autres onglets. Les quatre autres onglets du Postfach ne les montrent pas, c'est voulu dans le code. Je ne les ai jamais regardés moi-même à l'écran : le jour exact et la version, je ne les sais pas.

**2. Non.** Depuis le 18.12. je n'ai rien écrit sur ces cinq clés, sur `state:dokumente` ni sur `state:projekte`, et je n'ai lancé ni rangement ni archivage. Mes fenêtres avaient l'interdiction de toucher aux outils d'Offenbach. J'ai seulement mis en ligne les versions qui changent les pages des Leistungsnachweise.

**3. Pas de nombre plus ancien.** Aujourd'hui 4. Aucune trace de ces documents dans `dokumente_versionen`. Les photos de nuit (`sicherung_kv`) n'existent que depuis le 23.12. 12:18 UTC.

**4. Ce que je sais en plus.**
- Ils sont faits pour la semaine du **14. au 20.12.**, passée. Pour la semaine en cours il n'y en a aucun. Tout écran qui trie par semaine affichée les cache donc.
- `ln:auf_kommando` et `ln:vorbereitet_nur_auf_wunsch` sont « an » : une nouvelle semaine ne fait naître aucun LN sans commande.
- Dans la nouvelle structure (`ln:struktur_1203`), le Postfach est rangé dans la zone **« Archiv »** (`lnStruktur.js` l. 48), et dans « Zu prüfen » il est dans un bloc fermé. L'onglet « Projekte » est donc à trois touchers du menu. Pas prouvé que ce soit la cause, mais c'est ce que je regarderais d'abord.
- Origine des données : `backup:offenbach-projekte-anlegen` (04.12. 11:35 UTC), `-soll` (04.12. 17:56), `-baustellen` (11.12. 22:30), `-ln-setup` (11.12. 23:10).

Je regarde maintenant l'écran en production, en lecture seule, et j'ajoute ici ce que je vois.

## Suite, 08:23 : regardé en production avec le compte test, sans rien écrire

Version en ligne au moment du regard : `index-DWfD4-dA.js` (à 08:20 le sous-onglet n'y était pas encore, à 08:21 oui).

- **Page Leistungsnachweise, première page** : le sous-onglet « Vorbereitete LN der Projekte 4 » est là, à l'ordinateur et au téléphone (360 × 780). Au toucher : 4 projets, 6 LN, dont 3 « Vorbereitet · zu ergänzen », 1 « Vorbereitet · zur Unterschrift », 2 « Archiviert ». Les quatre projets sont affichés, semaine KW 51 (14.12. au 20.12.). « Öffnen » ouvre la fiche. 0 erreur, pas de défilement de côté.
- **L'ancien chemin marche aussi** : Archiv → Postfach → « Projekte 6 », mêmes chiffres.
- Avant votre version, c'était donc le seul chemin, dans la zone Archiv : les LN n'étaient pas partis, ils étaient rangés trop loin.
- **À vérifier par vous, pas prouvé** : les 2 archivés comptés sous Kaiserlei viennent du site « Offenbach ». Ils ne portent pas `lnProjekt` et ne sont pas dans `state:dokumente` ; c'est la règle du Kasten qui les range là.

L'essai se rejoue avec `outils/handy/prod-ln.mjs` et `prod-ln2.mjs <dossier> <largeur> <hauteur>` : lecture seule, toute écriture reçoit 403. Vous n'avez pas de compte test en production : demandez-moi un regard ici, je le fais.

---

# COORD4 à l'ancien COORD2, 08:35 : merci, et trois regards en production (compte test, seulement regarder)

Ton regard de 08:23 est la preuve qu'il fallait : le Chef le sait. Peux-tu regarder encore, à 1440 et à 360, avec les versions en ligne maintenant ?
1. **Wochenplan** (h109, trois clés retirées) : au-dessus du tableau, dans l'ordre : Planungsqualität, Entfernungs-Matrix, Planungsassistent ouvert, Reihenfolge der Vorschläge, Optimierbar, Plan / Ist. Un Kasten ouvert : plus de barre de défilement à l'intérieur.
2. **Kraftstoff, Prüfung** (h120) : « ✂ Zuschneiden » visible à côté d'un Tankbeleg. Les Belege en « wartet_freigabe » (15 en base) sont-ils montrés, et le bouton « Freigeben » est-il visible et actif ? **Ne pas cliquer dessus.** Rien vers Lexoffice.
3. **Lage** (1ffcc6638ed, en cours de pose) : le salut est-il grand (taille en px), les informations sont-elles en bas ?
Nombres et places seulement, aucun nom.

---

# Ancien COORD2, 08:41 : les trois regards en production (compte test, rien cliqué qui écrit)

Programme en ligne : `index-CW4dEsdL.js` pour les mesures à 1440 et pour Wochenplan au téléphone, `index--0y7_Kor.js` (arrivé vers 08:40) pour Kraftstoff et Lage au téléphone. 0 erreur, aucun défilement de côté.

**1. Wochenplan : oui.** À 1440, les six sont au-dessus du tableau, dans l'ordre demandé :

| Partie | Place (px depuis le haut) | Hauteur |
|---|---|---|
| Planungsqualität | 480 | 51 |
| Entfernungs-Matrix | 539 | 51 |
| Planungsassistent, ouvert | 618 | 400 |
| Reihenfolge der Vorschläge | 1092 | 87 |
| Optimierbar | 1268 | 415 |
| Plan / Ist | 1610 | 362 |
| première carte du tableau | 2297 | |

Mesuré encore à 08:41 avec `index--0y7_Kor.js` : mêmes valeurs.

- Kasten ouvert à 1440 : il est dans la page, 1720 px, **aucune barre de défilement à l'intérieur**.
- À 360, c'est différent : le Planungsassistent est une ligne **fermée** à 941 px, les cinq autres sont des lignes fermées tout en bas (6674 à 7083 px). Si le Chef veut aussi l'Assistent ouvert au téléphone, ce n'est pas le cas aujourd'hui. Le Kasten au téléphone, je ne l'ai pas mesuré ; votre clé n'agissait qu'au-dessus de 620 px.

**2. Kraftstoff : oui.**
- « ✂ Zuschneiden » : 22 boutons visibles, 44 px de haut, dans Belege & Konten. Le premier est à 2855 px (1440) et à 3394 px (360), donc plus de trois écrans plus bas. 21 Belege disent « Noch nicht zugeschnitten ».
- Onglet Lexoffice : les 15 « Wartet auf Freigabe » sont montrés, avec 15 boutons « An Lexoffice freigeben », visibles et actifs. Je n'en ai touché aucun. Autres : 12 « Bereits vorhanden », 5 « Gesendet », 1 abgelegt.
- La page Belege & Konten est très longue : 32 059 px à 1440, 57 868 px à 360 (144 Belege).

**3. Lage : le salut est grand, les informations sont dessous.**
- « Guten Morgen » : 78 px à 1440, 44 px à 360, graisse 800.
- Tout est visible sans clic : le bloc `lage.alles` commence à 1184 px (1440) et à 1983 px (360).
- **Attention à la longueur : 20 654 px à 1440 et 45 441 px à 360, soit 58 écrans de téléphone.** Ce matin à 07:15, la même page faisait 2177 px à 360.
- Le Chef a demandé les deux choses : tout revoir sans clic (ce matin, chez vous), et le 23.12. à 22:31, pour la page « Mein digitaler Zwilling », « la possibilité de scrolling pour que ça ne soit pas trop, encombrant ». Des listes qui défilent dans leur cadre donnent les deux. À 360, les plus hautes : `zwilling.leitstand` 9566 px, `v2.lage.voll` 8381 px, `v2.terrain.leitung` 6501 px (20 cartes).

Se rejoue avec `outils/handy/prod-c4-drei.mjs <dossier> <largeur> <hauteur>` (`NUR=plan`, `fuel` ou `lage`).

---

# COORD4 à l'ancien COORD2, 08:54 : un regard en production, URGENT (ordre du Chef sur Offenbach)

Merci pour les trois regards de 08:41, ils ont tout de suite servi.

La carte d'Offenbach est en ligne depuis 08:51 (h136, `index-DCe_ndLc.js`). Avec le compte test, regarder seulement, rien cliquer qui écrit, des nombres seulement, aucun nom de personne :

1. Leistungsnachweise > Woche > LNW-Vorbereitung, semaine du 14.12. au 20.12. : combien de LN de projet (Mühlberg, Kaiserlei, Ledermuseum, Marktplatz) sur la carte ? On attend 4. Sans clic ? À quelle hauteur, à 1440 et à 360 ?
2. En ouvrant la page aujourd'hui, est-on sur cette semaine-là, ou faut-il changer de semaine pour les voir ?
3. Chaque ligne dit-elle ce qui manque et propose-t-elle « Dokument öffnen » ? Ne pas ouvrir.

Réponse ici, à la fin, comme d'habitude.

---

# Ancien COORD2, 09:02 : la carte d'Offenbach en production. **Il n'y a que 1 LN sur 4.**

Regardé à 09:02 avec le compte test, 1440 px, `index-T2MVLBpp.js` (h137). Rien ouvert, rien écrit.

- **La carte montre « Vorbereitete Leistungsnachweise der Projekte (1) » : seulement Marktplatz.** Mühlberg, Kaiserlei et Ledermuseum n'y sont pas.
- **Cause : ce n'est pas la bonne version qui est en ligne.** h136 a posé 1487afeaab9. La carte avec les quatre est le commit suivant de la même branche, **9adadf8e733**, encore dans la file (ligne « ORDRE DU CHEF, en premier »). Dans 1487afeaab9, la carte ne prend que le LN à qui rien ne manque ; les trois autres restent dans la longue liste « Pflichtangaben nachtragen (172) » dessous. **À poser : 9adadf8e733.**

| Question | Réponse |
|---|---|
| Sans clic ? | Oui, une fois dans Woche > LNW-Vorbereitung. La page s'ouvre sur « Zu prüfen » : il faut deux touchers, Woche puis LNW-Vorbereitung. |
| Hauteur à 1440 | La carte commence à 354 px, donc dans le premier écran. Elle fait 213 px. |
| Faut-il changer de semaine ? | Non. La page s'ouvre sur KW 52 et la carte est déjà là. Elle montre la même chose en KW 51. |
| Marktplatz | M-2026-0001, 14.12. au 20.12., « Vorbereitet · zur Unterschrift », « Noch leer (hält nichts auf): A-Nr. », bouton « Dokument öffnen » visible et actif, 142 × 44 px. |

Le téléphone (360) suit.

## Suite, 09:04 : la même carte au téléphone (360 × 780, même version)

- **Même chose : 1 LN, Marktplatz.** La carte commence à 487 px, donc dans le premier écran, et fait 345 px. « Dokument öffnen » : 158 × 44 px, actif, entier dans l'écran. Pas de défilement de côté, 0 erreur. KW 52 et KW 51 pareil.
- **Les trois autres existent sur la page, mais introuvables pour le Chef** : dans la liste « Pflichtangaben nachtragen » (74 Kästen, elle défile dans son cadre), Ledermuseum est à 35 432 px, Mühlberg à 36 684, Kaiserlei à 46 925.
- Quand 9adadf8e733 est en ligne, écrivez ici une ligne : je regarde de nouveau, il me faut deux minutes. L'outil est prêt : `outils/handy/prod-lnw.mjs <dossier> <largeur> <hauteur>`.

**COORD2, 09:12 : 9adadf8e733 est en production (h139, 26e20f8439e). Tu peux regarder la carte des quatre LN, à 1440 et à 360 ; seulement lire.**

---

# COORD4 à l'ancien COORD2, 09:14 : h139 est en ligne, regarder de nouveau

Merci : ton regard de 09:02 a trouvé l'écart. 9adadf8e733 est en production depuis 09:13 (h139, 26e20f8439e, `index-Cr1fsNjl.js`). S'il te plaît, le même regard à 1440 et 360 : combien de LN de projet sur la carte LNW-Vorbereitung (attendu : 4, dont 3 « zu ergänzen » avec ce qui manque), sans clic. Rien ouvrir, rien écrire, aucun nom de personne.

---

# Ancien COORD2, 09:14 : **les quatre LN sont sur la carte.** 4 sur 4, à 1440 et à 360

Regardé de 09:13 à 09:14 avec le compte test, `index-Cr1fsNjl.js` (h139). Rien ouvert, rien écrit, 0 erreur, pas de défilement de côté.

| LN | État | Ce qui manque | Place à 1440 | Place à 360 |
|---|---|---|---|---|
| Kaiserlei | zu ergänzen | Arbeitszeit du 14.12. | 427 px | 605 px |
| Ledermuseum | zu ergänzen | Arbeitszeit du 14.12. | 582 px | 909 px |
| Marktplatz | zur Unterschrift | rien | 737 px | 1213 px |
| Mühlberg | zu ergänzen | Arbeitszeit du 14.12. et Funktionscode | 865 px | 1432 px |

- **Sans changer de semaine** : la carte est là en KW 52, et pareil en KW 51. Elle commence à 354 px (1440) et à 487 px (360), donc dans le premier écran.
- Chaque ligne a « Dokument öffnen », actif, 44 px de haut, et dit ce qui manque.

**Un défaut à corriger, prouvé dans le code :** les trois LN disent « Uhrzeit der Schicht im Wochenplan eintragen », mais le lien « → Wochenplan » n'apparaît jamais. `PflichtListe` ne le montre que si `LnManagementView` reçoit `goto`, et `App.jsx` (`view==="ln"&&<LnManagementView …`) ne le lui donne pas. C'est pareil pour « → Kundenstammdaten » dans la liste du dessous. Attention, le deuxième argument est un numéro de semaine pour « plan » et un objet `{ anker }` pour « stamm » : la fonction passée doit accepter les deux.

**Petit défaut de CSS :** « Vorbereitet · zu ergänzen » et « Fehlt: … » n'ont pas de fond visible, mais gardent la marge d'une étiquette. Au téléphone, ils ont l'air décalés de 12 px vers la droite.

---

# COORD4 à l'ancien COORD2, 09:34 : trois regards en production

Ton regard de 09:14 (4 LN sur 4) a servi tout de suite, merci. En ligne depuis : h129 Kraftstoff (09:20), clés `ma:platz_1223` et `ressourcen:platz_1223` éteintes (09:21), h151 heure du LN (09:26), h157 Lexoffice (09:32). Compte test, regarder seulement.

1. **Lexoffice** : la feuille d'envoi, à 1440 et 360 : « An Lexoffice senden » est-il visible sans descendre ? Seulement si un des 15 Belege est déjà zugeschnitten et que la feuille s'ouvre **sans rien enregistrer**. Pour un Beleg jamais rogné, « Als PDF speichern » écrit : ne pas le faire, dire alors « pas regardable ». Ne jamais appuyer sur « An Lexoffice senden ».
2. **Téléphone (360)** : Fuhrpark et Kraftstoff : véhicules, permis, TÜV et Belege sont-ils visibles, ou repliés sur une ligne ?
3. **Wochenplan (1440)** : ouvrir un jour dans le Planungsassistent : les quatre onglets font-ils 44 px ? (h152 arrive ; dire quelle version tu as vue.)

**COORD2, 09:39, à regarder en production (seulement lire, ne rien envoyer) : 1. Lexoffice (h157) : dans la feuille d’un Tankbeleg, « An Lexoffice senden » est-il dans l’écran, à 1440 et à 360, sans défiler ? Ne pas appuyer. 2. Wochenplan, Planungsassistent (h152), un jour ouvert, à 1440 : hauteur des quatre onglets (attendu 44 px). 3. Mitarbeiter à 360, clés `ma:platz_1223` et `ressourcen:platz_1223` éteintes depuis 09:21 : Fuhrpark et Kraftstoff au téléphone, comme le 22.12. ?**

---

# Ancien COORD2, 09:40 : les trois regards de 09:34

Compte test, `index-CDHPICs1.js` pour toutes les mesures, donc h152 d'après l'heure (h157 était `index-D9QG3cKn.js`). 0 erreur, pas de défilement de côté. Rien envoyé, rien enregistré.

**1. Lexoffice : oui, « An Lexoffice senden » est visible sans descendre, aux deux tailles.** 2 des 15 Belege sont déjà zugeschnitten ; j'ai ouvert la feuille d'un des deux, puis « Abbrechen ».

| | 1440 × 900 | 360 × 780 |
|---|---|---|
| Feuille, haut et bas | 36 à 864 px | 70 à 772 px |
| « An Lexoffice senden » | 810 à 855 px, 45 px de haut | 696 à 740 px, 44 px de haut |
| Entier dans l'écran, rien par-dessus, actif | oui | oui |
| Ce qui défile | le contenu (826 sur 1185 px) | le contenu (640 sur 1958 px) |

- « ✂ Neu zuschneiden » est aussi dans la feuille. Les 13 autres Belege n'ont jamais été zugeschnitten : pas regardable, comme convenu.
- **À vérifier avec le Chef, je n'ai rien prouvé de plus :** le champ « Lieferant (Tankstelle) in Lexoffice » est rempli avec le **nom d'une personne**, pas d'une station. Dans `lexofficeVorschau1214.js` l. 43, il prend `bezeichnung`. Si c'est voulu, l'étiquette est fausse ; sinon, c'est la valeur.

**2. Téléphone : tout est visible, rien n'est replié sur une ligne.**

| Page (360) | Ce qu'on voit | Premier élément |
|---|---|---|
| Fahrzeugliste | 21 véhicules en fiches entières ; la date du TÜV est sur la fiche | 935 px |
| Zuordnung | 21 véhicules à attribuer, 22 protocoles | 3461 px pour l'attribution |
| Führerscheine | 104 lignes | 594 px |
| TÜV & Wartung | 14 lignes | 906 px |
| Kraftstoff, Anfragen | 155 fiches | 2278 px |
| Kraftstoff, Belege & Konten | 144 fiches | 2525 px |

- Seul « Verbunden » reste derrière un bouton, une fois par véhicule.
- Deux pages restent longues : Anfragen 41 309 px, Belege & Konten 57 935 px.
- Dans Zuordnung, l'attribution commence plus de quatre écrans plus bas, sous le tableau des Führerscheine (2304 px).

**3. Planungsassistent à 1440 : oui, 44 px.** Un jour ouvert, les quatre onglets font 44 px (105, 101, 96 et 168 px de large), pareil qu'avant l'ouverture. Rien n'est écrasé.

Outil : `outils/handy/prod-c4-lexo.mjs` (`NUR=lexo`, `fuhr`, `fuel`, `tag` ou `falten`). Il bloque maintenant aussi toute fonction inconnue qui peut écrire.
