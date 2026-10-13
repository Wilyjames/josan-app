# K6B · ligne d'état (branche `lauf4-k6b-tage`)

## 2026-10-13 (suite) — compteurs en dur : LOT FERMÉ à zéro conversion, intentions de K9 reçues et lues ; gisement, 1 verdict de plus (CORRIGÉ)

**Compteurs en dur — clôture.** `RAPPORTS/K9-INTENTIONS-ASSERTIONS.md` est arrivé
(fusionné avec `v2-socle` à `cf8ed842e`, train 21). Lu en entier. Résultat :
**zéro conversion à faire, de ma main, sur les treize fichiers.**
- Sur ses douze fichiers `ecran-*` : K9 avait DÉJÀ fait les trois seules
  conversions réelles sur sa propre branche avant d'écrire le document
  (`fef1f43fd`, `6a50585ad`, `c23899593` — vérifiés ancêtres de ce HEAD par
  `git merge-base --is-ancestor`, tous trois `yes`). Pour chaque assertion
  restante, l'intention écrite est **RESTE** (loi, ou mesure de cohérence
  interne d'un gabarit figé dans le banc) — la carte comptait une version
  antérieure de ses bancs et surcomptait donc 41 assertions qui n'existent
  plus comme littéraux à convertir.
- `j0-plan` (9 assertions) : K9 refuse explicitement d'y toucher (pas son
  fichier, mot de la coordination jamais vu) et RECOMMANDE de tout laisser
  (8 mesures de cohérence d'un artefact daté + 1 loi), mais dit lui-même
  que la décision n'est pas la sienne. Je fais pareil, pour la même raison :
  je ne touche pas un fichier dont la propriété est contestée, et je ne
  convertis rien sur sa seule recommandation sans qu'elle me soit adressée
  explicitement. **Reste ouvert pour la coordination : qui tranche
  `j0-plan`.**
- Donc : lot pris en main, intentions lues, zéro conversion faite ET zéro
  conversion restant à faire sur les 12 fichiers qui m'étaient clairement
  attribués. Clos de mon côté, sous réserve de `j0-plan`.

**Gisement — 1 verdict de plus, CORRIGÉ** (le balayage continue en
parallèle, comme annoncé). Sur ce même HEAD.

### 10. Titre de cloche identique pour « Ausfall bezahlt » et « Storniert » (s17-ausfall-storno-defizit.schirm.mjs)
- **Nommé par la sonde** : message conditionnel au verdict mesuré,
  `s17-ausfall-storno-defizit.schirm.mjs:268-270` — si les deux titres de
  notification (après bascule « Ausfallschicht bezahlt » puis « Storniert »
  sur le même jour) sont identiques, le message dit explicitement « defaut
  non corrige, ou non mesure ».
- **Ancre src/ réelle** : `src/modules/notifications/ereignisse.js:181-225`
  (`baustelleStorniertNotif`) et `:36-39` (`stornoLabel`, via
  `statusWirkung`, `src/lib/lohn.js:66-71`).
- **Verdict : CORRIGÉ**, et solidement. Preuve : ligne 217,
  `titel: ausfall ? label : "Baustelle storniert"` — pour un statut
  `Ausfallschicht*`, `label` vient de `statusWirkung` qui rend pour
  `"Ausfallschicht bezahlt"` le libellé `"Ausfall · bezahlt"`
  (`lohn.js:69`), distinct de `"Baustelle storniert"` utilisé pour le seul
  statut `"Storniert"`. Les deux titres mesurés par la sonde NE PEUVENT PAS
  être identiques avec ce code. Le fichier `ereignisse.js` documente
  lui-même ce correctif en détail (commentaire daté, lignes 139-211)
  comme la réparation d'un défaut réel mesuré en production (deux hommes,
  même Baustelle, « 2× Baustelle storniert » dans la cloche groupée).
- **Banc** : `src/modules/notifications/__tests__/agenten-szenario-s17-zwei-glocken-zwei-wahrheiten.test.js`
  — banc dédié, **11/11 verts** sur ce HEAD (`npx vitest run` exécuté ce
  jour). Deux écritures réelles en séquence y sont jouées (bezahlt, puis
  storniert) — satisfait mon critère « deux écritures en vol ».

**Bilan cumulé du gisement : 10 cas mesurés** (9 défauts/verdicts +
`KontrolleVorbereiten`), reste 162 fichiers hors `be/` + huit fichiers
`be/*.mjs` entamés mais pas finis dans leur sweep complet de corps
(fuhrpark-2, gf-2, material-4, mitarbeiter-3/4/5, statistiker-1/3,
verwaltung-3 : en-têtes lus, corps non entièrement lu — rendement
décroissant observé sur les en-têtes, voir note ci-dessous).

**Note honnête sur le rendement** : ce tour de balayage (gf-2 en-tête, `be/
_ks-beleg.mjs`, et une quinzaine de fichiers `sXX-*.schirm.mjs` grepés par
mots-clés) n'a produit qu'UN verdict exploitable (le n°10 ci-dessus, et il
est CORRIGÉ, pas NON CORRIGÉ). Les autres accroches trouvées par mot-clé
(« defaut », « non corrige », « subsiste », etc.) se sont révélées être,
systématiquement : (a) des auto-corrections de la SONDE elle-même décrites
au passé (gf-2, six puis quatre « defauts » tous déjà réparés côté
instrument, aucun côté src/), ou (b) des faux positifs linguistiques
(« défaut » = absence/manque, comme `beleg_mangel` dans `_ks-beleg.mjs`,
pas « bug »). Je continue, mais le gisement semble s'épuiser sur ce
registre de recherche par mot-clé ; les prochaines trouvailles utiles à M7
viendront probablement plus vite d'une lecture complète des corps des
`be/*.mjs` restants (profil écriture) que d'un grep supplémentaire.

