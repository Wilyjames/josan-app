# TRAIN 6 — inventaire des téléversements : ce qui s'ouvre au clic, et ce qui ne s'ouvre pas

> « tout ce qui est upload dans l app doit pouvoir etre visible etreouvrable..lorsquon
> clik dessus..par la dispo ou par le mitarbeiter » — le propriétaire, 23.10.2026

Cet inventaire est le premier livrable de l'exigence 2. Il dit **où j'ai regardé**,
ce que chaque point de téléversement dépose, et si le fichier déposé est
**cliquable et ouvrable** — côté Dispo **et** côté Mitarbeiter. Les points
laissés ouverts sont dits comme tels ; aucun n'est tu.

Arbre mesuré : `claude/train6-ln-pdf-ouvrable-5d3666`, posée sur
`origin/train5-compo` (`c76f70b69`). **Attention** : la branche ouverte pour ce
travail était coupée de `main`, qui est **9 671 commits derrière** la ligne
vivante et ne porte **ni vitest ni la serrure réseau**. Tout ce qui suit est
mesuré sur la ligne vivante, pas sur ce jumeau pauvre.

---

## 1. Où j'ai regardé

| ce que j'ai balayé | commande | résultat |
|---|---|---|
| tous les sélecteurs de fichier de l'app | `grep -rn 'type="file"' src` (hors `__tests__`) | **43** `input`, dans **23** fichiers |
| dont des imports de tableur / de JSON (rien n'est rangé sous `file:<id>`) | `accept=".xlsx"` / `accept="application/json"` | **4** |
| tous les lecteurs de binaires rangés | `grep -rln "getFile" src` (hors `__tests__`) | **23** fichiers, dont 21 écrans |
| tous les téléchargements muets | `grep -rn "downloadDataUrl(" src` (hors `__tests__`, hors `lib/files.js`) | **23** appels |
| la visionneuse existante | `src/components/DateiVorschau.jsx` | portail sur `document.body`, `<img>` pour les images, `<iframe>` sur un blob pour les PDF, panneau nommé + téléchargement pour le reste |
| les variantes locales du même geste | `DateiLink` (kraftstoff), `FotoThumb` (Baustellen-Postfach), `DokumentLink`/`UebergabeFoto`/`PruefFoto` (matériel), `ChatAnhang` (chat) | quatre écrans avaient déjà résolu le problème, chacun chez lui |
| le droit de LIRE un binaire, par rôle | `lib/storage.js` (`sGet` → `window.storage.get`) et `app_state_lesbar` dans `supabase/migrations/` | voir §4 |

---

## 2. Le défaut, nommé

La maison possède **déjà** la bonne visionneuse (`DateiVorschau`) et **onze**
écrans l'utilisent correctement. Le défaut n'est donc pas une pièce manquante :
c'est que **quatorze clics dont le libellé dit « ouvrir » appellent
`downloadDataUrl`**. Le fichier part dans le dossier des téléchargements, sans
un mot, et l'écran ne montre rien.

Trois exemples qui disent le mécanisme mieux qu'une explication :

* **`LnManagementView`** : le bouton porte `⬇ {tt("öffnen")}` — *öffnen*, ouvrir —
  et télécharge. Son ancre s'appelle `lnb-ouvrir-avant-decider`, et le
  commentaire juste au-dessus du code pose la règle : « un Nachweis de trois PDF
  n'est « lu » qu'une fois les trois ouverts — le juger sur la première page n'est
  pas le juger ». Le contrôleur doit donc **lire** avant d'accepter un
  Leistungsnachweis qui met une journée de travail en paiement. Il ne lisait rien :
  il téléchargeait.
* **`MeineAnfragen`** (côté Mitarbeiter) : le commentaire du code dit « chaque
  fichier du Belegs **s'ouvre d'un clic** ». Le clic téléchargeait.
* **`VerwaltungBereich`** : `🔓 Öffnen (protokolliert)` sur un document médical.
  L'ouverture est journalisée… et rien ne s'ouvre.

---

## 3. L'inventaire, point par point

Légende — **☀** le clic ouvre une vue · **⬇** le clic télécharge en silence ·
**—** aucun chemin de lecture sur ce côté.

### 3.1 Ce que ce train CORRIGE (le libellé disait « ouvrir », le code téléchargeait)

| # | écran (lecteur) | la pièce téléversée | déposée par | Dispo avant → après | Mitarbeiter avant → après |
|---|---|---|---|---|---|
| ① | `modules/ln/components/SakraLnBereich.jsx` | Leistungsnachweis | le Sakra | — | ⬇ → **☀** |
| ② | `modules/ln/components/LnManagementView.jsx` (`oeffnen`, ancre `lnb-ouvrir-avant-decider`, `⬇ öffnen`) | Leistungsnachweis | le Sakra | ⬇ → **☀** | — |
| ③ | `modules/ln/components/LnManagementView.jsx` (bloc `TANKBELEGE`) | Tankbeleg | le Mitarbeiter (Kraftstoff) | ⬇ → **☀** | — |
| ④ | `modules/ln/components/LnManagementView.jsx` (`Tankbeleg zuordnen`, `⬇ öffnen` ×2) | Tankbeleg | le Mitarbeiter | ⬇ → **☀** | — |
| ⑤ | `modules/fuhrpark/components/FuhrparkBereich.jsx` (`anhangOeffnen`) | pièce d'un véhicule / d'une panne | Dispo, Teamleiter | ⬇ → **☀** | — |
| ⑥ | `modules/kraftstoff/components/MeineAnfragen.jsx` (`📎 n`) | Beleg de carburant | le Mitarbeiter lui-même | — | ⬇ → **☀** |
| ⑦ | `modules/dokumentation/components/DokumentationBereich.jsx` (`archivOeffnen`) | PDF d'archive d'une Abteilung | Dispo | ⬇ → **☀** | — |
| ⑧ | `modules/verwaltung/components/VerwaltungBereich.jsx` (`formularOeffnen`, `📎 Formular`) | Urlaubsantrag rempli | le Mitarbeiter | ⬇ → **☀** | — |
| ⑨ | `modules/verwaltung/components/VerwaltungBereich.jsx` (`vorlageOeffnen`, `📎 <nom>`) | Vorlage officielle de l'Urlaubsantrag | la Verwaltung | ⬇ → **☀** | — |
| ⑩ | `modules/verwaltung/components/VerwaltungBereich.jsx` (`🔓 Öffnen (protokolliert)`) | document médical | la Verwaltung | ⬇ → **☀** | — |
| ⑪ | `legacy/App.jsx` · `Antraege` (`openAU`) | AU-Bescheinigung (arrêt maladie) | le Mitarbeiter | ⬇ → **☀** | — |
| ⑫ | `legacy/App.jsx` · `LNView` (`download`) | Leistungsnachweis | le Sakra | ⬇ → **☀** | — |
| ⑬ | `legacy/App.jsx` · `ZertPflege` (`ansehen`) | Nachweis de qualification | la Verwaltung | ⬇ → **☀** | — |
| ⑭ | `legacy/App.jsx` · `MaProfil` (`ansehen`) | Nachweis de qualification | la Verwaltung | — | ⬇ → **☀** |

### 3.2 Ce que ce train AJOUTE (le libellé était honnête, mais la pièce n'était pas *visible*)

Ces deux clics disaient bien « Herunterladen ». Ils ne mentaient pas — mais
« doit pouvoir etre **visible** » n'était pas tenu : le bulletin de paie ne
pouvait que sortir de l'app. Un **👁 ansehen** se pose **à côté** du
téléchargement, qui reste (convention de `LnNachweisListe`, déjà en place).

| # | écran | la pièce | Dispo | Mitarbeiter |
|---|---|---|---|---|
| ⑮ | `legacy/App.jsx` · `LohnView` | Lohnabrechnung | ⬇ seul → **☀ + ⬇** | — |
| ⑯ | `legacy/App.jsx` · `MaProfil` | Lohnabrechnung | — | ⬇ seul → **☀ + ⬇** |

### 3.3 Ce qui était DÉJÀ ouvrable (vérifié, rien à faire)

Onze écrans montent `DateiVorschau` correctement. Je les ai lus, pas supposés.

| écran | la pièce | côté |
|---|---|---|
| `modules/notifications/components/NotificationCenter.jsx` | pièce jointe d'une cloche | les deux |
| `modules/anschlaege/components/MaAnschlaege.jsx` | pièce d'une annonce | Mitarbeiter |
| `modules/anschlaege/components/SchwarzesBrett.jsx` | pièce d'une annonce | Dispo |
| `modules/antraege/components/SonstigeAntraegeBereich.jsx` | pièce d'un Sonstiger Antrag | Dispo |
| `modules/chat/components/MaChatSchichten.jsx` (`ChatAnhang`) | pièce d'un message | Mitarbeiter |
| `modules/dateien/components/BaustellenPostfach.jsx` (`FotoThumb`) | LN, Tagesbericht, photos de chantier | Dispo |
| `modules/material/components/MaterialMaBereich.jsx` (`DokumentLink`, `UebergabeFoto`) | photos de remise de matériel | Mitarbeiter |
| `modules/material/components/MaterialVerfolgung.jsx` (`PruefFoto`) | photos de contrôle | Dispo |
| `modules/ln/components/LnNachweisListe.jsx` | LN d'un dossier (`👁 ansehen` + `📥 herunterladen`) | les deux |
| `modules/ln/components/LnPostfach.jsx` | LN du Postfach (`<object>` en aperçu + `⬇ Herunterladen`) | Dispo |
| `modules/kraftstoff/components/DateiLink.jsx` → `LeitstandAnfragen`, `LeitstandBelege`, `LeitstandZuordnung`, `BerichtLeser`, `TeamleiterBereich` | Belege de carburant, rapports | Dispo, Teamleiter |

`DateiLink` ouvrait les images et les PDF, et **retombait sur un téléchargement
muet pour tout autre type**. Ce repli est retiré : `DateiVorschau` sait déjà
nommer un type qu'elle ne peut pas montrer, et offrir le téléchargement
**dans** son panneau. C'est un geste de moins, pas un geste de plus.

### 3.4 Les téléchargements qui RESTENT des téléchargements (volontairement)

Un bouton qui dit « herunterladen » **à côté** d'une vue, ou qui sort un
document pour l'imprimer et le signer, fait exactement ce qu'il annonce. Ils ne
sont pas un défaut, et ce train n'y touche pas.

* le `⬇ Herunterladen` **dans** le panneau de `DateiVorschau` ;
* `LnNachweisListe` : `📥 PDF herunterladen`, à côté de `👁 PDF ansehen` ;
* `LnPostfach` : `⬇ Herunterladen`, sous l'aperçu ;
* `DatencenterView` : `herunterladen` d'une pièce du Datencenter ;
* `legacy/App.jsx` · Verlauf du LN : `⬇ herunterladen` ;
* `legacy/App.jsx` · `📥 Offizielle Vorlage herunterladen` — le Mitarbeiter la
  **remplit à la main** puis la redépose : c'est un fichier à sortir de l'app,
  pas une pièce à regarder.

---

## 4. Le droit de LIRE, mesuré et non supposé

La demande de le propriétaire nomme les deux côtés. Un fichier ouvrable pour la Dispo
mais pas pour le Mitarbeiter ne la satisferait pas, et il ne suffit pas de le
supposer. Ce qui est **mesuré** :

1. **Un seul magasin, une seule porte.** Les binaires vivent sous
   `file:<id>` dans `app_state`, et les deux côtés les lisent par le **même**
   appel : `getFile(id)` → `sGet("file:"+id)` → `window.storage.get(key)`
   (`lib/storage.js`). Aucun filtre de rôle n'existe sur ce chemin ; `file:` n'y
   apparaît que pour être **exclu du miroir localStorage**
   (`SPIEGEL_AUS`, quota ~5 Mo) — ce qui ne touche pas le droit de lire.
2. **Côté serveur, la policy ne distingue pas non plus.** La lecture de
   `app_state` passe par `app_state_lesbar(key)` (dernière définition :
   `20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql`). Elle
   nomme quatre familles de clés — `state:lohnsaetze`, `state:lohnkosten`, les
   clés de paie, `state:personalakte` — puis rend `else true`. **`file:<id>`
   tombe dans le `else true`** : un compte connecté lit le binaire, quel que
   soit son profil.
3. **Conséquence, et c'est elle qui compte** : le droit n'a jamais été le
   verrou. Les quatorze clics de §3.1 ne manquaient pas d'une permission — il
   leur manquait une vue. Le correctif est donc entièrement à l'écran, et aucune
   migration n'est nécessaire.
4. **Ce que cela ne dit pas.** Que `file:<id>` soit lisible par tout compte
   connecté est, en soi, un sujet à part — le même `else true` que la migration
   de BUGS-947 a documenté sans l'armer, faute de pouvoir mesurer qui ouvre quel
   écran. Ce train **ne change rien** à ce droit : il ne l'élargit pas (les
   quatorze écrans lisaient déjà le binaire pour le télécharger) et il ne le
   restreint pas. **C'est un point laissé ouvert, et il appartient à le propriétaire.**

