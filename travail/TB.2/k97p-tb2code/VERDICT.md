# k97p · relecture indépendante Tagesbericht (M8.tb2) — 25.11.2026

Aucune pose, aucune écriture en base, aucun commit. Bancs lancés sous flock, --maxWorkers=1 (résultats en bas).

---

## 1. FIX9 (9410571e8c) — **OUI sous réserve**

Les sept points (B1, M3-4 n°1/2/3/4/7/8, nits) sont réellement traités ; aucune règle serveur en jeu (client seul).
Vérifié : `nie={!serverTag && !gespeichertUm}` (TagEditor.jsx:724) est juste, car `tage` du serveur ne contient que
des jours enregistrés (tagesbericht_lesen → tagesbericht_tage) ; un enregistrement réussi pose `gespeichertUm` (l.330)
→ ✓ revient. La purge des brouillons n'est plus faite pendant le rendu (MeinTagesbericht `useEffect`, lecture `raeumen:false`).
Contraste de la puce choisie : clair blanc sur #6F5926 ≈ 6,9:1 ; sombre #1B222D sur #D4BC85 ≈ 9:1. OK.

Réserves (mineures, aucune bloquante) :
- R1 · src/styles/tagesbericht.js:554 — `.tb-tag:has(:is(textarea,input):focus)` compte aussi le focus d'un
  `input[type=checkbox|radio|date|time]` (pas de clavier virtuel pour checkbox/radio) : la barre se décolle alors sans
  raison. Proposé : `:is(textarea,input:not([type=checkbox],[type=radio]))`. Sans `:has()` (iOS < 15.4), toute la
  règle tombe et la barre reste collée au-dessus du clavier (la règle d'avant, `:focus-within`, marchait partout).
- R2 · src/styles/tagesbericht.js:557-564 et le banc styles.test « au téléphone, le rond vit dans .mobbar » :
  c'est vrai seulement ≤ 430 px (styles.js:17978-17979). Entre 431 et 620 px, `.jd-knopf` reste à 56 px,
  bottom/right `--sp-4` (styles.js:17961), sous la `.mobbar` (z 35 < 40) : son bord haut est à 72 px du bas,
  le bas de la barre collante à 60 + 4 = 64 px, plus le padding de 8 px → contact à 0 px, sans recouvrement
  aujourd'hui. Mais il n'y a aucune marge : un `--sicher-unten` nul et un `--tap` > 44 suffisent à faire recouvrir
  « Tag fertig » par le rond. Le commentaire et le banc affirment plus que ce qui est garanti.
- R3 · SchnellLeiste.jsx (bloc `konflikt ? null : …`) : pendant un 40001, « Nächster offener Tag » disparaît aussi.
  C'est sans doute voulu, mais ce n'est écrit nulle part.

## 2. A+2b r2 (tb2/a2b, heads 1732fc9f84 / 03ead9c5b2) — **OUI sous réserve**

Empreintes vérifiées : migration 20261125330000 md5 `7b6c77ee5684…`, inverse `326b7ea7e05a…` = attendues.
Règles de la maison : table RLS activée, aucune policy, `revoke all … from public, anon, authenticated`, toutes les
RPC SECURITY DEFINER avec `search_path=''`, EXECUTE jamais donné à anon, internes en service_role seul, refus 42501,
aucun DELETE, conflit en PT409 (jamais 40001), messages en allemand. Le client mappe PT409 vers KONFLIKT_CODE
(repository.js:95). Écriture : `tagesbericht_konto()='leitung'` = `sonder.vollzugriff` (Admin), conforme à la décision.
Course de la première écriture : `ON CONFLICT … WHERE x.version = 0` → le second reçoit PT409. Juste.
Inverse : corps de lesen() et bestaetigen(int) identiques mot pour mot à 20261125100000 (diff vérifié) ; fassung()
rendue `immutable` sans definer, comme l'original. Manifeste : 330000 complet ; les corps recréés relèvent de 100000,
lui aussi ausstehend. Auskunft (Art. 15) : `to_jsonb(x)` sur personen embarque `hinweis_textfassung` de lui-même.
Pas de `<select>`. Le bouton désactivé « Speichern » montre son motif (« Wird gespeichert … »).

Réserves :
- A1 (moyenne, conformité) · migration 20261125330000:378-387 — `tagesbericht_hinweis_bestaetigen(p_fassung)` à un
  argument confirme désormais le couple (p_fassung, 1) dès que les Angaben sont complètes. Or les seuls clients qui
  appellent cette forme sont ceux d'avant A+2b. Ils affichent HINWEIS_TEXT **avec ses trous** « [… einzutragen] »
  et pas les Angaben (DatenschutzHinweis d'avant : `HINWEIS_TEXT.split`). Scénario : la clé datenschutz est allumée
  et un client ancien est encore en circulation (build natif, PWA en cache). La personne voit le texte troué, touche
  « Verstanden », et le serveur enregistre la confirmation de la Fassung (1,1), avec les Angaben remplies qu'elle n'a
  jamais vues. Le commentaire « le client d'avant r2 montre le texte 1 » est faux pour ces clients. Proposé : la
  forme à un argument refuse en 22023 « Veraltete Fassung des Datenschutzhinweises — bitte neu laden », ou bien on la
  supprime.
- A2 (faible) · DatenschutzHinweis.jsx:34,65,80 — `fassungVon = max(hinweis.aktuell, angaben.fassung)`. Si le cache du
  Hinweis est plus frais que celui des Angaben (aktuell = 2, angaben.fassung = 1, ancien texte encore affiché),
  « Verstanden » envoie 2 et le serveur l'accepte : la confirmation porte sur une Fassung dont le texte n'a pas été
  montré. Proposé : n'envoyer que `angaben.fassung` (la Fassung du texte réellement affiché). Le serveur refusera
  alors en « Veraltete » au lieu de confirmer à tort.
- A3 (faible) · DatenschutzHinweis.jsx:38 — `textFassungVon = max(text_aktuell, HINWEIS_TEXT_FASSUNG)`. Une
  migration qui monte le texte (posée « avant le code », comme le prévoit konstanten.js) rend la carte due chez
  chacun. Mais « Verstanden » envoie l'ancienne constante, et chaque essai renvoie 22023 jusqu'au déploiement du
  client. Pendant cette fenêtre, la carte reste due et ne peut pas être confirmée. Proposé : un texte dans la carte
  (« Neue Fassung — bitte App aktualisieren »), ou ne pas compter la carte due tant que text_aktuell > la constante.
- A4 (faible) · HinweisAngaben.jsx:133 — `key={v${version}}`. Une relecture de fond (focus fenêtre, invalidation)
  qui ramène une version neuve écrite par un autre appareil ou une autre leitung remonte le formulaire et efface la
  saisie en cours sans geste. Cela contredit hooks.js (« pour que la saisie en cours ne disparaisse pas sans un
  geste »). Proposé : garder l'entwurf et signaler la version neuve, comme le chemin PT409.
- A5 (faible, règle « motif visible ») · DatenschutzHinweis.jsx:100 — « Verstanden » est `disabled={laeuft || angabenLaedt}`
  sans `title` ni texte. En pratique, DatenschutzTor ne monte la carte qu'avec des Angaben déjà lues ; le cas
  `laeuft` existait déjà. Il faudrait quand même un `title`.
- A6 (train) · conflit textuel A+2b × FIX10 dans TagesberichteTeam.jsx (`git merge-tree` : CONFLICT sur la ligne
  `StammEditor`). La résolution est triviale : garder `konten={stammKonten}` **et** la ligne `<HinweisAngaben/>`.
  A+2b × FIX9 : fusion propre.

## 3. FIX10 (8155beb5c1, eb1fb47c25) — **OUI sous réserve**

- 8155beb5c1 : le défaut est réel (StammEditor ne lit que `konten`, TagesberichteTeam passait `namen`) et la cure
  est juste.
  Réserve F1 · TagesberichteTeam.jsx:156 + StammEditor.jsx:76-85 : `stammKonten` vient de `namen`, soit TOUS les
  comptes de `dispo_team_konten()`, et cette fonction rend aussi les comptes **inactifs** (`aktiv` false,
  migration 20261106140100:31). `namenAus` ignore `aktiv`. Avant, la liste du Stamm ne contenait que les
  personnes connues du Stamm. Désormais, un compte disposition désactivé (départ) apparaît dans « Person »
  (Zuordnung), dans « an » (Übergabe) et dans l'onglet Personen. Scénario : la GF passe une fonction à un ancien
  collègue. Proposé : filtrer `k.aktiv !== false` pour le Stamm, en gardant les personnes déjà connues du Stamm.
- eb1fb47c25 : le style en ligne `color: var(--tinte)` l'emporte sur `.btn-ghost:hover` (styles.js:1246) ;
  `--tinte` est défini en clair et en sombre (styles.js:9403/9478), et aussi en MA (ma-app-tokens.js:133). Juste.
  Remarques : la cause (styles.js:1246, `color:primDeep` au survol) reste active pour tous les autres `.btn-ghost`
  de l'app, à 4,20:1 sur fond clair teinté. Le survol de « Abbrechen » ne change plus la couleur du texte : il reste
  la bordure et le translateY, ce qui suffit.

---

## Bancs (flock, --maxWorkers=1)
- FIX9 (schnell-ansicht, styles, entwurf-ablage) : **3 fichiers, 138 tests sur 138 verts** (fix9.log).
- A+2b (hinweis-angaben, hinweis-angaben-pglite, datenschutz-hinweis, datenschutz-pglite, repository) et
  FIX10 (stamm-editor, team-kalender) : **non lancés**. Ils sont restés plus de 40 min en file derrière la suite complète
  d'un autre agent (6 shards, timeout 5400 s) ; je les ai retirés pour ne pas encombrer le verrou. Le banc
  navigateur abbrechen-kontrast-hover n'a pas été lancé non plus. Le verdict A+2b / FIX10 repose sur la lecture du
  code, de la migration, de l'inverse (diff mot pour mot), des empreintes et de `git merge-tree`.