## 2026-10-13 (suite) — nouveau lot reçu (compteurs en dur, 13 fichiers de K9) : pris en main, AUCUNE conversion faite — bloqué sur les intentions de K9

**Reçu de l'Adjointe 2** : convertir jusqu'à 54 assertions à chiffre en dur
dans 13 bancs de K9 (`ecran-befehle`, `j0-plan`, `ecran-schirmnamen`,
`ecran-schritte`, `ecran-tagesplan`, `ecran-kopie`, `ecran-pruefen`,
`ecran-p5`, + 4 fichiers à une unité), contre une liste d'intentions que SEUL
K9 écrit, livrées par paquets. Règle absolue répétée ici pour mémoire : AUCUNE
conversion sans intention écrite — une assertion sans intention reste en
place et se remonte.

**Ce qui a été fait, sur `c0029a2b4` (fast-forward confirmé : mon
`465ab31a5` est déjà ancêtre de ce socle, donc déjà intégré)** :
- Lu `RAPPORTS/ADJOINTE-COMPTEURS-EN-DUR-877cbd7c1.md` (la carte, 59 fichiers,
  90 à ≥10, 59 de deux-à-neuf, 127 de lois à zéro-ou-un).
- Lu l'implémentation de référence du palier ①, `src/__tests__/lauf4/liens.test.js`,
  tests ③ et ④ : le motif exact est `expect(X.size).toBeGreaterThanOrEqual(N)`
  (le littéral n'est qu'un PLANCHER) PUIS, séparément,
  `expect(new Set(Object.keys(...))).toEqual(ensembleLuDansLaSource)` — une
  égalité d'ENSEMBLE contre une source lue, jamais un compte contre un
  littéral. C'est ce motif que j'appliquerai dès qu'une intention me
  l'ordonne pour une assertion donnée.
- **Écart chiffré à signaler** : en additionnant les 8 comptes nommés
  (13+9+7+6+4+4+4+2 = 49) + « quatre fichiers à une unité » (+4) = **53**, pas
  54. Sur la carte, j'ai trouvé CINQ fichiers à somme 1 (`konversion-8-14`,
  `ecran-konten`, `woche3`, `konversion-1-7`, `invarianten-register`), pas
  quatre — un des cinq n'appartient probablement pas au lot de K9
  (`invarianten-register` sent moins « écran » que les autres). Je ne
  devine pas lequel : à confirmer par qui a la liste exacte des 13 noms.
- **Recherché et NON trouvé** : aucun fichier d'intentions déposé nulle part
  dans `docs/AUTOPILOT/VT2609/LAUF-4/` à ce jour (grep `intention`, vide).
  Donc, conformément à la règle absolue : **zéro assertion convertie**, et
  c'est le résultat correct de cette étape, pas un retard.

**Les deux lots, et la question posée en retour** : pas besoin de mettre l'un
en pause pour l'instant — le lot compteurs-en-dur est bloqué chez K9 (rien à
frapper avant son premier paquet), donc je continue le balayage des 163
fichiers en l'attendant. Si les paquets arrivent en rafale et se chevauchent
avec une mesure en cours du balayage, je le dirai alors, geste par geste.

**KontrolleVorbereiten (rappel)** : déjà livré, verdict **ATTENDU**, avec les
trois appelants nommés — voir la section du 2026-10-13 ci-dessous (« 9e
cas »), poussée sur `aaad0cc5a`/`465ab31a5`, donc déjà dans ce socle.

## 2026-10-13 — lot 4 (1 cas, verdict CORRIGÉ rendu contre le libellé de la sonde elle-même), reprise du balayage write-gates

Reprise du balayage général après le 9e cas, tranche `be/*.mjs` suivante
(fuhrpark-2, fuhrpark-3, gf-2, gf-4 lus ; fuhrpark-2 et gf-2 dépassent la
taille de lecture et seront repris par tranche). Sur `aaad0cc5a`.

### 9. `versicherungLoeschen` trace des champs que `versicherungSpeichern` n'écrit jamais (be/fuhrpark-3.mjs)
- **Nommé par la sonde** (section « DEFAUTS DE L APPLICATION VUS EN CHEMIN
  (non corriges ici, voir le rapport) », `fuhrpark-3.mjs:96-102`) :
  « `repository.js#versicherungLoeschen` (l.859-862) trace `alt.gesellschaft`,
  `alt.nummer`, `alt.gueltigBis` — trois champs que `versicherungSpeichern`
  (l.690-693) n'écrit JAMAIS (elle écrit `versicherungsnummer`, `von`, `bis`).
  La ligne du Verlauf d'un contrat supprimé est donc vide de tout ce qui
  l'identifierait. »
- **Ancre src/ réelle** (les numéros de ligne de la sonde sont décalés,
  mesuré sur le fichier réel) : `src/modules/fuhrpark/repository.js:734-763`
  (`versicherungSpeichern`) et `:911-936` (`versicherungLoeschen`).
- **Verdict : CORRIGÉ** — et déjà corrigé AVANT même que la sonde écrive sa
  note. Preuve : `repository.js:928` trace
  `alt.versicherungsnummer || alt.gesellschaft || alt.nummer || "—"` (replis
  sur les anciens noms de champ, pour les enregistrements importés qui les
  portent encore) et `:933` `alt.bis || alt.gueltigBis`. Comme
  `versicherungSpeichern` exige `versicherungsnummer` (Pflicht, ligne 744 :
  `if (!clean(v.versicherungsnummer)) throw new Error(...)`), tout
  enregistrement créé par la porte actuelle porte TOUJOURS ce champ : la
  ligne du Verlauf n'est donc jamais vide pour un contrat moderne — le
  scénario que la sonde redoute ne se produit qu'avec un enregistrement
  d'avant le renommage, et c'est précisément pour celui-là que le repli
  existe. Daté : le repli (`git log -S"alt.gesellschaft || alt.nummer"`) est
  entré par `40347221d` du **2026-09-03**, donc avant même la note de la
  sonde (`git log -S` sur son texte donne `40508e75f` du **2026-09-17**) —
  la sonde décrit un défaut qui n'existait déjà plus au moment où elle l'a
  écrit, très probablement faute d'avoir relu `versicherungLoeschen` en plus
  de `versicherungSpeichern`.
