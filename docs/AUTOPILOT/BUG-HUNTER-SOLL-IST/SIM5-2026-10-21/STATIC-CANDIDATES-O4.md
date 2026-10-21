# SIM5 · O4 — relecture adverse de la paie et de l'administration

**Ce fichier ne contient AUCUN défaut démontré.** Ce sont des **suspicions**,
nées d'une lecture de code contre le contrat et le Wortlaut. Point 0 des
consignes : *la preuve à l'écran vient avant la correction*. Donc :

- aucune ligne ci-dessous ne compte dans un total ;
- **aucune ne se corrige** avant qu'un écran du staging (`BROWSER_STAGING`)
  l'ait montrée, avec son fichier de preuve ;
- celles qui méritent d'être vues sont poussées dans `RUN/DEMANDES-ECRAN.jsonl`.

| | |
|---|---|
| Ligne | **O4** — paie et administration (chapitres 2, 3, 4, 20, 26) |
| Branche | `sim5/korrektur-o4` |
| Base des numéros de ligne | `origin/sim5/kampagne` = `775f1d707d4924d840d70acbdf8bc5d5e404516e` |
| Périmètre de fichiers | `src/modules/{lohn,verwaltung,dateien,datencenter,dokumentation,pflichten}/`, `src/data/repositories/stammdatenTabellen.js` |
| Hors périmètre | `src/lib/lohn.js`, `src/lib/lohnsaetze.js` (règles de calcul = **O2**), `src/legacy/App.jsx` (**O1**), `src/modules/antraege`, `kraftstoff` (**O3**, **O6**) |
| Écrit le | 21.10.2026, Europe/Berlin |

---

## A. Les trois pièges instruits : vérifiés, et **fermés**

La consigne de lancement nommait trois pièges « à vérifier plutôt qu'à croire ».
Les trois sont **déjà fermés dans le code de la tête**. Je les écris ici pour que
personne ne les rouvre, et pour que la mesure ne perde pas de temps dessus.

| Piège annoncé | Ce que la source dit | Verdict |
|---|---|---|
| `darfDateien` ignore `schreibRechteAktuell()` | `src/modules/dateien/repository.js:50-51` — `const darfDateien = (drole, overrides = schreibRechteAktuell()) => …` : la surcharge vivante est le **paramètre par défaut**, donc lue à chaque appel. Corrigé le 18.10.2026 (train 4, colonne PRÜFSTAND). | **fermé** |
| `verwaltung.dokumentRegelSetzen` lit une liste statique qui ignore la surcharge vivante | `src/modules/verwaltung/repository.js:3718-3720` — après la liste d'entrée du Wortlaut (`darfDokumentRegel`), la porte lit `schreibRechteAktuell()` et refuse quand la direction a écrit une surcharge pour le domaine `verwaltung`. Corrigé le 18.10.2026. | **fermé** |
| `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` est un journal muet | `src/modules/verwaltung/repository.js:1721` — `if (fusionen.length) await spure({ aktion: "dokumenttypen_dubletten_zusammengefuehrt", … })`. La **fusion** est tracée. Seule la pose du marqueur de version (`dokumentTypenDublettenVersion`, l.1718-1719) est muette, et ce n'est pas un fait d'entreprise. | **fermé** (nuance notée) |

Preuve : `npx vitest run src/__tests__/lauf4/train4-pruefstand-droits-vivants.test.js
src/modules/verwaltung/__tests__/agenten-fix-dokumenttypen-dubletten-zusammenfuehren.test.js --maxWorkers=1`
→ **2 fichiers, 19 tests verts**, 21.10.2026.

J'ai en plus balayé mécaniquement **toutes** les méthodes de mon périmètre qui
appellent `sSet` sans trace : les onze candidates sorties du balayage
(`lohn/klaerung.js` ×8, `lohn/repository.js#konfigSetzen`,
`datencenter/registerRepository.js` ×2) journalisent toutes par un helper
(`klaerungSpur`, `logEreignis`, `saatSpur`) que mon balayage ne reconnaissait
pas. **Aucune écriture muette dans mon périmètre.**

