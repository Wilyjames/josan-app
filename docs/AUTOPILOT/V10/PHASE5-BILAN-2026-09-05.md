# PHASE 5 — BILAN (05.09.2026, agent « Vert »)

**À BLANC, du début à la fin.** Aucune sonde SCHIRM, aucun navigateur, aucun
serveur local, aucune capture, aucune comparaison à l'écran. La correction ET la
vérification se sont faites sur le code et au banc, comme le propriétaire l'a ordonné à
11 h 30. Les seules preuves invoquées ici sont `npx vitest run`, `npx eslint src`
et `npm run build`.

## Le bilan, en trois lignes

| | Passage 1 (16 h 53 → 17 h 06) | Passage 2 (17 h 06 → 17 h 19) |
|---|---|---|
| Fichiers de bancs | **2 rouges** / 1351 | **0 rouge** / 1351 |
| Mesures | **2 rouges** / 17 753 | **0 rouge** / 17 753 |
| Durée | 755,9 s | 768,4 s |
| Code de sortie | 1 | **0** |

`npx eslint src` : **muet** (exit 0).
`npm run build` : **passe** (`✓ built in 4.43s`, Service Worker étampé `KxkwM5k8`).

Journal complet du passage : `C:\Users\wilfr\JosanV10\p5-vert.log`.

L'arbre était vert à `629f83a2` avec 1342 fichiers / 17 654 mesures. Les quatre
vagues du soir (décisions 27 à 30 et les quatre chantiers sans décision) ont
ajouté **9 fichiers de bancs et 99 mesures**, toutes vertes.

---

## 1. Le dictionnaire — huit clefs posées dans les cinq langues

Les quatre vagues ont rendu leurs textes neufs en `i18n_manquant` : elles n'ont
pas le droit d'écrire `src/i18n.auto.js`, c'est cet agent qui pose. Les huit
clefs sont entrées en tête de chacun des cinq blocs de langue, au format que
`i18n.doublons` exige (indentation de quatre, une paire par ligne), et aucune
n'existait déjà nulle part.

| Clef (allemand de source) | Née dans | Décision |
|---|---|---|
| `Klassierte Dokumente werden nicht gelöscht: sie werden archiviert und bleiben im Datencenter lesbar.` | `legacy/App.jsx#delB` | chantier S77 |
| `Kaskade wieder aufgenommen` | `modules/verlauf/aktionen.js` | chantier atomicité (S33 bord 2) |
| `Baustelle entfallen — Material ist noch draußen` | `lib/baustelleCascade.js` | chantier de la 5ᵉ cloche |
| `Lohn-Export abgelegt` | `modules/verlauf/aktionen.js` | décision 28 |
| `Lohn-Export ersetzt` | `modules/verlauf/aktionen.js` | décision 28 |
| `Ersetzt die Datei vom` | `modules/dateien/lohnexport.js` | décision 28 |
| `Ersetzt die vorherige Datei` | `modules/dateien/lohnexport.js` | décision 28 |
| `teilweise — {n} von {m} freigegeben` | `modules/lohn/logic.js` | décision 27 |

**Ce que les deux gardes nommaient, et qui est payé.** `i18n.coverage` réclamait
la phrase de la boîte de suppression (les cinq langues), `i18n.logik` les trois
libellés de journal et le titre de la cloche du matériel. Les deux bancs sont
verts, et le balayage complet des `.jsx` (`tt(...)` + JSXText) ne laisse plus
**aucune** clef sans traduction.

