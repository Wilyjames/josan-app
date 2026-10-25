# SIM5 · S2 — LA MOITIÉ « APRÈS » DE L'A/B DE COMPORTEMENT DU TRAIN 24

Branche `sim5-ab-train24-s2`, depuis `5037cec25` (le train 24 lui-même).
Mesure d'écran réelle sur **le staging seul**, 25.10.2026, 12 h 25 – 13 h 05 UTC.
Comptes : `p-rolle-lohn` et `p-rolle-qm` — les deux du périmètre S2
(`PERIMETRES-SIM5.md`), jamais un autre, jamais une seconde.

---

## ① LE VERDICT, EN TÊTE

| ce qu'il fallait prouver | verdict | sur quoi |
|---|---|---|
| **`azk_korrektur_gesetzt` porte `💬` au Verlauf** | **PASS** | 1 ligne provoquée, 1 avec `💬` |
| **`azk_korrektur_gesetzt` remplit « Grund » au CSV** | **PASS** | colonne 7, motif entier |
| **`azk_korrektur_zurueckgenommen` porte `💬`** | **PASS** | 1 ligne provoquée, 1 avec `💬` |
| **`azk_korrektur_zurueckgenommen` remplit « Grund »** | **PASS** | colonne 7, motif entier |
| `lohn_sonderfall_gesetzt` | **BLOCKED_ENV** | la porte n'existe pas : aucune journée d'Einsatz ≥ 22.10.2026 |
| `lohn_sonderfall_aufgehoben` | **BLOCKED_ENV** | idem — et le geste de pose est son prérequis |
| témoin `azk_korrektur` inchangé | **NON RÉPONDU** | absent de la fenêtre lisible ; voir ⑥ |

**Le correctif du train 24 tient sur la moitié des portes qu'il touche, et
cette moitié est prouvée par le comportement, pas par le paquet.** Les deux
autres portes ne sont pas démenties : elles ne sont pas jouables aujourd'hui,
et la cause est un objet du monde qui manque, nommé en ⑤.

**La production n'est pas à moi** (interdite à tout lot). La moitié « après »
en production revient à Wilfrid ; rien de ce rendu ne la couvre.

---

## ② GARDE DE BLOC — ET ELLE REMONTE LA CHAÎNE

Un HTTP 200 sur un HTML de 6 031 octets ne prouve rien : l'enveloppe est
servie par le bord même quand les morceaux derrière elle datent d'hier. La
garde (`scripts/sim5/s2-ab-train24-garde.mjs`) lit donc le nom du morceau de
tête **dans le HTML**, puis les morceaux que celui-ci **nomme dans son propre
texte**, de proche en proche — aucune adresse écrite d'avance. Chaque maillon
rend son octetage et son md5, au **début et à la fin** de chaque passe.

| rôle | nom | octets | md5 |
|---|---|---|---|
| html | — | 6 032 | `4acdb73929a852cd23a3924c1237378e` |
| tête | `index-D4ndsxHK.js` | 2 069 576 | `015df96e1a12de2d1a4a1969c27aa8fb` |
| App | `App-DD-hLah1.js` | 2 408 831 | `ae159873825f09de49b78d4639a4a702` |
| DiagnoseView | `DiagnoseView-CpFAUBxA.js` | 4 184 691 | `f67d20f8d799d4466de1a6e47c7f23c3` |
| voisin | `sonderfall-BANWt52f.js` | 2 163 | `b4d36e5cc59eb703bcf24efb0750ceb0` |

Le md5 de la tête est bien celui que le paquet du train 24 annonce.
**Les six passes sont homogènes** : mêmes maillons au début et à la fin,
`index-D4ndsxHK` à l'écran à l'ouverture comme à la fermeture. Aucune passe
mixte, aucune à jeter.

---

## ③ UN RÉSULTAT QUE LE BRIEF N'ATTENDAIT PAS : LA COLONNE SURVIT

Le brief pose que « les 4 lignes ajoutées sont `grund: <variable>` : aucun
littéral neuf ne survit à la minification ». **C'est vrai des VALEURS, faux
de la COLONNE.** Le NOM de la propriété survit, et les cinq écrivains se
lisent en clair dans les morceaux servis :