---

## B. Les suspicions

Format : ce que le contrat attend · ce que la source dit · pourquoi c'est
suspect · **l'écran qui trancherait**. Rien de plus — la cause et le correctif
viendront après la preuve.

### CS-O4-01 · La cloche de la Verwaltung arrive chez le salarié, et son « Öffnen » ne mène nulle part
**Gravité pressentie : haute. Chapitres 3 et 4 (S011, S012, S014, S015).**

- **Contrat.** S011 — entrée `Verwaltung → Dokumente & Scheine → dossier du
  Mitarbeiter`, puis S012 — entrée `Mitarbeiter → cloche puis Profil → Meine
  Nachweise`. S011.P02 : « Notification importante au bon USER-M0x ».
  S014.P02 : « l'avis négatif atteint le bon MA ».
- **Source.** L'écran du Mitarbeiter ne lit de la cible d'une cloche que
  `tab`, `bereich`, `modal`, `weekTag`, `block`/`tag`
  (`src/legacy/App.jsx:19954-19963`) — **il ne lit pas `view`.** Or six cloches
  adressées à `ma:` dans mon périmètre portent une cible que cet écran ne sait
  pas ouvrir :

  | fichier:ligne | cloche | `ziel` posé |
  |---|---|---|
  | `src/modules/verwaltung/repository.js:1284` | `dokument_unklar` / `dokument_ungueltig` (S014) | `{ view: "konto" }` |
  | `src/modules/verwaltung/repository.js:1340` | `dokument_angefordert` (S011) | `{ view: "konto" }` |
  | `src/modules/verwaltung/repository.js:2390` | absence refusée | `{ view: "abwesenheiten" }` |
  | `src/modules/verwaltung/repository.js:2738` | `urlaub_storniert` | `{ view: "konto" }` |
  | `src/modules/verwaltung/repository.js:2811` | `urlaub_storniert` | `{ view: "konto" }` |
  | `src/modules/verwaltung/repository.js:3761` | `nicht_planbar` (S015) | **aucun `ziel`** |

  Les voisines immédiates, elles, visent juste et s'ouvrent :
  `verwaltung/repository.js:937` et `:1014` (`{ tab: "profil" }`),
  `verwaltung/repository.js:2656` (`{ tab: "profil" }`),
  `datencenter/repository.js:330` (`unterlageAnfordern`, `{ tab: "profil" }`),
  et les six cloches de la paie (`lohn/repository.js:614`, `:641`, `:974`,
  `lohn/buero.js:459`, `:516`, `:557`, `:616` — `{ tab: "stunden" }`).
  Les onglets réels du salarié sont `heute · plan · stunden · chat · material ·
  antr · profil` (`src/legacy/App.jsx:19977`) ; **« konto » n'en est pas un**, et
  `Meine Nachweise` vit dans l'onglet `profil` (`App.jsx:20107`).
- **Pourquoi c'est suspect.** La cloche part, le texte est juste, le
  destinataire est juste — et le geste qu'elle demande (« charge ton document »)
  n'a pas de porte. C'est la forme exacte du défaut n°205 déjà payé par cette
  maison (« “Öffnen” tombait donc dans le vide, sans erreur »), sur une autre
  famille de cibles. S011.P02 serait `PASS` sur la réception et **faux sur le
  chemin**.
