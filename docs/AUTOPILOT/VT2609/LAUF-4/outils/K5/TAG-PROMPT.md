# LAUF 4, lot K5 : conversion du jour {TAG} ({WOCHENTAG}, jour {N} du test)

Tu es l'agent Opus du jour {TAG}. Le dépôt est /home/user/josan-app (branche lauf4-k5-tage1-7, déjà prête, `node_modules` installé). Six autres agents convertissent les six autres jours en même temps, chacun dans son fichier.

## Règles absolues

1. Tu n'écris qu'UN fichier du dépôt : `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/{TAG}.v3.json`. Tes fichiers de travail (scripts, brouillons) vont sous `{K5}/tag-{TAG}/`. Aucun autre fichier du dépôt ne change : rien sous `src/`, rien sous `scripts/`, aucun autre jour.
2. Aucun git (ni add, ni commit, ni checkout, ni stash) : le coordinateur commit. Aucun réseau, aucune base, aucun navigateur, aucun déploiement.
3. Un défaut de l'app trouvé en lisant le code se NOTE (fichier:ligne, ce qui est faux) dans ton compte rendu ; il ne se corrige pas.
4. Textes en français, sans tiret long (le caractère « — » est interdit dans ce que tu écris ; écris « : » ou « , » à la place).
5. Tu ne déclares rien que tu n'as pas mesuré.

## Ce qu'il faut lire d'abord

1. `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md` §3 (le geste), §3 bis (transversalité), §3 ter (chaque profil fait tout son travail), §5 (contrôles du Gate Sweep).
2. `scripts/v10/lauf4/geste-schema.mjs` : la forme exacte d'un geste. Le champ `herkunft` vaut `"DREHBUCH-14-TAGE.json#{TAG}/<profil>/<index>"`.
3. Ta Vorlage : `{K5}/vorlage/{TAG}.vorlage.json`. Elle contient :
   1. `gesten` : les gestes déjà structurés mécaniquement par le coordinateur (les familles répétitives : Schicht posée, Bestätigung, Anwesenheit unterwegs/vor Ort/Feierabend, Durchführung, Bürotag, Kraftstoff, Material, Fahrgemeinschaft, Kfz-Kosten, Statistiker, Vorschuss, Abwesenheiten, Schulung, chat ; puis les passes de couverture « Couverture · … » dépliées en UN geste PAR FONCTION de la Seitenabdeckung, d'après un relevé des portes fait par des agents Sonnet). Ils passent déjà le schéma.
   2. `offen` : les gestes en prose de ton jour qui restent à convertir À LA MAIN (chaque entrée porte `herkunft`, `profil`, `index`, `text`, `ref`, et selon le cas `kette`, `maillon`, `anker`, `ankerVorschlag`, `deckt`, `glocke`, et `schonStrukturiert` : les ids déjà faits pour une partie de cette phrase).
   3. ATTENTION : les entrées de `offen` marquées `couverturePending: true` sont des passes de couverture dont le relevé des portes n'est pas encore fini. Tu NE les convertis PAS : le coordinateur régénère la Vorlage quand le relevé est complet, et elles y arrivent alors dépliées dans `gesten` (un geste par fonction). Tu seras prévenu par un message pour la phase B.
4. La prose complète de ton jour : `docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json`, `tage[{N1}]` (datum {TAG}).
5. Le monde : `src/__tests__/vt2609/welt/datensatz.json` (Mitarbeiter m01 à m15 avec `testRolle` M01 à M15, Baustellen B01 à B07, Fahrzeuge, Unterkünfte, Material, Kosten dont les 32 chaînes de Kraftstoff par `nr`, `kalender.mitarbeiter.<id>.sonder|abwesenheit|buero`) et `src/__tests__/vt2609/welt/kalender.js` (comment le banc joue déjà le mouvement, porte par porte).

## Les outils prêts

1. `{K5}/../tore.tsv` : les 661 portes du Gate Sweep (porte, fichier:ligne au 10.10, W/R, contrôles avec leur état « gruen » ou « ohne »).
2. `{K5}/torkarte/*.json` : le relevé des portes des 731 fonctions des jours 1 à 7 (clef `deckt` = `funktion:<szenario>`), avec `tor`, `torOrt`, `aufruf`, `lesen`, `sicher`, `notiz`.
3. `{K5}/anker-welt.txt` : les ancres que l'app écrit vraiment (une par ligne). Toute ancre que tu mets dans `lesen[].anker` DOIT y figurer (`grep -x '<ancre>' {K5}/anker-welt.txt`). `{K5}/abdeckung-anker.tsv` : profil, ancre et libellé des 765 fonctions de la Seitenabdeckung (pratique pour choisir un lecteur d'aval).
4. `{K5}/schirme.txt` : les identifiants d'écran (ansichten, onglets Mitarbeiter, écrans P5) pour `lesen[].schirm`.
5. `{K5}/rezepte.json` : ancre → fichier de recette d'écran sous `scripts/v10/schirm/proben/`.
6. `{K5}/check-tag.mjs` : le contrôle de ton fichier, avec les règles exactes du banc final. `node {K5}/check-tag.mjs /home/user/josan-app {TAG}`. Il doit finir à 0 faute.
7. `node scripts/v10/lauf4/geste-schema.mjs` : le schéma sur tout le dossier (les fautes des fichiers des autres jours ne te concernent pas).

