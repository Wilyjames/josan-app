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
| `BLANC-S1B-S079-DEPEND-S032` | M01 (ALLOW), M02 (DENY), M03 (ALLOW) | Le contrat (`PLAN-DE-JEU.md` l.774-778) fait dépendre S079 de S027, S028, S032, S078. S032 étant bloqué (ci-dessus), le cas ALLOW (M01/M03, Sakra-Mappe) n'a aucun contexte de mission à montrer. Pour le cas DENY (M02), le widget visible « Abweichung melden » sur `heute` (`evidence/balayage-p-sim5-m02/heute.png`) semble être un outil générique de signalement (`MaAbweichungMelden`), distinct de la Sakra-Mappe nommée par le contrat (`SakraMappe.jsx`) — je ne tranche pas un DENY sur un écran qui n'est peut-être pas celui visé. |
| `BLANC-S1B-S089-DEPEND-S084` | M01 (DENY), M02 (DENY), M03 (ALLOW) | Dépend de S028 et S084 (dépôt du scan LNW signé par la Sakra, chapitre 17-18). Aucune preuve que S084 ait eu lieu cette passe. |
| `BLANC-S1B-S018-AUCUNE-UNTERWEISUNG` | M01, M02, M03 | Profil → « MEINE UNTERWEISUNGEN & SCHULUNGEN » affiche identiquement « Noch keine Unterweisung eingetragen » pour les trois comptes. Cause non tranchable depuis le compte salarié : soit S017 (Verwaltung crée une Schulung, chapitre 4) n'a pas encore été joué pour M0x, soit il l'a été mais ne se répercute pas à l'écran salarié — point à surveiller si une ligne bureau confirme l'avoir créée. |
| `BLANC-S1B-S038-JAMAIS-AUTOSERVICE` | M01, M02, M03 | Les seuls Urlaub visibles (M02, M03) portent tous deux « telefonisch gemeldet — erfasst von Verwaltung » : saisis PAR la Verwaltung, pas par le salarié. S038 demande que « le salarié dépose SA demande » (geste self-service) — ce geste n'a été démontré pour aucun des trois comptes cette passe (ni par moi, ni dans l'historique retrouvé). M01 n'a même aucun Antrag du tout (« Noch keine Anträge »). |
| `BLANC-S1B-S042-S046-S048-S049-S050-S051-NON-REJOUES` | M01, M02, M03 | Maladie, échange, Vorschuss, entretien/besoin, Check-in : boutons tous présents et accessibles sur l'onglet `antr` (Kraftstoff/Urlaub/Krankmeldung/Gespräch/Sonstiger Antrag/Schicht-Tausch/Vorschuss/Check-in), mais le geste n'a pas été rejoué cette passe. Check-in (S051) dépend en outre d'être sur une Schicht du jour (08:00-16:30) — les trois comptes affichent « Für heute steht keine Schicht in deinem Plan » / « Nichts offen » : BLOCKED_CALENDAR tant qu'aucune Schicht du jour n'existe. |
| `BLANC-S1B-S056-NON-REJOUE` | M01, M02, M03 | Panne Fuhrpark non rejouée cette passe. Un écart antérieur existe dans l'historique (`ABW-S054-M01-FAHRZEUG-NON-AFFICHE` / `ABW-FUHRPARK-03`, mesuré le 22.10 sur un build antérieur) — non recontre-vérifié sur le build actuel `index-Cj1OXjO1.js` cette passe. |
| `BLANC-S1B-S063-S066-SECTIONS-ABSENTES` | M01, M02, M03 | Le Profil (section complète lue, `innerText` jusqu'à « NOTFALLKONTAKT ») ne montre aucune section Unterkunft/Fahrgemeinschaft/Fahrzeug pour aucun des trois comptes, alors que le contrat les situe dans ce même écran (`MaUnterkunftPanel`, `MaFahrgemeinschaftPanel`, App.jsx:20107-20119). Cause probable : rendu conditionnel à un rattachement (séjour/trajet) pas encore fait pour la semaine FIN — cohérent avec le blanc KW45 ci-dessus, non tranché davantage. |
| `BLANC-S1B-S070-S071-GESTE-DIFFERE` | M01, M02, M03 | Matériel bien présent et assigné (M01 : 3× MAT-DUR-01 depuis « Musterstadt A », 22.10 15:24 ; M02 : 1× idem depuis « Musterstadt A », 22.10 21:46 ; M03 : 1× depuis « Musterstadt B », 22.10 23:50 — `evidence/balayage-p-sim5-m0{1,2,3}/material.png`). Mais aucune carte « Übergabe à confirmer/contester » n'est visible : le matériel apparaît déjà sous « NOCH BEI MIR » sans geste de réception proposé au salarié. S070 (confirmer/contester la réception) n'est donc pas démontrable comme guidé par un écran de confirmation — à vérifier si la sortie a eu lieu par un chemin (Disposition) qui saute ce geste côté salarié, ou si la fenêtre s'est refermée avant mon passage. S071 (prendre puis demander le retour) : le bouton « ↩ Ins Lager zurückbringen » EST disponible et cliquable sur les trois comptes — geste non exécuté cette passe (écriture réelle sur un stock partagé, consommerait le seul lot de test disponible ; différé pour confirmation de la coordination plutôt que joué à l'aveugle). |
| `BLANC-S1B-S073-NON-REJOUE` | M01, M02, M03 | Bouton « ⛽ Kraftstoff » présent sur `antr`, geste non rejoué cette passe. |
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
| S038 (dépôt congé) | BLANC — aucun Antrag | BLANC — Antrag existant mais saisi par Verwaltung | BLANC — idem |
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
| S071 (prend puis rend) | BLANC — geste possible, différé | BLANC | BLANC |
| S073 (Kraftstoff) | non rejoué | non rejoué | non rejoué |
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

- **Aucune écriture réelle n'a été tentée** au-delà de la navigation (clics
  d'onglets, défilement de semaine). Tous les gestes qui créeraient ou
  modifieraient un objet partagé du monde de jeu (déposer un Antrag, rendre
  du matériel, signaler une Abweichung) ont été **repérés comme jouables**
  mais **différés**, par prudence : le monde est partagé avec d'autres lignes
  actives au même moment, et la coordination n'a pas nommé lequel de ces
  gestes elle attend en priorité dans ce lot.
- **S056, S073, S042/S046/S048/S049/S050** : boutons et écrans confirmés
  accessibles, contenu pas encore relevé en détail.
- Aucun script n'a été exécuté en double sur un même geste (pas de « 3ᵉ
  tentative à l'aveugle »).

## Prochaine action exacte

Si cette ligne reprend : jouer les gestes différés ci-dessus dans l'ordre
Material (S071, le moins risqué car déjà engagé) → Anträge self-service
(S038, S042, S046, S048, S049, S050, S073) → QM (S108), chacun relu par
rechargement et versé dans ce même dossier, chapitre par chapitre. Le blanc
KW45 (S032/S033 et toute sa cascade) reste hors de ma portée : il appartient
à la ligne qui tient le Wochenplan (einsatzleiter), pas à S1B.