- **L'écran qui tranche.** S1, sous `p-sim5-m0x` : après un `Dokument
  anfordern` de la Verwaltung, cliquer « Öffnen » sur la cloche du salarié et
  relever l'onglet où l'on atterrit. Comparer avec la cloche du Datencenter
  (`unterlageAnfordern`), qui devrait, elle, ouvrir `Profil`.
- **Où tomberait la cause.** Les deux côtés sont possibles — poser la cible que
  l'écran lit (**mon périmètre**, `verwaltung/repository.js`) ou apprendre
  `view` à l'écran du salarié (**O1**, `App.jsx`). La maison a déjà tranché
  dans les faits : partout ailleurs c'est `{ tab: … }`. Si l'écran le prouve,
  le plus petit changement est chez moi.

### CS-O4-02 · Le DATEV du Büro ne filtre pas sur la Freigabe, et ne dit pas qu'il ne le fait pas
**Gravité pressentie : haute. Chapitre 26 (S130).**

- **Contrat.** S130.P02 : « Le fichier ouvert inclut les salariés, périodes et
  montants attendus **selon les règles d'exportabilité du bouton choisi** ».
  S130.P03 : « le statut d'exportabilité suit la décision courante ».
- **Décision écrite de la maison** (citée dans la source elle-même) :
  décision 1 du 05.09 — « Filtrer sur la Freigabe : une ligne non freigegeben ne
  sort pas, et le fichier le dit » ; décision 27 du 05.09 (16 h) — les quatre
  autres portes (CSV du mois, PDF, Excel, Verlauf-MA) filtrent aussi et refont
  leur ligne « Summe ».
- **Source.** Les cinq portes du Lohn-Monat prennent `istFrei`
  (`lohn/logic.js:1591` `csvDatev(res, sd, abschluss, { istFrei })`, et
  `LohnBereich.jsx:837, 859, 880, 890, 920, 944, 987`) et ajoutent
  `FREIGABE_SPALTEN` / `FREIGABE_VERMERK_SPALTE` quand la question a été posée
  (`lohn/logic.js:1306`, `:1344`, `:1612`).
  **La sixième porte, non** : `bueroCsvDatev(lohn, sd, monat, vermerk)`
  (`src/modules/lohn/buero.js:1138`) et `bueroDatevZeilen(lohn, sd, monat)`
  (`:1084`) n'ont **aucun paramètre de Freigabe**, et l'en-tête du fichier ne
  porte que `VERMERK_SPALTEN`.
- **Pourquoi c'est suspect.** La Freigabe de la paie tient le couple
  *homme × mois* (`freigabeSchluessel`, `lohn/repository.js`), et les heures du
  bureau sont **déjà gardées par ce même verrou** : `buero.js:231`, `:419`,
  `:494` appellent `lohnRepository.freigabeSperre({ monat, mitarbeiterId })`
  avant d'écrire une heure. La maison a donc déjà décidé que la Freigabe couvre
  le Bürolohn **en écriture** ; en **sortie**, le Bürolohn d'un homme dont la
  Freigabe a été reprise part quand même chez le Steuerberater. C'est mot pour
  mot le défaut que S24 a fermé pour le DATEV chantier.
  Le commentaire de cette même porte le dit déjà pour un autre manque, le
  n°238 : « Le DATEV du BÜRO est une cinquième porte, ouverte plus tôt par le
  n°143, et **personne n'est repassé par elle** » (`buero.js:1107-1113`).
- **L'écran qui tranche.** S4 (chiffres) : sur le mois FIN, reprendre la
  Freigabe d'un salarié qui a des heures de bureau (M05 Büro), puis tirer
  `DATEV (Büro)` et ouvrir le fichier — l'homme y est-il, et le fichier le
  dit-il ?
- **Ce que je ne tranche pas.** Que le fichier doive être amputé est une règle
  d'argent. Les décisions 1 et 27 nomment cinq portes, pas celle-ci. Si l'écran
  montre l'écart, la question « le Bürolohn suit-il la Freigabe en sortie
  comme il la suit déjà en écriture ? » part en `SOLL_TO_DECIDE` à Wilfrid,
  avec les deux textes cités — **je ne la tranche pas seul.**

### CS-O4-03 · Le DATEV du Büro n'a pas reçu le désamorçage de formule, ni le retour chariot
**Gravité pressentie : moyenne. Chapitre 26 (S130.P02).**

- **Source.** `src/modules/lohn/buero.js:1139` :
  `const esc = (x) => String(x == null ? "" : x).replace(/[;\n"]/g, " ").trim();`
  — `\r` **absent de la classe**, et **aucun** désamorçage d'un champ qui
  commence par `=`, `+`, `-`, `@`.
  Le DATEV du chantier utilise `csvText` (`lohn/logic.js:1083-1084`), bâti sur
  `csvFormelSicher` (`:1082`), posé le 02.09.2026 précisément pour ces deux
  bords : « Le retour chariot et la formule passent dans le fichier comptable ».
- **Pourquoi c'est suspect.** Même fichier comptable, même lecteur, deux
  échappements. Un nom ou une désignation portant un `\r` fait compter une ligne
  de plus au lecteur CSV ; un champ commençant par `=` s'évalue à l'ouverture du
  tableur du Steuerberater. Les noms du jeu (« Muster », « Beispiel ») ne
  déclenchent rien : c'est pourquoi cela se mesure avec une **désignation**
  choisie, pas avec la fixture nue.
- **L'écran qui tranche.** S4 : poser une Büro-Kondition ou un libellé de
  bureau contenant `=SUMME(A1)` (ou un `\r`), tirer `DATEV (Büro)`, ouvrir le
  fichier et compter les lignes. Puis le même geste sur le DATEV chantier, qui
  doit, lui, sortir le champ désamorcé.

### CS-O4-04 · Le fichier de paie du Büro sort de la maison sans laisser de pièce
**Gravité pressentie : moyenne. Chapitres 26 et 20 (S130, S102).**

- **Décision écrite.** Décision 28 du 05.09 : « **chaque** export s'enregistre
  comme pièce (mois, type, auteur, horodatage, empreinte) dans le Datencenter ».
- **Source.** Les huit boutons du Lohn-Monat passent tous par `exportSpur`
  (`LohnBereich.jsx:251-260`), qui **journalise ET dépose**
  (`lohnExportAblegen`). Le bouton `DATEV (Büro)` (`BueroTab.jsx:502-536`)
  n'appelle que `logEreignis({ domaene: "lohn", aktion: "export_datev", … })`
  (`:531`) — **jamais** `lohnExportAblegen`.
- **Pourquoi c'est suspect.** Le dépôt connaît déjà ce canal :
  `EXPORT_KANAELE = ["baustelle", "buero"]` et `exportKanal(ref)` reconnaît
  « büro » dans `ref.modul` (`src/modules/abschluss/logic.js:47-53`). Et la
  cloche de clôture du Büro demande les **deux moitiés** —
  `glockenDateien(await lohnExportRepository.liste(), await verlaufListe("lohn"),
  monat, "buero")` (`lohn/buero.js:807-808`) : la moitié « ce que la maison
  garde » est structurellement vide pour le bureau. Le compte annoncé à la
  clôture serait donc toujours la seule moitié du journal, en se présentant
  comme les deux.
- **L'écran qui tranche.** S4 ou S1 : tirer `DATEV (Büro)` pour le mois FIN,
  puis chercher la pièce dans `Datencenter → Dokumente` (catégorie des
  Lohn-Exporte) ; puis fermer le Büro-Monat et lire le texte de la cloche.

### CS-O4-05 · Deux portes d'export de la paie, deux conditions de droit
**Gravité pressentie : basse. Chapitre 26.**

- **Source.** `BueroTab.jsx:140` :
  `const darfExportieren = !drole || darfLohn("lohn_export", drole, schreibRechte);`
  — un appelant **sans profil nommé** exporte.
  `LohnBereich.jsx:720` : `const darfExport = darfLohn("lohn_export", drole || "", schreibRechte);`
  — un appelant sans profil nommé est refusé.
- **Pourquoi c'est suspect.** La doctrine « l'appelant muet passe » appartient
  aux **cascades déclarées** des repositories (n°250 ⑥) ; ici c'est un **écran**
  et un fichier de paie, pas une cascade. Les deux boutons sortent le même
  argent chez le même comptable sous deux règles.
- **L'écran qui tranche.** S3 (droits) : ouvrir l'onglet Büro sous un profil
  qui n'a pas `lohn_export` et relever si le bouton `DATEV (Büro)` est présent
  et actif, puis le même relevé sur les quatre boutons du Lohn-Monat.

### CS-O4-06 · Reprendre une livraison PSA efface une position de coût sans corbeille ni Zuordnung
**Gravité pressentie : moyenne. Chapitre 4 (S020).**

- **Contrat.** S020.P02 : « Retour de livraison motivé : stock 10 et **dépense
  active annulée/contrepassée selon le parcours** ; nouvelle réception : stock
  15 et coût actif 20 EUR **une seule fois** ».
- **Source.** `psaLieferungStornieren` (`verwaltung/repository.js:3217`) retire
  la Kostenposition par un `filter` sec :
  `kostenPositionen: b.kostenId ? S.kostenPositionen.filter((k) => k.id !== b.kostenId) : …`
  (`:3236`). Pas de `kostenPapierkorb`, pas de `zuordnungVorher`, et **aucune
  purge de `state:statistik.zuordnungen[kostenId]`**.
- **La doctrine est écrite dix lignes plus haut, dans le même fichier.**
  `kostenLoeschen` (`:2892`) fait exactement l'inverse, et son pavé dit pourquoi
  (`:2879-2891`, ronde 7 du 04.09) : « deux écritures irréversibles pour un
  clic, sur une pièce qui porte un montant. La Kostenposition va désormais à la
  corbeille AVEC sa Zuordnung purgée gardée sous le bras (`zuordnungVorher`) ».
  `psaBestellungLoeschen` (`:3253`) a reçu la même leçon et garde `kostenVorher`
  (`:3288-3297`).
- **Pourquoi c'est suspect.** Le retour par `psaBestellungLiefern` recrée une
  Kostenposition avec un **id neuf** (`const kostenId = uid()`, `:3185`) : la
  décision du Statistiker qui classait l'ancienne est perdue, et une
  `zuordnungen[ancienId]` orpheline reste dans `state:statistik`. « Une seule
  fois » du contrat porte sur le **coût actif** ; la Zuordnung, elle, ne revient
  pas.
- **L'écran qui tranche.** S1 ou S4, chapitre 4 : livrer PSA-EX-01, faire
  classer le coût par le Statistiker, jouer `Lieferung zurücknehmen` avec motif,
  puis relire (a) le Papierkorb des coûts, (b) la Kosten-Zuordnung, (c) le stock
  et le coût actif après une nouvelle réception.

### CS-O4-07 · Supprimer une Bestellung livrée laisse la Zuordnung du Statistiker derrière
**Gravité pressentie : basse. Chapitre 4 (S020, S022).**

- **Source.** `psaBestellungLoeschen` (`verwaltung/repository.js:3253`) garde
  bien `kostenVorher` pour le retour (`:3288`), mais, comme la porte ci-dessus,
  ne touche pas à `state:statistik.zuordnungen[b.kostenId]`. Dans tout le
  fichier, `state:statistik` n'est lu/écrit **que** par `kostenLoeschen`
  (`:2901`, `:2927-2930`) et `kostenWiederherstellen` (`:2957-2961`).
- **L'écran qui tranche.** Le même relevé que CS-O4-06, branche « suppression »
  au lieu de « reprise de livraison ».

### CS-O4-08 · Le verrou « ligne à zéro euro » se tait quand on ne lui passe pas le mois
**Gravité pressentie : à décider. Chapitre 26 (S126, S130).**

- **Contrat.** S126.N01 : « **Mois sans données ne vaut pas paie nulle
  validée** ». S126.P03 : « Un mois sans données ou avec source non lue reste
  distingué d'une paie complète connue ». S130.P01 : « La ligne ne devient
  libérable qu'avec les conditions de son parcours remplies ».
- **Source.** `lohnRepository.freigeben` (`lohn/repository.js:563`) pose cinq
  questions. Les deux dernières se taisent sur une source absente, et le disent
  :
  - `ohneSatzSperre` (`:552-559`) — `if (!lohnRes) return null;` puis
    `if (!zeilen.length) return null;` ;
  - `dokumentSperre` (`:505-545`) — `catch (e) { … return null; }` quand le
    magasin des documents est illisible ; `if (!ma) return null;` pour une ligne
    orpheline.
  Le commentaire assume le choix : « Sans lui, la garde se tait (même prudence
  que `dokumentSperre` devant un magasin muet) ; l'écran, lui, l'a toujours ».
- **Pourquoi c'est suspect quand même.** La prudence est juste pour une
  **lecture** ; ici c'est le geste par lequel l'argent part. Un homme sans
  aucune ligne dans le mois, ou dont le mois n'a pas été lu, se laisse
  `freigegeben` par la porte. L'écran n'affiche pas de bouton pour un homme sans
  ligne — donc **seul l'écran peut dire si le chemin est réellement atteignable**.
- **L'écran qui tranche.** S4 : sur un mois où un salarié n'a rien (M04 hors
  période, ou un mois vide), le bouton `💶 Lohn freigeben` existe-t-il ? Et
  qu'affiche le Lohn-Monat pour un mois dont une source n'a pas répondu —
  « 0,00 € » ou « nicht gelesen » ?
- **Ce que je ne tranche pas.** Resserrer ce verrou **refuserait de l'argent**
  dans des cas qui passent aujourd'hui : c'est une décision de droit, donc
  `SOLL_TO_DECIDE` pour Wilfrid si l'écran montre l'écart. Les cinq verrous de
  mois gelés par sa décision ne bougent pas de mon fait.

### CS-O4-09 · Changer le type d'un document conserve le jugement de l'ancien
**Gravité pressentie : basse. Chapitre 3 (S013, S014).**

- **Contrat.** S013.P02 : « Type, dates, fichier et identité sont vérifiés ».
  S014.N02 : « Contrôler une pièce ne renouvelle ni sa date d'expiration ni les
  autres justificatifs ».
- **Source.** `dokumentSpeichern` (`verwaltung/repository.js:774`) fait périmer
  le contrôle quand le **fichier** ou l'**échéance** changent :
  `const pruefungVerfaellt = !!alt && !pruefungOeffentlich && (dateiGewechselt || ablaufGewechselt);`
  (`:841-842`, défaut S205-2 fermé). Mais `typId` et `mitarbeiterId` sont dans
  `felder` (`:780-785`) et ne font pas périmer le contrôle : un document
  re-typé — ou re-rattaché — arrive dans son nouveau dossier **déjà geprüft**,
  au nom du contrôleur de l'ancien.
- **L'écran qui tranche.** S1 ou S2, chapitre 3 : contrôler une pièce de M02 en
  `geprüft`, puis la ré-ouvrir et lui changer son `Dokumenttyp` sans recocher le
  contrôle. L'état de contrôle, l'auteur et la date survivent-ils au changement ?
- **Note de périmètre.** Si l'écran ne propose pas de changer le type d'une
  pièce existante, ce candidat meurt là : il ne compte pas.

---

## C. Ce que j'ai relu et trouvé **conforme** (pour que personne ne le refasse)

- **S011.N01** — « une demande de document est une **notification**, pas une
  demande structurée reliée » : `dokumentAnfordern`
  (`verwaltung/repository.js:1324-1355`) pose **une cloche et une trace**, rien
  d'autre — aucun objet « demande », aucun fichier attendu, aucun bouton de
  clôture. Id de cloche déterministe, et la demande identique mot pour mot ne
  réécrit pas une seconde ligne de Verlauf.
- **S011.N02** — « Annuler la confirmation ne produit ni notification ni
  écriture » : `if (!a || !a.ok) return;` avant tout geste
  (`verwaltung/components/VerwaltungBereich.jsx:195`), et de même dans la boîte
  du Datencenter (`DokumentPruefDialog.jsx:96`).
- **S012.N01 / S013.N01** — « déposer un Nachweis puis le reprendre dans le
  dossier typé sont deux actes distincts, la reprise est manuelle » : les
  `Nachweise` du salarié vivent dans `state:qualis`, les documents typés dans
  `state:verwaltung#maDokumente` ; **aucune porte de mon périmètre n'écrit l'un
  depuis l'autre.**
- **S016.N02 / S101.N01-N02** — « bearbeitet au Datencenter n'est pas geprüft du
  dossier » : le `Bearbeitungsstand` vit dans le sidecar `state:dateien_status`
  (`datencenter/repository.js:284-287`, qui **délègue** à
  `dateien/repository.js:128` — une seule autorité, n°250). Le `startStatus`
  déduit d'une source (`datencenter/logic.js:298`, `:357`, `:382`, `:478`,
  `:621`) n'est qu'un **défaut d'affichage** : l'overlay écrit gagne toujours
  (`logic.js:154`). Aucun chemin inverse (Datencenter → jugement du dossier).
- **S014.P01 / N02** — `dokumentPruefen` (`:1249`) ne touche jamais `ablaufAm` ;
  le motif est obligatoire pour `unklar`/`ungueltig` ; le même verdict re-signé
  ne refait ni horodatage, ni ligne, ni cloche.
- **S010.N01** — `dokumentTypLoeschen` (`:676`) refuse tant qu'un document actif
  porte le type, exige un motif, et passe par la corbeille (`:696-703`).
- **S019.N01** — « Datencenter commun n'ouvre pas par défaut les fichiers
  médicaux à tous » : le voile `sichtbareKategorien` / `nurSichtbareKategorien`
  (`datencenter/logic.js:892-903`) s'applique **aussi** à « Ganzes Haus »
  (n°468, 12.10.2026) ; l'ouverture médicale passe par `medizinischOeffnen`
  (`verwaltung/repository.js:1728`), qui trace l'accès.
- **S130.P02 (portes du Lohn-Monat)** — les cinq portes filtrent bien sur la
  Freigabe et refont leur « Summe » (`lohn/logic.js#freigabeAuswahl`,
  `#freigabeSumme`, `#freigabeVermerk`).
- **S131.P02** — « Un autre salarié ne reçoit pas cet accès par simple
  proximité de compte » : la porte étroite `meine_lohnabrechnungen()` ne prend
  aucun paramètre (`lohn/meineAbrechnungen.js:42-57`), et le repli filtre sur
  `maId` chez l'appelant.
- **Refus silencieux côté écran** — les deux gestes du Datencenter relisent la
  réponse de la porte et disent « Keine Berechtigung » au lieu de
  « gespeichert » (`DokumentPruefDialog.jsx:74`, `:104` ; défaut S103-3/4 fermé
  le 16.10).
- **Gate Sweep, état du jour** : `node scripts/v10/gardes/gate-sweep.mjs` →
  `{ portes: 673, gruen: 4206, rot: 0, ohne: 3197, ohneTor: 69 }`. Dans mon
  périmètre, les fichiers « qui écrivent sans porter de porte » sont des écrans
  (`BueroTab.jsx`, `LohnBereich.jsx`, `NachweisTab.jsx`,
  `KundenStammdaten.jsx`), `meineAbrechnungen.js` (lecture serveur) et
  `datencenter/vorschlagLauf.js` (passage composé, qui journalise).

---

## D. Les blancs que cette relecture nomme d'avance

Ils ne sont pas des écarts ; ils sont nommés ici pour que la mesure ne les lise
pas comme des verts, et ils partent dans `RUN/BLANCS.jsonl` dès qu'une instance
les rencontre.

| Blanc | Cause | Se ferme quand |
|---|---|---|
| Chapitre 26 entier (S126-S131) | le mois de paie FIN est du 02 au 06.11.2026, la clôture dès le 30.11 | `BLOCKED_CALENDAR` — date atteinte, ou refus prouvé |
| S012, S018, S021, S131 (vue salarié) | seule **S1** ouvre un compte `p-sim5-m0x` | S1 joue la demande déposée dans `RUN/DEMANDES-MA.jsonl` |
| CS-O4-02 / CS-O4-08 si confirmés | règle d'argent non tranchée par le contrat ni le Wortlaut | décision écrite de Wilfrid (`SOLL_TO_DECIDE`) |
| Les 56 oracles chiffrés | mesurés par **S4** | les écarts de montants arrivent par `RUN/ist/` |
