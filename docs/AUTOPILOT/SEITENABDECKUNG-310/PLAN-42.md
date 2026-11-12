# PLAN-42 : ce qu'il faut pour que les 42 fonctions rendent PASS

Clause 310 : « le seitenabdeckung doit etre a 100% verifie les ecran manquant et fait tt pour etre a 100% ».
État lu le 01.10.2026 : registre `src/diagnose/seiten-abdeckung.json`, 427 PASS sur 469, 42 sans PASS.
Sources lues : le registre (champs `orakel`, `szenario`, `pdf`), les dernières lignes de chaque ancre dans `docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-<profil>.jsonl`, le tour du jour `tour-a-2026-10-01-15h17.txt`, les journaux de la séquence finale `docs/AUTOPILOT/VT2609/BE-BEFUNDE/schluss-2026-09-25.jsonl` et `schluss-2026-09-26.jsonl`, les sorties par étape `docs/AUTOPILOT/local/schluss/*.json`, le fichier d'état `C:\Users\wilfr\JosanV10\be-backup\SEQUENZ-STAND.json`, `BE-SEMOIRE.json`, `BE-PLAN.json`, `BE-SCHLUSS.md`, les fragments `BE-SCHLUSS.d/*.json`, `offene-anker.json`, les recettes citées et les fichiers de `src/` cités.

Trois faits de contexte, lus, qui changent la lecture des 42.