**Trois clefs de plus que les gardes ne voyaient pas**, posées quand même :
`Ersetzt die Datei vom`, `Ersetzt die vorherige Datei` (elles passent par `tt()`
depuis un `.js` que la regex de `i18n.logik` n'attrape pas) et
`teilweise — {n} von {m} freigegeben` (construite dynamiquement). Sans elles, le
toast du remplacement et la mention du PDF/Excel seraient sortis en allemand au
milieu d'un écran traduit — le défaut exact que `i18n.logik` a été écrit pour
fermer. Le CSV, lui, veut cette mention en allemand de toute façon : la maison a
tranché que le fichier du Steuerberater ne se traduit jamais (R01/A8, banc ⑪), et
`freigabeVermerk(auswahl, uebersetzer = null)` le tient — le traducteur est un
ARGUMENT, jamais un import dans `lohn/logic.js`.

**La digue du n°337 tient.** `PLAFOND = { fr: 7, tr: 20, pl: 9, ro: 11 }` est une
égalité EXACTE : une valeur sans signes qui doublonne un mot accentué de la même
langue ferait monter le compte, et une valeur nue rendue légitime le ferait
descendre. Les quarante valeurs posées laissent les quatre nombres inchangés
(banc ⑧ vert), et `i18n.doublons` confirme que les cinq langues portent le même
jeu de clefs, sans un seul doublon.

---

## 2. Le seul rouge de l'arbre, et sa réparation

Le passage 1 a rendu **deux mesures rouges, une seule cause** :

```
interaktion.backup-portee    « un magasin non sauvegardé se perd sans bruit »
                             → state:lohnexporte (modules/dateien/lohnexport.js)
agenten-r25-dichtigkeit      « magasin jamais photographié → module vide en démo »
                             → state:lohnexporte
```

**Ce qui manquait.** La décision 28 a fait naître un magasin neuf,
`state:lohnexporte` (`modules/dateien/lohnexport.js`) — le dépôt des fichiers de
paie sortis. Il n'était inscrit dans **aucune** des deux portées de
`src/lib/backup.js`. Conséquences, si la maison était partie ainsi : une
restauration aurait rendu une paie sans son registre d'exports (« quel fichier
est parti chez le Steuerberater, quand, par quelle main ? » — sans réponse), et
la démo globale aurait ouvert le § 13 du Datencenter **vide**, puisque la
photographie de la démo parcourt `BACKUP_KEYS`.

**Réparation, une ligne.** `state:lohnexporte` entre dans `ZUSATZ_BACKUP_KEYS` —
la SAUVEGARDE — et **pas** dans `STATE_KEYS`. C'est exactement la place de
`state:lohnfreigabe` juste au-dessus, née la même semaine et du même service :
la règle du lieu est « ce qui se paramètre reste, ce qui se saisit part », et ce
qu'un reset des tableaux détruit ne change pas ici. Les six bancs de la
sauvegarde (`interaktion.backup-portee`, `agenten-r25-dichtigkeit`,
`backup.test`, `agenten-szenario-100-backup-spur`,
`agenten-bauB-backup-spur-werksreset-lupe`, `agenten-r26-werksreset-und-ueberleben`)
sont verts ensemble : 88 mesures.

**Aucun banc n'a été désarmé, aucun n'a été resserré** : les deux gardes avaient
raison, et c'est le code qui a bougé.

---

## 3. Ce qui est câblé — les décisions 27 à 30

### Décision 27 — les quatre autres portes d'export filtrent, et leur « Summe » ne compte que ce qu'elles emportent

*(`modules/lohn/logic.js`, `modules/lohn/components/LohnBereich.jsx`,
`modules/lohn/export.js` — banc `agenten-phase3-lohn-entscheidung-27-die-vier-tueren-und-ihre-summe`, 7 mesures)*

- **Une autorité unique pour le montant.** `freigabeAuswahl(res, istFrei)` porte
  désormais `summe`, `gesamt` et `teilweise`. `freigabeSumme(rows, res)` refait
  sur les seules lignes retenues l'arithmétique EXACTE de `berechneLohnMonat`
  puis `mitAbzuegen` — mêmes champs, même ordre d'accumulation, même arrondi.
  Sans question posée, c'est l'objet `res.summe` d'origine qui ressort : aucune
  porte, aucun banc, aucun appelant d'avant ne change de comportement.
- **Une seule rédaction de la mention, deux lecteurs.**
  `FREIGABE_VERMERK_MUSTER = "teilweise — {n} von {m} freigegeben"` et
  `freigabeVermerk(auswahl, uebersetzer = null)`. Les CSV l'appellent nu
  (allemand, mot pour mot la décision) ; l'écran passe `tt` pour le PDF, l'Excel
  et l'Übersicht. Les deux nombres entrent APRÈS la traduction — le turc et le
  polonais rangent le compte et le total dans l'autre ordre.