| morceau servi | code d'action | appels lus | avec colonne `grund` |
|---|---|---|---|
| `App-DD-hLah1.js` | `azk_korrektur_gesetzt` | 1 | **1** |
| `App-DD-hLah1.js` | `azk_korrektur_zurueckgenommen` | 1 | **1** |
| `App-DD-hLah1.js` | `azk_korrektur` *(témoin)* | 1 | **1** |
| `sonderfall-BANWt52f.js` | `lohn_sonderfall_gesetzt` | 1 | **1** |
| `sonderfall-BANWt52f.js` | `lohn_sonderfall_aufgehoben` | 1 | **1** |

Extrait du morceau servi, tel quel :

```
aktion:`azk_korrektur_gesetzt`,akteur:f.akteur,ref:{maId:f.maId,monat:s},
vorher:null,nachher:`${C$(c)} — ${f.grund}`,grund:f.grund,details:{…}
```

**Et les deux écrivains Sonderfall ne vivent ni dans la tête ni dans `App-*`** :
ils sont dans un morceau chargé à la demande, `sonderfall-*`, 2 163 octets.
Une recherche qui se serait arrêtée à `index-*` aurait conclu à leur absence.

**Cela ne ferme rien** (CONSIGNES §5 : `STATIC` ne ferme jamais une étape
d'écran). Cela dit seulement ce que la mesure de comportement doit prouver,
et dans quel morceau chaque écrivain vit.

---

## ④ LES DEUX GESTES AZK — PROVOQUÉS, PUIS RELUS

### Ce qui a été fait, et pourquoi ça ne laisse rien derrière

Sous `p-rolle-lohn`, `/lohnauto` → onglet « Nachweis » → **Alice Muster**
(salariée du jeu), mois **2026-11** :

1. **`azk_korrektur_gesetzt`** — une ligne de correction **+0,5 h**, motif
   renseigné. L'écran : `AZK-Korrektur gebucht ✓`. La ligne paraît au panneau
   en **2 s**.
2. **`azk_korrektur_zurueckgenommen`** — la même ligne reprise par le bouton
   `⎌`, motif donné dans la boîte de la maison (`frage()`, jamais un prompt).
   L'écran : `AZK-Korrektur zurückgenommen ✓`, statut « zurückgenommen » en
   **4,1 s**.

**Le solde du compte-temps revient exactement où il était** : la reprise
annule la correction au solde. La LIGNE reste, marquée — c'est la doctrine
append-only du magasin (`azk.js`, « une reprise ne retire RIEN »), pas un
résidu de ma mesure. Les deux motifs disent en toutes lettres ce qu'ils sont ;
un journal d'argent n'a pas à porter une mesure déguisée.

### Ce que le Verlauf rend — compté EN ÉGALITÉ EXACTE

`azk_korrektur` est un **préfixe** de deux des codes corrigés : une
comparaison lâche aurait fait « bouger » le témoin pour la seule raison que
ses voisins ont changé. Tout se compte donc sur `data-wert` de
`[data-anker='verlauf-zeile']`, **à l'identique**, jamais par sous-chaîne et
jamais par la recherche de l'écran (qui, elle, cherche dans Aktion, Grund et
Bezug à la fois).

| code | lignes | avec `💬` |
|---|---|---|
| `azk_korrektur_gesetzt` | 1 | **1** |
| `azk_korrektur_zurueckgenommen` | 1 | **1** |

### Ce que le CSV rend — colonne 7, « Grund »

En-tête servi, mot pour mot :

```
"Zeitpunkt";"Bereich";"Aktion";"Person";"Rolle";"Vorher";"Nachher";"Grund";"Bezug";"Richtigstellung"
```

« Grund » est bien en **colonne 7** (`VERLAUF_CSV_KOPF`, `csv.js:37-38`), et
les deux lignes la remplissent :

| libellé CSV | lignes | avec Grund |
|---|---|---|
| `AZK-Korrektur gebucht` | 1 | **1** |
| `AZK-Korrektur zurückgenommen` | 1 | **1** |

Le fichier porte sa mention d'extrait : `teilweise — 2 von 644 Einträgen`.

**Preuves** : `evidence/S2-AB-TRAIN24/VERLAUF-LOHN.csv` (deux lignes, les
miennes — aucune personne réelle), les captures d'ÉLÉMENT
`VERLAUF-ZEILE-azk_korrektur_gesetzt.png`,
`VERLAUF-ZEILE-azk_korrektur_zurueckgenommen.png` et
`AZK-PANEL-NACH-DEN-ZWEI-GESTEN.png`. Aucune capture de page : l'écran nomme
des personnes réelles (CONSIGNES §7).

---

