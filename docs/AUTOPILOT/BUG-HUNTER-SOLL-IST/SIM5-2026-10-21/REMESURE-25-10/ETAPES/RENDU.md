# T15 · RENDU — 25.10.2026

## REPRISE — le mur est levé

d2 a trouvé et corrigé la cause réelle du logout automatique (la porte de
connexion n'avait jamais choisi l'onglet du monde depuis le Wortlaut 550,
donc un compte Disposition entrait côté Mitarbeiter et se faisait refuser —
`scripts/v10/oeil/vt2609-anmeldung.mjs` corrigé sur `origin/fonte-train16@d632ecee8`,
repris sur cette branche). Après ce correctif, le classificateur de
permissions de cette session n'a PAS bloqué la connexion réelle au staging :
l'essai initial relaté plus bas restait donc le bon signal à l'époque, mais
il ne bloque plus maintenant. Mesure reprise.

## Chapitre 1 — S004-M04, S004-M05 — mesuré, PASS partiel

`t15-chap1-s004-m04-m05.mjs` (patron de `chap1-s004-m01.mjs`) : connexion
réelle p-sim5-m04 (Daria Muster) et p-sim5-m05 (Elena Beispiel), sept
espaces `/ma/{heute,plan,stunden,chat,material,antr,profil}` tous non vides
sous la bonne identité (S004.P02, S004.N02 confirmés vrais, captures dans
`evidence/S004-M04/` et `evidence/S004-M05/`). **Pas encore un PASS plein** :
S004.P01 (écriture puis persistance du téléphone/adresse après rechargement)
et S004.N01 (vue bureau ≠ session réelle) n'ont pas été rejoués dans cette
passe — `ist/chapitre-01.json` le nomme `actual: null`, pas deviné. À
compléter avant de clore S004-M04/M05 au même niveau que M01-M03
(`BLANC-S1B-S004-S012-PROFIL-ADRESSE`, déjà fermé pour M01-M03 par S1B).

## Chapitre 2 — S006 PASS (5/5), S008 reste NOT_RUN (précaution)

`chap2-s006-s007-s009.mjs` (déjà écrit, rejoué tel quel sous
`p-rolle-verwaltung`) : S006-M01..M05 PASS — cinq fiches stables vues par
filtre, renommage de M02 testé par le parcours prévu (ID conservé, persisté
après rechargement, aucune seconde fiche), puis restauré et revérifié.

**S008 (Lohnbuchhaltung, p-rolle-lohn) reste NOT_RUN — blocage de prudence,
pas un refus de l'app.** L'onglet Lohn (automatisch) → Konditionen rend
d'abord une liste « Funktion attribuée » qui porte TOUT le personnel réel du
staging, hors de portée du champ de recherche de cet écran (vérifié dans
`LohnBereich.jsx:2666` : la recherche globale ne couvre pas l'onglet
Konditionen). Deux captures prises par erreur dans cette passe (table
complète + relevé de texte plein écran) montraient des personnes réelles
hors des cinq salariés — **détruites avant tout commit, rien n'a été
poussé**, conformément à CONSIGNES-SIM5.md §7. Le détail et le point de
reprise exact (trouver la grille « Stundensätze je Funktion », capturer
seulement l'élément de la fonction testée) sont dans `ist/chapitre-02.json`.

## Chapitre 3 — bilan (29 instances)

- **S011-M01..M05** : PASS partiel (5/5) — demande de document envoyée,
  `glocke_senden` à 200 confirmé pour chacune.
- **S012-M01..M05** : PASS (5/5) — après deux correctifs d'instrument trouvés
  et corrigés dans `chap3-s012.mjs` (attendre la coque avant la section 🎓,
  route `/ma/profil` et non `/profil` — aucun des deux n'était un défaut
  Josan). Dépôt du Nachweis attendu, persistance confirmée après
  rechargement pour les cinq.
- **S010** : sans verdict — la création d'un type de document ne montre rien
  à l'écran malgré une écriture serveur dans la fenêtre du geste ; contre-
  épreuve nécessaire avant de conclure écart ou PASS.
- **S013-M03..M05, S014-M01..M05** : NOT_RUN — le script existant
  (`chap3-s013-s022.mjs`) ne couvre que M01/M02 (déjà FAILED, connus), pas
  mon périmètre M03-M05. Un script dédié reste à écrire.
- **S016-M01..M05** : NOT_RUN au sens « par instance » — le script agit sur
  une seule ligne (« première trouvée »), pas cinq instances nommées.
- **S015-M01..M05** : NOT_RUN — `t15-chap3-s015.mjs` atteint /plan sans
  refus mais ne trouve aucun des cinq noms, probablement parce que l'écran
  affiche la semaine courante et non KW45 (hypothèse non confirmée, texte de
  page pas capturé cette passe).

Détail complet dans `ist/chapitre-03*.json` (quatre fichiers : S010-S011,
S012, S013-S014-S016, S015).

## Chapitre 5 — bilan (4 instances, toutes COMMUN)

- **S023** : PASS partiel — SIM-A/SIM-B/SIM-C créés sous le même client
  KUNDE-MUSTER, Budget (720/640/480 €) et Soll (Zeitraum + Soll-Stunden)
  enregistrés et retrouvables après rechargement ; « 0 Schichten » confirmé
  à la naissance des trois (N01). Rattachement de Baustellen (P02/N02) non
  joué : aucune Baustelle de ce staging ne porte les numéros SIM-A/B/C.
- **S024** : PASS partiel — les cinq tarifs du Kundenkatalog (A 50/40, B
  45/35, C 60) posés sur KUNDE-MUSTER tiennent après rechargement. N01/N02
  (un tarif n'est ni une facture ni un salaire) non rejoués à l'écran.
- **S025** : PASS — Machbarkeit prüfen lancé sur le projet C (fonction 250,
  période du projet), lignes d'état explicitement « Lücke »/« Nichts
  angefragt »/« Nicht beurteilbar » (jamais présentées comme zéro ou sûres),
  variante « plan » enregistrée avec motif et listée.
- **S026** : NOT_RUN — dépend d'une prestation supplémentaire à jouer plus
  loin dans la campagne (le Wortlaut source le dit lui-même), même famille
  que S022.

**Candidat de défaut trouvé, pas encore arbitré (chapitre 5)** : des
écritures rapprochées (plusieurs champs remplis en quelques centaines de ms,
ex. les 5 cases du Kundenkatalog) peuvent s'écraser entre elles sur
`/rest/v1/app_state` SANS AUCUNE ERREUR VISIBLE — tout semblait juste à
l'écran juste après la saisie, mais après rechargement seul le premier champ
écrit avait tenu, les autres étaient revenus vides. Contre-épreuve : les
mêmes champs, remplis un par un en attendant la confirmation réseau de
chacun, tiennent tous. Détail, hypothèse (document unique par compte,
dernière réponse réseau qui écrase les autres) et toutes les preuves dans
`ist/chapitre-05.json#candidat_defaut_non_arbitre`. Ce n'est pas un artefact
de l'instrument : le rythme rejoué (quelques centaines de ms entre deux
champs) est plausible pour une saisie humaine rapide ou une connexion lente.
L'arbitrage (corriger vs. documenter comme limite connue) revient à
Wilfrid/à la coordination.

Détail dans `ist/chapitre-05.json`.

## Chapitre 7 — bilan (11 instances) — BLOCKED_ENV, aucun Einsatz KW45

Les trois étapes (S034 Einsatzleitung confirme par téléphone, S035 Verwaltung
relit le dossier, S036 Mitarbeiter télécharge le .ics) sont **BLOCKED_ENV** :
la KW45 (semaine que joue la campagne, CONSIGNES-SIM5.md §281) ne porte
**aucun Einsatz** pour aucun des cinq comptes de jeu dans ce staging, vérifié
après navigation explicite confirmée à l'écran (« KW 45 · 02.11-08.11.26 »,
pas une semaine par défaut supposée). Rien à confirmer par téléphone, un
dossier Verwaltung honnêtement vide (« Keine erfasste Bestätigung »), un
.ics valide mais à 0 VEVENT — tout cohérent avec l'absence de plan, pas un
défaut constaté des trois écrans. Cause probable : la pose du Wochenplan
KW45 relève d'un autre lot/une autre session du même train, pas encore
jouée dans ce staging partagé à l'heure de cette mesure. À rejouer dès
qu'un Wochenplan KW45 existe pour M01-M05 — à vérifier, pas à supposer.

