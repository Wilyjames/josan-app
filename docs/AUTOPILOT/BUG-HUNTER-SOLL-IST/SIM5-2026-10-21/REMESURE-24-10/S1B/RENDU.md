# S1B · RE-MESURE du 24.10.2026 — comptes p-sim5-m01, p-sim5-m02, p-sim5-m03

Ligne S1B, sous-agent de d2 (coordination). Périmètre reçu : les trois comptes
Mitarbeiter `p-sim5-m01`, `p-sim5-m02`, `p-sim5-m03`, et aucun autre (ni
bureau, ni m04/m05). Branche : `sim5-remesure-s1b`, base `origin/sim5/kampagne`.

## Tête

- **Build servi au moment de cette passe** : `index-Cj1OXjO1.js` — différent de
  tous les builds déjà documentés dans `CONSIGNES-SIM5.md` §0 ter (dernier en
  date : `index-DDW1eYaE.js`, `f7c4044bd`, 21.10 18h52). Confirme que des
  correctifs ont bien été posés depuis.
- **Essai de fumée** : les trois comptes s'ouvrent proprement (3/3,
  `evidence/fumee/RESULTATS-2026-10-24T17-58-29-074Z.json`), maison posée,
  aucun bandeau de refus.
- **Monde** : staging en ligne, garde réseau posée (`.env` minimal local,
  gitignored, jamais commis). Aucune écriture vers la production.
- **Rien ressemé** : aucun compte créé, aucun objet de jeu recréé. Tout ce qui
  suit est une LECTURE du monde déjà semé (+ une vérification de code, jamais
  une correction).

## Lot 2 — 24.10, suite (S071 et S038 joués pour de vrai)