## ⑤ CE QUI N'A PAS PU SE JOUER, ET POURQUOI — TROIS REFUS NOMMÉS

Aucun de ces trois n'est le correctif du train 24. Chacun est cité dans les
mots de l'app, pas dans les miens.

### a. Octobre est clos — et il ne se rouvre pas

Première tentative, sur le mois affiché par défaut (Oktober 2026) :

> **« Der Monat 2026-10 ist geschlossen. Monat wieder öffnen »** *(toast `err`)*

C'est `azk.js#monatZu` (`abschlussRepository.istGeschlossen`), et c'est un
refus **juste**. Je n'ai rien rouvert : rouvrir un mois pour faire passer une
mesure est exactement le geste que les consignes interdisent — et la décision
du 22.10 14 h 45 (point 2) le dit déjà, « Octobre RESTE clos […] novembre
n'est pas clos ». La mesure s'est donc jouée sur **2026-11**, le mois ouvert,
celui de la KW45 que la campagne joue.

### b. La porte Sonderfall n'existe pas aujourd'hui

Zéro bouton `lohn-monat-sonderfall` (`App.jsx:16930`) pour **les cinq
salariés du jeu**, sur les **trois mois offerts** (2026-09, 2026-10, 2026-11).
La cause est citée par l'app :

> **« In diesem Monat keine Einsätze für Alice Muster. »** *(idem pour les quatre autres)*

Le bouton n'existe que sur une journée d'Einsatz au ou après le **22.10.2026**
(`MINDEST_PFLICHT_AB`, `lohn.js:1281`). Les cinq ne portent, sur ces mois, que
des semaines d'**absence payée** au Wochen-Verlauf. **BLANC NOMMÉ** : objet du
monde pas encore créé. Je ne sème pas — ce n'est ni mon périmètre ni mon droit,
et fabriquer un Einsatz pour faire passer une mesure est interdit.

La demande est déposée dans `DEMANDES-MA.jsonl` à l'intention de S1, le semeur
du monde. Elle ne demande rien de neuf : les Einsätze de la KW45
(02-06.11.2026) sont déjà au plan de la campagne (CONSIGNES l. 705).

> À noter pour qui reprendra : même si la journée existait en octobre,
> `sonderfall.js#monatZu` opposerait le même mois clos qu'en (a). La porte ne
> se jouera que sur **novembre**.

### c. L'écrivain ne relit pas le journal qu'il écrit

`/verlauf` est **refusé** à `p-rolle-lohn` :

> **« Diese Ansicht ist für dein Profil nicht freigegeben (Lohnbuchhaltung) »**

`roles.js:354` le confirme : la paie a `lohnauto`, `lohn`, `lohnmonat`,
`loehne` — pas `verlauf` ; et le repli « les domaines qui sont les siens »
(`App.jsx:3846`) ne couvre que `verwaltung`. **Ce n'est pas un défaut**, c'est
le découpage des droits. Mais il coupe l'A/B en deux, et il faut le dire
plutôt que de le contourner en silence.

La relecture est donc passée par **`p-rolle-qm`** — l'autre compte de mon
périmètre, à qui `roles.js:546` donne `verlauf`. **Un compte = une session** :
les deux passes ne se sont jamais chevauchées. Et c'est exactement le compte
et l'écran par lesquels le lot QM a mesuré le « avant » : les deux moitiés se
comparent sans conversion.

---

## ⑥ LE TÉMOIN NÉGATIF — ET POURQUOI JE NE LE DÉCLARE PAS VERT

`azk_korrektur` (sans suffixe), émis par `NachweisTab.jsx:168-174`, passait
**déjà** son `grund` avant la pose. Je ne l'ai pas provoqué : c'est la règle.

**Il ne paraît pas dans la fenêtre que j'ai pu lire** — 0 ligne. Et zéro, ici,
ne veut PAS dire « le témoin a disparu » : la fenêtre vive du Verlauf portait
**644 entrées tous domaines**, dont **2** pour `lohn` — les miennes. Le lot QM,
lui, en voyait 150 pour `lohn` à 11 h 38. Les deux lectures sont justes et ne
disent pas la même chose : la fenêtre vive se vide dans l'archive, et l'archive
ne se CHARGE qu'au clic (`VerlaufView.jsx:288`).

**Verdict honnête : NON RÉPONDU.** Le relevé de 11 h 38 (`azk_korrektur` 2/2
avec `💬`) n'est pas contredit, et je n'ai rien fait qui puisse l'avoir touché.
Mais je n'ai pas relu le témoin après la pose, et je ne l'écris donc pas vert.