- **Les quatre portes**, chacune posant la question en toutes lettres : CSV du
  mois (colonne `Freigabe` sur chaque ligne, pied compris, seulement quand le
  fichier est amputé), PDF et Excel (KPI, méta, lignes ET pied viennent tous de
  la même sélection : le document ne dit plus sept personnes au-dessus d'un
  tableau qui en porte trois), Verlauf-MA (`verlaufFreigabeAuswahl`,
  `verlaufSumme`, règle du tout-ou-rien : une rangée ne sort que si TOUS les mois
  qu'elle touche sont libérés).
- **La cinquième porte, hors mandat et de la même paie** : le PDF « Übersicht »
  du Verlauf-MA trie ses DEUX tableaux du même geste — en filtrer un sans l'autre
  ferait un document qui se contredit d'un bloc à l'autre.
- `maVerlauf` NOMME les mois de chaque rangée (`g.monate`) : sans ce champ, une
  semaine du 31.08 au 02.09 ferait deviner le mauvais mois à la porte.
- `lohnMaId(sd, name)` monte au module : le Lohn-Monat et le Verlauf du
  Mitarbeiter posent la MÊME question d'identité et lisent le MÊME `queryKey`
  (`LOHN_FREIGABE_QK`) — une seule vérité pour ce qui décide de l'argent.
- Les cinq témoins d'export portent `ohneFreigabe` : le journal dit combien
  d'hommes (ou de mois) sont restés dehors à chaque fichier.

### Décision 28 — le dépôt des fichiers de paie sortis

*(`modules/dateien/lohnexport.js` — neuf —, `modules/dateien/index.js`,
`modules/datencenter/{logic,repository,hooks}.js`, `modules/verlauf/aktionen.js`,
`LohnBereich.jsx`, `lib/backup.js` — bancs
`agenten-phase2-lohn-entscheidung-28-depot-der-lohndateien` (25 mesures) et
`…-die-lohndatei-im-zentrum` (7 mesures))*

- Magasin neuf `state:lohnexporte`, sérialisé sur SA propre clé (leçon n°250),
  chez le domaine `dateien` — celui de sa garde de rôle. Le Datencenter garde sa
  doctrine : il agrège, il ne stocke pas ; le dépôt est une SOURCE de plus (§ 13).
- La pièce porte les cinq choses nommées par la décision — `monat`, `typ`,
  `akteur`, `ts`, `pruefsumme` — plus `herkunft: "Lohn-Export"`, `datei`,
  `personen`, `ohneFreigabe`, `umfang`, `rolle`.
- **Empreinte à deux régimes, et elle le déclare.** `summeQuelle: "inhalt"` pour
  les trois CSV, dont l'écran a le texte réel ; `"angabe"` pour PDF/Excel/Nachweis,
  fabriqués dans la bibliothèque d'export dont la maison ne voit pas un octet.
  Une empreinte qui prétendrait avoir pesé ce qu'elle n'a pas vu vaudrait moins
  que rien.
- **Remplacement sur la clé (mois | type | homme)**, `archiviert` jamais détruit,
  `ersetztAm` / `ersetztDurch` posés, et la pièce remplacée rendue à l'appelant —
  c'est par là que l'écran dit « Ersetzt die Datei vom … » en toast `warn`.
- Point d'appel UNIQUE : `exportSpur` (LohnBereich.jsx), juste après le témoin du
  n°378 ; lancé sans être attendu, ses ratés muets — il ne peut jamais retenir un
  fichier déjà sur le disque de l'utilisateur.
- Deux codes NEUFS au journal (n°158) : `lohn_export_abgelegt` et
  `lohn_export_ersetzt` — deux faits, donc deux codes, tous deux dans
  `AKTION_LABEL` et désormais dans les six langues.
- Le SECOND nombre de la cloche est **prêt et exporté** : `gehalteneExporte(items, monat)`
  compte ce que la maison GARDE, `exportBilanz` en donne le détail. Il n'est pas
  encore branché sur les deux cloches — voir § 5.
- **Fermé par cet agent** : `state:lohnexporte` entre dans la portée de
  sauvegarde (§ 2).

### Décision 29 — deux cloches séparées, chacune avec son compte

*(`modules/abschluss/repository.js`, `modules/lohn/buero.js` — banc
`agenten-phase3-abschluss-entscheidung-29-zwei-glocken-zwei-zaehler`, 6 mesures)*

- `EXPORT_KANAELE = ["baustelle", "buero"]` et `exportKanal(ref)` (lit `ref.modul`,
  que le témoin n°378 nomme déjà). `exportZaehler(verlauf, monat, kanal = null)` :
  sans canal, il compte comme avant la décision — la clause qui laisse vert tout
  appelant nu et le banc de la décision 10.
- La cloche du CHANTIER compte `"baustelle"` : un DATEV du Büro ne gonfle plus son
  « 2 Dateien ». Son identifiant `lohn-monat-geschlossen:<monat>:<an>` est
  INCHANGÉ (le banc de la décision 10 l'épingle).
- La cloche du BUREAU, neuve, dans `bueroRepository.monatSchliessen` : mêmes deux
  destinataires, même texte `abschlussMeldungText`, son compte à elle
  (`kanal: "buero"`), `typ: "buero_monat_geschlossen"`, identifiant déterministe
  par mois ET par canal (`buero-monat-geschlossen:<monat>:<an>`). Un rejeu
  remplace SON avis, jamais celui du chantier.
- **Aucun geste lié** : fermer le bureau ne touche pas `state:monatsabschluss` et
  ne fait pas sonner l'autre cloche. Et une cloche en panne ne retient jamais la
  clôture — le mois est déjà écrit au-dessus.

### Décision 30 — le jeton ambre ne paraît qu'entre règles en vigueur le même jour

*(`lib/lohn.js`, `legacy/App.jsx`, `modules/lohn/logic.js`, `LohnBereich.jsx` —
banc `agenten-phase2-lohn-entscheidung-30-lohnart-nur-bei-ueberschneidung`, 9 mesures)*

- `lohnartKollisionen` n'interroge plus que les jours où la composition peut
  changer (le temps d'AVANT toute date d'effet, puis chaque « gültig ab ») et
  compare, à chacun, l'ensemble EN VIGUEUR au sens déjà écrit par la décision 3
  (`zuschlagAusserKraftAm`). Entre deux dates d'effet cet ensemble est constant :
  ces quelques jours répondent pour tout le calendrier.
- Conséquence mesurée : deux versions datées d'une même règle portant
  VOLONTAIREMENT le même numéro 8100 — une seule colonne chez le Steuerberater —
  ne sont plus un doublon. Deux règles actives le même jour sur le même numéro
  collisionnent toujours.
- La collision rend en plus ses `indizes`, et les DEUX écrans de réglage posent le
  jeton sur les RÈGLES en litige, plus sur tout porteur du numéro : une version
  relayée n'est la rivale de personne.
- `lohnartFuerZuschlagName(sd, name, date)` prend une DATE et rend la version en
  vigueur ce jour-là ; sans date, comportement d'avant, mot pour mot. Le repli
  reste À L'INTÉRIEUR DU MÊME NOM.
- `regelStichtag(x)` (neuf) : un mois « YYYY-MM » est jugé à son PREMIER jour, en
  heure LOCALE — une frontière d'argent ne se franchit pas par fuseau. Les deux
  portes DATEV donnent la date au repli.

---

## 4. Ce qui est câblé — les quatre chantiers sans décision

### S77 — les pièces d'un chantier supprimé passent `archiviert`

`lib/baustelleCascade.js` RASSEMBLE, avant de purger, les pièces du chantier
supprimé (LN, Rechnung, photos, Tankbelege) avec le MÊME prédicat que la boucle
qui les retire — donc jamais un voisin. La porte qui archive est celle du domaine
que la décision 18 nomme : `dateienRepository.baustelleArchivieren` écrit
`state:dateien_archiv` (la pièce entière + son origine), pose `archiviert` dans
`state:dateien_status`, et trace `dokument_archiviert`. **Les originaux restent
intacts** : le binaire n'est plus mis à null, la ligne d'index n'est plus retirée,
et deux compteurs neufs disent ce qui est resté. L'adresse de la pièce archivée
bouge (`entfallen:<id>`), pas la pièce — sans quoi, après réindexation, le LN
VIVANT qui hérite de la place recevrait l'ancien suivi. Côté lecture, le
Datencenter gagne son § 14 (`startStatus: "archiviert"`). La nouvelle clef est
inscrite dans `STATE_KEYS`, `RESET_DEFAULTS` et `KOMPLETT_LEEREN`. La boîte de
suppression ne ment plus : une phrase de plus, traduite ici même.

### La cinquième cloche — le matériel encore dehors

`lib/baustelleCascade.js` : la cascade purge `state:notifv2` dans son lot, à
partir de la liste LUE AU DÉBUT. Une cloche posée avant ou pendant ce lot serait
donc effacée par le geste même qui l'envoie. Elle part APRÈS la purge, avec un
identifiant déterministe (`baustelle-material-draussen:<slug>`) — donc « aucune
doublée », et un chantier = une cloche, avec SON compte. Le radar sept jours
attend qu'on ouvre l'écran ; la cloche, elle, va chercher la personne.

### L'atomicité de la cascade — S33, bord (2)

`lib/kaskade-journal.js` (neuf) pose un JOURNAL D'INTENTIONS, et rien de plus :
l'intention s'écrit AVANT la première branche, chaque branche marque son
achèvement, une branche qui tombe RETIRE sa marque, l'intention se ferme quand
toutes sont là, et une reprise rejoue les branches non achevées **une seule
fois** — l'idempotence tient à un identifiant DÉTERMINISTE (art + cibles,
normalisées par `slug()`). Le journal lui-même est best-effort, et c'est sûr :
une marque non écrite laisse la branche « non achevée », donc rejouée — une fois
de trop, jamais une fois de moins. La reprise est branchée dans
`components/OfflineLeiste.jsx`, au démarrage ET au retour du réseau, best-effort :
elle ne doit jamais empêcher l'écran de s'afficher. La reprise est un ACTE : elle
a son code au journal (`kaskade_wiederaufgenommen`), traduit ici même.
`state:kaskade_journal` est dans `STATE_KEYS` — une sauvegarde l'emporte
(décision 24), un Werksreset le vide.

### S62 — « Erinnern » atteint le bureau

`modules/anschlaege/logic.js` : un Aushang `zielgruppe: alle` vise DEUX
populations, et `anschlagEmpfaenger` rend `ma:<id>` pour les ouvriers,
`dispo:<rôle>` pour les profils de bureau. La relance jetait tout ce qui ne
commençait pas par `ma:` — les quatorze profils de bureau comptaient dans le
dénominateur et ne recevaient JAMAIS la relance : le n°52 à l'envers. Une seule
fonction, `leserAdresse`, traduit désormais une adresse en clés de signature
(`d:<prénom>`, `drole:<rôle>`, id nu), et les deux gestes l'appellent. La règle du
QUI EST VISÉ ne bouge pas d'un mot, et le n°54 tient : `lesungenBilanz` continue
de compter ses deux colonnes à part.

---

## 5. Ce qui reste — nommé, avec son remède

Aucun de ces points n'est rouge au banc. Chacun est un choix que la session n'a
pas le droit de faire seule, ou un chantier qui dépasse la phase.

1. **La cloche ne compte pas encore les pièces GARDÉES.** La décision 28 dit :
   « La cloche compte alors ce que la maison garde, plus ce que le journal a vu
   partir. » Les deux cloches (`abschluss/repository.js` l.255,
   `lohn/buero.js` l.543) comptent aujourd'hui les DÉPARTS, canal par canal
   (`exportZaehler`). Le second nombre est prêt, exporté et mesuré au banc
   (`gehalteneExporte(items, monat)`, `exportBilanz`) — il n'est pas branché.
   **Pourquoi cet agent ne l'a pas fait :** `gehalteneExporte` ignore le canal,
   alors que la décision 29 vient précisément de séparer les deux cloches par
   canal ; le brancher tel quel ferait dire le MÊME nombre aux deux avis. Et le
   texte lui-même est une décision de le propriétaire : « N Dateien (N gehalten) · N Personen »,
   ou une autre forme ? **Remède, quand la forme sera tranchée :** un troisième
   terme optionnel à `abschlussMeldungText(dateien, personen, gehalten = null)`
   (le défaut `null` laisse le banc de la décision 10 intact), un troisième
   paramètre `kanal` à `gehalteneExporte` (les pièces portent déjà `.modul`), et
   une ligne à chacune des deux cloches.
2. **La huitième porte d'export ne dépose pas.** `modules/lohn/components/BueroTab.jsx`
   l.405 : le DATEV du Büro écrit `logEreignis` en direct et ne passe pas par
   `exportSpur` — il ne laisse donc pas de pièce au dépôt de la décision 28.
   **Remède :** lui faire appeler la même porte que les sept autres.
3. **La mention n'entre pas dans le PDF (Vorlage) du Verlauf-MA.**
   `LohnBereich.jsx` l.1103 : le gabarit `Vorlage_Nachweis_leer.pdf` est réglé au
   millimètre (Bloc 29 / Wortlaut 50), aucune de ses cases n'est libre, et deux
   bancs en épinglent la grille. Le TRI des mois EST fait ; le compte des mois
   restés dehors part au journal. **Décision de le propriétaire nécessaire** : ouvrir une
   case du gabarit, ou renoncer.
4. **Trois portes d'export ne DEMANDENT pas avant de produire un fichier amputé.**
   `LohnBereich.jsx` l.475 (CSV), l.545 (PDF), l.591 (Excel) — seule la porte
   DATEV pose la question (décision 1). La décision 27 ne le demande pas, et le
   fichier porte déjà sa mention. **À trancher** si le propriétaire veut la même garde
   partout : cela rendrait `csv` asynchrone et poserait trois intitulés neufs.
5. **L'empreinte et la phrase de remplacement ne se lisent pas dans le tableau du
   Datencenter.** `modules/datencenter/components/DatencenterView.jsx` l.324-325.
   Aujourd'hui l'écran dit le remplacement par le toast à l'export et par le
   statut `archiviert` de la pièce remplacée ; il ne montre ni `pruefsumme` ni
   « Ersetzt die Datei vom … » dans la ligne.
6. **Pas de purge du dépôt.** `state:lohnexporte` ne fait que croître (une pièce
   par export, une de plus par remplacement). C'est ce que la décision demande
   (« archivée, jamais détruite »), mais aucune fenêtre ni archive de second
   niveau n'existe, à la différence du journal (`EVENTLOG_MAX` / `EVENTLOG_ARCHIV`).
   **Question à poser** si le volume devient un sujet.
7. **Le Werksreset ne vide ni `state:lohnexporte` ni `state:lohnfreigabe`.** Les
   deux sont dans la SAUVEGARDE et hors de `KOMPLETT_LEEREN` — comme les autres
   mémoires de rattrapage. Une sortie d'usine laisserait donc, au Datencenter, les
   pièces d'exports de recette et les Freigaben de test. **Même question, même
   règle du lieu** (« ce qui se paramètre reste, ce qui se saisit part ») : à
   trancher pour les deux ensemble, jamais pour une seule.
8. **Le numéro par défaut d'une version neuve de Zuschlag.** `legacy/App.jsx`
   l.9439 : la seconde version d'une règle reçoit le PREMIER numéro libre, pas
   celui de la version qu'elle relaie ; la colonne du Steuerberater change au
   01.10 tant que la chefin ne retape pas 8100 à la main. La décision 30 autorise
   le partage du numéro et éteint le jeton ; elle ne demande pas de le proposer.
   Renuméroter plus tard, au renommage, violerait le Wortlaut 159 ④. **Décision
   d'écran à poser par le propriétaire.**
9. **Un mois à cheval sur une frontière de version.** `modules/lohn/logic.js`
   l.297 : deux versions à numéros DIFFÉRENTS mettraient toute la ligne du mois
   sous celui du premier Einsatz. Le cas voulu par la décision 30 (deux versions
   qui PARTAGENT leur numéro) n'y perd rien. Hors mandat, noté.
10. **Les cloches ne parlent pas encore la langue de l'homme** — décision 23 :
    « Oui, mais après cette phase ». Le titre passe par `tt()` chez le lecteur ; le
    TEXTE d'une notification est figé en allemand au moment de l'écriture. C'est un
    chantier de maison (clé + paramètres au lieu d'une phrase), pas un défaut de
    cette vague.

---

## 6. Les migrations que le propriétaire doit appliquer

**Aucune migration n'a été écrite par cette phase.** Le dépôt en porte trois qui
ne sont pas encore appliquées : `docs/AUTOPILOT/V10/MIGRATIONS-REFERENZ.json`
(posé le 04.09 à 04 h 17) s'arrête à `20260904120000`, et trois fichiers du 05.09
lui sont postérieurs. Les appliquer est un **geste de le propriétaire** — le classifieur
les refuse à la session.

| Fichier | Ce qu'elle ferme |
|---|---|
| `supabase/migrations/20260905093000_s35_dokumentregel_serverseitig.sql` | Le régime documentaire, fermé CÔTÉ SERVEUR. L'application a fait sa moitié (`stammdatenSchreiben` refuse le blob dont `dokumentRegel` change sans le droit) ; sans la migration, un rôle qui déposerait le blob entier par REST écrirait encore la règle. |
| `supabase/migrations/20260905130000_s37_sonstiger_antrag_typ_sonstige.sql` | Le tiroir manquant de `public.sonstiger_antrag_typ` pour la demande libre (S37). Sans lui, l'homme détourne « Gespräch » : une demande de pantalon arrive chez la chefin déguisée en entretien d'évaluation. |
| `supabase/migrations/20260905150000_e20_noten_vorschlag_vor_der_note.sql` | La décision 20 de le propriétaire (**≠ reco**) : la ponctualité devient une PROPOSITION. Sans la migration, le trigger `trg_50_recalc` fait encore descendre la note à chaque retard de check-in, sans qu'aucune main humaine n'ait tranché. |

**Les deux autres gestes de le propriétaire** rappelés par le registre des décisions
restent ouverts : `npx supabase functions deploy admin-accounts` (la fonction
répond 401 au master, S32) et la soirée où la base d'exploitation est libérée
pour les gestes globaux jamais joués (Demo globale, Werksreset, restauration de
photo — S15, S39, S90–S96, S100).

---

## 7. Ce que cet agent n'a pas touché, exprès

- **`src/i18n.auto.js` est le seul fichier de production écrit par cette phase**,
  avec `src/lib/backup.js` (une entrée). Rien d'autre : les quatre vagues avaient
  fini leur travail, et « ne refais rien » est un ordre.
- **Aucun banc désarmé, aucun resserré.** Les deux rouges du passage 1 étaient des
  gardes qui avaient raison ; ce sont eux qui ont dicté la réparation.
- **Aucune migration écrite, aucune appliquée, aucun geste git, aucune sonde,
  aucun navigateur, aucun serveur.** La preuve est le banc.
- **CRLF conservé** partout ; `src/i18n.auto.js` et `src/lib/backup.js` sont en LF
  pur et le restent.
- **Un fichier a bougé tout seul, et c'est normal** :
  `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` est un CALCUL regénéré par son propre
  banc (`scripts/v10/loi/wortlaut-abdeckung.mjs`, « ne pas éditer à la main »). Il
  a recompté ce que les quatre vagues ont ajouté : Wortlaut 32 passe de 14 à 17
  citations, Wortlaut 40 (« la suppression est une cascade automatique,
  documentée ») de 9 à 10 — la cascade du soir se cite elle-même. Aucune main
  n'y a touché.