Bascule constatée avant de reprendre : build passé de `index-Cj1OXjO1.js` à
**`index-Biw7pYda.js`** entre les deux passes. Rien n'avait été fermé "PASS"
sur l'ancien build (tout était blanc), donc rien à rejouer pour cause de
bascule — juste une vérification indépendante que `sim5/kap-06-planung`
(`5c2a31f6`, « S1-planung précondition T3 non remplie, j'attends ») confirme
toujours le même blocage KW45 que celui observé ci-dessus, de l'extérieur.

**S071 (Material — prendre puis demander le retour), M01/M02/M03 : PASS.**
Le script hérité `chap14-s071-ruecknahme.mjs` (`sim5/kap-ma`, écrit sur un
build antérieur) butait sur un `input[type=file]` introuvable : le premier
clic sur la carte n'ouvre plus directement le formulaire de retour, il ouvre
d'abord une modale intermédiaire (QR-code + compteurs) qu'il faut refermer
par son propre bouton « Zurückbringen (ins Lager) » avant d'atteindre le
vrai formulaire — un geste en plus, pas un écart (dérive de sélecteur par
rapport à l'ancien build, corrigée dans le script, commentée en place). Une
fois corrigé : les trois comptes ont soumis leur retour (3 unités MAT-DUR-01
chacun sauf M02/M03 à 1), toast `✓ Rückgabe zur Prüfung eingereicht`,
rechargement complet relu : `⏳ 3 zur Prüfung eingereicht — Bestand noch
unverändert` (ou 1, selon le compte) — la conservation du stock est
respectée (le Bestand ne bouge pas avant validation du Material-Manager),
comme le veut la doctrine §0 ter. Preuves :
`evidence/S071-p-sim5-m0{1,2,3}/`.

**S038 (Anträge — le salarié dépose SA PROPRE demande), M01/M02/M03 : PASS.**
Même famille de dérive sur le script hérité `chap8-s038-m03-autoservice.mjs` :
le sélecteur `label:has-text("Von") input[type="date"]` ne matchait plus,
car le label est un SIBLING du champ, pas un wrapper (`<label>Von</label>
<span class="datum-feld"><input type="date">…`). Corrigé en ciblant les deux
`input[type="date"]` de la modale par position (Von puis Bis, ordre DOM
confirmé). Un Urlaub propre (sans chevaucher les Urlaub déjà existants côté
Verwaltung) déposé pour chaque compte : M01 2026-11-12, M02 2026-11-13, M03
2026-11-16 — toast `Antrag gesendet`, rechargement complet relu : la demande
apparaît avec le statut **EINGEREICHT**, le texte saisi est fidèlement
repris. Le blanc `BLANC-S1B-S038-JAMAIS-AUTOSERVICE` est donc **fermé** :
le dépôt self-service fonctionne sur les trois comptes. Preuves :
`evidence/s1b-S038-p-sim5-m0{1,2,3}/`.

**S073 (Kraftstoff — le salarié prépare sa demande) : constat utile, pas
fermé.** Le bouton ouvre un écran dédié (pas une modale) « Meine Anfragen /
+ Neue Anfrage », assistant en 5 étapes (Schicht → Start → Umwege → Fahrzeug
→ Senden). Sans Schicht planifiée (cause déjà nommée, blanc KW45), l'étape 1
exige de choisir une « Besonderheit » (Sonstiges) et un motif — fait, rouge
levé. **L'étape 2 (Start) révèle un fait concret, lié au blanc déjà
nommé** : le champ STARTADRESSE est annoncé « vorausgefüllt aus deinem
Profil » mais arrive VIDE à l'écran (`evidence/diag-s073-step2b/step2-apres.png`)
— cohérent avec `BLANC-S1B-S004-S012-PROFIL-ADRESSE` (adresse jamais
saisie) : le pré-remplissage ne peut rien pré-remplir depuis un champ vide.
Pas classé écart : conséquence logique du blanc amont, pas un défaut propre
à Kraftstoff. Complétion (saisie d'une adresse valide via l'autocomplétion,
étapes 3-5, envoi) différée à la prochaine passe — non soumis, aucune
écriture réelle faite sur cette instance.

**S108 (QM — Abweichung melden) : reconnaissance faite, geste différé.**
Le formulaire (Was ist passiert ? / Wo ? / Wann ? déjà pré-rempli à
aujourd'hui / Beschreibung) s'ouvre inline sur l'onglet Heute, pas en
modale — repéré, pas encore rempli ni envoyé cette passe.

## Chiffres joués cette passe

24 instances du Plan de jeu portent un compte `p-sim5-m0[123]`
(`PLAN-DE-JEU.md`) : S004, S012, S018, S021, S032, S033, S038, S042, S046,
S048, S049, S050, S051, S056, S063, S066, S070, S071, S073, S079, S089, S108,
S112 — soit 69 instances-comptes (3 × 23, S079/S089 ont un mode ALLOW/DENY
différent par salarié). Sur ces 69 :

- **Lues à l'écran et conclues cette passe** : 24 (balayage des 7 onglets ×
  3 comptes + navigation KW45 × 3 comptes + lecture de code pour trancher un
  cas).
- **Blancs nommés** : 14 lignes d'instance (détail ci-dessous), toutes avec
  cause exacte.
- **Écart candidat nommé** : 2 (un retenu, preuve à l'écran + code ; un
  écarté, comportement voulu confirmé par le code et son test).
- **Non rejouées cette passe, par prudence d'écriture partagée** : le reste
  (gestes qui écriraient sur un stock de matériel ou créeraient un nouvel
  Antrag partagé par le monde du jeu — différés, voir §"Non fait").

## ÉCARTS

### ÉCART CANDIDAT retenu — bandeau Assistant persistant sur un Urlaub STORNIERT (M02)

**Compte** : `p-sim5-m02`. **Écran** : `heute` et `antr` (et repris sur
`material`/`profil`) — bandeau « JOSAN DENKT MIT · 💬 ASSISTENT · Ein Antrag
von dir wartet noch auf eine Antwort. · urlaub · Warum? · Erledigen ».

**Preuve d'écran** : `evidence/balayage-p-sim5-m02/heute.png`,
`evidence/balayage-p-sim5-m02/antr.png` ;
`evidence/balayage-journal/p-sim5-m02-2026-10-24T18-03-48-168Z.json`.

**Le fait** : l'onglet `antr` de M02 montre un Urlaub/Abwesenheit
02.11-25.11 → 25.11.2026, « telefonisch gemeldet — erfasst von Verwaltung ·
SIM5 chapitre 8 (S041) — destiné à être accordé puis annulé pour prouver le
storno », statut affiché **STORNIERT**. Un Antrag annulé est un Antrag clos :
rien n'attend plus de geste. Pourtant le bandeau Assistant continue de
réclamer une réponse sur ce même Antrag, sur quatre onglets différents.

**Piste de cause (lecture de code, APRÈS la preuve d'écran, pour comprendre —
pas pour juger seule)** : `src/lib/smart/beifahrerMitarbeiter.js` délègue à
`antragOffen()` (`src/modules/antraege/logic.js:113`), qui ne connaît que
`ANTRAG_ERLEDIGT = ["abgelehnt", "abgezogen", "umgesetzt", "entfallen"]`
(l.102-107). **`"storniert"` n'y figure pas.** `src/modules/abwesenheit/logic.js`
porte pourtant son propre statut `storniert` (l.206) comme une transition
JOUÉE, distincte des statuts `antraege/logic.js`. Si le pont qui alimente le
compteur de l'Assistant ne traduit pas ce `storniert` d'Abwesenheit vers un
état fermé reconnu par `antragOffen`, un Urlaub annulé reste « ouvert » pour
l'Assistant indéfiniment — exactement le symptôme vu à l'écran.

**Statut** : ÉCART CANDIDAT, preuve d'écran posée, cause probable nommée mais
pas encore contre-vérifiée par une seconde ligne ni par un test rouge. Nom
proposé : `ABW-CANDIDAT-ASSISTENT-URLAUB-STORNIERT-01`. Route probable : O2
(`src/lib/smart/beifahrerMitarbeiter.js`, `src/modules/antraege/logic.js`) ou
O3 (`src/modules/abwesenheit`), à trancher par la ligne qui corrige.

### PAS UN ÉCART — même bandeau sur un Urlaub GENEHMIGT (M03)

**Compte** : `p-sim5-m03`. Même bandeau Assistant, pour un Urlaub
2026-11-10 → 2026-11-10, « erfasst von Verwaltung · fixture INC-B-LEAVE »,
statut affiché **GENEHMIGT**.

Ce n'est **pas** un écart : `antragOffen("genehmigt")` rend délibérément
`true` — comportement voulu et testé
(`src/modules/antraege/__tests__/antrag-offen.test.js:37`,
`src/lib/smart/__tests__/smart-e-verbunden.test.js:395`, commentaire n°69 du
11.08 dans `antraege/logic.js` l.82-99 : « un Tausch/Vorschuss/Urlaub
`genehmigt` n'est PAS la fin, quelqu'un doit encore agir — poser `genehmigt`
comme fermé a déjà fait annoncer "0 offen" alors que deux gestes
attendaient »). Le bandeau nommant un Urlaub approuvé comme "en attente" est
donc la règle de la maison, pas un défaut. Noté ici pour qu'aucune ligne
suivante ne le recompte.

### ÉCART CANDIDAT — Nachweis dupliqué sur le Profil de M01

**Compte** : `p-sim5-m01`. **Écran** : `profil`, section « MEINE NACHWEISE ».
**Preuve** : `evidence/balayage-p-sim5-m01/profil.png` ;
`evidence/balayage-journal/p-sim5-m01-2026-10-24T18-00-17-382Z.json`.

**Le fait** : M01 porte DEUX entrées Nachweis strictement identiques
(« Prüfungsschein 150 SA Sakra · gültig bis 2027-11-02 »), chacune avec son
propre bouton de suppression (×) — donc deux enregistrements distincts, pas
un simple doublon d'affichage. M02 et M03 ne portent chacun qu'UNE entrée de
leur qualification active respective.

**Pas tranché** : fixture intentionnelle (cas de doublon à tester) vs
écriture dupliquée par un geste antérieur (ex. un S012 rejoué deux fois sans
relire l'état avant d'écrire) vs rendu qui compte deux fois la même ligne.
Nom proposé : `ABW-CANDIDAT-NACHWEIS-DOUBLON-M01-01`. Pas de route de
correction proposée ici — la cause doit être distinguée avant.

## BLANCS (cause nommée)

| Blanc | Comptes | Cause exacte |
|---|---|---|
| `BLANC-S1B-S032-S033-KW45-VIDE` | M01, M02, M03 | L'onglet Plan affiche « 0 Einsätze » à la semaine KW45 (02.11-08.11.26, la semaine FIN de la fixture) pour les trois comptes (`evidence/s1b-plan-kw45-p-sim5-m0{1,2,3}/plan-kw45.png`). Aucune mission A/B/C n'est visible côté salarié pour cette semaine, alors que les Baustellen elles-mêmes existent déjà (Material en est sorti dès le 21-22.10 vers « Musterstadt A » et « Musterstadt B »). **Cause non tranchable depuis un compte salarié seul** : soit le Wochenplan KW45 n'a pas encore été publié/affecté pour M0x côté Einsatzleitung (hors de mon périmètre de comptes, je n'ouvre pas `p-rolle-einsatzleiter`), soit une affectation existe mais ne s'affiche pas. S032 et S033 sont donc **non démontrables** cette passe : rien à confirmer, rien à refuser. |
| `BLANC-S1B-S021-PSA-SANS-MISSION` | M01, M02, M03 | S021 (vérifier sa PSA pour LA mission) suppose une mission identifiée ; conséquence directe du blanc ci-dessus. |
| `BLANC-S1B-S004-S012-PROFIL-ADRESSE` | M01, M02, M03 | Profil → « Meine Angaben — 1 unvollständig / KEINE STARTADRESSE HINTERLEGT » pour les trois comptes. Jamais saisie par le salarié ni par un geste bureau antérieur. L'app nomme elle-même cette adresse comme base du calcul Kraftstoff ; a un effet concret observé au lot 2 sur S073 (voir ci-dessus). |
| `BLANC-S1B-S079-DEPEND-S032` | M01 (ALLOW), M02 (DENY), M03 (ALLOW) | Le contrat (`PLAN-DE-JEU.md` l.774-778) fait dépendre S079 de S027, S028, S032, S078. S032 étant bloqué (ci-dessus), le cas ALLOW (M01/M03, Sakra-Mappe) n'a aucun contexte de mission à montrer. Pour le cas DENY (M02), le widget visible « Abweichung melden » sur `heute` (`evidence/balayage-p-sim5-m02/heute.png`) semble être un outil générique de signalement (`MaAbweichungMelden`), distinct de la Sakra-Mappe nommée par le contrat (`SakraMappe.jsx`) — je ne tranche pas un DENY sur un écran qui n'est peut-être pas celui visé. |
| `BLANC-S1B-S089-DEPEND-S084` | M01 (DENY), M02 (DENY), M03 (ALLOW) | Dépend de S028 et S084 (dépôt du scan LNW signé par la Sakra, chapitre 17-18). Aucune preuve que S084 ait eu lieu cette passe. |
| `BLANC-S1B-S018-AUCUNE-UNTERWEISUNG` | M01, M02, M03 | Profil → « MEINE UNTERWEISUNGEN & SCHULUNGEN » affiche identiquement « Noch keine Unterweisung eingetragen » pour les trois comptes. Cause non tranchable depuis le compte salarié : soit S017 (Verwaltung crée une Schulung, chapitre 4) n'a pas encore été joué pour M0x, soit il l'a été mais ne se répercute pas à l'écran salarié — point à surveiller si une ligne bureau confirme l'avoir créée. |
| ~~`BLANC-S1B-S038-JAMAIS-AUTOSERVICE`~~ | ~~M01, M02, M03~~ | **FERMÉ lot 2** : dépôt self-service PASS sur les trois comptes (voir « Lot 2 » ci-dessus). |
| `BLANC-S1B-S042-S046-S048-S049-S050-S051-NON-REJOUES` | M01, M02, M03 | Maladie, échange, Vorschuss, entretien/besoin, Check-in : boutons tous présents et accessibles sur l'onglet `antr` (Kraftstoff/Urlaub/Krankmeldung/Gespräch/Sonstiger Antrag/Schicht-Tausch/Vorschuss/Check-in), mais le geste n'a pas été rejoué cette passe. Check-in (S051) dépend en outre d'être sur une Schicht du jour (08:00-16:30) — les trois comptes affichent « Für heute steht keine Schicht in deinem Plan » / « Nichts offen » : BLOCKED_CALENDAR tant qu'aucune Schicht du jour n'existe. |
| `BLANC-S1B-S056-NON-REJOUE` | M01, M02, M03 | Panne Fuhrpark non rejouée cette passe. Un écart antérieur existe dans l'historique (`ABW-S054-M01-FAHRZEUG-NON-AFFICHE` / `ABW-FUHRPARK-03`, mesuré le 22.10 sur un build antérieur) — non recontre-vérifié sur le build actuel `index-Cj1OXjO1.js` cette passe. |
| `BLANC-S1B-S063-S066-SECTIONS-ABSENTES` | M01, M02, M03 | Le Profil (section complète lue, `innerText` jusqu'à « NOTFALLKONTAKT ») ne montre aucune section Unterkunft/Fahrgemeinschaft/Fahrzeug pour aucun des trois comptes, alors que le contrat les situe dans ce même écran (`MaUnterkunftPanel`, `MaFahrgemeinschaftPanel`, App.jsx:20107-20119). Cause probable : rendu conditionnel à un rattachement (séjour/trajet) pas encore fait pour la semaine FIN — cohérent avec le blanc KW45 ci-dessus, non tranché davantage. |
| `BLANC-S1B-S070-UBERGABE-ABSENTE` | M01, M02, M03 | Matériel bien présent et assigné (origine 21-22.10, avant cette ligne). Mais aucune carte « Übergabe à confirmer/contester » n'est visible : le matériel apparaît déjà sous « NOCH BEI MIR » sans geste de réception proposé au salarié. S070 (confirmer/contester la réception) n'est donc pas démontrable comme guidé par un écran de confirmation — à vérifier si la sortie a eu lieu par un chemin (Disposition) qui saute ce geste côté salarié. **Reste ouvert** (S071, le retour, est désormais PASS — voir Lot 2 — mais ne referme pas S070, un instant distinct du contrat). |
| ~~`BLANC-S1B-S070-S071-GESTE-DIFFERE`~~ (S071 seul) | ~~M01, M02, M03~~ | **FERMÉ lot 2** : S071 joué et PASS sur les trois comptes (toast + rechargement + conservation du stock prouvée). |
| `BLANC-S1B-S073-EN-COURS` | M01 (sondé) ; M02, M03 non sondés | Assistant 5 étapes atteint l'étape 2 (Start), bloqué par l'absence d'adresse de départ pré-remplie (conséquence de `BLANC-S1B-S004-S012-PROFIL-ADRESSE`). Non soumis. M02/M03 pas encore essayés. |
| `BLANC-S1B-S108-GESTE-DIFFERE` | M01, M02, M03 | « Abweichung melden » (0 signalé, « Du hast noch nichts gemeldet ») disponible sur `heute` pour les trois comptes. Geste additif et a priori sans risque pour le monde partagé, mais non exécuté cette passe par prudence (créerait un objet réel côté Qualitätsstelle) — décision laissée à la prochaine passe. |
| `BLANC-S1B-S112-DEPEND-MISSIONS` | M01, M02, M03 | Le Chat montre le Schwarzes Brett (3 Anschläge non confirmés) et les Schichten/Disposition, mais aucun échange nommé sur un chantier B spécifique — cohérent avec l'absence de missions assignées (même cause racine que S032/S033). |
| `BLANC-S1B-S012-M02-JAMAIS-JOUE` | M02 seul | M01 et M03 portent chacun un artefact `SIM5-S012-<timestamp>` dans leurs Nachweise (preuve qu'un dépôt de document a déjà été mesuré pour eux par une session antérieure). **M02 n'en porte aucun** — seule sa qualification `Prüfungsschein 100 SI Sicherungsposten` figure, rien qui ressemble à un geste S012. Candidat à rejouer en priorité la prochaine passe : c'est le seul des trois comptes où S012 reste un vrai blanc, pas une simple non-reprise. |

## Détail par instance (23 étapes × compte)

| Étape | M01 | M02 | M03 |
|---|---|---|---|
| S004 (profil) | lu — « Meine Angaben 1 unvollständig » (adresse non saisie) | idem | idem |
| S012 (Nachweis) | artefact `SIM5-S012-…` présent — déjà joué avant moi | **BLANC — jamais joué** | artefact `SIM5-S012-…` présent — déjà joué avant moi |
| S018 (formations) | BLANC — aucune Unterweisung | BLANC | BLANC |
| S021 (PSA mission) | BLANC — dépend de S032 | BLANC | BLANC |
| S032 (confirme A) | BLANC — 0 Einsätze KW45 | BLANC | BLANC |
| S033 (hésite/refuse B) | BLANC — idem | BLANC | BLANC |
| S038 (dépôt congé) | **PASS** (lot 2, 2026-11-12, EINGEREICHT) | **PASS** (lot 2, 2026-11-13, EINGEREICHT) | **PASS** (lot 2, 2026-11-16, EINGEREICHT) |
| S042 (signale maladie) | non rejoué | non rejoué | non rejoué |
| S046 (indispo/conflit) | non rejoué | non rejoué | non rejoué |
| S048 (échange) | non rejoué | non rejoué | non rejoué |
| S049 (Vorschuss) | non rejoué | non rejoué | non rejoué |
| S050 (entretien/besoin) | non rejoué | non rejoué | non rejoué |
| S051 (Check-in) | BLANC — pas de Schicht aujourd'hui | BLANC | BLANC |
| S056 (panne Fuhrpark) | non rejoué (écart historique non recontre-vérifié) | non rejoué | non rejoué |
| S063 (séjour) | BLANC — section absente du Profil | BLANC | BLANC |
| S066 (trajet) | BLANC — section absente du Profil | BLANC | BLANC |
| S070 (confirme/conteste réception) | BLANC — pas de carte Übergabe | BLANC | BLANC |
| S071 (prend puis rend) | **PASS** (lot 2, 3× MAT-DUR-01) | **PASS** (lot 2, 1× MAT-DUR-01) | **PASS** (lot 2, 1× MAT-DUR-01) |
| S073 (Kraftstoff) | en cours (étape 2/5, bloqué par l'adresse vide) | non rejoué | non rejoué |
| S079 (DENY M02 / ALLOW M01,M03) | BLANC — dépend de S032 | BLANC — écran ambigu | BLANC — dépend de S032 |
| S089 (DENY M01,M02 / ALLOW M03) | BLANC — dépend de S084 | BLANC | BLANC — dépend de S084 |
| S108 (QM signale) | BLANC — geste possible, différé | BLANC | BLANC |
| S112 (échange terrain/bureau) | BLANC — dépend des missions | BLANC | BLANC |

Aucune case n'est laissée « verte » sans preuve : toute case au-dessus d'un
geste non rejoué dit « non rejoué », jamais « PASS ».

## SOLL possiblement périmé (24.10)

Rien de nouveau trouvé cette passe qui contredirait un SOLL écrit avant le
24.10 : les écarts/blancs relevés portent sur des gestes (ou leur absence),
pas sur une règle métier. Si une ligne ultérieure découvre qu'une décision du
24.10 a changé le Soll d'un de mes blancs (ex. le Check-in, le plancher de
8 h Istzeiten), elle le signale — je n'ai pas eu cette information cette
passe.

## Non fait, et pourquoi

- **Lot 2 a écrit pour de vrai** (S071 ×3, S038 ×3), chaque fois relu par
  rechargement complet avant d'être compté PASS — jamais sur le seul toast.
- **S056, S073 (complet), S108, S042/S046/S048/S049/S050** : boutons et
  écrans confirmés accessibles, geste pas encore mené à bien ou pas encore
  tenté. S073 a été poussé jusqu'à l'étape 2/5 pour M01 (voir Lot 2) puis
  arrêté, sans écriture.
- Aucun script n'a été exécuté en double sur un même geste une fois le
  premier essai concluant (pas de « 3ᵉ tentative à l'aveugle ») ; les
  dérives de sélecteur rencontrées (S071, S038) ont chacune été corrigées
  après UN diagnostic ciblé, jamais rejouées à l'identique en boucle.

## Prochaine action exacte

Si cette ligne reprend : vérifier le `build_servi` en premier (deux
bascules déjà vues en une journée), puis jouer dans l'ordre Kraftstoff
(S073, reprendre à l'étape 2 avec une adresse valide — l'autocomplétion
n'a pas encore été sondée), QM (S108, formulaire repéré), puis Krankmeldung/
Tausch/Vorschuss/Gespräch (S042, S046, S048, S049, S050) sur le même modèle
que S038 (diagnostic d'un seul compte, correction du script hérité si
nécessaire, puis les trois comptes). Chaque geste relu par rechargement et
versé dans ce même dossier. Le blanc KW45 (S032/S033 et toute sa cascade :
S021, S079, S089, S112) reste hors de ma portée : il appartient à la ligne
qui tient le Wochenplan (einsatzleiter), pas à S1B — à re-sonder au prochain
passage, au cas où le chantier `sim5/kap-06-planung` aurait avancé.