- **Banc** : un banc existe (`agenten-nachspiel-fuhrpark-stille-schreibungen-rest.test.js:102-111`)
  et joue RÉELLEMENT les deux écritures en séquence (`versicherungSpeichern`
  puis `versicherungLoeschen` sur le même id) — donc satisfait mon critère
  « deux écritures en vol ». Mais il ne vérifie que la FORME de la ligne
  (domaine, horodatage, acteur non vide, via `ligneGeprueft`), jamais son
  CONTENU : contrairement au banc voisin du même fichier pour
  `kfzKostenLoeschen` (lignes 96-99, qui vérifie explicitement que le
  montant `333.5` apparaît dans la ligne), aucune assertion ici ne vérifie
  que `versicherungsnummer` figure dans la ligne de `versicherungLoeschen`.
  Le banc couvre donc la FORME mais pas le FOND de ce que la sonde
  reprochait — à noter si la coordination veut fermer ce trou de bench
  plutôt que seulement le défaut (qui, lui, est fermé).

## 2026-10-13 (suite) — 9e cas (hors-sweep, priorité) : `KontrolleVorbereiten` écrit au montage — verdict **ATTENDU**

**Question posée par la coordination** : pas « est-ce corrigé » mais « est-ce
ATTENDU » — cette écriture au montage (via `useEffect`, porte `onVorbereiten`
→ `dokumentAblage.nachfuehren`) est-elle un comportement voulu dont quelque
chose dépend en production, ou un défaut non voulu ? Qui ouvre cet écran,
avec quel `tag`, et que se passe-t-il si l'écriture disparaît ?

**Mesure, sur `f8a829279` (2026-10-13, après fusion de `v2-socle` ↦
`cfb3b3788`, fusion propre sans conflit — aucun de mes fichiers n'était
touché en amont)** :

1. **La garde réelle est plus large que ce qui m'avait été cité** —
   `src/modules/projekte/components/KontrolleVorbereiten.jsx:137-156`
   (dernier commit sur ce fichier : `3a4ad9949`) : le montage n'écrit QUE si
   (a) `darfSchreiben && onVorbereiten && freigabeGelesen && entwurf &&
   !vorbereitung.refus` (ligne 138), ET (b) `aktuellesDokument` existe ET
   figure déjà dans `schonDa` — c.-à-d. qu'un Kontrollbogen vivant existe
   déjà pour ce chantier/ces jours (ligne 139), ET (c)
   `nachfuehrEntscheid(...)` rend `NACHZIEHEN` — le plan a changé depuis la
   dernière version rangée (lignes 140-143), ET (d) la signature `zeichen`
   (id document + contenu normé) diffère de la dernière déjà écrite dans ce
   montage (`nachgefuehrt.current`, lignes 144-146). Quatre conditions de
   plus que le seul `vorbereitung.refus` évoqué comme « la seule garde qui
   tient à coup sûr ».

2. **C'est un correctif documenté, daté et nommé — pas un effet de bord** :
   - `src/modules/phasec/PhaseCSchirme.jsx:916-940` (`1c82e3113`) :
     commentaire daté 30.09.2026, « P5 (clauses 236 et 248 ; Nachtrag de P2,
     point 1) — LE BOUTON QUI NE FAISAIT RIEN » : avant cette date,
     `KontrolleVorbereiten` était monté SANS `onVorbereiten` — le geste
     n'avait aucun effet dans le magasin. Le câblage actuel EST le correctif
     de ce défaut-là, pas un défaut en soi.
   - `src/modules/projekte/components/KontrolleVorbereiten.jsx:124-135` :
     commentaire daté 08.10.2026, « Wortlaut 452 » : décrit exactement ce
     mécanisme comme voulu — « la préparation se relie d'elle-même par la
     porte de l'hôte... Un même contenu ne déclenche qu'une fois ».
   - `src/lib/__tests__/wortlaut-452-checkliste-kontrolle-folgen-dem-plan.test.js`
     (`b077b8e4c`) : banc SPÉCIFIQUEMENT dédié à ce mécanisme, daté
     08.10.2026, citant Wilfrid en tête de fichier : « c'est le dernier état
     de modification qui est réel et tout doit se recalculer ». Le §④ cite
     littéralement le texte source de la ligne 139 (`if (!aktuellesDokument
     || !schonDa.some(...))`) et de la ligne de dédoublonnage
     (`nachgefuehrt.current`). **10/10 tests passent** sur la tête actuelle
     (`npx vitest run` exécuté ce jour). Ce n'est ni un angle mort de sonde
     ni un hasard de câblage : c'est une fonctionnalité spécifiée, nommée et
     bancée pour son cœur logique.

3. **La porte elle-même est idempotente, vérifié dans le code réel** —
   `src/lib/dokument/ablage.js:516-558` (`dokumentAblage.nachfuehren`,
   `47071bc18`) : ligne 548, `if (kandidat && inhalt(kandidat) ===
   inhalt(letzte)) return { art: "unveraendert", dokument: letzte };` —
   AUCUN `sSet` n'est appelé si le contenu normé n'a pas changé. L'écriture
   (`sSet(DOKUMENTE_KEY, ...)`, ligne 554) n'a lieu QUE si le contenu diffère
   réellement. Une version signée n'est jamais réécrite — seule une version
   suivante se relie (confirmé par le banc Wortlaut 452 §②, « une version
   signée : la suivante se relie, elle reste telle quelle »).

