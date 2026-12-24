PRÊT À RELIRE · réunion · `c4/ma-union-1223` @ 15ca5eec40d3f72dd766d0949ebe66f7472e85ed · base `c4/app-gesamt-1223` @ 58e6160136e · aucune migration, aucune clé · **pas encore « prêt pour la pose » : la série large tourne (5 753 fichiers)**

**Dedans :** la tête du Mitarbeiter 9b95e052bd5 et le lot INFO dd85f431bff, en commits simples (pas de fusion à refaire par-dessus).
**Vu dans l'app réunie, 360 px :** Feierabend sans réseau depuis Heute et Plan (07:55 et 16:09 en base), refus dit puis reparti, réponses pas lues, présence pas lue, phrases INFO.
**Pas essayé :** un vrai téléphone, 320 et 1440 sur cette réunion, la file du Feierabend à la reconnexion sans recharger (demandé à MA-RECETTE).
**Rouges connus, venus d'app-gesamt :** `ma-optionen` ④ (fusion 3697a800bd0), `audit-schirm-rendu` ⑨ (`fuhrpark/FsEintragen1223` pas déclaré).

**Pour la production, D20 seul :** `c4/fix-feierabend-netz-1223` @ 1b338e7548538e5ef8626b13d89f888cefd6f673, depuis h97a (029389d24a4). MA-RECETTE : BON sur 02170ef751b ; après, deux commits sans changement d'affichage. Comptage pour COORD2 (lecture seule) : `scripts/ma-arbeit-1223/feierabend-zaehlung.sql`.

---

PRÊT À RELIRE · troisième sha de la tête du Mitarbeiter, D20 à D23 corrigés · `c4/ma-tete-1223b` @ fb899a1099f20488e17e81643db85db4f30568a9 (5aeddfe5f8d + 2 commits) · base h96j @ 2be00040a3f · aucune migration nouvelle · **« prêt pour la pose » : pas encore, la série large tourne**

**Dedans :** les lots de MA-2 (ae3b92be617), MA-3 (6f2d6daaf43), MA-TELEFON (4cb994bd671), CSS-TELEFON (c648b94e750), et les miens.

**Ce qui se voit de neuf (mes lots) :**
- Le plan ne se charge pas : plus jamais « Heute frei » ni « 0:00 h ». L'app dit « Dein Plan konnte gerade nicht geladen werden », montre le dernier plan connu avec son heure, et offre « Erneut laden ».
- « Feierabend » sur Heute, en une touche, aussi quand c'est l'équipe qui a noté la présence.
- « Ich bin vor Ort » à partir de 3 heures avant le début ; plus tôt, l'heure est dite.
- Après « Kann nicht » : « Ich kann doch kommen ». Le conducteur lit qui ne vient plus.
- Le Zwilling reste sur la Schicht du jour jusqu'à sa vraie fin.
- D20 : « Feierabend » sans réseau garde l'arrivée notée par l'équipe et l'heure du toucher. Vu : 07:55 et 16:09 dans la base au retour, 0 refus.
- D21, D22, D23 : semaine, réponses ou clôture pas lues : l'app le dit. Plus de Plan en juillet, plus de Schicht confirmée redevenue « offen », plus de mois « abgeschlossen » à tort.