1. Le profil master n'était pas du tour du jour (dix profils joués). Ses 19 lignes datent du 25.09 (tour ordinaire, 06 h 08) ou des deux séquences finales du 25.09 et du 26.09.
2. La séquence finale (photo A, destructeurs, restauration) a déjà été jouée deux fois, sur le staging seulement. Elle a pris la photo A et la photo A des tables, joué la fenêtre, restauré. Ses échecs sont presque tous des défauts de recette ou de conducteur, nommés fiche par fiche plus bas.
3. Le 30.09 (commit `36258be9`, D5) l'écran du Mitarbeiter a reçu un septième onglet « Heute » en tête du tabbar (`src/legacy/App.jsx` l.17086). Les recettes visent l'onglet par son RANG : `MA_TAB` (`scripts/v10/schirm/proben/_vt2609-frei-gemeinsam.mjs` l.23, `antr: 4`), `MA_TAB_ANTRAEGE = 4` (`_vt2609-antraege-gemeinsam.mjs` l.54), `MA_TAB_PROFIL = 5` (`_rz-fg-gemeinsam.mjs` l.431). Le rang 4 est désormais « Material », le rang 5 « Anträge ». C'est la cause du BLOCKED du semoir `kraftstoff-saat` et de `mitarbeiter-kraftstoff-beleg` aujourd'hui (l'écran cité montre « 📦 MEIN MATERIAL »).

Règle de classement de ce plan. Chaque fonction reçoit UNE famille : le verrou qui reste quand les corrections moins coûteuses sont faites (D, décision, pèse plus que E, fenêtre finale, qui pèse plus que B, application, puis C, précondition, puis A, recette). Les corrections à faire AVANT sont données dans la fiche, sous « préalables ».

## Tableau récapitulatif

| Famille (verrou final) | Nombre | Fonctions |
|---|---|---|
| A. Recette | 4 | mitarbeiter-erstlogin, master-schreibrecht-case, master-schreibrecht-standard, master-mitarbeiter-crud |
| B. Application | 0 en verrou final | deux en préalable : master-backfill-tables, master-baustellen-waisen |
| C. Précondition d'un autre profil | 4 | mitarbeiter-kraftstoff-beleg, kraftstoff-tankbeleg-pruefen, kraftstoff-pruefung-wieder-oeffnen, lnb-tankbeleg |
| D. Décision du pupitre | 3 | mitarbeiter-push, lohn-abschluss-schliessen, master-personalakte-trennen |
| E. Fenêtre finale ou monde à perdre | 31 | master (15) : werksreset, backfill-tables, backup-restaurer, backup-rueckgaengig, backup-mois-reouvert, baustellen-waisen, einladen, rollen-editer, passwort-reset, aktivieren-deaktivieren, compte-supprimer, ma-konto-einladen, sperrregel, speicher-freigeben, mois-reouvrir ; kraftstoff (7) : buchung-zuruecknehmen, lohnabzug-vorschlagen, rueckzahlung-anfordern, rueckzahlung-erledigen, nicht-zurueckgezahlt, rueckzahlung-wieder-oeffnen, zuordnung-auto ; mitarbeiter-sans-fiche, einsatzleiter-cockpit-ist-zeiten, chefin-kosten-zuordnung, teamleiter-praesenz-kontrolle, lohn-abzuege-kraftstoff-decide, verwaltung-sperrregel, material-mitarbeiter-entfernt, statistiker-alle-zuruecksetzen, lnb-rechnung-abgleich |

Corrections préalables, comptées par nature (une même correction sert parfois plusieurs fiches).

| Nature | Nombre de corrections | Fichiers |
|---|---|---|
| Recette ou conducteur | 12 chantiers (étape 1 de l'ordre de jeu) | les trois fichiers d'onglets ci-dessus ; `be/master-1.mjs` ; `be/master-2.mjs` ; `be/master-3.mjs` (trois endroits) ; `be/master-4.mjs` ; `scripts/v10/kampagne/be-schluss.mjs` (deux endroits) ; `be/gf-4.mjs` ; `be/mitarbeiter-1.mjs` ; `be/lnb-3.mjs` ; `be/einsatzleiter-2.mjs` (semoirs be-hub et lnb-boxen, cause à établir) ; table `BE-SEMOIRE.json` |
| Application | 2 (3 si le propriétaire choisit l'invitation sans courriel) | `src/modules/diagnose/components/DiagnoseView.jsx` (backfill en phases), `src/lib/baustelleCascade.js` (orphelins), option `supabase/functions/admin-accounts/index.ts` |

Réponses aux questions sur le master (lecture de `master-1.mjs` à `master-4.mjs` et `_master-gemeinsam.mjs`).

1. Aucune des 19 ne tient à « Demo einschalten ». La lecture `an:false` est le filet du lot (`echteWeltSichern`, master-1.mjs l.778 ; `demoAus`, master-2.mjs l.962) : il lit la classe du bouton 🧪 et constate que la démo globale est ÉTEINTE, donc que l'écran montre le monde réel. `noetig:false` veut dire « rien à éteindre ». C'est une condition remplie, jamais une cause.
2. Six tiennent à l'envoi d'une invitation : master-einladen, master-rollen-editer, master-passwort-reset, master-aktivieren-deaktivieren, master-compte-supprimer, master-ma-konto-einladen.
3. Neuf tiennent à la séquence finale : master-werksreset, master-backfill-tables, master-backup-restaurer, master-backup-rueckgaengig, master-backup-mois-reouvert, master-baustellen-waisen, master-sperrregel, master-speicher-freigeben, master-mois-reouvrir. master-einladen y a aussi sa place (étape 5 de `BE-SCHLUSS.md`).
4. Jouables tout de suite sous master sans rien détruire : master-schreibrecht-case, master-schreibrecht-standard, master-mitarbeiter-crud (branche ordinaire, sur sa propre fiche). Les cinq de la chaîne d'invitation de `master-3.mjs` le deviennent aussi le jour où l'invitation aboutit : elles fabriquent leur propre accès `be-master3-zugang-<jour>@josan-test.invalid` et `master-compte-supprimer` le retire.

## Les fiches

### Mitarbeiter (4)

#### 1. mitarbeiter-kraftstoff-beleg, page 15
1. Raison actuelle (01.10, 13 h 41) : « la grille des Anträge (.antr-btns) n est pas revenue en 20s … l ecran montre : « M01 Jonas Weber … 📦 MEIN MATERIAL » ».
2. Famille : C. Préalable A.
3. Geste exact. A : dans les trois fichiers d'onglets, viser le bouton par son ancre stable `nav.tabbar button[data-anker="ma-tab-antr"]` (et `ma-tab-profil`, `ma-tab-plan`, etc.) au lieu de son rang ; `antraegeGrundriss` et `grundrissWarten` de `be/mitarbeiter-2.mjs` (l.877 à 931) reçoivent l'ancre au lieu de `tabIdx`. C : la chaîne A est prête, `kraftstoff-annehmen` a rendu PASS aujourd'hui (semoir rejoué) ; au tour suivant, le profil mitarbeiter dépose le Tankbeleg sur la carte « BE2609 mitarbeiter-kraftstoff-anfrage · BE-KS1-A-BELEG ».
4. Dépendances : le semoir `kraftstoff-saat` (même défaut d'onglet, BLOCKED aujourd'hui) n'est plus nécessaire tant que la semence A existe ; il le redevient si elle est consommée.
5. Risque pour le monde : nul. Pièce de 0 € sur une semence marquée du lot. Rejouer sur un Beleg non contrôlé ajoute une photo (BE-SEMOIRE.json, « achtung »).

#### 2. mitarbeiter-push, page 20
1. Raison actuelle (01.10) : « la section « 🔔 BENACHRICHTIGUNGEN » n'est pas rendue. Elle est masquée sous vue empruntée … Sections lues : ✍ ». Raison d'avant (25.09) : « État mesuré : kein_schluessel : le build servi par le staging n'embarque AUCUNE clé VITE_VAPID_PUBLIC_KEY ».
2. Famille : D. Préalable A (même défaut d'onglet : `MA_TAB_PROFIL = 5` vise maintenant « Anträge », d'où « Sections lues : ✍ »).
3. Geste exact. A : la correction d'onglet de la fiche 1. D : la paire VAPID. `.env.staging` ne porte toujours pas `VITE_VAPID_PUBLIC_KEY` (lu le 01.10). Geste écrit dans le motif du 25.09 : `node scripts/v10/balayage/push-schluessel-setzen.mjs beide --anwenden`, puis rebâtir et déployer le staging.
4. Dépendances : décision n°31 de la liste du 24.09 (« mitarbeiter-push : geste de le propriétaire (paire VAPID, VITE_VAPID_PUBLIC_KEY dans .env.staging, secrets Supabase, push-dispatch) ») et la « CHAINE PUSH » 2e03a28d (migrations A et B, fonctions notify, push-dispatch, backfill) restée « à faire au créneau ».
5. Risque : le mot « beide » pose les clés en production aussi. C'est la raison pour laquelle c'est une décision.

#### 3. mitarbeiter-erstlogin, page 22
1. Raison actuelle (01.10) : « l'assistant de bienvenue n'est pas monté … il ne s'ouvre que pour une fiche dont `setupOk` est ABSENT … LA CHAÎNE EXISTE ET ELLE APPARTIENT AU PROFIL MASTER (ou chefin), entièrement jouable à l'écran et sans toucher le monde : Stammdaten → la section DEMO-MODUS … « Neuer Mitarbeiter (Einrichtung) » ».
2. Famille : A.
3. Geste exact : porter la chaîne décrite par le motif dans une branche jouée sous master (liste UMSPIELER de `be-lauf.mjs`, comme `material-etiketten-qr-einzel`) : Stammdaten, « Demo-Modus starten », sélecteur du DemoRolePicker, entrée « Neuer Mitarbeiter (Einrichtung) », les deux étapes, « Los geht's! », puis sortie par le « ✕ » de la barre (`demo-exit`), relue. Le mode démo local coupe l'écriture (`setDemo`, `src/lib/storage.js`).
4. Dépendances : aucune. Variante déjà écrite : la fenêtre finale (fragment `mitarbeiter.json`, fiche neuve de m14), qui a rendu BLOCKED le 25 et le 26.09 parce que le retrait de la fiche de m14 n'a pas eu lieu (voir fiche 4).
5. Risque : nul si la sortie du mode démo est relue. Ce n'est pas la démo GLOBALE (`app:demoglobal`), qu'il ne faut pas toucher.

#### 4. mitarbeiter-sans-fiche, page 22
1. Raison actuelle (01.10) : « le compte du joueur EST relié à une fiche Stammdaten … CETTE PRÉCONDITION N'A AUCUNE CHAÎNE D'ÉCRAN … produire l'orphelin exigerait de SUPPRIMER ensuite la fiche d'un compte invité ».
2. Famille : E (fenêtre finale, chaîne m14 du fragment `mitarbeiter.json`). Préalable A.
3. Geste exact. Dans la fenêtre du 26.09, l'étape `master-mitarbeiter-crud` (retirer la fiche de m14) a rendu BLOCKED : « la colonne « Konto » ne relie cette fiche a aucun compte » ; sortie `docs/AUTOPILOT/local/schluss/07-master-master-mitarbeiter-crud.json` : ligne « M14 Stefan Huber », `mail: ""`, `konto.da: false`. A : dans `be/master-3.mjs`, `schlussZeilen` (l.2953) attend seulement des lignes ; il faut attendre aussi que la liste des comptes soit chargée (une ligne au moins avec `konto.da`) et écrire dans `lu` l'état de la colonne Konto de m03 à m15. Puis choisir pour `JOSAN_BE_SCHLUSS_SPIELER` un joueur dont la fiche est reliée. Non lu : si les quinze fiches sont reliées par `mitarbeiter_id` (aucune adresse) ; à vérifier sous master à l'écran Stammdaten, en lecture.
4. Dépendances : la même étape porte erstlogin (variante fenêtre) et material-mitarbeiter-entfernt.
5. Risque : retirer puis rendre la fiche d'un joueur de la campagne ; la photo A le rend. Fenêtre seulement.

### Einsatzleiter (1)

#### 5. einsatzleiter-cockpit-ist-zeiten, page 25
1. Raison actuelle (01.10) : « DECISION DU PUPITRE n°1 … la porte de retour d une Ist-Zeit confirmee n existe pas pour l Einsatzleitung … aucune entree de `state:ist` n est au statut « offen » ».
2. Famille : E (le fragment `einsatzleiter.json` dit « la décision n°1 tombe dans la fenêtre : la restauration de la photo A est le retour »). Préalable A.
3. Geste exact. Dans la fenêtre du 26.09, la semence `mitarbeiter-ist-zeit` a rendu PASS (sortie `38-mitarbeiter-mitarbeiter-ist-zeit.json`) mais la ligne relue dit « Ist: 08:00 [tiret] 13:43 · bestätigt DIFFERENZ +0:45 » : l'Ist est entré CONFIRMÉ, pas « offen », et le Cockpit n'a rien montré. C'est un faux vert de la semence. A dans `be/mitarbeiter-1.mjs`, `istOffenSaeen` (l.985 à 1072) : choisir un écart plus grand que la tolérance réellement appliquée et exiger, avant PASS, que la ligne ne dise pas « bestätigt » (ou le toast « Einsatzleitung prüft »). Cause non établie de l'« ok » : la tolérance du staging (`stammdaten.istToleranz`, App.jsx l.17557, valeur non lue) ou la règle de pause qui réduit le net (`netMinutes`, `src/lib/lohn.js`, non lu en détail).
4. Dépendances : fenêtre ouverte, mois 2026-10 ouvert.
5. Risque : une Ist-Zeit et sa confirmation sur une Schicht de M01 de la campagne ; rendues par la photo A.

### GF (1)

#### 6. chefin-kosten-zuordnung, page 50
1. Raison actuelle (01.10) : « aucune categorie de l inventaire n est a la fois au standard ET vide sur l annee … la Rentabilität de chantiers de la campagne changerait le temps de la mesure ».
2. Famille : E. Préalable A.
3. Geste exact. Dans la fenêtre du 26.09, la même raison est revenue (sortie `12-gf-chefin-kosten-zuordnung.json`) : les onze catégories lues portent toutes `eigene_regel: true`. Or la branche de fenêtre de `be/gf-4.mjs` (l.1008 à 1012) exige `!z.eigene_regel` : elle ne peut jamais choisir. A : dans la fenêtre, lever ce filtre (la restauration rend `state:statistik`), ou vérifier d'abord ce que lit `eigene_regel` (onze sur onze est suspect d'une lecture fausse). La partie B (« Vorschlag annehmen », l.1515 et suivantes) n'est atteinte qu'après la partie A.
4. Dépendances : fenêtre ouverte.
5. Risque : la Rentabilität des chantiers bouge pendant la mesure ; rendue par la photo A.

### Teamleiter (1)

#### 7. teamleiter-praesenz-kontrolle, page 59
1. Raison actuelle (01.10) : « aucune carte de Präsenz-Kontrolle semee par ce lot : jouer la fonction ecrirait une presence, une Ist-Zeit et une cloture sur une Schicht de la campagne ».
2. Famille : E. Préalable : diagnostic du FAIL de fenêtre.
3. Geste exact. Le 25.09 dans la fenêtre : FAIL « apres le rechargement, l Ist de « M01 Jonas Weber » se lit comme un tiret et non 08:00 à 16:30 » (lu : carte close « ABGESCHLOSSEN », `ist` vide). Le 26.09 : non joué (écran INDECIS après 311 s). Cause non établie. Hypothèse lue dans `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx` l.428 à 440 : `istSetzen` écrit `{ ...ist, [pk]: … }` avec le `ist` du rendu ; deux blur rapprochés (von puis bis) font écrire le second sur un `ist` périmé. Si c'est cela, c'est B (passer par un updater ou relire avant d'écrire). Sinon A (la recette doit attendre la relecture de « von » avant de poser « bis »). À trancher par la relecture de `lu` du 25.09 dans `BEWEIS-BE-teamleiter.jsonl` et un banc sur `istSetzen`.
4. Dépendances : préchauffage du conducteur (note du conducteur), Kasten BE-EL2 du moyeu.
5. Risque : présence, Ist et clôture sur le Probekasten BE-EL2 où sont planifiés M01 à M05 ; la clôture va « in den Lohn ». Fenêtre seulement.

### Lohn (2)

#### 8. lohn-abzuege-kraftstoff-decide, page 76
1. Raison actuelle (01.10) : « les 6 retenue(s) de la section sont deja tranchees … aucune proposition « vorgeschlagen » a decider. A jouer d abord : kraftstoff-lohnabzug-vorschlagen ».
2. Famille : E (chaîne S, fenêtre).
3. Geste exact : jouer la chaîne S de la fenêtre jusqu'à `kraftstoff-lohnabzug-vorschlagen` (fiche 18), puis cette ancre (fragment `lohn.json`, rang 20).
4. Dépendances : toute la chaîne S, donc le semoir be-hub (Probekasten du vendredi) et l'étape `mitarbeiter-kraftstoff-anfrage` de fenêtre, INDECIS le 25 et le 26.09.
5. Risque : une retenue sur le salaire de M01 ; `lohn-abzuege-kraftstoff-storno` la reprend dans le même lauf, la photo A rend le reste.

#### 9. lohn-abschluss-schliessen, page 76
1. Raison actuelle (01.10) : « aucun mois ouvert n est PRET … 2026-10 : 4 point(s) ouvert(s) … ET MEME UN MOIS PRET NE SERAIT PAS FERME PAR CETTE ANCRE ». Dans la fenêtre du 26.09 : « 2026-10=174 point(s) ouvert(s) … PRECONDITION NON FABRICABLE PAR UNE RECETTE ».
2. Famille : D.
3. Geste exact : il faut un mois « bereit » (tous les points « in Ordnung »). Le fragment `lohn.json` l'attend BLOCKED. Trois voies, à décider (question 3 de l'ordre de jeu).
4. Dépendances : selon la voie.
5. Risque : fermer archive « endgueltig » les livres du mois avec numéros de registre ; dans la fenêtre, `lohn-abschluss-erzwungen` le fait déjà et la photo A le rend.

### Verwaltung (1)

#### 10. verwaltung-sperrregel, page 81
1. Raison actuelle (01.10) : « PREMIER TEMPS JOUE, SECOND TEMPS REFUSE … le reglage est UNIQUE pour toute la maison … PRECONDITION NOMMEE : la SEQUENCE FINALE ».
2. Famille : E. Préalable A (conducteur).
3. Geste exact : l'étape 3 de la fenêtre. Elle n'a jamais été jouée : INDECIS après 311 s le 25 et le 26.09. Correction du conducteur (note du conducteur).
4. Dépendances : master-sperrregel juste avant (fiche 36).
5. Risque : régime strict pour toute la maison pendant une à trois minutes, cloches « nicht_planbar » ; rendus par la photo A.

### Material (1)

#### 11. material-mitarbeiter-entfernt, page 107
1. Raison actuelle (01.10) : « aucune position de « RÜCKGABEN OFFEN » ne porte la pastille ROUGE « 🚪 Empfänger entfernt » … La fonction se joue dans la SEQUENCE FINALE ».
2. Famille : E. Préalable A.
3. Geste exact. Fenêtre du 26.09 : premier temps joué (Ausgabe « BE-MAT4 Verlustprobe » au nom de M14), second temps BLOCKED « sans le badge rouge … le retrait de « M14 Stefan Huber » … n a peut-etre pas eu lieu ». Il n'a pas eu lieu : c'est le BLOCKED de la fiche 4. Même correction (attente de la colonne Konto, choix d'un joueur relié). Quand le retrait a lieu, si le badge manque encore, c'est la cascade `materialRepository.mitarbeiterEntfernt` (motif : `verwaltung/repository.js` l.1066-1072) qu'il faut lire.
4. Dépendances : fiche 4.
5. Risque : retrait de la fiche d'un joueur ; rendu par la photo A.

### Statistiker (1)

#### 12. statistiker-alle-zuruecksetzen, page 152
1. Raison actuelle (01.10) : « « ↩ Alle Zuordnungen zurücksetzen » emporterait les 28 decision(s) … dont 27 appartiennent au monde VT2609 … le geste est GLOBAL ».
2. Famille : E. Préalable A (conducteur). Option D.
3. Geste exact : le fragment `statistiker.json`. Jamais joué : INDECIS le 25 et le 26.09. Correction du conducteur (note du conducteur). Option D écrite par la recette elle-même : un « Auswahl zurücksetzen » sur les cases à cocher rendrait la fonction jouable hors fenêtre, sur les seules positions « BE-ST1 ».
4. Dépendances : fenêtre.
5. Risque : 27 décisions de la campagne perdent auteur et date si la repose échoue ; mémoire `un-pass-qui-commente-le-desastre` : « Reparer une ancre pour la rendre verte peut armer une bombe qui dormait ». Fenêtre seulement, et le PASS doit dépendre de la relecture.

### LN-Management (2)

#### 13. lnb-rechnung-abgleich, page 170
1. Raison actuelle (01.10) : « aucun Kasten marque « BE-EL2 » n est offert a l onglet Rechnungen … la seule porte qui ecrit « state:rechnreg » est le televersement du Rechnungsausgang … elle REMPLACE le registre entier ».
2. Famille : E. Préalables A (deux).
3. Geste exact. Premier préalable : la box « BE-EL2 LNB-Rechnung <jour> » du semoir `lnb-boxen`, FAIL aujourd'hui : « le champ « Baustellen-Name » du Kasten neuf a disparu avant d etre ecrit » (`be/einsatzleiter-2.mjs` l.2077, `beKastenPosieren`). Le sélecteur `input.k2-name` existe toujours (`App.jsx` l.8062, désormais un `StabilesFeld`) : cause non établie, à lire par un rejeu seul du semoir au poste libre. Second préalable : dans la fenêtre du 25 et du 26.09, FAIL « le Rechnungsausgang televerse ne se relit pas avec 10 lignes … la porte a repondu « Register geladen: 2 Rechnungen (vorher 8) » ». Le fichier construit n'a porté que les deux lignes du lot. A dans `be/lnb-3.mjs` (lecture de la prop `rechnreg` vers l.2030, `registerDateiBauen` l.2068) : refuser de téléverser si le nombre de lignes lues n'est pas celui de l'écran (« vorher 8 »), et relire le fichier construit avant de le présenter.
4. Dépendances : semoir lnb-boxen (son retrait attend ce consommateur).
5. Risque : le 25 et le 26.09 le registre de la campagne a été remplacé par deux lignes pendant la fenêtre ; la photo A l'a rendu. Ne jamais téléverser hors fenêtre.

#### 14. lnb-tankbeleg, page 170
1. Raison actuelle (01.10, FAIL) : « mode « Leistungszeitraum » … la porte a repondu « Tankbeleg per Zeitraum → 43 Baustellen ✓ » apres 12.6 s, mais l ecran ne relit pas le fait 90 s apres ».
2. Famille : C. Préalable A.
3. Geste exact. A dans le lot lnb qui porte l'ancre (fiche `lnb-3.mjs`, branche « Leistungszeitraum ») : le formulaire est laissé sur « Mo 05.10.26 » à « So 11.10.26 », d'où 43 chantiers de la campagne. Choisir une période qui ne couvre que la box du lot, puis relire. C : « ✓ freigeben » et « ✕ verwerfen » existent maintenant à l'écran (`src/modules/ln/components/LnManagementView.jsx` l.1606 à 1609, sous `b.vorschlagOffen`) ; la proposition machine naît de `belegAutoZuordnen`, appelée par `belegPruefen` (`src/modules/kraftstoff/repository.js` l.1469 à 1526), c'est-à-dire par `kraftstoff-tankbeleg-pruefen`. Le profil kraftstoff joue après lnb : cette ancre se joue au tour qui suit le PASS de la fiche 16. Ajouter la paire `kraftstoff:kraftstoff-tankbeleg-pruefen` vers `lnb:lnb-tankbeleg` dans `BE-SEMOIRE.json`.
4. Dépendances : fiches 1 et 16.
5. Risque : aujourd'hui le reçu de 0,07 € a été réparti sur 43 chantiers de la campagne puis repris (« aufgeraeumt : rerattachee au Kasten d essai, puis 🗑 du dossier confirme »). La correction de période supprime ce passage.

### Kraftstoff (9)

#### 15. kraftstoff-tankbeleg-pruefen, page 124
1. Raison actuelle (01.10) : « aucun Tankbeleg de la chaine « BE2609 mitarbeiter-kraftstoff-anfrage · BE-KS1-A-BELEG » a controler … (3) le Tankbeleg depose par l ancre « mitarbeiter-kraftstoff-beleg » … arrive donc au tour qui SUIT (2) ».
2. Famille : C.
3. Geste exact : après la fiche 1 (même tour, le profil mitarbeiter joue avant kraftstoff).
4. Dépendances : correction d'onglet de la fiche 1.
5. Risque : nul, Beleg de 0 € de la chaîne A. Non lu : sur quelle Schicht porte la semence A (la proposition machine se rattache à son chantier).

#### 16. kraftstoff-pruefung-wieder-oeffnen, page 124
1. Raison actuelle : la même que la fiche 15.
2. Famille : C.
3. Geste exact : même tour que la fiche 15, juste après elle.
4. Dépendances : fiches 1 et 15.
5. Risque : nul.

#### 17. kraftstoff-buchung-zuruecknehmen, page 126
1. Raison actuelle (01.10) : « aucune dette « ✗ Fehlendes Geld gebucht » PORTANT LA MARQUE « BE-KS1 » ou « BE-KS2 » a reprendre … Ce lot ne la fabrique plus ».
2. Famille : E (chaîne S, rang 23 du fragment `kraftstoff.json`).
3. Geste exact : la chaîne S entière dans la fenêtre. Le 25 et le 26.09 elle n'a jamais démarré : l'étape `mitarbeiter-kraftstoff-anfrage` (semence S sous m01) INDECIS, puis `kraftstoff-annehmen` BLOCKED (25.09 : « le carnet … ne porte pas de semence deposee ») ou INDECIS (26.09), et toutes les suivantes « la chaine S n est pas encore liberee dans cette fenetre ».
4. Dépendances : correction d'onglet (la semence S passe par l'onglet Anträge sous m01), préchauffage du conducteur (note du conducteur), semoir be-hub (FAIL aujourd'hui : « l onglet Unterkünfte ne rend ni carte (.uk-karte) ni etat vide (.uk-empty) en 25 s » ; les classes existent encore dans `src/modules/unterkunft/components/*` : cause non établie).
5. Risque : décision n°10 du 24.09, « un Vorschuss RÉEL à m01 + retenue proposée » ; rendu par la photo A.

#### 18. kraftstoff-lohnabzug-vorschlagen, page 126
1. Raison actuelle : « aucune dette fabricable par ce lot … une proposition de retenue s y deposerait dans la file de la Lohnbuchhaltung ».
2. Famille : E (chaîne S).
3. Geste exact : rang 22 de la chaîne S, sur la dette S elle-même.
4. Dépendances : fiche 17.
5. Risque : proposition de retenue sur le salaire de M01 ; rendue par la photo A.

#### 19. kraftstoff-rueckzahlung-anfordern, page 127
1. Raison actuelle : « aucun cas reconnu DE LA CHAINE « BE-KS1-S » … un cas nait d une Schicht Storniert / Ausfallschicht … le profil kraftstoff n a le Wochenplan qu en LECTURE ».
2. Famille : E (chaîne S).
3. Geste exact : après `einsatzleiter-plan-jour-desactiver` (le vendredi du Probekasten désactivé) dans la fenêtre.
4. Dépendances : fiche 17.
5. Risque : créance contre M01 ; rendue par la photo A.

#### 20. kraftstoff-rueckzahlung-erledigen, page 127
1. Raison actuelle : « aucune creance ouverte DE LA CHAINE « BE-KS1-S » ».
2. Famille : E (chaîne S). 3. Geste : rang suivant de la chaîne. 4. Dépendances : fiche 19. 5. Risque : cloche « Rückzahlung verbucht » à M01 ; rendue par la photo A.

#### 21. kraftstoff-nicht-zurueckgezahlt, page 128
1. Raison actuelle : « aucune creance ouverte DE LA CHAINE « BE-KS1-S » … Ce geste NE FABRIQUE PAS sa creance ».
2. Famille : E (chaîne S). 3. Geste : après `rueckzahlung-wieder-oeffnen` qui, dans la fenêtre, laisse la quittance rouverte. 4. Dépendances : fiche 22. 5. Risque : dette au compte carburant de M01 ; rendue par la photo A.

#### 22. kraftstoff-rueckzahlung-wieder-oeffnen, page 128
1. Raison actuelle : « aucune quittance rouvrable ET reclosable a l identique … Ce qui manque : une Rückzahlung deja soldee ».
2. Famille : E (chaîne S). 3. Geste : après la fiche 20. 4. Dépendances : fiche 20. 5. Risque : rendu par la photo A.

#### 23. kraftstoff-zuordnung-auto, page 129
1. Raison actuelle : « aucune carte au statut « auto » (pastille bleue) : la section … n existe que si un Tankbeleg se rattache par la Schicht du Mitarbeiter mit Auto ».
2. Famille : E (chaîne S : la carte auto du Beleg S). 3. Geste : « ✓ Vorschlag übernehmen » sur la seule carte auto de m01 sur le Probekasten, jamais le bouton de masse. 4. Dépendances : fiche 17. 5. Risque : rendu par la photo A.

### Master (19)

#### 24. master-werksreset, page 181
1. Raison actuelle (26.09, fenêtre, FAIL) : « la sortie d usine est partie : apres la sortie d usine, le Verlauf porte 2 ligne(s) « werksreset » : le journal neuf ne porte que son acte fondateur, une seule ». Le toast disait « Werksreset ausgeführt ✓ ».
2. Famille : E. Préalable A.
3. Geste exact. L'application écrit DEUX lignes qui contiennent « werksreset » : l'événement (`domaene: "system"`, `src/modules/demo/global.js` l.725) et la trace de sa cloche à la chefin (`typ: "werksreset"`, l.735), dont les `details` nomment le type. C'est la même cause que celle déjà corrigée le 25.09 pour `backup_wiederhergestellt` (`_master-gemeinsam.mjs` l.321 à 345). A dans `be/master-1.mjs` : `werksresetZaehlen` (l.1093) passe `{ bereich: "system" }` à `codeZaehlen`, et le second temps compte la photo de la même façon : `logZaehlen(keysA, "werksreset", { bereich: "system" })` (l.1219). Les deux côtés de la soustraction se prennent de la même manière.
4. Dépendances : fenêtre ; dernier destructeur.
5. Risque : vide le magasin ; la photo A le rend. Les tables restent inchangées sur le staging (immuabilité de `ma_konto_bewegungen`, `BE-SCHLUSS.md`) et la photo A des tables couvre le jour où elles bougeraient.

#### 25. master-backfill-tables, page 182
1. Raison actuelle (25.09 hors fenêtre) : « l Edge Function « backfill » ne fait pas que des upserts : elle SUPPRIME … Le geste complet ne se joue que dans la sequence finale ». Dans la fenêtre : 25.09 « « {"code":"IDLE_TIMEOUT","message":"Request idle timeout limit (150s) reached"} » », 26.09 « WORKER_RESOURCE_LIMIT ». Les tables ont bougé (1 284 vers 4 077 lignes) puis ont été rendues par la photo A des tables.
2. Famille : E. Préalable B.
3. Geste exact. B dans `src/modules/diagnose/components/DiagnoseView.jsx`, `backfillStarten` (l.475 à 482) : l'écran appelle `backfill` en une fois avec `{ phase: "alle" }`. La fonction sait jouer six phases séparées (`supabase/functions/backfill/index.ts` l.103 à 110). Appeler les phases 1 à 6 l'une après l'autre, cumuler les compteurs, afficher la ligne « ✓ » à la fin. Prix : une fonction d'écran et son banc, une bascule staging et production. La recette (`be/master-1.mjs` l.2128) juge déjà sur la ligne de compteurs.
4. Dépendances : fenêtre, photo A des tables.
5. Risque : supprime des `schichten` et des `zuweisungen` ; staging seulement, rendu par la photo A des tables.

#### 26. master-backup-restaurer, page 184
1. Raison actuelle (26.09, FAIL) : « le point de retour n est pas celui de ce geste : la ligne ↩ est identique a celle d avant le geste ». Ce même 26.09, les deux passages réguliers ont rendu PASS (04 h 19 et 04 h 23). Le FAIL est celui de la passe de RÉPARATION jouée après le retour manqué, et il a écrasé les deux PASS au registre.
2. Famille : E. Préalable A.
3. Geste exact. Lu dans le registre : `zeile_vorher` et `zeile_nachher` valent toutes deux « ↩ Stand vor letzter Wiederherstellung: 10:01 ». Chaque `be-lauf` remet l'horloge de la page à 10:00 ; deux restaurations dans deux laufs différents donnent la même minute affichée. A en deux endroits : `rueckwegFrisch` (`be/master-2.mjs` l.1128) ne doit plus conclure sur l'égalité du texte quand l'horloge a redémarré (comparer avec l'instant écrit au fichier d'état, ou faire avancer `--uhr` d'une étape à l'autre) ; et `be-schluss.mjs` joue la passe de réparation sans l'inscrire au registre de la fonction (elle répare, elle ne prouve pas).
4. Dépendances : fenêtre.
5. Risque : c'est la réparation de la maison ; aucun.

#### 27. master-backup-rueckgaengig, page 184
1. Raison actuelle (26.09, FAIL) : « la carte 💾 affiche une ligne « ↩ Stand vor letzter Wiederherstellung » mais n offre aucun bouton pour y revenir ».
2. Famille : E. Préalable A.
3. Geste exact. Lu : `werkzeuge` ne porte que deux outils, la carte relue ensuite porte la ligne ↩. Dans l'application les deux naissent du même `vorWh` (DiagnoseView.jsx l.1193 et l.1226), chargé par un effet asynchrone (l.258). La recette lit la barre d'outils une fois, AVANT que `sicherungKarteLesen` (qui attend 1,5 s au moins) n'ait laissé l'effet se poser. A dans `be/master-2.mjs` (l.2090 et suivantes) : lire la carte d'abord, puis la barre, ou attendre la barre comme la carte. Même ordre à corriger dans `master-backup-mois-reouvert` (l.2266).
4. Dépendances : fiche 26 (deux restaurations PASS dans la même fenêtre).
5. Risque : réécrit la maison une seconde fois ; la règle C de `BE-SCHLUSS.md` ramène à une maison déjà rendue à A.

#### 28. master-backup-mois-reouvert, page 185
1. Raison actuelle (26.09, fenêtre) : « le bouton « ↶ Stand vor Monats-Wiedereröffnung wiederherstellen » n est pas sur la carte 💾 ».
2. Famille : E. Préalable A (fiche 41).
3. Geste exact : le bouton n'existe qu'après une réouverture réussie de septembre ; elle a échoué (fiche 41). Corriger la fiche 41, puis cette étape suit.
4. Dépendances : fiche 41, photo A.
5. Risque : restauration complète à l'instant de la réouverture ; la photo A répare derrière.

#### 29. master-baustellen-waisen, page 185
1. Raison actuelle (26.09, fenêtre, FAIL) : « le nettoyage a ete confirme mais un second balayage retrouve des chantiers orphelins (« 25 Baustellen werden vollständig bereinigt ») ». Le 25.09 : 15 après nettoyage. Le toast disait « ✓ 16 verwaiste Baustellen vollständig bereinigt ».
2. Famille : E. Préalable B.
3. Geste exact. B dans `src/lib/baustelleCascade.js`, `verwaisteBaustellenFinden` (l.1700) et `verwaisteBaustellendatenBereinigen` (l.1713) : les deux ramassent tout champ `baustelle` dans `BACKUP_KEYS`, qui contient `state:eventlog` et `state:eventlog_archiv` (`src/lib/backup.js` l.97 et l.304). Hypothèse forte, non vérifiée au navigateur : les traces du Verlauf (et celles que le nettoyage écrit lui-même) nomment les chantiers retirés, et le second balayage les retrouve, en minuscules et en majuscules (la liste lue porte « be-el1 probebaustelle » et « BE-EL1 Probebaustelle »). Correction : écarter du ramassage les magasins de traces (journal, archive, audit des remises à zéro) et comparer par `norm()`. Prix : deux fonctions et un banc, bascule staging et production. Bénéfice en production aussi : le geste ne propose plus de « nettoyer » des noms qui ne vivent que dans le journal.
4. Dépendances : fenêtre (le nettoyage touche aussi « auch alte, echte Baustellen »).
5. Risque : efface Fuhrpark, Material, Kosten, Kraftstoff, Dateien des chantiers listés ; rendu par la photo A.

#### 30. master-einladen, page 186
1. Raison actuelle (25.09) : « inviter fait sortir un e-mail de la maison vers une adresse reelle, cree un compte permanent … Le geste complet est ecrit et s arme par JOSAN_BE_EINLADEN=1 avec JOSAN_BE_EINLADEN_EMAIL ». Fenêtre du 26.09 : « variable(s) du pupitre absente(s) : JOSAN_BE_EINLADEN_EMAIL (decision de le propriétaire) : etape non jouee ».
2. Famille : E (invitation hors de la maison).
3. Geste exact : selon la réponse à la question 1 de l'ordre de jeu.
4. Dépendances : décision.
5. Risque : un compte de plus dans l'Auth du staging ; `profiles` est rendu ligne à ligne par la photo A des tables mais une ligne née pendant la fenêtre RESTE (`BE-SCHLUSS.md`, « La table profiles est rendue ligne à ligne »).

#### 31. master-rollen-editer, page 186
1. Raison actuelle (25.09) : « l invitation n a pas abouti : aucune ligne « be-master3-zugang-2026-10-07@josan-test.invalid » dans la table apres 60 s : l ecran a dit : ["Datei ist kein gültiges JSON.","Error sending invite email"] ». Le premier toast vient de la branche de refus de `master-backup-restaurer`, jouée avant sur la même page.
2. Famille : E (invitation).
3. Geste exact : `eigenerZugangSichern` (`be/master-3.mjs` l.823) invite à chaque tour ordinaire, sans armement. « Error sending invite email » est le message de Supabase Auth quand l'envoi du courriel échoue (`admin.auth.admin.inviteUserByEmail`, `supabase/functions/admin-accounts/index.ts` l.101, qui renvoie `invErr.message`). Ce n'est pas la recette : l'adresse `.invalid` est faite pour ne jamais être livrée. Non lu : si le projet staging a un SMTP personnalisé (`supabase/SMTP-BREVO.md` décrit le montage, pas l'état du staging). Où lire la cause exacte : Supabase, projet staging, Logs › Auth. Sans SMTP personnalisé, le service interne n'envoie qu'aux membres du projet (SMTP-BREVO.md) ; avec Brevo, une adresse `.invalid` est refusée ou rebondit. Dans les deux cas la recette ne peut pas réussir telle quelle.
4. Dépendances : question 1.
5. Risque : un accès d'essai, retiré ensuite par la fiche 34.

#### 32. master-passwort-reset, page 187
1. Raison actuelle (25.09) : « l invitation n a pas abouti … Error sending invite email ».
2. Famille : E (invitation). 3. Geste : celui de la fiche 31. 4. Dépendances : fiche 31. 5. Risque : coupe l'accès d'essai seulement (jamais un compte de la campagne).

#### 33. master-aktivieren-deaktivieren, page 187
1. Raison actuelle : la même. 2. Famille : E (invitation). 3. Geste : fiche 31. 4. Dépendances : fiche 31. 5. Risque : cloche « Dein Zugang wurde deaktiviert » à l'accès d'essai seulement.

#### 34. master-compte-supprimer, page 187
1. Raison actuelle : la même. 2. Famille : E (invitation ; suppression d'un compte, mais du compte d'essai). 3. Geste : fiche 31, puis suppression de l'accès d'essai. 4. Dépendances : fiche 31. 5. Risque : aucun pour la campagne ; c'est elle qui nettoie les fiches 31 à 33.

#### 35. master-ma-konto-einladen, page 187
1. Raison actuelle (25.09) : « l invitation n aboutit pas : la colonne « Konto » ne passe pas au statut d un compte existant. L ecran a dit : ["Error sending invite email"] … La fiche de test a ete retiree ».
2. Famille : E (invitation). 3. Geste : celui de la fiche 31, sur la fiche « BE-M3 Konto <jour> » du lot. 4. Dépendances : fiche 31. 5. Risque : un compte Mitarbeiter d'essai lié à une fiche d'essai, retirés par la recette (« le compte ET la fiche … RELUS comme retires »).

#### 36. master-sperrregel, page 188
1. Raison actuelle (26.09, fenêtre, FAIL) : « le journal ne gagne que 0 ligne(s) « dokumentregel_geaendert » au lieu de 2 (0 avant, 0 apres, archive depliee : le compte est entier) … Le regime d origine, lui, a bien ete retabli et relu a l ecran ». Même FAIL le 25.09.
2. Famille : E. Préalable A (hypothèse) ou B.
3. Geste exact. L'application écrit bien la ligne (`dokumentRegelSetzen`, `src/modules/verwaltung/repository.js` l.3311), mais APRÈS l'écriture des Stammdaten, la lecture de toute la maison, une cloche par homme bloqué et le retrait des cloches (l.3247 à 3310). La radio est relue tout de suite (`setStammdaten`), puis `verlaufZaehlen` (`be/master-3.mjs` l.605) accepte deux relevés égaux à 700 ms : il peut lire 0 avant que la ligne n'arrive. A : attendre le FAIT (le compte qui monte de 2, borné à 240 s), comme pour les autres comptes du lot. Si la ligne n'arrive toujours pas après cette attente, c'est B (une trace perdue par `spure`, l.44, qui avale l'erreur). Vérification possible sans fenêtre : voir fiche 39.
4. Dépendances : fenêtre (étape 2).
5. Risque : régime strict pour toute la maison pendant la mesure ; rendu par la photo A.

#### 37. master-schreibrecht-case, page 188
1. Raison actuelle (25.09) : « aucune ligne de la matrice ne porte la signature exigee (Administrator / Geschäftsführung / Teamleiter, les trois fermees, aucune surcharge, « Fahrgemeinschaft » libre) … Lignes deja surchargees : ["Material","Bestätigungen (stellvertretend)","Kraftstoff","Kosten-Zuordnung","Lohnabzüge"] ».
2. Famille : A.
3. Geste exact. Lu dans `src/lib/roles.js` : `berichte_lesen` a pour standard master, chefin, teamleiter (l.1315), et `unentziehbar` ferme exactement ces trois (l.1624, `DARF_RECHTE_AENDERN` l.1539) ; elle n'est pas dans la liste des lignes surchargées. Elle devrait donc porter la signature. Cause non établie : `lu` ne garde que `zeilen: 38`. A dans `be/master-3.mjs`, `matrixZielWaehlen` (l.1166) : écrire dans `lu` la ligne `berichte_lesen` telle que lue (rôles cochés, fermés, bouton Standard) et chercher la ligne par son libellé « Berichte lesen » plutôt que par l'index 21. Puis rejouer en tour ordinaire.
4. Dépendances : aucune.
5. Risque : la matrice repart comme trouvée ; restent trois cloches (« Schreibrecht entzogen » chez le profil Fahrgemeinschaft, deux « wichtig » à master et chefin), écrites dans `lu.glocken`.

#### 38. master-schreibrecht-standard, page 188
1. Raison actuelle : la même que la fiche 37.
2. Famille : A. 3. Geste : celui de la fiche 37 (même sélection). 4. Dépendances : aucune. 5. Risque : les mêmes cloches.

#### 39. master-mitarbeiter-crud, page 189
1. Raison actuelle (25.09, tour ordinaire, FAIL) : « la creation et le retrait ont bien eu lieu et survivent tous deux au rechargement, mais le journal ne porte pas leur trace : le journal ne gagne que 0 ligne(s) « mitarbeiter_entfernt » au lieu de 1 (4 avant, 4 apres) ». La création a bien gagné sa ligne (8 vers 9).
2. Famille : A (hypothèse) ou B.
3. Geste exact. Même mécanique de lecture que la fiche 36 : le retrait (`src/legacy/App.jsx` l.16080) écrit sa trace après la cascade (plan, documents, matériel). A : attendre le compte qui monte, borné. Vérification immédiate et en lecture seule : la ligne `mitarbeiter_entfernt` de la fiche « BE-M3 Crud 2026-10-07 » du 25.09 vers 06 h 08 est-elle aujourd'hui dans `state:eventlog` ou son archive du staging ? (la photo A du 25.09 a été prise APRÈS, donc la restauration ne l'a pas effacée). Requête figée par `scripts/v10/balayage/sql-mondes.mjs`. Présente : A. Absente : B.
4. Dépendances : aucune (tour ordinaire, sa propre fiche).
5. Risque : nul, la fiche est celle du lot.