---

## ⑦ CE QUE LE BRIEF DIT DU « AVANT », ET CE QUE LE RELEVÉ DIT

Le brief pose : « le lot QM l'a mesuré (bloc 6) — les quatre codes **sans**
`💬`, et `azk_korrektur` **avec** ». **Le relevé du lot QM dit autre chose**, et
il faut le rétablir parce que l'A/B en dépend.

`evidence/LOT-QM-TRAIN3/RELEVE-BLOC6-DOMAINES.json`, domaine `lohn`, build
`BpVJWF4F`, bloc homogène :

| code | ce que le relevé QM porte |
|---|---|
| `azk_korrektur` | 2 lignes, **2 avec `💬`** |
| `azk_korrektur_gesetzt` | **absent de la fenêtre** |
| `azk_korrektur_zurueckgenommen` | **absent de la fenêtre** |
| `lohn_sonderfall_gesetzt` | **absent de la fenêtre** |
| `lohn_sonderfall_aufgehoben` | **absent de la fenêtre** |

Le lot QM l'écrit lui-même, et dans le sens qui le dessert : « *les quatre
autres codes n'existent pas n'est toujours pas établi* » — sa fenêtre `lohn`
touchait le plafond de 150 avec 38 codes distincts.

**Conséquence, et elle compte : le « avant » des quatre codes n'existe pas
comme mesure.** Il n'y a pas de « sans `💬` » à comparer. Ce que ma moitié
prouve est donc une **existence** : après la pose, les deux gestes provoqués
portent leur motif à l'écran ET à l'export. Ce qui rend cette existence
concluante plutôt que banale, c'est le témoin du lot QM : `azk_korrektur`
portait son `💬` sur le build d'**avant**, donc le rendu `{e.grund && …}`
fonctionnait déjà — une colonne vide avant la pose aurait été une vraie
absence, pas un rendu cassé. Le « avant » tient sur la source (les quatre
`grund:` ajoutés le 25.10 à 11 h 17, commit `9cbed66b5`) et sur ce témoin,
pas sur un relevé d'écran des quatre codes.

---

## ⑧ CE QUE J'AI RATÉ EN CHEMIN, ET CE QUE ÇA A COÛTÉ

Quatre fautes d'instrument, toutes trouvées par la mesure et corrigées — elles
sont dans les scripts, en commentaire, à l'endroit où elles ont eu lieu.

1. **Le mauvais panneau.** Ma première sonde visait « le `.ln-panel` dont le
   titre contient AZK ». Deux panneaux en portent un : elle rendait le
   **tableau du solde** (7 lignes) au lieu du panneau de la correction. Mon
   premier relevé annonçait donc « 7 lignes de correction » là où il y en avait
   **zéro**. Le panneau se vise désormais par le bouton qu'il PORTE.
2. **Le toast lu trop tard.** Première passe : « aucune ligne après 181,5 s ·
   refus : null ». Le refus avait pourtant été dit — le toast s'était effacé
   bien avant que je l'interroge. Un toast ne s'interroge pas après coup, il
   s'OBSERVE : un `MutationObserver` posé avant le geste le collecte avec son
   `data-typ`. **Un témoin avait pourtant survécu, et je l'avais sous les yeux
   sans le lire** : le bouton « Korrektur buchen » était resté ACTIF, donc
   `buchen` n'avait jamais atteint son chemin de succès.
3. **Un fait qui était déjà vrai.** Pour le dépliage de l'archive j'avais pris
   « plus de 2 lignes à l'écran » comme signe — le filtre n'était pas encore
   posé, l'écran en portait 644, et le relevé a dit « déplié en 0 s » sans rien
   prouver. Un fait qui est vrai avant le geste n'est pas un fait.
4. **Un séparateur deviné.** Mon découpeur CSV acceptait la virgule « au cas
   où ». `csv.js:174` écrit `;`, et `esc` met toutes les cellules entre
   guillemets — rien ne cassait aujourd'hui, mais le jour où une cellule
   sortirait nue, une virgule de motif aurait décalé la ligne d'une colonne et
   « Grund » lue en 7 n'aurait plus été la sienne.

Et une faute de mot : mon script disait « la porte a changé » quand le bouton
du filtre manquait. La porte n'avait pas changé — c'est le **droit** qui
manquait à ce compte.