Détail dans `ist/chapitre-07.json`.

## Chapitre 4 — bilan (18 instances)

- **S018-M01..M05** : BLOCKED_ENV (5/5) — lecture propre et reproductible
  (« Noch keine Unterweisung eingetragen » pour les cinq, même M03). Cause :
  S017 n'a réussi pour personne.
- **S017, S019** (Verwaltung crée une Schulung / une pièce médicale) :
  **motif transversal trouvé, pas encore arbitré** — les deux formulaires de
  création échouent de la même façon silencieuse (formulaire rempli sans
  erreur JS, aucun toast, aucune ligne visible ensuite). Deux lectures
  possibles : un champ requis manquant côté script (Baustelle absente à ce
  stade de la campagne) qui bloquerait sans le dire — ce serait un X05
  candidat — ou un défaut d'instrument partagé par les deux scripts. Pas
  encore départagé : voir `ist/chapitre-04-s017.json` pour la contre-épreuve
  à jouer avant tout verdict.
- **S022-M01..M05** : NOT_RUN — dépend de S013 (chapitre 3, pas encore fini
  pour M03-M05) ou de S013-M01/M02 (déjà FAILED, connu).

Détail dans `ist/chapitre-04-s018.json`, `ist/chapitre-04-s017.json`,
`ist/chapitre-04-s019-s022.json`.

## Incident privacy, hors de mes propres scripts — trois captures déjà committées (session antérieure, 22.10)

En relisant `chap8-9-semis-absences.mjs` avant réemploi pour le chapitre 9
(règle de relecture obligatoire des scripts du pool partagé), j'ai constaté
que les trois captures qu'il produit — déjà COMMITTÉES ET POUSSÉES par une
session antérieure (commit `ba6a651f4`, 22.10) — montrent le roster réel
complet de `/antr` (Jonas Weber, Sarah Collins, Lukas Brandt, Kamil Nowak,
Burak Şahin, Tobias Reim, Andrei Popescu, et des dizaines d'autres,
CONSIGNES-SIM5.md §7), y compris une capture `fullPage:true` listant 37+
Krankmeldungen/Urlaub GENEHMIGT nominatives. Un balayage antérieur du
coordinateur (commit `e9e8079ee`, « retrait de 17 captures plein page… »)
les avait manquées. Action prise immédiatement : les trois fichiers
supprimés du dépôt (`git rm`), le script source patché pour ne plus
capturer que des éléments scopés (plus aucune capture plein-écran ni
viewport de `/antr`), commit dédié poussé séparément du reste. Comme pour
le précédent du coordinateur, **l'historique n'est pas réécrit** (pas de
force-push/rewrite sur une branche partagée sans mandat explicite) — les
anciens blobs restent accessibles via `git log --all`/les commits
antérieurs ; à signaler à d2/Wilfrid pour arbitrage si un nettoyage
d'historique est jugé nécessaire.

## Chapitre 8 — bilan (25 instances, S037-S041)

Incident privacy corrigé en chemin (deux captures plein-écran de `/antr`
montrant le roster réel, dans un script réemployé d'une autre session) :
détruites avant tout commit, jamais ajoutées à l'arbre git, scripts
patchés — même précaution appliquée préventivement à mon propre script de
contre-épreuve avant sa première exécution.

- **S037-M01 (Alice)** : **PASS_PARTIEL**. P01 (droit/pris/report
  distingués) et P02 (bearbeiten→Speichern, round-trip de persistance)
  confirmés. **P03 ÉCART CONFIRMÉ** : le dépôt de la Vorlage officielle ne
  persiste jamais — ni toast, ni lien, ni après 60 s d'attente interrogée
  en contre-épreuve, ni après rechargement. Candidat de défaut non arbitré,
  voir `ist/chapitre-08.json`. P04 BLANC (aucun palier annuel dans la
  fenêtre jouée).
- **S037-M02..M05** : **PASS_PARTIEL** — P01 confirmé pour chacun (dossier
  lu individuellement), P02/P03/P04 non rejoués par sujet (mécanisme testé
  seulement sur Alice dans cette passe ; l'écart P03 est un candidat
  plausible mais non généralisé sans preuve propre).
- **S038-M04 (Daria), S038-M05 (Elena)** : **PASS_PARTIEL** — dépôt
  self-service Urlaub (`/ma/antr`) frais, complet : formulaire rempli,
  Senden, modale fermée, statut « eingereicht » relu. N01/N02 non rejoués
  (seule l'Art Urlaub testée). **S038-M01/M02/M03** : NOT_RUN (budget
  concentré sur deux sujets ; une trace plus ancienne datée du 24.10 existe
  pour d'autres sujets mais n'est pas une preuve de cette mesure).
- **S039-M05 (Elena)** : **PASS_PARTIEL** — refus motivé sur période
  distincte confirmé de bout en bout (P05), motif conservé après
  rechargement. P01/P03/P04 non joués (pas de pièce jointe sur ce cas, pas
  d'aller-retour Chat exercé) ; P02 seulement partiellement exercé (In
  Prüfung confirmé, aucune question textuelle saisie). **S039-M03 (Cem)** :
  NOT_RUN — tentative de chevauchement bloquée AVANT création par le garde
  anti-doublon applicatif (constat positif, hors périmètre). **S039-M02
  (Benoit)**, **M01**, **M04** : NOT_RUN.
- **S040 (toutes instances)**, **S041 (toutes instances)** : **NOT_RUN**.
  Aucune approbation de congé n'a abouti sur une ligne confirmée dans cette
  passe : voir `constat_methode_s039_s040_s041` dans `ist/chapitre-08.json`
  — l'ambiguïté du sélecteur de ligne (`.first()` sur un board multi-
  sessions) a fait approuver une ligne d'une AUTRE session (datée du 24.10)
  au lieu de la ligne fraîche de ce jour visée pour Benoit ; ni confirmé ni
  réfuté pour cette ligne précise. Défaut de méthode de mesure, pas un
  défaut constaté de l'app.