---

## 5. Points laissés ouverts

1. **Le droit de lecture sur `file:<id>`** — §4.4 ci-dessus. Aucun changement
   dans ce train.
2. ~~Les deux téléversements de Leistungsnachweis du LN-Management~~ —
   **TRANCHÉ par le propriétaire le 23.10** : « oui tout ce qui est LN uniquement en
   pdf ». `mgmt.lnSelbstHochladen` et le « Papier-Leistungsnachweis erfassen »
   du `LnPostfach` sont fermés eux aussi. **Ce que cela coûte, et il faut le
   savoir avant la pose** : un Nachweis papier arrivait par scanner ou par photo
   de téléphone, et l'image était le format naturel de ce geste. Désormais celui
   qui range un papier le **convertit en PDF d'abord**, et l'écran le dit.
3. **Les trente-neuf autres sélecteurs de fichier** (hors imports de tableur)
   déposent des photos et des justificatifs dont la lecture passe par l'un des
   écrans de §3.1 ou de §3.3. Aucun point de dépôt n'a été trouvé **sans**
   chemin de lecture ; si le propriétaire en connaît un, il manque à cet inventaire et
   je veux le nom de l'écran.
4. **Aucune mesure à l'écran réel.** Tout ce qui précède est mesuré par le code
   et par les bancs, pas par une course dans un navigateur sur le staging. Un
   banc d'écran (`ecran-kopie`) n'a pas été joué pour ce lot.