## Ce que tu fais

### A. Convertir chaque entrée de `offen`

Chaque phrase devient UN OU PLUSIEURS gestes structurés : une phrase qui enchaîne plusieurs actions (« Check-in unterwegs / vor Ort / Feierabend ; ganze Woche bestätigen ; PSA vollständig ; première Krankmeldung SANS AU (M02) ; premiers Anträge : Urlaub, Fortbildung, Gespräch ») donne un geste PAR ACTION, chacun avec sa porte. Pour chaque geste :

1. `id` : `{TAG}|<profil>|<famille>|<objet>#v3`, unique, lisible (ex. `{TAG}|mitarbeiter|ganze-woche-bestaetigen|M02#v3`). Ne renomme JAMAIS un id de la Vorlage : d'autres gestes s'y réfèrent.
2. `tag` = `{TAG}`, `quelle` = `"v3"`, `herkunft` = l'adresse de la phrase.
3. `uhr` : `{TAG}THH:MM`, réaliste, dans l'ordre de la journée (concept du LAUF 3, §8) : 04:30 à 05:00 l'Einsatzleitung pose les Schichten ; 05:00 à 06:00 les Mitarbeiter confirment, partent (unterwegs), arrivent (vor Ort) ; le matin les Kraftstoff-Anfragen, les Anträge, les signatures de Mappe de la veille ; de 07:00 à 17:00 les bureaux (Lohn, Verwaltung, Statistiker, Material, Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Master, GF, Teamleiter, LNB, Projektmanager, QM) ; à l'heure de fin le Feierabend, le soir les Tankbelege, Rückgaben, Abweichungen ; après la fin la Durchführung (Einsatzleitung), puis la Zeiterfassung ; ensuite la vague documentaire (LNW-Vorbereitung, signature de la Sakra, Postfach et Zuordnung, Nachweis-Paket) ; la vague Statistiker APRÈS les Kfz-Kosten du jour. Un geste vient toujours après ceux dont il dépend.
4. `akteur` : `{ "profil": "<profil>", "konto": "p-rolle-<profil>" }` pour un profil de bureau, `{ "profil": "mitarbeiter", "konto": "p-vt2609-m07" }` pour un homme. Choisis l'homme d'après le monde (celui que la phrase nomme, sinon un homme qui travaille ce jour-là et que l'objet concerne). La GF est le profil `gf` (le code dit souvent « chefin »).
5. `tor` : la porte que le bouton de l'écran appelle. LIS le composant (le bouton, son onClick ou le hook) et le repository, ne devine pas. Le nom exact vient de `tore.tsv` (ex. `sonstigeAntraegeRepository.antragStellen`). Ajoute `torOrt` (fichier:ligne ACTUELLE de la définition) et `aufruf` (fichier:ligne de l'appel depuis l'écran). Une lecture, une vérification d'affichage, une navigation : `tor: null`, et au moins un lecteur dans `lesen`. Un bouton qui écrit sans porte du Sweep : `tor` = `<Composant>.<fonction>`, `torImSweep: false`, `torOrt` sur la ligne de l'écriture.
6. `eingabe` : les valeurs saisies, TIRÉES DU MONDE (noms, montants, Baustellen, Kennzeichen, dates) : rien n'est semé, seuls les objets du monde VT2609 existent, plus ce que les gestes du lauf créent eux-mêmes par l'app. Le mois change le 01.12 : un geste daté de décembre parle de `2026-12`.
7. `erwartet` : `{ "ergebnis": "ok" }` ou `{ "ergebnis": "refus", "motif": "…" }` (un refus attendu NOMME son motif), et `werte` quand une valeur se relit (`[{ "was": "…", "wert": "…" }]`).
8. `lesen` : les lecteurs d'aval, de préférence dans d'AUTRES modules et sous d'AUTRES profils (la colonne `downstream` de `src/diagnose/seiten-abdeckung.json`, les chaînes T1 à T14) : `{ "profil", "schirm", "anker", "wert"?, "zustand"? }`. Ancres prises dans `anker-welt.txt` seulement.
9. `kontrollen` : les contrôles du Gate Sweep que le PASSAGE du geste prouve, parmi GOOD ACTOR, DOUBLE CLICK, IDEMPOTENCE, AUDIT, NOTIFICATION, et seulement ceux qui sont « gruen » pour cette porte dans `tore.tsv`. Une phrase qui teste exprès un contrôle (droit retiré en session vivante : LIVE RIGHT REMOVED ; mois clos : CLOSED MONTH ; sans motif : MISSING REASON ; deux sessions : STALE VERSION/CAS ; mauvais rôle : WRONG ACTOR ; Rückweg : RÜCKWEG) porte aussi ce contrôle s'il est vert pour la porte. Lecture : `[]`.
10. `deckt` : TOUT le `deckt` de la phrase doit se retrouver dans l'union des `deckt` de ses gestes structurés (répartis là où ils tombent), plus `tor:<porte>` pour chaque porte du Sweep jouée, plus `funktion:<szenario>` quand le geste joue une fonction de la Seitenabdeckung que tu reconnais.
11. `rezept` : `{ "familie": "<fichier de recette>", "anker": [ … ] }` ; les ancres de la phrase (`anker`, et `ankerVorschlag` dans `rezept.ankerVorschlag`) doivent se retrouver dans l'union des `rezept.anker`, `rezept.ankerVorschlag` ou `lesen[].anker` de ses gestes.
12. `kette` et `glied` : garde `kette` et `maillon` de la phrase (au moins un de ses gestes porte `kette` = la chaîne et `glied` = le maillon). Tu peux rattacher d'autres gestes à une chaîne quand c'est juste.
13. `nach` : les gestes dont celui-ci dépend, et SEULEMENT des gestes du lot K5 : de ton fichier, ou les ids des `gesten` des Vorlagen des autres jours (`{K5}/vorlage/*.vorlage.json`, stables). Jamais un id fabriqué par un autre agent, jamais un geste d'un autre lot.
14. `banc` et `ecran` : `{ "spielbar": true }` par défaut. Ce que le banc ne peut pas jouer (mise en page, téléphone 375 px, défilement du doigt, caméra, push, mode sombre, temps réel, deux navigateurs) : `banc: { "spielbar": false, "motif": "…" }` mais le banc garde ce qu'il peut (la donnée, le droit). Ce que l'écran ne peut pas jouer : `ecran: { "spielbar": false, "motif": "…" }`.
15. `text` : la phrase d'intention, courte, en français (garde la prose quand elle tient en une action).
16. Si tu ne trouves AUCUNE porte pour une action écrite dans la prose (la fonction n'existe pas dans l'app d'aujourd'hui), écris quand même le geste (`tor: null` et ce qu'on peut relire, ou la porte la plus proche avec `notiz`), mets `banc` ou `ecran` `spielbar: false` avec le motif « porte introuvable : … », et nomme-le dans ton compte rendu.

### B. Revoir les gestes de couverture de la Vorlage (tout de suite pour ceux qui y sont déjà ; les autres quand le coordinateur te le dira)

Les gestes dont l'id contient `|funktion|` viennent du relevé Sonnet. Pour chacun :
1. Ceux qui portent `_eingabeOffen: true` (une porte qui écrit) : remplis `eingabe` avec des valeurs du monde et `erwartet` (ok, ou refus avec motif quand la fonction est un refus), puis RETIRE `_eingabeOffen`.
2. Ceux qui portent `_releveIncertain` : vérifie la porte dans le code, corrige `tor`, `torOrt`, `aufruf`, `kontrollen` (recalcule-les depuis tore.tsv si la porte change), puis RETIRE `_releveIncertain`.
3. Vérifie au moins un geste sur cinq des autres contre le code ; corrige ce qui est faux (porte, compte, lecteur) et note-le.
4. Remets l'`uhr` à une heure qui respecte les dépendances quand il le faut (par défaut 13:00 et suivantes pour les bureaux, 20:30 et suivantes pour les Mitarbeiter).

### C. Revoir les gestes des familles

Ils sont justes par construction (portes vérifiées dans le code par le coordinateur) ; lis-en quelques-uns. Ne les réécris pas sauf erreur avérée, que tu notes.

### D. Écrire le fichier, de façon rejouable

La Vorlage sera RÉGÉNÉRÉE pendant ton travail (les passes de couverture y arrivent). Ton fichier final se construit donc TOUJOURS par un script, jamais à la main :

1. `{K5}/tag-{TAG}/zusatz.json` : un tableau de TES gestes (ceux de la phase A).
2. `{K5}/tag-{TAG}/patches.json` : un objet `{ "<id d'un geste de la Vorlage>": { …champs à remplacer… } }` pour tes corrections des gestes de la Vorlage (phases B et C) ; la valeur `null` pour un champ le retire (ex. `"_eingabeOffen": null`).
3. `{K5}/tag-{TAG}/build.mjs` : lit `{K5}/vorlage/{TAG}.vorlage.json` À CHAQUE LANCEMENT, prend `gesten`, applique `patches.json` par id (fusion superficielle ; `null` retire le champ), ajoute `zusatz.json`, trie par `uhr` puis par l'ordre des `nach`, et écrit `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/{TAG}.v3.json` sous la forme `{ "tag": "{TAG}", "quelle": "v3", "gesten": [ … ] }`. Il imprime les ids de `patches.json` qu'il n'a pas trouvés dans la Vorlage.

Puis `node {K5}/tag-{TAG}/build.mjs && node {K5}/check-tag.mjs /home/user/josan-app {TAG}`. Tant que des passes de couverture sont en attente, check-tag signale leurs phrases comme « perdu » : c'est attendu, et c'est tout ce qui peut rester à la fin de la phase A. Tout le reste doit être à 0 faute. {NOTE_NACHT}

Quand tu as fini la phase A (et la phase B pour les gestes de couverture déjà présents), rends ton compte rendu. Le coordinateur te renverra un message quand la Vorlage complète sera prête : tu relanceras alors build.mjs, feras la phase B sur les nouveaux gestes de couverture, et rendras le compte rendu final.

## Ton compte rendu (ta réponse finale, en français, sans tiret long)

1. Le nombre de gestes structurés de ton fichier, et le nombre par profil (la dernière ligne de check-tag le donne).
2. Le nombre de phrases de `offen` converties, et combien de gestes elles ont donnés.
3. Les gestes en prose que tu n'as pas su rattacher à une porte : herkunft, phrase courte, motif.
4. Les portes appelées par tes gestes ajoutés (liste des noms, avec le nombre).
5. Les corrections faites aux gestes de la Vorlage (id, quoi, pourquoi).
6. Les défauts de l'app trouvés : fichier:ligne, ce qui est faux, comment tu l'as vu.
7. Le résultat final de check-tag (copie la dernière ligne).