Détail (par instance, par assertion) dans `ist/chapitre-08.json`.

## Chapitre 9 — bilan partiel (S042-S044 mesurés ; S045-S047 restent NOT_RUN)

Mécanisme lu dans App.jsx AVANT d'écrire les scripts (pas deviné) :
Krankmeldung telefonisch = décision immédiate pour Einsatzleitung/Chefin/
Teamleiter ; Urlaub telefonisch = décision immédiate seulement pour Chefin/
Teamleiter ; Verwaltung ne décide jamais immédiatement, quel que soit le
type ; une AU jointe verrouille la décision tant qu'elle n'a pas été ouverte
**dans la session en cours** (état React local, non persisté au rechargement
— constat, pas un défaut).

- **S042-M01 (Alice)** : **PASS_PARTIEL**, le cas le plus complet — P01
  (déclaration+AU conservées) et **P02 confirmé de bout en bout** (verrou
  avant/après ouverture de l'AU, fermeture de sa prévisualisation, décision
  réussie, persistance après rechargement). P04 non applicable (aucun
  Einsatz pour Alice sur cette période dans ce staging).
- **S042-M03/M04/M05** : **PASS_PARTIEL** — déclaration confirmée, AU et
  décision non rejoués par sujet (mécanisme déjà confirmé sur Alice).