---

## 6. Les bancs

| banc | ce qu'il mesure | rouge d'abord | vert après |
|---|---|---|---|
| `src/modules/ln/__tests__/wortlaut-nur-pdf-der-sakra-lud-ein-umbenanntes-foto-hoch.test.js` | exigence 1 — le PDF exclusif aux quatre étages des **deux** chemins du Sakra, un JPEG renommé `.pdf` compris, et la porte du magasin jouée pour de vrai | 22 / 33 | 33 / 33 |
| `src/components/__tests__/wortlaut-ein-klick-der-oeffnet-lud-still-herunter.test.js` | exigence 2 — chacun des seize clics, nommé un par un, le repli muet de `DateiLink`, et le geste partagé joué pour de vrai sur un magasin réel | 18 / 28 | 28 / 28 |

Les deux rouges sont mesurés sur le dépôt INTACT, avec le banc dans son état
final — pas sur une version antérieure du banc. Preuves jointes dans ce
dossier : `exigence1-rouge-avant-correctif.txt`,
`exigence1-vert-apres-correctif.txt`, `exigence2-rouge-avant-correctif.txt`,
`exigence2-vert-apres-correctif.txt`, et `suite-complete-apres.txt`.

### Ce que les bancs refusent de dire

Le banc de l'exigence 2 nomme **les seize clics un par un**. Il ne dit **pas**
« plus aucun `downloadDataUrl` dans le dépôt », parce que ce serait faux et
qu'un lecteur futur le « corrigerait » en cassant un geste honnête : quatre
téléchargements annoncés subsistent dans `App.jsx` (les deux
`Herunterladen` du bulletin, le `⬇ herunterladen` du Verlauf, et la Vorlage
que l'homme remplit à la main), et son dernier bloc EXIGE qu'ils restent.

### La suite complète, et le compte des rouges

La suite entière a été jouée **sous la serrure réseau** (vérifiée avant la
course : `setup-netzsperre.mjs` est bien dans les `setupFiles`, et sa sentinelle
passe 5/5) : **2 920 fichiers, 37 891 clauses, 2 234 s**. Elle a rendu
**14 fichiers rouges**, et le travail utile a été de les trier, parce qu'un
rouge n'est à soi que si on le PROUVE.

| ce que le tri a donné | combien |
|---|---|
| rouges de la **base** | **6** |
| rouges **à moi**, les six réparées à la cause | **6** |
| clauses **instables**, symétriques des deux côtés (2 timeouts à 20 s pile, 3 non déterministes) | **5** |

6 + 6 + 5 = 17.

> **⚠ UN COMPTE FAUX, CORRIGÉ.** Une première version de ce document et le
> commit `51c62e913` annonçaient « 5 rouges de CHARGE ». **Deux de ces cinq
> étaient à moi** (`S145-S150` et `n303`) : je les avais rangées dans la charge
> parce qu'elles passaient à la reprise, en oubliant que c'est mon propre
> correctif de banc qui les avait rendues vertes entre les deux courses. La
> session de POSE du train 4 l'a relevé, et elle avait raison : un compte de
> rouges tranché par contrefactuel partiel est un **minorant**.
>
> **L'attribution des 17 clauses, une par une, avec la mesure des deux côtés :
> [LES-17-ROUGES-ATTRIBUES.md](LES-17-ROUGES-ATTRIBUES.md).** Elle contient
> aussi la clause qui m'a fait écrire une attribution fausse en chemin
> (`befunde-01` ③, qui bascule d'une passe à l'autre sur un arbre inchangé).

**LA MESURE QUI TRANCHE, et elle est jouée des DEUX côtés avec le même jeu de
fichiers et `--maxWorkers=1`** — une fois sur `c76f70b69` (la base, sans mon
lot), une fois avec :

```
base c76f70b69 : 6 rouges
avec ce lot    : 6 rouges
diff des noms de clauses : VIDE
```

Les six sont donc **les mêmes six, mot pour mot** :
`aucune-source-ne-porte-un-octet-de-commande` ④ (CRLF) ·
`design.klassen-existieren` · `lauf4/kontrollen` ① ·
`lauf4/leser-anker-poser` ⑳ · `lauf4/liens` ⑦ · `n486-der-waechter…` ⑨.

**AUCUN ROUGE NEUF.** Preuves : `suite-complete-apres.txt`,
`suite-les-14-apres-mon-lot.txt`, `suite-les-memes-fichiers-a-la-base.txt`,
`deux-bancs-verts-final.txt` (61/61). `npx vite build` : exit 0.

Un rouge préexistant mérite d'être nommé parce qu'il touche ce lot de près :
`lauf4/kontrollen` ① échouait déjà sur un décalage de
`FuhrparkBereich.jsx:996` contre 992. C'est pourquoi je n'ai **pas** lancé
l'outil de recalage de la maison : il aurait mêlangé ma dette à celle d'un
autre lot dans le même artefact.

### Hygiène de l'arbre

`src/legacy/App.jsx` est cité par **580 bancs**, et six d'entre eux lisent des
numéros de ligne. Les vingt gestes posés dans ce fichier — exigences 1 et 2
réunies — **remplacent** des lignes, aucun n'en insère : **22 593 lignes
avant, 22 593 après**, vérifié par un garde dans le script de pose.

Le `lint` du dépôt compte **37 erreurs préexistantes** (dont
`VerwaltungBereich.jsx` « weg », mesurée aussi sur la version de HEAD) : la
liste est **identique avant et après**, aucune n'est de ce lot.