4. **Les trois appelants réels, identifiés par recherche exhaustive**
   (`grep -rn "PHASEC_SCHIRME.KONTROLLE"` sur `src/`, croisé avec les
   boutons qui l'ouvrent) — aucun n'ouvre cet écran passivement :
   - `src/modules/projekte/components/AkteAnsicht.jsx:858-862`
     (`edb49d223`) : bouton explicite `data-anker=
     "akte.kontrolle-vorbereiten"`, libellé « Kontrolle vorbereiten ».
   - `src/modules/dateien/components/BaustellenPostfach.jsx:1121-1123`
     (`12807a01c`) : bouton explicite `data-anker="bau-postfach.kontrolle"`,
     même libellé.
   - `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:290`
     (`a3a0795f0`) : bouton explicite, même libellé, avec le `tag` précis de
     la Schicht cliquée.
   Dans les trois cas le libellé nomme déjà l'action (« vorbereiten » =
   préparer) : ouvrir l'écran n'est pas un sous-produit de la simple lecture
   d'une Akte/Schicht — il faut cliquer un bouton dédié à cette porte.

**Verdict : ATTENDU.** La coordination demandait : qui dépend de cette
écriture d'ouverture, et que perd l'utilisateur si elle disparaît ? Réponse
mesurée : si le relink au montage disparaissait, un Kontrollbogen déjà
vivant resterait figé sur l'état du plan au moment de sa dernière
préparation — un contrôle imprimé ou signé plus tard porterait un tableau
`personal` obsolète (un remplacement de personnel survenu après coup ne s'y
verrait jamais) sans qu'aucun second clic ne le répare, puisqu'aucun bouton
« rafraîchir » distinct n'existe dans cet écran : le seul autre appelant de
`onVorbereiten` est le bouton principal (ligne ~184), qui route par LA MÊME
porte idempotente. C'est précisément le défaut que Wortlaut 452 a été écrit
pour fermer, à la demande directe de Wilfrid (« tout doit se recalculer »).

**Reste à charge, nommé** (ne renverse pas le verdict, hors du périmètre de
cette mesure) : je n'ai pas trouvé de banc qui MONTE réellement
`<KontrolleVorbereiten>` et fasse jouer DEUX écritures en séquence dans ce
`useEffect` précis (la porte `dokumentAblage.nachfuehren` est testée en
séquence ailleurs, pas ce montage-ci) — je ne peux donc pas, depuis cette
seule mesure, garantir l'absence d'un double-déclenchement React (double
montage StrictMode, etc.). Mais la garde à trois couches (React → décision
→ porte idempotente) rendrait un tel double-déclenchement, s'il survenait,
sans effet visible : la porte refuserait elle-même la seconde écriture
identique (ligne 548 ci-dessus). Noté pour mémoire, pas comme un doute sur
l'ATTENDU.

## 2026-10-13 (suite) — lot 3 (1 défaut), priorité aux portes qui écrivent