#### 40. master-speicher-freigeben, page 189
1. Raison actuelle (26.09, fenêtre) : « aucune semaine de LN dont la photo A porte TOUS les binaires et le meme nombre de fichiers qu a l ecran ». Lu : `wochen: []`.
2. Famille : E. Préalable A.
3. Geste exact. La photo A du 26.09 portait la semaine (fichier d'état : `lnWochen` « 05.10-11.10.26 » : 2 fichiers, 2 avec binaire). Mais la recette ne reconnaît aucune ligne de l'écran comme une semaine : `istWoche` (`be/master-3.mjs` l.1314) exige une date ISO `AAAA-MM-JJ`, alors que l'écran Speicher et la photo écrivent « 05.10-11.10.26 » ; la branche hors fenêtre a le même filtre (l.2771), d'où `wochen: []` et la ligne rangée sous `weitere` dans `lu` du 25.09. A : reconnaître la forme « JJ.MM-JJ.MM.AA », qui est aussi la clef de `lnWochen` dans la photo (`_master-gemeinsam.mjs` l.239). Ensuite seulement la comparaison au nombre de la photo, en sachant qu'un dépôt de la fenêtre (`lnb-postfach-dokument`) peut ajouter un fichier né après A, que la restauration retire.
4. Dépendances : photo A, fenêtre.
5. Risque : efface le binaire des LN de la semaine ; la photo A les porte (146 binaires, 0 index sans binaire).

#### 41. master-mois-reouvrir, page 189
1. Raison actuelle (26.09, fenêtre, FAIL) : « 2026-09 porte encore 🔒 apres le OUI et le rechargement : la reouverture n a pas ete gardee par le serveur ». Lu : `hatSicherung: false`, et le Verlauf « lohn_monat_wieder_geoeffnet » reste à 5 avant et après.
2. Famille : E. Préalable A (hypothèse).
3. Geste exact. La porte `abschlussRepository.oeffnen` (`src/modules/abschluss/repository.js` l.302 à 391) photographie TOUTE la maison (`monatOeffnenSicherung`) avant d'écrire le statut et sa ligne de Verlauf ; le magasin pesait 105,6 Mo ce jour-là. La recette (`be/master-4.mjs` l.375 à 380) recharge dès que `schreibungenAbwarten` ne voit plus d'écriture en vol ; pendant la collecte il n'y en a pas. Ni la photo du mois, ni le statut, ni la ligne ne sont arrivés : la porte a été tuée avant `sSet`. A : attendre le FAIT avant de recharger (le panneau qui passe à 📋, ou la ligne de Verlauf qui monte, ou le toast de la porte), comme le fait déjà `chefin-monat-oeffnen` (« Öffnen attendu 240 s », PASS dans les deux fenêtres). Non lu : les toasts après le OUI (la recette ne les relève pas ici).
4. Dépendances : photo A ; la fiche 28 la suit.
5. Risque : septembre rouvert ; rendu par la fiche 28 puis par la photo A.

#### 42. master-personalakte-trennen, page 190
1. Raison actuelle (25.09) : « la migration n a rien eu a deplacer, ce qui est le bord que la fiche annonce ({verschoben:0}) : mais ce bord n a AUCUN temoin a l ecran … CE QUI MANQUE pour un vert : un montage qui ait vraiment de la matiere sensible a deplacer ».
2. Famille : D.
3. Geste exact : à décider (question 4 de l'ordre de jeu). Le monde ne porte plus de matière sensible dans `state:verwaltung` depuis le n°403, et aucune porte d'écran n'en écrit.
4. Dépendances : décision.
5. Risque : selon la voie choisie.

### Note du conducteur (sert les fiches 4, 7, 8, 10, 12 et 17 à 23)

Dans les fenêtres, six étapes le 25.09 et sept le 26.09 ont rendu « la recette n'a pas ete JOUEE … ecran INDECIS apres 311 s » (verwaltung-sperrregel et statistiker-alle-zuruecksetzen les deux fois, mitarbeiter-kraftstoff-anfrage les deux fois, puis material-vorschlaege-radar, lohn-klaerung-fragen, einsatzleiter-plan-jour-desactiver, mitarbeiter-sans-fiche, mitarbeiter-fahrgemeinschaft, kraftstoff-annehmen, teamleiter-praesenz-kontrolle). `scripts/v10/kampagne/be-schluss.mjs` lance un `be-lauf` neuf par étape et un grep n'y trouve aucune reprise sur INDECIS (`be-treiben.mjs` en a une : « second essai sur INDECIS », mémoire du 24.09). A : un préchauffage du profil (ouvrir l'application, attendre la coquille) avant chaque étape, et une seconde tentative sur INDECIS, jamais sur FAIL ni BLOCKED (mémoire `timeout-du-premier-essai-cest-l-atelier`).

## Ordre de jeu pour arriver à 42 sur 42

Étape 1. Corrections de recette, sans décision, sans navigateur pour les écrire (arbre de travail séparé, `git add` explicite, bancs ciblés).
1. Onglets du Mitarbeiter par ancre `data-anker="ma-tab-…"` dans les trois fichiers d'onglets. À faire AVANT tout tour : sinon le tour de confirmation complet rejouera les 41 PASS du mitarbeiter (et les rejeux sous m01 et m02 des lots material et fuhrpark) sur le mauvais onglet.
2. `be/master-1.mjs` : compte « werksreset » filtré sur le domaine « system », des deux côtés.
3. `be/master-2.mjs` : barre d'outils lue après la carte (rueckgaengig et mois-reouvert) ; `rueckwegFrisch` qui ne se fie plus à une minute affichée sous une horloge remise à 10:00.
4. `be/master-3.mjs` : `lu` de la matrice et recherche de `berichte_lesen` par libellé ; comptes du Verlauf qui attendent le fait (sperrregel, crud) ; lecture des semaines de l'écran Speicher ; attente de la colonne Konto dans la branche de fenêtre de crud.
5. `be/master-4.mjs` : pas de rechargement avant le fait de la réouverture.
6. `be-schluss.mjs` : préchauffage et seconde tentative sur INDECIS ; passe de réparation non inscrite au registre de la fonction.
7. `be/gf-4.mjs` : filtre `eigene_regel` de la fenêtre.
8. `be/mitarbeiter-1.mjs` : semence Ist qui exige « offen ».
9. `be/lnb-3.mjs` : registre composé et vérifié avant téléversement ; période « Leistungszeitraum » réduite à la box du lot.
10. mitarbeiter-erstlogin par le mode démo local sous master (rejeu UMSPIELER).
11. `BE-SEMOIRE.json` : paire kraftstoff-tankbeleg-pruefen vers lnb-tankbeleg.
12. Diagnostic des semoirs be-hub et lnb-boxen (FAIL du jour) par un rejeu seul au poste libre, en lisant `lu` ; correction dans `be/einsatzleiter-2.mjs` selon ce qui est lu.

Étape 2. Ce qui se joue aujourd'hui, en tour ordinaire `--nur-offen`, sans décision, une fois l'étape 1 posée : mitarbeiter-kraftstoff-beleg puis, dans le même tour, kraftstoff-tankbeleg-pruefen et kraftstoff-pruefung-wieder-oeffnen ; sous master : schreibrecht-case, schreibrecht-standard, mitarbeiter-crud ; mitarbeiter-erstlogin (mode démo). Avant le tour, la lecture SQL de la fiche 39 tranche A ou B pour crud et sperrregel. Gain attendu : 7.

Étape 3. Tour suivant : lnb-tankbeleg (proposition machine née de la Prüfung). Gain attendu : 1.

Étape 4. Corrections d'application (rouges qui se corrigent sans demander, mémoire `rouge-se-corrige-sans-demander`), suite complète, bascule staging puis production par le porteur de bascule, autres fenêtres prévenues :
1. `DiagnoseView.jsx` : backfill appelé phase par phase.
2. `baustelleCascade.js` : orphelins sans les magasins de traces, comparaison normalisée.
3. Selon le diagnostic de la fiche 7 : `PraesenzKontrolle.jsx`, écriture de l'Ist sans `ist` périmé.

Étape 5. Les décisions de le propriétaire, chacune avec ma proposition et son prix.
1. Invitations (fiches 30 à 35, six fonctions). Question : « Pour les invitations du staging, préfères-tu (a) une vraie boîte aux lettres que tu choisis (un courriel part réellement, un compte reste dans l'Auth du staging même après la restauration), ou (b) que la fonction `admin-accounts` crée sur le STAGING SEUL, pour les adresses `@josan-test.invalid`, le compte sans envoyer de courriel (lien d'invitation généré et non envoyé) ? » Proposition : (b). Prix : une branche dans une fonction serveur, gardée par une variable posée sur le staging seulement, son banc, un déploiement de fonction staging ; aucun courriel ne sort, et les cinq de `master-3.mjs` deviennent jouables en tour ordinaire puisqu'elles retirent leur propre accès. master-einladen garde sa place de fenêtre avec une adresse `@josan-test.invalid`. Avant de choisir : lire Supabase › Logs › Auth du staging pour la cause exacte.
2. Push (fiche 2). Question : « Je lance `push-schluessel-setzen.mjs beide --anwenden` et la chaîne push 2e03a28d au prochain créneau, en sachant que les clés VAPID vont aussi en production ? » Proposition : oui. Prix : un créneau de bascule, des secrets Supabase dans les deux mondes, un build staging.
3. Mois prêt (fiche 9). Question : « Pour prouver « Monat schließen » sur un mois prêt, préfères-tu (a) dans la fenêtre finale, un mois futur (novembre 2026) qui ne porte qu'UN Kasten d'essai entièrement traité (heures confirmées, LN déposé, aucune anomalie, aucune Klärung), fermé pour de vrai puis rendu par la photo A, ou (b) un monde séparé (projet Supabase d'essai), ou (c) accepter que cette fonction reste prouvée par « Trotzdem schließen » ? » Proposition : (a). Prix : une chaîne de cinq ou six gestes sur quatre profils dans la fenêtre (Einsatzleitung, Mitarbeiter, LN-Management, Lohn), un numéro de registre et des livres « endgueltig » consommés pendant la fenêtre et rendus par la photo A ; à vérifier avant que `state:dokumentationen` et les PDF du livre sont bien dans la photo.
4. Personalakte (fiche 42). Question : « Pour la migration Personalakte, préfères-tu (a) que l'application écrive une ligne de Verlauf « Personalakte geprüft, 0 verschoben » à chaque montage qui n'a rien à déplacer, ou (b) une semence de vérification marquée P-* qui dépose une pièce à l'ancien format pour une personne d'essai, que la migration déplace puis que la purge retire ? » Proposition : (b), sans changer l'application. Prix : une semence dans `src/modules/einsatzsteuerung/saat.js` (panneau `?saat=1`), sa purge, et une ligne « personalakte_getrennt » réelle au Verlauf de la maison. (a) coûte une ligne de journal à chaque ouverture de l'écran Verwaltung, pour toujours.
5. Facultatif (fiche 12). Question : « Veux-tu un bouton « Auswahl zurücksetzen » sur les cases à cocher de la Kosten-Zuordnung ? » Proposition : non pour l'instant ; la fenêtre suffit. Prix si oui : un geste d'écran, son droit, sa trace, son banc.

Étape 6. La séquence finale, staging seulement, quand tout le reste est PASS et remesuré (ordre du 23.09, mémoire `donnees-de-test-ne-pas-effacer`) :
1. `be-schluss.mjs --tabellen-lesen`, puis `--tabellen-probe` au poste libre.
2. Choisir `JOSAN_BE_SCHLUSS_SPIELER` parmi les joueurs dont la fiche est reliée à un compte (lecture de l'étape 1, point 4).
3. Poser l'adresse d'invitation selon la question 1.
4. `be-schluss.mjs --liste`, lire l'empreinte, `--ja-ich-will <empreinte>`.
5. Elle porte les 31 fonctions de la famille E et, selon les réponses, la fiche 9.

Étape 7. Le tour de confirmation complet, sans `--nur-offen`, sur un paquet unique servi à l'identique par le staging et la production, avant d'annoncer 469.

Ce qui exige quoi, en résumé.
1. Jouable aujourd'hui sans décision, après corrections de recette : 8 (étapes 2 et 3).
2. Exige une correction de recette ou de conducteur avant la fenêtre : 23 des 31 de la famille E (fiches 4, 5, 6, 7, 8, 10, 11, 12, 13, 17 à 23, 24, 26, 27, 28, 36, 40, 41).
3. Exige une correction d'application : 2 sûres (fiches 25, 29), 1 probable (fiche 7), 1 possible (fiches 36 et 39 si la lecture SQL dit B).
4. Exige une décision de le propriétaire : 9 (six invitations, push, mois prêt, Personalakte).
5. Contrôle : 8 + 23 + 2 (application, fiches 25 et 29) + 6 (invitations) + 3 (push, mois prêt, Personalakte) = 42.