---

## ⑨ CE QUE J'AI TOUCHÉ, ET CE QUE JE N'AI PAS TOUCHÉ

- **Staging seul.** `basisPruefen` (`anmelden.mjs:60`) refuse par construction
  toute adresse que l'app brancherait ailleurs que sur staging. La production
  n'a reçu aucune requête.
- **Deux comptes, les miens** : `p-rolle-lohn`, `p-rolle-qm`. Jamais un autre,
  jamais en parallèle. Le mot de passe vient de `JOSAN_V10_KAMPAGNE_PASSWORT`
  par `geheimnisLesen` ; il n'est jamais affiché, jamais en argument, jamais
  dans un `page.evaluate`.
- **Deux écritures réelles, qui se neutralisent** : une correction AZK posée
  puis reprise sur Alice Muster, 2026-11. Aucun rôle, aucune affectation,
  aucune donnée de personnel, aucun mois rouvert, aucun Einsatz créé.
- **Les requêtes d'écriture sont observées, pas arrêtées** — `netz.mjs` le dit
  lui-même : « cette garde ne vit QU'À BLANC ; au jeu réel, les gestes doivent
  écrire ». Méthode, chemin, statut ; jamais un en-tête, jamais un jeton.
- **Aucune capture de page.** Trois captures d'ÉLÉMENT, chacune ne montrant que
  la salariée du jeu et l'acteur `Lohnbüro / Lohnbuchhaltung`.
- Le CSV poussé ne porte que **mes deux lignes**. L'export avec archive, qui
  nomme des personnes réelles, n'est PAS versé au dépôt : seuls ses comptes le
  sont.

**Tout compte de rouges est un MINORANT.**

---

## ⑩ INSTRUMENTS ET PREUVES

| fichier | ce qu'il fait |
|---|---|
| `scripts/sim5/s2-ab-train24-garde.mjs` | la garde de bloc, qui remonte la chaîne sans supposer aucun nom |
| `scripts/sim5/s2-ab-train24-erkunden.mjs` | reconnaissance des deux portes, sans aucun geste d'écriture |
| `scripts/sim5/s2-ab-train24-diag.mjs` | diagnostic : le bon panneau AZK, le détail du mois, le vide cité |
| `scripts/sim5/s2-ab-train24-sfsuche.mjs` | tous les mois × les cinq salariés : où le Sonderfall serait jouable |
| `scripts/sim5/s2-ab-train24-gesten.mjs` | les gestes, les toasts, les mois essayés, les écritures observées |
| `scripts/sim5/s2-ab-train24-lesen.mjs` | la relecture du Verlauf et du CSV, par QM |

Relevés sous `evidence/S2-AB-TRAIN24/` : `CHAINE-STAGING.json`,
`RELEVE-00-RECONNAISSANCE.json`, `RELEVE-01-DIAGNOSTIC.json`,
`RELEVE-01b-SONDERFALL-SUCHE.json`, `RELEVE-02a-GESTEN-PASSE1-ROUGE.json`,
`RELEVE-02b-GESTEN-MONAT-GESCHLOSSEN.json`,
`RELEVE-02c-GESTEN-NOVEMBER-OK.json`, `RELEVE-03-RELECTURE.json`,
`RELEVE-04-RELECTURE-MIT-ARCHIV.json`, `VERLAUF-LOHN.csv`, et les trois PNG.

Les trois relevés `02a/02b/02c` sont gardés **tels quels**, le rouge compris :
une passe qui a échoué doit se lire comme une passe qui a échoué.

---

## ⑪ CE QUI RESTE À FAIRE, ET PAR QUI

1. **S1 (semeur du monde)** — semer les Einsätze de la KW45 (02-06.11.2026)
   pour au moins un des cinq salariés du jeu. Demande déposée dans
   `DEMANDES-MA.jsonl`. Sans cela, `lohn_sonderfall_gesetzt` et
   `lohn_sonderfall_aufgehoben` restent `BLOCKED_ENV`.
2. **S2 (moi), dès que (1) est posé** — rejouer les gestes 3 et 4 sur
   **novembre**, relire par QM, fermer les deux dernières cases.
3. **Le témoin `azk_korrektur`** — à relire une fois l'archive effectivement
   dépliée, pour passer de NON RÉPONDU à un verdict.
4. **Wilfrid** — la moitié « après » **en production**. Elle ne m'appartient
   pas et je ne l'ai pas jouée.