**À relire en priorité :** `ma-design/letzterPlan.js` (gardé sur le téléphone : jour, heure, lieu ; lié au compte ; effacé à l'Abmelden), `antraege/checkinStatus.js#vorOrtBestaetigen` (appelle `ma_status_nachmelden`, mêmes gardes serveur), `lib/planUngelesenHook.js`. Droits et paie : rien ne change.

**Vu dans l'app montée :** plan en panne à 360 et 320, nuit de 22:00 à 09:00 et 19:30, Feierabend à 16:09, sept écrans de 320 à 1440. Verdict de MA-RECETTE sur b543bfe5b9a : BON, quatre restes, tous repris ici.
**Pas essayé :** un vrai téléphone, une seule semaine en panne, l'effacement à l'Abmelden dans l'app (banc seulement).
**Rouges déjà en production (h96j ou h96i, rejoués là) :** ma-optionen, dossier-audit-3, dossier-warum, b6bis, n301 ④, p057 (deux), praefixliste, w4, banc-spielen, sim5-fuhrpark-01, v10.loi. `r355 ⑧` demande les adresses du build : ne peut pas tourner ici.

---

PRÊT À RELIRE · lot 1 · `c4/ma-arbeit-1223` @ 7b837fe67ec66b5b511b50dc8149603c1953be26 · base 630a1ddafe2 (h96e) · aucune migration · aucune clé

**Ce qui se voit :** Heute, Plan et Team disent la même chose au Mitarbeiter. « Vor Ort » ne se redemande plus. « Kann nicht » laisse une trace. La pastille rouge du Plan dit quelle semaine attend. Une Schicht refusée ne compte plus. La nuit en cours « läuft ». Plus d'erreur 403 à l'ouverture. 13 défauts, liste et essais dans `inventaire/MA-1-ARBEIT.md`, images dans `inventaire/ma1/`.

**À relire en priorité (RECETTE) :** `src/modules/maHeute/tagesStand.js` (il lit les deux états de présence et n'en écrit aucun), `fgOffen` dans `maHeute/logic.js` (la question ne va plus au conducteur) et la règle BAUTAGEBUCH de `lib/refusVorab1218.js`. Aucun droit ni calcul de paie ne change ; aucune écriture au serveur n'est ajoutée. `App.jsx` n'est pas touché.

**Tests :**
- Banc neuf `src/__tests__/ma1-arbeit-1223` : 16 cas, verts à Berlin et en UTC. Sur l'ancien code, 13 sont rouges ; les 3 autres vérifient des fichiers neufs.
- 765 suites voisines à Berlin, pendant le travail (pas rejouées en bloc sur la tête finale). Rouges : 6 gardes que mes lignes cassaient et 1 texte cité, tous réglés ; 1 garde déjà rouge avant moi (lignes de SRV1 dans Team, déclarées) ; 2 délais de 20 s et 1 mesure (56 ms pour 50) sous charge. Rejoués, tous verts.
- Après la dernière correction : 46 suites de Heute et Plan, 418 verts.

**Pas joué :** la suite entière, un vrai téléphone, la vraie base, la réunion avec les autres branches du Mitarbeiter (CSS-TELEFON, MA-TELEFON, A2 touchent des écrans voisins).
**Retour :** revenir au commit d'avant.

## Mein digitaler Zwilling, Mitarbeiter (demande COORD4, 18:17Z)

- `c4/h98-ma-punkte-1223` @ f2761bfd111855aa6f0b0d0336747836e908dde3, posé sur `c4/h98-konto-1223` @ 8ddc9af5d72. Aucune clé, App.jsx non touché.
- « Jetzt erledigen » de la Fahrgemeinschaft arrive sur sa carte (avant : 2223 px plus bas) et y reste ; Verfügbarkeit et Nachweise aussi. Vu à 320 et 1440 px ; Fahrgemeinschaft aussi à 360.
- « Mehr dazu » : seulement le connu, sinon pas de bouton. « Was das Büro für dich macht » : « Gerade ist nichts in Arbeit. » quand tout ce qu'il peut lire est lu. Vu à 360.
- **Pas vu à l'écran :** une ligne « überfällig » avec un début connu (banc seulement).
- **À prendre aussi dans h98 :** les deux derniers commits de `c4/fix-feierabend-netz-1223` (1b338e75485), sinon audit-schirm-rendu garde 2 rouges.

## Bande « Unterwegs »

- `c4/ma-unterwegs-wort-1223` @ f94a818cffb1142c049c0c0cedb811296418ad4b, un commit de plus sur la branche ci-dessus. Lecture tombée avec du réseau : plus de « Kein Netz ». Vu avant et après à 360 px, 113 bancs verts.

## Une ligne par chose (ordre du Chef, 23.12., 19:40), page du Mitarbeiter

- `c4/h98-ma-platz-1223` @ 936f54ffa1b79b56e53b370422dd03f560f58ddf, avec la Zeile de Z0 (5f5a57012df) et le retour à l'onglet (fc6e877d2fd).
- Image à 360 × 780, avant, après, feuille d'une ligne : `bilder/MA-1-PLATZ-360.jpg`.

| 360 × 780, compte Bruno | avant | après |
|---|---|---|
| hauteur de la page | 1022 px | 570 px |
| choses à faire vues sans défiler | 3 | 4 (toutes) |
| hauteur d'une chose | 119 à 160 px | 52 px |
| mots sur le premier écran | 75 | 69, prochaines Schichten comprises |

- Rien ne se perd : le détail d'une ligne est dans sa feuille ; « Was das Büro für dich macht », « Nicht gelesen » et « Alles, was über dich läuft » sont fermés tout en bas.
- Vu : 320, 360, 390, 768, 1440 sans débordement ; à 360, la feuille s'ouvre, se ferme au Retour et à Échap, son bouton et celui de la ligne mènent à la Fahrgemeinschaft.
- **Pas vu :** plus de cinq choses à la fois et la ligne « Nicht gelesen » (bancs seulement), un vrai téléphone.
- Même tête : « Ist-Zeit eintragen · 18.12. » ouvre la Schicht de ce jour, saisie ouverte (vu à 360). Le même geste dans « Alles, was über dich läuft » : corrigé dans 9ea24466f19.

## Série large sur la réunion 15ca5eec40d

- 16 parties sur 16, comparées à la base 58e6160136e. Un rouge venait de moi (style en ligne dans Plan.jsx) : corrigé par `c4/ma-plan-px-1223` @ 729fa9a278ca6ce2d01c78d9a0bacfcb4d5edff6, à poser sur `c4/app-gesamt-next-1223`.
- r355 ⑧ ne peut pas tourner ici ; register-spalten ⑦ et namen-releve-1219 : rouges dans la série, verts rejoués seuls. Tous les autres rouges sont dans la base.

## Deux restes de MA-RECETTE (réunion 15ca5eec40d jugée BON)

- `c4/ma-plan-px-1223` @ 1f61ff82422edda3c77fad0e4981759a5c5136bd : « Leistungsnachweise offen » ouvre la Schicht sur son Leistungsnachweis (avant : tout en haut ; vu à 360) ; « Einsatzleitung prüft deine Zeit · seit heute » passe à la ligne au lieu de toucher le bord (vu à 320, 360, 1440).

## Zwilling, trois restes de plus (COORD4, 20:29)

- `c4/h98-ma-reste-1223` @ 624f0cf1932f9c19f166a637bbae4d31534563c0, un commit sur `c4/h98-konto-1223` @ 2d56e6c4e01.
- Ouvert depuis Plan, un geste, puis Retour : on revient au Plan, même semaine, même hauteur. Vu à 360 (Fahrgemeinschaft et Leistungsnachweis).
- **Défaut trouvé en route, dans 2d56e6c4e01 :** après avoir ouvert puis fermé la petite feuille d'une ligne, le bouton de la ligne ouvrait le Plan puis revenait aussitôt à Heute. Corrigé, revu.
- « Mehr dazu » du Leistungsnachweis dit la date du plus ancien (vu : 14.12. pour six ouverts, la ligne nommant le 23.12.).
- Une Schicht demandée une fois ne se rouvre plus à chaque retour sur le Plan.
- **Pas vu :** Stunden et Team après un geste, un vrai téléphone.
- Nouvelle tête de `c4/h98-ma-reste-1223` : 5aa0ee07861ee0d657a9ae7022c95b45f16cec01. En plus :
  - à 360, une conversation ouverte dans Team revient après la feuille, fermée ou après un geste puis Retour ; un seul Retour mène ensuite à la liste ;
  - la ligne garde son délai (« läuft in 12 Tagen ab », « läuft am 01.01. ab ») ; un titre de plus de 44 signes est coupé, jamais le délai ;
  - « Leistungsnachweise offen » ouvre la Schicht sur le Leistungsnachweis.
  - Vu à 360 ; conversation aussi à 1440 ; Stunden après un geste : même mois, même hauteur. **Pas vu :** la ligne du Führerschein (banc seulement), un vrai téléphone.

## La nuit (22:20)

- `c4/h98-ma-nacht-1223` @ ad4a85e5b5ad0542668e0c4c7c8463b6c135a15c, un commit sur `c4/h98-konto-1223` @ 0e4f32a17ac. Pas de clé (défauts).
- Plan sur grand écran, à 01:30, sans choix : la Schicht commencée hier et qui court encore s'ouvre à droite, plus celle de ce soir. Une Schicht qui attend une réponse passe toujours d'abord.
- Heute à 320 : « Fahrgemeinschaft: … fährt » sur deux lignes ne couvre plus la ligne d'après. À 390, même hauteur qu'avant.
- Bancs : 4 rouges sur 255 fichiers, les mêmes sans ce commit (`hint-err-warn-paie` ⑥ deux fois, `ma-optionen-1219` ④, `ma-telefon-netz-zurueck` ② qui vient de mon dossier de travail : React y est chargé deux fois).
- **Pas vu :** un vrai téléphone.

## Deux lignes MANQUE de plus (22:50)

- `c4/h98-ma-nacht-1223` @ 9ea24466f19893830f86d19a9a279b5120e5d1d3 (au-dessus de la nuit ; h98-konto f9fe83f0c0d fusionnée) : « Ist-Zeit eintragen » dans « Alles, was über dich läuft » ouvre la Schicht du 18.12., saisie ouverte ; Retour ramène à Heute. Vu à 360. Sans clé.
- `c4/ma-nummern-1223` @ fda4fdc78b30ba4017c94db5c2893fbd65c756c5, un commit sur `c4/app-gesamt-next-1223` @ 084f3df40cb : chez le Sakra, sous SAP-Nr. et Share-ID vides, « Beide Nummern trägt die Einsatzleitung ein. Brauchst du sie jetzt, frag im Team nach. » Vu à 320 et 1440. Cette ligne n'est pas dans h98 : les cases y montrent encore « — ».
- Bancs : verts, sauf `ma-telefon-netz-zurueck` ② (mon dossier de travail, voir plus haut).

## josan:zwilling_eins_1223 chez le Mitarbeiter (COORD4, 23:07)

- `c4/h98-ma-eins-1223`, sur `c4/h98-konto-1223` @ 9b86b752af5. **A** 1ed1ed639a2b3eb9d0d9a3fe6bcaab1051fb9543 · **B** e215c3ac9990c67030c95a8fd552686bf7534f9c.
- **A :** un papier valable n'est plus « abgelaufen ». La source juge au jour de la Schicht ; la liste du Mitarbeiter, celle du bureau et « Verbunden » le disaient d'aujourd'hui. Reproduit à 360 sur Plan, Stunden et Tank, parti après. Côté bureau : bancs seulement.
- **B :** dès 16 h, « Morgen » est juste sous la Schicht ; « Feierabend » ne descend plus. « Für morgen ist alles bereit. » seulement quand la liste de Heute est lue et vide. Vu à 320, 360 et 1440 (quatre comptes).
- **Pas vu :** la phrase « alles bereit » à l'écran (chaque compte d'essai a encore un point ouvert) ; 390, 768, un vrai téléphone.
- Bancs : un rouge, `terrain-1218` ⑤ (Leitstand.jsx), le même sans ce lot.
- Verdicts de MA-RECETTE : A et B BON, « Für morgen ist alles bereit. » vue à l'écran ; la nuit, « Ist-Zeit » et les nummern BON aussi.

## Le Lohn du Mitarbeiter (314be967fb3, dans h98-konto)

- `c4/h98-ma-lohn-1223` @ 314be967fb390aa0c5672621f529067e56d6a4bc : carte « Lohn » dans « Alles, was über dich läuft », pour son propre compte seulement ; lecture seule, rien n'est calculé. Vu à 320, 360, 768 et 1440. Verdict de MA-RECETTE pas encore là.

## Les rouges confiés à 23:23

- `regles-ecran-app-1219` (stil.css:66) : `c4/h98-ma-schatten-1223` @ 37c909fbfff264b59a6cf92672d6a6470dd2d51c, un commit sur h98-konto bf239b6ab6f. « 2px » dit en rem, même dessin. Vert après ; pas regardé à l'écran.
- `ablaeufe-v2` ① et `audit-schirm-rendu` : déjà verts dans bf239b6ab6f, rien à faire.

## L'ouverture du Plan (24.12., 00:00)

360, page rechargée, processeur ×4. Chaque fichier attend 150 ms ; les réponses du serveur d'essai, elles, n'attendent pas. La vitesse de la machine varie de 40 % d'un quart d'heure à l'autre : seules les mesures alternées se comparent.

| Essai, alterné | Avant | Après | Résultat |
|---|---|---|---|
| Charger `geteilt-ma` avec l'app (mon idée, 24 rechargements de chaque côté) | 3,4 s | 3,4 s | aucun gain, retiré, rien livré |
| `perf:start_lesen_1223` (tête Z4 c2b27bca75d, 20 de chaque côté) | 3,8 s | 3,9 s | aucun gain visible ici |
| Les quatre réglages de build | — | — | **pas mesuré** : mesure retirée, voir dessous |

- **Correction (24.12., 00:10) :** le paquet « avec les quatre réglages » était identique à l'octet au paquet sans : `appBauen` (bank.mjs) efface les variables VITE_ de l'environnement. Le gain annoncé (2,8 à 3,1 s) était faux. À refaire avec des paquets dont les fichiers diffèrent vraiment.
- Les quatre réglages, tous AUS par défaut : `VITE_PERF_CSS_DATEI_1223`, `VITE_PERF_CSS_ENTFALTEN_1223`, `VITE_PERF_MA_LEICHT_1223`, `VITE_PERF_VENDOR_EXPORT_1216`. Pas mesurés un par un.
- Sans attente réseau, machine calme : 2,5 à 2,9 s.
- Environ 2 des 2,9 s sont du calcul du navigateur ; poser la feuille de style de l'app en prend le plus gros morceau d'un seul tenant (0,34 s dans un profil).
- **Pas essayé :** un vrai téléphone, un premier chargement sans rien en mémoire, un vrai réseau vers le vrai serveur.

## Lohn S4 et démarrage (24.12., 02:00)

- S4 : `c4/h98-ma-lohn-s4-1223` @ 342767101efd9a5c071af63bcf80f16001fc2ca0, déjà dans h98-essai-1224.
- Démarrage : `c4/h98-start-1223` @ 9e0b1b6aace768f505901b96325fd3fbe6182877, deux commits sur h98-essai-1224 @ 9ed1a0987f6 : la feuille de l'app en fichier (81ba0db6f8b de Z4) et l'ordre des feuilles (`src/lib/feuillenPlatz1223.js`).
- Défaut corrigé, seulement sous MA_LEICHT : `geteilt-ma*.css` passait avant la feuille de l'app. Material montrait 13 px au lieu de 12 ; Team avait 14 px de marge en trop à 1440.
- Bancs : 160 fichiers, 1657 verts, 1 rouge, le même sur la base : `audit2-f2-kein-nacktes-lazy` ③ (Traeger.jsx, Wirkung.jsx, ville-propagation/ansicht.jsx).
- Mesures et lignes pour la construction : `prets/MA-1-FUER-COORD2-BUILD.md`. Elles remplacent la mesure fausse d'hier.
- Relu : c4/h98-ma-gelesen-1223 @ 0917fea9265, BON (lecture du code et bancs, pas rejoué à l'écran).
- **Piège :** `bank.mjs` efface les variables VITE_ ; `ma-offline.mjs` reconstruit tout paquet qui n'a pas sa carte et ne lit pas build-schalter.json. Toujours regarder les fichiers du paquet avant de comparer.

## « Heute frei » et les autres « 0 » jamais lus (24.12., 05:30)

| Branche | Sha | Base | Contenu |
|---|---|---|---|
| `c4/h98-plan-fehlt-prod-1224` | 46475da8baf351b3b71d6252f9343b277692c6fb | ffbd151726d | plan pas lu, version production |
| `c4/h98-plan-fehlt-1224` | 8826b5b380a3e96be09a42b34141d5afe2aaf187 | 9ed1a0987f6 | la même chose, déjà dans h98-naechste-1224 |
| `c4/h98-ma-gelesen-1224` | 155aaa89cd70d9bcf5ad65b9bdc7081f86ef7679 | h98-naechste-1224 @ 27ec79023e6 | Stunden, Team, documents de la Schicht, entreprise neuve |
| `c4/h98-ma-optionen-1224` | e8cfe59a3b96b7c492513d7b6d934799d3bc9d35 | h98-naechste-1224 @ 27ec79023e6 | garde ma-optionen seule, déjà contenue dans la branche du dessus |

- **À poser par COORD2 :** `20261223561000_plan_da_1224.sql`, avec son inverse. Une lecture qui dit oui ou non : « y a-t-il un plan dans cette maison ? ». Aucun droit changé, aucune donnée touchée, pas de clé. Sans elle, une entreprise neuve lit « nicht geladen » au lieu de « frei ».
- **À ne pas prendre seul :** 171c7bcc1c3 (ma première version de ma-gelesen) faisait tomber Team à l'ouverture d'un fil. Corrigé dans b66c83faa37.
- **Garde ma-optionen :** encore rouge, plus à cause de MaHeute.jsx. Restent sept commits d'App.jsx d'autres fenêtres : 6631d3e9db0, 0a2bcbf77ad, baafecc3901, 37f4f65f55b, 7016a476a5f, 4e27cdbde20, 636ce56336f.
- **Rouges aussi sur la base, sans moi :** dossier-audit-3-hote (deux essais, Datencenter), ressourcen-css ④ (ZentraleBand).
- **Relu :** c4/h98-ma-gelesen-1223 @ 1df828d520f, BON (joué à 320 et 1440).

## Le bureau : « refusé » n'est pas « vide » (24.12., 06:40)

| Branche | Sha | Base | Contenu |
|---|---|---|---|
| `c4/h98-personal-gelesen-1224` | 11b05d9074eef8b09254d75edea10d20f9dac072 | 87c0118d07a | Personal, Stammdaten, Abwesenheiten : déjà réuni dans h98-naechste-1224 @ 4a2312b81c2 |
| `c4/h98-verlauf-frisch-1224` | dceaa54854d4bf5ddae98b4a84b89cf9a16f3c7c | 87c0118d07a | Verlauf : panne dite, deux appareils montrent la même chose |
| `c4/h98-ma-stand-1224` | 23580ae1ba24cbfc1dc2d19fb43d8b15a1822990 | 87c0118d07a | vieille copie : « Alles erledigt · Stand von heute 05:40 » |

- Sans clé, sans migration, droits et paie inchangés.
- Quand un compte n'a pas le droit de lire, le serveur répond « rien » sans erreur. L'écran pose alors une question qui existe déjà (`app_state_lesbar`), seulement si sa source arrive vide. Outil commun : `src/lib/leseAbgelehnt.js`.
- Rouges aussi sur la base, sans moi : dossier-audit-3-1219, s2b-copie-appareil, titel-normal-ma-1222.
- Pas essayé : vraie base, vrai téléphone, un compte dont le droit est vraiment retiré côté serveur (refus simulé dans le navigateur).