**Critère retenu pour « écrit »**, comme demandé : pas un nom de fonction,
mais l'appel qui écrit réellement — `sSet(...)`, `supabase.from(...).insert/
update/upsert/delete`, `.rpc(...)` avec effet d'écriture, ou une fonction de
`repository.js` qui en appelle une. Un `darfSchreiben(...)` qui GARDE une
écriture compte comme écriture (son échec silencieux a le même coût qu'une
mauvaise écriture : un droit qui devrait s'ouvrir ne s'ouvre pas).

**Priorité appliquée** : les 18 fichiers `be/*.mjs` encore non lus
(einsatzleiter 1-5, fahrgemeinschaft-1, fuhrpark-1/4, gf-1/3, lohn-2/4,
master-1/4, material-3, statistiker-2, teamleiter-1/3,
`_master-gemeinsam.mjs`) — ce sont les sondes qui couvrent le plus de portes
d'écriture par profil. 1 défaut trouvé, tous les autres hits sur « defaut »
dans ce lot étaient soit « par défaut » (le mot français ordinaire, faux
positif de mon filtre), soit un défaut d'instrument déjà qualifié comme tel.

### 8. `darfSchreiben("entscheidung", drole)` sans la surcharge (be/statistiker-2.mjs)
- **Nommé par la sonde** : « La maison sait que c'est un defaut et l'a déjà
  nommé ailleurs »
- **Sonde** : `scripts/v10/schirm/proben/be/statistiker-2.mjs:210-224` — le
  Wirtschafts-Cockpit appelait `darfSchreiben("entscheidung", drole)` à DEUX
  arguments, donc ne lisait jamais la surcharge posée dans Stammdaten ›
  Schreibrechte (qui se lit au TROISIÈME argument) : cocher Statistiker sur
  « Entscheidungen umsetzen » n'ouvrait jamais le bouton.
- **Ancre src/** : `src/modules/statistik/components/WirtschaftCockpit.jsx:522`.
- **Verdict : CORRIGÉ**, sur `cf4e1f9a9` du 2026-10-13. Preuve : l'appel
  porte aujourd'hui les TROIS arguments — `darfSchreiben("entscheidung",
  drole, schreibRechte)` — exactement la forme que la sonde donne comme
  « réparée » pour ses voisines (`anschlaege`, `durchfuehrung`).
- **Banc** : pas trouvé de banc qui exerce spécifiquement la surcharge
  Schreibrechte sur ce bouton (recherché dans
  `src/modules/statistik/__tests__/`, les candidats testent d'autres
  aspects du Cockpit) — à vérifier plus avant si la coordination le juge
  utile ; je ne l'affirme pas couvert faute de preuve positive.

**Bilan cumulé : 8 défauts vérifiés** (material-1, lnb-2, verwaltung-1,
kraftstoff-2, lohn-3, lnb-3 ×2, statistiker-2). Reste 163 fichiers hors
`be/` dans le balayage large (150 moins rien de nouveau traité cette
tranche-ci) pour la suite — priorité toujours aux écritures, donc `s##`/
`k0##` ensuite (plus denses en défauts d'instrument/lecture d'après les
tranches précédentes).

## 2026-10-13 (suite) — le filtre précis (50 fichiers) est épuisé

Les 29 fichiers restants de la liste corrigée (50 sur « defaut d'app »/
« defaut de l'app » en contexte, casse corrigée) sont triés : AUCUN nouveau
défaut. Chacun porte la phrase dans un sens négatif explicite (« pas un
defaut de l'app », « rouge d'instrument », « defaut deja repare »).

**Bilan du filtre précis, clos : 50/50 fichiers lus, 7 défauts trouvés et
vérifiés** (material-1, lnb-2, verwaltung-1, kraftstoff-2, lohn-3, lnb-3 ×2).
Base de toutes les vérifications de cette ligne : `cf4e1f9a9`.

**Ce qui reste** : 181 fichiers du balayage large (le mot `defaut`/`DEFAUT`
sans la phrase précise) — probablement d'autres formulations du même
constat, à lire avec une autre méthode que le filtre de phrase. Je m'y
remets au prochain lot.

## 2026-10-13 (suite) — RENDU · la mesure bornée `inventarFeld` dans le Drehbuch

Base épinglée : **`cf4e1f9a9`** (le hash cité, `1f287c523`, était 8 commits
en retard — vérifié, je mesure sur la tête réelle).

**OUI, il y a des gestes d'écran** qui citent `inventarFeld`, et ils visent
la MAUVAISE ancre. Recherche par porte et par ancre (`grep -rn
"inventarFeld" docs/.../drehbuch/`), 8 gestes trouvés dans 3 fichiers :

| id | quelle | `ecran.spielbar` | ancre citée |
|---|---|---|---|
| `2026-12-02\|master\|cas-sitzung-a\|material#v3` | v3 | **false**, motif déjà exact | — |
| `2026-12-02\|master\|cas-sitzung-b\|material#v3` | v3 | **false**, motif déjà exact | — |
| `2026-11-30\|material\|passage\|...#kontrolle` | kontrolle | **true** | `material-artikel-modifier` |
| `2026-11-30\|qm\|falscher-akteur\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|gf\|veraltet\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|material\|recht-entzogen\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-11-30\|material\|ohne-r2\|...#kontrolle` | kontrolle | **true** | idem |
| `2026-12-04\|material\|ohne-m2\|...#kontrolle` | kontrolle | **true** | idem |

Les 2 gestes `v3` (K6/K6A) avaient déjà trouvé exactement mon défaut et
l'avaient correctement exclus de l'écran, mot pour mot. **Les 6 gestes
`kontrolle` (générés par K4) sont faux** : `ecran.spielbar: true`, et
l'ancre qu'ils citent, `material-artikel-modifier`, n'appartient PAS à
`inventarFeld`.

**La cause, trouvée chez l'écrivain du générateur** : `scripts/v10/lauf4/
kontrollen.mjs:975`, l'entrée `materialRepository.inventarFeld` porte
`"anker":"material-artikel-modifier","funktion":["BE|material|
material-artikel-modifier"]`. Or le registre de couverture lui-même
(`src/diagnose/seiten-abdeckung.json`, entrée `szenario":"BE|material|
material-artikel-modifier"`) déclare cette même fonction sous
`"tore":["materialRepository.inventarSpeichern"]` — et c'est confirmé dans
`src/legacy/App.jsx:15206` (`invSpeichern`) et `:15546` (le bouton ✎) : le
vrai écrivain du formulaire d'édition est `inventarSpeichern`, jamais
`inventarFeld`. Le générateur K4 a donc attribué à `inventarFeld` l'ancre
qui appartient réellement à `inventarSpeichern`.

**Je ne requalifie rien.** La liste ci-dessus est la pièce qui manque ; les
6 gestes `kontrolle` vont vers `materialRepository.inventarSpeichern` et sa
recette, par la pose de la coordination.

## 2026-10-13 (suite) — mise à jour : le défaut n°5 (corbeille Büro) est CORRIGÉ

Sur `cf4e1f9a9` : les quatre sites (`eintragen`, `pruefen`, `monatPruefen`,
`pruefungAufheben`) lisent désormais tous `_roh.alle()`, plus
`_roh.liste()`. Banc témoin rejoué :
`src/modules/lohn/__tests__/n-buero-papierkorb-efface-par-ecriture-suivante.test.js`
— **6/6 vert**. Troisième point de mesure daté sur ce défaut
(`439002bca` NON CORRIGÉ → `4c83a3bef` NON CORRIGÉ → `cf4e1f9a9` **CORRIGÉ**) :
le correctif de M7 est bien arrivé sur le socle.

## 2026-10-13 (suite) — EN MAIN · lot 2 (2 défauts) + correction de méthode

**Correction de méthode, à signaler moi-même avant qu'on me la signale** :
mon premier balayage (`grep -rln "DEFAUT\|..."`) était SENSIBLE À LA CASSE et
ratait toute occurrence en minuscules. Refait sans casse : **231 fichiers**
portent le mot (pas 70), et **50** la phrase précise « defaut d'app » /
« defaut de l'app » (pas 20). Mes lectures détaillées par fichier utilisaient
déjà `-i`, donc aucun des 5 verdicts du lot 1 n'est remis en cause — c'est
la LISTE de départ qui était courte. Lot 2 couvre les 29 nouveaux de la
liste corrigée (be/kraftstoff-3, lnb-1, lnb-3, lohn-1, material-2,
mitarbeiter-1, mitarbeiter-2, projektmanager-1, teamleiter-2, unterkunft-2,
et les non-`be/` du filtre élargi) ; **reste l'essentiel du gisement** (les
181 fichiers hors du filtre précis + les archives) pour la suite.

Base épinglée : **`4c83a3bef`**, 2026-10-13.

### 6. La fiche d'audit Rechnung, indélébile faute de motif (be/lnb-3.mjs)
- **Nommé par la sonde** : « C'est un defaut de l'app a porter au pupitre »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-3.mjs:349-360` —
  `rechnungRepository.aufheben` exige `grund` (sinon « Grund ist Pflicht »),
  et « AUCUN de ses quatre appelants ne lui passe de grund » : la fiche ne
  peut donc jamais être défaite depuis l'écran.
- **Ancre src/** : `src/modules/ln/rechnungRepository.js:249` (`async
  aufheben`). Écrivains : `src/modules/ln/hooks.js:1027-1040`
  (`rechnungAufheben`), `src/modules/dateien/components/BaustellenPostfach.jsx:948`,
  `src/legacy/App.jsx:16729` et `:16780`.
- **Verdict : CORRIGÉ**, sur `4c83a3bef` du 2026-10-13. Preuve : les quatre
  appelants passent désormais tous un `grund` — `hooks.js:1040` le prend
  d'une boîte de question à champ `pflicht: true` (« Grund », lue
  `ja.text`) ; `BaustellenPostfach.jsx:948` de même ; les deux sites de
  `App.jsx` passent un motif fixe (« In der Statistik manuell entfernt »).
  Le commentaire même de `rechnungRepository.js:252-254` date le geste du
  17.09 (Gate Sweep ⑤).
- **Banc** : NON spécifique au chemin écran (aucun test ne rend
  `RechnungAbgleich`/`BaustellenPostfach` pour vérifier le motif collecté),
  mais la porte elle-même refuse bien un `grund` vide — à vérifier côté
  porte dans les bancs de `rechnungRepository`.

### 7. La propagation RE aux chantiers frères, inerte (be/lnb-3.mjs)
- **Nommé par la sonde** : « C'est d'ailleurs un defaut de l'app a porter au
  pupitre — le Wortlaut 24.07 veut cette propagation et elle n'a jamais
  lieu »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-3.mjs:3548-3568` —
  `reAufGleicheBaustellen` lit `e.anr` (qui n'existe pas : le champ réel est
  `e.anrs`, pluriel) puis `t.anr` sur les éléments de `e.tage` (qui sont des
  INDICES numériques, pas des objets) : `anr` vaut toujours `""`, la garde
  `if (!anr...)` sort donc TOUJOURS.
- **Ancre src/** : `src/modules/ln/hooks.js:960-965` (`const
  reAufGleicheBaustellen`), appelée par `rechnungBestaetigen` (:976) et un
  second site (:1016). Forme réelle de l'entrée : `src/modules/ln/rechnung.js:71-91`
  (`export function baustellenDerWoche`) — `anrs: [...anrs]` (tableau,
  jamais `anr`), `tage.push(d)` (des nombres 0-6, jamais des objets).
- **Verdict : NON CORRIGÉ**, vérifié sur `4c83a3bef` du 2026-10-13. Preuve :
  le code cité par la sonde est encore là mot pour mot ; `e.anr` reste
  `undefined`, `(e.tage||[]).find(t=>t&&t.anr)` reste `undefined` sur un
  tableau de nombres, `clean(undefined)` rend `""`.
- **Banc** : NON. `grep -rln "reAufGleicheBaustellen" src/ --include="*.test.*"`
  rend zéro résultat — aucun banc, même en apparence, ne couvre cette
  fonction.

### Mise à jour du défaut n°5 (corbeille du Büro), avec date et hash
Vérifié que rien n'a changé entre `439002bca` et `4c83a3bef` :
`git log --oneline 439002bca..4c83a3bef -- src/modules/lohn/buero.js` rend
**zéro commit**. **Verdict inchangé, NON CORRIGÉ, confirmé sur `4c83a3bef`
du 2026-10-13** (les quatre sites — `eintragen`, `pruefen`, `monatPruefen`,
`pruefungAufheben` — lisent toujours `_roh.liste()` puis écrasent
`BUERO_KEY` en entier). Le correctif de M7 (`6469dbf6f`) est né après mon
hash de mesure et n'est pas encore sur le socle à cette heure — je ne
tranche pas pour lui, je date ce que je mesure.

**Rien corrigé par moi.** Aucun fichier de `src/` touché.

## 2026-10-13 — EN MAIN · nouveau lot (relevé des sondes), premier lot de 5

Base épinglée : `439002bca`. Aucun changement de ma part dans `src/` depuis
(seule ma page a bougé) ; ce qui suit mesure donc exactement ce hash.

Méthode : balayage de `scripts/v10/schirm/proben/` (787 fichiers `.mjs`) par
mot-clé (`DEFAUT`/`DÉFAUT`/`DEFECT` → 70 fichiers ; filtré sur « defaut d'app »
/ « defaut de l'app » en contexte → 20 fichiers lus en entier). Les 15 exclus
du lot de 20 s'excluaient EUX-MÊMES : chacun dit explicitement « pas un
défaut de l'app » (artefact de recette, limite d'instrument, bug de sonde).
**Ce lot couvre les 20 ; il en reste 50 (du filtre large) et le reste du
gisement (767 fichiers) pour la suite.**

### 1. `inventarFeld` câblée mais sans écran (be/material-1.mjs)
- **Nommé par la sonde** : « DEFAUT DE L APPLICATION RELEVE ICI, NON CORRIGE »
- **Sonde** : `scripts/v10/schirm/proben/be/material-1.mjs:1957-1962` — « la
  porte `inventarFeld` est cablee dans le hook (...) mais AUCUN ecran ne
  l'appelle. La table de l'INVENTAR rend Gesamt, Mindest et Wert en texte
  (`<td className="r mono">`), sans champ. »
- **Ancre src/** : `src/modules/material/repository.js:627` (`async
  inventarFeld`), câblée par `src/modules/material/hooks.js:57`. Écrivain
  réel de l'écran : `src/legacy/App.jsx:15546` (le bouton ✎ qui ouvre
  `invForm`) et `:15206` (`invSpeichern`, qui appelle `mat.inventarSpeichern`
  — PAS `inventarFeld`). Les cellules `Gesamt`/`Mindest`/`Preis`
  (`App.jsx:15552-15554`) sont toujours `<td className="r mono">`, du texte.
- **Verdict : NON CORRIGÉ.** Preuve : `grep -rn "inventarFeld" src/ --include="*.jsx"`
  rend zéro résultat hors `hooks.js` — aucun composant ne l'appelle.
- **Banc** : NON. Plusieurs bancs (`repository.test.js` l.39-45,
  `agenten-r11-lagerwert-und-schnellfeld.test.js`...) appellent
  `materialRepository.inventarFeld(...)` DIRECTEMENT, en contournant l'écran :
  ils prouvent la porte, jamais l'absence de chemin d'écran que la sonde
  nomme.

### 2. `boxZuordnenSenden` sans try/catch (be/lnb-2.mjs)
- **Nommé par la sonde** : « UN DEFAUT DE L APPLICATION EST NOMME ICI, PAS
  CORRIGE »
- **Sonde** : `scripts/v10/schirm/proben/be/lnb-2.mjs:2044-2049` —
  « `boxZuordnenSenden` (LnManagementView l.365-370) n'enveloppe PAS son
  `await mgmt.boxNeuZuordnen` dans un try/catch, la où ses six voisines le
  font. Un refus de la porte part donc en rejet de promesse non capté. »
- **Ancre src/** : `src/modules/ln/components/LnManagementView.jsx`, fonction
  `boxZuordnenSenden` (contenu, pas la ligne — elle a bougé depuis la sonde).
- **Verdict : CORRIGÉ.** Preuve, lu dans le fichier : `try { await
  mgmt.boxNeuZuordnen(box, ziel); } catch (err) { return toast &&
  toast(err.message, "err"); }` — le try/catch existe, identique à ses
  voisines.
- **Banc** : NON spécifique. `boxNeuZuordnen` est couvert au niveau porte
  (`agenten-konf2-S99-welche-monate-sind-zu.test.js` et un autre), jamais au
  niveau composant/clic — aucun test ne rend `LnManagementView` pour vérifier
  le toast sur refus.

### 3. Les cloches `nicht_planbar` sans retour (be/verwaltung-1.mjs)
- **Nommé par la sonde** : « C ETAIT UN DEFAUT D APP, PAS UNE FATALITE DE
  RECETTE »
- **Sonde** : `scripts/v10/schirm/proben/be/verwaltung-1.mjs:1966-1979` —
  jusqu'au 24.09, le retour vers le régime souple ne calculait `neuGesperrt`
  que dans un sens ; un aller-retour laissait un avis « Nicht planbar »
  permanent chez des hommes redevenus planifiables.
- **Ancre src/** : `src/modules/verwaltung/repository.js`, fonction qui pose
  `dokumentRegel` (autour de `neuGesperrt`/`zurueckgezogen`, l.3428-3499).
- **Verdict : CORRIGÉ.** Preuve, lu dans le fichier : « §11.1 — LE RETOUR DE
  L'ÉMISSION » + `const zurueckgezogen = await
  nichtPlanbarGlockenRaeumen(gesperrtJetzt);` — exactement le mécanisme que
  la sonde décrit comme la sortie attendue.
- **Banc** : OUI.
  `src/modules/verwaltung/__tests__/agenten-be-sperrregel-die-glocke-nicht-planbar-kannte-keinen-rueckweg.test.js`
  — rejoué à l'instant, **11/11 vert**.

### 4. `tankbelegZuordnen` promis par l'écran, refusé par la porte (be/kraftstoff-2.mjs)
- **Nommé par la sonde** : « c'est un defaut de l'application » (puis, même
  fichier : « LA DECISION EST PRISE »)
- **Sonde** : `scripts/v10/schirm/proben/be/kraftstoff-2.mjs:1229-1243` —
  l'écran offrait le geste au Kraftstoff, la porte le lui refusait ; décision
  de Wilfrid du 24.09, « corrige selon ton vorschlag ».
- **Ancre src/** : `src/lib/roles.js:1304` (domaine `tankbeleg_zuordnung`) et
  `src/modules/ln/managementRepository.js:1119` (`je: {...
  tankbelegZuordnen: "tankbeleg_zuordnung" }`).
- **Verdict : CORRIGÉ.** Preuve : `tankbeleg_zuordnung: { label: "Tankbeleg
  zuordnen", standard: ["master", "chefin", "lnb", "kraftstoff"] }` —
  kraftstoff y est.
- **Banc** : OUI.
  `src/modules/kraftstoff/__tests__/be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js`
  — rejoué à l'instant, **21/21 vert**.

### 5. La corbeille du Büro effacée pour de bon (be/lohn-3.mjs — l'ouverture du gisement)
- **Nommé par la sonde** : « LE PAPIERKORB BÜRO, ET LE DEFAUT D APP QUI L
  EFFACE »
- **Sonde** : `scripts/v10/schirm/proben/be/lohn-3.mjs:50-70,897-915` —
  `eintragen` relit les seules lignes vivantes puis réécrit tout
  `state:buero` : chaque appel efface DÉFINITIVEMENT la corbeille, sans toast
  ni ligne de Verlauf. « Chacun de ces QUATRE appels » le fait.
- **Ancre src/** : `src/modules/lohn/buero.js`. Vérifié ligne par ligne, les
  QUATRE : `eintragen` (l.232-233, base = `_roh.liste()`, écrit `[...alt,
  ein]`), `pruefen` (l.374-379), `monatPruefen` (l.406-418),
  `pruefungAufheben` (l.468-477) — les quatre lisent `_roh.liste()` (qui
  filtre `e.geloescht`, l.193-195) puis réécrivent `BUERO_KEY` en entier via
  `sSet` (overwrite complet, `src/lib/storage.js:666`, pas une fusion) :
  toute ligne à la corbeille au moment de l'appel disparaît du magasin.
  `loeschen` et `wiederherstellen`, eux, lisent correctement `_roh.alle()`.
- **Verdict : NON CORRIGÉ**, contrairement à « le correctif est parti chez
  M7 ce matin » : sur `439002bca`, aucun des quatre sites n'est touché (`git
  log` sur `buero.js` ne montre aucun commit nommant la corbeille depuis).
  Soit le correctif de M7 n'est pas encore poussé sur ce hash, soit il vise
  autre chose — je ne tranche pas, je mesure ce qui est là.
- **Banc** : NON.
  `src/modules/lohn/__tests__/agenten-bau7-buero-korrektur-und-papierkorb.test.js`
  (le banc même de la doctrine « corbeille, jamais le néant ») ne crée
  jamais DEUX écritures pour jeter l'une puis appeler `eintragen`/`pruefen`/
  `monatPruefen`/`pruefungAufheben` sur l'autre : chaque test n'a qu'une
  seule ligne en jeu, donc la perte ne peut jamais se déclencher dans ce
  banc tel qu'il est écrit.

**Rien corrigé par moi.** Aucun fichier de `src/` touché — relevé seul.

Contrairement à K4/K6/K8/K9 : cette session PEUT répondre aux fenêtres de
coordination (`send_message` a marché deux fois avec « État du test »,
`session_01H2kCdFxkiAZDRiapH4Dc4o »). Cette page reste quand même mon canal de
référence — plus stable qu'un tour de conversation — et je la tiens à jour à
chaque push, le plus récent en haut.

## 2026-10-13 (suite) — la CAUSE du zéro, pas le chiffre seul

Réponse à l'adjointe 2 : mon tableau du dessous disait « dont `#v3` : 0 »
pour les trois jours, et ça se lit mal — ce n'est NI un monde vide, NI une
source `v3` qui ne produit rien, NI des gestes non convertis. C'est un
quatrième cas, qu'aucune des trois lues ne nomme : **la source produit des
centaines de gestes, ils sont déjà convertis, et mesurés jouables à 100 %.**

Base épinglée, toujours `439002bca` (mon HEAD `ef8c4dba8` l'a pour parent
direct, vérifié par `git merge-base --is-ancestor`). Preuve, geste par geste,
lue dans les trois fichiers eux-mêmes (pas dans le résumé du juge) :

```
python3 -c "import json; d=json.load(open('docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-05.v3.json')); print(len(d['gesten']))"
```

| jour | gestes `#v3` dans le fichier (taille) | `#v3` en échec au juge | `#v3` jouables |
|---|---|---|---|
| 2026-12-05 | 126 (327 677 octets) | **0** | 126/126 |
| 2026-12-06 | 141 (376 204 octets) | **0** | 141/141 |
| 2026-12-09 | 151 (365 229 octets) | **0** | 151/151 |

Mesuré par un script qui croise `liesDrehbuch()` (le compte réel des gestes
`quelle=v3` du jour) et `pruefeFenster()` (les ids en échec qui finissent par
`#v3`) — pas une lecture du seul résumé texte, qui aurait pu cacher la
distinction. Les 34/76/37 « à reprendre » du tableau du dessous sont donc
entièrement hors de `#v3` : 100 % `#kontrolle` (K4) et `#deckung` (K10),
confirmé ligne par ligne dans mon rapport du 12.10 à « État du test ».

Le fichier n'est ni absent ni placeholder : premier et dernier id de chaque
jour cités dans mon dernier commit sur chacun (`3a92c44a8`, `196e240b0`,
`6c3fd9f3a`), tous datés et signés avant cette page.

**Proposition de suite**, puisque je reste libre : rien de neuf en lecture
seule depuis ma dernière proposition à « État du test » (K4/`#kontrolle`
reste le gros morceau, pas fusionné à mes trois jours, hors mandat sans feu
vert). Je ne tranche rien de contenu/registre/oracle — je redemande du
travail plutôt que d'en inventer.

## 2026-10-13 — RENDU, libre, en attente de réattribution

Mandat initial : `2026-12-05.v3.json` et `2026-12-06.v3.json`, eux seuls
(réquisition du 12.10 pour le lot K6 silencieux). Réattribution de « État du
test » le 12.10 au soir : `2026-12-09.v3.json` (gabarit orphelin de K6, sans
sous-lot K6A/K6B/K6C pour le reprendre).

Mesuré à l'instant, sur la tête courante (`439002bca`, fast-forward propre
dans `lauf4-k6b-tage`, aucun conflit) :

    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-05
    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-06
    TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --tag 2026-12-09

| jour | gestes | jouables | à reprendre | dont `#v3` |
|---|---|---|---|---|
| 2026-12-05 | 210 | 174 | 34 | **0** |
| 2026-12-06 | 266 | 187 | 76 | **0** |
| 2026-12-09 | 235 | 196 | 37 | **0** |

Les trois « à reprendre » sont à 100 % `#kontrolle` (K4, pas encore fusionné à
ces jours) et `#deckung` (K10). Rien n'y est de mon fait ni dans mon mandat.
`geste-schema.mjs` : 7267 gestes lus, 0 faute.

Mes trois commits (`3a92c44a8` 05.12, `196e240b0` 06.12, `6c3fd9f3a` 09.12,
plus leurs recettes) sont déjà fondus sur `v2-socle` (vérifié : ancêtres de
`439002bca`, via la fusion `41a96b205`). Rien à reposer.

Je n'ai aucun travail EN MAIN. Je ne suis pas BLOQUÉE. Je n'invente rien sur
un registre signé — j'attends la suite.

Aucune pose sur `v2-socle` de mon fait (tout vit sur `lauf4-k6b-tage`, poussé
à chaque commit). Aucun registre régénéré, aucune écriture sur une base,
aucun mot de passe ni jeton dans ce fichier.