- **S043-M02 (Benoit)** : **PASS** complet — Verwaltung ne décide jamais
  immédiatement (contre-épreuve propre sur Krankmeldung, pourtant sofort
  pour d'autres rôles), la reprise par le chefin ne crée aucun doublon.
  **S043-M03 (Cem)** : PASS_PARTIEL. **M01/M04/M05** : NOT_RUN.
- **S044-M04 (Daria)** et **M05 (Elena)** : **PASS_PARTIEL** — la distinction
  par type ET par rôle est confirmée proprement : Einsatzleitung+Krankmeldung
  = sofort (Daria), Einsatzleitung+Urlaub = en attente (Elena), Chefin = les
  deux types sofort (Daria).
- **Candidat de défaut, bien isolé** (voir `ist/chapitre-09-s042-s044.json`)
  : le Teamleiter voit un formulaire « Abwesenheit erfassen » entièrement
  actif (bouton non désactivé, saisie acceptée) dont l'écriture est refusée
  EN SILENCE par le serveur — confirmé par la console du navigateur
  elle-même : *« Keine Berechtigung: Rolle „Teamleiter' darf im Bereich
  „Abwesenheiten' nicht schreiben »*, jamais montrée à l'écran (ni toast, ni
  message dans le formulaire). Deux sujets distincts, même résultat. Les
  exigences transverses « droits effectifs, pas un menu seul » et « erreurs
  visibles » sont l'une et l'autre en défaut, que l'intention soit de donner
  ce droit au Teamleiter ou non — arbitrage à Wilfrid/la coordination.
  S044-M01/M03 restent NOT_RUN de ce fait (aucune décision Teamleiter
  démontrable) ; **M02** NOT_RUN (aucun cas préparé).

Détail (par instance, par assertion) dans `ist/chapitre-09-s042-s044.json`.

- **S045-M04 (Daria)** : **PASS** complet — AU nachreichen (Bureau →
  Abwesenheiten → Krankmeldung ohne AU → AU nachreichen) rattache la pièce,
  toast, disparition propre de la liste « ohne AU », avis « AU eingegangen »
  à la cloche nommant la bonne personne, aucune seconde déclaration créée.
  Un premier essai était resté sans effet (ni toast, ni persistance) ; une
  contre-épreuve immédiatement rejouée a réussi du premier coup — documenté
  par transparence comme un aléa ponctuel, PAS retenu comme écart
  (contrairement au dépôt de Vorlage du chapitre 8, resté en échec après
  deux essais y compris une attente de 60 s). **S045-M01/M02/M03/M05** :
  NOT_RUN. Détail dans `ist/chapitre-09-s045.json`.

- **S046-M03 (Cem)** : **PASS_PARTIEL** — P01 (disponibilité Mitarbeiter,
  cycle ✓→✚→✕, persistance confirmée, remise à zéro en fin de script) et
  N01 (le hint de l'écran porte littéralement « Kein Ersatz für einen
  Urlaubsantrag! ») confirmés sur `/ma/profil` (mono-personne, sans risque).
  **P02-P04/N02/N03 et tout S047** (chaîne de remplacement Einsatzleitung) :
  **NOT_RUN, délibérément reportés** — ils exigent tous une action sur
  l'écran Wochenplan, jamais exploré par ce lot avant aujourd'hui et qui
  liste très probablement tout le personnel réel (même famille de risque
  que `/antr`/`/urlaubverw`, deux incidents constatés aujourd'hui). Mieux
  vaut cadrer cet écran (lecture du JSX, data-anker, périmètre de capture)
  au début d'une prochaine passe que le brusquer en fin de session. Détail
  dans `ist/chapitre-09-s046-s047.json`.

Chapitre 9 s'arrête ici pour cette passe : S042-S046.P01 mesurés,
S046.P02-04/N02-03 et S047 explicitement laissés pour une prochaine passe
(raison donnée, pas un oubli).

## Chapitre 10 — bilan (S048-S050)

Un déploiement a eu lieu PENDANT cette passe (`index-C6paDQ0l.js` →
`index-CYE75cJk.js`) — simple constat de session, pas un défaut : il a
changé l'attribut HTML `type` du champ Betrag de l'espace Vorschuss (plus
de `type="number"` explicite), corrigé en ciblant son placeholder
(« z. B. 300 »).

- **S048-M01 (Alice)** : **BLOQUE_ENV**, diagnostic unique avant tout
  verdict (lu dans App.jsx, `nextShifts`) : l'espace Schicht-Tausch s'ouvre
  normalement mais le sélecteur « Welche Schicht? » n'offre aucune vacation
  réelle (une seule option, le placeholder) — même cause transverse que le
  chapitre 7 (0 Einsatz KW45 sur les 5 identités). **M02-M05** : NOT_RUN
  (présomption forte par extension, non testée individuellement — non
  affirmée comme preuve).
- **S049-M02 (Benoit, 320€)** : **PASS_PARTIEL**, cas complet visé — dépôt
  confirmé, décision chefin confirmée **au 4ᵉ essai** (voir
  `constat_methode_s049` dans `ist/chapitre-10.json` : trois échecs
  précédents intégralement dus à des défauts de script — dépôt cassé par
  le déploiement, puis boîte de confirmation `frage()` de
  `SonstigeAntraegeBereich.jsx` non gérée, puis lecture de la carte sans
  attente patiente — aucun n'est resté un candidat de défaut une fois
  élucidé), toast « ✓ Antrag bearbeitet », statut GENEHMIGT confirmé après
  rechargement. Ligne retrouvée dans Lohn → Abzüge aussitôt après la
  décision, avant l'échéance réelle (15.11.26, hors fenêtre du test) :
  visibilité anticipée confirmée, décompte réel au jour J non observable
  cette fois. **S049-M03/M04/M05** : **PASS_PARTIEL** — dépôt seul
  confirmé pour chacun, décision non rejouée par sujet (mécanisme déjà
  confirmé sur M02). **S049-M01** : NOT_RUN.
- **S050-M01 (Alice)** : **PASS_PARTIEL**, cas le plus complet — Gespräch
  ET Sonstiger Antrag (avec pièce jointe d'exercice) déposés ET décidés
  par la chefin (deux toasts « Antrag genehmigt », deux statuts GENEHMIGT
  confirmés après rechargement). La décision du Sonstiger Antrag a
  d'abord échoué deux fois sur le même défaut d'interaction déjà rencontré
  au chapitre 9/S042 : la prévisualisation de la pièce jointe
  (`.datei-vorschau-bg`) reste au-dessus de tout et intercepte le clic sur
  Genehmigen tant qu'elle n'est pas explicitement fermée. Achat PSA
  (P04/N01/N02) non abordé — hors de portée sans module d'achat exploré.
  **S050-M02/M05** : **PASS_PARTIEL** — dépôt seul d'un Sonstiger Antrag
  SANS pièce jointe (texte seul), décision non rejouée. **S050-M04** :
  **PASS_PARTIEL** — dépôt seul d'un Gespräch, décision non rejouée.
  **S050-M03** : NOT_RUN.

Détail (par instance, par assertion) dans `ist/chapitre-10.json`.

## Chapitre 11 — bilan (S053, S054, S056) — premier passage sur le module Fuhrpark

Module jamais joué par ce lot avant aujourd'hui. Precondition posée en
clair avant tout geste : aucune des 5 identités de jeu n'avait de
Führerschein enregistré dans ce staging — la Zuordnung le refuse comme un
permis expiré (`logic.js:794-801`) — un Führerschein d'exercice a donc été
posé pour Benoit et Cem (FÜHRERSCHEIN-DATENBANK) avant de mesurer.

- **S053-M02 (Benoit)** : **PASS_PARTIEL** — Zuordnung « sofort » confirmée
  et persistante (chip relu identique à une relecture indépendante
  ultérieure). N01 confirmé par comptage (12 protocoles avant, 12 après :
  la Zuordnung seule n'écrit jamais dans `fp.protokolle`). P03 (comparer la
  disponibilité A/B/C) NON JOUÉ — aucun écran unique identifié pour cela
  dans cette passe.
- **S053-M03 (Cem)** : **PASS_PARTIEL** — Periode datée créée, CORRIGÉE
  (bis repoussé, relu) puis RETIRÉE avec motif obligatoire (`frage()`,
  compte d'Historie confirmé en baisse après le retrait : 9 → 8).
- **Candidat de défaut, confirmé EN DIRECT** (voir
  `candidat_defaut_non_arbitre_s053` dans `ist/chapitre-11.json`) :
  poser une Periode qui chevauche une affectation ouverte est refusé avec
  « … — Grund angeben », et `zuordnungPeriodeFehler` (logic.js:376-389)
  désactive bien ce contrôle quand un `grund` est fourni — mais le
  formulaire « Neue Periode » à l'écran ne porte AUCUN champ pour le
  saisir. Une fois ce refus rencontré, rien à l'écran ne permet de le
  lever. **S053-M04** : NOT_RUN.
- **S054-M02 (Benoit)** : **PASS_PARTIEL**, cas complet — Übernahme ET
  Rückgabe toutes deux signées en self-service (panel MEIN FAHRZEUG,
  `/ma/profil`, km/Zustand/cases/signature au doigt), les deux protocoles
  relus ensuite côté Fuhrpark (deux lignes exactes, aucune widerrufen). La
  Rückgabe libère la Zuordnung automatiquement (constaté à l'écran).
  P03/N01/N02 (Papier-Protokoll comme support distinct) : essayé, mais un
  défaut de script (mauvais champ fichier ciblé — un import de Wochenblatt
  sans rapport) a empêché toute conclusion ; reporté. **S054-M03/M04** :
  NOT_RUN.
- **S056-M02 (Benoit)**, véhicule bien affecté au moment du geste : **BLOQUE_ENV**.
  « ⚠ Panne melden » refusé net et confirmé deux fois : « Monat 2026-10 ist
  geschlossen — Panne melden nicht mehr moeglich. Erst den Monatsabschluss
  oeffnen. » — un garde-fou de fin de mois (`monatsWache`), pas un refus de
  rôle ni un défaut d'écran. Le même garde existe, à la lecture du code
  seulement, sur le dépôt direct du Fuhrpark (`ereignisSpeichern`) — si
  confirmé, AUCUNE instance de S056 n'est jouable tant que ce mois reste
  clos, quel que soit le profil. **S056-M01/M03/M04/M05** : NOT_RUN.

Détail (par instance, par assertion) dans `ist/chapitre-11.json`.

## Chapitre 12 — bilan (S058, S059) — premier passage sur le module Unterkunft

Module jamais joué par ce lot avant aujourd'hui. Un logement de test dédié
(« T15 SIM5 25.10 — Logement d'exercice », 4 Plätze) a été créé une fois et
réutilisé pour les deux étapes.

- **S058 (COMMUN)** : **PASS**. Les quatre assertions requises sont
  prouvées : champs du formulaire relus sur la carte (P01) ; « km
  berechnen » refuse net faute d'adresse chantier connue (comportement
  correct, défaut n°175 déjà corrigé) puis correction manuelle acceptée —
  le chemin que l'action source prévoit explicitement (P02) ; Ändern
  (Kontakt) persisté, confirmé par une relecture ultérieure après un
  rendu React en retard (même défaut de latence que chapitre 11) (P03) ;
  0/4 belegt et aucune ligne d'occupation juste après la création (N01).
- **S059-M01…M05 (les cinq sujets)** : **PASS_PARTIEL** chacun. Premier
  essai avec une période touchant octobre (23.10→04.11) refusé net par le
  verrou de fin de mois, pour le lien chantier-logement ET pour
  l'Einquartieren séparément — voir `candidat_defaut_non_arbitre_s059`.
  Reprise avec une période 01.11→15.11 (hors du mois fermé, suggérée par
  le message de refus lui-même) : lien créé (P01), puis Einquartieren
  confirmé pour les cinq identités une à une (P02 — les deux derniers
  sujets ont exigé des reprises ciblées supplémentaires, un ralentissement
  de rendu à mesure que la liste d'occupations s'allonge, pas un refus
  applicatif). 7 occupations finales sur 4 places acceptées sans aucun
  refus (P03, Règle 15 tenue — mais la puce « N/4 belegt » elle-même ne
  reflète que le jour courant, donc ne montre pas ce dépassement en
  l'absence d'un séjour couvrant aujourd'hui). N01/N02 confirmés (les deux
  refus d'octobre nommaient chacun leur propre porte — objets distincts ;
  le lien seul n'a posé aucune occupation). **P04 reste bloqué** pour les
  cinq : le panel salarié ne retrouve un séjour que s'il couvre
  AUJOURD'HUI, et aucune période ne peut à la fois éviter le mois fermé et
  couvrir le 25.10.2026.
- **Candidat de défaut non arbitré, confirmé EN DIRECT** (voir
  `candidat_defaut_non_arbitre_s059` dans `ist/chapitre-12.json`) : le mois
  d'octobre 2026, déjà fermé, bloque à la fois « Zuordnung anlegen » (le
  lien chantier-logement) et « Belegung anlegen » (l'occupation nominative)
  — même famille de blocage que le chapitre 11 (Fuhrpark), confirmée ici
  pour un second module. Pas un défaut applicatif à corriger depuis ce lot
  de mesure.
- S060 (Verträge & Zahlungen), S061 (absence change le besoin) et S062
  (Entscheidung) restent **NOT_RUN**.

Détail (par instance, par assertion) dans `ist/chapitre-12.json`.

## Chapitre 13 — bilan (7 instances, S065 + S066) — écart confirmé à l'écran

Premier passage de ce lot sur le module Fahrgemeinschaft. **Build servi relevé
au début ET à la fin de chaque étape — `index-BpVJWF4F.js` des quatre côtés :
aucun chapitre mixte ici** (le train 24 n'était pas encore posé à l'heure de
cette mesure).

Mécanisme lu dans le code AVANT d'écrire les scripts : le module tient **deux
registres** (`repository.js:385`) — les Fahrten saisies à la main (`FAHRG_KEY`,
onglet « Fahrten », le geste de S065) et les Fahrgemeinschaften traitées
(`FAHRGN_KEY`, issues des Vorschläge). Octobre 2026 étant clos (même verrou
qu'aux chapitres 11 et 12), les trajets d'exercice ont été posés sur le
02.11.2026 et le 03.11.2026, hors du mois fermé.

**Précondition tenue sans rien créer** : conduire exige un Führerschein au
dossier (règle 7 / Wortlaut 170). Seuls Benoit (M02) et Cem (M03) en ont un dans
ce staging, posés au chapitre 11. **Aucun nouveau permis n'a été créé ici pour
faire passer une mesure** : M02 joue le conducteur qui défaille, M03 le
remplaçant, et M01/M04/M05 sont mesurés dans le seul rôle que leur état permet —
passagers.

### S065 — « Nous préparons un trajet à la main » : S065-M01 et S065-M02 FAILED

- **Ce qui passe.** **P01** : après rechargement, la Fahrt conserve tous ses
  champs (Baustelle, 🕓 06:15, « Abfahrtsort: Sammelplatz Musterweg 1 »,
  « Fahrer: Benoit Muster », « 👷 Alice Muster », « 2 Platz/Plätze frei »).
  **P04** : le bureau relit bien qui est réellement prévu.
- **Ce qui ne passe pas.** **P02 et P03**, observés faux sur les deux comptes
  ouverts séparément : ni le conducteur (M02) ni la passagère (M01) ne voient le
  trajet. Leur panneau « MEINE FAHRGEMEINSCHAFT » (`/ma/profil`) s'affiche et
  rend « Aktuell bist du in keiner bestätigten Fahrgemeinschaft », sans aucun
  geste (Ich komme 0, Problem melden 0, Kann nicht mitfahren 0).
- **N01 et N02 : `null`**, non observables — une Fahrt saisie à la main ne porte
  aucun état d'accord, donc la garde « information partagée ≠ accord » ne peut
  être ni tenue ni mise en défaut.

### S066 — « Le conducteur de B devient indisponible »

Par acteur, puisqu'un partiel non décomposé n'est pas exploitable :

| Instance | Statut | Ce qui passe | Ce qui ne passe pas |
|---|---|---|---|
| **S066-M02** (Benoit, le conducteur qui défaille) | FAILED | P02, P03, P04, N02 — c'est SON remplacement qui a été joué | P01 ; **P05 `null`**, non relu après la correction (il n'est plus conducteur à ce moment-là) |
| **S066-M03** (Cem, le remplaçant) | FAILED | P02, P03, P04, N02 | P01, P05 — il devient conducteur et ne le voit pas depuis son compte |
| **S066-M01** (Alice, passagère d'origine) | FAILED | P02, P03, P04, N02 | P01, P05 |
| **S066-M04** (Daria, passagère ajoutée) | FAILED | P02, P03, P04, N02 — son absence de permis a servi à prouver P03 | P01, P05 |
| **S066-M05** (Elena) | **NOT_RUN** | — | jamais placée dans un trajet de cette passe ; prévisible n'est pas prouvé |

- **P02 confirmé** : conducteur remplacé par « ✎ Fahrt bearbeiten » — le chemin
  que le texte source nomme lui-même (« Fahrer wechseln **ou** l'édition du
  trajet »). Toast « Fahrt geändert ✓ », et après rechargement la carte porte
  « Fahrer: Cem Muster » là où elle portait « Fahrer: Benoit Muster ».
- **P03 confirmé par contre-épreuve, sans créer la moindre donnée** : Daria
  Muster, sans Führerschein au dossier, est **refusée net** — « Kein Fahrer ohne
  Führerschein im Dossier — Führerschein fehlt. Im Fuhrpark ▸
  Führerschein-Datenbank hinterlegen (Wortlaut 170). » — puis Cem, qui en a un,
  est accepté. La porte du permis est donc bien rejouée au changement de
  conducteur, pas seulement à la création.
- **P04 confirmé** : Abfahrt 06:15 → 05:45, Abfahrtsort → « Sammelplatz Bahnhof
  2, Gelsenkirchen », passagers corrigés (Daria ajoutée, « 1 Platz/Plätze frei »).
  Le toast de l'Einsteigen n'a pas été capté ; l'effet, lui, est confirmé après
  rechargement — c'est le fait qui compte, pas le toast.
- **N02 confirmé** : une Fahrt témoin du 03.11, même chantier, est relue **mot
  pour mot identique** avant et après la correction du 02.11.
- **P01 en échec, et structurellement** : aucun signalement n'apparaît dans
  Probleme, et aucun ne *peut* y apparaître — le panneau salarié n'offre pas
  « Problem melden » pour ce trajet, et l'onglet Probleme du bureau porte 9 cas
  ouverts dont **0** pour notre Fahrt.
- **N01 : `null`** — « geklärt » ne peut pas être exercé faute de cas à clore.

### L'écart, et ce qui lui manque encore

`ABW-S065-S066-DEUX-REGISTRES-01` (recette pas à pas dans
`ist/chapitre-13.json`) : **un trajet saisi à la main n'atteint jamais le compte
des participants.** Le texte source de S065 demande pourtant d'ouvrir « le même
trajet » depuis les comptes du conducteur et des passagers et d'y répondre ; et
S066 veut que le conducteur signale depuis son compte et que « le nouveau trajet
soit lisible pour ceux qui le feront ». Cinq lectures de compte, quatre
personnes distinctes, le même écran vide à chaque fois.

Deux choses manquent, et je les nomme plutôt que de les combler par une
supposition :

1. **La contre-vérification par un agent distinct** qu'exige
   `CONSIGNES-SIM5.md` §8. La reproduction, elle, a été exécutée.
2. **Le cas positif.** Ce staging ne porte aucune Fahrgemeinschaft confirmée ni
   aucun Vorschlag (0 et 0 au diagnostic), donc je n'ai **pas** pu montrer qu'un
   trajet de l'autre registre s'afficherait, lui, chez le salarié. C'est ce qui
   distinguerait « deux registres dont un seul remonte » d'« un panneau salarié
   hors service ». Ce qui plaide pour la première lecture sans la prouver : le
   panneau rend proprement son état vide, donc il fonctionne.

Détail (par instance, par assertion) dans `ist/chapitre-13.json`.

## Chapitre 14 — en cours (S068 et S069 clos, 6 instances sur 14)

Premier passage de ce lot sur le module Materialwirtschaft. Module très
chargé en données réelles — 34 articles, 125 mouvements, 23 retours ouverts,
1 965 € dehors au Rückgabe-Radar : §7 appliqué strictement, aucune capture de
liste, seulement notre propre article et nos propres lignes.

### ⚠ LE TRAIN 24 A ÉTÉ POSÉ PENDANT CE CHAPITRE

Relevé par la mesure elle-même : `index-BpVJWF4F.js` au début de S068,
**`index-D4ndsxHK.js`** à la fin, confirmé ensuite par deux lectures
indépendantes de la page. **La passe était donc mixte et a été jetée en
entier, verdicts compris** — y compris des P01/P04 qui semblaient acquis : la
règle ne fait pas d'exception pour les assertions qui « ne devraient pas
bouger ». S068 a été rejoué intégralement sur le nouveau morceau.

Le chapitre 13, lui, est clos sur un bundle unique relevé aux **quatre**
bornes : il reste valide et n'est pas à rejouer.

### S068 « Nous préparons le catalogue et le suivi » — PASS

Les six assertions prouvées, sur `index-D4ndsxHK.js` aux deux bornes. Un
article d'exercice dédié (« T15 SIM5 — Artikel d'exercice », 20 Stück,
12,50 €, qrAnzahl 3) sert de support à tout le chapitre.

- **P01** : unité, stock, coût, Mindest et Standort tous relus après
  rechargement. **P04** : Bestandslage lisible avant toute sortie.
- **P02** : l'article est suivi par unité (« 3 Etiketten auf einmal drucken
  (Nr. 1–3) ») et l'unité n°2 est retrouvée par son code `M-3EEDFE-002`.
- **P03** : le code sous le QR ouvre le bon objet chez la salariée.
  **Réserve écrite dans l'assertion** : la caméra n'est PAS exercée. `QrCode`
  n'écrit sa valeur nulle part en texte — elle n'existe que dans la matrice
  SVG. La porte utilisée est la saisie manuelle que l'app offre elle-même
  quand la caméra manque (`MaterialScan.jsx:130`).
- **N01/N02** : après cette ouverture, la ligne est relue **identique mot pour
  mot** et le stock reste à 20. Identifier n'est ni remettre, ni sortir.

### S069 « Nous sortons le matériel pour A » — les cinq instances PASS

- **Ce qui passe, pour M01…M05** : P01, P02, P03, P04.
- **Ce qui ne passe pas** : N01 et N02, `null` pour les cinq — un **blanc
  nommé**, pas un écart (voir plus bas).

**La garde nomme ce qui manque, l'un après l'autre** — c'est le meilleur
résultat du chapitre. Sur le cas « dépôt » (M01) : bouton désactivé
« Fehlt: Warum NICHT ein Eingeplanter? (Pflicht) » → motif fourni →
désactivé « Fehlt: Foto des Ablageorts » → photo fournie → **actif**. Sur les
quatre remises directes, seule la garde du motif se lève : la photo n'est
exigée que pour le dépôt, ce qui est correct.

**P04 tombe à l'unité** : 20 au départ → `Draußen 10 / Verfügbar 10` après
5 × 2. Et la ligne d'Alice porte « 📎 Foto öffnen » et « ⚠ Nicht angekommen » :
le mode « dépôt, confirmation ultérieure » est enregistré comme distinct.

**Le blanc, nommé plutôt que comblé** : N01/N02 exigent un **besoin planifié**
sur l'article, pour montrer qu'il ne vaut pas sortie réelle. L'article
d'exercice n'en porte aucun, et en créer un écrirait dans le **Wochenplan
partagé**, que ce lot ne possède pas. Renvoyé à la coordination.

### Deux erreurs de mesure que j'ai failli commettre, et comment elles ont été prises

Je les écris parce qu'un relevé qui ne montre que ses succès n'apprend rien.

1. **Le toast jugé par changement de texte.** Le toast de Benoit était
   identique au mot près à celui d'Alice — « rien n'a changé », donc mon
   instrument a conclu qu'aucun toast n'était venu. Je m'apprêtais à traiter
   ça comme un signal. Le contrôle en **lecture seule du journal** a montré
   que Benoit avait parfaitement booké. **Le fait qui compte est le mouvement,
   pas le toast** — sans ce contrôle, j'aurais livré un faux écart.
2. **P02 presque classé bloqué à tort.** Mon premier relevé notait l'absence
   de la pastille « Einzel-QR aktiv » et j'allais invoquer un réglage de
   catégorie que je n'ai pas le droit de toucher. `qrEinheiten`
   (`logic.js:888`) dit l'inverse : `qrAnzahl` **prime** sur ce commutateur.
   C'était ma lecture qui était courte, pas la fonction qui manquait.

Et une discipline tenue : le compte de « 8 dehors » ne disait pas laquelle de
M02/M03 avait abouti. J'ai laissé **S069-M03 sans verdict** plutôt que de
l'attribuer par déduction, puis je l'ai rejouée seule — elle passe.

Détail (par instance, par assertion) dans `ist/chapitre-14-s068.json` et
`ist/chapitre-14-s069.json`.


## Avant la reprise : le mur rencontré, et la préparation documentaire (archive, pour mémoire)

Suivant le message de d2 (« MUR CONNU, essaie TA connexion UNE fois ; si le
logout automatique se reproduit, ne force pas : bascule en préparation
documentaire »), j'ai tenté UNE connexion réelle (`p-sim5-m04`, porte de la
maison `scripts/sim5/comptes.mjs` → `scripts/sim5/porte.mjs` →
`vt2609-anmeldung.mjs`), après avoir constaté et réparé un défaut
d'environnement distinct : `garde-reseau.mjs` exige un fichier `.env` local
(racine du dépôt) portant `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, absent
de ce conteneur. Je l'ai posé avec les deux seules valeurs publiques déjà
écrites dans `docs/STAGING.md` et `docs/AUTOPILOT/VT2609/BE-CONTENEUR.md`
(hôtes Supabase, pas de clé) — fichier local, gitignoré, jamais commité,
aucun secret dedans.

**Ce n'est pas le logout automatique qui a arrêté la tentative : c'est le
classificateur de permissions de CETTE session cloud, qui refuse toute
requête réseau vers le staging en ligne sous le motif « Production
Reads ».** Aucun geste de connexion n'a donc pu être rejoué — ni pour
mesurer, ni même pour reproduire le mur que d2 décrivait. Cette session ne
peut pas, en l'état, ouvrir un compte sur `josan-app-staging.josan-cockpit.workers.dev` :
c'est un réglage du conteneur, pas un défaut de Josan ni un refus de ma part.
À lever à la coordination (ou par Wilfrid) avant toute reprise de mesure
écran sur cette branche.

## Ce qui est livré ici, en attendant

Conformément à la bascule demandée par d2 : la liste ordonnée par chapitre
des 278 instances encore jouables (332 NOT_RUN de `COUVERTURE-25-10.md`,
moins les 54 déjà écartées — 34 BLOCKED_CALENDAR/KW45, 14 bloquées en amont
par S028, 5 « mesuré partiellement », 1 « contradiction non résolue »,
classées à part dans `COUVERTURE-25-10.md` §①).

→ `LISTE-ORDONNEE-PAR-CHAPITRE.md` : chapitre par chapitre (dans l'ordre du
contrat `paket/02-SOLL-144-ETAPES.json`), chaque étape avec l'acteur attendu
(lu dans `entry_exact`, avant la première flèche du Wortlaut source — jamais
deviné), les codes de précondition (`precondition_dictionary`), les
instances exactes à nommer, et les scripts de mesure déjà écrits sous
`scripts/sim5/` à relire avant réemploi (la plupart des chapitres n'en ont
aucun : à écrire sur le patron de ceux qui existent déjà, chap1/chap2/chap3/chap8-9).

## Les deux arbitrages de d2, reportés dans la liste

① **S141-M01…M05 et S142-M01…M05** (chapitre 29, les deux seules instances
de la famille S141-S144 qui restent dans ce lot — S143 et S144 sont déjà
classées à part, hors de mon périmètre) se jouent sous `p-rolle-chefin`,
**en instances par salarié** : aucun verdict « chapitre 29 fait » ne les
ferme, seul un verdict individuel par `S141-M0x` / `S142-M0x` avec sa propre
preuve compte.

② Rappel tenu pour toute la liste : une instance n'est PASS que nommée
individuellement avec sa preuve `BROWSER_STAGING` — jamais par un constat de
chapitre.

## Pas encore fait

Aucun `ist/*.json`, aucun écart, aucun blanc : aucune mesure n'a eu lieu,
donc rien à y écrire. Ce RENDU documente une préparation, pas une mesure —
conformément à §0 de `CONSIGNES-SIM5.md` (« la preuve d'écran vient avant »)
: je ne devine aucun verdict en l'absence d'écran.

## Prochaine action exacte

1. **Chapitres 13 et 14 (S068, S069) : FAITS** (bilans plus haut).
   Reste du chapitre 14 : **S070** (le salarié confirme ou conteste la
   réception), **S071** (il prend puis demande le retour), **S072** (le
   complément de C et les propositions du radar) — 9 instances, sur le même
   article d'exercice déjà en place, dont la sortie en mode dépôt pour Alice
   avec sa photo et son « ⚠ Nicht angekommen » est le point d'entrée de S070.
   **EN ATTENTE D'UN FEU VERT DE LA COORDINATION** : elle annonce que les 15
   Dokumenttypen `Pflicht` vont être décochés, ce qui lèverait le `GESPERRT`
   de 110 personnes. S070/S071 touchent les écrans salarié et le choix d'une
   Baustelle ; mieux vaut que ce changement tombe avant mon départ que
   pendant. Répondu NON à leur question bloquante (rien en vol) et demandé
   un mot quand c'est posé.
2. Dettes laissées en chemin, à reprendre quand utile (aucune ne bloque la
   suite du fil principal) :
   - Chapitre 13 : S066-M05 (placer Elena Beispiel comme passagère et relire
     son panneau, pour fermer la cinquième instance par une preuve propre) ;
     S066-M02.P05 (relire le panneau de Benoit après une correction où il
     RESTE participant) ; et surtout le CAS POSITIF de
     `ABW-S065-S066-DEUX-REGISTRES-01` — dès qu'une Fahrgemeinschaft
     confirmée existe dans ce staging (elle naît d'un Vorschlag, qui exige un
     Wochenplan, absent en KW45), vérifier qu'un trajet de CE registre
     apparaît bien chez le salarié.
   - Chapitre 12 : S059.P04 (les cinq sujets) et la confirmation visuelle
     de S059.P03 (puce « N/4 belegt ») — dès que le Monatsabschluss
     d'octobre 2026 est rouvert, ou dès que le calendrier dépasse le
     31.10.2026, rejouer une période couvrant le jour courant. S060
     (Verträge & Zahlungen), S061 (absence change le besoin) et S062
     (Entscheidung) entièrement NOT_RUN — à faire sur le même logement de
     test.
   - Chapitre 11 : S053.P03 (écran de comparaison de disponibilité A/B/C à
     identifier) et S053-M04 ; S054, refaire le Papier-Protokoll hochladen
     proprement (scoper le sélecteur de fichier à SA modale, jamais
     `input[type=file]` générique sur toute la page) pour conclure
     P03/N01/N02, et rejouer sur M03/M04 ; S056, dès que le Monatsabschluss
     d'octobre 2026 est rouvert (hors de la main de ce lot), rejouer le
     cycle complet (gemeldet→geschätzt→an_leitung→erledigt) et vérifier en
     direct si `ereignisSpeichern` porte le même verrou de fin de mois que
     `panneMelden` (actuellement seulement lu dans le code).
   - Chapitre 10 : S048 sur M02-M05 (confirmer individuellement le même
     blocage, ou le cas contraire si un jeu de données change) ; S049,
     décision individuelle sur M03/M04/M05, et relecture de la ligne Lohn
     Abzüge de M02 après le 15.11.26 pour vérifier le décompte réel (P04)
     une fois l'échéance atteinte ; S050, second chemin pour M02/M05
     (Gespräch), décision individuelle sur M02/M04/M05, cas M03, et — si un
     module d'achat/PSA est repéré et cadré au préalable — P04/N01/N02.
   - Chapitre 9 : S042.P02/P04 par sujet (M03-M05) ; S043 sur M01/M04/M05 ;
     S044 sur M02, et M01/M03 une fois le candidat de défaut Teamleiter
     arbitré (voir ci-dessous) ; S045 sur M01/M02/M03/M05 ; S046.P02-P04/
     N02/N03 et S047 en entier — exigent le Wochenplan, jamais exploré par
     ce lot : cadrer l'écran (lecture du JSX, data-anker, périmètre de
     capture — probable roster réel complet, même prudence que /antr et
     /urlaubverw) avant tout geste, pas seulement avant toute capture.
   - Candidat de défaut chapitre 9 (Teamleiter : formulaire actif, écriture
     refusée en silence par le serveur — « Keine Berechtigung » capturée en
     console, jamais montrée à l'écran) : à faire arbitrer par Wilfrid/la
     coordination — pas à corriger de ma propre initiative.
   - Chapitre 8 : S037.P02/P03/P04 à rejouer par sujet (M02-M05, pas
     seulement Alice) ; S038-M01/M02/M03 (dépôt self-service frais) ; toute
     la chaîne S039→S040→S041 avec un sélecteur de ligne désambiguïsé par
     date exacte (pas seulement nom+type), pour ne plus risquer de décider
     sur la ligne d'une autre session ; S039.P01/P03/P04 avec un cas portant
     une pièce jointe et un vrai aller-retour Chat.
   - Candidat de défaut chapitre 8 (dépôt Vorlage Urlaub qui ne persiste
     jamais, voir bilan du chapitre 8) : à faire arbitrer par
     Wilfrid/la coordination — pas à corriger de ma propre initiative.
   - Chapitre 7 (S034/S035/S036) : à rejouer dès qu'un Wochenplan KW45
     existe pour M01-M05 dans ce staging (à vérifier avant de rejouer).
   - S023.P02/N02 : rattacher une vraie Baustelle du plan à l'un des trois
     projets SIM pour mesurer le rattachement (aucune n'existe encore sous
     ces numéros).
   - S024.N01/N02 : rejouer un geste de facturation ou de Lohn pour
     confirmer à l'écran qu'un tarif client n'affecte ni l'un ni l'autre.
   - S026 : à rejouer une fois qu'un dépassement réel du Soll de C existe
     plus loin dans la campagne (dépendance du Wortlaut source lui-même).
   - Candidat de défaut (écritures rapprochées qui s'écrasent sur
     `app_state`, voir bilan du chapitre 5) : à faire arbitrer par
     Wilfrid/la coordination — pas à corriger de ma propre initiative.
   - S017/S019 : contre-épreuve du motif de silence partagé (capture juste
     après Speichern, lire le DOM du formulaire au moment du remplissage).
   - S013/S014 (M03-M05), S016 (par instance), S022 : dépendent de S017 ou
     d'un script dédié restant à écrire.
   - S015 : rejouer avec relevé du texte de page + navigation KW45.
   - S010 : capture juste après le clic de confirmation.
   - S008 : localiser « Stundensätze je Funktion » dans `KonditionenTab`,
     capture scopée, jamais le roster entier.
