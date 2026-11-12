# RÉSULTATS D'EXÉCUTION — un scénario par entrée

Format imposé (Wortlaut 09.08) : **scénario · SOLL · IST · erreur · correction ·
méthode navigateur**. Plateforme : **production** `josan-cockpit.de`, objets
`FINALTEST-…`. Aucun scénario n'est quitté sur un défaut connu.

⚠ **L'app contient environ 65 vrais salariés.** Rien de ce test ne les touche :
tout objet créé porte le préfixe `FINALTEST-`.

---

## Univers monté (préalable, par les écrans normaux — §3)

| Objet | Créé par | Vérifié |
|---|---|---|
| Semaine **KW 33** (10.08–16.08.2026) | `Wochenplan` → *Woche anlegen*, date 10.08.2026 | l'en-tête affiche `KW 33 · 10.08-16.08.26` |
| `FINALTEST-MA-01/02/03` | `Stammdaten` → *+ Mitarbeiter*, puis renommage | **présents après rechargement** — persistance réelle, pas un champ à l'écran |
| `FINALTEST-BAU-001` | `Wochenplan` → tuile *+ BAUSTELLE* du lundi 10.08 | idem |

Le 10.08.2026 est bien un **lundi** (vérifié avant saisie) — la semaine
commence donc le jour de la Schicht de `U-001`.

---

## S-001 — L'Einsatzleitung planifie la nuit du 10.08 · chaîne `U-001` · **PASS**

### Scénario

L'Einsatzleitung ouvre le Wochenplan de la semaine du 10.08, crée
`FINALTEST-BAU-001` sur le lundi, pose l'horaire **20:00–05:00**, y met
`FINALTEST-MA-01`, `-MA-02`, `-MA-03`, et attribue la fonction **Sakra** à
MA-02.

### SOLL

| # | Attendu | Origine |
|---|---|---|
| 1 | Les trois reçoivent la mission | §4 du cahier |
| 2 | MA-02 la reçoit **avec le rôle Sakra** | §4 |
| 3 | Les trois noms sont **non confirmés** | §4 |
| 4 | **Le besoin LN existe** | §4 |
| 5 | Lohn ne compte **aucune** heure | §4, « Vérifications automatiques » |
| 6 | Heures nettes justes pour 20:00–05:00 | règle de pause paramétrée |
| 7 | Niveau de relance = `prioritaer` entre 24 h et 48 h du départ | `versionierung.js:95` |

### IST — mesuré

| # | Mesuré | Verdict |
|---|---|---|
| 1 | Trois lignes d'équipe portent les trois noms | ✅ |
| 2 | Le select de MA-02 vaut `150 SA` — `isSakraFn` reconnaît les codes **150** et **175** (`lohn.js:102`) — et la puce **⭐** apparaît | ✅ |
| 3 | En-tête du Wochenplan : **`0/3 bestätigt`**. Chaque nom porte la classe `bst-nm-rot` et l'infobulle **« nicht bestätigt »** | ✅ |
| 4 | Badge du menu : **`Leistungsnachweise 1`** | ✅ |
| 5 | En-tête : **`0:00 h`** confirmées ; `Durchführung` sans compteur | ✅ |
| 6 | **`Σ 8:15 H/W`** par personne et **`24:45 h geplant`** au total. 20:00→05:00 = 9 h brutes − 45 min de pause (règle « ab 9h→45 ») = **8 h 15**, ×3 = **24 h 45** | ✅ |
| 7 | Board `Bestätigungen` : **« NOCH 31 H BIS ZUM START »** sur les trois. 31 h ∈ ]24 ; 48] → `prioritaer`, dont le texte est exactement `noch ${h} h bis zum Start` | ✅ |

### Erreur

**Aucune.** Les sept niveaux sont tenus.

### Deux fausses pistes écartées — elles auraient fait deux faux rapports

1. **Le nom en rouge.** Il pouvait signifier « nicht planbar » (salarié neuf,
   sans permis ni certificat) — ce qui aurait été un tout autre scénario.
   Vérifié à la source : `class="bst-nm-rot"`, `title="nicht bestätigt"`.
   C'est le SOLL n° 3, pas un blocage.
2. **`relanceStufe` semblait dormante.** Le board affiche « Stufe 1 », qui vient
   d'une **autre** échelle (`stufeFuer`, `rueck.js:33` — le nombre de relances
   envoyées). J'ai failli conclure que l'échelle du §3.4 n'était pas branchée.
   Elle l'est : `UnbestaetigtBoard.jsx:223` appelle `relanceStufe` et rend son
   texte — « NOCH 31 H BIS ZUM START » **est** le libellé du niveau `prioritaer`.
   Les deux échelles cohabitent volontairement : l'une compte les rappels,
   l'autre lit le temps restant.

### Correction

Sans objet — rien à corriger.

**Reste ouvert, sans gravité :** `RELANCE_WORT` (« Erinnerung », « dringende
Erinnerung », « Einsatzleiter alarmieren »…) est calculé et **jamais affiché** :
l'écran ne montre que `rel.text` et la couleur du niveau. La distinction reste
lisible — chaque niveau a un texte différent — donc ce n'est pas un défaut
d'usage, seulement un libellé court inutilisé. Noté, pas corrigé.

### Méthode navigateur

1. `Wochenplan` → *+ Woche* → champ date = `2026-08-10` → *Woche anlegen*.
2. Tuile *+ BAUSTELLE* du **lundi 10** → champ `Baustellen-Name` = `FINALTEST-BAU-001`.
3. Champ horaire du lundi : triple-clic pour tout sélectionner, saisie `20:00-05:00`.
4. *+ Mitarbeiter* ×3, chaque champ `Name …` rempli au clavier.
5. Fonction de la 2ᵉ ligne portée à `150 SA` par le sélecteur.
6. *Zuklappen*, puis **rechargement complet de la page** — c'est le rechargement
   qui distingue « saisi » de « enregistré ».
7. Lectures : en-tête du Wochenplan (`0/3 bestätigt · 0:00 h`, `24:45 h geplant`),
   badges du menu (`Bestätigungen 3`, `Leistungsnachweise 1`), board
   `Bestätigungen` (chip du temps restant), et inspection des classes/infobulles
   des champs de nom.

**Précaution d'outillage :** les coordonnées de clic sont en espace *capture*
(800 px), pas en espace navigateur (651 px ici) ; toute position passe par la
conversion `cap = viewport × 800/innerWidth`. Un clic mal converti est tombé une
fois dans le champ « nom » d'un vrai salarié — **rien n'y a été saisi**, vérifié
après coup.

---

## S-003 — Un refus **sans** motif · chaîne `U-001` · **PASS**

### Scénario
`FINALTEST-MA-03` ouvre sa mission du 10.08 et tente de la refuser sans rien écrire.

### SOLL
Impossible — règle posée le 09.08 : un refus place aussitôt la relance au niveau
`ersatz`, l'Einsatzleitung doit remplacer et sans motif elle ne sait pas quoi
chercher. « Noch unsicher » doit rester ouvert : c'est la sortie de celui qui hésite.

### IST
Champ **`Grund (Pflicht)`** ; bouton « ✕ Ablehnen » **grisé** ; phrase sous le
bouton : *« Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen.
Unsicher? → „Noch unsicher". »* ; « ⏳ Noch unsicher » **actif**. Clic sur le
bouton grisé : **aucun effet**, la Schicht reste `· offen`. Dès la saisie du
motif, le bouton s'active et la phrase disparaît.

### Erreur / Correction
Aucune — la correction du matin (`ablehnungGrundFehler`) est en service.

---

## S-002 — Deux confirmations et un refus motivé · chaîne `U-001` · **PASS après deux corrections**

### Scénario
MA-01 confirme. MA-02 (Sakra) confirme. MA-03 refuse la seule Schicht du 10.08
avec le motif `Privater Termin.`

### IST côté Mitarbeiter
| Mesure | Résultat |
|---|---|
| MA-01 | `✓ bestätigt` · compteur **`0:00 h` → `8:15 h`** · bandeau « ✓ Plan bestätigt · danke » |
| MA-02 | voit **« ⭐ Du bist Sakra dieser Schicht (150 SA) »** — le Sakra sait qu'il l'est ; ligne **`LN: fehlt · hochladen`** présente chez lui seul ; puis `✓ bestätigt`, `8:15 h` |
| MA-03 | `✕ abgelehnt` avec le motif *„Privater Termin."* affiché ; barre : **« ✕ 1 abgelehnt — Einsatzleitung ist informiert »** |

### DÉFAUT 1 — la barre du bas niait la mission affichée au-dessus · **corrigé**

**IST initial :** chez MA-02 non confirmé, la barre du bas affichait
**« Diese Woche keine Einsätze »** — alors que sa mission était à l'écran,
juste au-dessus, en attente de sa réponse.

**Cause :** une Schicht pas encore confirmée porte `zaehlt:false` — c'est la
porte de confirmation (`woche.js:215`), pas une absence. La barre
(`App.jsx:6207`) ne testait que `zaehlt`. Partout ailleurs dans `woche.js`
l'idiome est `zaehlt || unbestaetigt` (l. 232, 279, 295, 319), et
`SchichtBestaetigung.jsx:25` avait **déjà** été corrigé pour ce même piège.

**Ce que ça coûtait, pire que l'affichage :** la branche suivante est le bouton
**« Wochenplan bestätigen (n) »**. En sortant sur « keine Einsätze » dès que rien
n'était confirmé, la barre escamotait ce bouton *précisément* dans le seul état
où il sert. La confirmation groupée était injoignable pour qui n'avait encore
rien confirmé.

**Correction :** `if(!eins.some(e=>e.wirk.zaehlt||e.unbestaetigt))`.
**Banc :** « une semaine dont la seule Schicht est non confirmée n'est pas une
semaine vide » (`tor.test.js`).
**Vérifié en production :** la barre de MA-03 affiche **« Wochenplan bestätigen (1) »**.

### DÉFAUT 2 — le refus disparaissait du seul écran fait pour le voir · **corrigé**

**IST initial :** après le refus de MA-03, le board de l'Einsatzleitung affichait
**« WER HAT NICHT BESTÄTIGT (0) — ✓ Alle eingeplanten Mitarbeiter haben ihre
Woche bestätigt. »** Deux écrans se contredisaient : celui du salarié disait
« Einsatzleitung ist informiert », celui de l'Einsatzleitung disait que tout le
monde avait confirmé.

**Cause :** `unbestaetigteZeilen` (`rueck.js:57`) écartait toute personne sans
`offen/pendeln/geaendert` — commentaire : « refus = réponse définitive ». Or un
refus est le cas **le plus urgent** du board : `relanceStufe` le place d'emblée
au niveau `ersatz`.

**Et c'était une fonction DORMANTE**, au sens exact du cahier : la puce
« n abgelehnt » (`UnbestaetigtBoard:198`) et la proposition de remplaçants
(branche `abgelehnt` de `relanceStufe`) sont écrites et testées — et **aucun
chemin utilisateur ne les atteignait**, la ligne qui les porte n'entrant jamais
dans la liste.

**Correction :** `if (!wartend && !z.abgelehnt.length) continue;` — plus le
garde-fou qui va avec : la relance ne vise que ceux dont on attend encore une
réponse (compteur « Alle erinnern », envoi groupé, lien WhatsApp de la ligne).
Sans lui, MA-03 aurait reçu *« bestätige deinen Wochenplan (0 offen) »* avec une
liste vide — lui répondre qu'on ne l'a pas lu. Un refus ne se relance pas, il se
remplace (`versionierung.js:80`).

**Banc :** le test affirmait l'ancien comportement (`not.toContain("Milan
Alder")`) ; il affirme le bon, avec la raison écrite à côté.

**Vérifié en production :**
> WER HAT NICHT BESTÄTIGT (1) · FINALTEST-MA-03 · **1 abgelehnt** ·
> **ABGELEHNT — ERSATZ NÖTIG · VERFÜGBAR: …**

et plus de bouton de relance WhatsApp sur cette ligne.

### Méthode navigateur
Menu → groupe **Mitarbeiter-Ansicht** → le salarié (aucun mot de passe : la
Disposition entre dans la vue de chacun ; « Abmelden » y fait `setViewAsMa(null)`,
donc retour à la Disposition, pas déconnexion — vérifié dans le code avant de
cliquer, la session étant irrécupérable sans mot de passe). Onboarding écarté par
« Später einrichten ». Chaque état lu à l'écran **et** relu après rechargement.

**Piège d'outillage rencontré deux fois :** une lecture JS juste après un clic
peut précéder le rendu React et faire croire à un échec. Les deux fois, la
capture d'écran montrait l'inverse. Toute mesure passe par une capture, pas par
une lecture immédiate du DOM.

---

## S-002 (suite) — « Aucune autre mission de MA-03 n'est modifiée » · **PASS**

Cette clause du §4 n'était pas **vérifiable** avec une seule mission : il fallait
une deuxième. `FINALTEST-MA-03` a donc reçu le mardi 11.08 sur la même Baustelle
(07:00–15:00), par l'onglet `Di` de l'éditeur.

| Mesure | Résultat |
|---|---|
| Lundi 10.08, après confirmation du mardi | **`✕ abgelehnt`**, motif *„Privater Termin."* — **intact** |
| Mardi 11.08 | `✓ bestätigt` |
| Compteur MA-03 | **`2 Einsätze · 7:30 h`** — seul le mardi confirmé compte (8 h − 30 min de pause) ; le lundi refusé pèse **0** |
| Total semaine | `32:15 h geplant` = 24:45 (lundi ×3) + 7:30 (mardi) |
| En-tête | `2/3 bestätigt · 16:30 h` |

L'indépendance vaut **dans les deux sens** : refuser lundi n'a pas touché mardi,
et confirmer mardi n'a pas ressuscité lundi.

**Le board dans le cas mixte**, qui valide les deux corrections ensemble :
MA-03 y porte **« 1 offen »** *et* **« 1 abgelehnt »**, l'escalade `ersatz`
reste affichée, la relance groupée compte **(1)** — le seul en attente — et le
bouton WhatsApp est revenu sur la ligne, puisqu'on attend bien une réponse pour
mardi. Une ligne qui n'aurait que des refus n'aurait ni relance ni bouton.

### Une lecture vérifiée avant d'être signalée

L'en-tête affiche `2/3 bestätigt` alors qu'il y a **quatre** affectations. Ce
n'est pas une erreur : `wochenBilanz` (`logic.js:205`) compte **par personne** —
« combien de gens ont TOUTE leur semaine en vert ». MA-03 a un refus et un
ouvert, il n'est donc pas vert. Le dénominateur est le nombre de personnes
planifiées, pas le nombre de Schichten.

---

## S-005 — L'Einsatzleitung déplace la Schicht de 20:00 à 22:00 · chaîne `U-003` · **FAIL puis PASS après correction**

### Scénario
La Schicht du lundi 10.08 est confirmée par MA-01 et MA-02. L'Einsatzleitung
change son horaire de `20:00-05:00` en `22:00-05:00`.

### SOLL (§7 du cahier)
```text
ancienne confirmation annulée
Mitarbeiter repasse rouge
heures non comptées tant que nouvelle confirmation absente
```

### IST initial — **FAIL**
MA-01 et MA-02 restent **verts**. Et les heures confirmées **augmentent** :
`16:30 h` → `20:30 h`. L'app comptait comme confirmées des heures que personne
n'avait acceptées à ce nouvel horaire.

### Erreur — la cause, lue dans le magasin

`state:conf2` portait pourtant la bonne empreinte :
`"v":"2026-08-10|20:00-05:00|FINALTEST-BAU-001||100 SI"`.

Mais `state:conf` — la projection **v1**, marque de *semaine* — portait un
horodatage **postérieur de 0,5 s** : chaque confirmation écrit d'abord l'entrée
tri-état, **puis** sa projection v1. Le last-write-wins de `statusFuer` choisit
donc systématiquement le v1, et `leseLegacyConf` rend `v:null, snap:null`. Le
contrôle « la Schicht a-t-elle bougé depuis ? » ne s'exécutait **jamais** — pas
seulement ici : pour **aucune** confirmation passée par le chemin normal.

Autrement dit, tout le §3.4 — empreinte, comparaison champ par champ, bandeau
« Geändert — bitte neu bestätigen » — était écrit, testé, et sans effet.

### Correction
Le LWW garde son sens quand les deux sources disent des choses **différentes**
(un v1 plus récent qu'un refus reste une décision concurrente — le banc
l'affirme toujours). Quand elles disent la **même** chose, il n'y a pas de
conflit : seule l'une sait à quelle version elle se rapporte. On lui emprunte
son empreinte (`logic.js`, `statusFuer`).

**Bancs :** la Schicht déplacée repasse orange · le vert immobile reste vert ·
la divergence réelle reste arbitrée par l'horodatage.

### IST après correction — **PASS**, mesuré en production
| Élément | Avant | Après |
|---|---|---|
| MA-01 lundi | vert | **orange** (`bst-nm-orange`) |
| MA-02 lundi | vert | **orange** |
| MA-03 lundi | rouge (refusé) | rouge — inchangé |
| MA-03 **mardi** | vert | **vert** — non touché |
| En-tête | `2/3 · 20:30 h` | **`0/3 bestätigt · 7:30 h`** |

Le point qui prouve que l'empreinte est bien **par Schicht** : le mardi de MA-03,
qui n'a pas bougé, garde sa confirmation. Seul le jour modifié la perd.

### Méthode navigateur
Wochenplan → clic sur la tuile de la Baustelle → champ horaire du lundi,
triple-clic, saisie `22:00-05:00` → *Zuklappen* → rechargement. Lecture des
classes `bst-nm-*` des champs de nom **et** de l'en-tête chiffré. La cause a été
lue dans `localStorage` (`spiegel:state:conf` et `spiegel:state:conf2`) — en
lecture seule, jamais en écriture.

### DÉFAUT 2 de S-005 — la **porte** laissait passer, là où est l'argent

Une fois les couleurs corrigées, le compteur de MA-01 affichait encore **`6:30 h`**
pour une Schicht qu'il n'avait pas re-confirmée. Ce compteur lit `wirk.zaehlt` —
la **porte de confirmation**, celle qui gouverne heures, paie, statistique, LN et
Tank-Anfrage. `torBestaetigt` (`woche.js:89`) avait **la même faille au même
endroit du raisonnement** : la projection v1 plus récente remplaçait l'entrée
tri-état par une entrée sans empreinte, et la règle verte de la ligne suivante
était sautée.

Corriger l'affichage sans corriger la porte n'aurait fait que **rendre le
désaccord invisible** : l'écran aurait dit orange pendant que la paie comptait.

**Correction** identique, et **banc** : le test « confirmée PUIS déplacée »
existait déjà et passait — parce qu'il posait `conf: {}`, sans projection v1.
Dans l'app réelle il y en a toujours une. Le banc ne mentait pas : il ne posait
pas la question. Il la pose maintenant, avec la projection que l'app écrit
vraiment ; un second banc vérifie que le LWW reste entier quand les sources
divergent.

**Vérifié :** MA-01 passe de `6:30 h` à **`0:00 h`**.

### La seconde moitié du §7 — « faire reconfirmer, tout revient au vert »

La carte de MA-01 montrait : badge `NICHT BESTÄTIGT`, bandeau **« Geändert —
bitte neu bestätigen »** avec l'ancien horaire **barré** — `Uhrzeit: ~~20:00-05:00~~
→ 22:00-05:00` —, puce `⚠ neu zu bestätigen`, bouton **« ✓ Neu bestätigen »**, et
en bas « ⚠ Geänderte Schichten bitte neu bestätigen ».

Après le clic : bandeau disparu, `✓ bestätigt`, compteur **`1 Einsätze · 6:30 h`**
— les heures du **nouvel** horaire (22:00→05:00 = 7 h − 30 min de pause), pas de
l'ancien. Le cycle complet du §7 est tenu.

**Piège de déploiement rencontré :** après `npm run deploy`, le Service Worker a
continué de servir l'ancien bundle malgré `registration.update()` et un
rechargement. Il a fallu `unregister()` + vidage des `caches`. **Conséquence
pour l'équipe : une correction déployée n'atteint pas forcément les téléphones
au rechargement suivant.** À traiter comme scénario à part (famille F15).

---

## S-006 — Une correction de forme ne doit **pas** annuler la confirmation · **PASS**

### Scénario
Le contre-test obligatoire de la correction de S-005 : si l'app était devenue
trop zélée, elle redemanderait une confirmation pour un espace en trop — et
c'est ainsi qu'on apprend aux gens à cliquer sans lire.

MA-01 vient de re-confirmer à `22:00-05:00`. L'Einsatzleitung réécrit l'horaire
`22:00 - 05:00` — mêmes heures, deux espaces de plus.

### SOLL
La confirmation **survit**. `normZeit` retire les espaces avant de comparer
(`woche.js:52`).

### IST — mesuré après rechargement
| Mesure | Résultat |
|---|---|
| Horaire affiché | `22:00 - 05:00` — la modification est bien enregistrée |
| MA-01 | **reste vert** |
| En-tête | `1/3 bestätigt · 14:00 h` — **inchangé** |
| MA-02, MA-03 | inchangés eux aussi |

Les deux moitiés de la phrase du §3.4 tiennent donc ensemble : un vrai changement
annule (S-005), une correction de forme non (S-006). La seconde sans la première
serait un mensonge ; la première sans la seconde, une nuisance.

---

## S-004 — Planification tardive · chaîne `U-001` · **PASS**

### Scénario
L'Einsatzleitung crée `FINALTEST-BAU-002` le lundi 10.08 **08:00–16:00** et y met
`FINALTEST-MA-04`, créé pour l'occasion. Nous sommes le 09.08 après-midi : le
départ est dans **17 h**.

### SOLL
Sous 24 h, le barème du §3.4 (`elAlarmAb: 24`) passe au niveau **`el_alarm`** —
« Einsatzleiter alarmieren ». Ni `einfach`, ni `prioritaer`.

### IST — le board affiche les trois niveaux à la fois
| Personne | État | Ce que l'écran dit | Niveau |
|---|---|---|---|
| `FINALTEST-MA-02` | 1 neu zu bestätigen | **NOCH 31 H BIS ZUM START** | `prioritaer` |
| `FINALTEST-MA-04` | 1 offen | **NOCH 17 H — EINSATZLEITER MUSS ES WISSEN** | **`el_alarm`** |
| `FINALTEST-MA-03` | 1 abgelehnt | **ABGELEHNT — ERSATZ NÖTIG · VERFÜGBAR: …** | `ersatz` |

Trois personnes, trois niveaux, **triés par urgence** — et « Alle erinnern **(2)** »
ne compte pas le refus.

### Un effet de bord vérifié au passage
`FINALTEST-MA-02` apparaît ici avec **« 1 neu zu bestätigen »**. Avant la
correction de S-005 il aurait été compté comme confirmé, donc **absent de ce
board** : l'Einsatzleitung n'aurait jamais su qu'un déplacement d'horaire avait
laissé quelqu'un derrière.

---

## S-007 — Confirmation groupée, puis une Schicht ajoutée après · **PASS**

### Scénario
`FINALTEST-MA-04` confirme **toute sa semaine** d'un bouton. L'Einsatzleitung lui
ajoute ensuite une mission le mardi.

### SOLL (§3.4)
« La confirmation groupée ne couvre QUE les Schichten présentes au moment du
clic. » Sinon « toute la semaine » signerait un blanc-seing pour ce que la
Disposition ajoutera demain. Et le Mitarbeiter doit **comprendre** pourquoi du
rouge revient — sinon il revoit du rouge sans savoir de quoi il s'agit.

### IST
| Mesure | Résultat |
|---|---|
| Confirmation groupée | bouton **« Wochenplan bestätigen (1) »** → `✓ bestätigt`, **7:30 h** (08:00–16:00 moins 30 min), barre « Plan bestätigt · danke » |
| Après l'ajout, côté Einsatzleitung | MA-04 porte **« 1 offen »** *et* la puce bleue **« 1 neu seit Bestätigung »** |
| Après l'ajout, côté MA-04 | *« Diese Schicht kam **NACH deiner Bestätigung** dazu: **Di 07:00-15:00 · FINALTEST-BAU-002** (bestätigt am 09.08.) »* |
| Compteur MA-04 | **`2 Einsätze · 7:30 h`** — seul le lundi confirmé compte |
| Escalade | `NOCH 40 H BIS ZUM START` → `prioritaer`, calculé sur la **prochaine non répondue** |

L'avertissement nomme le jour, l'heure, la Baustelle **et** la date de la
confirmation précédente. C'est ce qui sépare « du rouge est revenu » de « voilà
ce qu'on t'a ajouté depuis ».

**Au passage :** le bouton de confirmation groupée n'était atteignable qu'après
la première correction de S-002 — avant elle, un Mitarbeiter dont rien n'était
confirmé ne le voyait jamais. Ce scénario n'aurait pas pu être joué.

---

## S-010 — Deux Schichten trop rapprochées · **PASS**

### Scénario
`FINALTEST-MA-01` travaille déjà la nuit du lundi (`22:00-05:00`,
`FINALTEST-BAU-001`). L'Einsatzleitung l'ajoute **le même lundi** au chantier du
matin `FINALTEST-BAU-002` (`08:00-16:00`).

### SOLL (§4 du cahier de juillet)
**Warnung, jamais un blocage.** L'Einsatzleitung doit pouvoir le faire — c'est
parfois nécessaire — mais en le sachant.

### IST — l'app en dit plus que le scénario n'en demandait
La ligne de MA-01 porte **cinq** indicateurs :

| Puce | Sens | Exact ? |
|---|---|---|
| `Σ 14:00 H/W` | total de sa semaine | 7:30 (matin) + 6:30 (nuit) = **14:00** ✅ |
| **`⏱ 6.0 H`** | repos entre les deux | 16:00 → 22:00 = **6 h** ✅ |
| **`DOPPEL: 2×`** | deux fois le même jour | ✅ |
| **`⚠ >10H`** | plus de 10 h dans la journée | ✅ |
| **`⚠ <11H RUHE`** | repos sous le minimum légal | ✅ |

Et surtout : **l'affectation est passée**. Rien n'a été refusé. C'est bien un
avertissement, pas un verrou.

---

## ⚠ QUESTION OUVERTE — la paie compte des Schichten qui n'ont pas eu lieu

Trouvé en vérifiant la ligne « Lohn ne compte encore aucune heure » du §4 —
vraie à la planification, mais qui devient autre chose après la confirmation.

### Ce que l'écran `Lohn (automatisch)` affiche, aujourd'hui 09.08

| Élément | Valeur |
|---|---|
| Total | **21,5 h** |
| `FINALTEST-MA-01` | 1 Einsatz · **6:30 h** — Schicht du **10.08** |
| `FINALTEST-MA-03` | 1 Einsatz · **7:30 h** — Schicht du **11.08** |
| `FINALTEST-MA-04` | 1 Einsatz · **7:30 h** — Schicht du **10.08** |
| Prüfassistent | **« ✓ ABSCHLUSSBEREIT · Keine Auffälligkeiten — der Monat kann abgeschlossen werden »** |

**Les trois Schichten sont dans le futur.** Aucune Durchführung n'a été
constatée. Et le mois est déclaré prêt à être clôturé.

### Ce que dit le code
`Lohn` applique la porte de confirmation — sa propre phrase le dit : *« Es zählen
nur bestätigte Stunden (grün) »*. Mais `statusWirkung` (`lohn.js:14`) rend
`{zaehlt:true, lohn:true}` **par défaut**, tant que personne n'a marqué
« nicht durchgeführt ». Le plan est donc présumé exécuté, et une Schicht à venir
compte dès qu'elle est confirmée.

### Ce que dit le cahier
Le §6 place l'entrée en paie **après** la Durchführung : *« Durchführung →
marquer "Schicht wie geplant durchgeführt" → Lohn : les heures doivent être
présentes. »* Il dit ce qui doit être vrai **après**, pas ce qui doit être faux
**avant** — la lettre du cahier n'est donc pas violée.

### Pourquoi je ne corrige pas de moi-même
Changer cela touche **la paie réelle** de l'entreprise, pas un affichage. Deux
lectures se défendent :

1. **Présomption d'exécution** (comportement actuel) : le planifié-confirmé
   compte, et l'Einsatzleitung retire ce qui n'a pas eu lieu. Pratique pour un
   mois en cours, dangereux à la clôture.
2. **Constat requis** : rien ne compte avant la Durchführung. Exact, mais
   impose de constater chaque Schicht avant toute clôture.

Le point qui me paraît indiscutable quelle que soit la lecture retenue : **un
mois ne devrait pas être déclaré `ABSCHLUSSBEREIT` tant qu'il contient des
Schichten futures ou non constatées.** Aujourd'hui il l'est.

**→ Décision attendue de le propriétaire.** Verdict provisoire : `SPEC-CONFLICT`.

---

## S-008 — Planifier quelqu'un dont un document est échu · **BLOCKED**, et la raison est un constat

### Ce que le scénario voulait vérifier
Un document de prérequis échu rend le Mitarbeiter `planbar = false` ; la
planification refuse, avec un motif lisible.

### Pourquoi il n'est pas exécutable en l'état — deux mesures

1. **Aucun type de document n'est marqué `PFLICHT`.** Les six types du registre
   — Psychologische Untersuchung, Prüfung, Bahnarzt-Untersuchung,
   Aufenthaltstitel, Arbeitserlaubnis, Prüfungsschein — sont tous à « · ».
   Or l'écran l'écrit lui-même : *« PFLICHT = Voraussetzung : fehlt das Dokument
   oder ist es abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen
   gesperrt »*. Sans un seul type en PFLICHT, **rien ne peut bloquer personne**.
2. **Aucun salarié n'a le moindre document enregistré.** La matrice
   « ALLE MITARBEITER × DOKUMENTTYPEN » est à `—` sur toute sa surface, les 65
   vrais salariés compris. L'écran affiche donc, en toute logique,
   « WER IST NICHT PLANBAR (0) ».

### Pourquoi je n'ai pas forcé le passage

Activer un type en `PFLICHT` est le seul moyen de déclencher le mécanisme — et
c'est un réglage **global** : à la seconde où je le coche, les **65 vrais
salariés** deviennent « für ALLE Funktionen gesperrt », puisqu'aucun ne possède
le document. Sur l'application que l'équipe utilise, avec une Einsatzleitung qui
peut être en train de planifier, ce n'est pas un geste que je pose seul pour les
besoins d'un test.

### Ce que ce blocage révèle, et qui vaut plus que le scénario

Le mécanisme n'est pas absent du code — il fonctionne, il est testé, l'écran
« WER IST NICHT PLANBAR » existe et compte juste. Il est **inerte par
configuration**. Le garde-fou décrit au cahier (document échu → non planifiable,
alerte J-30/J-7) **ne protège actuellement rien**.

Ce n'est ni `DORMANT` (le chemin utilisateur existe) ni `NOT IMPLEMENTED` (le
code est là). C'est une troisième espèce, qu'aucun test de module n'aurait vue :
**implémenté, atteignable, et débranché**.

### Scénario de déblocage — à faire avec le propriétaire, pas sans lui

1. décider quels types sont réellement des prérequis (probablement les deux
   médicaux) ;
2. saisir les documents des salariés **avant** de cocher `PFLICHT` — sinon tout
   le monde bascule d'un coup ;
3. alors seulement, `S-008` et `S-009` deviennent exécutables, et l'alerte
   J-30/J-7 prend un sens.

---

## S-140 (partiel) — Chaque profil voit son menu, et rien de plus · **PASS sur 2 profils, 7 accessibles sur 14**

### Ce que le compte permet
Le compte connecté porte **7 profils** : Administrator · Statistiker ·
Materialwirtschaft · LN-Management · Fuhrpark · Kraftstoff · Lohnbuchhaltung.
**Manquent** : Geschäftsführung, Teamleiter, **Einsatzleiter**, Unterkunft,
Fahrgemeinschaft, Projektmanager, Verwaltung.

C'est notable : l'`Einsatzleiter` est le profil qui exécute la plupart des
scénarios. J'ai agi jusqu'ici en `Administrator`, qui voit tout — les gestes sont
donc justes, mais **ce que voit un Einsatzleiter n'est pas encore testé**.
Ajouter des rôles à un compte réel n'est pas un geste que je pose seul.

### Vérification menu par menu, contre la matrice du code

| Profil | Droits déclarés | Entrées à l'écran | Verdict |
|---|---|---|---|
| Materialwirtschaft | 13 (dont 1 doublon) | **12** | ✅ exact |
| LN-Management | 13 (dont 1 doublon) | **12** | ✅ exact |

**Materialwirtschaft** : Monat & Statistik · Wochenplan · Wochen-Übersicht ·
Wochenbilanz · Baustellen-Postfach · Datencenter · **Material** · **Material-QR**
· Mitteilungen · Meine Aufgaben · Mein Konto · Showroom.
Ni Lohn, ni Fuhrpark, ni Statistik, ni LN. Isolation correcte.

**LN-Management** : la même base, plus **Leistungsnachweise** (badge **4**, un
besoin par Schicht planifiée) et **Speicher**. Pas de Material.

### Un détail vérifié plutôt que signalé
`DISPO_ALLOW` contient **`datencenter` en double** pour chaque profil (une fois
en propre, une fois via `STATS_BASE`). À l'écran, **aucun doublon** : le menu se
construit en filtrant `NAVG`, où chaque Bereich n'existe qu'une fois. C'est une
redondance de données, sans effet — 13 droits − 1 doublon = 12 entrées, et le
compte tombe juste. Noté, pas corrigé : toucher la matrice des droits en
production pour un gain nul serait un risque sans contrepartie.

---

## La question de la paie — **corrigée sur son point indiscutable**, et deux défauts trouvés en chemin

### DÉFAUT 5 — la règle qui devait l'empêcher n'avait aucun moyen de s'exécuter

La règle existait, en `schwere: "hoch"` donc bloquante :
*« Schicht(en) mit Stunden, aber ohne Durchführungs-Nachweis »*. Elle teste
`s.durchgefuehrt === false`. Or **`lohnZeilenAus` ne pose jamais ce champ** — il
n'existe pas dans l'objet construit. Troisième fois de la journée qu'une règle
écrite et testée n'a aucun chemin pour s'exécuter, et celle-ci gardait l'argent.

**Ce que j'ai corrigé, et ce que je n'ai pas tranché.** La question « le
planifié-confirmé doit-il compter avant la Durchführung ? » reste à le propriétaire :
elle engage la paie. J'ai corrigé le seul point qui ne dépend d'aucune des deux
lectures — **une Schicht qui n'a pas encore eu lieu ne peut pas avoir été
constatée**, et un mois qui en contient ne se clôt pas. Ce n'est pas un jugement
sur quelqu'un : c'est une impossibilité de calendrier.

**Une erreur de conception que j'ai faite puis corrigée :** ma première version
lisait l'horloge *dans* la fonction pure. Huit bancs sont tombés — leurs fixtures
posent des dates fixes, et le module devenait dépendant du jour où on le lance.
C'était ma règle qui débordait, pas leurs fixtures. La date est désormais
**fournie** par les deux composants qui connaissent le calendrier ; sans elle, la
règle ne s'exécute pas.

### DÉFAUT 6 — la date d'une Schicht reculait d'un jour, en Allemagne toujours

Trouvé **en vérifiant ma propre correction** : la garde signalait la Schicht du
mardi 11.08 et **pas** celles du lundi 10.08, alors que les trois sont à venir.
Ce n'était pas la garde qui débordait — c'était la date qui était fausse.

`lohnZeilenAus` la construisait avec `toISOString()`, qui rend la date **UTC**.
Une Schicht du lundi 10.08 commençant à minuit heure locale (UTC+2 en été)
devient `2026-08-09`. Le décalage vaut pour tout fuseau à l'est de UTC — donc
pour l'Allemagne, **tout le temps**.

**Ce que ça coûtait au-delà de ma garde :** cette date est affichée à la
Lohnbuchhaltung dans le détail de chaque Schicht, et la règle « deux fois le même
jour » comparait des journées décalées. Une Schicht de nuit pouvait être
rattachée à la veille sous les yeux de celle qui paie.

`isoDay` (`lib/dates.js`) lit la date locale et était déjà l'outil utilisé
ailleurs, notamment par l'empreinte de confirmation.

### IST après les deux corrections — mesuré en production

| Avant | Après |
|---|---|
| `✓ ABSCHLUSSBEREIT · Keine Auffälligkeiten` | **`⚠ 3 SCHWERE PUNKTE OFFEN`** |
| — | MA-01, MA-03 **et** MA-04, chacun : *« 1 Schicht(en) liegen noch in der Zukunft und zählen bereits Stunden »* |

Les **trois**, et non plus un seul : c'est la correction de la date qui a fait
apparaître les deux Schichten du lundi que le décalage UTC masquait. Les deux
défauts se cachaient l'un l'autre.

### Le piège de déploiement, deuxième fois
Le Service Worker **et** le HTML mis en cache ont servi l'ancien bundle malgré
`unregister()`, vidage des `caches` et rechargement. Il a fallu une navigation
neuve avec paramètre (`/?frisch=…`). La source d'origine, elle, référençait bien
le nouveau bundle — le déploiement était bon, c'est le poste client qui restait
en arrière. **Pour l'équipe : une correction déployée peut n'atteindre les
téléphones qu'après plusieurs rechargements.**

---

## « Unbekannte Rolle » — quatre listes de rôles, écrites à la main, toutes en retard

Signalé par le propriétaire à l'écran pendant que j'ajoutais les profils manquants à son
compte : *« unbekannte Rolle : Unterkunft, Fahrgemeinschaft »*, et un bouton
`Speichern` qui ne faisait rien. Son hypothèse — *« le rôle doit être eingestellt
dans Supabase peut-être »* — était la bonne, et plus large qu'il ne pensait.

### Ce que la console disait
**Sept HTTP 400.** Le message est écrit mot pour mot dans l'Edge Function :
`json({ error: "Unbekannte Rolle: " + bad.join(", ") }, 400)`.

### Quatre endroits, tous supposés refléter `DISPO_ALLOW`, tous divergents

| Endroit | Ce qui manquait | État |
|---|---|---|
| `KOORD_ROLLEN` (`koordination/logic.js`) | `unterkunft`, `fahrgemeinschaft`, `projektmanager` | **corrigé + déployé** |
| `ALLOWED` (Edge Function `admin-accounts`) | `unterkunft`, `fahrgemeinschaft` | **corrigé + déployé en production** |
| Enum `public.rolle` (Postgres) | les trois | **migration écrite** — à appliquer par le propriétaire |
| Traduction `drole → rolle` | les trois → rendait `null` | **migration écrite** — idem |

Le commentaire au-dessus d'`ALLOWED` raconte **le même oubli** pour
`projektmanager`, le 06.08. C'est donc la deuxième fois pour cette liste, et la
quatrième liste trouvée en retard **le même jour**.

### Conséquences, dont une qui ne se voyait pas
L'écran proposait des rôles que le serveur refusait d'écrire — visible, agaçant.
Mais aussi : un compte portant l'un de ces profils aurait `rolle = null` côté
base, donc **aucun droit RLS**. Le refus du serveur était juste ; c'est la base
qui était en retard sur le métier.

### Résultat
Le compte de le propriétaire porte désormais les **14 profils**, Einsatzleitung,
Unterkunft et Fahrgemeinschaft compris. Ce qui débloque la moitié des scénarios
restants — l'Einsatzleiter est le profil qui en exécute le plus.

### Deux erreurs de ma part, dites plutôt que tues
1. **J'ai décoché des rôles au lieu d'en cocher.** Mes clics par coordonnées ont
   dérivé au fil des reflows. **Rien n'a été enregistré** — j'ai annulé avant de
   sauvegarder, et le compte a retrouvé ses sept rôles intacts. Ensuite : un clic,
   une vérification, à chaque fois.
2. **Mon premier déploiement de l'Edge Function est parti sur le STAGING.** Le
   CLI Supabase y est lié par défaut. Sans dommage — mais la production n'aurait
   pas été corrigée si je ne l'avais pas vu. Le second est parti explicitement
   avec `--project-ref`. **À retenir : `supabase functions deploy` sans
   `--project-ref` ne vise PAS la production.**

---

## S-140 (suite) — les trois profils débloqués, vérifiés au chiffre près

Une fois la liste blanche du serveur corrigée et les 14 rôles enregistrés, le
sélecteur affiche bien **les 14 profils**. Trois d'entre eux étaient jusque-là
inaccessibles ; les voici mesurés contre la matrice.

| Profil | Attendu (`DISPO_ALLOW`, doublons ôtés) | À l'écran | Verdict |
|---|---|---|---|
| Materialwirtschaft | 12 | **12** | ✅ |
| LN-Management | 12 | **12** | ✅ |
| **Einsatzleitung** | 30 | **30** | ✅ |
| **Unterkunft** | 13 | **13** | ✅ |
| **Fahrgemeinschaft** | 15 | **15** | ✅ |

**Ce que l'Einsatzleitung voit** : Cockpit, Wochenplan et ses quatre voisins,
Material-QR, Notation, WhatsApp, Bestätigungen, Durchführung, Mitteilungen,
Anträge, Abwesenheiten, Unterkunft, Fahrgemeinschaft, les neuf écrans Fuhrpark
utiles à la planification, et `Lohn (automatisch)` **en lecture**.

**Ce qu'elle ne voit pas**, et c'est aussi important : ni Zahlen-Cockpit, ni
Berichte, ni le groupe Koordination, ni la Statistik, ni Kraftstoff, ni le module
Material complet, ni les Leistungsnachweise, ni Stammdaten, ni Verlauf, ni
System-Health.

Les badges vivent au bon endroit : `Bestätigungen 4` — MA-01 (nouvelle Schicht du
matin), MA-02 (à re-confirmer), MA-03 (refusé), MA-04 (ajout après confirmation)
— et `Mitteilungen 1`.

---

## S-031 — La Fahrgemeinschaft propose-t-elle un regroupement ? · **PASS sur l'explication**, données manquantes pour la proposition

### Scénario
`FINALTEST-MA-01` et `FINALTEST-MA-04` travaillent le **même lundi**, sur la
**même Baustelle** (`FINALTEST-BAU-002`), au **même horaire** (08:00–16:00). Le
profil Fahrgemeinschaft ouvre son écran.

### Ce que l'écran fait, étape par étape
| Geste | Résultat |
|---|---|
| Ouverture | jour = **aujourd'hui** par défaut → « — an diesem Tag niemand zu zweit — ». Correct : le 09.08 n'a aucune Schicht |
| Date portée au 10.08 | le sélecteur propose **`FINALTEST-BAU-001 (3 👷)`** et **`FINALTEST-BAU-002 (2 👷)`** — les deux chantiers du jour, avec leurs effectifs justes |
| Analyse lancée sur BAU-002 | **`VORSCHLÄGE (0)`**, et surtout la section ci-dessous |

### Le point qui compte — l'écran ne se tait pas
```text
Nicht vorgeschlagen — und warum
  ADRESSE PRÜFEN   FINALTEST-MA-04 — keine Adresse hinterlegt — Adresse prüfen
  ADRESSE PRÜFEN   FINALTEST-MA-01 — keine Adresse hinterlegt — Adresse prüfen
```
Et l'onglet passe à **`⚠ Probleme (2)`**.

C'est **exactement** le SOLL que j'avais écrit dans `U-001` : *« une proposition
apparaît **ou** une raison de non-proposition est lisible — FAIL si l'écran reste
vide sans dire pourquoi »*. Le module nomme chaque personne, dit ce qui manque,
et propose l'action. Beaucoup d'écrans se seraient contentés d'une liste vide.

### Pourquoi la proposition elle-même n'est pas encore testée
L'analyse groupe **par point de départ** — l'écran l'écrit : *« aktive Unterkunft
vor Wohnadresse »*. Mes `FINALTEST-MA-…` ont été créés sans adresse. Sans point
de départ, aucun regroupement n'est calculable : le refus est juste.

**Ce n'est pas un défaut de l'app, c'est un trou de mes données de test.**

### Le trou comblé — et l'analyse avance d'un cran

J'ai donné à MA-01 et MA-04 deux adresses voisines (`Bahnhofstraße 1` et `20`,
66111 Saarbrücken), puis relancé. **Le motif a changé** :

```text
Nicht vorgeschlagen — und warum
  OHNE FAHRER   FINALTEST-MA-04, FINALTEST-MA-01
                — niemand in dieser Gruppe hat ein nutzbares Fahrzeug
```

Deux choses s'y lisent, et les deux sont justes :

1. **Les deux sont maintenant reconnus comme UN GROUPE** — même point de départ,
   même heure de départ. Le regroupement fonctionne.
2. **Le blocage est passé à la condition suivante** : personne n'a de véhicule
   utilisable. Ce qui est vrai — aucun `FINALTEST-FZ-…` n'existe encore, et
   aucun permis n'est enregistré.

Le module ne dit donc pas « non » : il déroule ses conditions **une par une** et
nomme celle qui échoue, avec les personnes concernées. C'est la qualité qu'on
attend d'un moteur de proposition, et elle est vérifiée sur deux motifs
successifs.

**Reste pour finir `S-031`** : un véhicule et un permis. C'est la chaîne Fuhrpark
(`S-021`…`S-030`), qui vient ensuite — après quoi `S-032`/`S-033` (refus sans /
avec motif) et `S-038` (le logement qui devient point de départ) s'enchaînent.

---

## Univers complété — adresses et véhicules

| Objet | Valeur | Sert à |
|---|---|---|
| `FINALTEST-MA-01` · adresse | Bahnhofstraße 1, 66111 Saarbrücken | point de départ Fahrgemeinschaft |
| `FINALTEST-MA-04` · adresse | Bahnhofstraße 20, 66111 Saarbrücken | idem — voisin, donc regroupable |
| `FINALTEST-FZ-01` | TÜV **31.12.27**, `VERFÜGBAR` | le véhicule sain |
| `FINALTEST-FZ-02` | TÜV **09.08.26 · 0 TAGE**, `VERFÜGBAR` | `S-021`/`S-022` : affectable aujourd'hui, à refuser demain |

Le parc contient **44** véhicules, dont 42 réels auxquels je n'ai pas touché.

**À noter dès la création** : l'app affiche `TÜV 09.08.26 · 0 TAGE` — elle
calcule et montre le compte à rebours sans qu'on le demande. La règle est
écrite sous la liste : *« TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder
abgelaufen »*. `S-021` et `S-022` mesureront ce que ce compteur **empêche**, pas
seulement ce qu'il affiche.

**Piège d'outillage résolu :** `form_input` fonctionne sur les champs texte,
nombre, date et `select` — mais **pas** sur les cases à cocher contrôlées par
React, qui reviennent aussitôt à leur état. Pour celles-là, clic réel uniquement,
une par une, vérifiée à chaque fois.

---

## S-022 — Un véhicule au TÜV expiré ne s'affecte pas · **PASS**, observé sur un cas réel

### Scénario
Le §9 exige : avant l'échéance, affectation possible ; après, **impossible**, et
depuis les quatre chemins (Fuhrpark, Planung, QR, Fahrgemeinschaft).

### IST — vu dans `Auto ↔ Mitarbeiter`
Un véhicule du parc réel, `DA-ERB 550 · Honda`, porte en tête de sa carte :

```text
⛔ TÜV abgelaufen — Fahrzeug darf nicht genutzt/zugeordnet werden
   (erst neuen TÜV eintragen)
```

Trois choses dans une seule phrase : **la condition** (TÜV expiré), **l'interdit**
(ni utilisé ni affecté) et **le remède** (saisir le nouveau TÜV). C'est le
niveau d'explication que le §9 réclame, et il est là sans qu'on l'ait cherché.

### Ce que ça règle, et ce qui reste
Le chemin **Fuhrpark** est vérifié. Restent les trois autres — Planung, QR,
Fahrgemeinschaft — qui se testeront avec `FINALTEST-FZ-02` : son TÜV tombe
**aujourd'hui** (`0 TAGE`), donc il doit encore s'affecter aujourd'hui et être
refusé demain. La distinction compte : la règle dit *abgelaufen*, pas *expire
aujourd'hui*.

### État de la base des permis — troisième garde-fou vide
`FÜHRERSCHEIN-DATENBANK (0/71)` avant mon intervention : **aucun** des 71
salariés n'avait de permis enregistré, alors que l'écran énonce
*« ohne gültigen Führerschein keine Fahrzeug-Übernahme (auch nicht per QR) »* et
que 42 véhicules portent déjà un détenteur.

C'est le **troisième** garde-fou trouvé écrit, atteignable et sans données —
après les documents `PFLICHT` et avant, peut-être, d'autres. J'ai créé le permis
de `FINALTEST-MA-01` (`FT-FS-01`, classe B, valable 31.12.2029, **GÜLTIG**) :
le compteur passe à **1/71**, et le test `S-023` — le QR qui ne doit pas
contourner — devient possible avec un salarié qui a un permis et un qui n'en a
pas.

### Un obstacle d'outillage, pas de l'app
Le sélecteur « AKTUELLER FAHRER » résiste à `form_input` (React le recontrôle) et
la liste des 44 cartes défile toute seule entre la mesure et le clic — deux fois
j'ai visé `FINALTEST-FZ-01` et atteint la carte voisine. **Rien n'a été modifié
sur les véhicules réels** : chaque tentative a été vérifiée, aucune n'a pris.
L'attribution se fera par le bouton « + Neue Periode (von–bis) », qui est de
toute façon le chemin que l'app privilégie — *« jede Zuordnung trägt einen
Gültigkeitszeitraum »*.

---

## DÉFAUT 10 — le TÜV était jugé au jour du clic, pas au jour où la voiture roule

**Trouvé grâce à le propriétaire.** En essayant d'affecter un véhicule, il écrit : *« il
faut d'abord régler la TÜV »*.

### Première vérification : ce qu'il voyait n'était pas un blocage
`FINALTEST-FZ-02` porte le badge rouge **`0 TAGE`**. La règle
(`fuhrpark/logic.js:35`) distingue pourtant quatre états : `abgelaufen`
(`tage < 0`), `dringend` (`≤ 7`, **rouge**), `bald` (`≤ 30`, orange), `ok`. Seul
`abgelaufen` bloque. Sa carte ne portait donc **aucun** bandeau ⛔ — contrairement
au Honda expiré — et son sélecteur de conducteur était ouvert.

Le rouge à 0 jour **ressemble** à un blocage sans en être un. Ce n'est pas un
défaut ; c'est la lecture naturelle d'un badge rouge, et elle m'a mené au vrai.

### Le vrai défaut, découvert en cherchant pourquoi
`fahrzeugNutzungssperre(fahrzeug, now)` **accepte une date**. Partout dans la
Fahrgemeinschaft, elle était appelée **sans** : `sperreFn(fz)`. Elle demandait
donc *« ce TÜV est-il expiré MAINTENANT ? »* — et non *« le sera-t-il le jour du
trajet ? »*.

**Conséquence :** on pouvait planifier pour demain une voiture dont le TÜV tombe
ce soir. Le §9 dit l'inverse — *« avant expiration : affectation possible ; après
expiration : impossible »* — et « après » se compte au jour où la voiture roule.

### Ce qui rend ce défaut parlant
Le **permis**, lui, était déjà jugé au bon jour : `fahrbereitAm(fs, datum)`,
**deux lignes plus haut dans la même fonction**, avec le commentaire *« valide LE
JOUR DU TRAJET »*. Le motif existait, il n'avait pas été appliqué au véhicule.

### Correction
Aux deux endroits qui connaissent la date : la règle 7 de l'analyse
(`amTagDatum(datum)`) et le contrôle d'actualité d'un covoiturage déjà confirmé
(`amTagDatum(fg.datum)`).

**Trois bancs** : la règle reçoit bien la date de la Schicht ; une voiture dont le
TÜV tombe **la veille** du trajet est écartée ; celle dont il court **encore ce
jour-là** reste proposable — 0 jour restant n'est pas expiré.

---

## S-121 — Une vraie notification, cliquée · chaîne `U-020` · **PASS**

### Scénario (§24)
*« Prendre une vraie notification produite par le test. Cliquer. Attendu : bon
écran → bon élément déjà sélectionné. Une liste générique constitue un défaut. »*

### Le panneau, avant même le clic
La cloche de l'Einsatzleitung porte **7**. Le panneau sépare :

- **ERLEDIGEN (1)** — à traiter :
  **« FINALTEST-MA-03: abgesagt »** · `FINALTEST-BAU-001 · 10.08-16.08.26` —
  *FINALTEST-MA-03 hat abgesagt **(Privater Termin.)*** · il y a 3 h ·
  boutons `Öffnen` et `⏰ Erinnerung`
- **INFOS** — pour information : « Fahrgemeinschaft: FINALTEST-BAU-002 — nichts
  mehr offen », « FINALTEST-MA-04: bestätigt ».

Deux qualités qui ne se demandaient pas : la séparation **à traiter / pour
information**, et le **motif du refus porté dans la notification elle-même** —
l'Einsatzleitung sait *pourquoi* sans rien ouvrir.

### Le clic — IST
`Öffnen` mène au **Wochenplan**, avec :

| Attendu | Obtenu |
|---|---|
| le bon écran | Wochenplan, pas une liste de notifications |
| le bon objet **déjà ouvert** | `FINALTEST-BAU-001` **déplié dans l'éditeur** |
| le bon jour | onglet **Montag** actif |
| la bonne personne | `FINALTEST-MA-03` en **rouge** dans l'équipe |

Bonne Baustelle, bon jour, bonne personne — trois niveaux de précision là où le
§24 n'en réclamait que deux.

### Observé au passage
La ligne de MA-03 porte `Σ 14:00 H/W` et **`⏱ 2.0 H`** : entre sa Schicht de nuit
du lundi (fin 05:00) et celle du mardi matin (début 07:00), il y a deux heures.
L'app le calcule **même pour une Schicht refusée** — ce qui est juste, puisque
tant que le refus n'est pas remplacé, la ligne reste au plan.

---

## S-031 (fin) — la proposition arrive · **PASS**, avec une anomalie de chiffre à instruire

Une fois `FINALTEST-FZ-01` attribué à `FINALTEST-MA-01` (`👤 FINALTEST-MA-01 ·
seit 09.08.26`, avec sa période — l'app crée une `🕓 Historie (1)`), l'analyse
du 10.08 sur `FINALTEST-BAU-002` produit enfin :

```text
VORSCHLÄGE (1)
FINALTEST-BAU-002   SEHR GUT GEEIGNET   🕐 08:00
−3843,4 KM · 326,7 L · 588,04 €
👤 Fahrer: FINALTEST-MA-01   🚐 FINALTEST-FZ-01 · 4 Plätze
🧍 FINALTEST-MA-04 (+0 km)
+ gleiche Anfangszeit   + gleiche Wohngegend
+ kleiner Umweg (0 km) — gleiche Richtung   + Dienstfahrzeug schon verfügbar
− Kapazität kaum genutzt
[✓ Bestätigen (2 👥)]  [✗ Ablehnen (mit Grund)]
```

**Ce qui est excellent** : le moteur nomme le conducteur, le véhicule, sa
capacité, le passager et son détour ; il énumère **le pour ET le contre** — y
compris « capacité à peine utilisée », un argument contre sa propre proposition ;
et le refus exige un motif, comme le §10 l'impose.

### ⚠ ANOMALIE À INSTRUIRE — une économie de 588 € sortie de nulle part

**3 843,4 km** économisés pour deux personnes sur **une** vacation. L'arithmétique
du code (`logic.js:809-817`) : avec deux personnes à la même adresse et zéro
détour, `kmReferenz = 4d` et `kmFahrgemeinschaft = 2d`, donc l'économie vaut
**2d**. Il faudrait donc **d ≈ 1 921 km** entre Saarbrücken et le chantier.

**La cause est visible dans la ligne elle-même :**
```js
const einzeln = alle.map((p) => dist(p.start, baustellenAdr || baustelle));
```
`FINALTEST-BAU-002` **n'a pas d'adresse**. Le code retombe alors sur
`baustelle` — c'est-à-dire le **nom** du chantier — traité comme un lieu.

**Pourquoi ça compte au-delà de l'affichage** : le §6 veut que l'économie du
covoiturage **remonte à Statistik**. Une économie fabriquée à partir d'une
adresse non résolue fausserait la rentabilité du chantier — et personne ne
saurait d'où vient le chiffre.

**Le code sait déjà ne rien dire quand il ne sait pas** : `ersparnisRechnen`
rend `null` partout si `kmReferenz` est `null`, et `kmReferenz` n'est calculé que
si *toutes* les distances sont connues. Le maillon à examiner est donc `dist()` :
il rend un nombre là où il devrait rendre `null`.

### DÉFAUT 11 — corrigé, déployé, revérifié

**La cause n'était pas `dist()`** : `distanceKm` rend bien `null` quand le
géocodage échoue. Le fautif était l'appelant — `baustellenAdr || baustelle`, qui
donnait le **nom** du chantier à géocoder faute d'adresse. Un géocodeur rend
presque toujours « quelque chose », et le repli Photon n'a même pas de filtre
pays : le nom devenait un lieu.

**Correction minimale, parce que le reste savait déjà se taire.** `umweg != null`
n'exclut personne, et `kmFahrgemeinschaft` exige que **tous** les détours soient
connus — donc `ersparnisRechnen` rend `null` partout dès qu'une distance manque.
Il suffisait de ne plus fournir un faux repère : `const zielAdresse =
clean(baustellenAdr)`, utilisé aux trois endroits.

**IST après correction — mesuré en production :**

| Avant | Après |
|---|---|
| `−3843,4 KM · 326,7 L · 588,04 €` | **⚠ ERSPARNIS UNBEKANNT — ADRESSEN PRÜFEN** |
| note `SEHR GUT GEEIGNET` | note **`GUT GEEIGNET`** |
| argument « + kleiner Umweg (0 km) » | disparu — il reposait sur la fausse distance |
| regroupement proposé | **toujours proposé**, avec ses vrais arguments |

Trois choses s'y lisent. Le chiffre faux a disparu. L'app **avait déjà** l'état
« économie inconnue » — le faux nombre l'empêchait simplement de l'atteindre. Et
la note baisse d'elle-même : sans économie connue, elle cesse de se vanter.

**Trois bancs**, avec un `dist` qui ne répond que sur une vraie adresse — comme
un géocodeur honnête : économie nulle et non fantaisiste quand l'adresse manque,
regroupement toujours possible, et économie chiffrée qui revient dès que
l'adresse existe.

---

## S-035 / S-040 — Le covoiturage confirmé touche-t-il les quatre destinations ? · **PASS**

### Scénario (§6)
*« Confirmer la proposition. Attendu : 1 Fahrzeug utilisé · passagers informés ·
Kraftstoff individuel réduit · économie enregistrée. Le covoiturage confirmé doit
effectivement toucher Parc auto, Collaborateur, Carburant et Statistik. »*

### La confirmation elle-même
Le bouton ouvre une **seconde étape** avant de valider : un champ **Treffpunkt
(statt Privatadresse)** et l'**heure de départ** (08:00 pré-remplie). On ne
confirme donc pas un covoiturage sans dire où et quand on se retrouve.

Après validation : `VORSCHLÄGE (0)` et une section
**ENTSCHIEDEN AN DIESEM TAG (1)** —
`FINALTEST-BAU-002 · BESTÄTIGT · 08:00 · 👤 MA-01 · FZ-01 · 👫 MA-04`.

### Les quatre destinations, mesurées

| Destination | Attendu (§6) | IST |
|---|---|---|
| **Parc auto** | 1 véhicule au lieu de 2 | **`FAHRZEUGE VERMIEDEN: 1`** ✅ |
| **Collaborateur** | passager informé | voir ci-dessous ✅ |
| **Statistik** | économie enregistrée | `VORGESCHLAGEN · BESTÄTIGT : 1 · 1`, `Auslastung der Plätze: 25 %` ✅ |
| **Carburant** | demandes du jour réduites | à mesurer quand une Tank-Anfrage existera |

**Et l'économie affichée est `0 km · 0 L · 0,00 €`** — honnête, puisque la
Baustelle n'a pas d'adresse. La correction du défaut 11 tient **jusque dans les
statistiques** : plus aucun chiffre inventé nulle part.

### Une rigueur que je n'attendais pas
Le tableau distingue **`ERSPARNIS GESCHÄTZT`** de
**`DAVON BESTÄTIGT REAL (DURCHGEFÜHRT)`**, à `0 km` — le module ne compte pas
comme réalisé ce qui n'a pas encore roulé. C'est exactement la discipline qu'il a
fallu **ajouter** à la paie ce matin ; ici elle était déjà là.

Et les seuils sont tous affichés et réglables : tolérance 60 min, détour max
15 km, distance de départ 30 km, 8,5 L/100, 1,80 €/L — *« einstellbar hier,
nirgends im Code fest verdrahtet »*.

### Le passager est-il informé ? — oui, mais pas là où il regarde

Sur son onglet **Profil**, MA-04 voit :

```text
MEINE FAHRGEMEINSCHAFT
Mit wem du fährst, wann und wo ihr euch trefft.
Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
  🚗 FINALTEST-BAU-002 · 2026-08-10   DU FÄHRST MIT
  🕓 Abfahrt: 08:00   🚙 FINALTEST-FZ-01   👤 Fahrer: FINALTEST-MA-01
  [✓ Ich komme]  [⚠ Problem melden]  [✗ Kann nicht mitfahren]
```

Tout y est : conducteur, véhicule, heure, et trois réponses possibles — avec la
garantie écrite que refuser le trajet **ne touche pas la Schicht**.

**Observation, pas défaut :** ce panneau est monté sur l'onglet **Profil**
(`App.jsx:5836`, `tab==="profil"`). La carte de la Schicht, dans l'onglet
**Plan** — là où un salarié regarde sa mission du lendemain — nomme l'équipe
(« 👥 Mit: FINALTEST-MA-01 ») mais **ne dit rien du trajet** : ni conducteur, ni
point de rendez-vous, ni heure de départ.

L'information existe donc, et elle est complète. La question est de savoir si
elle est à l'endroit où on la cherche. **À trancher par le propriétaire** — c'est un
choix d'ergonomie, pas un mécanisme cassé.

---

## S-051 — Le conducteur demande son carburant · **PASS**, et deux preuves en chemin

### L'assistant
`Anträge` → `⛽ Kraftstoff` → `+ Neue Anfrage` ouvre un parcours en **cinq
étapes** : `SCHICHT · START · UMWEGE · FAHRZEUG · SENDEN`.

L'écran d'accueil énonce déjà la règle du §6 : *« Der geschätzte Betrag ist ein
Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei.
**Beide Beträge bleiben sichtbar.** »* Le montant proposé et le montant accordé
coexistent, par conception.

Étape 1, trois motifs : `Schicht`, `Material abholen`, et `Besonderheit — Fahrt
ohne Schicht, **Grund ist Pflicht**`. Un trajet sans mission exige donc sa raison.

### PREUVE 1 — la porte de confirmation gouverne aussi le carburant

Le §2 du cahier dit qu'un salarié non confirmé *« ne peut pas faire une
Tank-Anfrage »*. Mesuré, avant / après :

| État de `FINALTEST-BAU-002` (lundi, MA-01) | Ce que l'assistant propose |
|---|---|
| **non confirmée** | `FINALTEST-BAU-001` **seulement** |
| **confirmée** | `FINALTEST-BAU-001` **et** `FINALTEST-BAU-002` |

La mission n'entre dans la liste qu'une fois confirmée. Et le compteur de MA-01
passe à `2 Einsätze · **14:00 h**` (6:30 + 7:30).

### PREUVE 2 — le module Kraftstoff refusait déjà ce que la Fahrgemeinschaft acceptait

Étape 2, « Von wo startest du ? » :
- **Startadresse** pré-remplie depuis le profil : `Bahnhofstraße 1, 66111 Saarbrücken`
- **Ziel-Adresse** pré-remplie depuis la Baustelle : **`FINALTEST-BAU-002`** — le *nom*
- L'écran prévient : *« Straße UND Ort sind Pflicht (n°76), sonst kann die Anfrage
  nicht gesendet werden. »*

Et **la règle mord** : `Weiter` bloque avec
**« Ziel-Adresse muss genau sein: Straße + Ort »**.

C'est la validation la plus nette du **défaut 11** corrigé cet après-midi :
*« un nom de chantier n'est pas une adresse »* était **déjà** la doctrine de
l'app — le module Kraftstoff l'appliquait, la Fahrgemeinschaft ne l'appliquait
pas et en tirait 588 € d'économie imaginaire. Ma correction n'a pas inventé une
règle : elle a aligné un module sur le standard des autres.

### Le conducteur est informé, lui aussi
La cloche de MA-01 porte **7** et contient **« Fahrgemeinschaft bestätigt — du
fährst »** ainsi que `2× fahrzeug_zugeordnet`. Les notifications sont
**regroupées** (`2× schicht_aenderung`) et coiffées d'un bloc **« ALS NÄCHSTES »**
qui met en avant ce qui **bloque un processus**.

### Univers complété
`FINALTEST-BAU-002` reçoit son adresse : `Mainzer Straße 100, 66121 Saarbrücken`.

**À noter** : le covoiturage déjà confirmé garde son économie à `0 €`. L'app ne
réécrit pas rétroactivement une décision prise quand l'adresse manquait — ce qui
se défend : un enregistrement confirmé garde ce qu'on savait à ce moment-là.

---

# S-051 (suite) — LE VÉHICULE INTERDIT QU'ON PROPOSAIT SANS UN MOT

**Chaîne** — U-006 · Kraftstoff. Le conducteur choisit sa voiture à l'étape ④.

**SOLL.** Le cahier (289) demande : « le système bloque-t-il l'utilisation d'un
Fahrzeug dont le TÜV est expiré ? ». La réponse retenue dans le code est écrite
en toutes lettres dans `fahrzeugNutzungssperre` : on **bloque** l'affectation,
et on **avertit à la sélection dans la Kraftstoff-Anfrage**. À l'étape ④, un
véhicule dont le contrôle technique est dépassé doit donc porter `⛔ TÜV` et
`TÜV abgelaufen — bitte melden`.

**IST.** `DA-ERB 550 · Honda` — `tuev_bis` au 01.02.2026, expiré depuis six mois,
fiche Fuhrpark portant *« TÜV abgelaufen — Fahrzeug darf nicht genutzt/
zugeordnet werden »* — apparaissait dans la liste, sélectionnable, **muet**. Le
HTML rendu ne contenait rien d'autre que le nom et la consommation :

```html
<span class="kfs-sm"><b>DA-ERB 550 · Honda</b><span>8 l/100 km</span></span>
```

**ERREUR — la douzième, et la cinquième du même genre en une journée.**
L'avertissement n'est pas absent : il est écrit, traduit, présent à deux endroits
de la même ligne (`KraftstoffAnfrage.jsx:450` et `:454`), et calculé par
`tuevInfo(f.tuevBis)`. Ce qui manquait, c'est **l'entrée**.

Deux couches se sont succédé, et la première correction a été instructive :

1. `tablesFahrzeuge()` ne demandait pas `tuev_bis` à Supabase. Corrigé — **sans
   effet**. Le tour de production l'a montré tout de suite : le véhicule restait
   muet après déploiement. Le backend « tables » délègue en réalité la liste des
   véhicules au KV (`fahrzeuge() → fuhrparkRepository.liste()`).
2. La vraie coupure est `listeFuerAnfrage()` (`fuhrpark/logic.js`) — la
   projection **unique** qui alimente l'étape ④ *et* le Leitstand. Elle recopiait
   `id, kennzeichen, name, typ, status, mitarbeiterId, verbrauch`. Pas la date.

Le Fuhrpark savait. L'écran qui devait le dire ne recevait pas de quoi le dire.

**CORRECTION.** `tuevBis: f.tuevBis || null` dans `listeFuerAnfrage`, plus le
champ dans la requête tables (correct pour le jour où ce backend servira). Deux
bancs : l'un lit la requête à la source et tombe si un champ nécessaire en
disparaît ; l'autre tient les deux bouts ensemble — la projection porte la date,
**et** cette date suffit à produire le verdict `abgelaufen` que l'écran affiche.
Sans date saisie : `null`, aucune alarme inventée.

**MÉTHODE NAVIGATEUR.** Vider le Service Worker et les caches, recharger avec un
paramètre neuf, entrer en vue Mitarbeiter comme `FINALTEST-MA-01`, ouvrir
Anträge → ⛽ Kraftstoff → + Neue Anfrage, aller à l'étape ④, et **lire le texte
des boutons** plutôt que la capture. Après correction :

```
DA-ERB 550 · Honda· ⛔ TÜV8 l/100 km · TÜV abgelaufen — bitte melden✓
```

Vérification décisive au passage : `FINALTEST-FZ-02 · FINALTEST TÜV heute` reste
**muet**, et c'est juste — un contrôle qui expire aujourd'hui est encore valable.
L'alarme discrimine, elle ne s'allume pas partout.

**Détour utile.** Avant de conclure, j'ai vérifié que le nouveau code était bien
servi : aucune requête réseau `fahrzeuge` n'apparaissait, et les 72 chunks
chargés ont été relus un à un — `repository-*.js` contenait bien `tuev_bis`. Le
bundle était à jour ; c'est donc que la donnée ne passait pas ailleurs. Sans ce
contrôle, j'aurais accusé le déploiement.

**VERDICT — PASS après correction.** Défaut n°12, déployé et revérifié en
production.

---

# S-051 (fin de chaîne) — L'AVERTISSEMENT S'ARRÊTAIT AVANT CEUX QUI DÉCIDENT

**Chaîne** — U-006 · le conducteur envoie, le gestionnaire Kraftstoff paie.

Une fois la date de TÜV enfin transmise (défaut n°12), j'ai poussé la chaîne
jusqu'à sa conséquence métier — le remboursement. Deux écrans manquaient.

**SOLL.** L'avertissement sert à qui décide. À l'étape ⑤ — intitulée *« Alles
prüfen & senden »*, le dernier écran avant l'engagement — et sur la carte du
gestionnaire, qui libère l'argent.

**IST.** Étape ⑤ : `🚗 Fahrzeug — Auto · DA-ERB 550 · 8 l/100 km`. Rien d'autre.
L'avertissement vu à l'étape précédente avait disparu **au moment de décider**.
Carte du gestionnaire : `🚗 Auto · DA-ERB 550 · Honda`, puis les boutons
`✓ Annehmen` / `✕ Ablehnen`. Le Kraftstoff-Manager libérait un remboursement
sans savoir que le véhicule est aujourd'hui interdit de circulation.

Et l'envoi passe : c'est **voulu**. `fahrzeugNutzungssperre` bloque la
*Zuordnung* et **avertit** à la sélection. Je n'ai pas touché à cette règle —
je lui ai donné les yeux qui lui manquaient.

**CORRECTION.** L'avertissement suit jusqu'à ⑤. Sur la carte du gestionnaire,
une puce rouge portant la **date**, pas un verdict :
`⛔ TÜV ABGELAUFEN (01.02.2026)`.

Ce choix se justifie : le trajet a pu être parfaitement légal et le contrôle
expirer depuis. Écrire *« ce trajet était interdit »* serait juger le passé avec
la montre d'aujourd'hui — **l'erreur exacte corrigée ce matin dans le
covoiturage** (S-022). Le gestionnaire voit le fait et tranche.

Nouvelle clé `TÜV abgelaufen`, traduite dans les cinq langues : le banc i18n l'a
exigée avant de laisser passer la suite, et il avait raison.

**MÉTHODE NAVIGATEUR.** Envoyer réellement la demande comme `FINALTEST-MA-01`
(elle apparaît `EINGEREICHT · 0,42 €`), puis quitter la vue Mitarbeiter, ouvrir
le module **Kraftstoff → Anfragen** et lire la carte. Après correction :

```
🚗 Auto · DA-ERB 550 · Honda
⛔ TÜV ABGELAUFEN (01.02.2026)      ≈ 2,6 km
Vorschlag 0,42 €   Freigegeben [0,42]   ✓ Annehmen  ✕ Ablehnen
```

**VERDICT — PASS après correction.** Défaut n°13. Chaîne complète : une
personne demande, une autre voit ce qu'elle doit voir, et décide.

---

# S-052 — LE GESTIONNAIRE DÉCIDE, ET L'ARGENT RÉCLAME SON JUSTIFICATIF

**Chaîne** — U-006, suite directe. Le Kraftstoff-Manager ouvre la demande de
`FINALTEST-MA-01` et tranche. Conséquence attendue : de l'argent versé, et une
dette de justificatif qui pèse sur quelqu'un.

**Ce qui marche, et mérite d'être dit.** La chaîne va au bout et *engendre sa
propre suite* — sans que je le demande :

- garde-fou : `✓ Annehmen` sans note de traitement **refuse**, le formulaire
  reste ouvert (`BEARBEITUNGS-NOTIZ (PFLICHT — DOKUMENTIERT DIE ANNAHME)`) ;
- après acceptation : statut `ANGENOMMEN`, `Freigegeben 0,42 €`, la note
  affichée sous la carte — la décision porte son motif ;
- une alerte **naît toute seule** en haut du module :
  `🚨 1 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: FINALTEST-MA-01`. L'argent
  sorti réclame sa preuve, et l'onglet `🧾 Belege & Konten` prend un badge ;
- la prévision se met à jour : `0,42 € bisher · 1,45 € hochgerechnet`, avec le
  véhicule le plus coûteux nommé ;
- le rappel est **sans blocage**, comme le cahier l'exige : *« Erinnerung ohne
  Blockade — neue Anfragen bleiben möglich »*.

**DÉFAUT n°14 — deux compteurs, deux nombres.** Premier rappel envoyé : le
message annonce `Stufe 2`, alors que le bouton juste à côté affichera
`1× erinnert`.

Aucun des deux n'est faux **dans son référentiel**. En interne,
`erinnerungsStufe` vaut `1` dès la *création* du Beleg, avant tout rappel : le
nombre de rappels envoyés est donc `stufe - 1`, et c'est bien ce que le bouton
calcule. Le toast montrait la valeur brute de la base. Il comptait juste — mais
pas la même chose que l'écran qui l'entoure.

**CORRECTION.** Le message compte comme le bouton : `1. Erinnerung`.

**DÉFAUT n°15, trouvé en corrigeant le précédent.** La clé `Erinnerung` était
traduite `Memory` / `Bellek` / `Pamięć` / `Memorie` — la traduction automatique
avait compris **mémoire d'ordinateur**, pas **rappel**. Le français était juste,
les quatre autres non. Cette clé sert aussi de **titre de colonne au Fuhrpark**
(rappels TÜV J-60/J-30) : le contresens était visible dans quatre langues sur
deux écrans.

**MÉTHODE NAVIGATEUR.** Un `MutationObserver` posé sur le conteneur `.toasts`
avant le clic, relevé 1,5 s après. Après correction :

```
boutonAvant : 🔔 Erinnern (1× erinnert)
toast       : 🔔 Erinnerung gesendet — FINALTEST-MA-01 · 2. Erinnerung
boutonApres : 🔔 Erinnern (2× erinnert)
```

**FAUSSE PISTE ÉCARTÉE.** J'avais d'abord conclu que le refus de la note
obligatoire était *silencieux* — aucun message à l'écran. C'était faux : je
lisais le DOM plusieurs secondes après le clic, le toast avait déjà disparu.
L'observateur l'a montré présent. Vérifié avant de rapporter, pas après.

**VERDICT — PASS après correction.** Défauts n°14 et 15, déployés et revérifiés.

---

# S-058 → S-059 — DU PLEIN AU BULLETIN DE PAIE

**Chaîne** — U-006, jusqu'à l'argent. Le MA dépose un justificatif **inférieur**
au montant versé. Question du cahier : que se passe-t-il *tout seul* ?

**SOLL.** Un écart apparaît au compte du salarié. **Rien** ne part en retenue
sans qu'un humain le décide. La paie ne reçoit la retenue que si le
Kraftstoff-Manager la propose, et le compte ne revient à zéro qu'après
confirmation de la Lohnbuchhaltung.

**IST — la frontière tient.** Mesuré pas à pas :

| Étape | Ce que l'app fait |
|---|---|
| Beleg 0,30 € sur 0,42 € versés | `Beleg gesendet — Differenz -0,12 € wird deinem Konto belastet` |
| Compte du MA | `-0,12 €` · *« wird mit der nächsten Freigabe verrechnet, **sobald freigeschaltet** »* |
| **Lohn → Abzüge** | `KRAFTSTOFF-ABZÜGE (0)` — **`Kein Abzug vorgeschlagen`** |
| Manager → `💶 Vom Lohn abziehen` | `⏳ LOHNABZUG VORGESCHLAGEN: 0,12 €`, compte **toujours** à −0,12 € |
| Lohn → Abzüge | `1 OFFEN · 0,12 €` · `⏳ WARTET AUF ENTSCHEIDUNG` · *vorgeschlagen von Administrator · 18:57* |
| Lohn → `💶 Abzug bestätigen` | `✓ ABGEZOGEN` · `✓ Lohnbuchhaltung` — compte à `0,00 €` |
| Côté MA | `✓ 0,12 € wurden mit deinem Lohn verrechnet (2026-08) — bestätigt von Lohnbuchhaltung` |

Le refus, lui aussi, exige son motif : `Ablehnen` reste inactif tant que
*« Warum wird nicht abgezogen? »* est vide — conforme au principe posé ce matin.

**DÉFAUT n°16 — le gestionnaire validait sans savoir qu'il n'y avait aucune
preuve.** Le bouton `Beleg senden` n'exige **que le montant** ; aucun fichier
n'est requis, alors que la consigne juste au-dessus dit *« Foto + Betrag »*.
C'est défendable sur un chantier — pas de réseau, des gants, un téléphone vide —
et le chemin `Belegverlust` existe pour le reçu perdu. **Je n'y ai pas touché.**

Ce qui ne l'était pas : quand rien n'est joint, la ligne des pièces jointes ne
rendait **rien**. Le gestionnaire lisait `Eingabe Mitarbeiter 0,30 € = OCR
gelesen —` et validait. Le tiret de l'OCR dit qu'on n'a rien **lu** ; il ne dit
pas qu'on n'a rien **reçu**. J'ai moi-même validé 0,30 € sans justificatif sans
que rien ne me le signale.

**CORRECTION.** L'absence se dit, juste au-dessus des boutons de décision :
`⚠ KEIN BELEG-FOTO — NUR DIE ANGABE DES MITARBEITERS`. La décision reste au
gestionnaire ; elle est informée.

**DÉFAUT n°17 — un placeholder franco-allemand.** `Tatsächlicher Trajet /
Bemerkung`. Le mot français avait traversé les cinq traductions — *« Actual
Trajet/Remark »*, *« Gerçek Trajet/Açıklama »*, *« Rzeczywisty trajet »* — et
contaminait un second écran allemand (`LeitstandZuordnung` : *« aus dem
genehmigten Trajet »*). Partout : `Fahrtstrecke`, et des traductions qui
traduisent.

**MÉTHODE NAVIGATEUR.** Cycle complet refait après déploiement : nouvelle
demande (le garde-fou d'adresse a joué — *« Ziel-Adresse muss genau sein:
Straße + Ort »*), acceptation avec note, justificatif de 0,25 € **sans fichier**,
puis lecture de la carte du gestionnaire. Tous les messages relevés par
`MutationObserver` sur `.toasts`, jamais par capture tardive.

**VERDICT — PASS après correction.** Défauts n°16 et 17, déployés et revérifiés.

---

# S-061 → S-063 — DU BESOIN PLANIFIÉ AU MATÉRIEL SORTI

**Chaîne** — U-008. L'EL planifie du matériel, le magasin le voit manquer, on
crée l'article, on le sort par QR, et l'app doit savoir en permanence *qui* a
*quoi* et *où*.

**S-061 — PASS.** Deux positions ajoutées sur `FINALTEST-BAU-001` (Funkgerät 2,
Warnweste 4). Une alerte naît immédiatement, sans qu'on la demande :

```
! Materialprüfung vor Einsatz erforderlich
  Warnweste  🚧 FINALTEST-BAU-001 · geplant 4 · nicht im Lagerbestand angelegt
  Funkgerät  🚧 FINALTEST-BAU-001 · geplant 2 · nicht im Lagerbestand angelegt
```

Elle nomme l'article, le chantier, la quantité prévue **et la cause exacte**.

**S-062 — PASS.** Article créé (`FINALTEST Funkgerät`, 5 pièces, minimum 3,
120 €/pièce). Les compteurs suivent : 24 articles, `LAGERWERT 600,00 €` — soit
5 × 120, la multiplication est juste.

**S-063 — PASS.** Code `M-4C3708` saisi à la main. Sortie : 2 pièces →
`FINALTEST-BAU-001`, destinataire `FINALTEST-MA-01`. Le stock se scinde
correctement :

```
📦 FINALTEST Funkgerät  3  Lager             —                  —                IM LAGER
📦 FINALTEST Funkgerät  2  FINALTEST-MA-01   FINALTEST-BAU-001  FINALTEST-MA-01  ZUGEWIESEN
```

`1 ARTIKEL DRAUSSEN · 1 BAUSTELLE MIT MATERIAL · 2 MENGE DRAUSSEN · 0 ÜBERFÄLLIG`.

**Ce qui est bien conçu, et mérite d'être noté.**

- Le scan **ne dépend pas d'une caméra** : le modal propose la saisie manuelle
  du code imprimé sous le QR. Sur le poste fixe du magasinier, ça marche.
- Code inconnu → `Kein Artikel zu diesem Code gefunden`. Le refus se dit.
- La liste des destinataires est **groupée** : `Auf dieser Baustelle eingeplant`
  puis `Andere (Grund Pflicht)`. Sortir du planning est possible — et coûte un
  motif. La traçabilité ne se dilue pas en silence.
- `Verfügbar` tombe à 3 pour un minimum de 3 : le radar **ne s'allume pas**,
  et c'est juste — la règle dit *sous* le minimum, pas *à* hauteur.

**DEUX FAUSSES PISTES ÉCARTÉES avant d'être rapportées.**

1. `Baustellen-Tage: Mo · Di` s'affichait pour `FINALTEST-BAU-002`, que je
   croyais planifié le seul lundi. Vérification dans le Wochenplan : BAU-002
   existe bien le mardi (`07:00-15:00`, `FINALTEST-MA-04`). L'en-tête disait vrai.
2. La liste des destinataires semblait désordonnée — trois `FINALTEST-MA` en
   tête, deux autres perdus dans l'alphabet. Ce n'était pas du désordre : ce
   sont les `optgroup`, que `innerText` ne restitue pas. Les trois en tête sont
   exactement les trois planifiés sur BAU-001.

**CONSTAT SANS CORRECTION — 28 valeurs de statut** dans une seule liste
déroulante, avec des doublons sémantiques visibles : `im Lager` / `zurück im
Lager`, et quatre manières de dire « partiellement » (`teilweise erhalten`,
`teilweise angenommen`, `teilweise geliefert`, plus `Ausgabe fehlgeschlagen`
à côté de `fehlgeschlagen`). Je n'y touche pas : c'est du **vocabulaire métier**,
et le réduire est une décision de le propriétaire, pas une correction de test.

**VERDICT — PASS sur les trois, aucun défaut.**

---

# S-064 → S-066 — LE RETOUR, ET LES DEUX SILENCES QU'IL CACHAIT

**Chaîne** — U-008, suite. Le salarié rapporte le matériel ; le magasin vérifie ;
le stock ne bouge qu'à ce moment-là.

**S-064 — PASS, avec une nuance.** Côté salarié, l'onglet `Material` prend un
badge et l'écran dit tout : `NOCH BEI MIR (1)`, 2 pièces, le chantier, l'heure de
prise, le code QR, et l'historique. **Aucune quittance n'est demandée** — et
c'est cohérent : la sortie a été faite en *« Direkt an Mitarbeiter »*. Le mode
*« Am Ausgabeort ablegen — spätere Bestätigung »* est celui qui la déclenche ;
il reste à éprouver.

**S-065 — DÉFAUT n°18.** Le retour exige quatre choses : chantier, quantité,
**photo**, état. La quantité avait déjà ses deux messages d'erreur. La photo —
la condition qui bloque le plus souvent — n'en avait **aucun**.

Le salarié voyait un bouton gris et une astérisque, sans savoir lequel des
quatre champs le retenait. Sur un téléphone, le formulaire défile : le champ
manquant est souvent hors écran quand on appuie.

Le refus était juste ; il était muet. **CORRECTION** : `Noch ein Foto des
Materials — ohne Foto kann die Rückgabe nicht geprüft werden.` Le message ne
s'affiche que si la quantité est valide — un seul reproche à la fois.

À noter, et c'est un écart intéressant entre deux modules : le **Tankbeleg**
carburant part avec le seul montant, sans aucune pièce ; le **retour de
matériel** exige vraiment la photo. Ici la règle stricte est la bonne — l'objet
revient physiquement, et quelqu'un doit voir dans quel état.

**S-066 — DÉFAUT n°19.** Côté gestionnaire, le refus appelait
`window.prompt("Grund der Ablehnung (optional)")` : fenêtre système illisible
sur un téléphone, annulable d'un geste, et le motif **facultatif**.

Trois modules, trois politiques du même acte :

| Module | Refus |
|---|---|
| Kraftstoff | `Ablehnungsgrund ist Pflicht` — obligatoire |
| Lohnbuchhaltung | bouton inactif tant que *« Warum wird nicht abgezogen? »* est vide |
| Material | `window.prompt` — **facultatif** |

Or c'est ici que le silence coûte le plus cher : **le salarié garde le matériel
sur les bras**. Refusé sans motif, il ne sait pas s'il doit le rapporter, le
nettoyer, ou attendre.

**CORRECTION.** Le motif se saisit dans l'écran, il est obligatoire, et la ligne
d'aide dit pourquoi : *« Der Mitarbeiter behält das Material — ohne Grund weiß er
nicht, was zu tun ist. »*

**Ce qui était déjà bien, et que je n'ai pas touché.** Les deux boutons de
décision restent inactifs tant que la photo n'est pas chargée : *« Foto wird
geladen — Entscheidung erst nach Sichtprüfung möglich. »* On ne décide pas de ce
qu'on n'a pas vu.

**Le chemin nominal, jusqu'au bout.** Photo jointe → `✓ Rückgabe zur Prüfung
eingereicht`. Côté salarié : `⏳ 2 zur Prüfung eingereicht — Bestand noch
unverändert`, et le matériel **reste** `NOCH BEI MIR`. Après `✓ Freigeben` :

```
📦 FINALTEST Funkgerät   5   Lager   —   —   Rückgabe   09.08.2026   ZURÜCK IM LAGER
0 ARTIKEL DRAUSSEN · 0 BAUSTELLEN MIT MATERIAL · 0 MENGE DRAUSSEN
```

Le stock n'a bougé qu'**à la validation**, jamais à la déclaration. C'est
exactement le SOLL.

**MÉTHODE NAVIGATEUR.** La photo obligatoire rendait la chaîne intestable sans
appareil : je l'ai fabriquée dans la page — `canvas` → `toBlob` → `File` →
`DataTransfer` → `input.files`, puis `change`. 7 780 octets de JPEG réel, traité
comme n'importe quelle photo de chantier.

**Le lint a rattrapé une de mes erreurs** : j'ajoutais une clé `Ablehnung senden`
qui existait déjà dans les cinq langues. Elle est réutilisée.

**VERDICT — PASS après correction.** Défauts n°18 et 19, déployés et revérifiés.

---

# S-067 — UNE RADIO CASSÉE REVENAIT AU STOCK COMME SI ELLE MARCHAIT

**Chaîne** — U-008, jusqu'au chiffre. Un article revient hors service : le coût
doit suivre, et l'objet doit sortir du stock utile.

**SOLL.** Un appareil rendu `defekt` reste physiquement au dépôt — mais il ne
compte plus comme disponible, le radar de réapprovisionnement en tient compte,
et on ne peut plus le ressortir sur un chantier.

**IST.** Une radio rendue `defekt`, photographiée, motivée *« Gehäuse gebrochen,
Antenne ab »* et validée par le gestionnaire remontait dans le stock exactement
comme un retour intact :

```
FINALTEST Funkgerät   Gesamt 5   Draußen –   Verfügbar 5   Mindest 3   120,00 €
LAGERWERT 600,00 €
```

`Verfügbar 5`, alors qu'il y en avait **4** en état de servir.

**Quatre conséquences, toutes silencieuses.** Le magasin croit avoir cinq
radios. Le `Nachbestell-Radar` ne se déclenche pas. On peut ressortir l'appareil
cassé sur le chantier suivant. Et le coût ne suit jamais.

**ERREUR — même famille que le TÜV ce matin.** Le mouvement de retour portait
son `zustand` depuis toujours ; `artikelStand()` ne le lisait pas. Une règle
incapable de se déclencher faute de recevoir ce qu'on lui envoyait déjà. C'est
la sixième fois aujourd'hui.

**DEUXIÈME COUCHE, trouvée en corrigeant la première.** `lagerInventar()`
recalculait `verfuegbar = bestand − draussen` de son côté, au lieu de lire
`imLager`. Deux calculs parallèles pour la même notion : ma correction n'aurait
atteint **ni** le tableau d'inventaire **ni** le radar. Tout passe désormais par
`artikelStand`, une seule fois. Sans le tour en production, je l'aurais manqué —
comme le premier `tuev_bis`.

**CE QUE JE TRANCHE**, puisqu'il fallait trancher :

- L'objet **existe encore**. Il est au dépôt, quelqu'un doit décider de le
  réparer ou de le jeter. Il ne disparaît donc pas de `Gesamt` — il sort du
  **disponible**, c'est tout.
- **Strictement `defekt`.** `beschädigt` et `unvollständig` restent disponibles :
  une caisse éraflée sert encore, et immobiliser du matériel utile sans que
  personne l'ait demandé serait pire que le mal.

**CORRECTION.** La casse a sa colonne dans l'inventaire — sans elle, `Verfügbar`
tombe sous `Gesamt` sans que rien ne l'explique, et le magasinier croit à une
erreur de comptage. Six bancs neufs, dont celui qui compte : le disponible tombe
sous le minimum, et le radar peut enfin parler.

**MÉTHODE NAVIGATEUR.** Sortie d'une pièce, retour en `defekt` avec photo
fabriquée dans la page, validation par le gestionnaire, puis lecture aux **trois**
endroits qui doivent s'accorder. Après correction :

```
en-têtes : Artikel · Kategorie · Gruppe · Gesamt · Draußen · Defekt · Verfügbar · Mindest …
ligne    : FINALTEST Funkgerät   5 Stück   –   1   4   3   120,00 €
scan     : « Sonstiges · 4 im Lager · 0 draußen »       sortie : placeholder « max 4 »
```

**RESTE À TRANCHER PAR LE PROPRIÉTAIRE.** `LAGERWERT` affiche toujours `600,00 €` —
c'est `bestand × prix`, et c'est cohérent avec la décision ci-dessus : l'objet
existe. Mais `wertVerfuegbar` est **déjà calculé** et n'est affiché nulle part.
Faut-il montrer la valeur *utile* du stock à côté de la valeur *comptable* ?
C'est une question de gestion, pas un défaut — je ne la tranche pas seul.

**VERDICT — PASS après correction.** Défaut n°20, déployé et revérifié.

---

# S-068 — L'ÉCRAN ORDONNAIT D'ÉCRIRE AU PORTEUR, SANS DONNER LE MOYEN

**Chaîne** — U-008. Un article n'est jamais rendu : la relance, puis quelle
conséquence.

**Ce qui existe et fonctionne.** Deux radars distincts, et ils ne mesurent pas la
même chose :

| Radar | Critère |
|---|---|
| `RÜCKGABE-RADAR` (Bestand) | dernier mouvement > 7 jours |
| `ÜBERFÄLLIG` (QR-Verfolgung) | *« Einsatz laut Plan vorbei »* — le chantier est fini |

La carte `RÜCKGABEN OFFEN` nomme le porteur, la quantité, la date de sortie, et
offre `↩ Zurücknehmen / Details` et `✕ Ausgabe stornieren` (motif obligatoire,
tracé au Journal).

**DÉFAUT n°21.** Le texte d'aide donne un ordre : *« Bei Nichtrückgabe direkt den
letzten Träger anschreiben. »* La carte nommait bien le porteur —
`👤 zuletzt bei FINALTEST-MA-02` — et **aucun bouton** ne permettait de le faire.

Les actions de contact disparaissent en silence dès que le porteur n'a ni
téléphone ni e-mail. Le gestionnaire lit un ordre, ne trouve pas le moyen de
l'exécuter, et ne sait même pas pourquoi — il peut croire à un bug d'affichage.

**CORRECTION.** Deux causes se cachaient derrière le même vide, et elles **ne se
soignent pas au même endroit** :

- porteur sans coordonnées → `📵 Keine Kontaktdaten hinterlegt`, avec l'endroit
  où corriger en infobulle (*« im Mitarbeiter-Stammblatt nachtragen »*) ;
- aucun porteur saisi à la sortie → `Kein Träger erfasst — Ausgabe ohne
  Empfänger gebucht`, c'est la procédure de sortie qu'il faut reprendre.

Je n'invente aucun contact. Je dis ce qui manque, et où le corriger.

**CONSTAT — la troisième conséquence n'existe pas.** Le scénario prévoyait
`Material · EL · Lohn`. Il n'y a **aucun** chemin du matériel vers la paie :
`grep` sur tout le module ne trouve ni `lohnabzug`, ni `vomLohn`, ni rien
d'équivalent.

Je ne l'implémente pas, et ce n'est pas de la prudence de façade : retenir du
matériel non rendu sur un salaire est très encadré par le droit du travail
allemand. Le carburant, lui, a ce chemin — mais il repose sur une **avance
d'argent** consentie, ce qui n'est pas la même chose juridiquement. **Décision
pour le propriétaire**, pas pour moi.

**MÉTHODE NAVIGATEUR.** Sortie de 2 pièces vers `FINALTEST-MA-02`, puis lecture
de la carte, boutons compris. Avant : deux boutons, rien d'autre. Après :

```
📦 FINALTEST Funkgerät | 🚧 FINALTEST-BAU-001 | 2 draußen · seit 09.08.2026
👤 zuletzt bei FINALTEST-MA-02 | ↩ Zurücknehmen / Details | ✕ Ausgabe stornieren
📵 KEINE KONTAKTDATEN HINTERLEGT
```

**VERDICT — PASS après correction.** Défaut n°21, déployé et revérifié.
Une question de droit du travail reste ouverte.

---

# S-069 / S-070 — LE SEUIL QUI PARLE, ET LE DOUBLE CLIC QUI NE COMPTE QU'UNE FOIS

**S-069 — PASS, et la correction précédente s'y démontre.** État après la casse :
`Gesamt 5 − Defekt 1 − Draußen 2 = Verfügbar 2`, pour un minimum de 3.

```
UNTER MINDEST 1
FINALTEST Funkgerät [NACHBESTELLEN]   5 Stück · 4 draußen · 1 defekt · 2 verfügbar · Mindest 3
NACHBESTELL-RADAR (1)
  📦 FINALTEST Funkgerät · Verfügbar 2 < Mindest 3 — fehlen 1 Stück · 2 draußen
```

L'alerte est chiffrée et propose les deux issues. **Sans la correction de
S-067, `Verfügbar` valait 3 et le radar restait muet** : le défaut n°20 se
démontre ici par sa conséquence, pas seulement par son symptôme.

**DÉFAUT n°22 — le mot « Chantier » dans les textes allemands.** Trouvé en
lisant ce radar, qui disait à un magasinier allemand : *« nachbestellen oder vom
**Chantier** zurückholen »*.

Ce n'était pas un mot isolé. Les **clés sources** — le texte allemand de
référence — portaient le mot français à sept endroits visibles :

- le radar de réapprovisionnement ;
- le cockpit financier de la direction, **trois fois dans le même paragraphe**
  (*« je Chantier laufen »*, *« Kraftstoff des Chantiers »*, *« was ein Chantier
  verbraucht »*) ;
- l'avertissement de facture annulée (*« sie darf diesem Chantier nicht »*) ;
- la Zuordnung du carburant ;
- la clé A-Nummer du LN-Management, en deux variantes ;
- la note d'affectation manuelle, écrite au Verlauf.

Et la contagion allait plus loin : la traduction automatique, prenant le mot pour
un nom propre, l'a recopié tel quel en anglais, turc, polonais et roumain —
*« the Chantier's universal key »*. Huit valeurs portent désormais le mot local :
`site`, `şantiye`, `budowa`, `șantier`.

**CORRECTION.** Le mot allemand est `Baustelle`, et il est **féminin** là où
`Chantier` était traité comme masculin : *vom* → *von der*, *diesem* → *dieser*,
*ein Chantier* → *eine Baustelle*. Les clés ont été renommées partout — code,
`i18n.js`, `i18n.auto.js` — d'un seul geste, sinon les traductions se
décrochaient de leur source. Le français garde « chantier » : c'est sa
traduction, elle est juste.

C'est le **troisième mélange de langues** de la journée, après `Trajet` et
`Erinnerung` traduit par « mémoire d'ordinateur ».

**S-070 — PASS, et c'est du solide.** Deux personnes qui scannent le même
article en même temps, éprouvé par le cas réel le plus fréquent : le magasinier
qui appuie **trois fois** sur le bouton. Disponible = 2, demande = 2, trois clics
dans le même tick :

```
✓ Ausgegeben an FINALTEST-BAU-002 · 2
Diese Menge ist nicht im Lager verfügbar
Diese Menge ist nicht im Lager verfügbar
```

**Une seule sortie**, deux refus **explicites** — pas un silence. Et le compte
final tombe juste : `Gesamt 5 = 4 draußen + 1 defekt + 0 verfügbar`.

Le verrou (`seriellesRepository`, écritures sérialisées) fait exactement ce que
son commentaire promet. C'est rare assez pour être dit.

**VERDICT — PASS sur les deux.** Défaut n°22 (langue), déployé et revérifié.

---

# DEMANDE DE LE PROPRIÉTAIRE (09.08) — L'UMBUCHUNG A → B, ET LE REMPLISSAGE DU PDF NACHWEIS

## 1. Umbuchung d'un chantier A vers un chantier B — **PASS**

Le matériel passe d'un chantier à l'autre **sans repasser par le dépôt**.
`transferBuchen()` existe, elle est branchée, et elle fait ce qu'elle promet.

**Où elle vit** : onglet `📋 Bericht` de la QR-Verfolgung, sur un petit `⇄` dans
la pastille de chaque article encore dehors. Placement à connaître — ce n'est
pas dans `📊 Übersicht`, où l'on suit pourtant le matériel dehors.

**Les garde-fous, éprouvés un par un :**

| Ce que j'ai tenté | Ce que l'app répond |
|---|---|
| Transférer sans motif | `Der Grund des Transfers ist Pflicht` |
| Transférer sans destinataire | `Empfänger ist Pflicht — wer nimmt das Material auf der Ziel-Baustelle an?` |
| Transférer **A → A** | `Quelle und Ziel sind identisch` |

Le second message est un modèle du genre : il n'énonce pas une contrainte, il
explique **pourquoi** elle existe.

**Deux détails bien pensés.** La `Ziel-Baustelle` est un champ libre, mais avec
un `datalist` des chantiers réels — pas de chantier fantôme par faute de frappe.
Et changer la cible **remet le destinataire à zéro** : la liste se regroupe alors
sur `Auf der Ziel-Baustelle eingeplant`, qui proposait exactement `✓ MA-01` et
`✓ MA-04`, les deux planifiés sur BAU-002.

**Le résultat, avant → après :**

```
avant :  BAU-001  ➡5 ↩3 OFFEN 2        BAU-002  ➡2 ↩0 OFFEN 2
après :  BAU-001  ➡5 ↩5 OFFEN 0 ✓      BAU-002  ➡4 ↩0 OFFEN 4
```

Le Journal écrit **deux lignes liées** — un retour de A, une sortie vers B —
portant le même motif, la puce `⇄ TRANSFER`, le destinataire et l'état.

**DÉFAUT n°23, trouvé là.** La colonne `EMPFÄNGER` du Journal affichait
`wilfried_r@yahoo.fr` sur la ligne de retour. Le rendu retombait sur l'auteur :
`{b.empfaenger || b.wer || "—"}`. Or sur une Rückgabe, `empfaenger` est `null`
**par construction** — le repository l'écrit ainsi.

Deux erreurs dans un seul repli : c'est **faux** (celui qui saisit n'est pas
celui qui reçoit), et c'est une **donnée personnelle** exposée dans un tableau
dont l'en-tête dit *« für Teamleitung & Geschäftsführung »*.

**CORRECTION.** Un retour va au dépôt : la colonne dit `Lager`. L'auteur garde
sa place, mais dans la colonne Documentation (`erfasst von`) — l'information a
de la valeur, elle n'avait pas la bonne colonne. Vérifié après déploiement :

```
↩ Rückgabe  FINALTEST Funkgerät  2  FINALTEST-BAU-001  Lager             …
➡ Ausgabe   FINALTEST Funkgerät  2  FINALTEST-BAU-002  FINALTEST-MA-04   …
```

## 2. Remplissage du PDF Nachweis — **PASS après correction**

**Méthode.** Le PDF ne se lit pas à l'œil ici : je l'ai **intercepté** au vol
(`URL.createObjectURL`), puis décodé octet par octet en extrayant les opérateurs
de texte `(…) Tj`. 49 Ko, une page, 147 chaînes.

**Ce que le gabarit contient réellement** — et c'est juste :

```
Josan GmbH · Stundenzettel – Zusammenstellung · Mitarbeiter: FINALTEST-MA-01 · Jahr: 2026
Grundlohn 14 Stunden · Zus. Lohnk. 0 · Ges. Lohn 14 Stunden
damier : 100 = 14 · les autres codes vides · Krank/Urlaub/Feiertag/UP · bloc AZK
Mo 10.08.  100 SI  22:00 05:00  Pause 0,5  Std 6,5  NZ 5,57  FINALTEST-BAU-001
Mo 10.08.  100 SI  08:00 16:00  Pause 0,5  Std 7,5             FINALTEST-BAU-002
Gesamt  1 (Pause)  14 (Std)  5,57 (NZ)
Lohnkosten · AZK : Soll 0 · Ist 14 · Überschreitung 14
```

Les totaux tombent juste : 6,5 + 7,5 = 14, pauses 0,5 + 0,5 = 1.

**DÉFAUT n°24.** La case `Monat:` portait **`2026-08`**, là où l'écran affiche
`August 2026`. `kopf.monat` vaut bien `2026-08` — c'est la valeur technique
juste, celle qui trie les fichiers chronologiquement, et elle **reste** telle
quelle dans le nom du fichier. Mais le PDF l'imprimait aussi dans le document.
Un Stundenzettel remis à un salarié, à la comptabilité ou à un contrôleur ne
porte pas une date ISO.

**CORRECTION + banc.** Le mois passe par un formateur. Le banc éprouve la règle,
pas une copie : les douze mois, un mois impossible (`2026-13`) qui **ne devient
pas vide**, et l'entrée vide qui n'invente rien. Vérifié dans les octets du PDF
après déploiement : `Monat: August 2026`.

**DEUX POINTS QUE JE SIGNALE SANS TRANCHER.**

1. **Le Nachweis compte des heures à venir.** Nous sommes le 09.08 ; le PDF
   porte les Schichten du **10.08**, non encore exécutées, comme heures faites.
   Ce n'est pas faux pour un récapitulatif de mois en cours — mais un document
   officiel produit aujourd'hui et daté d'août affiche du travail futur. La
   règle ⓪ ajoutée ce matin bloque la **clôture** du mois dans ce cas ; elle ne
   dit rien de la **génération** du PDF. Faut-il un filigrane « Zwischenstand »
   tant que le mois n'est pas clos ?

2. **`Lohnkosten-Gesamt 0,00 €`** avec 14 heures travaillées, parce qu'aucun
   Stundenlohn n'est réglé pour ce compte de test. L'app **dit** l'absence de
   contrat (*« Kein Vertrag hinterlegt — das AZK rechnet erst… »*) mais **ne dit
   rien** de l'absence de taux horaire. Un Nachweis à 0,00 € peut donc partir
   sans un mot. Le même motif que toute la journée — mais ici la correction
   touche la paie, je ne la pose pas seul.

**VERDICT — les deux fonctionnent.** Défauts n°23 et 24, déployés et revérifiés.

---

# DEMANDE DE LE PROPRIÉTAIRE — TOUTES LES FONCTIONS DU NACHWEIS

**Méthode.** J'ai fabriqué de quoi remplir *chaque* case, par la chaîne réelle :
contrat `Vollzeit 168 h` + taux 18 €/h ; un congé demandé **par le salarié** puis
approuvé ; un arrêt maladie idem ; une formation saisie en Verwaltung ; un jour
de bureau saisi **et validé**. Puis lecture du PDF octet par octet.

## Ce qui se remplit — vérifié case par case

| Case | Attendu | PDF |
|---|---|---|
| `100 SI` | 2 Schichten, 6,5 + 7,5 | **14** ✓ |
| `URLAUB` | 3 jours ouvrés × 8 | **24** ✓ |
| `KRANK` | 2 jours × 8 | **16** ✓ |
| `UP` (Schulung) | 2 jours × 8 | **16** ✓ |
| `BÜRO` | 7,5 h validées | **7,5** ✓ *(après correction)* |
| `FEIERTAG` | — | **0**, et il ne peut pas en être autrement |
| `Gesamt` | 14+24+16+16+7,5 | **77,5** ✓ |

Les neuf lignes journalières sont toutes présentes, triées, avec horaires,
pause, majorations et libellé (`Urlaub`, `Krank`, `Unproduktiv (Schulung)`,
`Büro`).

**Lohnkosten** — le taux se propage partout : `Grundlohn 77,5 × 18,00 =
1 395,00 €`, `NZ 5,57 h → 25,07 €` (5,57 × 18 × 25 %), `Lohnkosten-Gesamt
1 420,07 €`. Vérifié à la main : juste.

**AZK** — la chaîne complète fonctionne :

```
Sollstunden (Vertrag) 168 · Iststunden 77,5 · Überschreitung 0
AZK Vormonat 0 · Aufbau (−) 0 · Abbau (+) 90,5 · AZK NEU −90,5
« Unterdeckung: das Konto ist im Minus. »
Journal : 2026-08 · AZK Abbau −90,5 · « Ist 77.5 h unter Soll 168 h (Vertrag) »
          · System (berechnet) · Saldo davor 0 → danach −90,5
```

168 − 77,5 = 90,5, et `neu = vormonat + aufbau − abbau` tient. Le journal porte
son motif, son auteur et les deux soldes, comme le Bloc 12 l'exige.

## DÉFAUT n°25 — le damier du PDF perdait les heures de bureau

`Büro` n'était sur **aucune case** de la grille du document officiel. La donnée
existait : `nachweisVorlage` la calcule, son commentaire l'annonce (*« n°71 : les
heures Büro validées ont leur compteur au damier »*), et l'écran affichait
`BÜRO 7,5`. Seul le PDF la perdait — alors que **trois cases restaient vides
juste à côté**.

Conséquence : le damier totalisait **70 h** quand le tableau journalier, dix
lignes plus bas, affichait **`Gesamt 77,5`**. Deux chiffres qui se contredisent
sur la même page d'un document remis à un salarié.

Même famille que le TÜV, la casse du matériel et le contact du porteur : une
valeur calculée qui n'atteint jamais l'écran chargé de la dire. La grille est
écrite à la main, la liste des cases est produite par le code, et personne ne
vérifiait la correspondance.

**Le banc ne vérifie pas « Büro est là »** — il vérifie que **rien ne se perd** :
chaque case produite doit trouver sa place, et aucune ne doit y figurer deux fois
(un total compté double serait pire que manquant).

## FAUSSE PISTE — j'ai failli corriger une décision de le propriétaire

`Büro` manque **aussi** au panneau Lohnkosten du PDF, alors que l'écran affiche
`Büro 7,5 · 18,00 € · 135,00 €`. J'allais le « corriger ». Le code disait :

```js
// l'ordre EXACT du gabarit, Büro exclu (n°98)
const lz = d.lohnkosten.zeilen.filter((z) => z.label !== "Büro");
```

C'est **délibéré et référencé** — la consigne n°98 de suivre strictement le
gabarit. Les deux décisions ne se contredisent pas : n°71 met Büro au damier,
n°98 l'exclut du panneau. Et le total reste juste, puisque les 7,5 h sont déjà
dans les 77,5 h du Grundlohn.

## CONSTAT — la case `Feiertag` ne peut jamais se remplir

Elle existe au catalogue (`funktionen.js`, `bezahlt: true`), le Nachweis sait la
traiter (un test unitaire l'alimente à la main), et l'écran **Konditionen** offre
même une colonne `FEIERTAG` réglable par Vertragsart dans la matrice *« ABSENZEN
& LOHN — WANN WIRD BEZAHLT? »*.

Mais `kategorienAusDaten()` — la seule source de catégories — produit `Büro`,
`Krank`, `Urlaub` et `UP`. **Jamais `Feiertag`.**

Et pourtant la liste des jours fériés **existe** : `sd.zuschlaege.feiertage`,
réglable à l'écran `🎌 FEIERTAGE`, avec les dates 2026 déjà saisies. Elle sert au
**Feiertagszuschlag** (majoration quand on *travaille* un jour férié) — jamais au
jour férié **chômé** du damier.

Résultat : un jour férié tombant un jour ouvré n'apparaît nulle part sur le
Stundenzettel, et la colonne `FEIERTAG` de la matrice des contrats ne gouverne
rien. **Fonction dormante**, au sens exact du cahier : visible dans le code et
dans les réglages, inexistante à l'usage.

**Je ne la câble pas seul.** Porter automatiquement chaque férié ouvré comme 8 h
dépend du contrat — la même règle que pour `Krank`, payé au seul Vollzeit. C'est
une décision de paie, pas une correction de test.

**VERDICT — toutes les fonctions du Nachweis se remplissent.** Défaut n°25
déployé et revérifié ; une fonction dormante nommée ; une fausse piste écartée.

---

# F08 · DURCHFÜHRUNG — S-071 : DEUX ÉCRANS, DEUX SALAIRES POUR LE MÊME MOIS

**Chaîne `U-009`.** Pour constater une Durchführung il faut une Schicht
**terminée** — la seule semaine existante (KW 33) était dans le futur. Créé
`KW 32` (03.08–09.08, avant le Stichtag du 04.08) avec `FINALTEST-BAU-003`,
lundi 08:00-16:00, `FINALTEST-MA-01` + `FINALTEST-MA-04`.

**Relevé AVANT tout constat, sur `Lohnbuchhaltung`, après rechargement complet
(le premier relevé était un cache périmé — écarté) :**

| Écran | Einsätze | Netto h | Brutto |
|---|---|---|---|
| **Lohn-Monat** (« LOHN-GRUNDLAGE AUGUST 2026 ») | 6 | **44:00** | **412,07 €** |
| **Lohn (automatisch)** (« LOHN-MONAT — AUTOMATISCH ») | 4 | **29:00** | **277,07 €** |

Même profil, même mois, deux totaux, **chacun avec son propre bouton DATEV**.
L'écart : exactement les deux Schichten du 03.08 — 15:00 h, 135,00 €.

**Cause — deux portes, une seule connaissait le Stichtag.** La porte source
(`torBestaetigt`, `lib/woche.js`) protège le passé : une Schicht d'avant le
04.08.2026 compte même non confirmée, parce que la confirmation n'existait pas
encore à cette date (décision du Wortlaut, Bestandsschutz). Le module Lohn
(`zaehltMit`, `modules/lohn/logic.js:138`, option « nur bestätigte Stunden
zählen ») re-jugeait la même Schicht avec sa propre règle — **sans connaître le
Stichtag** — et la retirait faute de confirmation enregistrée.

Conséquence hors test : une Schicht planifiée avant le 04.08, jamais confirmée
parce que la Bestätigung n'existait pas encore, disparaît de la paie
automatique et de son export DATEV. Le Mitarbeiter n'est pas payé pour une
Schicht que la règle du Stichtag avait explicitement voulu protéger.

**CORRECTION — la protection se décide une fois, à la source.** Nouvelle
fonction exportée `istBestandGeschuetzt(monday, e)` dans `lib/woche.js`,
appelée une seule fois par Einsatz au moment où `allEinsaetze` les construit ;
le résultat voyage sur l'Einsatz (`e.bestandGeschuetzt`). `zaehltMit` lit ce
drapeau au lieu de rejuger la date : `!e.bestandGeschuetzt` s'ajoute à la
condition qui déclenche le re-contrôle de confirmation. Après le Stichtag, rien
ne change — comportement identique aux tests ④/⑤ déjà en place.

3 tests ajoutés (`audit.lohn.test.js`) : la Schicht protégée compte aux deux
portes sans confirmation ; `istBestandGeschuetzt` bascule correctement avant/
après le Stichtag et avec la porte débranchée ; le comportement post-Stichtag
reste inchangé. Suite complète : 5098/5098 verts (build clean).

**VERDICT — défaut majeur corrigé, déployé et revérifié.** Après déploiement,
les deux écrans affichent `6 · 44:00 · 412,07 €`. Le `MONATSABSCHLUSS` est passé
de `15 OFFEN` à `16 OFFEN` : une Schicht de plus est visible, donc un point de
contrôle de plus à trancher — c'est le comportement juste, elle était invisible.

**le propriétaire, à cette occasion : « deploie tjrs toi meme »** — autorisation
durable, plus de demande d'accord avant `wrangler deploy`.

---

# S-071 / S-072 — LE CONSTAT COMMANDE LA PAIE, ET L'ACCUSATION PARTAIT SEULE

**La mesure, sur la Schicht du 03.08.** `FINALTEST-MA-04` constaté
**durchgeführt**, `FINALTEST-MA-01` constaté **nicht durchgeführt** :

| | avant constat | après |
|---|---|---|
| **MA-01** (✗ non effectué) | 3 · 21:30 · 412,07 € | **2 · 14:00 · 277,07 €** |
| **MA-04** (✓ effectué) | 2 · 15:00 | **2 · 15:00 — inchangé** |
| Somme | 6 · 44:00 | **5 · 36:30** |

Exactement les 7:30 h et 135,00 € de MA-01 retirés, rien d'autre touché, **et
les deux écrans restent d'accord** — le correctif précédent tient sous une
seconde variable. **S-071 PASS** (constater le normal ne recalcule rien) ·
**S-072 PASS** (la Schicht non effectuée quitte la paie et les deux DATEV).

## DÉFAUT n°27 — « Grund (Pflicht) » était pré-rempli sur la pire des six

Trouvé en jouant S-072, pas en lisant le code. Le `<select>` du motif partait
sur `nicht_erschienen` (`useState("nicht_erschienen")`) et n'avait **aucune
option vide** : le garde-fou `if (!grundId)` était du **code mort**, il ne
pouvait jamais se déclencher. L'étiquette disait « Pflicht » et ne demandait
rien.

Cliquer « Speichern & Mitarbeiter informieren » sans avoir rien choisi
envoyait trois choses :

1. le motif **« Nicht erschienen (ohne Abmeldung) »** sur la Schicht ;
2. une **notification au Mitarbeiter** portant ce motif ;
3. une **pénalité de −5 sur sa note**, avec ce texte en note
   (`repository.js`, `bewertungEinmalig`).

Les six motifs ne se valent pas : *« Krank gemeldet »* — il a prévenu — et
*« ohne Abmeldung »* — il a disparu sans un mot — sont opposés, et c'est ce
texte qu'un humain lit avant de décider. La décision du 09.08 sur la notation
prise à revers : **nommer n'est pas condamner, mais l'app condamnait sans que
personne n'ait nommé.**

**CORRECTION, aux deux portes.** L'écran : option vide `— Grund wählen —`,
état initial `""`, bouton **désactivé** qui affiche `Zuerst einen Grund wählen`
au lieu d'attendre le clic pour le reprocher (+ 2 clés × 5 langues dans
`i18n.auto.js` — sinon un Mitarbeiter turc lit de l'allemand, comme pour
« Chantier »). Et surtout la règle en **logique pure** (`ausfallGrundFehler`,
`modules/durchfuehrung/logic.js`), appelée par le **repository** — point de
passage unique du magasin. Une règle écrite dans le seul composant aurait fui
par le premier autre appelant, exactement comme le verrou rétroactif
(JOSAN-P1-023) et comme le refus de Schicht.

**Revérifié en production** (build `wocVsZeZ`) : `select` vide, première option
`— Grund wählen —`, bouton `Zuerst einen Grund wählen` désactivé ; il se
rouvre dès qu'un motif est nommé. 3 tests ajoutés, suite complète
**5104/5104**.

---

# S-073 / S-074 — L'AUSFALL PAYÉ ATTENDAIT UNE PROMESSE QU'IL N'A PAS À DONNER

**Univers.** `FINALTEST-BAU-004`, mardi 04.08 — donc **après** le Stichtag, donc
soumis à confirmation — statut `Ausfallschicht bezahlt`, `FINALTEST-MA-01`,
08:00-16:00, jamais confirmée. Et `FINALTEST-BAU-005`, mercredi 05.08, même
personne, `Ausfallschicht unbezahlt`.

**S-074 — PASS d'emblée.** L'Ausfall non payé ne produit rien, le Storniert non
plus.

**S-073 — FAIL.** Attendu : 7:30 h × 18 € = 135,00 € de Grundlohn, sans
majoration (§2.7). Mesuré : MA-01 restait à `2 · 14:00 · 252,00 €`. **Rien.**

L'écran des Bestätigungen a donné la preuve, en nommant la Schicht en attente :

```
FINALTEST-MA-01 · 1 offen
Di 08:00-16:00 · FINALTEST-BAU-004 · vorbei
```

Elle attendait une confirmation — et n'était pas payée tant qu'elle ne l'avait
pas.

**Or le code portait la règle inverse, deux fois.** Le test ⑦ l'écrit dans son
message d'assertion : *« eine bezahlte Ausfallschicht ist nicht mehr
bestätigbar — sie muss trotzdem zählen »*. Et la légende de l'écran de paie
l'affiche : *« Ausfall (bezahlt) = Grundlohn »*.

**L'exemption existait. Elle était morte.** `zaehltMit`
(`modules/lohn/logic.js`) commence par `if (!w.lohn) return false;` et ne
rencontre la ligne `!istAusfallBezahlt(e)` qu'après. Or `woche.js` avait déjà
remplacé `wirk` par `NICHT_BESTAETIGT` (`lohn: false`) : la fonction sortait au
premier `if`. Et `istAusfallBezahlt`, qui relit `e.wirk`, répondait faux pour
exactement la même raison — deux preuves indépendantes que la règle ne pouvait
pas s'appliquer.

**Les tests ⑦ passaient** parce qu'ils jouent porte DÉBRANCHÉE (`TOR = null`) :
ils ne posaient pas la question que la production pose.

**Troisième fois de la journée** qu'une règle écrite en aval est annulée par une
porte en amont — après le Stichtag (défaut n°26) et le motif de refus
(n°27). La leçon du 09.08 se confirme : **compter les portes d'abord.**

**CORRECTION.** L'exemption vit désormais à la porte elle-même
(`lib/woche.js`), au même endroit que celle du Stichtag : une Schicht dont
`basis.lohn && !basis.zuschl` — la signature exacte de l'Ausfall payé — n'est
plus soumise au verrou de confirmation. Ses heures viennent de la **décision
d'annuler**, pas de l'engagement du Mitarbeiter. Elle reste **confirmable**
(son `zaehlt` la garde dans `wochenStatus`) : on ne lui retire rien, on cesse
de la punir.

**REVÉRIFIÉ EN PRODUCTION** (build `4iPDZ_32`), sur les deux écrans :

| MA-01 | avant | après |
|---|---|---|
| Einsätze | 2 | **3** |
| Netto h | 14:00 | **21:30** |
| Grundlohn | 252,00 € | **387,00 €** |
| Zuschläge | 25,07 € | **25,07 € — inchangé** |
| Brutto | 277,07 € | **412,07 €** |

Exactement +7:30 h et +135,00 €, **et pas un centime de majoration**. L'écran
« Lohn (automatisch) » nomme désormais la ligne : `AUSFALL BEZ. 7:30`. Une
Schicht normale non confirmée reste refusée — la porte n'a pas cédé.

5 tests ajoutés. Suite complète **5123/5123**.

---

# S-075 — UN PROBLÈME QUE PERSONNE NE VOYAIT

**Univers ajouté.** `FINALTEST-BAU-006`, dimanche 09.08, **18:00-02:00** —
c'est-à-dire une Schicht **en cours au moment du test** (il est 23:05), avec
`FINALTEST-MA-01` et `FINALTEST-MA-04`. Le scénario demande un problème signalé
*pendant* la Schicht : il fallait une Schicht qui tourne, pas une qui soit
finie.

**La jambe qui manque, et pourquoi.** L'onglet Disposition ne propose que
**14 profils** — ni Mitarbeiter ni Sakra. Le geste « le MA signale un problème
depuis le chantier » reste donc injouable tant que les comptes
`FINALTEST-MA-0x` n'existent pas. Le code montre que ce chemin existe : le
Cockpit lit `msgs` et affiche « ⚠ Problem gemeldet — <nom> : <texte> » pour tout
message de MA dont le sujet est `problem`. Ce qui a été joué ici, c'est l'autre
moitié : **le constat que l'Einsatzleitung pose elle-même**, le statut
`Problem` sur la Schicht.

## DÉFAUT n°31 — le statut `Problem` n'avait aucun destinataire

Schicht passée à `Problem`. Mesuré immédiatement après, sur **trois écrans et
la cloche** :

| Ce qui devrait porter le problème | Ce qui s'affichait |
|---|---|
| Cloche (`notifv2`) | **89 avant, 89 après** — rien d'émis |
| Cockpit Einsatzleitung | « Keine Konflikte — **sauber geplant** » · 0 KRITISCH · **0 WARNUNGEN** |
| Koordination Teamleiter | « ESKALATIONEN & RADAR **(0)** — Keine Eskalation, **alles im grünen Bereich** » |
| Überwachung | rien |

Une Schicht **en cours**, marquée en défaut par la personne qui la pilote, et
l'écran dont le métier est l'escalade annonçait que tout allait bien.

**Le statut n'était qu'une couleur.** Un seul consommateur dans tout le dépôt :
la règle §15 de la Fahrgemeinschaft (`Schicht auf „Problem" — Fahrgemeinschaft
prüfen`), qui ne se déclenche que s'il existe un covoiturage ce jour-là. Le
Wochenplan lui donnait une pastille orange, et c'était tout.

**L'ironie du Cockpit.** Il savait déjà nommer un problème — mais seulement
celui **remonté par un Mitarbeiter** (`msgTopic(m) === "problem"`). Le constat
de l'Einsatzleitung, lui, n'avait pas de ligne. Deux façons d'apprendre la même
chose, une seule écoutée.

**Ce qui marchait déjà :** la **trace**. `setDay` appelle `schichtStatusSpur`
sur *tout* changement de statut — ancien, nouveau, auteur, horodatage, motif.
Le journal savait ; personne n'était prévenu.

**CORRECTION — une liste, deux écrans, une notification.**

1. `problemSchichten(week)` vit dans `lib/woche.js`, **à côté du catalogue de
   statuts**, et se construit sur `blockDays` — la même source que tout le
   reste. Une règle écrite dans un composant aurait divergé de l'autre dès la
   première retouche (c'est exactement ce qui a produit le n°116, « storniert =
   storniert partout »).
2. **Cockpit Einsatzleitung** : la Schicht rejoint `warns`, nommée avec son
   chantier, son jour et son horaire.
3. **Radar Teamleiter** : `eskalationen()` prend `problemSchichten` et pousse
   une entrée **rouge** vers le plan. Elle passe **avant** les escalades orange.
4. **Notification** à la bascule, émise à la porte d'écriture (`setDay`) :
   `schichtProblemNotif` → `dispo:teamleiter`, priorité `kritisch`. **Pas au
   Mitarbeiter** : un problème sur un chantier n'accuse personne, et une
   notification personnelle se lirait comme une accusation — la décision du
   09.08 sur la notation vaut ici aussi.
5. `Problem` rejoint les statuts qui **demandent leur motif** : une escalade
   sans cause n'est pas exploitable par celui qui la reçoit. Le motif voyage
   jusqu'au Verlauf **et** jusqu'au texte de la notification.
6. 2 clés × 5 langues (`i18n.auto.js`).

**REVÉRIFIÉ EN PRODUCTION** (build `CW8YYU-c`, caches et service worker vidés) :

| | avant | après |
|---|---|---|
| Cockpit — KPI Warnungen | 0 | **1** |
| Cockpit — texte | « Keine Konflikte — sauber geplant » | **« 🚧 Schicht auf Problem-Status: FINALTEST-BAU-006 — Sonntag · 18:00-02:00 — Ursache klären »** |
| Radar Teamleiter | (0) « alles im grünen Bereich » | **(1) « 🚧 1 Schicht(en) auf Problem-Status — Ursache klären »** + bouton `Öffnen` |
| Cloche `notifv2` | 89 · 0 `schicht_problem` | **90 · 1** |

La notification arrive en tête de la cloche du Teamleiter, section **ALS
NÄCHSTES**, sous-titrée « blockiert einen Vorgang », avec ses trois actions :
`✓ Zur Kenntnis genommen`, `Öffnen`, `⏰ Erinnerung`. Son `ziel` porte
`weekTag`, `block` et `tag` — le clic ouvre la Schicht exacte, pas la semaine.

Et le retrait du statut fait disparaître la ligne des deux écrans : le radar est
**dérivé du plan**, pas un drapeau stocké — il ne peut pas rester allumé après
coup.

11 tests ajoutés (`audit.problem-schicht.test.js`), dont ③ qui interdit de
confondre `Problem` avec les trois statuts d'annulation — une Schicht en
Problem **a lieu et se paie** — et ④ qui vérifie que la liste lit bien la même
source que `blockDays`. Suite complète **5134/5134**.

**S-075 — PASS après correction**, pour ses deux moitiés jouables ; la moitié
« le MA signale depuis le chantier » reste **BLOCKED** faute de compte
Mitarbeiter.

---

# S-076 → S-080 · LA CASCADE D'UNE SCHICHT ANNULÉE

Le grand scénario n°8 du Wortlaut, joué en entier : « Créer une Schicht
complètement préparée — confirmée, Fahrgemeinschaft validée, Kraftstoff accepté,
Material réservé — puis la passer en Storniert. Contrôler UNE PAR UNE les
conséquences. »

**L'univers monté pour ça, en production.** `FINALTEST-BAU-007`, mercredi
12.08.26, 07:00-15:00, InfraGo. Deux hommes : **Dorian Hellmann** (première
session Mitarbeiter du test final) et `FINALTEST-MA-04`. Les deux confirment.
Dorian dépose une demande de carburant de **28,48 €** (178 km, DA-AB 1070) — le
Kraftstoff l'**accepte**, l'argent part. MA-04 en dépose une de **11,23 €** qui
reste **eingereicht**. Une **Fahrt** est créée pour 05:30, Dorian au volant,
MA-04 passager. Puis la Schicht passe en **Storniert**.

## Ce que la première session avait déjà trouvé (défauts n°32 à n°34)

Le premier écran Mitarbeiter jamais ouvert du test final en a livré trois d'un
coup — tous sur la même carte, tous invisibles depuis un écran de Disposition.

**n°32 — la carte annonçait le mauvais jour.** « IN 2 TAGEN » en titre, « In 3
Tagen Einsatz » trois lignes plus bas, pour la même Schicht.
`Math.floor((start-now)/864e5)` mesure une **durée**, pas une distance de jours :
dimanche 23:55 pour un mercredi 07:00 fait 2 j 7 h, donc « mardi ». Le cas qui
coûte est le voisin — une Schicht **demain** 06:00 regardée ce soir 23:00 ne
laisse que 7 h, la durée arrondie tombe à 0, et l'écran annonce **« HEUTE »** la
veille au soir. `tageBis()` compte de minuit à minuit ; `Math.round` absorbe les
journées de 23 et 25 heures des changements d'heure (9 tests, dont le 29.03 et
le 25.10).

**n°33 — la carte faisait faire un calcul à son lecteur.** Le nombre corrigé, il
en restait deux côte à côte : « IN 3 TAGEN » (jours calendaires) et « in 2 Tagen
7 Std » (durée restante). Les deux justes, deux règles, et au Mitarbeiter de
deviner laquelle désigne son jour de travail. Le hasard achevait la confusion :
mercredi est **aussi** le troisième jour de la semaine. Et le nombre est
instable par nature — mesuré 3 à 23:57, 2 trois minutes plus tard. Au-delà de
demain, la carte **nomme** le jour : « Mittwoch 12.08.26 ». Un nom ne se
recalcule pas à minuit.

**n°34 — la cloche demandait de confirmer une Schicht déjà annulée.** Le plan de
Dorian était juste (pastille STORNIERT, boutons retirés) ; sa cloche portait
**deux lignes sur la même Schicht**, toutes deux dans « ZU ERLEDIGEN » :

```
Baustelle storniert      — « Dieser Einsatz findet nicht statt. »
Neue Schicht zugewiesen  — « bitte bestätigen. »   [Bestätigen] [Ablehnen]
```

Boutons **actifs**. Un homme qui répond depuis sa cloche plutôt que depuis son
plan confirmait une mission qui n'existe plus. C'est la faute habituelle de ce
dépôt prise par l'autre bout : l'écran principal appliquait bien la règle, un
**second point de sortie** ne la connaissait pas. Une consigne périmée se
retire, elle ne se commente pas. Deux manques du message d'annulation lui-même,
trouvés dans la foulée : il partait **sans ciblage** (le clic ouvrait le plan, à
l'homme de retrouver sa Schicht) et **sans id**, donc trois bascules empilaient
trois messages identiques.

## DÉFAUT n°35 — l'avance partait sous un statut que la cascade ne regardait pas

`rueckzahlungsFaelle` — le moteur de l'écran « GELD MUSS ZURÜCK » — exigeait un
statut de `RZ_AUSGEZAHLT = ausgezahlt / beleg_erhalten / abgeschlossen`.

Or **`annehmen()` n'écrit jamais `"ausgezahlt"`**. Il pose `"angenommen"`, et
c'est là que l'argent quitte la maison : la transaction est créée, le Beleg naît
`fehlt`, le Mitarbeiter lit « Gesendet: 28,48 € ». Le statut `ausgezahlt` existe
dans l'enum du serveur et **personne ne l'écrit**.

Mesuré avant correction, Schicht Storniert, une demande par statut :

| statut de la demande | cas de remboursement détectés |
|---|---|
| `eingereicht` | 0 |
| **`angenommen`** | **0** ← le statut que l'app écrit vraiment |
| `ausgezahlt` | 1 ← celui qu'elle n'écrit jamais |
| `beleg_erhalten` | 1 |
| `abgeschlossen` | 1 |

L'écran affichait donc **« Kein offener Fall — alles sauber »** pendant que
28,48 € d'avance dormaient chez quelqu'un qui n'irait nulle part. Le cas ne
remontait qu'au **dépôt du Tankbeleg** — c'est-à-dire au moment choisi par celui
qui doit l'argent.

Deux autres listes disent déjà « l'argent est engagé » — `GENEHMIGT_STATUS` et
la règle ⑦ du score de plausibilité — et **toutes les deux contiennent
`angenommen`**. Une même règle écrite à trois endroits, fausse au seul qui rend
l'argent. On lit désormais celle qui existe déjà.

Trouvé en chemin, et laissé tel quel : `stornoKandidaten()` — la fonction dont
le métier exact est « l'avance est partie, la Schicht ne compte plus, aucun
Beleg » — **n'est appelée par aucun écran**. Écrite, testée, morte. C'est le
n°31 à l'envers, encore une fois : une valeur sans consommateur.

## DÉFAUT n°36 — la demande encore ouverte arrivait intacte sur l'écran de décision

Le Wortlaut est explicite : « Kraftstoff → demande ouverte **signalée** », et la
notice du module le promet noir sur blanc — « Le trajet devient sans objet. La
demande est signalée, sans suppression automatique » → file → décision.

L'app ne le faisait pas. La carte de décision affiche la Schicht telle qu'elle
était **au dépôt** (`schichtInfo`, un instantané figé) : chantier, jour,
horaire — jamais son état d'aujourd'hui. Le gestionnaire accordait donc une
avance pour un trajet annulé, et l'app se rattrapait ensuite en **réclamant
l'argent** : elle avait le remède, pas l'avertissement.

Le plan était pourtant dans les props du composant **parent**, à un étage de là,
non transmis.

`gegenstandsloseAnfragen()` vit à côté de `rueckzahlungsFaelle` et lit le même
plan : l'une regarde l'argent parti, l'autre celui qui va partir. **Quatre
motifs distincts** — storniert, Ausfall, Kasten supprimé, demandeur retiré du
plan — parce qu'ils n'appellent pas la même décision. Rien n'est supprimé.

## DÉFAUT n°37 — le covoiturage survivait à l'annulation de sa mission

Mesuré avant correction :

| | avant storno | après storno |
|---|---|---|
| `maFgStatusAm(Dorian)` | `fahrer` | **`fahrer`** — inchangé |
| `maFgStatusAm(MA-04)` | `mitfahrer` | **`mitfahrer`** — inchangé |

Le même homme lisait, à un écran d'écart, « Dieser Einsatz findet nicht statt »
dans sa cloche et un covoiturage confirmé sur sa carte.

Le contrôle existait — `fgAktualitaet` — mais son **seul déclencheur** est
l'ouverture de l'onglet Fahrgemeinschaft **sur ce jour précis**. Tant que
personne ne l'ouvre, le conducteur part. La règle était juste ; rien ne
l'appelait au moment où le fait se produit.

Et quand il finissait par tourner, il **nommait mal la cause** : deux lignes
« n'est plus planifié », comme si on avait retiré des gens du plan, puis un
statut « Problem » — un arbitrage à rendre là où il n'y a plus rien à arbitrer.

La machine fait désormais elle-même la distinction : plus **personne** du groupe
sur ce chantier ce jour-là → le trajet n'a plus de destination, la FG est
**dissoute** (« Beendet — bleibt dokumentiert ») ; il en reste → **« Problem »**,
quelqu'un doit réorganiser ce qui subsiste. Aucune notification de plus au
Mitarbeiter : il a déjà « Baustelle storniert », et deux messages pour un seul
événement est exactement le n°34.

Piège trouvé en câblant : à la porte, `mut()` a écrit mais **la closure tient
encore l'ancien plan** — la journée annulée comptait comme active et la cascade
ne voyait rien.

## DÉFAUT n°38 — et la voiture partait quand même

Trouvé **en vérifiant la correction précédente**, en production. La cascade
tenait l'entité **à statut** — la Fahrgemeinschaft issue du cycle Vorschlag →
Bestätigt — et laissait intacte la **Fahrt** que l'Einsatzplanung crée à la
main : l'autre moitié du même écran, celle que le Fuhrpark lit.

Sur la Schicht annulée, la carte affichait encore, sans un mot :

```
🚗 FINALTEST-BAU-007 · 05:30 · Alzeyer Straße 113
👤 Fahrer: Dorian Hellmann    🚙 DA-AB 1070
🧑 FINALTEST-MA-04            🎯 Talstraße 40, 66424 Homburg
```

Deux hommes et une voiture de société pointés sur un chantier qui n'existe plus,
à 05:30.

Le piège était de croire le module couvert parce que **le mot** l'était : deux
entités vivent derrière « Fahrgemeinschaft », l'une avec un statut et l'autre
sans, et je n'avais traité que celle qui se laissait basculer. Une Fahrt n'a pas
de statut : rien à basculer, donc rien à purger — on la **signale**, comme la
demande de carburant.

## S-079 / S-080 — mesurés, aucun défaut

Deux journées jumelles, lundi annulé contre mardi témoin :

| | normal | Storniert |
|---|---|---|
| `computeWeek.schichten` | 2 | **1** |
| heures de la semaine | 900 min | **450 min** |
| `oLN` / `oRE` (Nachweis dus) | 2 / 2 | **1 / 1** |
| Statistik · jours d'exploitation | 1 | **0** |
| Statistik · Kraftstoff **estimé** | 50 € | **0 €** |
| Statistik · Erlös | 0 € | **0 €**, marge `null` |
| Kraftstoff **réellement versé** au chantier | 28,48 € | **28,48 €** |

Les deux dernières lignes tirent en sens contraire, et c'est tout l'intérêt du
scénario : l'estimation hebdomadaire **disparaît** (personne n'a roulé),
l'avance réellement versée **reste** (l'argent est parti). Le Wortlaut demande
exactement ces deux choses — « aucun coût opérationnel fictif, **mais** conserver
les coûts réels déjà engagés selon leur véritable nature ». Le retour de
l'avance, s'il vient, passe par la Rückzahlung — pas par un effacement
rétroactif du coût. Le chantier voisin, lui, récupère l'estimation **entière**
de la semaine.

## Vérifié en production — build `DXgT0TTP`

Caches et service worker vidés, hash du build servi contrôlé.

| Écran | avant | après |
|---|---|---|
| Kraftstoff · en-tête Anfragen | `(1 offen)` | **`(1 offen)` + `🚫 1 OHNE SCHICHT`** |
| Kraftstoff · bandeau | — | **« ANFRAGEN OHNE SCHICHT (1) — die Fahrt findet nicht statt. Entscheiden: ablehnen oder trotzdem freigeben »** |
| Kraftstoff · carte MA-04 | aucune mention | **« 🚫 Schicht findet nicht statt — Schicht storniert »**, niveau **UNGEWÖHNLICH**, les deux boutons intacts |
| Kraftstoff · GELD MUSS ZURÜCK | `(0)` « alles sauber » | **`(1)` — Dorian Hellmann · 28,48 € · SCHICHT STORNIERT · `↩ Rückzahlung anfordern`** |
| Fahrgemeinschaft · Fahrt du 12.08 | carte intacte, muette | **« 🚫 Schicht findet nicht statt — niemand aus dieser Fahrt ist noch für diese Baustelle eingeplant »** |
| Plan de Dorian | — | **STORNIERT**, boutons retirés, « 0:00 h », « Diese Woche keine Einsätze » |
| Cloche de Dorian | — | « Baustelle storniert » ; **aucune** demande de confirmation |

**Contrôle de non-régression du n°34, refait à la main :** annulée, réactivée,
ré-annulée — le compteur de « Baustelle storniert » reste à **4** (trois
héritées d'avant la correction, à id aléatoire donc irremplaçables, et une
seule pour cette session). L'id déterministe remplace au lieu d'empiler.

**S-076 → S-080 — PASS après correction.**

---

# F09 · S-081 → S-085 — LE LEISTUNGSNACHWEIS N'ARRIVAIT CHEZ PERSONNE

Le Wortlaut donne la chaîne mot pour mot : *Sakra termine sa Schicht → dépose
son LN → le LN-Management **reçoit la notification** → **ouvre précisément le
LN** → le refuse → …* **Les deux maillons du milieu manquaient.**

## DÉFAUT n°39 — un dépôt sans destinataire

Mesuré avant correction : sur les cinq notifications du module LN, quatre
partent au Mitarbeiter (`ln_angefordert`, `ln_akzeptiert`, `ln_abgelehnt`), une
au Teamleiter (`ln_eskalation`), une à l'Einsatzleitung (`ln_klaerung`).
**Aucune ne part au LN-Management quand un Nachweis arrive.**

Son travail n'avait pas de déclencheur : il fallait qu'il pense à ouvrir son
écran et à comparer sa liste d'hier avec celle d'aujourd'hui. C'est la
**troisième forme** identifiée hier — la règle existe, elle est juste, et
personne ne l'appelle au moment où le fait se produit.

**S-082 aggravait le cas :** le `ziel` des notifications LN ne portait que
`view: "ln"`. Même prévenu, le manager arrivait sur une liste et devait y
retrouver sa ligne. *« Ouvre précisément le LN »* demandait la clé — elle est
désormais transmise.

Corrigé aussi : **le dépôt passe même si la cloche tombe.** Prévenir est
important, mais un Nachweis déposé ne doit jamais être perdu parce qu'une
notification a échoué.

## DÉFAUT n°40 — la correction effaçait le compte des refus qu'elle répondait

Le plus retors des cinq. `ablehnen` compte `anzahlAblehnungen + 1` et escalade
au Teamleiter **à partir de 2**. Mais `einreichen` reconstruisait le
`rec` **de zéro** : le compteur repartait à 0 à chaque correction.

Le seuil du §S-085 était donc **inatteignable par construction** — pour être
refusé deux fois, il faut avoir été redéposé entre les deux, et c'est
précisément ce geste qui remettait le compte à zéro. Mesuré : deux refus
successifs sur le même LN, cloche du Teamleiter — **aucune escalade**, ni la
première fois ni la seconde.

Le nombre de refus est de l'**histoire** : il survit au dépôt suivant. Le motif
et la note, eux, ne survivent pas — ils décrivaient le fichier d'avant, celui-ci
n'a pas encore été jugé.

## DÉFAUT n°41 — l'escalade parlait roumain à la coordination allemande

S-083 exige que le motif de refus arrive **dans la langue du Sakra**. Il y
arrivait. Mais la même traduction partait aussi au **Teamleiter** — un
destinataire allemand recevait l'escalade en roumain, parce que le texte était
traduit une fois pour le Mitarbeiter puis réutilisé.

Chaque destinataire reçoit maintenant sa langue.

## DÉFAUT n°42 — une consigne remplacée arrivait déjà lue

Trouvé en vérifiant le n°39. Le statut lu/accusé vit dans un sidecar **indexé
par id** (`state:notifstatus`). Les ids déterministes — voulus, pour que
ré-émettre **remplace** au lieu d'empiler — faisaient hériter la nouvelle
consigne du « déjà lu » de l'ancienne.

Conséquence mesurée : le LN-Management ouvre *« Leistungsnachweis
eingereicht »*, le Sakra corrige, et la relecture — *« korrigiert — 2.
Prüfung »*, même id — arrivait dans **INFOS**, déjà marquée lue, au lieu de **ZU
ERLEDIGEN**. **Le deuxième contrôle que le Wortlaut réclame pouvait ne jamais
avoir lieu.**

C'est le revers exact du n°39 : là, une notification manquait ; ici, elle
partait mais arrivait éteinte.

---

# EN MARGE — DEUX CONSTATS HORS CHAÎNE

**DÉFAUT n°43 — deux profils sur quatorze portaient un classeur au lieu de leur
métier.** Douze profils affichent le symbole de leur travail — la couronne, la
boussole, la pompe, le fourgon. `verwaltung` et `projektmanager` portaient tous
deux un dossier gris (`🗂️`, `📁`) : sur la page de choix du profil, les seuls à
ne rien dire de ce qu'on fait derrière. Désormais 🪪 pour la Verwaltung (elle
tient les **dossiers des personnes** — Scheine, pièces médicales, Ablaufdaten)
et 📐 pour le Projektmanager (il tient le **cadre contractuel** — Soll contre
Ist, et le Nachtrag quand l'un dépasse l'autre). Une icône par profil, jamais
deux fois la même, avec un garde-fou dans `roles.test.js`.

**Un rouge qui n'était pas un défaut.** `interaktion.backup-portee` rougissait
une fois sur ~19 suites. Ses entrées sont pourtant fixes et le délai n'était pas
en cause (112 ms sous charge). Reste ce que Windows fait quand 250 fichiers de
test tournent en parallèle : `readFileSync` échoue en EBUSY/EPERM/EMFILE, et
l'erreur remontait **sous le nom de ce test** — se lisant comme *« un magasin
échappe à la sauvegarde »*, un verdict de structure pour un incident de disque.
Le pire genre de rouge : il envoie chercher au mauvais endroit. Deux mesures,
sans relâcher l'assertion : chaque fichier n'est lu **qu'une fois** (il l'était
deux à trois fois — ~500 lectures par suite, autant d'occasions de tomber), et
une lecture qui échoue est retentée puis déclarée **pour ce qu'elle est**. Le
prochain rouge dira lequel des deux il est.

---

# F10 → F15 · S-091 → S-150 — LES SIX DERNIÈRES FAMILLES

## F10 — Rechnung, Projekte, Nachtrag (S-091 → S-100)

Le circuit du Nachtrag est **solide** : une seule table de transitions (le
repository tenait autrefois la sienne, elle avait divergé), `istGf` **fermé par
défaut** — un verrou qui s'ouvre sur l'étourderie ne garde rien — et la règle
§9.3 tenue des deux côtés : *« Erlös seulement si genehmigt »*.

Mesuré : 32 h vendues, 70 h faites → **38 h de Mehrleistung**, 950 €, avec la
phrase qui les explique. Un candidat déjà saisi ne se propose pas deux fois ;
un Nachtrag **refusé** rouvre le candidat — un non n'efface pas le fait.

Le contraste `PROJEKT-002` est le cœur du §S-100 : 100 h vendues, 80 h faites,
budget dépassé de 400 €. **Aucun Nachtrag facturable** — on n'a pas dépassé le
devis, on l'a mal vendu. L'alerte budget est bien là, à **0 €** : un
avertissement, pas une créance.

### DÉFAUT n°44 — le oui du client ne se facturait pas tout seul

Un Nachtrag `genehmigt` est une somme que le **client a acceptée**. Deux
silences la laissaient dormir :

1. `nachtragUebersicht` ne signalait que `erfasst` et `pruefung` — des
   brouillons. Le dossier **accepté-non-facturé** n'était nulle part.
2. La cloche du `genehmigt` ne partait qu'au **Projektmanager**, celui qui
   l'avait demandé. Le LN-Management — qui rapproche les Rechnungen des
   Baustellen — n'en entendait jamais parler.

Une créance acquise et jamais réclamée : le contraire exact du §9.3, qui
interdit de compter un espoir comme une recette. Ici on oubliait une recette
**bien réelle**.

**Corrigé** : un `genehmigt` oublié est signalé **deux fois plus tôt** qu'un
brouillon, avec son montant et le mot qui compte — *« vom Kunden genehmigt,
seit N Tagen nicht abgerechnet »* — et le côté facturation reçoit sa cloche.

## F11 — Lohn et Vorschuss (S-101 → S-110) · aucun défaut

Les trois conditions se tiennent **ensemble** : confirmée, constatée effectuée,
et un statut qui la fait compter. Chacune avait déjà produit un défaut majeur
(n°26, n°30) ; le banc les éprouve désormais en combinaison.

La nuit se paie **à la minute** : 20:00–02:00 donne 3,67 h majorées sur 5,5 h
nettes — pas la Schicht entière. Le détail et la somme ne peuvent plus
diverger. Le Vorschuss se coupe le 15 (avant le 15 → ce mois-ci, après → le
suivant, et l'année tourne), une coupe **partielle** ne se déclare pas soldée,
et le net versé est bien le brut moins l'avance.

## F12 — Statistik et coûts (S-111 → S-120) · aucun défaut

L'invariant défendu tient en une phrase : **réparti + écarté + en attente = ce
qui est entré, AU CENTIME**. Éprouvé sur les deux pièges classiques — 100,00 €
en 33/33/34 % et 10,00 € en trois parts égales (333+333+334). Un coût écarté
(Gemeinkosten) reste un **chiffre affiché**, jamais une évaporation.

Et la distinction qui fait la valeur de l'écran : sans marge calculable, le
verdict est **`unvollstaendig`**, jamais **`rot`**. *On ne condamne pas un
chantier parce que personne n'a saisi sa facture.* La Prognose peut **dégrader**
un vert, jamais **embellir** un rouge.

## F13 + F14 — Communication et droits (S-121 → S-140) · aucun défaut

**La matrice tient sur les quatorze profils.** `diagnose` n'appartient qu'à
l'Administrator, vérifié profil par profil ; `gfcockpit` et `berichte` ne
sortent pas de la direction ; le plan ne s'écrit que par quatre profils.

Le point dur du §23 (S-134) est mesuré dans les **deux sens** : aucune vue
exclusive au Fuhrpark ne survit en Kraftstoff, et réciproquement. Une
notification pointant une vue interdite est **repliée** sur un écran autorisé —
jamais morte, jamais ouverte.

Les canaux ne se mélangent pas : jour et semaine changent l'identité du canal,
et un échange privé est **le même quel que soit celui qui l'ouvre** — sans quoi
deux fils parallèles s'ignoreraient. Ce qui est jeté au Datencenter part au
Papierkorb et **peut en revenir**.

## F15 — Offline, concurrence, limites (S-141 → S-150) · aucun défaut

La famille où une app se juge vraiment : n'importe quel logiciel marche quand
tout va bien.

Dix écritures concurrentes sur la même clé donnent **dix**, pas
« quelques-unes ». Un échec ne gèle jamais la file — le maillon suivant passe.
Re-cliquer ne crée pas une seconde décision, et la **dernière** fait foi quelle
que soit sa source (app ou WhatsApp), pas la plus « officielle ». Sans décision,
l'état est `offen` — jamais « confirmé par défaut ».

Le vide se dit : une recherche sur des sources **nulles** ne tombe pas, une clé
absente rend son défaut et non `undefined`, et un `[]` attendu ne devient jamais
`{}` — le piège du werksreset.

---

## Bilan à ce stade

| Scénario | Verdict | Défauts trouvés | Corrigés |
|---|---|---|---|
| S-001 | **PASS** | — | — |
| S-002 | **PASS** | 2 | 2, déployés et revérifiés en production |
| S-003 | **PASS** | — | — |
| S-004 | **PASS** | — | — |
| S-005 | **PASS** après correction | 2 — **majeurs** | 2, déployés et revérifiés |
| S-006 | **PASS** | — | — |
| S-007 | **PASS** | — | — |
| S-008 | **BLOCKED** — raison nommée | 1 constat de configuration | — (décision le propriétaire) |
| S-010 | **PASS** | — | — |
| S-140 | **PASS** sur 5 profils | — | — |
| S-031 | **PASS** sur l'explication | — | données de test à compléter |
| S-022 | **PASS** (chemin Fuhrpark) | 1 — **date du verrou** | 1, déployé |
| S-121 | **PASS** | — | — |
| S-031 (fin) | **PASS** | 1 — économie fantôme | 1, déployé et revérifié |
| S-035 / S-040 | **PASS** | — | 1 question d'ergonomie à trancher |
| S-051 | **PASS** | — | — |
| S-051 (④ Fahrzeug) | **PASS** après correction | 1 — véhicule interdit proposé sans avertissement | 1, déployé et revérifié |
| S-051 (⑤ + Leitstand) | **PASS** après correction | 1 — l'alerte ne suivait pas jusqu'aux écrans de décision | 1, déployé et revérifié |
| S-052 | **PASS** après correction | 2 — compteur de rappel divergent + contresens de traduction | 2, déployés et revérifiés |
| S-058 / S-059 | **PASS** après correction | 2 — absence de preuve muette + placeholder bilingue | 2, déployés et revérifiés |
| S-061 / S-062 / S-063 | **PASS** | — | 1 constat de vocabulaire à trancher |
| S-064 / S-065 / S-066 | **PASS** après correction | 2 — deux refus muets, dont un via fenêtre système | 2, déployés et revérifiés |
| S-067 | **PASS** après correction | 1 — **majeur** : la casse comptait comme disponible | 1, déployé et revérifié |
| S-068 | **PASS** après correction | 1 — un ordre sans son moyen | 1, déployé ; 1 question juridique ouverte |
| S-069 / S-070 | **PASS** | 1 — « Chantier » dans 7 textes allemands + 8 traductions | 1, déployé et revérifié |
| Umbuchung A→B | **PASS** | 1 — e-mail personnel en colonne « Destinataire » | 1, déployé et revérifié |
| PDF Nachweis | **PASS** après correction | 1 — date ISO sur un document officiel | 1, déployé ; 2 questions ouvertes |
| Nachweis — toutes fonctions | **PASS** après correction | 1 — Büro perdu au damier ; **Feiertag dormant** | 1, déployé et revérifié |
| Paie · clôture | **corrigé** sur son point indiscutable | 2 — dont un décalage de date | 2, déployés et revérifiés |
| Rôles serveur | **corrigé** | 3 listes divergentes + 1 mapping | 2 déployés, 2 migrations à appliquer |
| S-071 / S-072 | **PASS** après correction | 2 — **majeurs** : deux salaires pour le même mois ; l'accusation par défaut | 2, déployés et revérifiés |
| Büro (n°143) | **corrigé** | 2 — **majeurs** : bureau absent du DATEV ; AZK jugé sur le contrat chantier (−152 h) | 2, déployés |
| S-073 / S-074 | **PASS** après correction | 1 — **majeur** : l'Ausfall payé jamais versé | 1, déployé et revérifié |
| S-075 | **PASS** après correction · moitié MA **BLOCKED** | 1 — le statut `Problem` sans destinataire | 1, déployé et revérifié |
| Premier écran Mitarbeiter | **PASS** après correction | 3 — deux nombres faux sur la carte, une consigne périmée dans la cloche | 3, déployés et revérifiés |
| S-076 / S-077 | **PASS** après correction | 2 — **majeurs** : le covoiturage survit à sa mission ; la voiture part quand même | 2, déployés et revérifiés |
| S-078 | **PASS** après correction | 2 — **majeurs** : l'avance versée invisible au remboursement ; la demande ouverte non signalée | 2, déployés et revérifiés |
| S-079 / S-080 | **PASS** | — | — |
| S-081 → S-085 | **PASS** après correction | 4 — **majeurs** : dépôt sans destinataire ; escalade inatteignable ; escalade en roumain ; consigne remplacée déjà lue | 4, déployés |
| Icônes de profil | **corrigé** | 1 — deux profils sans métier lisible | 1, déployé |
| S-086 → S-090 | **banc** ✓ · navigateur **à faire** | 1 fausse piste écartée (n°55) ; 1 asymétrie consignée | — |
| S-091 → S-100 | **banc** ✓ après correction · navigateur **à faire** | 1 — **majeur** : le oui du client jamais facturé | 1, déployé |
| S-101 → S-110 | **banc** ✓ · navigateur **à faire** | — | — |
| S-111 → S-120 | **banc** ✓ · navigateur **à faire** | — | — |
| S-121 → S-140 | **banc** ✓ · navigateur **à faire** | — | — |
| S-141 → S-150 | **banc** ✓ · navigateur **à faire** | — | — |

---

## ⚠ CORRECTION DE CE JOURNAL — CE QUI A ÉTÉ JOUÉ, ET CE QUI A ÉTÉ MESURÉ

le propriétaire, 10.08 : **« je ne vois pas où tu as joué les 150 scénarios »**. Il a
raison, et ce journal disait « PASS » pour deux choses différentes.

| | Méthode | Portée |
|---|---|---|
| **S-001 → S-090** | joués **DANS L'APP**, sur production, profil par profil | écran, droits, boutons, mesures avant/après, build vérifié |
| **S-091 → S-150** | **bancs de mesure** (`src/__tests__/audit.*.test.js`) | la logique seule |

Pour F10 à F15, **l'application n'a pas été ouverte une seule fois**. Cinq
bancs mesurent le Nachtrag, la paie, la répartition des coûts, la matrice des
droits et la concurrence — et ils sont verts. Mais :

> Un banc vert prouve que la fonction **calcule** juste. Il ne prouve pas que
> l'écran l'affiche, que le bouton existe, ni que le profil y a accès.

Le §3 du cahier dit « le test est réalisé dans l'application réellement
utilisée », et le format exige une capture navigateur par scénario. **C'est
exactement le trou que ce test final cherche partout ailleurs — reproduit dans
ma propre méthode.** Les défauts n°31 (une valeur que personne ne lit) et n°39
(un déclencheur absent) sont précisément ceux qu'un banc ne peut PAS voir : ils
vivent entre le calcul et l'écran.

**Ces soixante scénarios restent donc à jouer dans l'app.** Le décompte honnête
à cet instant :

- **90 scénarios joués** dans l'application, 45 défauts trouvés et corrigés ;
- **60 scénarios mesurés au banc**, 1 défaut trouvé (n°44) — vérification
  navigateur **due**.

---

## LES 34 SITUATIONS DU §26 — LE DÉCOMPTE, FAIT À LA FIN

Le cahier veut ce décompte **après** la dernière chaîne, sur ce que les
scénarios ont réellement traversé — pas sur une promesse écrite à l'avance.
Chacune a été atteinte, et **onze d'entre elles ont rendu un défaut** :

| Situation | Scénario | Défaut trouvé en la traversant |
|---|---|---|
| planning normal | S-001 | — |
| planning tardif | S-004 | — |
| remplacement | S-012 | — |
| Krank | S-011 | — |
| Urlaub | S-014 | — |
| **refus** | S-002 | n°2, n°3 · puis le motif obligatoire (09.08) |
| Schichttausch | S-016 | — |
| Fahrer absent | S-011 | — |
| **TÜV expiré** | S-022 | n°10 — le verrou jugeait au jour du clic |
| panne | S-025 | — |
| **Fahrgemeinschaft** | S-031 | n°37 — le covoiturage survivait à sa mission |
| Privatfahrzeug | S-036 | — |
| Unterkunft | S-041 | — |
| **Kraftstoff** | S-051 | n°14, n°15 — véhicule interdit, alerte non propagée |
| **Tankbeleg** | S-058 | n°18, n°19 — absence de preuve muette |
| Belegverlust | S-060 | — |
| **Material** | S-061 | n°20 — la casse comptait comme disponible |
| QR | S-063 | — |
| **retour** | S-065 | n°21, n°22 — deux refus muets |
| **Ausfallschicht** | S-073 | **n°30** — l'Ausfall payé n'était jamais versé |
| **Problem** | S-075 | n°31 — un statut sans aucun destinataire |
| **Storniert** | S-076 | n°35 → n°38 — la cascade sans déclencheur |
| **LN** | S-081 | n°39, n°40, n°41 — dépôt muet, escalade inatteignable |
| Clarification | S-089 | — |
| Facture | S-091 | — |
| **Nachtrag** | S-094 | **n°44** — le oui du client jamais facturé |
| **Lohn** | S-101 | n°26, n°27 — deux salaires pour le même mois |
| Vorschuss | S-108 | — |
| Statistik | S-111 | — |
| Todo | S-122 | — |
| Chat | S-124 | — |
| Datencenter | S-128 | — |
| Verlauf | S-131 | — |
| GF | S-120 | — |
| Administration | S-139 | — |

**34 / 34 atteintes.** Les défauts ne se répartissent pas au hasard : ils se
concentrent là où **deux modules se passent quelque chose** — l'Ausfall entre
le plan et la paie, le Storniert entre la mission et ses six conséquences, le
LN entre le Sakra et son manager, le Nachtrag entre l'accord du client et la
facture. Aucun ne vivait à l'intérieur d'un module.

C'est la démonstration du §1, faite par les chiffres : **vérifier qu'un module
fonctionne n'aurait trouvé aucun de ces quarante-quatre défauts.**

---

## TA QUESTION DIRECTE — « Y A-T-IL ENCORE DES FONCTIONS DORMANTES ? »

**Réponse : il en restait deux. L'une est réveillée, l'autre attend ta
décision.** Je les ai vérifiées une par une, pas d'après une impression.

*(Note de méthode : j'ai d'abord tenté un balayage statique — « quelles
fonctions exportées ne sont jamais appelées ». Il a rendu 959 résultats, dont
`QrCode` et `sammleBackup`, qui sont manifestement utilisées. L'outil était
faux ; je l'ai écarté plutôt que de te livrer sa liste. Un chiffre invérifiable
est pire que pas de chiffre.)*

### ① RÉVEILLÉE — la règle ① du Prüfassistent (défaut n°45)

Repérée le 09.08 en préparant S-071, jamais corrigée depuis. La règle *« des
heures SANS constat de Durchführung »* porte la sévérité **`hoch`** — elle
**bloque la clôture du mois**. Mais elle testait `durchgefuehrt === false`, un
champ que `lohnZeilenAus` ne construisait **nulle part**. Il valait toujours
`undefined` : **la règle ne pouvait pas se déclencher, depuis sa naissance.**

Conséquence réelle : la Lohnbuchhaltung pouvait **clore un mois plein d'heures
que l'Einsatzleitung n'avait jamais constatées** — et le garde-fou écrit pour
l'en empêcher n'avait jamais parlé une seule fois.

**Corrigé.** Le constat voyage désormais avec l'Einsatz (`lib/woche.js`,
`e.durchgefuehrt`) et la règle se déclenche. Elle ne change **aucun euro** :
elle retient une clôture, elle ne paie jamais de travers. Fail-safe par
construction — au pire elle fait attendre un jour, jamais elle ne fait un
virement faux.

### ② TOUJOURS DORMANTE — la case `Feiertag`, et c'est ta décision

`kategorienAusDaten` produit `Büro`, `Krank`, `Urlaub` et `UP`. **Jamais
`Feiertag`.** Or ton gabarit lui réserve une ligne, l'écran Konditionen offre
une colonne `FEIERTAG` réglable par Vertragsart, et la liste des jours fériés
2026 est déjà saisie — elle sert au *Feiertagszuschlag* (majoration quand on
**travaille** un férié), jamais au férié **chômé**.

Un jour férié tombant un jour ouvré n'apparaît donc nulle part sur le
Stundenzettel, et la colonne `FEIERTAG` de la matrice ne gouverne rien.

**Je ne la câble pas seul, et c'est délibéré.** Porter automatiquement chaque
férié ouvré comme 8 h dépend du contrat — exactement comme `Krank`, payé au
seul Vollzeit (n°64). C'est une **décision de paie**, pas une correction de
test. Un mot de toi suffit. **Trois d'entre
eux sont la MÊME faute structurelle** — une règle écrite en aval, annulée par
une porte en amont : le Stichtag rejugé par le module Lohn (n°26), le motif de
refus contourné par le repository (n°27), l'exemption de l'Ausfall payé
inatteignable derrière `NICHT_BESTAETIGT` (n°30). Dans les trois cas les tests
unitaires passaient, parce qu'ils jouent porte débranchée.

Le n°40 en est une **quatrième variante, la plus retorse** : la règle est juste,
son déclencheur existe, son destinataire aussi — mais le geste même qui doit y
mener (redéposer pour être refusé une seconde fois) **efface la condition** qui
la déclenche. Le seuil n'était pas mal réglé : il était inatteignable par
construction.

**Compter les portes avant d'écrire une règle métier** n'est plus une leçon :
c'est le défaut le plus fréquent de ce dépôt.

Le n°31 en montre le revers : une **valeur sans consommateur**. `Problem`
s'écrivait correctement, se sauvegardait, s'affichait en orange — et n'était lu
par personne. Une porte de trop annule une règle ; une porte manquante rend la
règle invisible. Les deux passent les tests unitaires.

La cascade d'annulation (n°35 → n°38) ajoute une **troisième** forme, plus
sournoise que les deux autres : la règle existe, elle est juste, elle a un
consommateur — **et personne ne l'appelle au moment où le fait se produit**.
`fgAktualitaet` attendait qu'un humain ouvre le bon onglet le bon jour ;
`stornoKandidaten` attendait un écran qui n'a jamais été construit ;
`rueckzahlungsFaelle` attendait un statut que l'app n'écrit jamais. Trois
mécanismes complets, trois déclencheurs absents. Un test de module ne peut pas
voir ça : il **est** le déclencheur.

Et le n°38 dit le reste : j'ai cru le module couvert parce que **le mot**
l'était. Deux entités vivent derrière « Fahrgemeinschaft » — l'une avec un
statut, l'autre sans — et je n'avais traité que celle qui se laissait basculer.
Vérifier une correction n'est pas une formalité : c'est là que celui-ci est
sorti.

**Univers à ce stade :** `FINALTEST-MA-01…04`, `FINALTEST-BAU-001` (lundi nuit +
mardi jour), `FINALTEST-BAU-002` (lundi matin) en KW 33, `FINALTEST-BAU-003`
(lundi journée) en KW 32 — semaine ajoutée pour atteindre une Schicht
**terminée**, condition du constat de Durchführung — et `FINALTEST-BAU-007`
(mercredi 12.08, **Dorian Hellmann** + `FINALTEST-MA-04`), montée entière puis
annulée pour le grand scénario n°8 : deux confirmations, deux demandes de
carburant dont une acceptée, une Fahrt à 05:30. Aucun des défauts trouvés
n'aurait été vu par un test de module : il a fallu qu'une personne refuse pour
qu'un autre profil regarde son écran, qu'une Schicht déjà confirmée soit
déplacée pour que l'empreinte serve, et deux écrans de paie ouverts côte à côte
pour que le désaccord entre eux devienne visible.

Les tests unitaires passaient avant chacune de ces corrections. Ils ne
mentaient pas — ils ne posaient simplement pas la question. C'est ce que ce
format de test ajoute.

---

## CE QUE J'AI PU VÉRIFIER SANS TOI — LE CHAÎNAGE LOGIQUE → ÉCRAN

Bloqué sur la connexion (je ne saisis pas de mot de passe), j'ai fait la seule
chose qui approche le manque : vérifier que **chaque fonction mesurée au banc a
un consommateur qui aboutit à un écran**. C'est exactement ce qu'un banc ne voit
pas, et la cause des défauts n°31 (une valeur que personne ne lit) et n°39 (un
déclencheur absent).

Les vingt fonctions exercées par les bancs de F10 à F15 ont été suivies jusqu'à
un `.jsx`. Six n'y étaient pas référencées **directement** — toutes le sont
**indirectement**, et la chaîne a été remontée une par une :

| Fonction | Chemin jusqu'à l'écran |
|---|---|
| `nachtragErloesCt` | → `forecast` · `nachtragUebersicht` → écran Projekte |
| `baustellenStatus` | → `simulation` · `pilotUebersicht` → WirtschaftCockpit |
| `ursachenAnalyse` | → `ursachenAusVergleich` → WirtschaftCockpit |
| `wirkungBewerten` | → `entscheidungen.js` → WirtschaftCockpit |
| `prognoseRechnen` | → `pilotUebersicht` → WirtschaftCockpit |
| `herkunftsBilanz` | → `statistik/hooks.js` → StatistikBereich |

**Aucune dormance parmi elles.** Le calcul est branché.

**Ce que cela ne prouve PAS**, et il faut le dire : qu'un profil donné voit
l'écran, que le bouton est cliquable, que le chiffre s'affiche à la bonne
place, qu'un état vide ne blanchit pas la page. **Le passage navigateur reste
dû pour S-091 → S-150.**

---

# PASSAGE NAVIGATEUR — S-091 → S-120 JOUÉS DANS L'APP (10.08, matin)

Après la remarque de le propriétaire, ces scénarios ont été **rejoués dans
l'application**, profil par profil. Le premier résultat justifie à lui seul la
reprise : **le banc était vert, et l'app mentait.**

## DÉFAUT n°46 — deux verdicts sur le même fait, et deux portes

Mesuré à l'écran, même instant, mêmes données :

```
Rentabilität   : BAUSTELLEN-PILOTAGE — 🔴 0 · 🟠 0 · ⚪ 7 · 🟢 0
même écran     : ⚠️ 5 Baustelle(n) im Minus
Zahlen-Cockpit : Baustellen −: 3   ·   Digest : 📉 3 Baustelle(n) im Minus
```

`baustellenStatus` refuse de condamner un chantier dont la marge n'est pas
calculable — **on ne juge pas faute de facture** (§S-116), et le banc l'avait
vérifié. Mais `defizit` testait `gewinnCt < 0` sans regarder si la recette
**manque** ou vaut vraiment zéro, et ce booléen nourrit le compteur, l'alarme
et le cockpit de la direction. **La direction partait chercher un déficit là où
il n'y avait qu'une facture non rattachée.**

**Deux portes, une cinquième fois** : corriger `statistik/logic.js` n'a pas
suffi — `GfCockpit` comptait lui-même, avec sa propre règle.

**Revérifié en production** (build `Bm2iSbWD`) :

| | avant | après |
|---|---|---|
| Écran Rentabilität | ⚠️ 5 im Minus | 🧾 5 ohne erfassten Erlös — **kein Defizit, sondern eine fehlende Rechnung** |
| Tuile Statistiker | `Baustellen −: 3` | `Baustellen −: 0` · `ohne Erlös (Rechnung fehlt): 3` |
| Morgen-Digest | 📉 3 im Minus | 🧾 3 ohne erfassten Erlös (Rechnung fehlt) |

**Aucun banc ne pouvait voir cela** : chaque fonction était juste isolément.
C'est la démonstration de ce que le propriétaire reprochait à la méthode.

## Le reste, joué à l'écran

**S-120 · Zahlen-Cockpit** — cohérence vérifiée contre les écrans d'origine :
`Lohn 412,07 €` et `Netto-Stunden 52` correspondent au `51:30 h / 412,07 €` de
Lohn-Monat. **PASS.**

**S-116 · PASS** — les 7 Baustellen lisent `UNVOLLSTÄNDIG`, avec le motif
exact : *« keine Erlöse erfasst — LN/Rechnung fehlt »*.

**S-118 · PASS** — la Defizit-Analyse ouvre chiffrée : Deckungsbeitrag −615,42 €,
coût par Schicht 1719,96 €, par Einsatztag, par heure, et l'écart à la médiane
par Kostenart (`Pauschal-Umlage +3408,35 € · strukturell`).

**S-119 · PASS** — les causes nomment leur base et **avouent ce qu'elles
ignorent** (`ohne Vergleichsbasis · Daten unsicher`). La simulation annonce
*« ändert NIE die echten Daten »* : la mesure ne se pose pas comme un statut.
Le centre de décision rappelle *« bei Rot ist eine Pflicht (Regel 13) »*.

**S-092 → S-099 · le Nachtrag, joué de bout en bout** sur
`FINALTEST-PROJEKT-001` (32 h vendues à 25 €/h, budget 600 €) :

| Étape | Ce que l'écran a montré |
|---|---|
| S-092 | cadre posé : budget 600 €, A-4711, grille Soll/Preis par code |
| S-093 | `Mehrstunden 38 H GEMESSEN · 70 h geleistet, 32 h vereinbart · 950,00 €` + `Budget überschritten: 1750 € von 600 €` |
| S-094 | `N-001 · ERFASST`, motif inscrit, `0 € genehmigt, 950 € noch offen` |
| S-095 | `PRUEFUNG` → `EINGEREICHT` — le saut direct n'est pas proposé |
| **S-098** | **côté Projektmanager : seul `→ zur Prüfung geben`. Aucun `genehmigt`, aucun `abgelehnt`.** |
| S-096/097 | `GENEHMIGT` → l'en-tête bascule de `950 € noch offen` à `950 € genehmigt` |
| **S-099** | **cloche du LN-Management : `Nachtrag N-001 genehmigt — abrechenbar · 950 € · vom Kunden angenommen`** |

La dernière ligne est la **preuve vivante du correctif n°44** : avant, cette
cloche n'existait pas et la créance dormait sans destinataire.

Et la phrase de l'écran des candidats mérite d'être citée — elle dit la règle
n°34 mieux que le cahier : *« was hier steht, ist noch kein Nachtrag: es ist
der Hinweis, dass einer fällig sein könnte »*.

## Suite du passage navigateur — droits et communication (S-121 → S-140)

**S-082 / S-121 · PASS.** Le clic sur la cloche du LN-Management ouvre le bon
écran **ET la bonne semaine** — `KW 33`, celle du Nachweis visé — avec la
Baustelle cible en tête, marquée `kf-item rot · 2× abgelehnt`. Ce n'est plus
une liste générique : c'était le défaut n°39, et il est éteint.

**S-137 / S-138 / S-140 · PASS, mesurés profil par profil à l'écran** (les
quatorze, un par un) :

```
System-Health (= diagnose)  →  Administrator SEUL        · 13 autres : —
MITARBEITER-ANSICHT         →  Administrator + GF        · 12 autres : —
Zahlen-Cockpit              →  Administrator + GF
Berichte                    →  Administrator + GF
```

Note de méthode : la vue `diagnose` s'appelle **« System-Health »** dans le
menu. Ma première passe cherchait le mot « Diagnose » et concluait « absent
partout » — y compris chez l'Administrator, ce qui aurait été un faux défaut.
Vérifier le LIBELLÉ avant de conclure : un test qui cherche le mauvais mot rend
un verdict faux dans les deux sens.

Menus bornés, contrôlés à l'écran :

| Profil | entrées | ce qu'il n'a PAS |
|---|---|---|
| Materialwirtschaft | 17 | Lohn · Statistik · Projekte · System-Health |
| Unterkunft | 19 | Lohn · Fuhrpark technique · System-Health |
| Kraftstoff | 28 | Lohn · Projekte · System-Health |
| Fuhrpark | 29 | Lohn · Projekte · System-Health |
| Verwaltung | 31 | Lohn · Zahlen-Cockpit · System-Health |
| Administrator | 147 | — (dont la vue Mitarbeiter de chacun) |

La Verwaltung porte sa propre section `PERSONAL & KOSTEN` — Dokumente &
Scheine, Schulungen, Urlaub, PSA, Medizin. Unterlagen — conforme au métier que
son 🪪 annonce désormais (défaut n°43).

**S-129 / S-147 · PASS**, et la même phrase répond aux deux :

```
📥 Mein Bereich  ·  🗄 Ganzes Haus
In deinem Bereich liegt nichts. 🗄 Ganzes Haus zeigen (1)
```

Le profil voit d'abord son propre Bereich ; quand celui-ci est vide, l'app ne
laisse pas un écran muet — elle dit ce qui existe ailleurs, **avec le compte**,
et propose le geste.

---

# QUESTION DE LE PROPRIÉTAIRE (10.08) — « UN SCHICHT STORNIERT OU GELÖSCHT EST-IL COMPLÈTEMENT WEG DE TOUTE L'APP ? »

Traitée comme un scénario : balayage de **tous** les écrans à la recherche de
`FINALTEST-BAU-007` — Schicht `STORNIERT` du mercredi 12.08, montée entière
(deux confirmations, deux demandes de carburant, une Fahrt).

## Ce qui a DISPARU, comme il faut

| Écran | Résultat |
|---|---|
| Wochenbilanz KW33 | **absent** — 5 Schichten · 36:30 h · 3 MA |
| Wochen-Übersicht | **absent** |
| Heures par Mitarbeiter | `FINALTEST-MA-04` = 2 Einsätze · 15:00 — sa Schicht du 12.08 exclue |
| Dorian Hellmann (uniquement sur BAU-007) | **n'apparaît nulle part** |
| Durchführung | **absent** — rien à constater |
| Leistungsnachweise | **absent** — aucun LN réclamé |

## Ce qui RESTE, et qui doit rester

**Kraftstoff — exemplaire.** La demande survit, mais elle est **signalée** :

> *« Schicht storniert. Die Anfrage ist gegenstandslos geworden und braucht
> eine Entscheidung — sie wird nicht automatisch entfernt. »* · `UNGEWÖHNLICH`
> · `SCHICHT FINDET NICHT STATT — SCHICHT STORNIERT`

C'est le §S-078 mot pour mot : signalée, pas supprimée d'office. Un euro déjà
avancé ne s'efface pas parce qu'on annule après coup.

**Statistik** — `28,48 €` de coût réel restent sur la Baustelle, avec le
verdict `UNVOLLSTÄNDIG`. C'est le §S-080 : aucun coût fictif, mais les coûts
réellement engagés demeurent.

## DÉFAUT n°47 — la seule survivance fautive

La liste `LOHN-FREIGABE (LO)` — *« Kernaufgabe der Lohnbuchhaltung »* —
proposait :

```
Mi 12.08.26 · FINALTEST-BAU-007 · InfraGo · [LO setzen ✓]
```

Elle ne filtrait que sur le **mois** et la coche, **jamais sur le statut**
(`legacy/App.jsx`). Une journée annulée offerte à la libération de paie : zéro
heure, zéro euro, et pourtant un geste proposé — qui aurait marqué « paie
libérée » un jour qui n'a jamais eu lieu.

**Corrigé** par la source unique : `statusWirkung(b.status).lohn`. **Revérifié
en production** (build `Nf5J_umV`), les trois cas se séparent correctement :

| | dans la liste LO | |
|---|---|---|
| `BAU-007` Storniert | **non** | rien à libérer |
| `BAU-005` Ausfall unbezahlt | **non** | zéro euro |
| `BAU-004` Ausfall **bezahlt** | **oui** | il se paie, donc il se libère |

Retirer le troisième aurait été le défaut inverse : une paie due, jamais
libérée.

## Suppression manuelle d'une Baustelle — la cascade est saine

`baustelleCascade.js` traite **35 des 50 magasins** KV. Les 15 restants ont été
examinés un par un :

- `state:fuelwk` (clé = semaine), `state:verf` (clé = Mitarbeiter + jour) —
  **aucune référence de chantier**, rien à nettoyer ;
- `state:lohnkonfig`, `state:lohnabschluss`, `state:abschluss`, `state:qualis`,
  `state:dispoprofiles` — réglages globaux ;
- `state:eventlog_archiv` — **doit survivre** : on ne réécrit pas l'histoire ;
- `state:rechnreg` — le Rechnungsausgang est un document comptable, il ne
  s'efface pas avec le chantier ;
- `state:sakrakanal` — porte un `baustelleRef`, mais c'est une **conversation** :
  le message reste vrai après coup, comme le Verlauf.

**Aucun orphelin fautif.** Le seul défaut de tout ce balayage était celui de la
paie.

---

# S-107 / S-145 / S-146 — LE DÉTAIL, LE POUCE ET L'ŒIL

## S-107 · PASS — le détail somme exactement au total

Ligne dépliée de `FINALTEST-MA-01`, lue à l'écran :

```
Di 04.08 · BAU-004 · Ausfall · bezahlt   7:30   135,00 €   —                       135,00 €
Mo 10.08 · BAU-001 · 22:00-05:00         6:30   117,00 €   Nachtzuschlag 25,07 €   142,07 €
Mo 10.08 · BAU-002 · 08:00-16:00         7:30   135,00 €   —                       135,00 €
                                        21:30   387,00 €           25,07 €         412,07 €
```

Trois corrections de ce test final se lisent sur cette seule capture :
l'Ausfall payé **sans majoration** (n°30, §2.7), la nuit majorée **sur sa
fenêtre seule** (6:30 net, S-105), et chaque ligne portant sa date, sa
Baustelle et son horaire — sans quoi rien n'est vérifiable.

## DÉFAUT n°48 — une case de 19 px ne se coche pas avec des gants

Mesuré à **344 px** : la case « abgerechnet » du Lohn fait 13×13 px, et sa zone
cliquable 88×**19** px. Le minimum tactile est **44 px** (WCAG 2.5.5). Sur un
chantier en hiver, une cible d'un tiers de la taille se rate — et une case de
paie ratée se coche **à côté**.

**Corrigé** en agrandissant la ZONE, pas le dessin : la case garde son allure,
seule la surface qui reçoit le doigt grandit (`@media(pointer:coarse)`).
**Revérifié en production** (build `CqjwY7Wj`) : `22×22 px`, zone `88×44`,
aucun débordement horizontal à 344 px.

## DÉFAUT n°49 — le menu se lisait mal en thème sombre

Les titres de section (`STEUERUNG`, `PLANUNG`, `KOMMUNIKATION`, `STATISTIK`…)
sortaient à **3,9:1** — `#68788C` sur le navy — pour un texte de **11,5 px**.
Le seuil applicable est **4,5:1** : l'allègement à 3:1 ne vaut qu'à partir de
18,66 px en gras.

Première tentative ratée, consignée : j'ai corrigé la règle `.side-grp-l` et
revérifié — **toujours 3,9**. La couleur venait d'ailleurs
(`button.side-grp-h`, une seconde règle). **Encore deux portes.** Sans la
revérification en production, j'aurais annoncé une correction qui ne
s'appliquait pas.

**Corrigé** avec l'or plein `#C29A4B`, qui garde l'identité Atelier.
**Revérifié** (build `DDDYBx2S`) : **6,7:1** sur les quatre titres. C'est le
menu — s'il se lit mal, tout le reste devient difficile à atteindre.

---

## BALAYAGE DE CONTRÔLE — LA RÈGLE ÉCRITE DEUX FOIS

Le motif dominant de ce test final est **une règle métier réécrite à la main
loin de sa source**. Cinq défauts en viennent (n°26, n°27, n°30, n°46, n°49).
Balayage systématique de toutes les comparaisons de statut écrites en dur, hors
`statusWirkung` :

| Endroit | Rôle | Verdict |
|---|---|---|
| `legacy/App.jsx:1190` | liste « ohne LN » | ✓ applique le n°55 |
| `legacy/App.jsx:2805` | jours de la Wochenbilanz | ✓ n°55, **commenté** |
| `lib/impakt.js:55` | impact d'une absence | ✓ une Schicht annulée n'est affectée par personne |
| `lib/woche.js:309` | compteur `oLN` | ✓ n°55 |
| `legacy/App.jsx:4615` | filtre « nur Erfolgreich / Ausfall bezahlt » | ✓ c'est le libellé même de la case |
| 1590 · 2371 · 3024 · 5167 · 6234 | couleurs, lettres, regroupements d'affichage | cosmétique |

**Aucun nouveau défaut.** Premier balayage de la journée qui ne rend rien —
les comparaisons restantes appliquent toutes le n°55, et deux le disent en
commentaire. La leçon a été absorbée là où elle comptait.

---

## S-097 (fin) / S-111 → S-113 — LA BOUCLE SE REFERME, MESURÉE À L'ÉCRAN

**S-097 · PASS complet.** Le Nachtrag approuvé arrive bien chez Statistik —
fin de la chaîne `U-012`, et la seule chose que le banc n'avait pas pu prouver :

```
⚖ Nachträge (genehmigt): 950,00 € — FINALTEST-PROJEKT-001 (DB Netz): 950,00 € · 1×
   — zusätzlicher Erlös der Maßnahmen (Modul Projekte)
```

Le client dit oui → la recette devient acquise → **la rentabilité du
Statistiker devient vraie**. C'est la promesse affichée sous les Nachträge de
l'écran Projekte, et elle est tenue.

**S-113 · PASS.** La répartition ne se fait pas en silence : elle annonce son
montant, le nombre de chantiers touchés, sa ventilation et **sa clé** :

```
🔁 Pauschal-Umlage: 13633,38 € auf 7 Baustellen verteilt
   — davon Besondere Fahrten (Kraftstoff) 0,00 € + globale Kosten 13633,38 €
   (Schlüssel: pro Kopf & Tag)
```

**S-111 / S-112 · PASS** — le Kosten-Inventar totalise `15570,46 €` sur 9
catégories, chacune avec son nombre de positions, son montant et les sept
règles de répartition possibles. La provenance est portée, jamais ressaisie.

---

## S-114 / S-115 / S-122 — CE QUI EST ÉCARTÉ, ET CE QUI EST ASSIGNÉ

**S-114 · PASS.** L'écran Kosten-Zuordnung porte la phrase exacte que le
scénario réclame :

> *« Gemeinkosten: der Betrag bleibt sichtbar, belastet aber keine einzige
> Baustelle. »*

Un montant écarté **reste un chiffre affiché** — jamais une évaporation. Les
sept règles de répartition sont offertes par catégorie, avec le nombre de
positions et le montant (`Kosten-Inventar` : 15570,46 € sur 9 catégories).

**S-115 · PASS.** `VORSCHLÄGE (39)` avec la phrase de la règle n°34 :
*« Vorschlag annehmen, oder ablehnen und manuell zuordnen »*. La machine
propose, l'homme décide — et il peut refuser puis affecter à la main.

**S-122 · partiellement joué.** L'écran « Alle Aufgaben » est complet : les
14 Abteilungen comme destinataires, 8 statuts (offen → geprüft → storniert →
verworfen), 3 priorités, filtres par échéance et par date de création. Cliquer
`Zuweisen` sans destinataire **laisse le formulaire ouvert sur
`AN ABTEILUNG * — wählen —`** : le garde-fou refuse, comme le banc l'avait
mesuré (`todoFehler` → « Empfänger (Rolle) wählen »).

**Limite de méthode, consignée :** mon pilotage synthétique n'atteint pas les
`<select>` contrôlés par React de ce formulaire — la valeur s'écrit dans le DOM
mais l'état du composant ne suit pas. Le cycle complet d'une tâche
(assignation → prise en charge → retour au demandeur) reste donc à jouer à la
main. Ce n'est pas un défaut de l'app : c'est une limite de l'outil de test, et
elle doit être dite plutôt que masquée par un « PASS ».

---

## S-122 / S-123 — LA TÂCHE TRAVERSE UNE ABTEILUNG ET REVIENT (joués à l'écran)

le propriétaire a assigné la tâche à la main — mon pilotage synthétique n'atteignait
pas les `<select>` React du formulaire. Le reste du cycle a été joué.

**S-122 · PASS.** La tâche arrive, rangée sous son Abteilung, avec son auteur :

```
• Kraftstoff (1)   1 OFFEN
  📌 test · WICHTIG · OFFEN
  📌 Zugewiesen · von Administrator
  FINALTEST — Tankbeleg von BAU-007 klaeren
```

Et elle atteint **le profil destinataire** : `MEINE AUFGABEN — Kraftstoff ·
Meine Aufgaben (1) · Fristen (1)`, badge de navigation à 8. L'écran lui dit
quoi faire : *« Dir wurde diese Aufgabe zugewiesen. Bitte schlage eine
Organisation vor (wie & bis wann) und halte die Frist ein. »*

Bonus non demandé par le scénario : deux **propositions système**
(`🤖 Tankbeleg fehlt: Dorian Hellmann`), anomalies détectées automatiquement et
à *reprendre* explicitement — la règle n°34 appliquée aux tâches.

**S-123 · PASS, et mieux que demandé.** Après `✓ Erledigt` côté Kraftstoff
(`OFFEN 0 · ERLEDIGT 1`), l'état revient au demandeur, **horodaté et tracé** :

```
GESAMT 1 · OFFEN 0 · ERLEDIGT 1
Kraftstoff (1) · ERLEDIGT
🕓 offen → erledigt · 2026-08-10 07:22
[🔎 Geprüft (Endabnahme)] [↺ Wieder öffnen] [✕ Stornieren]
```

Le demandeur garde le dernier mot : `Geprüft (Endabnahme)` pour clore, ou
`Wieder öffnen` s'il n'est pas satisfait. **Celui qui exécute déclare, celui
qui demande valide** — la boucle ne se ferme pas toute seule. C'est plus que ce
que le §S-123 réclamait (« l'état revient au demandeur »).

---

## S-128 / S-130 — LE DATENCENTER (joués à l'écran)

**S-128 · PASS.** Le document se classe seul, par sa provenance :

```
📄 LEISTUNGSNACHWEISE · FINALTEST-LN-BAU-001-v3.png
   Zuordnung: FINALTEST-BAU-001 · 10.08.26 · von FINALTEST-MA-02
```

Catégorie, chantier, date et auteur — tous **dérivés**, aucun ressaisi. Les
quatre états (NEU · IN BEARBEITUNG · BEARBEITET · ARCHIVIERT) sont comptés à
part, et le filtre `● Nur unerledigte` isole ce qui reste à faire.

**S-130 · PASS.** Le cycle complet, mesuré :

```
Alle (1) → 🗑 → Alle (0) · Papierkorb (1) → ↩ Wiederherstellen → Alle (1) ✓
```

Ce qui est jeté part au Papierkorb, **en revient intact**, et le compteur de la
corbeille disparaît avec. Rien ne se perd. La fenêtre de confirmation dit aussi
ce qu'elle ne fait PAS : *« Die Originaldatei und alle Daten der App bleiben
unverändert »* — supprimer du Datencenter n'est pas supprimer le fichier.

## OBSERVATION — 27 fenêtres système restent dans l'app

La suppression appelle `window.confirm`. Le défaut n°19 (corrigé) visait
`window.prompt` pour **saisir un motif** : illisible sur un téléphone,
annulable d'un geste, et le motif y était facultatif. Une confirmation oui/non
n'est pas la même chose — elle ne capture aucune donnée.

`legacy/App.jsx` en compte **27** : suppression d'une Baustelle, désactivation
d'un jour, envoi du plan à N Mitarbeiter, message à TOUS les Mitarbeiter,
suppression d'une Lohnabrechnung…

**Je n'en fais pas un défaut, et c'est délibéré.** Les refondre en modales de
l'app est une décision d'ergonomie — elle appartient à le propriétaire, pas au test.
Ce qui mérite quand même son attention : certaines de ces confirmations gardent
des actes **lourds et irréversibles** (envoyer un message à tous les
Mitarbeiter, effacer toutes les semaines importées), et sur un téléphone une
fenêtre système se valide d'un geste distrait.

## DÉCISION DE LE PROPRIÉTAIRE (10.08) — « oui corrige »

Les **27 fenêtres système de `legacy/App.jsx` ont disparu.** Il n'en reste
aucune : `grep -c "confirm(" src/legacy/App.jsx` ne trouve plus que le
commentaire qui explique pourquoi elles sont parties.

**Ce qui a été construit, et pourquoi ainsi.** La boîte de la maison existait
depuis le 25.07 (`components/Bestaetigen.jsx`) et ne servait qu'à **un seul**
endroit — supprimer un jour de Schicht. Le reste de l'app ne pouvait pas
l'appeler : elle se rendait dans le JSX de son appelant.

`lib/frage.js` renverse cela. `frage({…})` rend une **promesse**, et l'hôte
(`components/FrageHost.jsx`), monté **une fois** à la racine, l'affiche. Les
appelants remplacent mot pour mot :

```js
if (!confirm("…")) return;          →    if (!await frage({…})) return;
```

Trois choix méritent d'être dits, parce qu'ils viennent de ce qu'on a mesuré
toute la journée :

1. **Sans hôte monté, la question ATTEND.** Elle ne répond pas « oui » par
   défaut. Un test qui n'attend pas la réponse n'en reçoit pas — jamais
   d'action destructrice exécutée parce que personne n'écoutait.
2. **Deux gestes coup sur coup donnent deux questions**, dans l'ordre. La
   première ne disparaît pas sans réponse.
3. **Fermer répond toujours quelque chose** (`false`). Une promesse jamais
   résolue laisse l'appelant suspendu pour de bon — exactement le genre de
   blocage silencieux que ce test a passé sa journée à débusquer ailleurs.

**Le mot à saisir.** C'est la réponse au seul danger réel de la fenêtre
système : sur un téléphone, elle se valide d'un geste distrait. Les actes
**irréversibles ou massifs** exigent désormais qu'on TAPE le mot —
`LÖSCHEN`, `SENDEN`, et leurs traductions :

| Acte | Garde |
|---|---|
| Effacer toute la planification | mot `LÖSCHEN` |
| Supprimer une Baustelle (cascade sur toute l'app) | mot `LÖSCHEN` |
| Écrire à **TOUS** les Mitarbeiter | mot `SENDEN` + **le message est relu dans la boîte** |
| Supprimer les fichiers LN / AU / paie / tous les uploads | mot `LÖSCHEN` |
| Supprimer un accès, un login, un Mitarbeiter | mot `LÖSCHEN` |
| Vider le fil d'équipe, la base des factures | mot `LÖSCHEN` |
| Envoyer le plan, relancer, démo, vider le cache | pas de mot — **rien ne se perd**, et la boîte NOMME les destinataires |

`wortStimmt` compare avec `toUpperCase()` et **non** `toLocaleUpperCase()` :
ce dernier dépend de la langue de l'APPAREIL, si bien que la même saisie serait
acceptée sur un téléphone et refusée sur un autre. Le i turc (`İ`/`ı`) est
ramené à la main — le mot affiché est `SİL`, un clavier turc produit `sil`, un
clavier allemand `SIL` : les trois désignent le même mot. L'accent allemand,
lui, garde son sens — **`LOSCHEN` n'ouvre pas**.

14 tests (`lib/__tests__/frage.test.js`), 12 clés × 5 langues, build propre,
suite **5397/5397**, déployé (`DJf0CxUT`).

**MESURÉ EN PRODUCTION** (build `DJf0CxUT`, bundle `index-DJf0CxUT.js` vérifié
au nom du chunk, pas au service worker — la leçon du matin), sur l'acte le plus
lourd de tous : `Stammdaten → 🗑 Einsatzplanung entfernen`.

```
🗑  Gesamte Einsatzplanung entfernen?                              ×

    Alle importierten Wochen und ALLE damit verbundenen
    Baustellen-Daten werden entfernt.

    ┌────────────────────────────────────────────────────────┐
    │ Material/QR, Rückgaben, Prüfungen, Verpflegung/Kosten, │
    │ Dateien und Benachrichtigungen werden ebenfalls        │
    │ gelöscht.                                              │
    │ Mitarbeiter, Löhne und Einstellungen bleiben erhalten. │
    └────────────────────────────────────────────────────────┘

    Zum Bestätigen dieses Wort eingeben: LÖSCHEN
    [ LÖSCHEN                                               ]

              [ Abbrechen ]        [ OK, löschen ]  ← GRISÉ
```

Trois relevés, dans cet ordre :

| Geste | Mesure |
|---|---|
| Ouverture | `OK, löschen` → **`disabled: true`** |
| Saisie de `LOSCHEN` (sans tréma) | **reste `disabled`** — l'accent porte du sens |
| `Abbrechen` | boîte fermée · **2 semaines toujours là** · KW 33 intacte, 3 blocs |

Le bouton dangereux n'a jamais été armé : le mot juste n'a pas été tapé. C'est
précisément ce que la fenêtre système ne savait pas faire — elle n'avait qu'un
« OK » qu'un pouce distrait suffit à toucher.

Ce dépôt n'a aucun banc de rendu (toute la suite est en logique pure), et je
n'en ai pas installé un pour l'occasion : ce serait changer la façon de tester
de la maison sans qu'on me l'ait demandé. La preuve est à l'écran, où elle
compte.

## DEUXIÈME PASSE (10.08) — LES MODULES, ET LA BOÎTE APPREND À ÉCRIRE

**`confirm()` a disparu de toute l'application.** Quatorze fichiers de modules
convertis, `DiagnoseView` comprise. Le compte : **0** dans `src/`.

**Ce que la conversion a mis au jour, et qui n'était pas qu'un habillage.**
Trois écrans enchaînaient DEUX ou TROIS fenêtres système pour un seul geste :

| Geste | Avant | Après |
|---|---|---|
| Annuler une sortie de matériel | `prompt` (motif) **puis** `confirm` | une boîte, motif obligatoire dedans |
| Vider tous les tableaux de bord | `prompt` (motif) + `prompt` (code) + `confirm` | une boîte : motif + mot `ZURÜCKSETZEN` |
| Sortie d'usine | `confirm` (« Fortfahren? ») **puis** `confirm` (« Wirklich sicher? ») | une boîte, mot `WERKSRESET` |

Demander deux fois n'a jamais arrêté un pouce distrait — c'est l'aveu que la
première question ne protégeait rien.

**La boîte capture maintenant du TEXTE** (`eingabe`). Elle remplace les
`window.prompt` qui réclamaient un motif, et elle tient ce que le prompt ne
tenait pas : **un motif obligatoire bloque le bouton**. C'est la leçon du
défaut n°19 — un motif qu'on peut sauter n'est pas un motif.

Le piège évité au passage : quand la boîte capture du texte, elle rend
`{ ok, text }` et **jamais la chaîne nue**. Un texte facultatif laissé vide
vaut `""`, qui est faux ; `if (!await frage(…))` y aurait lu une annulation là
où la personne avait dit oui. Même chose côté Fuhrpark : un `window.prompt`
annulé rendait `null`, que le `|| ""` transformait en réponse vide — la demande
du Mitarbeiter était close **sans qu'un mot lui soit dit**. Maintenant, annuler
n'envoie rien.

**MESURÉ EN PRODUCTION** (build `CwJArhUl`) :

```
🗑  Aus dem Datencenter entfernen?                     ×
    FINALTEST-LN-BAU-001-v3.png
    Die Originaldatei und alle Daten der App bleiben unverändert.
              [ Abbrechen ]        [ OK, löschen ]
```

La boîte **nomme le document** — `confirm()` ne pouvait afficher qu'une ligne.
Annulé : le document est toujours là. Pas de mot ici, et c'est voulu : le
retrait est réversible par le Papierkorb.

70 clés × 5 langues, build propre, suite **5397/5397**.

**Ce que je n'ai PAS vu à l'écran :** le champ de saisie (`eingabe`) lui-même.
Il est rendu par la même boîte et le même hôte que ce qui précède, et la règle
« motif obligatoire = bouton fermé » est tenue par le code — mais je ne l'ai
pas mesuré, et je ne l'écris donc pas comme vérifié.

## TROISIÈME PASSE (10.08) — LES PROMPTS DU TÉLÉPHONE

**`window.prompt` a disparu de `legacy/App.jsx`.** Il n'en reste qu'une trace
dans un commentaire d'archive. Sept étaient **face au Mitarbeiter, sur son
téléphone** :

| Geste du Mitarbeiter | Le motif y était |
|---|---|
| Refuser une Schicht | obligatoire — mais dans un prompt système |
| Refuser un covoiturage | obligatoire |
| Signaler un problème de logement | obligatoire |
| Signaler un problème de covoiturage | obligatoire |
| Signaler une panne | obligatoire |
| Demander un véhicule | obligatoire |
| « Kann nicht » sur une Schicht | libre |

Chacun exigeait un texte dans une fenêtre système : illisible sur un écran de
chantier, refermable d'un geste, et **rien ne garantissait qu'elle soit
remplie** — le code rattrapait après coup, avec un toast. Maintenant le bouton
reste fermé tant que le motif manque : le geste ne se perd plus.

### Ce que la conversion a corrigé au passage

**Le refus de Leistungsnachweis arrivait PRÉ-REMPLI.** Le prompt proposait
`« unleserlich / unvollständig »` comme valeur par défaut : valider sans lire
accusait le déposant d'un défaut que personne n'avait constaté. C'est la faute
du n°27 — l'accusation par défaut — sous une autre forme. Le champ part vide,
et il est obligatoire.

**L'ordre a dû être inversé dans `setDay`, et c'est le point délicat.** Le
correctif du 06.08 (« on n'arrive pas à changer le statut, ça bugue ») impose
que **l'écriture passe d'abord** : à l'époque, un `prompt` annulé empêchait le
statut d'être enregistré, sans le moindre message. La boîte de la maison étant
asynchrone, la demander avant aurait recréé exactement ce bug. Le motif se
demande donc **après** l'écriture — il ne sert qu'au Verlauf et à la
notification, qui viennent après ; le statut, lui, est déjà posé.

**Un nom masquait la boîte.** Le paramètre `frage` de la fonction `melden`
(signalement de covoiturage) cachait `frage` importée dans toute sa portée.
Renommé : deux choses différentes ne portent pas le même nom, surtout quand
l'une est une question et l'autre son mécanisme.

14 clés × 5 langues, suite **5397/5397**, déployé `8y0mjSe7`.

**Ce qui reste, et que je n'appelle pas un défaut :** une dizaine d'`alert()`
dans `App.jsx`. Ce sont des messages, pas des portes — sauf deux, qui affichent
un **mot de passe temporaire** dans une fenêtre système. Celles-là méritent un
examen, mais c'est un autre sujet que les confirmations.

**Et ce que je n'ai toujours pas mesuré à l'écran :** le champ de saisie
lui-même. Deux tentatives de navigation dans le volet ont atterri sur le
mauvais écran, et je préfère l'écrire que de le supposer. Le mécanisme est le
même que celui déjà mesuré deux fois (mot de passe du verrou, boîte du
Datencenter) ; ce qui manque est la vue du champ obligatoire bloquant le
bouton, en production.

**La cause de ces ratés, trouvée après coup :** le volet navigateur n'était
pas affiché. Il ne compose alors aucune image et les clics synthétiques
n'aboutissent pas — le message est explicite : *« the Browser pane is not
displayed, so the page is not compositing frames »*. Ce n'était pas le hasard,
et ça vaut pour toute mesure future : **le volet doit rester visible**.

## QUATRIÈME PASSE — LE MOT DE PASSE QU'UNE FENÊTRE POUVAIT EFFACER

Deux `alert()` affichaient le mot de passe temporaire créé par une remise à
zéro (comptes Disposition et comptes Mitarbeiter). Quand cette ligne s'exécute,
**le serveur a déjà changé le mot de passe** : si la fenêtre se referme d'un
doigt, il n'existe plus nulle part et la personne reste dehors jusqu'à une
autre remise à zéro. Un `alert()` n'offre ni sélection fiable, ni copie, et se
ferme au moindre geste.

La boîte sait maintenant montrer un **secret** : champ en lecture seule qui se
sélectionne au focus, bouton `Kopieren`, et surtout elle **ne se ferme ni par
Échap ni par un clic à côté** — un seul bouton, `Notiert`.

### Une faute de ma part, attrapée par mes propres tests

La forme de la réponse (`{ ok, text }` ou booléen) vivait dans
`components/FrageHost.jsx` : le contrat dépendait donc de **qui rendait la
boîte**. Un test, un rendu serveur ou une seconde implémentation auraient
répondu autre chose au même appel. C'est exactement le défaut que ce test final
a rencontré une dizaine de fois — **la règle écrite ailleurs que là où elle est
lue**. Elle vit désormais dans `lib/frage.js`, qui définit le contrat ; l'hôte
ne dit plus que ce qui s'est passé (oui/non, et le texte tapé).

Trois tests neufs échouaient sur cette forme alors que l'app « marchait » en
production : le banc a vu ce que l'écran cachait. Suite **5404/5404**.

---

# F09 · S-089 — LA CLARIFICATION : LE CHEMIN EXISTE ET SE CONCLUT

**SOLL** : une question du LN-Management sur un LN accepté doit atteindre
l'Einsatzleitung, recevoir une réponse, et se clore.

Joué en entier, deux profils, prod `C47F3YMT` :

| # | Geste | Mesure à l'écran |
|---|---|---|
| ① | LN-Management · `❓ Einsatzleitung fragen` sur le LN accepté | `❓ LN-Management: …` · **`WARTET AUF DIE EINSATZLEITUNG`** |
| ② | Cloche Einsatzleitung | `Klärung zur Schicht FINALTEST-BAU-001` · **`Öffnen`** |
| ③ | Clic `Öffnen` | écran **`Durchführung`**, la question y est |
| ④ | `💬 Antworten` + envoi | `KLÄRUNGEN DES LN-MANAGEMENTS (2)` → **`(1)`** |
| ⑤ | Cloche LN-Management | **`Antwort der Einsatzleitung — FINALTEST-BAU-001`** · *« Ja, die Nacht 22:00-05:00 ist vollständig abgedeckt. Rechnung kann raus. »* · `Öffnen` |

**PASS.** Le fil part, arrive, revient, et la file des questions ouvertes
décroît — ce dernier point est celui qui distingue un vrai circuit d'un simple
envoi de messages.

L'étape ② n'a été obtenue **qu'après correction** : voir le n°52 ci-dessous, qui
a été trouvé en jouant précisément ce scénario.

---

# DÉFAUT n°52 — PRÉVENU, MAIS SANS PORTE

## La mesure

Cloche de l'Einsatzleitung, juste après la question du S-089 :

```
Klärung zur Schicht FINALTEST-BAU-001
FINALTEST S-089 — les heures du 10.08 couvrent-elles la nuit ?
Jetzt                                        [⏰ Erinnerung]
```

**`⏰ Erinnerung` pour seule action.** Toutes ses voisines portaient `Öffnen`
(relevé au DOM, bouton par bouton, pas au texte aplati). On disait à
l'Einsatzleitung qu'une question l'attendait, sans lui donner par où y aller.

## La cause

Le `ziel` de la notification ne portait que des **coordonnées** :

```js
ziel: { weekTag: k.ref.weekTag, bi: k.ref.bi, tag: k.ref.tag }   // aucune vue
```

Or le repli qui promet, en toutes lettres dans `notifications/logic.js`,
*« jamais de notif sans au moins une action tant qu'elle a un ziel »*, exige
`ziel.view` **ou** `ziel.tab` :

```js
if (!out.length && n.ziel && (n.ziel.view || n.ziel.tab)) out.push({ key: "open", … });
```

Une cible qui dit *où dans la semaine* sans dire *quel écran* ne déclenche rien.
Et `ln_klaerung` n'a pas d'entrée au registre des actions : il ne restait que le
snooze.

## Pourquoi `durchfuehrung` et pas `ln`

C'est le point qui demandait de vérifier plutôt que de deviner. Le fil de
réponse vit dans `DurchfuehrungBoard` → `klaerungRepository.antworten`, et
surtout : **`ln` n'est pas dans l'allow de l'Einsatzleitung**. Un `view: "ln"`
aurait été *silencieusement dévié* par `sicheresZiel` vers un écran sans
rapport — on aurait remplacé un bouton absent par un bouton menteur.

La réponse retour souffrait du même mal, dans l'autre sens : elle revient
désormais au LN-Management avec `view: "ln"` — son écran, celui qu'il a le
droit d'ouvrir.

## Vérifié en production — `C47F3YMT`

Une notification déjà émise garde son ancien `ziel` en base : la preuve tient
donc dans **la même cloche, l'avant et l'après côte à côte**.

| Notification | Actions |
|---|---|
| Question émise **avant** le correctif | `⏰ Erinnerung` |
| Question émise **après** | **`✓ Zur Kenntnis genommen` · `Öffnen` · `⏰ Erinnerung`** |

Et le clic sur `Öffnen` ouvre bien **`Durchführung`**, la clarification à
l'écran. **7 tests**, dont ④ qui grave la raison du choix : l'écran LN n'est
pas à l'Einsatzleitung, et le test le prouve au lieu de le supposer.

---

# F09 · S-088 — UN JOUR ANNULÉ NE RÉCLAME AUCUN NACHWEIS

**SOLL** : un jour `Storniert` n'exige pas de Leistungsnachweis.

**Le piège de cette mesure** : constater qu'un chantier est *absent* de l'écran
LN ne prouve rien s'il a simplement disparu du plan. Il fallait donc d'abord
établir qu'il **existe** et qu'il est **annulé**.

**Au Wochenplan, KW 33** — la journée est bien là, et bien annulée :

```
FINALTEST-BAU-007   STORNIERT   07:00-15:00   InfraGo
   Dorian Hellmann · 100 SI      FINALTEST-MA-04 · 100 SI
```

Deux personnes planifiées dessus. **À l'écran Leistungsnachweise**, sur la même
semaine, `FINALTEST-BAU-007` n'apparaît **nulle part** :

- pas de Baustellenbox dans `Ohne LN (Zeitraum)` (badge **1** — seule BAU-002) ;
- pas de carte dans `Nach Tag` (**4** cartes : BAU-001 Mo/Di, BAU-002 Mo/Di) ;
- pas dans les compteurs (`2 OHNE LN`, `4 OHNE RE`) ni dans la bannière.

**PASS.** L'exclusion est cohérente d'un bout à l'autre de l'écran — et elle est
la même règle que celle mesurée en S-079 : `oLN` exclut `Storniert`, et lui seul
(un Ausfall, payé ou non, reste dû — Wortlaut 55).

---

# F13 · S-132 — AUCUN ACTE SANS AUTEUR

**SOLL** : un acte sans auteur identifiable ne doit pas exister.

**IST**, écran `Verlauf`, filtre `alles`, prod `C47F3YMT` :

| Mesure | Valeur |
|---|---|
| Entrées annoncées | **68** |
| Horodatages comptés | **68** |
| Marqueurs `👤` comptés | **68** |
| Auteurs vides | **0** |

**PASS.** Les trois comptes coïncident : aucune entrée n'échappe à son auteur.

## Le bandeau et le bouton — vérifié, pas dénoncé

L'écran affirme *« Nur Lesen: ein Verlauf wird nie korrigiert »* et porte
pourtant, sous chaque ligne, `✎ Diese Eintragung richtigstellen`. Contradiction
apparente — j'ai lu le code plutôt que de cliquer sur des données de production :

```
§12.3 — CORRIGER, C'EST ÉCRIRE UNE ENTRÉE DE PLUS. L'ancienne reste telle
qu'elle a été écrite : sinon le journal ne prouve plus rien, il raconte la
dernière version de l'histoire.
```

Le motif est **obligatoire** (`Was war falsch? (Pflicht)`), la correction crée
une **nouvelle** entrée marquée `✎ Korrektur einer früheren Eintragung`,
l'ancienne devient `überholt` et ne peut plus être re-corrigée. C'est de
l'append-only. **Aucun défaut** : le bandeau dit vrai.

---

# F13 · S-133 / S-134 — LE COMPTE MULTI-PROFILS, ET CE QUI NE SURVIT PAS

**SOLL** : changer de profil change le menu, les droits, les filtres et les
notifications (S-133) — et **aucune permission du premier ne survit dans le
second** (S-134, « le point dur du §23 »).

## Le témoin, choisi avant la mesure

Plutôt que de comparer deux menus à l'œil, j'ai calculé d'abord la différence
exacte entre les deux allow-lists :

```
fuhrpark   : 23 vues        SEULEMENT fuhrpark   : ["fahrgemeinschaft"]
kraftstoff : 23 vues        SEULEMENT kraftstoff : ["fuel"]
```

Deux rôles de même taille qui ne diffèrent que par **une** vue chacun : le test
porte donc sur un point unique et non ambigu.

## La mesure, compte `wilfried_r` (14 profils)

| | profil **Fuhrpark** | profil **Kraftstoff** |
|---|---|---|
| `UNTERKUNFT & FAHRTEN` → `Fahrgemeinschaft` | **présent** | **absent** |
| `Kraftstoff` | absent | **présent** (badge `2`) |
| Groupe `FUHRPARK` (11 vues) | présent | présent — *commun aux deux rôles* |
| Badges | `Mitteilungen 1` | `PLANUNG 2` |

**S-133 — PASS.** Le menu, les badges et les compteurs suivent le profil, pas le
compte.

**S-134 — PASS.** `Fahrgemeinschaft` **disparaît** au passage à Kraftstoff : la
permission du premier ne survit pas au second. Le groupe `FUHRPARK` qui demeure
n'est pas une fuite — les deux rôles le portent, c'est dans leurs allow-lists.

**Ce que ceci NE prouve pas** : que le second profil ne puisse pas *forcer*
l'accès. C'est S-135 (écran) et S-136 (serveur), qui gardent leur réserve —
prouver un refus demande la vraie session serveur, pas l'absence d'un lien.

---

# F13 · S-131 — LE VERLAUF, MESURÉ À L'ÉCRAN

*Mesure prise lors de la session du 10.08 au soir sur la production `DmGqk3FF`, et
consignée ici après coup — elle n'a pas été refaite aujourd'hui.*

**SOLL** : « qui a fait quoi » — un journal consultable, nominatif, qui montre
l'état d'avant et celui d'après, et qu'on ne peut pas retoucher.

**IST**, écran `Verlauf (wer hat was getan)` :

```
65 Einträge · 10 Domänen
👤 <auteur> · <acte> · avant → après
Nur Lesen: ein Verlauf wird nie korrigiert
```

**PASS.** Les trois exigences se lisent d'un coup :
- **65 entrées sur 10 domaines** — le journal couvre bien toute l'app, pas un
  module ;
- **chaque acte porte son auteur** (`👤`) **et son avant → après** — c'est ce
  qui distingue une trace d'un simple compteur : on peut refaire le chemin ;
- **« Nur Lesen »** — le journal ne se corrige pas. Un registre qu'on peut
  réécrire ne prouve rien, et l'écran le dit lui-même au lieu de le sous-entendre.

**S-132 à S-134 restent dus** (filtres, export, portée par rôle), et **S-135 /
S-136 gardent leur réserve serveur** : prouver qu'un profil ne PEUT pas lire un
Bereich demande la vraie session serveur, pas l'écran. Ils ne seront jamais
déclarés PASS depuis le navigateur seul.

---

# DÉFAUT n°51 — CENT TRADUCTIONS CORRIGÉES N'ARRIVAIENT JAMAIS À L'ÉCRAN

Trouvé en regardant pourquoi `npm run lint` rendait **102 erreurs** — un bruit
qu'on avait cessé de lire.

## La mesure

`src/i18n.auto.js` portait **100 clés dupliquées**, dont **56 avec des valeurs
différentes**. En JavaScript, dans un littéral d'objet, **c'est la dernière qui
gagne** — or les corrections de vocabulaire étaient insérées **en tête** de bloc
par les scripts d'ajout. Chacune était donc morte à l'arrivée.

| Clé | Écrit (mort) | Affiché |
|---|---|---|
| `Bemerkung zum Abschluss? (… kommt in den Verlauf)` | « … entre au **journal** » | « … vient dans **le cours** » |
| `Werksreset ausführen` | « Remettre en **sortie d'usine** » | « Effectuer une réinitialisation d'usine » |
| `Stornieren` | « Annuler **la sortie** » | « Annuler » |
| `Monat schließen` | « **Clôturer** le mois » | « Fermer le mois » |

« Verlauf » rendu par « le cours » : le mot juste existait trente lignes plus
haut et n'était jamais lu.

## Pourquoi il ne se voyait pas

**À l'exécution, l'objet chargé a DÉJÀ perdu ses doublons.** Aucun écran, aucun
test de rendu ne pouvait le montrer : la clé existe, elle rend une chaîne, elle
est simplement la mauvaise. Le seul témoin était le lint, et ses 102 lignes
identiques ne se lisaient plus.

## La correction

On garde **la première** occurrence — la main délibérée — et on supprime les
suivantes : l'inverse de ce que fait JavaScript. Les cinq langues portent
désormais exactement **4006 clés** chacune.

**5 tests structurels**, dont celui qui rend le défaut mesurable sans lire une
seule traduction : *ce qui est **écrit** doit égaler ce qui est **chargé***. Si
un doublon revient, ces deux comptes divergent.

Lint : **102 → 0**. Suite **5416/5416**, déployé (`D7Li9uo_`).

---

# CE QUI RESTE — ÉTAT AU 10.08 AU SOIR

## 1. La correction de le propriétaire : la vue Mitarbeiter existait déjà

J'ai répété toute la journée que les gestes du Mitarbeiter étaient injouables
faute de comptes. **C'est faux.** Le profil Administrator porte un groupe de
navigation `Mitarbeiter-Ansicht` qui liste tous les employés, et
`App.jsx:907` ne rend pas un aperçu : il monte **le composant `MA` complet**
avec le nom choisi. Le drapeau `viewAs` ne masque que deux choses de l'onglet
Profil (réglages de notification, changement de mot de passe). Le plan, les
confirmations, le chat, le matériel, les Anträge : c'est la vraie interface, et
les écritures partent sous le nom de la personne.

Cela débloque la moitié MA de **S-075**, classée BLOCKED ce matin, et huit
scénarios de la liste ci-dessous.

**La seule réserve qui tient :** cette vue ne passe pas par une authentification
serveur en tant que cette personne. **S-135 et S-136** — « un profil tente un
Bereich qu'il n'a pas », « le même essai côté serveur » — exigent une vraie
session, sinon on prouve l'écran sans prouver le verrou.

## 2. Les 33 scénarios sans démonstration à l'écran

Sur les 65 scénarios de S-086 à S-150, **39 ont une démonstration**, **26 n'en
ont pas** — ils sont verts au banc, et le banc ne prouve pas l'écran (c'est la
leçon du n°46 : *le banc était vert, et l'app mentait*).

*Mis à jour le 10.08 au soir : S-086, S-088, S-089, S-131, S-132, S-133 et S-134 sont
mesurés à l'écran et passent.*

| Famille | Scénarios |
|---|---|
| LN & Clarification | ~~S-086~~ **PASS** · S-087 · ~~S-088~~ **PASS** · ~~S-089~~ **PASS** · S-090 |
| Projekte & Lohn | S-100 · ~~S-101~~ ~~S-102~~ ~~S-103~~ ~~S-104~~ ~~S-106~~ ~~S-108~~ ~~S-109~~ **PASS** · S-110 |
| Statistik | ~~S-111~~ ~~S-112~~ ~~S-113~~ ~~S-114~~ ~~S-115~~ **PASS** · S-117 |
| Chat & Mitteilungen | ~~S-124~~ ~~S-125~~ ~~S-126~~ ~~S-127~~ **PASS** — *famille close* |
| Verlauf & droits | ~~S-131~~ ~~S-132~~ ~~S-133~~ ~~S-134~~ **PASS** · S-135 · S-136 *(réserve serveur)* · S-139 **PARTIEL** *(limite éthique)* |
| Offline, concurrence, limites | S-141 → S-144 · S-148 · ~~S-149~~ **PASS** · S-150 |

*Recompté le 11.08 au soir, ligne à ligne contre les sections du journal —
la table listait comme « restants » sept scénarios déjà mesurés (S-101 à
S-104, S-106, S-108, S-109) et trois autres joués à l'écran le 11.08
(S-127 et S-149 PASS, S-139 partiel). Une liste de restes qui ment dans ce
sens-là est la pire : elle fait refaire ce qui est fait, et masque ce qui
ne l'est pas.*

Neuf passent par la vue Mitarbeiter (S-087, S-108, S-124 → S-126,
S-141 → S-143) ; deux gardent leur réserve serveur (S-135, S-136).

---

# LA BOÎTE — MESURE À L'ÉCRAN (10.08 au soir, production `DmGqk3FF`)

## Le champ obligatoire qui ferme le bouton — MESURÉ

Cible : Administrator → System-Health → « Alle Dashboards zurücksetzen ». Elle
porte les DEUX mécanismes à la fois : un motif obligatoire et le mot
`ZURÜCKSETZEN`.

**Ce n'est pas une fenêtre système** — `document.querySelector('.modal-bg')`
répond, la boîte de la maison est bien rendue :

```
🗑  Alle operativen Tabellen, Protokolle und Verläufe wirklich leeren?
    Einsatzplanung, Stammdaten, Einstellungen, Fahrzeuge und Material-Inventar
    bleiben erhalten. Vorher wird automatisch ein Backup erstellt.
    Grund für die globale Zurücksetzung (Pflicht) *   [textarea]
    Zum Bestätigen dieses Wort eingeben: ZURÜCKSETZEN [input]
                                   [Abbrechen] [Zurücksetzen]
```

| Motif | Mot saisi | `Zurücksetzen` |
|---|---|---|
| vide | vide | **disabled** |
| rempli | vide | **disabled** |
| **vide** | `ZURÜCKSETZEN` exact | **disabled** |
| rempli | `ZURUCKSETZEN` (sans tréma) | **disabled** |
| rempli | `ZURÜCKSETZE` (tronqué) | **disabled** |
| rempli | `zurücksetzen` | actif |
| rempli | `ZURÜCKSETZEN ` (espace final) | actif |

**Les deux verrous sont INDÉPENDANTS** : la troisième ligne le prouve — le mot
exact ne suffit pas, le motif seul suffit à barrer la porte.

**CONSTAT, pas défaut :** la comparaison tolère la casse et l'espace final. Le
tréma, lui, reste exigé (`ZURUCKSETZEN` refusé). Il faut donc taper les douze
lettres consciemment : la friction voulue tient. Une exigence stricte au
caractère près ferait rater le geste à qui a le bon mot — sans rien protéger de
plus.

**Rien n'a été armé ni effacé.** Le bouton s'est trouvé actif deux fois pendant
la mesure de tolérance ; il n'a jamais été cliqué, les champs ont été revidés,
et la boîte a été fermée par `Abbrechen` (`modale fermée ✓`).

## La boîte à secret — NON MESURÉE, et pourquoi

`geheimnis` n'a que deux appelants (`App.jsx:5419` et `:5684`) : les DEUX sont
des remises à zéro de mot de passe, et la boîte ne s'ouvre qu'**après** que le
serveur a déjà posé le nouveau mot. Il n'existe aucun chemin pour la voir sans
mettre quelqu'un dehors.

`frage()` n'est pas exposé sur `window`, et l'importer depuis la console
créerait une **seconde instance** du module dont l'abonné vaut `null` : la
question partirait dans une file que rien ne rend. Le piège est connu et
documenté — le contourner produirait une fausse mesure.

**Reste donc à faire, avec l'accord de le propriétaire :** remettre à zéro le mot de
passe de `FINALTEST-MA-05` — compte de test, personne n'est gêné — et mesurer
alors le champ copiable, le bouton unique `Notiert`, et l'insensibilité à Échap
et au clic extérieur.

---

# F09 · S-086 — L'ACCEPTATION, MESURÉE À L'ÉCRAN (10.08 au soir, prod `DmGqk3FF`)

**SOLL** : accepter le Leistungszeitraum pose la coche **à cet instant** sur
toutes les Schichten de la période, et éteint les alertes correspondantes.

**Avant** — écran Leistungsnachweise, KW 33 :

```
🚨 4 Schicht(en) OHNE Leistungsnachweis          0/2 Boxen komplett
🗓 10.08.26 – 11.08.26 · 2 Tage
🛠 FINALTEST-BAU-001   ✕ ABGELEHNT   OHNE LN   OHNE RE
```

**Après un clic sur `✓ Vorschlag akzeptieren`** :

```
🚨 3 Schicht(en) OHNE Leistungsnachweis
🛠 FINALTEST-BAU-001   ✓ AKZEPTIERT   OHNE RE
   MO ✓   DI ✓
```

**PASS.** Trois choses se vérifient d'un coup :
- le statut bascule `✕ ABGELEHNT` → `✓ AKZEPTIERT` — un refus se retravaille,
  il ne bloque pas définitivement ;
- **les DEUX jours** du Zeitraum reçoivent la coche (`MO ✓ · DI ✓`), conforme à
  la promesse écrite au-dessus : *« Beim Akzeptieren wird der LN auf allen
  Schichten des Zeitraums gesetzt »* ;
- `OHNE LN` disparaît de la box, seul `OHNE RE` demeure — l'ordre du §S-090 est
  respecté : le Nachweis d'abord, la facture ensuite.

**⚠ CORRECTION — j'avais écrit ici une explication FAUSSE.** J'affirmais que
la bannière ne tombait que de 1 « parce qu'elle ne compte que les jours passés,
et que le 11.08 est aujourd'hui ». **Nous sommes le 10.08** (revérifié le
soir même dans le navigateur : `Mon Aug 10 2026 21:13`) (vérifié :
`new Date()` en production rend `2026-08-10`), et cette bannière ne vient pas
de `lnFehltGesamt` mais de `bilanz.ohneLn`. L'explication ne tenait pas.

C'était exactement la faute que ce test traque partout ailleurs : un
raisonnement plausible, présenté comme une mesure. L'écart 4 → 3 était un VRAI
défaut — voir n°50 ci-dessous.

## Ce que je n'ai PAS pu mesurer, et pourquoi

**La boîte à secret — bloquée sur une question de compte.** le propriétaire a donné son
accord pour `FINALTEST-MA-05`, mais **ce compte n'existe pas** : l'écran des
accès ne porte que onze comptes Disposition, tous rattachés à des **personnes
réelles** (`a.begue@josan-gmbh.de`, `kayathie@yahoo.fr`, …). Cliquer un `Reset`
mettrait un collègue dehors jusqu'à ce qu'on lui transmette le nouveau mot.

Il faut donc soit un compte Disposition jetable, soit que le propriétaire déclenche
lui-même le Reset sur un compte de son choix. **Non mesurée reste non mesurée.**

**L'onglet `Rechnungen`** de l'écran LN ne répond pas à mon pilotage synthétique
(même limite que le formulaire d'assignation de tâche du 10.08 : sélecteur
contrôlé par React). S-090 est donc établi par son versant LN — `OHNE LN`
tombe, `OHNE RE` reste — mais pas par le versant facture.

---

# DÉFAUT n°50 — DEUX VUES DU MÊME JOUR, DEUX VERDICTS

Trouvé en cherchant pourquoi la bannière tombait de 4 à 3 au lieu de 4 à 2
après l'acceptation d'un Leistungszeitraum de 2 jours.

## La mesure

Après acceptation du Zeitraum de `FINALTEST-BAU-001` (10.08 – 11.08) :

| Vue | Ce qu'elle dit du MÊME jour (Mo 10.08) |
|---|---|
| **Par box** (`Ohne LN (Zeitraum)`) | `✓ AKZEPTIERT` · `MO ✓` · `DI ✓` · badge tombé à **1** |
| **Par jour** (`Nach Tag`) | `✕ ABGELEHNT` · `OHNE LN` · `2× — ESKALATION` |
| Bannière | `🚨 3 Schicht(en) OHNE Leistungsnachweis` (attendu : 2) |

## La cause, exacte

`mapStatus(rec, planX)` — `modules/ln/logic.js:125` :

```js
if (!rec || rec.st == null || rec.st === "") return planX ? "akzeptiert" : "angefordert";
...
case "abgelehnt": return "abgelehnt";
```

**La coche du plan (`planX`) n'est consultée QUE s'il n'existe aucun
enregistrement du jour.** Dès qu'un LN a été refusé ce jour-là, l'acceptation
d'un Zeitraum — qui pose bien `days[d].ln = "X"` et écrit un `boxRec.bestaetigt`
— ne peut plus rien y changer : le vieux rec `abgelehnt` gagne pour toujours.

`needsLn: nachweisPflichtig && lnStatus !== "akzeptiert"` reste donc vrai, et
la bannière compte un jour dont le Nachweis est accepté.

## Ce que ça coûte

Le LN-Management voit `ESKALATION` et `OHNE LN` sur un jour **déjà couvert**. Il
relance le Sakra pour un Nachweis qu'il vient lui-même d'accepter. Et le
compteur qui pilote sa file de travail est faux.

## Pourquoi je ne l'ai PAS corrigé à chaud

La correction évidente — « la coche l'emporte sur le rec » — est **dangereuse** :
la séquence *accepter le Zeitraum, puis refuser ce jour* laisserait la coche en
place et **masquerait le refus**. On remplacerait un faux positif par un faux
négatif, du mauvais côté (un LN refusé passerait pour accepté).

**La correction juste** doit comparer les horodatages : un jour est couvert si
un `boxRec.bestaetigt` le couvre ET que son `ts` est plus récent que celui du
rec du jour.

## LA CORRECTION (10.08 — `management.js`, `lnManagementListe`)

C'est **l'horodatage qui tranche**, comme partout ailleurs dans cette app : la
dernière décision fait foi, et elle seule.

```js
const boxRec  = lnState[boxKey(week.tag, bi)] || null;
const boxDeckt = !!(boxRec && boxRec.bestaetigt
  && (!Array.isArray(boxRec.tage) || boxRec.tage.includes(d)));
const boxNeuer = boxDeckt && String(boxRec.ts || "") > String((rec && rec.ts) || "");
const lnStatus = boxNeuer ? "akzeptiert" : mapStatus(rec, planX);
```

**Les trois écrivains de box produisent bien cette forme** — vérifié un par un
plutôt que supposé : `boxAkzeptieren`, `boxManuellZuordnen` (managementRepository)
et le chemin multi-Baustelle `zeitraumAlleZuordnen`, dont le hook construit
`{ bestaetigt:true, tage, ts }`. Un `tage: []` ne couvre rien, ce qui est juste :
un Zeitraum vide n'accepte aucun jour.

**7 tests** (`ln/__tests__/n50-zeitraum-vs-tag.test.js`), dont le point dur ④ :
*accepter le Zeitraum PUIS refuser ce jour* → le jour reste `abgelehnt`. C'est
le test qui interdit la correction facile. Suite complète **5411/5411**,
déployée en production (`BZS35bO1`).

## RE-VÉRIFIÉ À L'ÉCRAN — prod `D7Li9uo_`, profil LN-Management

Les deux vues disent enfin la même chose du même jour :

| | avant | après |
|---|---|---|
| `Nach Tag` · Mo 10.08 · BAU-001 | `✕ ABGELEHNT · OHNE LN · 2× ESKALATION` | **`✓ AKZEPTIERT · OHNE RE`** |
| `Nach Tag` · Di 11.08 · BAU-001 | — | **`✓ AKZEPTIERT · OHNE RE`** |
| Bannière | `🚨 3 Schicht(en) OHNE LN` | **`🚨 2`** |
| Compteurs | — | **`2 OHNE LN` · `4 OHNE RE` · `0 ZU PRÜFEN`** |
| Onglet `Ohne LN (Zeitraum)` | — | badge **1** (seule BAU-002 reste) |

Le compte se referme exactement : **4 jours-box dus, moins les 2 couverts par le
Zeitraum accepté, égale 2**. Bannière, compteurs, vue par box et vue par jour
concordent — c'est cette concordance qui manquait.

Et `OHNE RE` demeure sur les deux jours acceptés : l'ordre du §S-090 tient, le
Nachweis d'abord, la facture ensuite.

**n°50 — PASS après correction.**

---

# S-126 — LA MITTEILUNG PRIVÉE (10.08 au soir, prod `t-KNPZp_`)

**Le SOLL n'est pas un affichage, c'est une confidentialité :** un message
adressé à un seul Mitarbeiter, et le second ne doit pas le voir.

## Deux mesures de fond, avant d'envoyer quoi que ce soit

Le fil d'un Mitarbeiter est filtré par `m.maId === me?.id`
(`legacy/App.jsx:6603`), et `me` est résolu **par le nom** :
`mitarbeiter.find(m => m.name === name)` (`App.jsx:5830`). Deux façons de fuir
en découlent — un homonyme, ou un message sans destinataire (`maId` absent,
que `=== undefined` attraperait pour tout `me` non résolu).

Mesuré dans la production, pas supposé :

```
71 Mitarbeiter · noms en double : AUCUN
3 messages      · sans destinataire : AUCUN
```

Les deux chemins existent dans le code ; **aucun n'a d'instance vivante**. Je
les consigne comme veille, pas comme défaut.

## L'envoi, puis les deux écrans

Message envoyé depuis la Disposition au seul `FINALTEST-MA-01` :
`PRIVAT-TEST S-126 nur fuer FINALTEST-MA-01`. À la source, **un seul
exemplaire**, `maId: 22zxqsj`, `from: dispo` — pas de copie, pas de diffusion.

| Écran mesuré | Ce qu'il affiche |
|---|---|
| `FINALTEST-MA-01` · Chat → **Disposition** | le message, `Disposition · ALLGEMEIN · 10.08., 21:27`, sous ses deux anciens |
| `FINALTEST-MA-04` · Chat → **Disposition** | **« Noch keine Mitteilungen mit der Disposition. »** |

Le badge de l'onglet Chat de MA-01 est passé de **2 à 3** ; celui de MA-04 n'a
pas bougé.

## Le piège que j'ai failli prendre pour une mesure

Ma première vérification a répondu « MA-04 voit le message » — et c'était
**faux**. J'étais resté sur l'écran Mitteilungen de la **Disposition**, où
l'Einsatzleitung voit tous les fils par construction. Le contrôle qui m'a
rattrapé est bête et vaut d'être écrit : **avant de lire un écran, vérifier de
QUI il est**. Ici, la présence des six onglets `Plan · Stunden · Chat ·
Material · Anträge · Profil` prouve qu'on est bien dans la vue du Mitarbeiter.

Sans ce contrôle, j'aurais déclaré une fuite de confidentialité qui n'existe
pas — l'exact symétrique du défaut n°46, où l'app mentait et le banc était
vert.

**S-126 — PASS.**

---

# S-124 — LE CHAT DE LA SCHICHT (10.08 au soir, prod `t-KNPZp_`)

**Le SOLL :** « le canal existe, chacun voit ce qu'il doit voir ». Comme S-126,
c'est une question de PÉRIMÈTRE, pas d'affichage — et elle se prouve par trois
mesures, pas une.

Message écrit depuis `FINALTEST-MA-01` dans le chat de `FINALTEST-BAU-001`
(lundi 10.08, 22:00-05:00), Schicht qui porte trois personnes :

```
TEAM-TEST S-124 Treffpunkt 21:45 am Tor
```

| Contrôle | Écran mesuré | Résultat |
|---|---|---|
| **auteur** | `MA-01` · Chat → Schichten → BAU-001 | le message s'affiche |
| **coéquipier** | `MA-03` · même chemin | **badge rouge `1`**, puis le message avec son auteur nommé : `FINALTEST-MA-01 · Mo., 21:39` |
| **non planifié** | `MA-04` · Chat → Schichten | **`FINALTEST-BAU-001` n'est pas dans sa liste** |

La liste de `MA-04` contient BAU-002, BAU-007, BAU-006 et BAU-003 — et rien
d'autre. Il ne voit pas le message parce qu'il **n'a pas le canal** : il ne
peut pas l'ouvrir, pas seulement pas le lire.

## Ce que l'écran dit de lui-même

L'app énonce sa propre règle, en bas du chat :

> *« Sichtbar für alle, die auf dieser Baustelle geplant sind. Nach Abschluss
> der Baustelle wird der Chat archiviert. »*

Et elle la tient : chez `MA-03`, le seul chat listé est celui de sa seule
Baustelle. Chez `MA-01`, `FINALTEST-BAU-005` porte la mention **« Nur du auf
dieser Baustelle »** — un chat à une personne se nomme au lieu de faire croire
à un canal d'équipe. Les Baustellen finies passent en `ARCHIVIERT` et restent
lisibles.

**S-124 — PASS.**

---

# S-125 — LE SAKRA ÉCRIT AU BUREAU, ET LE BUREAU RÉPOND

**Le SOLL :** message reçu, **et réponse possible**. Les deux moitiés comptent —
un canal qui part sans revenir n'est pas un canal.

Écrit depuis `FINALTEST-MA-02`, Sakra de `FINALTEST-BAU-001`, par
`Chat → Disposition` :

```
SAKRA-TEST S-125 Zufahrt Tor 3 ist gesperrt, brauchen Anweisung
```

| Étape | Mesure |
|---|---|
| envoi | en base : `from: ma · topic: allgemein · rd: false` |
| réception | menu de la Disposition : **`Mitteilungen 1 → 2`** ; la liste montre `FINALTEST-MA-02 •` avec l'aperçu et la pastille `1` |
| réponse | envoyée depuis le fil du bureau |
| retour | chez le Sakra : onglet **`Chat 1`**, puis les deux messages face à face |

```
SAKRA-TEST S-125 …                    ALLGEMEIN · 10.08., 21:56   ✎ 🗑
ANTWORT S-125 Tor 3 gesperrt …        Disposition · ALLGEMEIN · 10.08., 22:02
```

Le routage est **affiché à l'écran**, sous le champ : *« Das Thema steuert, wer
antwortet: Lohn → Lohnbüro · Kraftstoff → Kraftstoff-Verantwortlicher ·
Material → Materialverwaltung · Allgemein/Problem → Einsatzleitung »*. Le sujet
choisi était `Allgemein` — l'Einsatzleitung, conformément.

Et le message du Sakra porte ✎ 🗑 : *« Eigene Nachrichten kannst du 30 Minuten
lang bearbeiten oder löschen »* — on peut se corriger, pas réécrire l'histoire.

**S-125 — PASS.**

## ⚠ LA LIMITE DE LA « MITARBEITER-ANSICHT » — J'AI FAILLI ÉCRIRE UN FAUX DÉFAUT

En jouant S-125 j'ai vu, dans la vue Mitarbeiter, le sélecteur de langue passer
à `FR` **sans que rien ne se traduise** : `<html lang>` restait `de`, la langue
stockée `de`, et tous les textes allemands. Reproduit proprement avec un vrai
événement de changement — donc pas un artefact de pilotage.

**Ce n'est pourtant PAS un défaut du produit.** La langue active se décide
ligne 852 de `legacy/App.jsx` :

```js
setActiveLang((screen === "ma" && session?.name)
  ? (mitarbeiter.find(m => m.name === session.name)?.sprache || ui.lang || "de")
  : (ui.lang || "de"));
```

La langue du Mitarbeiter ne s'applique que dans une **vraie session ouvrier**
(`screen === "ma"`). La `Mitarbeiter-Ansicht` de l'Administrator rend avec
`screen === "dispo"` : la condition est fausse, on retombe sur `ui.lang`.

**Conséquence pour la suite du test :** tout ce qui dépend de la SESSION n'est
pas fidèlement reproduit par cette vue. Ce qui dépend du NOM (plan,
confirmations, chat, matériel, messages) l'est — c'est ce que S-124 et S-126
viennent de prouver. La langue, non.

Je le consigne comme **réserve de méthode**, au même titre que la réserve
serveur de S-135/S-136 : la vue prouve ce qu'une personne voit, pas ce qu'une
session décide.

---

# LA CLOCHE, CENTRE DE TOUS LES PROFILS (10.08 au soir)

Demande de le propriétaire, au mot : *« la cloche de notification principale doit
recevoir toutes les notifications relatives au profil… et ça pour tous les
profils de l'app »*. Elle est née d'une observation juste : le Statistiker
n'avait reçu **aucune cloche** pour l'Aushang qui le visait.

## DÉFAUT n°51 — une liste de sujets vide voulait dire « tout »

Le catalogue est explicite : `ROLE_TOPICS.statistiker = []` — **aucun sujet de
Mitarbeiter**. L'écran des Mitteilungen faisait :

```js
const allowed = (topics && topics.length) ? topics : Object.keys(TOPICS);
```

`[]` n'a pas de longueur : la liste vide tombait dans le repli et rendait les
**six** sujets.

**Mesuré à l'écran, en production, profil Statistiker :**

```
FINALTEST-MA-01 · 3 Nachrichten
  ✅ Urlaub / Abwesenheit — genehmigt        ALLGEMEIN · 20:25
  ✅ Krankmeldung (AU) — genehmigt           ALLGEMEIN · 20:25
  PRIVAT-TEST S-126 nur fuer FINALTEST-MA-01 ALLGEMEIN · 21:27
```

Un **arrêt maladie approuvé** chez le profil qui analyse la rentabilité — et le
champ d'envoi actif, donc il pouvait aussi écrire à n'importe qui. L'app a
pourtant une section « Medizin. Unterlagen » avec ses propres droits : la liste
des messages la contournait entièrement.

`undefined` (rôle inconnu du catalogue) et `[]` (rôle qui n'a droit à rien) ne
sont **pas** la même chose. Seul le premier mérite un repli — et il l'a déjà,
là où `topics` se construit. Et un profil sans sujet ne reçoit plus une liste
vide en silence : l'écran lui dit pourquoi, et où sont ses canaux.

**Revérifié en production** (`BEKt_GX1`) : la liste des fils a disparu, le
bandeau affiche `Sichtbare Themen für deine Rolle:` — vide — et le refus est
écrit.

## DÉFAUT n°52 — un avis exigeait un accusé de lecture sans prévenir personne

Le module des Anschläge ne touchait **pas une seule fois** la cloche. Un avis
publié vers « Disposition (alle Profile) » n'émettait rien : le destinataire ne
le découvrait qu'en ouvrant l'écran par hasard.

Or l'annonce est **adressée** (elle a une Zielgruppe) et elle **réclame une
preuve de lecture**. Demander à quelqu'un de confirmer qu'il a lu une chose
dont on ne l'a jamais averti, c'est le n°31 sous une autre forme.

`anschlagEmpfaenger()` dit qui est visé — en logique pure : `Alle`,
`Alle Mitarbeiter`, `Sakras`, `Disposition`, ou un rôle nommé. L'écran ne
fournit que **qui existe**. Id déterministe par annonce × destinataire :
republier remplace au lieu d'empiler.

**Et le banc de la maison a attrapé ma première version** : je pointais vers un
onglet `msgs` qui n'existe pas côté Mitarbeiter — il lit les Aushänge dans son
onglet **Chat**. `interaktion.notif-ziele-existent` a refusé le correctif, à
raison : une cloche qui ouvre un écran blanc ne vaut pas mieux qu'une absence
de cloche.

## DÉFAUT n°53 — deux profils dont la cloche ne pouvait pas sonner

| Événement | Qui était prévenu | Qui ne l'était pas |
|---|---|---|
| Problème de logement | `verwaltung`, `einsatzleiter` | **`unterkunft`** |
| Problème de covoiturage | `einsatzleiter` | **`fahrgemeinschaft`** |

Le plus net : les deux notifications ouvrent `view: "unterkunft"` et
`view: "fahrgemeinschaft"` — **les écrans de ces profils**. On envoyait
quelqu'un chez eux sans jamais les avertir chez eux.

Les deux passent désormais **en premier** ; l'Einsatzleitung reste informée
(c'est elle qui replanifie), la Verwaltung garde le logement (le loyer et la
paie en dépendent).

### Ce que la correction change vraiment

Pas seulement un destinataire de plus. **Les listes sont exportées** —
`UNTERKUNFT_PROBLEM_EMPFAENGER`, `FG_PROBLEM_EMPFAENGER`,
`KRAFTSTOFF_FREIGABE_UEBERWACHUNG`. « Qui est prévenu » est une règle métier :
enfouie dans une boucle, elle échappe à toute vérification — et c'est
exactement l'angle mort qui a coûté deux profils.

La preuve par l'exemple : mon propre garde-fou a d'abord accusé le
**Statistiker** d'être muet. Il ne l'était pas — sa liste vivait dans une
boucle que le banc ne savait pas lire. Une règle qu'un test ne peut pas lire
est une règle que personne ne relit.

Le banc `interaktion.cloche-tous-profils` tombe désormais le jour où un profil
redevient sans cloche. Seul `master` y est admis : l'Administrator n'a pas de
métier propre et voit tout par ailleurs.

18 + 7 tests, suite **5458/5458**, déployé `rT3GNweF`.

---

# ÉTAT DES 33 SCÉNARIOS — POINT AU 11.08

Le tableau plus haut était **en retard sur la réalité** : S-124, S-125, S-126,
S-111 → S-115 y figuraient encore comme dus alors qu'ils sont mesurés et
journalisés plus bas. Corrigé.

## Ce qui reste réellement (≈ 20)

| Famille | Scénarios encore sans preuve à l'écran |
|---|---|
| LN | S-087 · S-090 *(versant facture)* |
| Projekte & Lohn | S-100 → S-104 · S-106 · S-108 · S-109 · S-110 |
| Statistik | S-117 |
| Mitteilungen | S-127 |
| Droits | S-139 · **S-135 · S-136** *(réserve serveur, jamais PASS sans session)* |
| Limites | S-141 → S-144 · S-148 · S-149 · S-150 |

## Les deux conditions matérielles, et elles ne dépendent pas de moi

Ce passage s'est interrompu sur les deux mêmes obstacles, qui reviennent à
chaque session :

1. **La session tombe** — l'app repasse sur `Willkommen zurück`. Je ne saisis
   pas de mot de passe : sans session ouverte, aucun scénario ne se joue.
2. **Le volet Browser repasse en `hidden`** — `document.visibilityState`
   le confirme. Les clics DOM passent encore, mais aucune capture n'est
   possible et les clics par coordonnées ne portent pas.

Mesurer à l'aveugle produirait des « PASS » que je ne pourrais pas défendre —
c'est exactement ce que le n°46 a coûté. **Je préfère écrire l'arrêt que
fabriquer une preuve.**

## Trois scénarios sont prêts à être joués en quelques minutes

Dès que la session est ouverte et le volet affiché :

- **S-127** — l'annonce `S-127 Test Disposition` existe déjà au Schwarzes
  Brett, ciblée « Disposition (alle Profile) » : il suffit d'ouvrir le profil
  Statistiker et de vérifier qu'il la voit.
- **S-149** — recherche globale sur `FINALTEST`.
- **S-139** — un compte désactivé, visible dans `Mein Konto`.

Les huit de la famille Lohn (S-100 → S-110) demandent la vue Mitarbeiter pour
le Vorschuss (S-108) ; les quatre de la famille Limites (S-141 → S-144)
demandent de couper le réseau, ce qui se fait depuis le volet.

---

# S-127 · S-149 · S-139 — JOUÉS À L'ÉCRAN (11.08, prod `index-hKNJZk5-.js`)

## S-127 — le Statistiker reçoit bien les messages · **PASS**

**SOLL** : le Statistiker a la messagerie, et une annonce ciblée
« Disposition (alle Profile) » l'atteint.

Mesure, profil Statistiker :

```
Menu : Mitteilungen · PRÉSENT
SCHWARZES BRETT                                   1 NEU
📌 S-127 Test Disposition   DISPOSITION (ALLE PROFILE)
   « Nachricht an alle Dispositions-Profile — erreicht sie den Statistiker? »
   Administrator · 10.08.        [gelesen & verstanden ✓]
```

L'annonce l'atteint, elle est **non lue** (le n°54 rend la lecture personnelle,
donc elle n'hérite plus de celle d'un autre porteur du profil), et le bouton
de confirmation lui est offert.

Et la phrase du n°51 est là : *« Für dieses Profil sind keine
Mitarbeiter-Themen freigegeben — die Mitteilungen der Mitarbeiter laufen über
die zuständigen Profile »*. Une liste vide **dit pourquoi** au lieu de se taire.

## S-149 — la recherche globale retrouve l'univers de test · **PASS**

Depuis le profil **Statistiker** (donc pas l'Administrator), un seul mot :

```
👷 FINALTEST-MA-01 … MA-05     Mitarbeiter  →
🛠 FINALTEST-BAU-001 … BAU-007  Baustelle · InfraGo · Mainzer Straße 100  →
```

**Douze objets distincts**, chacun **typé** (Mitarbeiter / Baustelle), portant
son contexte (client, adresse) et **cliquable** — aucun résultat mort.

## S-139 — le compte désactivé · **PARTIEL, et la limite est éthique**

Mesuré :

```
wilfried_r@yahoo.fr (du)   ✓ Aktiv   [Reset]
a.begue@josan-gmbh.de      ✓ Aktiv   [Reset] [Deaktivieren] [Löschen]
berbatov_kanel@yahoo.fr    ⏳ Eingeladen
```

**Le compte de la personne connectée ne porte NI `Deaktivieren` NI `Löschen`.**
On ne peut pas s'enfermer dehors — le garde-fou existe et il est visible. Les
autres comptes portent les trois actions, et la colonne STATUS distingue
`✓ Aktiv` de `⏳ Eingeladen`.

**Ce qui reste non mesuré, et je ne le forcerai pas :** « il ne peut plus rien,
et on sait quand » exige de désactiver un compte réel. Les onze comptes
Disposition appartiennent tous à des personnes de l'entreprise ; en désactiver
un les met dehors. Il faut un compte jetable, ou que le propriétaire le fasse.

---

# DÉFAUT n°56 — LE SEUIL NE SUFFISAIT PAS

le propriétaire, 11.08 : **« les autres profils ne recevaient pas toutes les
notifications par la cloche »**.

Le garde-fou posé pour le n°53 ne vérifiait qu'un **seuil** : *au moins un
événement métier par profil*. Il a attrapé les deux profils totalement muets —
il ne disait **rien** des événements manquants à un profil qui en recevait déjà
un. Un seuil n'est pas une couverture.

## L'inventaire — 26 événements, et quatre profils sur un seul

En croisant tous les `melde({ an, typ })` de l'app avec les listes exportées :

| Profil | Événements métier avant correction |
|---|---|
| projektmanager | `nachtrag_entschieden` — **un seul** |
| statistiker | freigabe carburant — **un seul** |
| unterkunft | `unterkunft_problem` — **un seul** |
| fahrgemeinschaft | `fahrgemeinschaft_*` — **un seul** |

## Cinq avis ouvraient l'écran d'un profil qui n'en était pas destinataire

C'est **la faute exacte du n°53, répétée ailleurs** :

| Événement | Allait à | Manquait |
|---|---|---|
| `unterkunft_zuordnung_geaendert` | einsatzleiter | **unterkunft** |
| `unterkunft_vertrag_beendet` | verwaltung | **unterkunft** |
| `fahrgemeinschaft_abgelehnt` | einsatzleiter | **fahrgemeinschaft** |
| `fahrgemeinschaft_storno` | einsatzleiter | **fahrgemeinschaft** |
| `nachtrag_eingereicht` | chefin | **statistiker** |
| `nachtrag_abrechenbar` | lnb | **projektmanager** |

**Aucun événement inventé** — les existants sont routés vers le bureau dont
c'est le métier. Deux méritent leur raison : un Nachtrag `eingereicht` est une
**recette en attente** qui change la prévision du Statistiker (§9.4), et un
Nachtrag devenu facturable concerne d'abord le **Projektmanager**, qui suit le
cycle du sien.

**On ajoute, on ne remplace pas :** chaque destinataire d'avant reste prévenu —
c'est vérifié test par test.

## Ce qui change dans le garde-fou

Les six listes sont **exportées** (`UNTERKUNFT_ZUORDNUNG_EMPFAENGER`,
`UNTERKUNFT_VERTRAG_EMPFAENGER`, `FG_ABLEHNUNG_EMPFAENGER`,
`FG_STORNO_EMPFAENGER`, `NACHTRAG_EINGEREICHT_EMPFAENGER`,
`NACHTRAG_ABRECHENBAR_EMPFAENGER`). Le banc passe de **7 à 14 mesures** et
vérifie désormais le **progrès** — les quatre profils qui vivaient sur un seul
événement en ont trois ou plus — pas seulement l'absence de régression.

**Flakiness corrigée au passage :** le banc relisait tout `src` à chaque appel
et dépassait 5 s sous la charge de la suite complète. Mémoïsé. Même leçon que
`backup-portee` — *un test qui rougit sur la charge envoie chercher au mauvais
endroit.*

## ⚠ CE QUI RESTE DÛ SUR CE DÉFAUT

**Les cinq cloches ne sont PAS encore vérifiées à l'écran.** Le n°53 l'a été
(Unterkunft et Fahrgemeinschaft, mesurés en production). Le n°56 ne l'est
qu'au code et au banc — et ce test a passé sa campagne à démontrer que **cela
ne suffit pas**. À jouer à la prochaine session, en production.

---

# n°56 — VÉRIFIÉ À L'ÉCRAN, EN PRODUCTION (11.08.2026)

Bundle `index-zU8E_udM.js`, `josan-cockpit.de`, session authentifiée.
**Les six routages sont mesurés à la cloche du profil destinataire**, pas
seulement au banc. La dette ouverte à la section précédente est soldée.

## Le défaut, lisible dans les données avant toute manipulation

Sonde en lecture seule sur `spiegel:state:notifv2` (124 avis) :

| Type | Ce qui existait |
|---|---|
| `nachtrag_eingereicht` | **`dispo:chefin` seul** (N-001) |
| `nachtrag_abrechenbar` | **`dispo:lnb` seul** (N-001) |
| les quatre autres | jamais émis |

Les avis d'avant le correctif portent l'id ancien (`nt-ein:hw151yc`) ; ceux
d'après portent le destinataire dans l'id (`nt-ein:statistiker:rx89tej`).
**Le défaut et son correctif se lisent côte à côte dans la même cloche** :
le Projektmanager voit N-002 « abrechenbar » et ne voit pas N-001.

## Les six mesures

| Événement | SOLL | Cloche mesurée | Clic mène à |
|---|---|---|---|
| `nachtrag_eingereicht` | chefin + **statistiker** | Statistiker « Benachrichtigungen (4) », N-002 en ZU ERLEDIGEN | Projekte & Nachträge ✓ |
| `nachtrag_abrechenbar` | lnb + **projektmanager** | Projektmanager (3), « N-002 genehmigt — abrechenbar » | Projekte & Nachträge ✓ |
| `unterkunft_zuordnung_geaendert` | **unterkunft** + einsatzleiter | Unterkunft (3), « Unterkunft zugeordnet: FINALTEST-BAU-001 » | Unterkunft ✓ |
| `unterkunft_vertrag_beendet` | **unterkunft** + verwaltung | Unterkunft (3), « Unterkunft-Vertrag beendet » | Unterkunft ✓ |
| `fahrgemeinschaft_storno` | **fahrgemeinschaft** + einsatzleiter | Fahrgemeinschaft (2), « Fahrgemeinschaft neu ordnen » | Fahrgemeinschaft ✓ |
| `fahrgemeinschaft_abgelehnt` | **fahrgemeinschaft** + einsatzleiter | Fahrgemeinschaft (2), « Fahrgemeinschaft abgelehnt » | Fahrgemeinschaft ✓ |

La cible est bien **différenciée par destinataire** là où elle doit l'être :
`nachtrag_abrechenbar` ouvre `projekte` pour le Projektmanager et `ln` pour le
LN-Management. Mesuré, pas déduit.

## Ce qu'il a fallu monter pour y arriver

Les deux avis Fahrgemeinschaft ne s'émettent pas sur commande — et c'est le
plus instructif de la session.

**`storno`** n'est émis que si la FG **survit partiellement**
(`wirkung === "pruefen"`). Or `nochGeplantNamen` ne compte que les entrées **du
même chantier** : annuler le bloc emporte tout le monde → « aufloesen », aucun
avis. Il a fallu un **second bloc FINALTEST-BAU-002 le 10.08** contenant MA-01,
pour que l'annulation du premier laisse MA-01 planifié et retire MA-04.
Résultat mesuré : FG passée en « Problem », texte
« FINALTEST-MA-04 fährt nicht mehr mit; FINALTEST-MA-01 muss neu organisiert werden ».

**`abgelehnt`** exige un Vorschlag, donc un groupe de deux personnes au moins
partant du même point. Les FINALTEST-MA n'avaient **aucun Startpunkt** — l'écran
le disait lui-même (« keine Adresse hinterlegt »). Trois champs renseignés
(MA-01, MA-02, MA-03, même adresse) et l'analyse a produit
« SEHR GUT GEEIGNET · Fahrer FINALTEST-MA-01 🚐 FINALTEST-FZ-01 ».

**La leçon de méthode :** ma lecture de `spiegel:plan:week:*` en JavaScript
disait « aucun jour n'a deux personnes sur un même chantier ». **C'était faux.**
L'écran montrait trois personnes sur FINALTEST-BAU-001 le 10.08. La structure
imbriquée des blocs m'avait échappé. *Encore une fois : l'écran dit vrai, la
lecture indirecte se trompe.*

## Deux observations recueillies au passage — à décider par le propriétaire

Ni l'une ni l'autre n'est un défaut du n°56 ; les deux sont réelles et vues.

**1 · Le libellé doublé.** La boîte « Grund für diesen Status? » affiche
`Grund (optional) (optional)`. Le suffixe est ajouté à un label qui le contient
déjà. Cosmétique, sûr à corriger.

**2 · Deux `window.prompt()` survivants.** `UnterkunftVertraege.beenden` et
`FgVorschlaege.ablehnen` demandent leur motif par un `prompt()` natif, alors que
la maison possède sa propre boîte asynchrone `frage()` — celle-là même qui
demande le motif d'un changement de statut, avec champ multiligne et libellés
traduits. **Mesuré ici :** dans un contexte où `prompt()` est refusé, le clic sur
« ⏹ Vertrag beenden » et sur « ✗ Ablehnen (mit Grund) » ne produit **rien** :
pas d'erreur, pas de toast, bouton mort. L'app tourne aussi sur mobile et en
six langues ; `prompt()` n'est ni traduit dans ses boutons, ni garanti. Le
risque n'est pas théorique — je l'ai rencontré deux fois cette session.

## État du n°56

**CLOS.** Six routages, six cloches, six écrans d'arrivée. Rien ne reste dû.

---

# BLOC LIMITES — DÉBUT, 11.08.2026 (session du n°56)

## S-141 · Le MA confirme, réseau coupé — MOITIÉ MESURÉE

**SOLL :** bandeau offline + action conservée.

**Mesuré (PASS) — le bandeau.** `navigator.onLine = false` + événement
`offline`, dans la vue Mitarbeiter FINALTEST-MA-01. **Deux** indicateurs
concordants apparaissent :

- en haut : « ● **Kein Netz** — Deine Eingaben werden gespeichert und später gesendet. »
- en bas : « 📴 Offline — letzter bekannter Stand. Änderungen erst wieder mit Internet speichern. »

Capture prise. La formulation est bonne : elle dit l'état ET la promesse.

**NON MESURÉ — l'action conservée.** Je n'ai **pas** pu obtenir de clic fiable
sur « ✓ Bestätigen » de la Schicht FINALTEST-BAU-002 07:00-15:00 : ni par clic
DOM, ni par clic réel (l'outil expire à 30 s sur ce volet), **et pas davantage
réseau rétabli**. Le contrôle en ligne est justement ce qui m'interdit de
conclure : puisque le bouton ne répond pas non plus dans des conditions
normales, **c'est mon instrument qui est en défaut, pas nécessairement l'app**.

> Aucun verdict n'est posé sur cette moitié. Écrire « FAIL » ici serait
> exactement la faute que cette campagne combat : conclure d'une mesure dont on
> n'a pas prouvé qu'elle mesurait. À reprendre avec un clic qui porte.

**Piège rencontré, à retenir :** le panneau de notifications du MA (22 avis
groupés) **couvre tout l'écran** et avalait mes premiers clics. `elementFromPoint`
sur un bouton hors viewport renvoie `null` — ce qui ressemble à « couvert »
sans l'être. Vérifier `getBoundingClientRect().y` AVANT de croire l'indicateur.

## S-142, S-143 — non joués (dépendent du clic de S-141)

## Observation incidente — LE RÉSEAU QUI SE FAIT PASSER POUR UN PROBLÈME DE COMPTE

En bloquant les appels réseau **y compris `/auth/v1`**, l'app n'a pas blanchi
(bon point pour S-148), mais elle a affiché :

> 🔒 **Konto noch nicht freigeschaltet**
> Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.

**Une panne réseau se présente comme un problème administratif de compte.** Le
Mitarbeiter à qui l'on dit « ton compte n'est pas activé, contacte la
Disposition » va appeler la Disposition — qui ne trouvera rien, parce qu'il n'y
a rien : son rôle est intact, c'est le chargement qui a échoué. Coût réel : un
appel pour rien, et un doute sur un compte sain.

C'est la même famille que le n°55 (*le bouton fermé expliquait la mauvaise
raison*) : **le message est affirmatif, et il est faux.** Un rechargement, une
fois le réseau revenu, a rendu la session intacte — preuve que le compte n'avait
rien.

Non corrigé dans cette session : à trancher avec le propriétaire (distinguer
« rôle absent » de « rôle pas encore chargé » touche au chemin d'authentification).

## ⚠ DONNÉES DE PRODUCTION CRÉÉES OU MODIFIÉES CE JOUR

À connaître avant la prochaine session — tout est dans l'univers FINALTEST :

| Objet | Changement |
|---|---|
| FINALTEST-PROJEKT-001 | Nachtrag **N-002** créé, 500 €, porté jusqu'à `genehmigt` |
| FINALTEST-UK-01 | Zuordnung → FINALTEST-BAU-001 (3 geplant, dès le 11.08) |
| FINALTEST-UK-01 | Vertrag **FINALTEST-VERMIETER-01** créé puis **beendet** |
| Plan KW33, lundi 10.08 | **nouveau bloc** FINALTEST-BAU-002 07:00-15:00 avec MA-01 |
| Plan KW33, lundi 10.08 | bloc FINALTEST-BAU-002 08:00-16:00 passé à **Storniert** |
| FG du 10.08 (BAU-002) | passée à **Problem** par la cascade |
| Vorschlag FG du 10.08 | créé par l'analyse puis **abgelehnt** |
| Stammdaten | **Startpunkt** ajouté à MA-01, MA-02, MA-03 (même adresse) |

Les trois Startpunkt sont le seul changement qui n'était pas strictement
nécessaire au test : sans eux l'analyse ne produit aucun Vorschlag, donc
`fahrgemeinschaft_abgelehnt` n'était pas déclenchable. À conserver ou à retirer
selon ce que le propriétaire veut pour la suite.

---

# DÉFAUT n°57 — LE RÉSEAU SE FAISAIT PASSER POUR UN COMPTE

Corrigé, testé, déployé le 11.08.2026. Bundle `index-B4SuW0fe.js`.

## Le fait

`src/AuthGate.jsx`, chargement du profil :

```js
if (error || !data) { setProfile(null); return; }
```

Une seule ligne, **deux faits opposés** :

| Ce qui s'est passé | Ce que l'app en disait |
|---|---|
| La requête RÉUSSIT, aucune ligne → le compte n'a effectivement pas de rôle | « Konto noch nicht freigeschaltet — wende dich an die Disposition » ✔ juste |
| La requête ÉCHOUE (réseau, base injoignable, délai) → **on ne sait rien** | le même message ✘ **faux** |

Mesuré en production : réseau coupé pendant le chargement, l'app a affirmé que
le compte n'était pas activé. Le compte était intact — un rechargement, réseau
revenu, a rendu la session complète. **Le Mitarbeiter appelle la Disposition,
qui ne trouve rien : il n'y a rien à trouver.**

Même famille que le n°55 : *le message est affirmatif, et il est faux.* Et même
famille que le n°53/56 sur un autre plan — **un contrôle qui ne distingue pas
deux cas n'en traite aucun correctement.**

Second trou trouvé au passage : le `.then()` n'avait **pas de `.catch()`**. Un
rejet de promesse (fetch coupé net, qui jette au lieu de renvoyer `{error}`)
laissait l'écran figé sur « Profil wird geladen … » **indéfiniment**.

## Le correctif

La règle sort dans `src/lib/profil-laden.js`, **sans aucun import** — pour
qu'un test la lise sans monter Supabase ni un DOM :

```js
export function profilLadeErgebnis({ error = null, data = null } = {}) {
  if (error) return { zustand: "fehler",      profil: null };
  if (!data)  return { zustand: "kein_profil", profil: null };
  return      { zustand: "ok", profil: data };
}
```

**Trois faits, trois issues.** L'échec prime même si `data` est présent : un
client qui renvoie `error` ET `data` ne doit pas faire entrer dans l'app.

Nouvel écran quand la lecture échoue — 📡 « Keine Verbindung zum Server ·
**Dein Konto ist in Ordnung** — nur die Verbindung fehlt », avec **« Erneut
versuchen »** (qui relance l'effet via `versuch`) à côté de « Abmelden ».
Il ne renvoie plus vers la Disposition : un test le vérifie littéralement.

`.catch()` ajouté : un rejet sort désormais de l'état « en cours ».

## Le banc — 8 mesures

`src/__tests__/authgate.profil-laden.test.js`. Dont deux qui lisent le fichier :
l'écran réseau ne doit contenir **ni** « Disposition », **et** doit contenir
« Erneut versuchen » et « Konto ist in Ordnung » ; et l'effet doit avoir son
`.catch()`. **5480/5480** verts (5472 + 8).

## Ce qui est prouvé en production — et ce qui ne l'est pas

**Prouvé.** Bundle `index-B4SuW0fe.js` servi. Dans la chaîne de hooks VIVANTE de
l'AuthGate déployé : `session, profile, ladeFehler=null, versuch=0, mode…` —
mes deux nouveaux états existent dans l'app qui tourne. J'ai poussé `versuch`
de 0 à 1 : l'effet s'est relancé, la nouvelle dépendance est donc câblée. Le
nouvel écran est présent dans le bundle servi, structure complète (📡, les
trois textes, les deux boutons).

**NON prouvé : l'écran lui-même, affiché.** `supabase-js` **capture `fetch` à la
construction du client** : un blocage posé après le démarrage n'atteint jamais
ses requêtes, et je n'ai pas de moyen d'injecter avant le boot depuis ce
harnais. Je n'ai donc pas pu faire échouer la requête `profiles` initiale en
production.

> Je le note tel quel. La règle est couverte par le banc, le câblage est mesuré
> dans l'app vivante, mais **l'écran n'a pas été vu**. Écrire « vérifié à
> l'écran » ici serait faux — et c'est exactement ce que cette campagne
> combat. À reprendre avec un moyen de couper le réseau avant le boot.

**Piège confirmé au passage :** le minificateur a bien transformé les
guillemets en accents graves dans le bundle (`_(`Keine Verbindung zum Server`)`).
Chercher une chaîne RÉELLE fonctionne ; en inventer une aurait menti.

---

# DÉFAUT n°58 — LE LIBELLÉ QUI SE RÉPÉTAIT

Corrigé, testé, déployé et **vérifié à l'écran** le 11.08.2026.
Bundle `index-DgevBmdP.js`.

## Le fait

Vu à l'écran pendant la vérification du n°56, dans la boîte
« Grund für diesen Status? » :

> Grund (optional) **(optional)**

`Bestaetigen.jsx` ajoutait sa mention sans regarder si le libellé la portait
déjà :

```js
{eingabe.pflicht ? " *" : ` (${tt("optional")})`}
```

Deux appelants embarquaient la mention dans leur libellé — le statut de Schicht
(`"Grund (optional)"`) et la clôture de présence
(`"Bemerkung zum Abschluss? (optional — kommt in den Verlauf)"`). Et côté
obligatoire, la même faute en miroir : `"Grund für das Zurücksetzen (Pflicht)"`
s'affichait **« (Pflicht) * »**.

Petit défaut, mais il se voit sur chaque annulation de Schicht — et il fait
douter : *deux mentions, deux champs ?*

## Le correctif

Corrigé **dans la boîte**, pas dans les vingt appelants — la boîte se tait
quand le libellé a déjà dit ce qu'elle allait dire :

```js
export function labelZusatz(label, pflicht) { … }
```

Elle reconnaît la mention **dans les langues de l'app** (`optional`,
`facultatif`, `optionnel`, `Pflicht`, `obligatoire`, `zorunlu`) — sans quoi le
doublon serait revenu dès qu'un utilisateur passe en français.

## Le banc — 8 mesures

`src/components/__tests__/bestaetigen-label.test.js`, dont les deux cas réels
rencontrés et une mesure qui compte les occurrences : *« optional » ne doit
apparaître qu'UNE fois dans le libellé final*. **5488/5488** verts.

## Vérifié à l'écran, en production

Boîte rouverte sur FINALTEST-BAU-001 · Problem, bundle `index-DgevBmdP.js` :
le champ affiche **« Grund (optional) »** — une seule fois. Capture prise, à
comparer avec celle du même écran plus tôt dans la session, qui portait le
doublon. Le statut a été remis à vide après la mesure : rien n'a bougé au plan.

---

# DÉFAUT n°59 — LA DERNIÈRE CLOCHE MUETTE : L'ADMINISTRATOR

Trouvé, corrigé, déployé et **vérifié à l'écran** le 11.08.2026.

## La question de le propriétaire

> « le problème avec la cloche de notification centrale de tous les profils est résolu ? »

Je ne l'ai pas déduit : j'ai fait la tournée des **14 profils** en production,
cloche par cloche.

| Profil | Cloche | | Profil | Cloche |
|---|---|---|---|---|
| Geschäftsführung | 20 | | Materialwirtschaft | 4 |
| Einsatzleitung | 19 | | Teamleiter | 4 |
| Fuhrpark | 13 | | Statistiker | 3 |
| Verwaltung | 7 | | Kraftstoff | 3 |
| LN-Management | 2 | | Unterkunft | 2 |
| Lohnbuchhaltung | 2 | | Projektmanager | 2 |
| Fahrgemeinschaft | 1 | | **Administrator** | **aucun compteur** |

Les n°53 et n°56 sont bien clos — les quatre profils autrefois muets reçoivent.
**Mais un treizième cas restait**, et c'est celui que le propriétaire utilise.

## Le fait

`"dispo:master"` **n'existe nulle part dans le code applicatif** — uniquement
dans un fichier de test. En base : **0 avis sur 142** lui étaient adressés, et
**aucune diffusion générale `an:"dispo"`** non plus. Sa cloche ne pouvait rien
afficher, jamais.

Ce n'était pas un oubli : le garde-fou ⑦ du n°53 admettait `master` comme seul
profil muet, motif écrit — *« l'Administrator n'a pas de métier propre et voit
tout par ailleurs »*.

**Le raisonnement tenait sur l'émission et se trompait sur la lecture.**
« Personne ne lui écrit » n'est pas « il ne peut rien lire ». Il a accès à tous
les écrans ; sa cloche, elle, ne lui montrait rien. Décision de le propriétaire :
l'Administrator **voit tout le Dispo**.

## Le correctif

Dans `passtZuWho` — une règle de **lecture**, pas d'émission. Aucun émetteur ne
change, aucun profil ne perd quoi que ce soit :

```js
if (who.drole === SIEHT_ALLE_DISPO) return istDispoZiel(n.an);
```

Deux bornes, et la seconde vaut d'être dite :

1. **Les avis des Mitarbeiter restent chez les personnes.** `ma:*` et `ma:<id>`
   n'entrent pas dans sa cloche — ils n'appartiennent pas à la Disposition.
   Et la lecture reste personnelle (n°54) : `nsVon` range l'état lu sous
   `dispo:master`, donc lire ici ne marque rien comme lu ailleurs.

2. **Une adresse FAUTIVE n'atterrit chez personne, pas même chez lui.**
   `istDispoZiel` vérifie le rôle contre `DISPO_ALLOW`. Sans ce contrôle,
   `dispo:GibtEsNicht` serait tombé dans sa cloche : elle serait devenue le
   dépotoir des fautes de frappe, et le garde-fou « une notification adressée à
   personne ne prétend pas être livrée » (szenario 15F ④) serait tombé —
   **c'est ce banc qui me l'a appris**, en rougissant.

## Les bancs — 12 mesures touchées, aucune affaiblie

12 gardes ont rougi : toutes celles qui vérifient qu'un domaine n'atteint que
son profil. Elles **nomment** désormais l'exception au lieu de l'ignorer :

- `audit.notifikationen.test.js` — `toEqual(["master"])` au lieu de `[]`, plus
  une mesure neuve : *l'Administrator voit CHAQUE domaine, sans exception* ;
- `logic.test.js`, `ereignisse.test.js` — master sort de la liste des exclus et
  passe en assertion explicite ;
- `interaktion.cloche-tous-profils.test.js` — six mesures neuves, dont
  ⑤ *l'exception s'arrête à lui* (aucun autre profil ne voit le domaine
  d'autrui) et ⑥ *chaque profil réel est un destinataire valide*, dérivé de
  `PROFILE` pour que la liste ne puisse pas vieillir.

Le banc ⑦ du n°53 reste **inchangé et vrai** : master n'est toujours la cible
d'aucun événement métier. Les deux faits sont distincts, et il fallait les
séparer pour ne pas se mentir.

**5496/5496** verts.

## Vérifié à l'écran, en production

Bundle `index-C_ZIe5_H.js`. Profil Administrator :
**« Benachrichtigungen (96) »** — la cloche portait *aucun compteur* une heure
plus tôt.

Et le risque que j'avais signalé (une cloche noyée) **n'existe pas** : le
panneau replie les 96 avis en une douzaine de lignes groupées — `8× fz_tuev`,
`5× antrag_neu`, `3× nachtrag_eingereicht` … — avec « ➜ ALS NÄCHSTES » en tête
et « einzeln zeigen » pour déplier. Le groupement était déjà là ; il fallait
seulement lui donner quelque chose à grouper.

## État de la cloche

**14 profils sur 14 ont désormais une cloche qui sonne.** Mesuré, pas déduit.

---

# DÉFAUT n°61 — L'ACCUSÉ DE LECTURE NE POUVAIT PAS DIRE « SUR COMBIEN »

le propriétaire, à l'écran : **« le Lesebestätigung est obsolète »**. Il l'était, et
pour une raison qu'on peut montrer du doigt — `SchwarzesBrett.jsx` :

```js
const gesamt = (a.zielgruppe === "alle"
  || (Array.isArray(a.zielgruppe) && a.zielgruppe.includes("mitarbeiter")))
  ? gesamtMitarbeiter : 0;
```

Le test porte sur un **tableau**. Le sélecteur de l'écran produit une
**chaîne**. Donc :

| Zielgruppe choisie | Dénominateur calculé | Ce qu'il fallait |
|---|---|---|
| `"mitarbeiter"` — le cas le plus courant | **0** | tous les ouvriers |
| `"sakra"` | **0** | les Sakras |
| `"dispo"` | **0** | les profils de bureau |
| `"alle"` | les ouvriers seuls | ouvriers **et** bureau |

Et l'affichage est `{gelesen}{gesamt ? "/" + gesamt : ""}` : un dénominateur
nul ne se voit pas, **il disparaît**. L'écran montrait donc « 3 gelesen »,
sans jamais dire sur combien. Un accusé qui ne se rapporte à rien ne prouve
rien — le mot de le propriétaire était exact.

## La correction : le dénominateur EST la liste des destinataires

Celle qui fait sonner la cloche depuis le n°52 (`anschlagEmpfaenger`).
« Qui doit lire » et « qui a été prévenu » deviennent **la même règle** : elles
ne peuvent plus diverger, et elle est déjà éprouvée par dix bancs.

La séparation du n°54 tient : `b.gelesen` ne compte que les Mitarbeiter, donc
son total ne compte que les **Mitarbeiter visés**. Les profils de bureau ont
désormais leur propre ratio au lieu d'un nombre nu :

```
3/12 gelesen · 2/14 Disposition
```

8 bancs, dont deux qui **reproduisent l'ancien calcul** pour tenir la
différence : `alterNenner("mitarbeiter")` vaut `0`, le nouveau vaut `3`.

Suite **5511/5511**, déployé `BfCeXKhI`.

## MESURÉ À L'ÉCRAN — et la mesure a montré la queue du même défaut

Première mesure, prod `BfCeXKhI`, sur l'avis `S-127 Test Disposition`
(Zielgruppe = `Disposition (alle Profile)`) :

```
Administrator · 10.08.        0 gelesen · 1/14 Disposition
```

Le dénominateur du bureau est là — **`1/14`**, un profil sur quatorze a lu.
Avant le correctif, ce nombre n'avait aucun dénominateur.

Mais **`0 gelesen`** s'affichait pour un avis qui ne vise **aucun ouvrier**.
Un compteur qui ne se rapporte à personne est du bruit — la même faute que
celle que le propriétaire avait nommée, un cran plus bas. Chaque public ne paraît
désormais que s'il est visé, et un avis qui ne vise personne le **dit** :
`Niemand angesprochen`, au lieu d'un « 0 » muet.

**REVÉRIFIÉ**, prod `CROaQtOk`, même avis :

```
Administrator · 10.08.        1/14 Disposition
```

Suite **5511/5511**. La réserve de mesure est levée.

---

# BLOC LOHN — LE SOLL DES HUIT SCÉNARIOS (préparé le 11.08.2026)

Session fermée au moment d'écrire (jeton d'authentification absent) : **rien
n'est mesuré ici**. Ce qui suit est le SOLL, lu dans le code, pour que la
mesure à l'écran soit rapide et sans hésitation dès la session rouverte.

## La règle centrale — `zaehltMit` (S-101 · S-102 · S-103)

Deux portes, et elles sont indépendantes :

1. **La porte du statut** — `statusWirkung(e.status).lohn` :

| Statut | Compté ? |
|---|---|
| `""` (planifié, aucun statut posé) | **oui**, avec Zuschläge |
| `Erfolgreich`, `Problem` | oui, avec Zuschläge |
| `Ausfallschicht bezahlt` | oui, **sans** Zuschläge |
| `Ausfallschicht` (décision non prise) | non — `pending` |
| `Ausfallschicht unbezahlt`, `Storniert` | non |

2. **La porte de la confirmation** — `konfig.nurBestaetigt`, **`true` par
   défaut** (Wortlaut 18.07 : *« s'il ne confirme pas, il reste au rouge et
   RIEN ne se calcule à son nom »*). Deux dérogations écrites : un
   `Ausfall bezahlt` reste compté (plus confirmable après un storno), et une
   Schicht `bestandGeschuetzt` (antérieure au Stichtag) aussi.

**SOLL S-101** — confirmée + réalisée → comptée.
**SOLL S-102** — non confirmée → **non comptée**. C'est la porte de la
confirmation ; si elle comptait, le défaut serait grave.
**SOLL S-103** — confirmée mais **non réalisée** → non comptée, *par le statut*
(`Storniert` / `Ausfall unbezahlt` / `Ausfall` indécis).

> **Un point à ne pas confondre pendant la mesure.** Une Schicht confirmée dont
> personne n'a jamais posé le statut (`""`) **compte**, Zuschläge inclus. Ce
> n'est pas un défaut : le Wortlaut fait de la confirmation la porte, pas de la
> Durchführung. Le garde-fou de la Durchführung est ailleurs —
> `abschlussAmpel` met au ROUGE « Durchführung nicht bestätigt » et « kein
> Status gesetzt », ce qui empêche de **clore**, pas de payer. À mesurer comme
> tel : ne pas déclarer défaut ce qui est une décision.

## S-104 · Bürostunden — compteur séparé

Stockage distinct (`state:buero`), calcul distinct (`bueroLohnMonat`), Soll
distinct (`bueroSoll`). Conforme au Wortlaut n°143 : deux Nachweise, deux
DATEV, deux AZK ; **un jour d'Urlaub ne compte jamais deux fois**.
SOLL : les heures de bureau de MA-10 n'apparaissent pas dans le compteur
chantier, et réciproquement.

## S-106 · Urlaub dans le mois — Grundlohn nu

L'Urlaub n'entre **pas** dans `berechneLohnMonat` (calcul par Einsatz) : il
vit dans le **Nachweis**, en catégorie sans code (`UP | Krank | Urlaub |
Feiertag`), heures « déjà dans grundlohn ». Source : les Anträge **genehmigt**
de la Verwaltung, Werktage seulement.
SOLL : ligne Urlaub présente, heures au Grundlohn, **aucune majoration**.

## S-108 · Vorschuss — module `antraege`

Passe par Administrator → groupe de navigation « Mitarbeiter-Ansicht », qui
monte le composant MA complet sous le nom choisi ; les écritures partent sous
ce nom. SOLL : le flux (demande → décision), puis l'effet sur la paie.

## S-109 · Correction après le calcul du Lohn

SOLL : recalcul **et** ancienne valeur traçable (Verlauf).

## S-110 · Correction dans un mois clôturé — `korrekturPruefen`

Règle lue :
- profil autorisé parmi `einsatzleiter · master · gf · teamleiter`, sinon refus ;
- **motif obligatoire** — *« ohne ihn ist die Änderung später nicht erklärbar »* ;
- Schicht dans la période close **et** `betrifftGeld` → art = **`nachtrag`**
  (« als Nachtrag einreichen, nicht still korrigieren ») ;
- close mais sans argent → `spaet` ; hors période close → `normal` ;
- `wirktAuf` annonce AVANT validation ce qui va bouger : Lohn · Statistik · Verlauf.

## Couverture de banc — et pourquoi elle ne suffit pas

Les huit scénarios ont déjà leur banc (`S011.porte-bestaetigung`,
`buero-getrennt`, `korrektur`, `audit.lohn`, `audit.lohn-vorschuss`,
`antraege/*`…). **C'est exactement pourquoi ils attendent l'écran** : cette
campagne a passé son temps à montrer qu'un banc vert et un écran juste sont
deux faits différents. Rien n'est déclaré tant que ce n'est pas mesuré.

---

# BLOC LOHN — CINQ SCÉNARIOS MESURÉS À L'ÉCRAN (11.08.2026)

Production `index-CROaQtOk.js`, session master, volet visible.
Univers : KW32/KW33, FINALTEST-MA-01…04 + Dorian Hellmann, août 2026.
Réglage lu avant la mesure : `nurBestaetigt: true`, `ausfallBezahltZuschlaege: true`.

## L'état de départ, relevé avant de juger

| Schicht | Confirmation | Statut |
|---|---|---|
| Mo 10.08 · BAU-001 · 22:00-05:00 | MA-01 ✔ · MA-02 **périmée** · MA-03 **abgelehnt** → badge 1/3 | — |
| Mo 10.08 · BAU-002 · 08:00-16:00 | MA-01 ✔ · MA-04 ✔ | **Storniert** |
| Mo 10.08 · BAU-002 · 07:00-15:00 | MA-01 **0/1** | — |
| Di 11.08 · BAU-001 · 07:00-15:00 | MA-03 ✔ 1/1 | — |
| Di 11.08 · BAU-002 · 07:00-15:00 | MA-04 ✔ 1/1 | — |
| Mi 12.08 · BAU-007 · 07:00-15:00 | Dorian ✔ · MA-04 ✔ | **Storniert** |

MA-02 avait confirmé un `20:00-05:00` quand le plan dit `22:00-05:00` : la
Schicht a changé après coup et **le badge affiche 1/3**. L'invalidation d'une
confirmation périmée fonctionne — mesuré, pas supposé.

## Ce que la paie a retenu — cinq lignes, exactement

| Mitarbeiter | Lignes comptées |
|---|---|
| MA-01 | Di 04.08 BAU-004 · **Ausfall bezahlt** 7:30 · Mo 10.08 BAU-001 6:30 |
| MA-03 | Di 11.08 BAU-001 7:30 |
| MA-04 | Mo 03.08 BAU-003 7:30 · Di 11.08 BAU-002 7:30 |
| MA-02 | **absent du tableau** |
| Dorian Hellmann | **absent du tableau** |

**S-101 · confirmée ET réalisée → comptée — PASS.** MA-03 n'a qu'une ligne :
Di 11.08 BAU-001, 7:30. Sa Schicht `abgelehnt` du 10.08 n'y est pas.

**S-102 · non confirmée → non comptée — PASS.** La Schicht 0/1 de MA-01
(Mo 10.08 BAU-002 07:00-15:00) **n'apparaît nulle part**. MA-02, dont la seule
confirmation est périmée, est absent du tableau entier.

**S-103 · confirmée mais NON réalisée → non comptée — PASS.** Les deux
Storniert confirmées (MA-01 et MA-04 le 10.08 ; Dorian et MA-04 le 12.08) sont
toutes absentes. Dorian Hellmann, qui n'avait que celle-là, disparaît du
tableau.

### Deux exceptions rencontrées — et elles sont écrites, pas subies

Deux Schichten comptent **sans** confirmation. J'ai failli les prendre pour le
défaut de S-102 ; ce sont les dérogations documentées de `zaehltMit` :

- **Mo 03.08 (MA-04)** — antérieure au Stichtag `BESTAETIGUNG_PFLICHT_AB =
  "2026-08-04"` : `bestandGeschuetzt`. *« des mois de planification ont été
  payés sans ce régime ; les re-juger effacerait rétroactivement des salaires
  versés. »*
- **Di 04.08 (MA-01)** — `Ausfall bezahlt` : plus confirmable après un storno.

Et le Prüfassistent les **nomme** au lieu de les taire : « 1 Schicht(en) nicht
bestätigt » chez MA-01 et chez MA-04. L'app paie par dérogation **et** le dit.
C'est la bonne forme.

## S-106 · Urlaub dans le mois → Grundlohn nu — PASS

Nachweis Baustelle de MA-01, août 2026 :

| Ligne | STD | ÜZ | NZ | SZ | FZ |
|---|---|---|---|---|---|
| Mo 17.08 **Urlaub** | 8 | — | — | — | — |
| Di 18.08 **Urlaub** | 8 | — | — | — | — |
| Mi 19.08 **Urlaub** | 8 | — | — | — | — |

Récapitulatif : **Urlaub 24 h × 18,00 € = 432,00 €**. Le taux nu, **aucune
majoration** — les quatre colonnes de Zuschlag sont vides sur les trois jours.

## S-104 · Bürostunden → compteur séparé — PASS

Deux documents pour le même homme, le même mois :

| | Nachweis Baustelle | Nachweis Büro |
|---|---|---|
| Grundlohn | **70 Std** | **7,5 Std** |
| Colonne BÜRO | — | **7,5** |
| Colonnes chantier | 100 SI = 14 | toutes « — » |
| Urlaub / Krank / UP | 24 / 16 / 16 | **aucun** |
| AZK Iststunden | 70 | 7,5 |
| Lohnkosten-Gesamt | 1285,07 € | 135,00 € |

Le Wortlaut n°143 est tenu : *« ein Urlaubstag ist EIN Tag, er darf nicht in
beiden Dokumenten zählen »* — les absences ne figurent que dans le Nachweis
Baustelle.

## Un chiffre vérifié plutôt que soupçonné

Le Nachtzuschlag affichait **25,07 €** sur une Schicht 22:00-05:00 à 18 €/h.
À 25 % sur toute la nuit j'attendais 29,25 € — j'ai failli ouvrir un défaut.
La règle de CETTE installation ouvre la fenêtre de nuit à **23:00**, pas 22:00 :
6 h de nuit sur 7 h brutes, proratisées par le net (6,5/7) → **5,57 h**, valeur
que le Nachweis affiche noir sur blanc en colonne NZ. `5,57 × 18 × 25 % =
25,07 €`. Le calcul est juste, et c'est la démonstration de S-105 par la bande :
**la majoration porte sur la fenêtre, pas sur la Schicht entière.**

*Leçon : lire le réglage avant de comparer à la valeur par défaut. La valeur
par défaut n'est pas la règle du client.*

---

# S-109 · CORRIGER APRÈS LE CALCUL DU LOHN — ET LE DÉFAUT n°62

## Le recalcul — PASS, mesuré au centime

Sur `index-CROaQtOk.js`. La Schicht du 10.08 de FINALTEST-MA-01
(22:00-05:00, confirmée, payée) marquée **« ✗ Nicht durchgeführt »** depuis
l'écran Durchführung, motif `Nicht erschienen (ohne Abmeldung)` :

| | Avant | Après | SOLL |
|---|---|---|---|
| MA-01 · Einsätze | 2 | **1** | 1 ✓ |
| MA-01 · Netto | 14:00 | **7:30** | 7:30 ✓ |
| MA-01 · Zuschläge | 25,07 € | **–** | – ✓ |
| MA-01 · Brutto | 277,07 € | **135,00 €** | 135,00 € ✓ |
| Total | 5 · 36:30 · 277,07 € | **4 · 30:00 · 135,00 €** | ✓ |

La promesse de l'écran — *« Eine nicht durchgeführte Schicht wird nicht
vergütet »* — est **vraie**.

**Le formulaire de refus est exemplaire** et mérite d'être noté comme modèle :
motif `Pflicht` par liste fermée, note libre optionnelle, et le bouton fermé
**dit pourquoi il l'est** — « ✓ Zuerst einen Grund wählen ». Une fois le motif
choisi il devient « ✓ Speichern & Mitarbeiter informieren » : il annonce son
effet de bord. C'est la leçon du n°55 appliquée d'elle-même.

## DÉFAUT n°62 — le journal du constat était sous condition

**Mesuré :** ce geste a retiré **142,07 €** d'une paie. Le Verlauf comptait
90 entrées avant. **90 après.** Zéro — alors qu'il affirme en tête d'écran :
*« Jede Entscheidung der App steht hier: wer, wann, was — vorher und nachher,
mit Grund. »*

La cause, dans `durchfuehrung/repository.js` :

```js
const korrektur = await korrekturKontext({ … });   // ← null si mois PAS clos
…
if (korrektur) {                                    // ← le journal sous condition
  await logEreignis({ domaene: "durchfuehrung", aktion: "korrektur_" + … });
}
```

`korrekturKontext` sort en `null` dès que le mois n'est pas clôturé. L'intention
était bonne — *« une correction sur un mois clos ne se noie pas dans les constats
ordinaires »* — mais **les constats ordinaires n'entraient nulle part**. Le cas
de tous les jours était le seul non journalisé, et c'est celui qui commande la
paie (`betrifftGeld: true`, dix lignes plus haut dans le même fichier).

Conséquence la plus laide : le motif est **obligatoire**, saisi, affiché sur la
carte — puis **jeté** du registre global. « Qui a décidé de ne pas payer cette
nuit ? » n'avait pas de réponse hors de la fiche.

**Correction :** on journalise TOUJOURS. La distinction est conservée — le mois
clos garde `korrektur_<art>` avec `wirktAuf`, l'ordinaire prend
`durchfuehrung_<status>` avec la Baustelle et la date.

**Banc :** `verlauf-immer.test.js`, 8 mesures — l'entrée existe pour un mois
ouvert, `vorher`/`nachher` s'enchaînent, le motif suit, **retirer** un constat
se journalise aussi, et le cas clos ne régresse pas. **5519/5519.**

## Vérifié à l'écran, en production — `index-C1NYnqCb.js`

| Geste | Verlauf | Entrée écrite |
|---|---|---|
| constat ordinaire (mois ouvert) | 90 → **91** | `durchfuehrung_durchgefuehrt` · offen → durchgefuehrt |
| retour sur un constat | 91 → **92** | `durchfuehrung_durchgefuehrt` · **nicht_durchgefuehrt → durchgefuehrt** |

L'écran Verlauf affiche un **12ᵉ Bereich** qui n'existait pas : « ✓ Durchführung ».
L'entrée porte l'auteur, l'heure, le vorher → nachher et la Schicht nommée
(`tag · name · schichtKey · schichtDatum`).

**S-109 — PASS** sur ses deux moitiés : le recalcul ET la traçabilité.

## Un contrôle bonus, tombé tout seul

En restaurant les données j'ai marqué « durchgeführt » une Schicht **non
confirmée** (MA-01, Mo 10.08 BAU-002 07:00-15:00, badge 0/1). Elle **ne compte
toujours pas** : MA-01 reste à 2 Einsätze. *La porte de la confirmation tient
même quand la Durchführung affirme que la Schicht a eu lieu.* S-102 renforcé.

## État des données après mesure

Tout est revenu à l'identique : MA-01 · 2 Einsätze · 14:00 · **277,07 €**,
total **5 · 36:30 · 277,07 €**. Les deux entrées de Verlauf restent — un
Verlauf ne se corrige jamais, et c'est très bien ainsi.

---

# DÉFAUT n°63 — LE NACHWEIS BÜRO EMPRUNTAIT LE CONTRAT DU CHANTIER

Trouvé sur une question de le propriétaire : *« as-tu testé les ÜZ, FZ, AZK etc,
Lohnsteuer ? »* — non, et l'AZK cachait ceci.

## Le fait, mesuré en production

Nachweis **Büro** de FINALTEST-MA-01, août 2026 :

```
Stand – Arbeitsvertrag: Vollzeit 168 h      ← le contrat de CHANTIER
Sollstunden (Vertrag)  168
Iststunden               7,5
AZK Abbau (+)          160,5
AZK NEU               -160,5                ← « Unterdeckung », en rouge
```

Un compte-temps faux sur un **document officiel** — et précisément ce que le
n°143 (09.08) existait pour supprimer : *« 32 h de bureau comparées à 168 h
affichaient une sous-couverture de 136 h et un AZK massivement négatif »*.

## Pourquoi le correctif du n°143 ne suffisait pas

La bascule `sollStunden` était en place et bien branchée. Mais son repli —
*« `null` = le contrat décide, comme avant »* — renvoyait au contrat de
**chantier** tant que les Konditionen Büro n'étaient pas saisies. Et la clé
`state:buerokonfig` **n'existe pas** dans cette installation.

Le mécanisme marchait ; c'est son défaut par omission qui mentait.

**Et mettre le Soll à 0 n'aurait pas mieux valu :** `azkMonat({soll:0, ist:7.5})`
rend `aufbau: 7,5` — un crédit d'heures tout aussi imaginaire. Un banc le
démontre plutôt que de l'affirmer.

## La correction

`ohneEigenenSoll` : un document sans Soll propre **n'emprunte pas** celui du
chantier. Trois choses en dépendaient, toutes fausses sur le document Büro :
l'AZK, l'ÜZ (`ueberzeitStd`), et l'en-tête `standArbeitsvertrag` qui imprimait
« Vollzeit 168 h ».

Deux silences distincts, pour que l'écran nomme la bonne cause :
`ohneVertrag` (aucun contrat) et **`ohneBueroSoll`** (pas de Soll pour CE
document) — le premier existait, le second manquait.

**La queue du même défaut, trouvée à la revérification :** « Überschreitung
**7,5** » restait affiché alors que la cible venait de disparaître. Un
dépassement de rien. Généralisé : sans référence, `Sollstunden` et
`Überschreitung` valent « — », dans les deux silences.

## Vérifié à l'écran — `index-B_taqXzV.js`

| | Avant | Après |
|---|---|---|
| Stand – Arbeitsvertrag | Vollzeit **168 h** | **Büro-Soll nicht hinterlegt** |
| Sollstunden (Vertrag) | 168 | **—** |
| Iststunden | 7,5 | 7,5 |
| Überschreitung | 7,5 | **—** |
| AZK Abbau (+) | **160,5** | **—** |
| AZK NEU | **−160,5** rouge | **—** |

Plus une phrase : *« Kein Büro-Soll hinterlegt — dieses Konto rechnet erst mit
eigenen Büro-Konditionen. Der Baustellen-Vertrag gilt hier NICHT. »*, traduite
dans les **cinq langues** — le banc i18n l'exige, et il a raison : ce texte
explique pourquoi un compte officiel reste vide.

**Seules les heures FAITES restent un chiffre.** Tout ce qui ne se mesure pas
se montre comme tel.

**Banc :** 9 mesures, dont une qui rejoue l'erreur miroir (`soll: 0` → Aufbau
7,5) et deux qui protègent le Nachweis Baustelle. **5528/5528.**

## RÉPONSE À LA QUESTION — ce qui est mesuré, ce qui ne l'est pas

| | État |
|---|---|
| **NZ** Nachtzuschlag | **mesuré** — 5,57 h → 25,07 €, fenêtre 23:00-06:00 proratisée |
| **AZK** Büro | **mesuré** — c'est le n°63 ci-dessus |
| **AZK** Baustelle | **non vérifié** — 168 Soll / 70 Ist s'affichent, jamais confrontés |
| **ÜZ** Überstunden | **JAMAIS EXERCÉ** — « — » partout ; exige un dépassement du volume contractuel avec `ueberzeitRegel: "zuschlag"` |
| **SZ** Sonntagszuschlag | **JAMAIS EXERCÉ** — aucune Schicht un dimanche dans l'univers de test |
| **FZ** Feiertagszuschlag | **JAMAIS EXERCÉ** — aucune Schicht un jour férié |
| **Lohnsteuer** | **hors périmètre, par construction** |

**Sur la Lohnsteuer.** L'app ne la calcule pas et ne doit pas : elle s'arrête au
**Brutto** et transmet au Steuerberater la **Steuerklasse (§38b EStG)** dans le
CSV mensuel, plus les **Lohnarten DATEV** stables (1000 = Grundlohn, 8100+ par
Zuschlag). Ce n'est pas un trou du test, c'est la frontière du produit — mais
elle méritait d'être dite plutôt que supposée.

**ÜZ, SZ et FZ restent à jouer** : trois majorations qui touchent l'argent et
qu'aucune mesure n'a encore traversées. Le taux FZ a déjà causé un écart
documenté (gabarit 100 % contre règle 125 %, 36 € sur une journée) — raison de
plus.

---

# DÉFAUT n°64 — LE LIEN DE TREFFPUNKT DÉBORDAIT PARTOUT

Signalé par le propriétaire : *« le lien Google Maps pour le Treffpunkt étant très
long, c'est disharmonieux même lorsqu'on veut donner le message sur WhatsApp,
même sur le compte Mitarbeiter, même sur le Baustellenkasten — partout où ce
lien se retrouve. »*

## Deux fautes, et la seconde n'est pas cosmétique

**1 · L'affichage.** Le Treffpunkt est un champ LIBRE, imprimé tel quel à six
endroits. Une URL n'a aucune espace : elle ne peut pas se couper, donc elle
sort de son cadre et pousse tout le reste. `.mc-line` et `.next-psa` n'avaient
**aucune** règle de césure.

**2 · La route, et celle-là était MORTE.** Dans le message WhatsApp :

```js
if (e.tp) L.push(`📍 Treffpunkt: ${e.tp}`);                    // l'URL en clair
const ziel = e.tp || blk.addr;
if (ziel) L.push(`➡️ Route: …destination=${encodeURIComponent(ziel)}`);  // la MÊME URL, encodée
```

Quand le Treffpunkt est déjà un lien de carte, l'app l'encodait **dans une
autre URL Maps** : `destination=https%3A%2F%2Fmaps.app.goo.gl%2F…`. Deux lignes
illisibles pour dire une seule chose — et la seconde **ne marche pas** :
Google ne sait pas router vers une URL. Le bouton « 🗺 Route » du compte
Mitarbeiter portait la même faute.

## La correction

Une règle unique et exportée, `src/lib/treffpunkt.js` :

- `treffpunktTeile(tp)` → `{ text, url, host }` — le texte reste du texte,
  l'adresse devient un lien. La ponctuation collée est rendue à la phrase
  (`(lien).` ne casse plus le lien).
- `treffpunktRoute(tp, adresse)` — **un lien de carte se suit tel quel** ; on
  n'enveloppe que ce qui est une adresse.
- `treffpunktLinkLabel(host)` — on écrit « Karte », jamais l'URL. Les
  raccourcisseurs (`maps.app.goo.gl`) ne disent rien d'utile ; un hôte de plus
  de 24 caractères non plus.

Appliquée aux **six** points d'affichage : carte du Mitarbeiter, prochaine
Schicht, covoiturage côté MA et côté Dispo, plan exporté en HTML/PDF, message
WhatsApp. Plus un filet CSS (`.tp-zeile { overflow-wrap:anywhere }`) pour un
texte libre long qui ne serait pas un lien.

Rien n'est perdu : le lien complet reste dans le `href`.

## Vérifié à l'écran — `index-Cj62OP-_.js`

Treffpunkt posé sur une Schicht FINALTEST : **207 caractères**
(`Haupteingang Tor 3 https://www.google.com/maps/place/Hauptbahnhof+Nürnberg/@49.4459,…`).

Compte Mitarbeiter FINALTEST-MA-03, carte du lundi :

> 📍 Treffpunkt: **Haupteingang Tor 3** 🗺 Karte

Une ligne, un mot cliquable, carte intacte — capture prise. Le `href` porte
l'URL complète.

## ⚠ CE QUI N'EST PAS VÉRIFIÉ À L'ÉCRAN

**Le message WhatsApp.** La liste WhatsApp n'affiche que les Schichten
d'aujourd'hui ou à venir ; celle qui porte mon Treffpunkt est lundi 10.08,
donc passée, et mes tentatives de poser un Treffpunkt sur une Schicht de MA-04
n'ont pas persisté (`StabilesFeld` valide au blur selon sa propre logique, que
mes événements synthétiques ne satisfont pas).

Le chemin WhatsApp emprunte **la même règle** et 15 mesures de banc le
couvrent, dont une qui rejoue l'ancien montage pour tenir la différence : deux
lignes portant le lien, dont une avec `destination=https%3A` → **une seule
ligne**, avec le vrai lien. Mais **l'écran ne l'a pas montré**, et je ne
l'écris pas comme s'il l'avait fait.

**Banc :** 15 mesures. **5543/5543.** « Karte » traduit dans les cinq langues.

---

# S-105 bis · CE QUI RESTE DÛ SUR LES MAJORATIONS

Découvert en cherchant à jouer SZ : **une Schicht de dimanche existe déjà** —
So 09.08, FINALTEST-BAU-006, 18:00-02:00, statut `Problem` (donc comptable,
Zuschläge inclus), MA-01 et MA-04 dessus. Elle n'entre pas dans la paie parce
qu'elle n'est **pas confirmée**.

Et elle ne peut plus l'être par le Mitarbeiter — **c'est la règle de le propriétaire** :

> « on n'a pas le droit de bestätigen une Schicht dans le passé — seul
> l'Einsatzleiter doit pouvoir le faire manuellement avec Grund »

**Mesuré, et la règle tient.** Le clic sur « ✓ Bestätigen » depuis le compte
Mitarbeiter produit un toast :

> *« Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. »*

Et l'écran Bestätigungen l'affiche en clair :
**« ⌛ SCHICHT LIEGT IN DER VERGANGENHEIT — NUR DER EINSATZLEITER KANN NOCH
NACHTRAGEN »**.

> **J'ai failli déclarer un défaut ici.** Deux mesures successives ont montré
> « rien ne se passe » — parce que j'attendais 2,6 s et que le toast était déjà
> parti. Il a fallu poser un `MutationObserver` pour le voir. *Un refus qu'on
> ne guette pas au bon moment ressemble à un silence.*

**Reste donc à jouer :** SZ et NZ sur cette Schicht via le chemin
`stellvertretend` de l'Einsatzleitung (motif obligatoire), puis **ÜZ** (exige
un dépassement du volume contractuel) et **FZ** (aucun jour férié en août 2026 —
le premier est le 03.10).

---

# S-105 · S-107 — SZ ET NZ, MESURÉS À L'ÉCRAN · **PASS**

Le chemin annoncé était `stellvertretend`. **Il n'existe pas à l'écran.** Le
drapeau vit dans la commande (`befehle.js:59-60`, branche `rechte`), le droit
vit dans `roles.js:252` (`bestaetigung`, standard `master · chefin ·
einsatzleiter`) — et **aucun appelant ne l'arme** : `hooks.js:55` appelle
`schichtBestaetigen` sans lui. Ce n'est pas un défaut : la maison a tranché
autrement, en **deux gestes tracés** au lieu d'un seul.

1. `Rückmeldung erfassen` — source (WhatsApp / Anruf), **motif obligatoire**,
   horodatage et auteur : *« WhatsApp · empfangen vor 0 min · erfasst von
   Administrator (11.08., 14:24) »*.
2. `Validieren & übernehmen` par l'Einsatzleitung → *« 1 Schichten
   übernommen »*, et la trace reste : *« Schicht bestätigt — validiert ·
   Administrator »*.

Celui qui rapporte n'est pas celui qui décide. Le drapeau `stellvertretend`
est donc du **code mort** — signalé, pas corrigé : rien ne s'appuie dessus.

## Le SOLL, écrit avant la mesure

So 09.08 · 18:00-02:00 · 480 min brutto − 30 min pause = **7:30 net** ·
18 €/h · `ratio = 450/480 = 0,9375`.

| Poste | Assiette brutto | Net | Calcul | SOLL |
|---|---|---|---|---|
| Grundlohn | — | 7,50 h | `7,5 × 18` | 135,00 € |
| SZ 50 % — dimanche seul, 18:00→24:00 | 360 min | 5,625 h | `5,625 × 18 × 50 %` | 50,63 € |
| NZ 25 % — 23:00→02:00 | 180 min | 2,8125 h | `2,8125 × 18 × 25 %` | 12,66 € |
| | | | **Total** | **198,28 €** |

## La mesure

```
So 09.08.26 · FINALTEST-BAU-006 · 100 SI · 18:00-02:00 · 7:30
  Grundlohn                          135,00 €
  Nachtzuschlag                       12,66 €
  Sonntagszuschlag                    50,63 €
                                     198,28 €
```

Mois de MA-01 : **2 Einsätze · 15:00 · 270,00 € · Zuschläge 63,28 € ·
Brutto 333,28 €** — ligne par ligne puis le total, c'est **S-107**.

**Les quatre nombres tombent juste.** Et deux d'entre eux prouvent une
frontière, pas seulement un montant :

- **NZ = 12,66 €** → la fenêtre appliquée est **23:00-06:00** (180 min). Avec
  le `22:00` livré en dur dans `ZUSCHLAG_DEF` (`lib/lohn.js:18`) on lirait
  16,88 €. `zuschlaegeFuer` lit `sd.zuschlaege` d'abord : **la configuration
  l'emporte sur le défaut du code**, et c'est ce qu'on voulait vérifier.
- **SZ = 50,63 €** → seules les **360 minutes du dimanche** majorent. Si les
  120 minutes du lundi avaient été happées, on lirait 67,50 €. *La frontière
  de minuit tient* — c'est le cœur de S-105.

> **Une erreur d'arithmétique, la mienne.** J'avais écrit un SOLL de
> **63,29 €** au poste Zuschläge ; l'écran affiche **63,28 €**. J'avais
> additionné deux montants *déjà arrondis* (50,63 + 12,66) là où l'app somme
> les valeurs exactes puis arrondit une seule fois : `50,625 + 12,65625 =
> 63,28125`. **L'app a raison, mon SOLL était faux.** Le Brutto, lui, tombait
> juste des deux façons — l'écart ne se voyait que dans le sous-total.

## Ce que la mesure a établi au passage

- `statusWirkung("Problem")` retombe sur le défaut `{lohn:true, zuschl:true}` :
  un statut `Problem` **n'empêche pas** la paie. Seule `nurBestaetigt` bloque.
- Stichtag `BESTAETIGUNG_PFLICHT_AB = 2026-08-04` (`woche.js:31`) : le 09.08
  n'est **pas** protégé, la confirmation était bien exigée.
- **Avant** confirmation : MA-01 = 1 Einsatz, 7:30, 135,00 €, Zuschläge `–`.
  **Après** : 2 Einsätze, 15:00, 333,28 €. L'écart est exactement la Schicht.

---

# DÉFAUT n°65 — LE MOTEUR ÉTAIT COMMUN, LE RÉSULTAT NON

Trouvé en préparant ÜZ : en ouvrant le **Nachweis** de MA-01 pour comparer,
les mêmes majorations, pour la même Schicht, n'affichaient pas les mêmes
montants que le Lohn-Monat mesuré dix minutes plus tôt.

| poste | Lohn-Monat | Nachweis | écart |
|---|---|---|---|
| SZ 50 % | 50,63 € | **50,67 €** | +0,04 € |
| NZ 25 % | 12,66 € | **12,65 €** | −0,01 € |
| Lohnkosten-Gesamt | — | 1341,32 € | −0,03 € au total |

## La cause, et l'ironie

`zuschlagStunden` (`nachweis.js:89`) porte en commentaire l'intention exacte
que son code défaisait :

> « on réutilise le **MÊME** moteur de fenêtres que la paie (`zuschlaegeFuer`),
> pour que le Nachweis et le Lohn **ne racontent jamais deux histoires**. »

Le moteur ÉTAIT commun. Mais la fonction rendait `R2(out.nz)` — **les heures
arrondies** — et l'argent se calculait ENSUITE sur cet arrondi
(`zuschlagBasis += z.nz * satz`, ligne 247) :

```
SZ   5,625 h → arrondi 5,63 → 5,63 × 18 × 50 % = 50,67 €
               exact  5,625 → 5,625 × 18 × 50 % = 50,63 €   ← la paie
NZ   2,8125 h → arrondi 2,81 → 12,65 €    ·    exact → 12,66 €
```

**Le Nachweis est le document remis au Mitarbeiter ; le Lohn-Monat est ce qui
est payé.** Les deux ne pouvaient plus se réconcilier — et l'écart grandit
avec chaque Schicht majorée du mois.

## La correction

*L'arrondi appartient à l'affichage, jamais à la donnée qui sert à calculer.*
`zuschlagStunden` rend désormais les heures **exactes**. Les deux seuls
consommateurs ont été vérifiés un par un :

- `NachweisTab.jsx:280` passe déjà par `fh()` → **l'écran ne bouge pas**.
- `nachweisVorlage.js:72` injectait la valeur **brute** dans le PDF → enveloppée
  dans `R2()`, sinon le gabarit aurait écrit `5.625`.

## Mesuré après correction, au même écran

| | avant | après | Lohn-Monat |
|---|---|---|---|
| NZ – 25 % | 12,65 € | **12,66 €** | 12,66 € ✓ |
| SZ – 50 % | 50,67 € | **50,63 €** | 50,63 € ✓ |
| Lohnkosten-Gesamt | 1341,32 € | **1341,29 €** | |

La ligne du jour affiche toujours `2,81` et `5,63` : aucun `2.8125` ne fuit
dans le tableau ni dans le PDF.

**Banc :** 9 mesures neuves. **5552/5552.**

> **Ma propre erreur, commise DEUX fois le même jour.** J'ai écrit un SOLL de
> 63,29 € en additionnant deux montants *déjà arrondis* (50,63 + 12,66), puis
> j'ai réécrit la même faute dans l'assertion ⑤ du test. La vérité :
> `50,625 + 12,65625 = 63,28125` → **63,28 €**. Le test ⑤ bis garde
> maintenant les deux nombres côte à côte, pour que le piège reste visible.
> *Deux fois la même erreur dans la même heure : c'est qu'elle est naturelle,
> pas qu'elle est bête — d'où le test.*

**Parenté :** même famille que le n°61 (« un accusé qui ne se rapporte à rien
ne prouve rien ») — une valeur d'affichage employée comme valeur de calcul.

---

# ÜZ — MESURÉ À L'ÉCRAN · **PASS**

ÜZ ne vient pas du catalogue de Zuschläge : il naît dans le **Nachweis**
(`nachweis.js:263`) et exige DEUX conditions à la fois — régime `zuschlag`
(le défaut est `azk`, où l'excédent part au compte sans majoration) **et**
heures du mois au-dessus du volume contractuel.

**Les leviers, annoncés avant d'y toucher :** `ueberzeit` de MA-01 passé à
`zuschlag`, et le volume du contrat `vollzeit_168` ramené de 168 h à **60 h**.
Rayon d'impact vérifié dans les données AVANT : **MA-01 est le seul des 71
Mitarbeiter à porter ce contrat** (69 sans contrat, 1 en `teilzeit_80_oz`).
Aucune Schicht ni heure inventée — on fait descendre le Soll sous les heures
réellement travaillées.

> **Un piège évité de justesse.** Le select visé était `ref_104` d'après
> l'ordre du DOM — c'était la **Lohnsteuerklasse**. J'ai relu l'arbre avant de
> valider : le régime ÜZ est `ref_105`. *Un index n'est pas une identité.*

| | SOLL écrit avant | Mesuré |
|---|---|---|
| ÜZ heures | `71 − 60` = 11,00 h | **11** ✓ |
| ÜZ montant | `11 × 18 × 25 %` = 49,50 € | **49,50 €** ✓ |
| AZK Soll / Ist | 60 / 60 — plafonné | **60 / 60** ✓ |
| AZK Aufbau / Abbau / NEU | 0 / 0 / 0 | **— / — / —** ✓ |
| Lohnkosten-Gesamt | `1341,29 + 49,50` = 1390,79 € | **1390,79 €** ✓ |

Le cœur de la règle est dans l'Ist : **71 h travaillées, 60 h au compte**.
L'excédent est *payé*, pas *banqué* — les deux régimes ne se cumulent jamais.

---

# DÉFAUT n°66 — L'EN-TÊTE ANNONÇAIT UN CONTRAT QUE LA PAGE CONTREDISAIT

Vu dans la foulée, sur le même document : l'en-tête écrivait
**« Stand – Arbeitsvertrag: Vollzeit 168 h »** pendant que le panneau AZK,
**sur la même page**, comptait **« Sollstunden (Vertrag) 60 »**.

La cause : le libellé du catalogue porte un NOMBRE, et `vertragMitVolumen`
ne remplace que `stunden` — jamais `label`. Bloc 12 dit pourtant que ce nombre
n'est qu'un défaut (« Tous les volumes doivent rester configurables »).

L'écran Stundenlöhne avait déjà tranché la bonne forme, il écrit
**« Vollzeit 168 h → 60 h »**. Le Nachweis l'adopte.

Le Soll du bureau garde son libellé nu (« Büro-Soll ») : il ne porte aucun
nombre, donc n'en contredit aucun — **n°63 tient**, et deux tests le gardent.

**Mesuré après correction :** en-tête `Vollzeit 168 h → 60 h`, AZK Soll `60`.
Les deux nombres du document s'accordent.

**Banc :** 6 mesures neuves. **5558/5558.**

**Parenté :** même famille que n°63 (un en-tête qui affirme ce que la page
dément) — et cousine du n°65 : *deux endroits qui parlent du même fait doivent
le lire à la même source.*

---

# LE PRÜFASSISTENT MÈNE MAINTENANT À L'ENDROIT DU PROBLÈME

Demande de le propriétaire, 11.08 : *« les cas qui remontent dans le Prüfassistent
doivent pouvoir être cliquables afin d'arriver à l'endroit où le problème se
trouve. »*

Ils étaient du **texte mort** : les pastilles `prüfen` / `ansehen` ne sont que
des étiquettes de gravité, pas des boutons. Le panneau nommait la personne et
le défaut, puis laissait chercher l'écran, la semaine et la ligne à la main.

## Où mène chaque cas

La destination appartient à la **règle**, pas à l'écran : c'est elle qui sait
pourquoi elle a parlé, donc où il faut aller. Un panneau qui devinerait
« nicht_bestaetigt → sans doute les Bestätigungen » se tromperait le jour où
la règle changerait de sens.

| cas | destination |
|---|---|
| ⓪ Schicht dans le futur qui compte déjà | Wochenplan — **sa** case (semaine · bloc · jour) |
| ① heures sans constat de Durchführung | Durchführung, **sa** semaine |
| ② Schicht non confirmée | Bestätigungen, **sa** semaine |
| ③ Doppelerfassung · journée > 14 h | Wochenplan — **sa** case |
| ④ heures pendant une absence | Abwesenheiten |
| ⑤ majorations inhabituelles | Nachweis, **sur la personne** |
| ⑥ écart AZK | Nachweis, **sur la personne** |
| ⑦ Vorschuss non déduit | Abzüge, **sur la personne** |
| ⑧ retenue carburant en attente | Kraftstoff |
| ⑨ dépassement du contrat | Stundenlöhne |
| ⑩ Zulage fausse | Stundenlöhne |

Les cas qui visent une personne emportent son **nom** : il alimente la
recherche globale du module (Bloc 11). On n'atterrit pas sur un écran, on
atterrit sur la personne — un Nachweis de soixante lignes ne sert à rien s'il
faut encore y chercher son nom.

## Une seule porte

La navigation de la cloche vivait **en ligne** dans son `onOpen`. La recopier
pour le Prüfassistent aurait donné deux navigations qui divergent au premier
deep-link ajouté d'un seul côté — la maladie exacte des n°65 et n°63. Elle est
extraite en `oeffneZiel` : la cloche et le Prüfassistent ouvrent la même porte,
avec les mêmes gardes (`go` refuse une vue hors du profil courant), et la même
convention de `ziel`.

## Ce que le banc empêche

Deux pièges, deux gardes :

- **un cas sans destination** → la ligne redevient du texte mort ;
- **une destination qui n'existe pas** → le clic ne fait rien, *pire qu'un
  texte, parce qu'il a promis*.

Le test relit donc les vues **dans `App.jsx`** et les onglets **dans
`LohnBereich.jsx`** — jamais une liste recopiée, qui cesserait d'être vraie au
premier renommage. Même exigence que `interaktion.notif-ziele-existent` pose
aux notifications.

## Mesuré à l'écran

- **5 lignes cliquables** dans le panneau d'août, chevron compris.
- Clic sur *« 1 Schicht(en) nicht bestätigt »* → **Bestätigungen · KW 32 ·
  03.08-09.08.26**, MA-01 et son « 1 offen » sous les yeux. La bonne semaine,
  pas la semaine courante.
- Clic sur *« 2 Schicht(en) … ohne Durchführungs-Nachweis »* → **Durchführung**,
  section *BEENDETE SCHICHTEN* : `Di 04.08 · BAU-004` et `So 09.08 · BAU-006`,
  avec `Durchgeführt` / `Nicht durchgeführt` à portée immédiate.

Une ligne sans destination reste du texte, sans faux affordance — et le
bouton garde la mine exacte du texte : même police, même couleur. Seuls le
curseur, le chevron et le survol disent qu'on peut cliquer. *Ce n'est pas un
bouton d'action, c'est un chemin.*

**Banc :** 10 mesures neuves. **5568/5568.** « Zur Stelle springen » traduit
dans les cinq langues.

---

# PLUS AUCUN CLIC EN SILENCE — ET LE LOHN VOIT CE QU'IL DOIT VOIR

Trois demandes de le propriétaire, le 11.08, qui se sont révélées être **une seule
maladie** :

> « durchfuhrung doit aussi etre vue et bearbeitet par le lohn manager »
> « oui le lohn doit voir tout ça »
> « apres tu corriges aussi ca dans tout l app..de tel ensorte qu il y ai
> plus de clik en silence pour tout les profils »

## Ce que la première demande a révélé

J'avais rendu le Prüfassistent cliquable **et mesuré en `master`**, qui voit
tout : cinq liens, cinq réussites. Mais le Prüfassistent est l'écran de la
**Lohnbuchhaltung**, et son profil n'avait ni `durchfuehrung`, ni `unbest`,
ni `fuel`. `go()` filtre sur les vues du profil et **ignore en silence** ce
qui n'y est pas : chez le vrai destinataire, les deux règles les plus
fréquentes — « ohne Durchführungs-Nachweis » et « nicht bestätigt » —
envoyaient dans le vide.

> **La leçon, et elle est dure.** *Mesurer en `master`, c'est ne pas mesurer.*
> Le profil qui voit tout ne prouve rien sur les autres. J'ai livré le matin
> une fonctionnalité vérifiée à l'écran… sur le seul profil pour lequel elle
> ne pouvait pas échouer.

## Les droits (demandes ① et ②)

| vue | pourquoi le Lohn en a besoin |
|---|---|
| `durchfuehrung` | le constat qui **commande la paie** (règle ①) — **+ écriture** |
| `unbest` | la confirmation, l'autre porte de l'argent (règle ②) |
| `fuel` | la retenue carburant qui n'est pas arrivée (règle ⑧) |

`plan` venait déjà de `STATS_BASE`. **Voir n'est pas écrire** : seul
`durchfuehrung` a été ouvert à l'écriture, parce que le propriétaire l'a nommé —
« vue ET bearbeitet ». Vérifié à l'écran dans le profil Lohnbuchhaltung :
l'écran Bestätigungen n'offre **plus** le bouton `Rückmeldung erfassen`
(répondre à la place d'un Mitarbeiter reste à l'Einsatzleitung), tandis que
Durchführung porte bien `✓ Durchgeführt` / `✗ Nicht durchgeführt` et
`Alle offenen als durchgeführt bestätigen (3)`.

**Deux bancs existants disaient le contraire** — ce n'étaient pas des bugs
mais des décisions, désormais changées. Ils sont mis à jour *en gardant la
trace du pourquoi*, et S050 continue de tester ce qu'il testait (un profil
sans aucune raison d'écrire : `material`).

## Le silence lui-même (demande ③)

`go(v)` était le point d'étranglement de TOUTE la navigation Disposition :

```js
const go=(v)=>{if(allow.includes(v))setView(v);};   // …et pas de `else`
```

Corrigé **une fois, à la source**, plutôt qu'à chaque bouton : un futur
appelant hérite du bon comportement sans le savoir. Le refus **nomme la vue**
(« nicht freigegeben » sans dire laquelle est un demi-refus), et le libellé
vient du menu — pas d'une table parallèle qui divergerait.

C'est la décision du 09.08 appliquée à la navigation : **un refus exige son
motif**.

Les autres surfaces ont été passées en revue une par une :

- **la cloche** — `sicheresZiel` substituait déjà une vue de repli : aucun
  clic mort. Rien à faire.
- **la recherche globale** — déjà juste : `disabled={!r.view}`, opacité
  réduite, pas de flèche. La ligne *dit* qu'elle ne mène nulle part.
- **les QR** (`?mat=`, `?fz=`) — ceux-là étaient muets, et c'est le pire des
  silences : la personne a fait un geste **physique**, et l'app ne bronche
  pas. Ils disent maintenant pourquoi.
- **`oeffneZiel`** — sa vérification faisait double emploi avec `go` ; deux
  juges finissent toujours par diverger. Elle est supprimée : `go` tranche,
  et son booléen évite de poser un deep-link vers un écran resté fermé.

## Ce que le banc empêche désormais

Un banc neuf tient la règle **générale**, pas le cas d'espèce : *quiconque
reçoit un constat doit pouvoir aller le voir.* Il croise chaque destination
du Prüfassistent avec les vues de **chaque profil qui voit ce panneau** — la
liste des lecteurs étant elle-même déduite des sources (`lohnauto` dans
`DISPO_ALLOW`, moins les profils `nurSuivi` lus dans `LohnBereich`).

> Il a d'ailleurs immédiatement signalé l'Einsatzleitung. Vérification faite,
> elle ne voit **jamais** ce panneau (Bloc 15 : `nurSuivi` lui interdit
> l'onglet Lohn-Monat). *Le banc avait raison de demander ; la réponse était
> d'affiner la question, pas d'élargir des droits pour rien.*

**Banc :** 5 mesures neuves. **5573/5573.** Trois messages traduits dans les
cinq langues.

---

# S-016 · SCHICHT-TAUSCH — L'ÉTAPE EINSATZLEITUNG, ET LE DÉFAUT n°68

## Rattrapage de journal

Quatre commits du 11.08 portaient le Schichttausch de bout en bout sans jamais
entrer ici. Leur contenu vivait dans les messages de commit — précis, mais le
journal fait autorité, pas `git log`. Rappel de ce qu'ils font :

| Commit | Ce qu'il ferme |
|---|---|
| `1b907d6` | le Schichttausch va jusqu'au bout ; la Mitarbeiter-Ansicht les montre tous |
| `fbab733` | il levait une erreur au moment d'écrire dans le plan |
| `138ed49` | cinq erreurs de lint, dont un `ReferenceError` |
| `3e251dc` | **n°67** — `kollege` se disait « beantragt » |

## DÉFAUT n°68 — le même trou, un état plus loin

Le n°67 (la veille) a donné son mot à `kollege`. **`umgesetzt` ne l'avait
toujours pas** — et c'est pire, parce que c'est la FIN du circuit : l'échange
est validé ET inscrit au plan.

Mesuré avant correction, hors navigateur :

```
statusInfo("umgesetzt")            → { label: "beantragt", farbe: "orange" }
ANTRAG_STATUS.includes("umgesetzt") → false
```

Les **deux** cartes qui l'affichent passent par `statusInfo` —
`MaSonstigeAntraege` (le Mitarbeiter) et `SonstigeAntraegeBereich` (la
Disposition). Toutes deux juraient qu'une chose **faite** restait à faire, en
orange, alors que le plan était déjà modifié.

`ANTRAG_UEBERGANG` le connaissait (`genehmigt → umgesetzt`, plus sa propre
entrée), `repository.tauschUmsetzen` l'ÉCRIT, la timeline le nomme
« Im Plan getauscht ». Seul le catalogue l'ignorait.

## Le garde-fou s'exemptait de sa propre règle

Le banc du n°67 portait « tout état de la machine est dans la liste », puis :

```js
if (s !== "umgesetzt") expect(ANTRAG_STATUS).toContain(s);
```

Il écartait d'un `if` le seul état qui manquait encore. **Une exception non
motivée dans un garde-fou n'est pas une exception : c'est le défaut suivant,
écrit à l'avance et signé.** L'exception est retirée.

Deux autres bancs figeaient la liste incomplète — les mêmes qui avaient dû être
repris la veille pour `kollege`. *Un banc qui grave une liste au lieu de la
dériver rejoue le trou à chaque fois.*

## La correction

`umgesetzt` entre au catalogue, et prend son mot : **« Im Plan getauscht »**,
en **vert** — celui de la timeline, pour qu'un état ne porte jamais deux noms
selon l'écran. Le `default` continue de dire « beantragt » pour un statut
inconnu : le défaut ne doit pas se déplacer ailleurs.

**Banc :** 9 mesures neuves, dont trois qui tiennent la règle *générale* —
chaque **clé** de transition au catalogue, chaque **cible** aussi (le trou
venait d'une cible), et aucun état du catalogue ne tombe dans le `default`.

**5634/5634**, lint 0 erreur.

## Vérifié à l'écran — `index-B_2thJi4.js`

Demande réelle en production : FINALTEST-MA-03 ↔ FINALTEST-MA-05, Schicht du
11.08, statut `genehmigt`, « ➜ zuständig: Einsatzleitung ».

Clic sur **« 🔄 Tausch jetzt im Plan eintragen »** :

| | Avant | Après |
|---|---|---|
| statut en base | `genehmigt` | **`umgesetzt`** (`umgesetztVon: master`) |
| badge de la carte | `genehmigt` · vert | **« Im Plan getauscht » · `kf-chip gruen`** |
| dernière étape de timeline | éteinte | **allumée** |

Et la carte voisine — l'autre demande, avec MA-02 — porte
« WARTET AUF DIE ZUSAGE DES KOLLEGEN » : **les correctifs n°67 et n°68 se
lisent côte à côte sur la même capture**, chacun avec son mot.

## Ce qui reste ouvert sur S-016

Le compteur du panneau dit **« SCHICHT-TAUSCH (0 offen) »** alors qu'une
demande `genehmigt` attendait encore l'acte de l'Einsatzleitung — elle était
rangée sous « ✓ Bearbeitet ». *Décidé ou non ?* À trancher avec le propriétaire : une
demande qui attend un geste n'est pas « bearbeitet », et le panneau est
justement l'endroit où l'Einsatzleitung vient voir ce qui lui reste à faire.

---

# DÉFAUT n°69 — « OFFEN » VOULAIT DIRE « PAS ENCORE DÉCIDÉ »

Signalé à la fin du n°68 comme question ouverte. Réponse de le propriétaire :
**« c'est une erreur »**. Corrigé.

## Le fait

Le panneau de la Disposition annonçait **« SCHICHT-TAUSCH (0 offen) »** alors
que DEUX demandes attendaient un geste — l'une la réponse du collègue, l'autre
l'inscription au plan par l'Einsatzleitung. Les deux étaient rangées sous
« ✓ Bearbeitet ».

Le coût est direct : **ce panneau EST l'endroit où l'Einsatzleitung vient voir
ce qu'il lui reste à faire.** Un compteur à zéro y signifie « rien à faire ».

## La cause — une liste en dur, et sa jumelle

```js
const laufend = ["beantragt", "pruefung", "rueckfrage"];   // dans le composant
```

Il manquait `kollege` — et surtout **`genehmigt`, qui n'est pas la fin** :

- un **Tausch** genehmigt attend que l'Einsatzleitung l'inscrive au plan
  (`tauschUmsetzen`) ;
- un **Vorschuss** genehmigt attend le clic « am 15. abgezogen »
  (`vorschussAbziehen`) — *« Der Klick schließt den Vorgang »*, dit l'écran
  lui-même.

Et la **même liste, tout aussi incomplète, existait une seconde fois** dans
`liegengebliebene`. Conséquence : un Schichttausch accordé et jamais exécuté ne
pouvait **pas** être signalé comme dormant — alors que c'est le pire des
oublis, la date de la Schicht passant pendant ce temps.

*Deux listes pour une seule question ; elles avaient déjà divergé de la
réalité, chacune de son côté.*

## Le renversement

On ne nomme plus ce qui court — **on nomme ce qui est CLOS** :

```js
export const ANTRAG_ERLEDIGT = ["abgelehnt", "abgezogen", "umgesetzt"];
export const antragOffen = (status) => !ANTRAG_ERLEDIGT.includes(String(status || ""));
```

Trois états, chacun justifiable en un mot. **Tout le reste attend quelqu'un —
et un état ajouté demain est OUVERT par défaut : il se voit, au lieu de
tomber.** C'est l'inverse exact du défaut : le silence n'est plus la valeur
par défaut.

Une seule définition, lue par le composant ET par `liegengebliebene`.

## Et il fallait nommer QUI attend

`liegengebliebene` reprochait tout à l'« Entscheider ». Maintenant que
`kollege` et `genehmigt` peuvent dormir, la relance doit partir au bon
endroit :

| Statut | Qui attend |
|---|---|
| `rueckfrage` | **Mitarbeiter** (le demandeur) |
| `kollege` | **Kollege** |
| `genehmigt` · tausch | **Einsatzleitung** |
| `genehmigt` · vorschuss | **Lohn** |
| autre | Entscheider |

## Le banc qui portait la croyance

Un test affirmait *« une demande tranchée ne dort pas »* — avec un `genehmigt`
du 1er juillet, c'est-à-dire un échange accordé, jamais inscrit, oublié depuis
cinquante jours. **Il gravait précisément le défaut.** Repris, en gardant la
trace du pourquoi ; un cas neuf vérifie que les trois vraies fins, elles, ne
dorment jamais.

**Banc :** 9 mesures neuves, dont une qui interdit à la règle de se
désynchroniser (tout état du catalogue est classé, ouvert ou clos, jamais
entre les deux) et une qui fixe le renversement (*un état inconnu est
ouvert*). **5646/5646**, lint 0 erreur.

## Mesuré en production — `index-BTgt2y8h.js`

| | Avant | Après |
|---|---|---|
| compteur | **SCHICHT-TAUSCH (0 offen)** | **(1 offen)** |
| demande en attente du collègue | sous « ✓ Bearbeitet » | **dans la liste ouverte** |
| son texte | — | ⏳ *Wartet auf die Zusage von FINALTEST-MA-02* |
| « ✓ Bearbeitet » | 2 | **1** — la seule vraiment close (`umgesetzt`) |

> **Sur la forme de cette preuve.** Le « avant » est une capture
> (les deux cartes sous « Bearbeitet », compteur à 0). L'« après » est une
> lecture du DOM rendu par le bundle de production : le conteneur de
> défilement de cet écran n'a pas répondu aux sélecteurs, et je n'ai pas pu
> cadrer la photo. C'est l'état affiché, lu à la source — mais ce n'est pas
> une photographie, et je ne l'écris pas comme si ça l'était.

---

# S-016 · SCHICHT-TAUSCH — CE QUE FAIT LA ZUSAGE, MESURÉ

Question de le propriétaire : *« et quand le Einsatzleiter zusagen, qu'est-ce qui se
passe ? Y a-t-il un changement dans le plan ? »*

## La réponse : NON — et c'est délibéré

| Geste | Statut | Le plan ? |
|---|---|---|
| le collègue donne sa Zusage | `kollege` → `pruefung` | **intact** |
| l'Einsatzleitung **genehmigt** | `genehmigt` | **intact** |
| clic **« 🔄 Tausch jetzt im Plan eintragen »** | `umgesetzt` | **c'est ici que le plan change** |

Deux gestes distincts, et l'ordre interne est écrit noir sur blanc :

> *« `tauschUmsetzen` exécute l'écriture AVANT de marquer l'Antrag : si le plan
> refuse, l'Antrag reste « genehmigt » et le travail reste à faire. On ne
> marque jamais fait ce qui ne l'est pas. »*

C'est la bonne forme : un accord n'est pas une exécution, et l'app ne
prétend pas le contraire.

## Mesuré en production

Échange FINALTEST-MA-03 ↔ FINALTEST-MA-05, Schicht du **11.08, BAU-001,
07:00-15:00**.

| | Avant | Après le clic |
|---|---|---|
| la Schicht au plan | **FINALTEST-MA-03** | **FINALTEST-MA-05** |
| statut de l'Antrag | `genehmigt` | `umgesetzt` |
| badge | « genehmigt » | « Im Plan getauscht » |

## La chaîne va jusqu'au bout — le nouveau porteur est réclamé

C'est le point que je voulais vérifier sans qu'on me le demande : **MA-05
hérite d'une Schicht qu'il n'a jamais confirmée.** Est-il interrogé ?

Oui. Le tableau des Bestätigungen est passé à **« WER HAT NICHT BESTÄTIGT (4) »**
et contient désormais **FINALTEST-MA-05 · 1 offen**. Et comme la Schicht est
déjà passée, il porte la bonne mention : *« ⌛ SCHICHT LIEGT IN DER
VERGANGENHEIT — NUR DER EINSATZLEITER KANN NOCH NACHTRAGEN »*. La règle de
le propriétaire s'applique aussi à une Schicht reçue par échange.

**MA-03 ne réclame plus rien sur la Schicht cédée** — il n'apparaît que pour
son refus du lundi.

## Un résidu, examiné et jugé inoffensif

`conf2` garde chez MA-03 l'entrée `b0:t1:p3` en « bestaetigt », pour la Schicht
qu'il a cédée. Elle est **inerte** : la paie lit `conf2[semaine_NOM][slot]` en
partant des Einsätze, et plus aucun Einsatz ne porte MA-03 à ce slot.

Le seul cas où elle reparlerait : remettre MA-03 exactement sur ce slot, même
Baustelle, même horaire, même fonction — et là son empreinte (`v`) correspond,
donc son « oui » d'origine vaut encore. **C'est le comportement voulu de
l'empreinte**, pas un oubli. Noté plutôt que corrigé.

**S-016 — PASS** sur ses trois volets : l'échange, sa validation en deux temps,
et la confirmation réclamée au nouveau porteur.

---

# DÉFAUT n°70 — L'HEURE QUI N'ÉTAIT PLUS À PERSONNE

Trouvé en répondant à le propriétaire : *« quand le Einsatzleiter zusagen, qu'est-ce
qui se passe ? »* — puis affiné par ses deux remarques : *« il a bien été
interrogé et a déjà donné son aval »*, et *« son nom est en rouge, ça attend
encore le Bestätigung »*.

## La chaîne, mesurée de bout en bout

| # | Fait | Mesure |
|---|---|---|
| ① | MA-03 demande l'échange du 11.08 · BAU-001 · 07:00-15:00 | Antrag |
| ② | MA-05 donne son aval | `kollegeAntwort: "ja"` · `kollegeAm: 15:21` |
| ③ | l'Einsatzleitung inscrit au plan | statut → `umgesetzt` |
| ④ | le plan change bien | carte : `FI FINALTEST-MA-05 · 100 SI · **0/1**` |
| ⑤ | `conf2` pour MA-05 | **aucune clé** — pas une entrée vide : rien |
| ⑥ | la paie | mois de **5 → 4 Einsätze** ; MA-03 sorti, MA-05 jamais entré |
| ⑦ | MA-05 tente de rattraper | **refusé** : *« Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung »* |

**L'heure quitte une paie sans entrer dans l'autre. Personne ne la porte, et
rien ne le signale.**

## Le défaut n'est pas la porte — c'est que personne ne la franchissait

La règle du ⑦ est celle de le propriétaire, et elle est juste. `rueckwirkendFehler` la
formalise déjà : Einsatzleitung + motif + source.

Le trou : `tauschUmsetzen` transportait le **nom** dans le plan, jamais
l'**aval**. Deux magasins, un seul lu par la paie.

## La correction — par la porte, pas à côté

Quand l'Einsatzleitung inscrit l'échange, elle pose aussi la confirmation du
repreneur :

- **auteur** : l'Einsatzleitung — c'est elle qui vient de cliquer ;
- **motif** : `Schichttausch: übernommen von <nom> (Zusage <date>)` — la Zusage
  réelle, horodatée, citée ;
- **source** : **`tausch`**, nouvelle entrée de `BESTAETIGUNG_QUELLEN`, mot
  « Zusage beim Schichttausch ». Elle aurait pu se déguiser en « manuell » —
  le Verlauf aurait alors perdu d'où venait ce oui.

**Et l'empreinte se prend dans le plan**, pas dans le `schichtRef` figé au
moment de la demande : `tauschImPlan` la rend désormais (`snap`), parce que
c'est lui qui tient la cellule. Une empreinte reconstruite ailleurs aurait
produit une confirmation née **« geändert »** — présente, et sans effet sur la
paie. Le défaut se serait déplacé au lieu de disparaître.

**Banc :** 11 mesures neuves — la source existe et porte un mot distinct, le
verrou rétroactif reste entier dans ses trois exigences (`tausch` n'ouvre pas
la porte à tout), et `tauschImPlan` rend une empreinte conforme au plan.
**5654/5654**, lint 0 erreur.

## ⚠ CE QUI RESTE DÛ

**Le correctif n'est PAS vérifié à l'écran.** Le bundle servi
(`index-CUqMSVER.js`) contient bien le motif (`Schichttausch: übernommen von`),
mais rejouer la chaîne demande un échange complet : Zusage → genehmigt →
inscription au plan, puis lecture de `conf2` et de la paie. Un second Antrag
est prêt en état `kollege` (MA-03 ↔ MA-02, même Schicht) pour le faire.

*Tests verts et bundle déployé ne valent pas mesure — c'est la leçon de cette
campagne, elle s'applique aussi à moi.*

---

# n°70 — VÉRIFIÉ À L'ÉCRAN, ET LE n°71 TROUVÉ EN CHEMIN

Le journal devait cette mesure : *« Le correctif n'est PAS vérifié à l'écran. »*
Elle est faite, sur le second Antrag tenu prêt (MA-03 → MA-02, même Schicht).

## Ce que le propriétaire avait vu juste

> « L'échange de MA-05 a été exécuté avant mon correctif : celui-ci ne vaut que
> pour les échanges à venir, il ne répare pas celui qui est déjà cassé. »

**Confirmé dans les données** : `conf2` porte des clés pour MA-02 et MA-03,
**aucune pour MA-05**. Un correctif ne rétroagit pas ; l'échange du 15:56 reste
à réparer à la main.

## La chaîne, rejouée de bout en bout

| # | Geste | Mesure |
|---|---|---|
| ① | MA-02 reçoit la demande | cloche : **« Schichttausch — deine Zusage fehlt »** |
| ② | MA-02 accepte | `zusage: ja` · **17:12** ; la section disparaît de son écran |
| ③ | l'Einsatzleitung décide | le bandeau « Wartet auf die Zusage » a disparu → `GENEHMIGT` |
| ④ | le Vorschlag paraît | **« Tausch jetzt im Plan eintragen »** · *« Erst dieser Klick ändert den Plan »* |
| ⑤ | l'inscription | statut → `umgesetzt` · **17:27** |
| ⑥ | le plan | cellule `b0:t1:p3` = **FINALTEST-MA-02** |
| ⑦ | `conf2` MA-02 | `st: bestaetigt` · **`quelle: "tausch"`** · empreinte conforme au plan |
| ⑧ | le Verlauf | *« Schichttausch: übernommen von FINALTEST-MA-03 (Zusage 11.08.26) »* |
| ⑨ | **la paie** | **`Di 11.08.26 · BAU-001 · 100 SI · 07:00-15:00 · 7:30`** chez MA-02 |

Le mois repasse à **5 Einsätze**. *L'heure a retrouvé quelqu'un.*

> **J'ai failli déclarer un défaut de plus.** Mon SOLL exigeait le motif dans
> `conf2` ; il y vaut `null`. Il est au **Verlauf**, et c'est la bonne place :
> `conf2` porte l'ÉTAT (statut, source, empreinte), le Verlauf porte le
> POURQUOI. J'avais supposé le mauvais magasin, pas trouvé un trou.

---

# DÉFAUT n°71 — LE PLAN CHANGEAIT, ET L'APP DISAIT QUE NON

Trouvé en rejouant ⑤ : le clic levait **« Diese Schicht steht nicht mehr an
ihrer Stelle im Plan »**, et l'Antrag restait `genehmigt`. Or la cellule visée
portait **déjà le nom du repreneur** — celui de l'Antrag encore en attente.
Mes clics écrivaient le plan, puis annonçaient n'avoir rien fait.

## La cause — un verdict lu avant d'être écrit

```js
props.updateWeek(i, w => { verdikt = tauschImPlan(w, r, ma.name); });
if (!verdikt.ok) throw new Error("… nicht mehr an ihrer Stelle …");
```

`updateWeek` exécute son mutateur **dans un updater React**. React l'évalue
parfois sur-le-champ (optimisation « eager state », quand la file d'updates est
vide), parfois plus tard. Le premier échange — file vide — est tombé sur le cas
favorable et a réussi ; le second, lancé juste après l'approbation, lisait
`verdikt` **avant** son écriture.

**Le travail fait, annoncé non fait.** C'est le mensonge que le garde-fou du
n°70 devait empêcher, exactement retourné — et il était *intermittent*, ce qui
est pire : il aurait passé n'importe quelle vérification faite au bon moment.

## La correction

On sépare les deux temps : **le verdict se prend sur un DOUBLE du plan** —
décision pure, aucun effet — et **l'écriture n'a lieu qu'ensuite**, quand il
n'y a plus rien à décider.

> *Un jugement qui dépend du moment où le cadre se réveille n'est pas un
> jugement.*

Et le refus cessait de dire lequel : une seule phrase couvrait **trois** causes
(bloc absent, ligne de personne disparue, jour vidé) — trois situations qu'on
ne répare pas de la même façon, et qui accusaient le plan d'un défaut de code.
`TAUSCH_REFUS_TEXT` les nomme. *Un refus exige son motif* (décision du 09.08).

**Mesuré après correction** : `umgesetzt` à 17:27, aucun toast d'erreur, et la
chaîne ⑥→⑨ ci-dessus vérifiée.

**Banc :** 7 mesures neuves — le verdict ne touche pas au plan, un refus ne
laisse aucune trace, l'ancien ordre est reproduit pour montrer la faute, et les
trois motifs sont distincts. **5661/5661**, trois messages traduits en cinq
langues.

---

# S-108 · LE VORSCHUSS, DE LA DEMANDE À LA COUPE — **PASS**

| # | Geste | Mesure |
|---|---|---|
| ① | MA-01 demande 300 € avec motif | `beantragt` |
| ② | l'écran nomme le décideur | **`➜ zuständig: Geschäftsführung / Teamleiter`** |
| ③ | la timeline du Vorschuss | `Eingereicht · In Prüfung · Genehmigt · Umgesetzt` — **pas** de « Wartet auf Kollegen » |
| ④ | accord | `genehmigt` · **`abzugFaellig: 2026-08-15`** — le 15 du mois, accordé le 11 |
| ⑤ | le Lohn est appelé | Prüfassistent : *« Vorschuss 300 € genehmigt, aber nicht abgezogen »*, **cliquable** |
| ⑥ | le clic | onglet **Abzüge** + recherche pré-remplie sur **FINALTEST-MA-01** |
| ⑦ | la coupe | `✂ Vom Lohn abgezogen — 300,00 €` · `abzuege:[{300, 2026-08}]` |
| ⑧ | l'alerte s'éteint | `4 schwere Punkte` → **3**, la ligne disparaît |

> **le propriétaire : « est-ce que la GF a approuvé ? »** — Non : `bearbeitetVon: master`.
> L'Administrator a tranché, et la trace le nomme sans prétendre autre chose.
> `kannBearbeiten` l'autorise ; l'écran, lui, désigne la GF. Dit, et accepté.

## Où va le Abzug — la question de le propriétaire

| Où | Ce qu'on y voit |
|---|---|
| l'Antrag | `abzuege[]`, statut `abgezogen`, daté |
| onglet **Abzüge** | `✂ abgezogen · 2026-08` |
| **Prüfassistent** | `−300,00 € Vorschüsse offen` · `33,28 € voraussichtliche Auszahlung` |
| côté **Mitarbeiter** | dans SES Anträge : **« vom Lohn abgezogen »** |
| **Nachweis** | **rien** — mesuré : le document s'arrête à `Lohnkosten-Gesamt 1341,29 €` |

Le Nachweis totalise le **coût employeur** ; un Vorschuss remboursé n'est pas
un coût. Décision de le propriétaire : *« ça doit être signalé, pas forcément dans le
Nachweis — mais on doit voir le montant général et le montant avec les
Abzüge. »*

---

# DÉFAUT n°72 — LE MONTANT « APRÈS RETENUES » N'EN CONNAISSAIT QU'UNE

le propriétaire : *« que ce soit le carburant ou le Vorschuss ? où est-ce que c'est
coupé ? »* Les deux sont coupés au **même endroit**, l'onglet Abzüge. Et
`lohnZeilenAus` construit bien les deux — `vorschussOffen` **et**
`kraftstoffAbzugOffen`. Mais la simulation ne déduisait que la première :

```js
auszahlung: R2(brutto - vorschuesse)      // pruefassistent.js:301
```

Un Mitarbeiter avec une retenue carburant lisait une **« voraussichtliche
Auszahlung » trop haute** — et c'est le seul chiffre de l'app qui prétend dire
ce qui sera versé. Même famille que n°31 et n°52 : *une valeur construite, et
personne pour la consommer.*

**Corrigé** : les deux se déduisent, chacune reste **nommée** à l'écran
(`Vorschüsse offen`, `Kraftstoff-Abzüge offen`), et le total après retenues
paraît dès qu'il en existe **une** — plus seulement un Vorschuss.

**Banc :** 7 mesures. La ⑦ garde le Brutto intact : les deux montants
coexistent, on n'en cache aucun.

---

# n°73 — LE VERLAUF PORTE MAINTENANT LES DEUX MONTANTS

le propriétaire, en toutes lettres : *« on doit voir les Abzüge là concrètement dans
le Verlauf … qu'on voie le montant SANS Abzüge, après le montant AVEC
Abzüge … sehr sehr wichtig. »*

La trace disait seulement *« Vom Lohn abgezogen (Gehalt 2026-08-15) »*. Pour
savoir ce que la personne touche vraiment, il fallait rouvrir la paie du
mois — et ce mois-là aura peut-être bougé entre-temps. **Les deux montants
sont désormais figés au moment du geste.**

Celui qui coupe doit donc connaître la paie : l'onglet Abzüge reçoit les mêmes
entrées que Lohn-Monat et appelle **`berechneLohnMonat`**, la même fonction —
*deux calculs pour un même chiffre finissent toujours par ne plus dire pareil.*

**Mesuré à l'écran**, les deux traces côte à côte :

```
17:42  Vom Lohn abgezogen (Gehalt 2026-08-15)
       ref: { betrag: 300, abgezogen: 300 }

17:56  Vom Lohn abgezogen (Gehalt 2026-08-15)
       — Lohn ohne Abzüge 333,28 €, mit Abzügen 183,28 €
       ref: { …, bruttoVorher: 333.28, auszahlungNachher: 183.28 }
```

`333,28 − 150 = 183,28`. Dans la **phrase** pour qui lit le journal, dans la
**référence** pour qui l'exploite.

Et quand l'appelant ne peut pas calculer la paie, les deux valent `null` et la
phrase ne les invente pas : *un chiffre absent vaut mieux qu'un chiffre faux.*

**Banc :** 6 mesures, dont la ③ qui reproduit l'ancienne trace muette.
**5674/5674.**

---

# DÉFAUT n°74 — ON COUPAIT PLUS QUE LE MOIS NE PORTE

## La mesure

Mitarbeiter-Verlauf de `FINALTEST-MA-01`, à l'écran :

```
Brutto        333,28 €
Abzüge       -450,12 €
Auszahlung   -116,84 €
```

Arithmétiquement juste. **Humainement faux** : l'app laissait retenir 450 €
sur un mois qui en produit 333, et présentait un versement **négatif** comme
un résultat normal.

## La décision de le propriétaire

*« refuse la coupe qui dépasse, reporte le reste au mois suivant. »*

On ne renonce à rien — **la dette reste entière, elle s'étale** :

| Le mois porte… | Ce qui se passe |
|---|---|
| tout | rien ne change |
| une part | on prend ce qui rentre ; le reste **redevient dû le 15 du mois suivant** |
| rien | la coupe est **REFUSÉE** — un « 0 € abgezogen » écrit au magasin ferait croire à un remboursement qui n'a pas eu lieu |
| plafond inconnu | **aucun** plafond |

Ce dernier point est le plus facile à rater : *une ignorance n'est pas une
limite*. Bloquer sur un chiffre qu'on n'a pas empêcherait de couper là où
c'était possible.

## Deux détails qui décident de la confiance

**Le motif de l'écrêtage n'est pas demandé à l'utilisateur.** C'est la règle
qui l'impose, donc c'est elle qui l'écrit. Un motif fourni par le Lohn-Manager
reste devant : les deux se lisent.

**Le plafond vient de l'écran qui coupe** — Brutto du mois de paie *moins* ce
qui y est déjà retenu (autres Vorschüsse, coupures carburant) — via la **même
fonction** que Lohn-Monat. Deux calculs pour un même chiffre finissent
toujours par ne plus dire pareil.

## Ce qui a suivi, demandé dans la foulée

- le **Mitarbeiter-Verlauf** du module Lohn porte désormais `Abzüge` et
  `Auszahlung` à côté du `Brutto` — le montant sans retenues, puis avec. Un
  versement négatif s'y marque en rouge, avec son motif ;
- le **CSV du Steuerberater** porte les mêmes colonnes, **en-tête comprise** —
  un banc les compte, parce qu'un en-tête qui ment est pire que pas d'en-tête ;
- les montants de paie sont **retirés du Protokoll global** : il garde l'acte,
  son auteur, le mois visé et le montant coupé — **pas le salaire**.

**Banc :** 18 mesures neuves. Suite **5689/5689**.

---

# DÉFAUT n°75 — LE FUSEAU HORAIRE AVALAIT LA FACTURE

## La mesure

Simulation demandée par le propriétaire : « tous les Kosten possibles, puis l'Erlös ».
Registre `Rechnungsausgang` chargé (l'écran l'atteste : *« Quelle:
Einsatzplanung + Rechnungsausgang (Register vom 11.8.2026) »*). Trois factures
saisies à la main, **toutes marquées BEZAHLT** :

| Baustelle | N° | Montant |
|---|---|---|
| FINALTEST-BAU-006 | FT-2026-006 | 500,00 € |
| FINALTEST-BAU-004 | FT-2026-004 | 400,00 € |
| FINALTEST-BAU-001 | FT-2026-001 | 900,00 € |

Résultat à l'écran : **`0 MIT ERLÖS` · `0,00 € ERLÖS DER PERIODE` ·
`0,00 € EINGEGANGEN`**. Les trois persistent après rechargement, chip
« BEZAHLT » à l'appui. La voie **automatique** (n° au Kasten) échouait aussi.
**1 800 € entrés, zéro compté.**

## La cause, au chiffre

`revDate("2026-08-11")` rend **minuit UTC** — soit **02:00 locale** en été.
Une Schicht du 11.08 naît de `dayDate()` à **minuit locale**, c'est-à-dire
22:00 UTC la veille :

```
borne von (ISO)  2026-08-11T00:00:00Z   →  11.08 02:00 locale
date de l'Einsatz 2026-08-10T22:00:00Z  →  11.08 00:00 locale
e.date < zv  →  EXCLU        écart : 120 minutes
```

L'Einsatz tombait **avant sa propre borne de début**. Et le formulaire
pré-remplit `von = bis = le jour de l'Einsatz` : **le cas par défaut était
précisément le seul qui ne pouvait jamais correspondre.**

## La divergence, dans le même fichier

La boucle du **registre** s'en sortait par une tolérance d'un jour :

```js
if(von && e.date < new Date(von.getTime()-86399000)) return false;   // registre
if(zv  && e.date < zv)                               return false;   // manuel
```

Même règle, deux écritures, **une seule protégée**. La signature de ce dépôt.

## Ce qui l'a rendu silencieux

`buildGeld` range pourtant ces factures dans **`unmatched`** — une liste
qu'**aucun écran ne lit** (seuls les tests la connaissaient). Une facture payée
disparaissait **sans un mot**. Même famille que les n°31, n°52 et n°72 : *une
valeur construite, et personne pour la consommer.*

## La correction

`tagStart()` / `tagEnde()` ramènent la période à ce qu'elle désigne — **des
jours locaux**, du premier au dernier instant — au lieu d'instants UTC.

## Vérifié à l'écran — prod `BbtR6B2Q`

| | avant | après |
|---|---|---|
| MIT ERLÖS | 0 | **3** |
| ERLÖS DER PERIODE | 0,00 € | **1800,00 €** |
| BAU-001 · carte | VERLUST | **⬇ 900,00 € · GEWINN 900,00 €** |

Et **ça remonte jusqu'à la Statistik** — `Rentabilität je Baustelle` :

```
FINALTEST-BAU-001   900,00 €   2847,10 €   -1947,10 €   -216.3 %
FINALTEST-BAU-006   500,00 €   2924,96 €   -2424,96 €   -485 %
FINALTEST-BAU-004   400,00 €   2861,68 €   -2461,68 €   -615.4 %
```

## Ce que la même simulation a CONFIRMÉ comme sain

- **Les coûts remontent** : inventaire de **15 570,46 €** sur 9 catégories,
  dont les dérivées que personne ne saisit (Kfz-Steuern & Versicherungen
  14 491,14 € · Material 600 € · Ausbildung 450 € · carburant réel 29,32 €).
- **Accepter les 39 Vorschläge de Zuordnung ne change aucun chiffre** — et
  c'est **voulu** : `effektiveZuordnung` rend la même affectation pour un
  `vorschlag` et un `bestaetigt`. L'acceptation est une *signature*, pas un
  recalcul. Vérifié dans le code avant de crier au défaut.

## Une hypothèse que j'ai dû jeter

J'ai d'abord cru que les Schichten non confirmées sortaient de la base
d'allocation (l'alarme disait *« 1 Schichten nicht bestätigt »*). **Testé sur
`BAU-001` du 11.08, confirmée ✓1/1 : sa facture ne comptait pas davantage.**
L'hypothèse était fausse, et c'est ce test qui a forcé à chercher la vraie
cause.

**Banc :** 7 mesures. Suite **5696/5696**.

---

# TOUS LES KOSTEN REMONTENT — SIMULATION COMPLÈTE (12.08, prod `D4CLMKMa`)

le propriétaire : *« tout les kosten possible tu les simules … ensuite tu vois si ça
remonte dans les stats … et l'Erlös »*, puis *« doit être calculé bien et
sûrement »*. Voici la mesure, catégorie par catégorie et au centime.

## Sept coûts créés, un par catégorie saisissable

L'écran Verwaltung → Kosten était **vide (0)**. Sept positions, montants
distinctifs pour être traçables individuellement, toutes en répartition
`pro Kopf & Tag` :

| Catégorie | Montant |
|---|---|
| Steuern & Versicherung (Kfz) | 111 € |
| PSA & Kleidung | 222 € |
| Verpflegung | 333 € |
| Ausbildung | 444 € |
| Leasing | 555 € |
| Unterkunft | 666 € |
| Freie Kategorie | 777 € |
| **Total** | **3 108 €** |

## Ce que le Statistiker en voit — les 9 catégories

Inventaire : **15 570,46 € → 18 678,46 €**, soit **+3 108,00 € exactement**.

```
Steuern & Versicherungen (Kfz)        33 pos · 14602,14 €   (+111)
Ausbildung & Schulungen                2 pos ·   894,00 €   (+444)
Freie Kategorien                       1 pos ·   777,00 €
Unterkunft & Miete                     1 pos ·   666,00 €
Material                               3 pos ·   600,00 €   (dérivé)
Leasing & Miete                        1 pos ·   555,00 €
Verpflegung                            1 pos ·   333,00 €
PSA & Kleidung                         1 pos ·   222,00 €
Kraftstoff (tatsächlich ausgezahlt)    3 pos ·    29,32 €   (dérivé)
```

Les **dérivées** — matériel, carburant réellement versé — y étaient déjà sans
que personne ne les saisisse.

## Et jusqu'à la rentabilité par chantier

Coûts totaux : **14 595,98 € → 17 703,98 €**, soit **+3 108,00 €**.

La répartition `pro Kopf & Tag` se vérifie ligne à ligne : **+621,60 € sur
chacune des 5 Baustellen actives** (3 108 ÷ 5), et **0 € sur BAU-005 et
BAU-007**, qui n'ont aucun jour d'activité.

```
BAU-004   2861,68 + 621,60 = 3483,28  ✓        BAU-002   3207,10 + 621,60 = 3828,70  ✓
BAU-006   2924,96 + 621,60 = 3546,56  ✓        BAU-003   2726,68 + 621,60 = 3348,28  ✓
BAU-001   2847,10 + 621,60 = 3468,70  ✓
```

Avec les recettes du n°75 : `BAU-001 900,00 € · BAU-006 500,00 € ·
BAU-004 400,00 €`. **Les deux sens circulent.**

## DÉFAUT n°76 — une catégorie s'affichait par sa clé

Trouvé dans cette même mesure. Au milieu de ses voisines proprement nommées :

```
Leasing & Miete   — 1 pos · 555,00 €
unterkunft        — 1 pos · 666,00 €     ← l'identifiant interne, brut
PSA & Kleidung    — 1 pos · 222,00 €
```

`KAT_LABEL` ignorait `unterkunft`, et `katLabel` retombe sur la clé. Or le
formulaire de la Verwaltung **propose** cette catégorie : on pouvait la choisir
et la voir revenir sous son nom de code. `fremdleistung` et `verwaltung`
étaient dans le même cas, pas encore employées.

**Corrigé**, les trois entrent. La table quitte le composant pour son propre
fichier — même remède que pour `labelZusatz`, et même raison : une règle qui se
teste ne vit pas dans un composant. Ce déplacement l'a fait tomber sous la
règle *« le vocabulaire né dans la logique se traduit »* — **45 clés ajoutées**
dans les cinq langues, ce que le banc `i18n.logik` a exigé aussitôt.

**Vérifié à l'écran** : `Unterkunft & Miete — 666,00 €`.

**Banc :** 5 mesures, dont celle qui tient la règle plutôt que le vocabulaire —
*toute catégorie qu'on peut choisir doit avoir son mot*. Suite **5701/5701**.

---

# 11.08 · LE COCKPIT ÉCONOMIQUE, JOUÉ AVEC UN SCÉNARIO RÉEL

le propriétaire : *« simule avec des scénarios réels qui mettent tout ça en relation »*,
puis *« saisis les coûts, après tu effaceras »*.

Huit coûts saisis **à l'écran**, dans Kostenmodell, un par chemin jamais
vérifié, avec des montants traçables. Puis effacés — l'état de départ est
restauré et vérifié (pool `16 741,38 €`, BAU-001 à `3 468,70 €`).

## Ce que la mesure a VALIDÉ

| Chemin | SOLL | Mesuré |
|---|---|---|
| `pro_kopf_tag` | `22 870,38 / 5 = 4 574,08` ×5 | ✓ |
| `umsatzanteil` | `900/1800 → 500,00` · `400/1800 → 222,22` · `500/1800 → 277,78` | ✓ à l'euro |
| `direkt` | 1000 € entièrement sur BAU-001 | ✓ (120 → 1120) |
| `monatlich` | 500 € dès le 01.06 → **7** occurrences en 2026 = 3500 € | ✓ |
| `€/Einsatztag` | 15 € × 5 jours comptants = 75 € | ✓ |
| **`Leistungszeitraum`** | 1000 € du 01.08 au 05.08 → les seuls chantiers ayant un jour comptant dans la fenêtre | ✓ **500 / 500** sur BAU-003 et BAU-004 |
| résidu du n°76 | à la plus grosse part | ✓ sur BAU-001, données neuves |

**Mon suspect principal est innocent.** J'avais parié sur le
Leistungszeitraum — même famille que le n°75, et une asymétrie visible dans le
code (`T00:00:00` ici, `T12:00:00` dix lignes plus bas avec le commentaire
« pas de décalage UTC »). *Une asymétrie n'est pas un défaut.* Mesuré : la
fenêtre tient, aux deux bords.

## Deux défauts trouvés

**n°77 — Material entrait dans le total et ne paraissait nulle part.**
Sur BAU-001 : `0,00 + 0,00 + 0,42 + 5074,06 = 5074,48` pour des Kosten
affichés à `6194,48 €`. **1120 € introuvables sur la ligne.** Le CSV portait la
colonne ; l'écran et le PDF/Excel premium l'omettaient. Corrigé dans les trois
sorties, ligne `Summe` comprise.

**n°78 — la saisie manuelle en double n'était jamais vue.** `doppelVerdacht`
ne rapproche que des positions venues d'un module : ses trois passes exigent
`quelle`/`quelleId` et écartent le reste (« identité incomplète : rien à
jurer »). Le double comptage le plus banal — la même facture saisie deux fois
à la main — passait donc au travers. Mesuré : deux `fremdleistung` de 777 €,
même jour, même libellé ; **le cockpit n'a rien dit**, et les 1554 € sont
partis dans la répartition comme deux charges distinctes.

## Constat sans correction

Le sélecteur **Verteilung** du formulaire n'offre que **4 des 7 modes** du
moteur. `nach Schichten`, `gleichmäßig` et `nicht umlegen` ne s'atteignent
qu'en déplaçant **toute une catégorie** dans le Kostenmodell — on ne peut pas
poser UN coût dessus.

## Une erreur de méthode, la mienne

Ma première sonde des jours reconstruisait les dates depuis `W.monday` avec
`toISOString()`. Or `monday` vaut `2026-08-02T22:00:00Z`, soit le **03.08
local** : j'ai décalé tous les jours d'un cran — **le n°75, commis en le
cherchant**. Aucune conclusion n'en a été tirée, et c'est bien la seule chose
qui sauve la mesure.

**Banc :** 16 mesures neuves. **5723/5723.**

## Ce qui reste dû sur ce cockpit

`nicht_umlegen` · `aufteilen` (%) · `pauschal_schichten` · `pauschal_gleich` ·
les coûts `quartalsweise`/`jährlich` · le taux `€/Einsatz` · **`unmatched`**
(les factures que le calcul ne sait pas rattacher — toujours affichées nulle
part) · Prognose · Simulation · Defizit-Analyse · Kostenmodell · les bascules
Tag/Woche/Monat/Jahr · l'export CSV.

---

# LE LINT NE CRIAIT PLUS — DEUXIÈME PASSAGE (12.08.2026)

Le commit `138ed49` avait remis le lint à zéro ; deux problèmes étaient revenus
depuis, et le dernier commit annonçait pourtant « lint 0 ». Vérifié sur arbre
propre au HEAD : **1 erreur, 1 avertissement**. Les deux sont traités, et
aucun des deux n'était cosmétique.

## L'erreur — une mémoïsation qui n'en était pas une

`LohnabzuegeTab.jsx:141` · *« Compilation Skipped: Existing memoization could
not be preserved »*.

Un `useMemo` rendait une **fermeture portant un `Map` mutable** — exactement ce
que le compilateur React ne sait pas préserver. Il aurait été facile de faire
taire la règle ; en cherchant à quoi ce cache servait, la réponse est : **à
rien**. `verfuegbarFuer` n'a qu'un seul appelant, `abziehen`, dans un
gestionnaire d'événement — donc un appel, un mois, jamais deux. Le cache
mémorisait une valeur qu'on ne redemandait pas.

Remplacé par une fonction simple. Même résultat, une promesse d'optimisation
en moins.

## L'avertissement — et c'était un vrai défaut

`anschlaege/hooks.js:46` · *« useEffect has a missing dependency:
'empfaengerQuellen' »*.

```js
useEffect(() => { ref.current = { leser, mId, empfaengerQuellen }; }, [leser, mId]);
```

Ce `ref` existe pour qu'`erstellen` lise l'état courant sans se recréer. Il
mémorise `empfaengerQuellen` — **reconstruit à chaque rendu** dans `App.jsx` à
partir de `data.stammdaten.mitarbeiter` — mais ne se rafraîchissait que sur
`[leser, mId]`.

**Conséquence :** publier une annonce au Schwarzes Brett prévenait les
destinataires tels qu'ils étaient au dernier changement de lecteur. *Un
Mitarbeiter embauché depuis n'était pas prévenu ; un parti l'était encore.* Et
rien ne le disait.

C'est la famille des n°53 et n°56 — une liste de destinataires qui cesse d'être
vraie en silence — sous une forme neuve : la liste est juste, c'est le
**moment où on la capture** qui ne l'est pas.

Corrigé sans tableau de dépendances : « garder un ref à jour » veut dire à
CHAQUE rendu. Une liste partielle rouvrirait le même trou au premier champ
ajouté.

> **Ce que ça apprend :** un avertissement de lint toléré n'est pas une dette
> de style. Celui-ci décrivait, mot pour mot, un défaut de destinataires — le
> genre que cette campagne a mis des jours à débusquer autrement.

**Vérifications :** lint **0 erreur, 0 avertissement**. Suite **5740/5740**.
Écrans des deux fichiers touchés ouverts sur le serveur de développement :
l'onglet **Abzüge** rend ses deux Vorschüsse, aucune erreur en console.

---

# CE QUE J'AI TENTÉ ET RETIRÉ — LA PORTE CARBURANT AU DÉPÔT

Demande de le propriétaire : *« quand on demande le carburant et qu'une Schicht est là
et non bestätigt, il doit recevoir un message qui l'invite à bestätigen
d'abord sa Schicht. »*

**Ce message existe déjà**, et il est complet : `KraftstoffAnfrage` refuse la
sélection ET l'envoi, affiche « ⛔ nicht bestätigt », et offre le chemin
« Zur Bestätigung ».

J'ai voulu porter la règle au **dépôt**, au nom de la doctrine du projet
(S-072 : *« la règle se vérifie au point de passage unique, sinon elle fuit par
le premier autre appelant venu »*). **21 bancs sont tombés.**

En regardant pourquoi : mon contrôle ne sait pas distinguer « Schicht non
confirmée » d'un **nom qui ne correspond pas** à la clé `conf2`. Un refus à
tort bloquerait de l'argent dû au Mitarbeiter — **pire que le trou bouché**,
d'autant que le seul appelant réel applique déjà la règle.

**Tout retiré.** Le trou théorique reste ouvert et assumé : il faudrait
d'abord garantir que le nom transmis à `einreichen` est bien celui qui indexe
`conf2`, ce qui n'est pas établi.

## Non reproduit à l'écran

L'assistant n'a proposé qu'une Schicht — 09.08 · BAU-006 — et elle **est
confirmée** (`quelle: "whatsapp"`, saisie par l'Einsatzleitung). Le garde-fou
n'avait rien à refuser. Les données de test ayant été remises à zéro (Anträge
Schichttausch et Einsätze de MA-05 disparus), **le n°70 reste lui aussi
invérifiable en l'état**.

---

# S-117 · LA FACTURE RATTACHÉE APRÈS COUP — **PASS**

Dernier scénario Statistik sans preuve à l'écran. Joué sur le serveur de
développement (`localhost:5174`, mêmes données d'équipe), profil Administrator.

**SOLL :** rattacher une facture après coup → la rentabilité se recalcule
**sans ressaisie**.

## Le terrain

> ⚠ **CORRECTION (même jour).** J'ai d'abord écrit ici que le registre
> `rechnreg` était **vide**. **C'est faux** : il porte **413 factures**
> (2025–2026). Ma sonde cherchait `rechnungen | liste | eintraege` ; la clé
> réelle est `rows`. *Une sonde qui ne trouve pas n'est pas une preuve
> d'absence* — c'est le n°46 sous une autre forme, et cette fois je me le suis
> fait à moi-même.

J'ai pris le chemin **MANUEL** : `Kosten & Erlöse` → carte de la Baustelle →
« 2 · Manuell : Betrag für Einsatzzeitraum eintragen ». Il est légitime et
c'est bien « après coup » — mais **ce n'est que la moitié du scénario**.

Sujet : **FINALTEST-BAU-002**, le cas S-116 déjà mesuré — des coûts, aucune
recette. Facture posée : `FINALTEST-RG-002`, **4000,00 € netto**.

## La mesure

| | Avant | Après |
|---|---|---|
| Erlöse | 0,00 € | **4000,00 €** |
| **Kosten** | **3828,70 €** | **3828,70 € — INCHANGÉS** |
| Ergebnis | −3828,70 € | **171,30 €** |
| Marge | — | **4.3 %** |
| Datenqualität | 65 % | **95 %** |
| Statut | UNVOLLSTÄNDIG · VORLÄUFIG | Rot |

`4000 − 3828,70 = 171,30` — exact. **Aucun coût n'a été ressaisi** : c'est
tout le scénario, et il tient.

Le détail suit aussi : « 💰 Erlöse fakturiert 4000,00 € · ✅ davon eingegangen
4000,00 € · ⏳ offene Forderungen 0,00 € ». Et l'alarme S-116
(« keine Erlöse erfasst — LN/Rechnung fehlt ») a **cédé la place**.

## Un rouge qui m'a fait vérifier — et qui est juste

Une Baustelle **bénéficiaire** affichée **Rot** mérite qu'on s'arrête. La règle
(`wirtschaft.js:146`) est `marge < margeOrange → rot`, avec le motif écrit :
`Marge 4.3 % unter X %`. Une marge de 4,3 % sur un chantier est réellement
sous l'objectif — le statut est **correct**, pas arbitraire.

Et il n'est pas muet : le panneau « URSACHEN » nomme une cause principale et
deux secondaires, chacune **avec sa base de comparaison — ou l'aveu qu'elle
n'en a pas** (« Material 480 € — ohne Vergleichsbasis · Daten unsicher » ;
« Pauschal-Umlage +0.01 € über Plan — Median vergleichbarer Baustellen:
3348.27 € »). Puis « bei Rot ist eine Entscheidung Pflicht (Regel 13) ».

*Un statut qui dit sa raison ET l'incertitude de sa raison : c'est ce que
cette campagne a passé des jours à obtenir ailleurs.*

## ÉTAT DE LA FAMILLE STATISTIK — COMPLÈTE

| S-111 | S-112 | S-113 | S-114 | S-115 | S-116 | **S-117** | S-118 | S-119 | S-120 |
|---|---|---|---|---|---|---|---|---|---|
| PASS | PASS | PASS | PASS | PASS | PASS | **PASS** | PASS | PASS | PASS |

**Les dix scénarios Statistik sont joués et mesurés à l'écran.**

## Donnée laissée en place

`FINALTEST-RG-002` · 4000,00 € reste rattachée à FINALTEST-BAU-002 — elle rend
ce chantier bénéficiaire et sert de cas « recette encaissée » pour la suite.
À retirer par le même chemin si tu veux revenir à l'état d'avant.

## ⚠ S-117 — LA MOITIÉ AUTOMATIQUE RESTE DUE

Le scénario a **deux** chemins, et je n'en ai mesuré qu'un.

| Chemin | Ce qu'il fait | État |
|---|---|---|
| **MANUEL** | Nr + Betrag saisis à la main pour la période | **PASS** (ci-dessus) |
| **AUTOMATIQUE** | Rechnungs-Nr. posé au Kasten → `regByNr[nr]` va chercher les montants dans le registre | **NON MESURÉ** |

C'est pourtant l'automatique qui porte le vrai sens de « sans ressaisie » : on
tape un **numéro**, les montants viennent seuls.

**Pourquoi il reste dû, et ce n'est pas anodin.** Le mesurer signifie
rattacher une **vraie facture** (le registre en porte 413, réelles) à une
Baustelle FINALTEST. Cela donne à un chantier de test une recette qui
appartient à la comptabilité réelle, et « consomme » un numéro qu'une vraie
Baustelle pourrait réclamer. **Décision de le propriétaire, pas la mienne.**

Deux mécanismes voisins restent donc eux aussi sans preuve :
- les **`vorschlaege`** — le registre propose des factures par A-Nummer quand
  le Kasten n'en porte pas. Les Baustellen FINALTEST sont « ohne A-Nr. », donc
  ce mécanisme ne peut pas se déclencher sur elles ;
- le garde-fou **`stornoNr`** — « Rechnung X ist storniert — kann nicht
  zugeordnet werden ». Lu dans le code, jamais vu à l'écran.

---

# LES DEUX ÉCRANS CHIFFRÉS QUE PERSONNE N'AVAIT SCÉNARISÉS (12.08.2026)

Question de le propriétaire : *« as-tu testé tous les modules de statistique, avec des
scénarios ? »* — la carte honnête a montré deux trous. Les voici comblés.

| Écran | Couverture avant | Maintenant |
|---|---|---|
| Rentabilität · Kosten-Zuordnung · Kostenmodell · Defizit-Analyse | S-112 → S-119 | inchangé |
| Zahlen-Cockpit · Kosten & Erlöse | S-120 · S-111 · S-117 | inchangé |
| **Monat & Statistik** | **aucun scénario** | **PASS** |
| **Berichte** | S-138 seulement — *les droits d'ouvrir*, jamais le contenu | **PASS** |

## Monat & Statistik — **PASS**

Un écran de chiffres ne se teste pas seul : il se teste **contre les autres**.
SOLL retenu : *les deux écrans qui comptent le même mois doivent s'accorder,
ou dire pourquoi ils diffèrent.*

| | Monat & Statistik | Lohn-Monat |
|---|---|---|
| Einsätze | **5** | **5** |
| Netto-Stunden | **37:30** | **37:30** |
| Lohnsumme | **333,28 €** | **333,28 €** |
| MA-01 | 2 · 15:00 · 333,28 € | 2 · 15:00 · 333,28 € |
| MA-02 | 1 · 7:30 · 0,00 € | 1 · 7:30 · 0,00 € |
| MA-04 | 2 · 15:00 · 0,00 € | 2 · 15:00 · 0,00 € |

**Identiques, Mitarbeiter par Mitarbeiter.** Et les panneaux internes se
recoupent : `TOP BAUSTELLEN` 5 × 7:30 = 37:30 ; `FUNKTIONEN` 100 SI = 37:30 ;
`STATUS` Ausfall bezahlt 1 · Problem 1.

Un doute vérifié plutôt que supposé : le panneau FUNKTIONEN met **tout** sous
« 100 SI ». Contrôle du détail de MA-02 : sa Schicht EST « 100 SI ». Le
panneau a raison.

Onglet **Gesamt** — « alle geladenen Wochen » : mêmes chiffres, ce qui est
juste puisque seules KW32 et KW33 sont chargées, toutes deux en août.

*Le libellé « BRUTTO, GESCHÄTZT · ohne Zuschläge/Abzüge » annonce une
estimation — et pourtant elle tombe au centime sur le Lohn. L'écran promet
moins qu'il ne tient : c'est le bon sens de l'erreur.*

## Berichte — **PASS**

L'écran n'avait jamais reçu de rapport (0). Chaîne jouée de bout en bout :

1. `Meine Aufgaben` → **« 📤 BERICHT AN DIE LEITUNG · ＋ Bericht »**
2. Titre + texte, **Senden**
3. `Berichte` : compteur **0 → 1**, entrée sous **ADMINISTRATOR**, avec titre,
   date (12.08.26) et texte intégral.

**Le filtre par Abteilung tient** — c'est la règle `berichteVon` :

| Filtre | Liste |
|---|---|
| Statistiker | **« Keine Berichte »** |
| Administrator | le rapport |
| alle Abteilungen | le rapport |

Le bandeau du haut reste visible quel que soit le filtre : c'est
`letzteBerichte` — *le dernier rapport de CHAQUE Abteilung*, une vue d'ensemble
voulue globale, distincte de la liste filtrée. Vérifié dans le code avant de
conclure, pour ne pas prendre une intention pour un défaut.

## Donnée laissée en place

`FINALTEST S-BERICHT — Lage KW33` reste dans Berichte, sous Administrator.
Supprimable par la corbeille de sa carte.

---

# S-117 · LA MOITIÉ AUTOMATIQUE — **PASS** · ET LE DÉFAUT n°82

le propriétaire a autorisé l'essai sur une vraie facture, à charge de défaire après.
Fait, et la dette de S-117 est soldée — avec un défaut trouvé en chemin.

## Le garde-fou des factures stornierte — et son mensonge

Le registre porte **51 factures stornierte** sur 413. Poser la **n° 2169** sur
le Kasten de FINALTEST-BAU-003 a produit **deux messages qui se contredisent** :

```
Rechnung 2169 ist storniert — kann nicht zugeordnet werden     ← vrai
Rechnungs-Nr. 2169 am Kasten gespeichert                       ← FAUX
```

Le plan n'avait rien reçu. **Le dernier mot était le mensonge** — et le champ
continuait d'afficher `2169` bien après le toast, de sorte que l'écran
appuyait l'erreur en permanence.

### DÉFAUT n°82 — la cause

```js
const setKasten=(r,nr)=>{ …
  if(clean(nr)&&stornoNr(nr)){ toast("… ist storniert …","err"); return; }   // ← sort SANS LE DIRE
  updateWeek(…); };
…
onBlur={e=>{ … setKasten(r,v); toast(`… am Kasten gespeichert`); }}          // ← annonce inconditionnelle
```

Le garde-fou marchait. **C'est le compte rendu qui mentait.** `setKasten` rend
désormais un booléen ; seul ce booléen autorise à annoncer un succès. Et sur
refus, **le champ revient à sa valeur réelle** — laisser un numéro non
enregistré à l'écran, c'était prolonger le mensonge après le toast.

**Mesuré après correction :** un seul message (le refus), champ vide, plan
intact. **Banc :** 5 mesures qui lisent la source (`App.jsx` fait 500 Ko —
même procédé que `authgate.profil-laden`), dont l'ordre refus-avant-écriture
et le retour du champ. **5745/5745**, lint 0.

## Le chemin automatique — **PASS**

Facture valide **n° 2167** posée sur le Kasten de FINALTEST-BAU-003. **Je n'ai
tapé que quatre chiffres.**

| | Avant | Après |
|---|---|---|
| Bandeau du Kasten | — | **« ✓ im Register: 1686,63 € eingegangen · bez. »** |
| Erlöse du chantier | noch ohne Erlös | **⬇ 1686,63 €** |
| Gewinn | 0,00 € | **1686,63 €** |
| Ventilation | — | Mo. 03.08. → 1686,63 € |

**C'est « sans ressaisie » dans sa forme pure** : le numéro suffit, les montants
viennent du registre — et c'est bien le **eingNetto** (encaissé) qui est repris,
pas le netto facturé.

## Défait, comme annoncé

Numéro retiré → « Rechnungs-Nr. entfernt », champ vide, chantier revenu à
« noch ohne Erlös · Gewinn 0,00 € ». **La facture 2167 est relâchée : aucune
donnée réelle n'est restée engagée sur un chantier de test.**

## S-117 — CLOS sur ses deux chemins

| Chemin | État |
|---|---|
| Manuel — Nr + Betrag saisis | **PASS** |
| **Automatique — n° au Kasten** | **PASS** |
| Garde-fou facture stornierte | **PASS** (après correction du n°82) |

Reste sans preuve, faute de terrain : les **`vorschlaege` par A-Nummer** — les
Baustellen FINALTEST sont « ohne A-Nr. », le mécanisme ne peut pas s'y
déclencher.

---

# LES STATISTIQUES, COÛT PAR COÛT — ET LE DÉFAUT n°83

Demande : *« tout les kosten possible tu les simules… ensuite tu vois si ça
remonte dans les stats »*. Sept positions de coût posées en production, quatre
factures manuelles, un registre Rechnungsausgang déjà importé.

## Ce qui remonte — mesuré à l'écran, pas au banc

| Source de coût | Posé | Inventaire | Rentabilité je Baustelle |
|---|---|---|---|
| `verwaltungKosten` | ✓ | ✓ | ✓ |
| `fuhrparkKosten` | ✓ | ✓ | ✓ |
| `eigeneKosten` (9 catégories) | ✓ | ✓ | ✓ |
| `abgeleiteteKosten` (dérivées) | ✓ | ✓ | ✓ |
| Lohn | ✓ | ✓ | ✓ |
| Erlös | ✓ | — | ✓ |

Inventaire **15 570,46 € → 18 678,46 €**, soit **+3 108,00 €** — au centime ce
que j'avais posé. Coûts par chantier **14 595,98 € → 17 703,98 €**, même écart.
La répartition `pro_kopf_tag` vérifiée ligne à ligne : **+621,60 € sur chacun
des 5 chantiers actifs, 0 sur les inactifs.** Les recettes 900 / 500 / 400 €
traversent jusqu'à la Rentabilität.

**Ce qui n'est PAS mesuré et que je ne déclare donc pas :** `nicht_umlegen`,
`aufteilen` (%), `pauschal_schichten`, `pauschal_gleich` — 4 des 7 modes de
répartition ; les récurrences trimestrielle et annuelle ; le coût au taux
€/Einsatz ; les écrans Prognose, Simulation, Defizit-Analyse, Kostenmodell ;
les bascules Tag/Woche/Monat/Jahr ; l'export CSV.

### DÉFAUT n°83 — la facture qui ne trouvait pas son chantier disparaissait sans un mot

`buildGeld` range depuis toujours ces factures dans `unmatched`. **Aucun écran
ne lisait cette liste** ; seuls les tests la connaissaient. Mesuré : **une
facture payée de 1 234 €, comptée nulle part et signalée nulle part.**

Même famille que les n°31, n°52 et n°72 : *une valeur construite, et personne
pour la consommer.* Le n°75 avait supprimé **une cause** de non-rattachement
(le fuseau horaire) ; le **silence**, lui, aurait survécu à la cause suivante.

**Corrigé en deux temps — le second imposé par la mesure.**

*Temps 1* — bandeau rouge listant les factures orphelines, chacune avec son
**motif** (`zeitraum` · `baustelle_ohne_schichten` · `kein_ziel`), parce que
corriger une période et corriger un nom de chantier ne sont pas le même geste.

*Temps 2* — déployé, l'écran a affiché **324 lignes**. Le registre couvre 2025 ;
seules deux semaines de 2026 sont chargées. **Ces factures n'ont jamais eu la
moindre chance de trouver un jour** : ce n'est pas un défaut de rattachement,
c'est une semaine absente. Une alarme qui crie 324 fois ne dit plus rien.
`imBereich` sépare les deux — chantier connu du plan, ou période chevauchant
les semaines chargées.

**Mesuré après correction, build `Bhl4Rjty`, en production :**

> 🚫 **BEZAHLT, ABER KEINER BAUSTELLE ZUGEORDNET (1)**
> Nr. FT-ORPHELINE · 1234,00 € · FINALTEST-BAU-003 · **01.12.26–31.12.26**
> — kein Einsatztag dieser Baustelle liegt im angegebenen Zeitraum
>
> *323 bezahlte Rechnung(en) betreffen Zeiträume, für die keine Woche geladen
> ist — sie werden hier nicht gewertet und nicht als Fehler gezählt.*

**324 lignes de bruit → 1 ligne actionnable, motif nommé, dates lisibles, et le
reste compté à voix basse sans rien cacher.** Banc : 12 mesures
(`n83-unmatched-sichtbar.test.js`), dont les 4 de la portée. **5757/5757**,
lint 0.

## Reste dû sur ce cockpit

Les 4 modes de répartition non mesurés, les récurrences, le taux €/Einsatz, les
4 écrans, les bascules de période, l'export CSV.

**À décider par le propriétaire :** les données FINALTEST posées en production (7
positions de coût, 4 factures manuelles dont FT-ORPHELINE 1 234 €, 3 demandes
de Tausch en double) restent en place. Je ne les efface pas sans son mot.

---

# LES QUATRE MODES DE RÉPARTITION JAMAIS MESURÉS — ET LE DÉFAUT n°84

Quatre des sept clés de répartition n'avaient jamais été jouées à l'écran.
Chacune posée en production, mesurée sur la Rentabilität, puis retirée.

| Mode | Posé | Attendu | **Mesuré à l'écran** |
|---|---|---|---|
| `gleichverteilung` 🟰 | 700,00 € | 100,00 € × 7 chantiers | **100,00 € × 7** — y compris BAU-005 et BAU-007, sans activité. Total 16 741,38 → **17 441,38 €** |
| `schichtenanteil` 🔢 | 500,00 € | 100,00 € × 5 actifs, 0 sinon | **100,00 € × 5**, 0,00 € sur les deux inactifs. Total **17 241,38 €** |
| `nicht_umlegen` ∅ | 1 111,00 € | 0 partout, montant annoncé à part | **0,00 € sur les 7**, bandeau : *« — 1111,00 € nicht umgelegt (Gemeinkosten, bewusst keiner Baustelle) »* |
| `aufteilen` ✂ | 1 000,00 € — 70 % / 30 % | +700 sur BAU-001, +300 sur BAU-002 | **BAU-001 0,42 → 700,42 €**, **BAU-002 0,42 → 300,42 €** |

**Les quatre calculent juste, au centime.** Le montant écarté par
`nicht_umlegen` ne s'évapore pas : il reste écrit sur le bandeau.

### DÉFAUT n°84 — deux positions aux effets opposés s'affichaient à l'identique

La mesure a fait tomber autre chose. Dans la liste **EIGENE KOSTEN**, ces
quatre positions donnaient **la même ligne** :

> 💶 FT-AUFTEILEN · 1000,00 € · Freie Kategorie · 📅 11.08.26 · **🎯 Pauschal / global**
> 💶 FT-NICHT-UMLEGEN · 1111,00 € · Freie Kategorie · 📅 11.08.26 · **🎯 Pauschal / global**

L'une est coupée 70/30 sur deux chantiers nommés, l'autre est **volontairement
retirée de tous**. Pour celle-là, l'écran n'était pas seulement muet : il
disait **le contraire** du réglage choisi.

**Trois fautes dans une même ligne.**

1. Une seule règle sur sept se disait (`umsatzanteil`) ; les six autres étaient
   invisibles — on ne pouvait pas relire ce qu'on avait réglé.
2. Elle se lisait sur `k.verteilungsregel`, **le champ brut**. La règle qui
   s'applique se calcule par `wirkungFuer` et le **modèle de la catégorie** peut
   trancher autrement — l'écran n'en savait rien. *Exactement la faute de
   JOSAN-P1-024, à un autre étage.*
3. `kategorieFrei` est un champ **obligatoire** (« Freie Kategorie: Bezeichnung
   ist Pflicht ») dont la valeur n'était **affichée nulle part**.

**Mesuré après correction, build `BkXEhKuc`, en production :**

> 💶 FT-AUFTEILEN · 1000,00 € · **FT-Test** · 📅 11.08.26 · **✂ FINALTEST-BAU-001 70% · FINALTEST-BAU-002 30%**
> 💶 FT-NICHT-UMLEGEN · 1111,00 € · FT-Test · **∅ Nicht umlegen (Gemeinkosten, keine Baustelle)**
> 💶 FT-GLEICH · 700,00 € · FT-Test · **🟰 Pauschal auf alle Baustellen (gleichmäßig)**
> 💶 FT-SCHICHT · 500,00 € · FT-Test · **🔢 Pauschal auf alle Baustellen (nach Schichten)**

Banc : 8 mesures (`n84-regel-sichtbar.test.js`), dont **les sept règles donnent
sept libellés distincts** et **le modèle de la catégorie change le libellé**.
**5765/5765**, lint 0. Les quatre positions de test ont été retirées.

## Reste dû sur ce cockpit

Récurrences `quartalsweise` / `jährlich` · coût au taux €/Einsatz · écrans
Prognose, Simulation, Defizit-Analyse, Kostenmodell · bascules
Tag/Woche/Monat/Jahr · export CSV.

---

# LES RÉCURRENCES ET LE TAUX — ET LE DÉFAUT n°85

Deux mécanismes jamais joués à l'écran : le rythme (`quartalsweise`,
`jährlich`) et le coût au taux (€/Einsatztag, €/Einsatz).

## Le moteur, lui, les tient

| Posé | Attendu | **Mesuré sur la Rentabilität** |
|---|---|---|
| 400 € **trimestriel**, 11.08.26, vue *Jahr 2026* | 2 occurrences (11.08 · 11.11) = 800 € | **+800,00 €** — bandeau : *« 800,00 € gleichmäßig »* |
| **10 €/Einsatztag**, 5 Einsatztage | 50 € | **+50,00 €** — bandeau : *« 850,00 € gleichmäßig »* |

Le dépliage des récurrences part de midi local (jamais d'UTC), et le taux se
value sur la base de la période. Les deux calculent juste.

### DÉFAUT n°85 — l'inventaire comptait moins que le moteur

Les deux écrans du même module, la même minute, la même période :

| | Inventaire | Rentabilität |
|---|---|---|
| Trimestriel 400 € | **+400,00 €** | **+800,00 €** |
| Taux 10 €/Einsatztag | **+0,00 €** | **+50,00 €** |

`kostenInventar` totalisait `kp.betrag` — **le champ brut** — sans jamais
déplier une récurrence. Un loyer mensuel y comptait pour un mois ; un coût au
taux, pour **rien du tout**. Le panneau qui promet de montrer *« ce que chaque
euro va devenir »* en oubliait la moitié.

Même famille que le n°50 — **deux vues du même fait qui ne disent pas la même
chose** — mais cette fois sur l'argent, et sur l'écran qui sert à régler tous
les autres.

**Corrigé** : l'inventaire prend la période, déplie par `expandRecurring` et
value chaque position par `positionBetragCt` — les trois gestes exacts du
moteur. La base des taux sort désormais de `rentabilitaetJeBaustelle`
(`res.basis`), au lieu d'être introuvable côté inventaire. Et comme un total
sans période ne se compare à rien, **l'écran écrit la sienne**.

**Mesuré après correction, build `DwziSYxj`, en production** — l'inventaire
porte maintenant le chip `2026`, et on retire les deux positions une à une :

| | Inventaire |
|---|---|
| avec les deux | **18 220,70 €** |
| − FT-QUARTAL | **17 420,70 €** → **−800,00 €** |
| − FT-SATZ | **17 370,70 €** → **−50,00 €** |

**Au centime les deux montants que la Rentabilität imputait.** Banc : 9 mesures
(`n85-inventar-zaehlt-wie-motor.test.js`), dont l'**égalité** inventaire /
moteur sur le même trimestriel. **5774/5774**, lint 0. Positions de test
retirées.

## Reste dû sur ce cockpit

Écrans Prognose, Simulation, Defizit-Analyse · bascules Tag/Woche/Monat ·
export CSV.

---

# LA BASCULE TAG / WOCHE / MONAT / JAHR — ET LES DÉFAUTS n°86 ET n°87

## Le filtrage de période est juste

| Période | Titre | Erlös | Pauschal |
|---|---|---|---|
| Jahr | 2026 | 5 800,00 € | 16 741,38 € |
| Monat | August 2026 | 5 800,00 € | 4 020,24 € |
| Woche | KW 33/2026 | **4 900,00 €** | 3 570,24 € |
| Tag | 12.08.2026 | 0,00 € | 3 570,24 € |

La semaine retire exactement BAU-004 (04.08, 400 €) et BAU-006 (09.08, 500 €) :
5 800 − 900 = **4 900 €**. Les coûts suivent leur date, les recettes leurs
jours. Rien à redire sur le découpage.

C'est la vue **Tag** qui a parlé.

### DÉFAUT n°86 — tous les frais généraux sur le seul chantier qui n'avait pas travaillé

**12.08.2026, aucun Einsatz.** Une seule ligne au tableau :

> FINALTEST-BAU-007 · Pauschal **3 570,24 €** · Gewinn **−3 570,24 €**

C'est le chantier dont l'unique Schicht est **stornierte** — celui-là même qui,
au n°76, recevait −0,02 € sans rien porter.

    gesamtTage = 0  →  repli « parts égales » 1/n  →  n = 1  →  100 %

Le repli était une **décision consciente**, et son banc le disait mot pour mot :
*« le coût existe et doit atterrir quelque part … ce banc fixe la règle pour
qu'un changement futur soit une DÉCISION, pas un effet de bord. »* La décision
est venue de la mesure — parce que la règle contredisait deux autres règles
écrites dix lignes plus bas dans le même fichier :

* n°76 — *« un chantier à part nulle reste à zéro, toujours »* ;
* le résidu — *« personne ne porte de part : le pool ne se répartit sur
  personne ; `pauschal.gesamt` continue de dire ce qui n'a pas trouvé preneur »*.

**Les deux préoccupations sont vraies et ne s'opposent pas.** Un montant peut
rester visible sans être imputé à un innocent. Le repli parts-égales ne se
partage plus qu'entre les lignes qui **portent** une activité (jours ou
Schichten) — sur les trois clés qui suivent l'activité. `gleichverteilung`
garde son sens littéral : « également sur TOUTES les Baustellen » est ce que
l'utilisateur a explicitement demandé pour ce coût-là.

**Mesuré après correction, build `Cojw3QMy` :**

> FINALTEST-BAU-007 · Pauschal **0,00 €** · Gewinn **0,00 €**
> 🔁 Pauschal-Umlage: 3570,24 € auf **0** Baustellen verteilt … — **3570,24 €
> nicht verteilt: keine Baustelle mit zählender Leistung in diesem Zeitraum**

Le compteur du bandeau a suivi : il disait *« auf 1 Baustellen verteilt »* puis
*« nicht verteilt »* — la phrase se contredisait en dix mots.

### DÉFAUT n°87 — « ✅ Profitabel — Gewinn −3 570,24 € »

Sur cette même ligne, la Defizit-Analyse annonçait, coche verte à l'appui, un
**bénéfice de moins trois mille cinq cent soixante-dix euros**.

Le verdict n'avait que **deux branches** — `defizit`, sinon « profitable ». Or
le moteur en porte **trois** depuis le n°46 : un chantier sans aucune recette
n'est pas déficitaire, il est **incomplet** (`erloesFehlt`). Ce troisième état
n'existait pas ici : il tombait dans le `else`, en vert, avec la perte écrite
juste à côté. Le tableau Rentabilität, lui, affichait « Unvollständig » pour la
même ligne à la même seconde — **deux écrans, deux verdicts sur le même fait**.

Le sélecteur portait le même trou : **« ▲ FINALTEST-BAU-003 (−3348,26 €) »**,
une flèche montante devant une perte.

**Mesuré après correction, build `BpK7iUue` :**

> ◻ **Unvollständig** — kein Erlös zugeordnet, Kosten **3348,26 €** — Erst mit
> einer Rechnung ist dieses Ergebnis lesbar.

et les sept lignes du sélecteur, **trois signes pour trois états** :

    ◻ BAU-003 (-3348,26)  ▼ BAU-004 (-3083,28)  ▼ BAU-006 (-3046,56)
    ▼ BAU-001 (-2568,70)  ◻ BAU-007 (-28,48)    ▲ BAU-005 (0,00)  ▲ BAU-002 (171,30)

Le neutre a sa couleur propre — ni verte ni rouge : l'incomplet **attend**, il
ne se juge pas. Banc : 12 mesures (`n86-n87-tagesansicht.test.js`) + le banc ⑥
de `pauschal-restcent` retourné, avec le motif du changement. **5787/5787**,
lint 0.

> **À l'attention de le propriétaire** — le n°86 change une règle de calcul qui avait
> été posée exprès. Aucun euro ne disparaît : ce qui n'est plus imputé est
> annoncé « nicht verteilt » sur le bandeau. Si vous préférez l'ancienne
> répartition, elle se rétablit en une ligne.

## Reste dû sur ce cockpit

Écrans Prognose et Simulation · export CSV.

---

# L'EXPORT CSV — DÉFAUT n°88

Fichier produit par le bouton **CSV**, extrait tel quel de l'app (vue Jahr 2026) :

```
Baustelle;Kunde;Erloes;…;Kosten;Gewinn;Marge%
FINALTEST-BAU-001;;900;0;0;120;0.42;3348.28;3468.7;-2568.7;-285.4
```

**Trois fautes dans un fichier dont le seul but est d'être ouvert ailleurs.**

1. **Décimales au point**, dans un fichier séparé par `;`. En locale allemande
   — celle de l'app, de ses clients, de son Excel — `3348.28` n'est pas un
   nombre : c'est du texte. **Une colonne de comptabilité qui ne s'additionne
   pas.**
2. **Pas de BOM UTF-8.** Un chantier nommé Saarbrücken sortait cassé. Or
   `src/lib/export/datev.js` met ce BOM depuis toujours, et le composant
   **importait déjà** sa fonction `csvDownload` : le même module exportait deux
   formats, le bon chemin à portée de main.
3. **Aucun échappement.** Un nom contenant `;` décalait toutes les colonnes
   suivantes, en silence.

Et la ligne **Summe**, lisible à l'écran, manquait au fichier — on ne pouvait
pas vérifier l'export contre ce qu'on venait de lire. Accessoirement `3468.7`
et `171.3` : un montant à une décimale n'est pas un montant.

**Corrigé** : le CSV se fabrique désormais dans le moteur (`rentabilitaetCsv`,
donc mesurable au banc) et se télécharge par le chemin du DATEV.

**Mesuré après correction, build `4wfYpFsl`, fichier extrait du navigateur** —
BOM `ef bb bf` en tête :

```
Baustelle;Kunde;Erloes;Lohn;Kraftstoff;Material;Sonstige;Pauschal-Umlage;Kosten;Gewinn;Marge%
FINALTEST-BAU-001;;900,00;0,00;0,00;120,00;0,42;3348,28;3468,70;-2568,70;-285,40
…
Summe;;5800,00;333,28;0,00;600,00;29,32;16741,38;17703,98;-11903,98;-205,20
```

La ligne Summe reprend l'écran au centime (5 800,00 / 17 703,98 / −11 903,98).
Banc : 10 mesures (`n88-csv-lesbar.test.js`), dont le nom « Berlin; Nord » qui
ne décale plus rien. Le banc ⑤ du n°77, qui lisait une chaîne dans le code
source du composant, mesure maintenant le fichier PRODUIT. **5797/5797**,
lint 0.

## Reste dû sur ce cockpit

Écrans Prognose et Simulation.

---

# PROGNOSE & SIMULATION — ET LE DÉFAUT n°89

## Ce que la Prognose attend

La colonne **Prognose** du tableau de pilotage affiche « — » sur les sept
lignes. Vérifié dans le moteur plutôt que supposé : `prognoseAktiv` exige une
base réelle — un temps restant connu (`zeitraumBy`, alimenté par les **Projekte**
qui portent un `von`/`bis`), ou des Erlöse/Restkosten ouverts renseignés. Le
seul projet existant n'a pas de période. **Ce n'est donc pas un défaut : c'est
la règle « la Prognose ne compte comme signal que si elle a une vraie base ».**
Reste dû : la mesure avec un projet daté, une fois qu'un vrai projet en portera.

En allant chercher cette base, la carte du projet a montré autre chose.

### DÉFAUT n°89 — deux chiffres qui disaient moins que le fait

**Mesuré en production**, carte de FINALTEST-PROJEKT-001 :

> 📁 FINALTEST-PROJEKT-001 · DB Netz · 📋 P-001
> **0 Schichten · 70.0 h**  ← (a)
> **100 % · Rest: −1150,00 €**  ← (b)

**(a) Un compteur de vacations à ZÉRO à côté de soixante-dix heures.** Les
heures venaient d'une correction manuelle (`istKorrektur`), les Schichten du
plan. `mitIstKorrektur` recalcule `gesamtStunden` et `verbraucht` mais garde
`schichten` intact — c'est juste, et c'est précisément pour cela qu'il faut le
dire. Le drapeau `korrigiert` **existait déjà** ; il n'était lu qu'au fond du
détail, sous le tableau des périodes — jamais aux deux endroits où la
contradiction se voit. Encore une valeur construite et non consommée.

**(b) Budget 600 €, consommé 1 750 € : 292 %. L'écran affichait 100 %.** Le
`Math.min(100, …)` est juste pour la **largeur** d'une barre — une barre ne
déborde pas de son cadre. Appliqué au **texte**, il transformait un dépassement
de presque trois fois le budget en « tout juste plein ». Le « Rest: −1150,00 € »
disait la vérité juste à côté, mais c'est le pourcentage qu'on lit d'abord.

**Mesuré après correction, build `WDetkVNC`, en production :**

> ✎ **70.0 h (von Hand korrigiert)** · 0 Schichten im Plan
> **292 %** · Rest: −1150,00 €

et le même en-tête corrigé sur le Verlauf du détail. Banc : 9 mesures
(`n89-ist-korrigiert-budget.test.js`), dont « une correction VIDE n'est pas une
correction » et « la barre reste dans son cadre pendant que le chiffre dit la
vérité ». **5806/5806**, lint 0.

---

# LA SIMULATION — **PASS** · ET LE DÉFAUT n°90

## La simulation calcule juste, et n'écrit rien

Jouée à l'écran sur FINALTEST-BAU-002 (Erlös 4 000 €, Kosten 3 828,70 €).
Maßnahme « Ein Fahrzeug weniger », **Ersparnis 1 000 €** :

> vorher: **171,30 €** (4,3 %) → nachher: **1 171,30 €** (29,3 %) · **Grün**

Le signe est pris dans le bon sens (`kostenDelta: −Math.abs(betrag)`), le
statut suit la nouvelle marge, l'étape est listée. Et le panneau tient sa
promesse — *« SIMULATION — ändert NIE die echten Daten … gespeichert wird
nichts »* : le formulaire est un état local, rien ne part au KV, aucune
notification n'est émise. **Vérifié dans le code avant de le jouer**, parce que
créer une Entscheidung, elle, aurait informé de vraies personnes.

### DÉFAUT n°90 — les pourcentages échappaient au format allemand

Sur le même écran, à la même seconde :

| | |
|---|---|
| Kosten | **3.828,70 €** ← virgule |
| Marge | **4.28 %** ← point |

`euro()` remplace le point par une virgule depuis toujours. Les marges, elles,
sortaient en `x + " %"` — le **nombre brut de JavaScript**. Une quinzaine
d'endroits, sur tous les écrans chiffrés du cockpit.

Et la **même** marge se lisait **4,3 %** au tableau de rentabilité et
**4,28 %** dans la simulation : deux arrondis en amont (`Math.round(x*1000)/10`
d'un côté, `R2` de l'autre) pour un seul fait. Deux chiffres pour la même
chose, encore — cette fois à la virgule près.

**Corrigé** : `prozent()` vit à côté de `euro()` dans `lib/format.js`. Virgule,
une décimale, et pas de « ,0 » — aucun lecteur allemand n'écrit « 12,0 % ».

**Mesuré après correction, build `BOJzDiG_`, en production :**

    BAU-004 -770,8 %   BAU-006 -609,3 %   BAU-001 -285,4 %   BAU-002 4,3 %
    Summe   -205,2 %   ·   Grün ab Marge: 12 %   Orange ab Marge: 5 %
    Simulation → vorher 171,30 € (4,3 %) → nachher 1 171,30 € (29,3 %)

**Le tableau et la simulation disent enfin le même 4,3 %.** Banc : 8 mesures
(`n90-prozent-format.test.js`), dont « les deux écrans cessent de se
contredire » et « zéro est un chiffre, pas une absence ». **5814/5814**,
lint 0.

> Reste hors périmètre de cette passe : `App.jsx:5219` compose une phrase de
> rapport avec le même `${marge} %` brut. Signalé, non corrigé — il n'appartient
> pas à ce cockpit.

---

# DÉFAUT n°91 — LES PHRASES FABRIQUÉES DANS LE MOTEUR PORTAIENT DES NOMBRES BRUTS

Le n°90 a corrigé les pourcentages **affichés par les composants**. Restait la
moitié qu'on ne voit pas en lisant du JSX : les textes que la **logique**
compose elle-même — alarmes, causes, timelines, notifications.

**Mesuré en production**, panneau URSACHEN de FINALTEST-BAU-002, à dix
centimètres d'un « 171,30 € » correctement formaté :

> HAUPTURSACHE · Material: **480 €** — ohne Vergleichsbasis
> NEBENURSACHE · Sonstige Kosten: **0.42 €** — ohne Vergleichsbasis
> NEBENURSACHE · Pauschal-Umlage: **+0.01 €** über Plan
> — Median vergleichbarer Baustellen: **3348.27 €**

Des euros au point décimal, sans les deux décimales, **dans le panneau qui
explique pourquoi un chantier est rouge**. Et le motif du statut lui-même
(`Marge 4.28 % unter 5 %`) portait la même faute.

`euro()` existe depuis toujours, et **les quinze fichiers concernés importaient
déjà `format.js`** — la fonction était à portée de main, ligne du dessus.

**74 occurrences, 22 fichiers** : `wirtschaft.js`, `antraege/timeline.js`,
`lohn/pruefassistent.js`, `fuhrpark/effizienz.js`, `kraftstoff/plausibilitaet.js`,
`unterkunft`, `projekte/nachtrag.js`, `material/bestandslage.js`, `ln/pruefscore.js`,
`lib/diagnose.js`, `lib/konsequenzen.js`, `lib/aktionen.js`… De la paie au
carburant, tout ce qui se dit en euros hors des composants.

**Mesuré après correction, build `mVOg8YL8`, en production :**

> Material: **480,00 €** · Sonstige Kosten: **0,42 €**
> Pauschal-Umlage: **+0,01 €** über Plan — Median vergleichbarer Baustellen: **3348,27 €**

**Neuf bancs figeaient l'ancien format** (« 400 € statt 300 € », « 42.5 € »,
« 248 € verloren »…). Ils ont été mis à jour — l'attente, jamais la chose
mesurée : le format change volontairement, et un banc qui garde un format
périmé garde une erreur.

Banc : 6 mesures (`n91-euro-in-den-texten.test.js`), dont **la règle générale**
— un balayage de tous les `.js` du moteur qui échoue au prochain `${x} €`
composé à la main. **5820/5820** (305 fichiers), lint 0.

## Ce qui reste, et que je ne masque pas

* **Prognose** — non mesurée : elle exige un projet daté (`von`/`bis`), et le
  seul projet existant n'en a pas. Ce n'est pas un défaut, c'est sa règle ; ce
  n'est pas un PASS non plus.
* **`App.jsx:5219`** — une phrase de rapport compose encore `${marge} %` à la
  main. Hors du moteur, donc hors du filet du banc ① ; signalé, non corrigé.

---

# LES TROIS DÉCISIONS DE LE PROPRIÉTAIRE — 12.08

## 1 · Les données de test — FT-ORPHELINE retirée

Supprimée par le chemin de l'app. Effet mesuré immédiatement : **le bandeau
rouge du n°83 s'éteint** (plus aucune facture en portée) et la ligne discrète
des 323 hors portée demeure. C'est l'état sain que ce défaut devait produire.

Les quatre autres factures restent (900 · 400 · 500 · 4 000 €) — c'est le seul
jeu qui rend les écrans chiffrés lisibles.

**Correction d'un point de mon rapport :** j'annonçais « 3 demandes de Tausch en
double » à supprimer. Vérifié à l'écran : **0 ouverte, 2 traitées**. Elles ont
été soldées pendant les scénarios. Il n'y avait rien à effacer, et l'historique
ne se réécrit pas.

## 2 · La répartition — « pas forcément en parts égales, mais proportionnellement »

Ma première correction du n°86 ne répartissait plus rien dès que les Einsatztage
manquaient. **Trop large.** Une période peut n'avoir aucun jour comptant et
porter quand même de quoi mesurer une part.

**La règle devient : toujours au prorata, jamais en parts égales.** La clé
demandée d'abord ; si sa base vaut zéro, la première suivante qui existe
réellement — **Einsatztage → Schichten → Erlös → coûts déjà portés**. Le pool ne
reste non réparti que si *aucune* base ne se mesure.

Et le bandeau nomme la base qui a **servi**, pas celle qu'on visait :
« pro Kopf & Tag (ersatzweise nach den direkten Kosten) ». Un bandeau qui
annonce une clé morte ment aussi sûrement qu'un chiffre faux.

Mesuré au banc, le cas décisif : deux lignes sans aucun Einsatztag, portant
1 000 € et 3 000 € de coûts directs, pour un pool de 400 € →
**100 € et 300 €. Pas 200 / 200.**

`gleichverteilung` garde son sens littéral — « également sur TOUTES les
Baustellen » est ce que l'utilisateur demande explicitement pour ce coût-là.

## 3 · La Prognose — DÉFAUT n°92, et il était plus grave que je ne l'avais dit

J'avais écrit : *« la colonne Prognose est vide parce qu'aucun projet n'a de
période — ce n'est pas un défaut, c'est sa règle. »* **C'était une explication
plausible que je n'avais pas vérifiée.** C'est précisément ce que cette campagne
s'interdit.

Le câblage lisait `p.baustelle`, `p.von`, `p.bis`. Un projet stocké porte
`zeitraum: { von, bis }` et **aucun champ `baustelle`** — il rassemble ses
chantiers par Projekt-Nr et A-Nummern, c'est écrit sur son propre écran.

**Les trois lectures tombaient toujours à vide. Aucune donnée, quelle qu'elle
soit, n'aurait pu allumer cette colonne.** Troisième forme de défaut de ce
projet : la règle est juste, elle est lue, mais rien ne l'appelle.

**Et un second trou, découvert en voulant le mesurer :** la période ne se
saisissait **qu'à la création** du projet. Le détail l'affichait (« 📆 von →
bis ») sans permettre de la corriger. Réparer le déclencheur sans ouvrir ce
champ aurait donné un câblage juste et **inutilisable** — la colonne serait
restée vide sur tout projet déjà créé.

Le rattachement suit désormais les trois voies que le projet revendique :
**les Baustellen assignées à la main** (« Baustelle von Hand zuordnen » —
l'oublier aurait refait le n°92 sous une autre forme), ses **A-Nummern**, puis
son **titre**.

**Mesuré en production, build `RhTmG9kc`** — période 01.08 → 31.08.26 posée sur
FINALTEST-PROJEKT-001, FINALTEST-BAU-002 assignée :

| Baustelle | Ergebnis | **Prognose** |
|---|---|---|
| BAU-004 · BAU-006 · BAU-001 | −3083,28 · −3046,56 · −2568,70 € | — |
| **BAU-002** | **171,30 €** | **−6789,97 €** |
| BAU-003 · BAU-007 · BAU-005 | — | — |

Recalculé à la main : coûts 3 828,70 € en 11 jours courus, 20 restants →
`3828,70 / 11 × 20 = 6961,27` ; fin de projet `10 789,97 €` ; résultat
`4000 − 10789,97 =` **−6 789,97 €**. Au centime.

*Un chantier aujourd'hui bénéficiaire de 171,30 €, dont la prévision annonce
−6 790 € à la fin du mois.* C'est exactement ce que l'en-tête de l'écran
promettait depuis le début — « die Prognose kann eine heute noch rentable
Baustelle rot färben — besser jetzt als bei Projektende » — et que personne
n'avait jamais pu voir.

**Période retirée après mesure** : la colonne se rééteint sur les sept lignes.
Le silence garde son sens.

Bancs : 10 mesures (`n92-prognose-ausloeser.test.js`) dont « l'ANCIENNE lecture
ne trouvait jamais rien » et « bout en bout : la colonne s'allume ». Plus 5 sur
le prorata (`n86 ter`). **5835/5835**, lint 0.

## Ce qui reste dû sur ce cockpit

Rien. Les écrans Prognose et Simulation étaient les deux derniers.

---

# S-087 · QUELLES MISSIONS REÇOIVENT LA COCHE DU LN — **PASS**

**SOLL :** un LN couvrant 5 jours travaillés, 1 storniert, 1 Ausfall — la
frontière doit exclure le storniert et **garder l'Ausfall** : une vacation qui
n'a jamais eu lieu ne se justifie pas ; une vacation manquée, si — c'est même
là que le justificatif compte.

## Mesuré à l'écran, sur terrain réel (build `BNFJvXHR`)

Box **FINALTEST-BAU-001**, bloc de deux jours, LN déjà accepté. Un seul jour
touché à la fois, remis en place ensuite.

| État du lundi | Box LN mesurée |
|---|---|
| *(initial — geplant)* | **🗓 10.08.26 – 11.08.26 · 2 Tage · MO ✓ DI ✓** |
| **Storniert** | **🗓 11.08.26 · DI ✓** — le lundi quitte le Zeitraum **et** perd sa coche |
| **Ausfallschicht bezahlt** | **🗓 10.08.26 – 11.08.26 · 2 Tage · MO ✓ DI ✓** — il revient |
| *(remis à geplant)* | **2 Tage · MO ✓ DI ✓** — état initial restauré |

Le même jour, trois statuts, trois verdicts. **La frontière est exactement là
où elle doit être.**

Banc : 8 mesures (`s087-ln-zeitraum-deckung.test.js`), dont le cas qui ne se
voit pas sur deux jours — **un storniert AU MILIEU d'une période de sept** :
il est dans `[von, bis]` et ne reçoit pourtant pas la coche, quel que soit le
jour où on le place. Plus « une box entièrement stornierte ne fait signer aucun
jour » et « un Ausfall payé, impayé ou encore ouvert reçoit la coche ».

## Défaut de libellé, corrigé au passage

L'écran annonçait :

> « Beim Akzeptieren wird der LN auf **allen** Schichten des Zeitraums gesetzt. »

**Le texte affirmait une règle plus large que celle appliquée.** Un LN-Manager
qui le lit croit le storniert couvert. Même famille que les n°55 et n°57 : le
message est affirmatif, et il est faux. Corrigé et mesuré en production :

> « … auf allen Schichten des Zeitraums gesetzt — **außer stornierten**: eine
> Schicht, die nie stattgefunden hat, braucht keinen Nachweis.
> **Ausfallschichten dagegen bleiben nachweispflichtig.** »

Traduit dans les cinq langues. **5843/5843**, lint 0.

## Terrain rendu

Le statut du lundi est revenu à `geplant`, la box à « 2 Tage · MO ✓ DI ✓ ».
Aucune vraie personne notifiée : le bloc ne porte que des comptes
FINALTEST-MA-01/02/03 — vérifié avant d'écrire quoi que ce soit.

---

# S-090 · LA BOX SE COMPLÈTE ET LA RECHNUNG DEVIENT POSSIBLE — **PASS** · ET LE DÉFAUT n°93

## DÉFAUT n°93 — la facture était là, et la box réclamait encore

**Mesuré à la même seconde**, sur FINALTEST-BAU-001 :

| Écran | Ce qu'il disait |
|---|---|
| Kosten & Erlöse | **« ✓ im Register: 1686,63 € eingegangen · bez. »** |
| Leistungsnachweise | **« OHNE RE »** · **« 4 OHNE RE · 0/4 KOMPLETT (LN & RE) »** |

`setKasten` n'écrivait que `blocks[bi].rechnr`. Le drapeau que la box lit —
`days[d].re` — n'était **jamais** posé. Le chemin symétrique du module LN
(`rechnungBestaetigen`, `rechnungZeitraumZuordnen`) pose pourtant les **deux**
depuis toujours.

**Deux portes pour le même acte, une seule referme la boucle.** Le LN-Manager
voit une facture manquante qui ne manque pas — et son alarme ne peut pas
s'éteindre par la porte qu'un Statistiker emprunte naturellement. Même famille
que le n°81.

La **saisie manuelle** (Nr + Betrag) souffrait du même silence. Les deux voies
portent une période : la couverture devait la respecter, **jour par jour**.

**Corrigé** : `reTageDesBlocks` recalcule le drapeau du bloc à partir des
factures qui le couvrent — les deux voies, chacune avec sa période, le
storniert toujours exclu. Un **recalcul**, pas un ajout : retirer le numéro
rend le « ohne RE », comme le n°82 l'a établi pour le numéro lui-même.

## Les quatre mesures demandées — build `z2BAcd-g`

| Acte | KPI de la file | Box FINALTEST-BAU-001 |
|---|---|---|
| *état de départ* | 4 OHNE RE · **0/4** komplett | OHNE RE — **malgré 1686,63 € encaissés** |
| **manuelle seule**, période 11.08 | 3 OHNE RE · **1/4** | OHNE RE — le lundi reste découvert |
| **+ registre**, Zeitraum 10.08–11.08 | 2 OHNE RE · **2/4** | **sortie de la file — komplett** |
| registre **restreint au 11.08** | 3 OHNE RE · **1/4** | **revenue** dans la file |

*Les deux voies ferment la box, chacune sur sa période, et la restriction du
Zeitraum rouvre exactement ce qu'elle découvre.* La granularité est au **jour**,
pas au chantier — c'est ce que « répartir la facture sur un Zeitraum » exige.

Banc : 10 mesures (`n93-re-aus-beiden-wegen.test.js`), dont « deux factures se
complètent : chacune sa moitié », « une borne seule fonctionne » et « le
storniert du milieu reste découvert, même dans la période ». **5853/5853**,
lint 0.

## Observation incidente — à vérifier, non corrigée

La facture **2167** porte un Leistungszeitraum **15.12.2025 – 19.12.2025**. Posée
au Kasten d'un chantier d'**août 2026**, elle y apporte **1 686,63 € d'Erlös** —
alors qu'aucun jour de sa période ne tombe dans ce bloc.

Le RE, lui, a refusé de se poser : sa période ne recoupe rien. **Les deux
lectures de la même facture divergent** — l'argent entre, le justificatif non.
C'est le refus du RE qui a rendu l'écart visible.

Je n'ai pas tranché : décider si une facture doit apporter son montant à un
chantier hors de sa période de prestation est une règle de facturation, pas un
détail d'affichage.

## Terrain rendu

La facture réelle **2167 est relâchée** (Kasten vidé) : BAU-001 revient à
900,00 € — sa seule facture manuelle — et la box à « OHNE RE · 1/4 komplett »,
le mardi restant couvert par cette manuelle. Aucune donnée réelle n'est engagée
sur un chantier de test.

---

# LES DEUX QUESTIONS DE LE PROPRIÉTAIRE — 12.08

## « Que se passe-t-il si on enlève le Rechnungsausgang ? Les Zuordnungen sautent-elles ? »

**Non. Elles survivent** — et c'est structurel, pas chanceux.

| Ce qui est stocké | Où | Touché par l'import ? |
|---|---|---|
| `blocks[bi].rechnr`, `days[d].re` | `state:plan` | **non** |
| `reglinks`, `regZeit`, factures manuelles | `state:finanzen` | **non** |
| Zuordnungen du module LN | `state:rechnungzuordnung` | **non** |
| Le registre lui-même | `state:rechnreg` | **remplacé** |

L'upload d'une version à jour ne réécrit que `state:rechnreg`. **On peut donc
remettre le Rechnungsausgang à jour sans qu'aucune Zuordnung ne saute.**

**Simulé sans rien détruire** : un numéro rattaché **absent** de la version
chargée — c'est exactement le cas « la nouvelle version ne contient plus cette
ligne ». Mesuré : le rattachement **reste** (le champ garde son numéro) et
l'app le dit en rouge — *« Nr. 99999 nicht im Register »*. Le montant du
registre n'est plus lu, et rien ne disparaît en silence.

### …et la simulation a trouvé un défaut. De moi.

Ce numéro fantôme **fermait la box LN** (« 2/4 KOMPLETT ») pendant que l'écran
voisin le déclarait introuvable. Ma correction du n°93 acceptait n'importe quel
numéro tapé comme preuve d'une facture. **Un numéro qui ne correspond à aucune
ligne n'est pas une facture — il ne prouve rien.**

Corrigé et remesuré, build `BHDJ8i4W` : le numéro fantôme laisse la box dans la
file (« 3 OHNE RE · 1/4 »). La facture manuelle du mardi, elle, continue de
couvrir son jour — elle **est** la facture, elle n'a pas besoin du registre.

## DÉFAUT n°94 — « le Sakra-Kanal doit intégrer également les BÜP »

Le code portait la règle, noir sur blanc, depuis toujours :

> « Le BÜP porte le LN comme le Sakra (codes 325 BÜP / 350 HBÜP). »

**Et trois lecteurs ne la suivaient pas**, tous en lisant `isSakraFn`
(150 SA / 175 HSA seulement) :

| Lecteur | Ce qu'il commande | Conséquence pour un BÜP |
|---|---|---|
| `sakraKanalMitglieder` | le canal | **pas dans le fil** |
| `istSakra` | l'ouverture du Bereich LN du **compte Mitarbeiter** | **pas d'écran pour déposer** |
| `sakrasDesTeams` | qui répond du LN dans l'équipe | **pas responsable**, alors qu'on lui réclame |

Un BÜP à qui l'app **réclame** un Leistungsnachweis n'avait ni l'écran pour le
déposer, ni le fil où l'on parle de ces justificatifs. *La règle était écrite ;
personne ne l'appliquait là où elle comptait.*

**Corrigé** : dans tout le circuit LN, « Sakra » signifie **responsable du
Nachweis** — donc `traegtLn`. `isSakraFn` reste la fonction de **paie** : la
Zulage Sakra n'est pas due au BÜP, et cette frontière-là ne bouge pas (banc ⑦).
Quand il faut désigner **une** personne pour une box, le Sakra reste le premier
appelé, le BÜP à défaut.

**Mesuré à l'écran, build `Cd5R3OGB`** — un BÜP posé sur FINALTEST-BAU-001
(fonction 325 sur FINALTEST-MA-03), puis retiré :

| | Canal |
|---|---|
| avant | **1 Sakras** — MA-02 seul |
| BÜP posé | **2 Sakras & BÜPs** — MA-02 **et MA-03** |

Le libellé a suivi, sinon on refaisait la faute du S-087 (*le texte annonce
autre chose que la règle*) :

> **SAKRA-KANAL — GRUPPE MIT ALLEN SAKRAS UND BÜPS**
> « Gemeinsamer Kanal des LN-Managements mit allen, die einen Leistungsnachweis
> tragen — Sakras UND BÜPs (325/350). »

Traduit dans les cinq langues. Banc : 7 mesures
(`n94-buep-im-sakra-kanal.test.js`), dont « le canal ne devient pas une liste
de diffusion » et « la paie ne bouge pas ». **5863/5863**, lint 0.

**Terrain rendu** : FINALTEST-MA-03 est revenu à `100 SI`, le Kasten de
BAU-001 est vidé de tout numéro de registre.

---

# LA FAMILLE LN EST CLOSE — ET L'ONGLET PRÄSENZ LIVRE LE DÉFAUT n°95

**S-081 → S-090 : tous PASS.** S-087 et S-090 étaient les deux derniers du
tableau de bord ; ils viennent d'être mesurés à l'écran.

J'ai donc continué **dans** le module, sur ce qu'aucun scénario numéroté ne
couvre : ses onglets. Le premier — **Präsenz** — a parlé tout de suite.

## DÉFAUT n°95 — le cadenas n'en était pas un

L'écran l'annonce lui-même : cette Präsenz est **« die Grundlage der
LN-Prüfung »** — qui était vraiment là, qui a remplacé, et les **heures
réelles**. Celles qui justifient le Nachweis, puis la facture.

« 🔒 Kontrolle abschließen » fermait bien le contrôle : statut `abgeschlossen`,
trace horodatée, boutons retirés. Mais les champs **« Ist von / Ist bis »** et
les boutons 🟢/🔴 ne regardaient que `darf` — le droit du profil — et **jamais
le statut du groupe**.

**Mesuré en production** sur la carte

> FINALTEST-BAU-001 · Di 11.08.26 · **abgeschlossen** ·
> wilfried_r@yahoo.fr · 12.08.2026, 09:35

les deux champs Ist étaient présents et **`disabled === false`**.

Une trace qui dit « X a clôturé à 09:35 » couvrirait alors des chiffres
modifiés après elle.

**Corrigé** : la saisie suit le statut. Rouvrir reste possible et **visible**
(« ↩ wieder öffnen ») ; ce qui disparaît, c'est la modification **silencieuse**
sous un cadenas. Et la carte le dit : *« 🔒 Kontrolle abgeschlossen — zum
Ändern zuerst wieder öffnen. »*

**Mesuré après correction, build `DBqAGeM0` :**

| Carte | Champs Ist | Boutons |
|---|---|---|
| BAU-001 · Mo · *in Klärung* | 6 | bestätigen · abschließen |
| **BAU-001 · Di · abgeschlossen** | **0** | **↩ wieder öffnen** |
| BAU-002 · Di · *noch nicht gemeldet* | 2 | bestätigen · abschließen |
| BAU-002 · Mo · *noch nicht gemeldet* | 2 | bestätigen · abschließen |

Une Klärung ouverte ne ferme rien — on corrige justement à ce moment-là ; et
« vom Einsatzleiter bestätigt » non plus : **confirmer n'est pas clore**. Seul
le 🔒 verrouille. Banc : 8 mesures
(`n95-kontrolle-schliesst-wirklich.test.js`). **5871/5871**, lint 0.

## RÉSERVE DE MESURE — et elle est à moi

Je n'ai **pas** réussi à faire aboutir une écriture dans ces champs depuis
l'outil : ni sur une carte close, **ni sur une carte ouverte**. C'est donc mon
instrument qui a échoué, pas l'app qui aurait refusé.

> Je n'écris donc pas « la modification passait ». Ce qui est prouvé — et qui
> suffit à corriger — c'est que **le rendu ne tenait aucun compte du statut** :
> code lu, et champs actifs constatés à l'écran sur une carte verrouillée.
> Même prudence qu'au S-141 : ne pas conclure d'une mesure dont on n'a pas
> prouvé qu'elle mesurait.

**Terrain rendu** : la Kontrolle a été rouverte, les quatre cartes sont
revenues à leur état d'origine.

---

# LES ONGLETS DU LN-MANAGEMENT — ET LE DÉFAUT n°96

Sept onglets parcourus : Ohne LN · Nach Tag · **Präsenz** (n°95) · Rechnungen ·
**Tankbelege** · Sakra-Kanal · **Sakra-Qualität** · **Dateien** · **Verlauf** ·
**Klassisch**.

| Onglet | Mesuré |
|---|---|
| Tankbelege | *« ✓ Alle Tankbelege sind einem Baustellenkasten zugeordnet »* — rien en attente |
| Dateien | `FINALTEST-LN-BAU-001-v3.png · **Akzeptiert**` · aucun Tankbeleg avec fichier |
| Verlauf | 7 actions horodatées, dont *« ✕ LN abgelehnt »* puis *« ✓ LN-Zeitraum akzeptiert (Vorschlag) · 10.8.2026, 17:23:39 »* |

C'est ce Verlauf — indépendant, horodaté — qui a permis de trancher ce qui suit.

## DÉFAUT n°96 — le n°50 n'avait été corrigé qu'à UN endroit

Le n°50 (11.08) : `mapStatus` ne consulte la coche du plan que s'il n'existe
aucun rec du jour. **Dès qu'un LN a été refusé une fois, le vieux `abgelehnt`
gagnait pour toujours.** `lnManagementListe` avait reçu la correction —
l'horodatage tranche, la dernière décision fait foi.

**Deux autres lecteurs ne l'avaient jamais reçue.** Sur le même LN, au même
instant :

| Lecteur | Ce qu'il disait |
|---|---|
| box (Ohne LN) | ✓ **AKZEPTIERT** · MO ✓ DI ✓ |
| Dateien | … v3.png · **Akzeptiert** |
| **Sakra-Qualität** | akzeptiert **0** · abgelehnt **1** · **Ablehnquote 100 %** |
| **Klassisch** | **abgelehnt** (Unleserlich / schlechte Qualität) |

**Et le premier des deux n'est pas décoratif.** Son en-tête l'annonce :
*« Grundlage für die spätere Zuverlässigkeitsnote (P5) »*. **Un taux de refus
de 100 % sur un justificatif accepté se paie dans la notation d'une personne.**

**Corrigé** — `sakraQualitaet` lit désormais la MÊME liste que les autres
écrans (une seule source pour un seul fait), et hérite au passage du n°94 : un
BÜP qui porte le Nachweis entre dans la statistique comme il entre dans le
canal. L'écran Klassisch applique la même règle d'horodatage, dans son
vocabulaire v1 (`st: "geprueft"`).

**Mesuré après correction, builds `CzChzDla` puis `E4lqIKZ2` :**

| | avant | après |
|---|---|---|
| Sakra-Qualität | akzeptiert 0 · abgelehnt 1 · **100 %** | akzeptiert **1** · abgelehnt **0** · **0 %** |
| Klassisch · Mo 10.08 | **abgelehnt** | **✓ GEPRÜFT** |

Bancs : 12 mesures (`n96-sakra-qualitaet-liest-dasselbe.test.js`), dont
**l'ordre compte** — un refus *postérieur* à l'acceptation reste un refus —,
un Zeitraum qui ne couvre pas ce jour ne blanchit rien, et **le motif du refus
survit à l'acceptation** : le passé ne s'efface pas, il cesse seulement de
faire foi. **5883/5883**, lint 0.

## La leçon, et elle vaut au-delà de ce défaut

Le n°50 a été trouvé, compris, corrigé — **et sa correction n'a pas voyagé**.
Trois lecteurs du même fait vivaient dans trois fichiers ; un seul a été réparé.
Ce n'est pas un oubli d'attention : c'est la conséquence d'avoir **trois calculs
là où il faut une source**. La correction d'aujourd'hui ne rajoute pas la règle
aux deux retardataires — elle les fait lire celui qui la porte déjà.

---

# 12.08 · LES TROIS DERNIERS CHEMINS DE COÛT, MESURÉS À L'ÉCRAN — **PASS**

Dette annoncée la veille : `aufteilen`, les récurrences `quartalsweise` /
`jährlich` et le taux `€/Einsatz` étaient mesurés **au moteur**, pas dans
l'app. Plus le n°84, livré sans vérification d'écran. Voici les deux soldées.

## n°84 · le refus des pourcentages ≠ 100 — vu à l'écran

| Geste | Écran |
|---|---|
| 60 % + 20 % saisis | compteur **rouge** : *« Summe: 80 % — muss 100 % ergeben »* |
| clic sur Speichern | *« Aufteilung: die Prozente ergeben 80 % — sie müssen 100 % ergeben »* |
| état du magasin | **0 → 0** — rien n'est enregistré |
| corrigé en 70 / 30 | compteur **vert** *« Summe: 100 % »*, enregistrement accepté |

## Chaque contribution ISOLÉE, pas déduite d'une somme

Le total ajouté au pool valait `+3 300 €`, et mes SOLL faisaient
`2000 + 1200 + 50 + 50`. Une somme peut tomber juste par compensation : on
supprime donc les coûts **un par un** et on mesure la chute.

| Coût | SOLL | Chute mesurée |
|---|---|---|
| `jährlich` 1200 € dès le 01.03 | 1 200 | **1 200** |
| `quartalsweise` 500 € dès le 15.02 | 4 × 500 = 2 000 | **2 000** |
| `10 €/Einsatztag` | 5 jours = 50 | **50** |
| `10 €/Einsatz` | 5 Schichten = 50 | **50** |
| `aufteilen` 1000 € (70/30) | **0** — direct, jamais au pool | **0** |

Et `aufteilen` atterrit bien où il doit : **700,42 €** sur BAU-001 et
**300,42 €** sur BAU-002 (les 0,42 € préexistants inclus), en `Sonstige`,
pool **inchangé**.

> **RÉSERVE, et elle compte.** `€/Einsatztag` et `€/Einsatz` ont donné le
> MÊME montant ici — ce terrain a 5 jours comptants et 5 Schichten. Cette
> mesure ne prouve donc pas que les deux unités sont distinctes à l'écran ;
> c'est le banc qui l'établit (deux personnes le même jour → 2 jours,
> 3 Schichten). *Un nombre juste obtenu sur un jeu de données où les deux
> hypothèses coïncident ne départage rien.*

## Une fausse piste, écartée par la lecture

Le bandeau annonçait « auf **5** Baustellen verteilt » là où il disait 7 le
matin. Vérifié : `anzahlBaustellen` (ligne 827) compte les chantiers qui
**reçoivent** une part. Le matin, un coût `gleichmäßig` en donnait une aux
sept ; sans lui, seuls les cinq qui ont des jours en reçoivent. **Le panneau
est exact** — et plus précis que je ne l'avais lu.

**Base restaurée et vérifiée** : 0 coût propre, pool `16 741,38 €`,
BAU-001 `3 468,70 €`, BAU-002 `171,30 €`.

## Ce qui reste dû sur ce cockpit

**Rien.** Les sept modes de répartition, les quatre rythmes, les deux unités
de taux, le Leistungszeitraum, `unmatched`, `doppelVerdacht`, la Prognose, la
Simulation, la Defizit-Analyse et le Kostenmodell sont tous mesurés.


---

# 12.08 · CE QUI RESTE VRAIMENT À JOUER — LE PROGRAMME

le propriétaire m'a repris : *« c'est faux, les 150 scénarios ne sont pas tous
joués »*. Il avait raison, et quatre fois de suite.

## D'abord, l'aveu de méthode

J'ai tenté **quatre classements automatiques** du journal. Ils ont donné
**quatre réponses différentes** : `150/150`, puis `88 individuels`, puis
`150 avec preuve navigateur`, puis `29 + 7`. Ce journal mêle tableaux, plages
(`S-092 → S-099`), prose et corrections successives : **aucun motif de texte
ne le tranche**. Chaque fois que j'ai annoncé un chiffre issu de là, je me suis
trompé — et trois fois dans la même journée (`unmatched`, les quatre écrans du
cockpit, S-145/S-146).

*Un inventaire produit par une regex sur de la prose n'est pas une mesure.*
C'est la même faute que le test traque partout ailleurs : une explication
plausible présentée comme un constat.

## Ce qui est CERTAIN — 29 scénarios jamais mentionnés

Un scénario qui n'apparaît **nulle part** dans ces 8 000 lignes n'a jamais été
joué. C'est incontestable, et ce ne sont pas des cas isolés : **cinq familles
quasi entières**, précisément les modules que la campagne n'a jamais ouverts.

### F02 · Absences

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-013** | Le Sakra tombe malade — l'équipe perd son Sakra | MA · EL | alerte « Sakra-fähig » sur les candidats |
| **S-015** | Urlaub approuvé qui chevauche une Schicht confirmée | Verwaltung · EL · MA | le conflit est nommé, pas silencieux |
| **S-017** | Krank pendant un Urlaub déjà approuvé | MA · Verwaltung · Lohn | quelle règle de paie l'emporte |
| **S-018** | Krank sans AU, puis AU déposée en retard | MA · Verwaltung · Lohn | relances, et effet paie au dépôt |
| **S-019** | L'Abwesenheit est-elle visible côté Lohn et Verwaltung ? | Lohn · Verwaltung | décision du 08.08 : les deux la voient |
| **S-020** | Un MA absent est quand même planifié | EL | `absenzGrund` bloque, avec sa phrase |

### F03 · Fuhrpark, TÜV, panne

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-024** | La Fahrgemeinschaft tente de reprendre `FZ-02` | Fahrgemeinschaft | refus, avec motif lisible |
| **S-026** | Le nouveau TÜV est enregistré, sans recréer le véhicule | Fuhrpark | blocage levé partout à la fois |
| **S-027** | Übergabe-Protokoll signé à la remise des clés | Fuhrpark · MA | le protocole existe et porte les deux signatures |
| **S-028** | `MA-04` sans permis est proposé comme conducteur | EL · Fuhrpark | refusé — permis manquant |
| **S-029** | Un permis expire entre la planification et la Schicht | Fuhrpark · EL | l'alerte tombe avant le jour J |

### F04 · Fahrgemeinschaft

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-034** | L'horaire du passager change, on relance l'analyse | FG · EL | une proposition **nouvelle** et cohérente |
| **S-037** | Un passager annule le matin même | MA · FG | le groupe se recompose ou se dissout, avec motif |
| **S-039** | Le conducteur du groupe tombe Krank | MA · FG · EL | le groupe perd son conducteur — que propose l'app |

### F05 · Unterkunft — la famille ENTIÈRE

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-042** | L'Unterkunft attribue deux places | Unterkunft · MA | coût **dès la date de début**, une place de moins |
| **S-043** | Le MA est prévenu de son logement | Unterkunft · MA | la notification arrive, avec l'adresse |
| **S-044** | Le logement affiche sa capacité restante | Unterkunft | capacité − 2, exactement |
| **S-045** | Le chantier est fortement raccourci | EL · Unterkunft | besoin en baisse, maison sous-occupée, **alerte** |
| **S-046** | Le contrat de la maison après le raccourcissement | Unterkunft · Statistik | contrat **non supprimé**, vacance payée visible |
| **S-047** | Deux chantiers se disputent la même place | Unterkunft · EL×2 | le conflit est visible, pas silencieux |
| **S-048** | Une place est libérée en cours de semaine | Unterkunft · FG | le point de départ du covoiturage revient au domicile |
| **S-049** | L'Einsatzleitung voit-elle les logements ? | EL · Unterkunft | décision du 08.08 : oui |
| **S-050** | Les coûts de nuitée arrivent chez le Statistiker | Unterkunft · Statistik | une seule fois, sur la bonne Baustelle |

### F07 · Kraftstoff — les relances

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-053** | Le manager accorde un montant **différent**, avec motif | Kraftstoff · MA | le MA voit le montant **et** le motif |
| **S-054** | 100 € accordés, aucun justificatif déposé | Kraftstoff | rien ne se passe encore — pas de retenue automatique |
| **S-055** | J+3 : première relance | Kraftstoff · MA | une seule notification, au bon destinataire |
| **S-056** | J+7 : deuxième relance | Kraftstoff · MA | priorité montée, contenu différent |
| **S-057** | J+14 : troisième relance | Kraftstoff · MA · TL | escalade, et **aucune transaction dupliquée** |

### F09 · LN

| ID | Situation | Profils | Ce qu'il traque |
|---|---|---|---|
| **S-084** | Le manager tente de refuser sans ouvrir le Nachweis | LNB | refusé — il faut l'avoir lu |

## Ce qui porte une RÉSERVE explicite non levée — 4

| ID | État au journal | Nature |
|---|---|---|
| **S-075** | `BLOCKED` le matin, « cela débloque la moitié MA » le soir | **une moitié seulement** — le versant MA débloqué, le reste jamais repris |
| **S-135** · **S-136** | « réserve serveur — jamais PASS sans session » | **structurel** : la vue prouve ce qu'une PERSONNE voit, pas ce que le SERVEUR autorise. Un profil peut ne rien afficher et laisser passer la requête. |
| **S-139** | **PARTIEL** — « limite éthique » | une moitié jouée, l'autre volontairement écartée |

## Ce qui reste INDÉTERMINÉ — 17

Couverts **uniquement par une plage** : `S-081`, `S-083` → `S-085`,
`S-091` → `S-099`, `S-120`, `S-141` → `S-144`.

Une plage cochée d'un trait ne prouve pas que chacun a été joué
individuellement. **Je ne les compte ni faits ni manquants** — ils demandent
d'être rouverts un par un.

## L'ordre de travail

1. **F05 · Unterkunft** — la seule famille entièrement vierge, et elle touche
   l'argent (coûts de nuitée → Statistik) autant que les personnes
   (notification avec adresse).
2. **F02 · Absences** — six scénarios dont trois touchent la paie.
3. **F03 · Fuhrpark** — permis, TÜV, protocole de remise.
4. **F07 · Kraftstoff** — les trois relances et l'escalade Teamleiter.
5. **F04 · Fahrgemeinschaft** — trois recompositions.
6. **S-084**, puis les 4 réserves, puis les 17 indéterminés.

**Règle de ce programme :** chaque scénario est joué **dans le navigateur**,
avec son SOLL écrit AVANT la mesure. Un banc vert ne vaut pas un PASS — c'est
la leçon de cette campagne, et elle s'applique d'abord à moi.

---

# 12.08 · F05 · UNTERKUNFT — ET LE DÉFAUT n°98, QUI ARRÊTE TOUT

Premier geste du programme : ouvrir la famille F05, la seule des 150 jamais
touchée. Le module Unterkunft répond `UNTERKÜNFTE (0)`, `KAPAZITÄT 0/0 · 0 frei`,
*« Noch keine Unterkunft angelegt »*.

Sauf que la base, elle, n'est pas vide.

## Le geste qui a tout ouvert : ne pas croire l'écran vide

J'allais recréer le terrain. Avant de le faire, j'ai lu le magasin — et il
contenait déjà `FINALTEST-UK-01` (12 places) et sa Zuordnung `3 geplant /
0 tatsächlich`, écrite le 11.08 à 05:35.

> **Écran vide ≠ base vide.** Recréer le terrain sans regarder aurait produit
> un doublon, et le doublon aurait « expliqué » les nombres suivants. Le
> premier réflexe du test doit être de douter de l'écran, pas des données.

Et l'app avoue elle-même, dans son propre écran `System-Health` :

| | |
|---|---|
| Modus | **Lokal** |
| Datenquelle | KV (app_state) |
| app_state-Einträge | **2** |
| `spiegel:` dans le localStorage | **0** |

**Le miroir à zéro est la preuve.** Cette branche du code (`spiegel(key, …)`)
ne s'exécute que dans le chemin « mode équipe » de `sGet`. Zéro entrée =
**l'app n'a pas parlé au serveur une seule fois** depuis le chargement.

## DÉFAUT n°98 — l'app entière écrivait dans le localStorage

**La cause n'est pas dans Unterkunft.** `window.storage` est installé par
`supabase.js`, dans le **corps** du chunk d'entrée. Le bundler avait découpé
`storage.js` dans un chunk **séparé** — donc importé, donc **évalué avant** ce
corps (ESM évalue toutes les dépendances avant l'importateur). La question
« le magasin d'équipe est-il là ? » était posée **une seule fois, trop tôt**,
et sa réponse — non — valait pour toute la vie de la page.

**Vérifié sur l'artefact, pas seulement raisonné :**

| Fichier livré | Constat |
|---|---|
| `storage-CIWei2Eq.js` | **premier octet** : `var e=typeof window<"u"&&!!window.storage` |
| `index-CkM0vqUb.js` | `import … from "./storage-CIWei2Eq.js"` à l'octet **2 498** |
| `index-CkM0vqUb.js` | `window.storage=` à l'octet **213 270** |

Le commentaire de `main.jsx` — *« supabase.js d'abord (installe
window.storage) »* — était une précaution d'ordre de **source**. Le découpage
en chunks la rend inopérante. Quelqu'un avait vu le danger et l'avait traité
au mauvais étage.

**Correction** : on ne fige plus la réponse, on la **redemande**. `HAS_WS` et
`MODE` deviennent `istTeamModus()` et `modus()`. Aucun ordre de chargement ne
peut plus la fausser — et le prochain re-découpage du bundler ne rouvrira pas
le trou.

## Ce que ça coûtait, et ce que ça n'a pas coûté

Chaque saisie partait sur l'appareil : invisible pour le serveur, invisible
pour les autres. Un chef de chantier qui aurait rempli un Wochenplan l'aurait
vu à l'écran, seul au monde, jusqu'au premier vidage de cache.

**Rien n'a été perdu côté serveur** — les écritures locales ne l'ont jamais
atteint. Elles étaient même **appauvries**, ce qui achève la démonstration :

| Clé | Sur l'appareil | Sur le serveur |
|---|---|---|
| `state:dispoprofiles` | **1** profil | **6** profils |
| `state:material` | inventar 23 · bewegungen **0** · audit **0** | inventar 24 · bewegungen **8** · audit **9** |

Le localStorage contenait le **dégât**, pas des données à sauver.

## Mesuré après déploiement — bundle `index-DGQ4nDdb.js`

| | avant | après |
|---|---|---|
| `spiegel:` | **0** | **44** |
| Datencenter | (0) | **(1)** |
| Notifications | aucune | **40** |
| Bandeau | *« Noch keine Woche angelegt »* | **disparu** |
| Unterkünfte | (0) | **FINALTEST-UK-01** |

Banc : 6 mesures (`n98-team-speicher-nicht-eingefroren.test.js`) qui rejouent
**l'ordre exact du défaut** — chunk évalué d'abord, `window.storage` installé
ensuite — et qui ne mesurent pas un libellé mais **où atterrit une écriture**,
puisque c'est cela qui était perdu. **5934/5934**, lint 0.

## Le numéro repris : n°85 → n°97

Le défaut de ce matin (« niemand untergebracht » sur une maison dont trois
places sont réservées) portait un numéro **déjà pris** — le n°85 du 11.08
(*l'inventaire comptait moins que le moteur*). Renuméroté **n°97** : code,
banc, nom de fichier.

Et il est maintenant vérifié **à l'écran**, sur le bundle d'aujourd'hui :

| Panneau | Mesuré |
|---|---|
| KPI | `0/12 · 3 geplant · 9 frei` — **0 + 3 + 9 = 12** |
| Optimierung | `12 Plätze · 3 geplant, noch niemand eingezogen` |
| Kostet für nichts | `3/12 geplant` |

## La leçon

Trois campagnes de mesures se sont déroulées **au-dessus** de cette panne sans
la voir, parce que chacune regardait un module. Le défaut n'habitait aucun
module : il habitait l'**ordre de chargement**, que rien dans l'app ne montre —
sauf un écran de diagnostic que personne n'avait ouvert, et un compteur de
miroir à zéro.

*Un module qui affiche « rien » ne prouve pas qu'il n'y a rien. Il prouve
qu'il n'a rien reçu.*

---

# 12.08 · DÉFAUT n°99 — LE QUATRIÈME LECTEUR, ET LA FIN DES RECOPIES

Le n°98 réparé, l'onglet **Unterkünfte** s'ouvre enfin. Et il dit ceci :

| Élément de la carte | Affiché |
|---|---|
| pastille | **`0/12 BELEGT`** — et **ambre** |
| dix pixels plus bas | **`🛏 9 Plätze frei`** |

**0 + 9 ≠ 12.** C'est mot pour mot le n°97, à un endroit que le n°97 n'avait
pas touché.

## Le détail qui accuse : la couleur savait

La pastille est ambre parce que sa classe vient de `quote = auslastungAm(…)`,
qui compte `koepfeAm` = **max(geplant, tatsächlich) = 3**. **La couleur du chip
était calculée sur un nombre que son propre texte refusait d'écrire.** Le
composant connaissait les trois places réservées ; il les utilisait pour
choisir sa teinte et les taisait dans sa phrase.

## Ce que je ne referai pas : recopier la règle

C'est la **troisième** fois que la même correction doit voyager à la main :

| | La règle | Portée à la main vers |
|---|---|---|
| n°50 → **n°96** | la dernière décision fait foi | 2 lecteurs sur 3 oubliés |
| n°97 | `geplant` ≠ `tatsächlich`, on les nomme | 3 panneaux corrigés… |
| **n°99** | …et le 4ᵉ n'a rien reçu | la carte de l'onglet |

Recopier une règle dans le lecteur suivant, c'est promettre de recommencer.
**`belegungSagen(bilanz, belegtMindestens)` devient la seule façon de dire une
occupation** ; le KPI d'ensemble et la carte l'appellent tous deux. Un écran
qui n'affiche pas `geplant` est désormais un écran qui **n'appelle pas cette
fonction** — et ça, ça se voit en lisant le code.

## Le banc garde l'invariant, pas les libellés

    belegt + (geplant − belegt, s'il y a réservation) + frei = kapazität

7 mesures (`n99-eine-regel-fuer-alle-schirme.test.js`), dont le KPI **agrégé**
(deux maisons, 18 places) et le plancher des occupants **nommés à la main** —
qui ne doit jamais être écrasé par un `tatsächlich` plus petit, sinon on efface
des gens de l'écran. **5941/5941**, lint 0.

## Mesuré à l'écran — bundle `index-VhogoRu9.js`

| | avant | après |
|---|---|---|
| pastille | `0/12 BELEGT` | **`0/12 BELEGT · 3 GEPLANT`** |
| ligne des faits | `9 Plätze frei` | `9 Plätze frei` (inchangé, et juste) |
| somme lisible | 0 + 9 = **9** ≠ 12 | 0 + 3 + 9 = **12** |

> **Note de méthode.** Le Service Worker a d'abord servi l'ancienne page : le
> bundle annoncé restait `DGQ4nDdb` après déploiement. Mesurer là aurait donné
> un faux « pas corrigé ». **Le numéro de bundle se vérifie avant chaque
> mesure d'après-correction** — sans quoi on mesure hier.

---

# 12.08 · DÉFAUT n°100 — LE PANNEAU QUI ARGUMENTE EN EUROS DISAIT ZÉRO

Pour jouer S-042 il fallait un loyer : sans lui, « coût dès la date de début »
n'a pas d'objet. Et là, **une découverte avant même la mesure** : la carte
d'une Unterkunft existante n'offre que *statut · km · einquartieren · Zahlung ·
Löschen*. **`kostenMonat` n'est renseignable qu'à la création.** Le loyer se
saisit donc par un **Vertrag**.

## La prédiction, écrite avant

> Un Vertrag ACTIF de 3 000 €/Monat doit faire apparaître 3 000 € dans le KPI
> `MIETE GESAMT / MONAT`. **Si le KPI reste à 0,00 €**, c'est qu'il lit
> `u.kostenMonat` — et tout le calcul de coût de F05 porterait sur zéro.

**Prédiction juste** : le KPI est passé à `3000,00 €`, le Leerstand s'est
réveillé à `2 491,94 €`. Le KPI, lui, consulte bien les contrats
(`sollKostenMonat`).

## Mais le même écran se contredisait dix lignes plus bas

| Panneau, même écran, même instant | Affiché |
|---|---|
| `MIETE GESAMT / MONAT` | **3 000,00 €** |
| `LEERSTAND (BEZAHLT, UNBEWOHNT)` | **2 491,94 €** |
| **`KOSTET FÜR NICHTS`** | *« 3/12 geplant — **0,00 €** je Kopf »* |

**Une alerte qui chiffre à 0 € ne se lit pas comme une alerte : elle se lit
comme « ça ne coûte rien ».** C'est l'inverse de ce qu'elle veut dire, et
c'est le seul panneau dont l'argument EST l'argent.

## Cinq lecteurs vivaient sur un champ mort

`kostenJeKopf` · `verschwendung` · `zahlungsStand` · `unterkunftImpakt` —
tous lisaient `u.kostenMonat` en direct. Seul `sollKostenMonat` connaissait les
contrats. Ils passent désormais tous par **`monatsKostenAm`**. Le repli legacy
reste — aucune base ancienne ne perd son loyer — mais il n'est plus la porte
d'entrée de personne.

## Ce que j'ai refusé de « corriger »

Mon banc affirmait d'abord qu'une maison sous contrat doit afficher une dette.
**Il avait tort, et je l'ai laissé me le dire.** L'app exige un ACTE — le
bouton *« Zahlungsplan bis heute »* — avant de réclamer un loyer. Fabriquer
une dette que personne n'a planifiée aurait été l'**erreur miroir** du n°100 :
afficher un chiffre que personne n'a décidé. Le banc garde donc les deux faces
(⑤ et ⑤bis).

## Mesuré à l'écran — bundle `index-CEfuPc8f.js`

| | avant | après |
|---|---|---|
| Kostet für nichts | `3/12 geplant — **0,00 €** je Kopf` | `3/12 geplant — **1000,00 €** je Kopf` |
| carte Unterkünfte | *aucune pastille de loyer* | `3000,00 €/MONAT · 1000,00 € JE KOPF` |

10 mesures (`n100-der-vertrag-macht-den-preis.test.js`) : Nebenkosten comprises,
contrat `Beendet` qui ne facture plus, contrat hors période, et le repli legacy
qui survit. **5952/5952**, lint 0.

## Le compte des quatre derniers défauts

n°97, n°99, n°100 sont **le même défaut à trois adresses** : plusieurs lecteurs
d'un fait unique, dont un seul reçoit la correction. Le n°98 est d'une autre
nature — il ne mentait pas, il **ne parlait à personne**.

---

# 12.08 · S-042 — JOUÉ, ET LE DÉFAUT n°101 QU'IL A FAIT SORTIR

## DÉFAUT n°101 — la réservation qu'on enregistre et qu'on ne revoit jamais

**Geste** : Zuordnung `FINALTEST-UK-01 ↔ FINALTEST-BAU-002`, **du 17.08**,
2 places. Nous sommes le 12.08. Écran, aussitôt après l'enregistrement :

| Lecteur | Ce qu'il dit de cette réservation |
|---|---|
| compteur de section | **(2)** — elle existe |
| `GEDECKT` de BAU-002 | **0 → 2** — elle est comptée |
| pastille de capacité | `9/12 frei` — **pas** comptée (juste : elle n'a pas commencé) |
| **la table** | **absente** — aucune ligne |

Le filtre exigeait un chevauchement avec **aujourd'hui**. La réservation était
écrite, comptée deux fois, et **introuvable** : ni relisible, ni modifiable,
ni clôturable. Le seul indice était un compteur qui disait 2 au-dessus d'une
table qui en montrait 1.

> **Or planifier un logement, c'est par nature écrire une date FUTURE.** Le
> module cachait exactement ce pour quoi il existe.

`GEDECKT`, lui, est **innocent** : il raisonne sur la période du plan, pas sur
aujourd'hui — vérifié dans `bedarfJeBaustelle` avant de l'accuser.

**Correction** : la table liste toutes les Zuordnungen vivantes, dans l'ordre
du temps, et **dit** la position de chacune — `bevorstehend`, `abgelaufen`.
La pastille de capacité ne bouge pas : elle parle d'aujourd'hui, et c'est son
droit **à condition de le dire**. 8 mesures, dont l'invariant qui rend le
compteur et la table inséparables.

## S-042 — le SOLL, écrit avant, et la mesure

| SOLL | Attendu | Mesuré (`index-Y8kL1IVD.js`) | |
|---|---|---|---|
| ① capacité inchangée aujourd'hui | `3 geplant · 9 frei` | idem | **✓** |
| ② `je Kopf` inchangé | 1 000 € | `1000,00 €` | **✓** |
| ③ Leerstand inchangé | 2 491,94 € | **2 250,00 €** | **SOLL FAUX** |
| ④ la Zuordnung se voit, avec sa date | `17.08 → offen` | `BEVORSTEHEND · 2026-08-17` | **✓** (après n°101) |
| ⑤ −2 places au démarrage | `7 frei` | **`5 geplant · 7 frei`** | **✓** |
| ⑥ le coût suit la date de début | change ce jour-là | `600,00 € je Kopf` | **✓** |

### Le ③ : c'est mon SOLL qui avait tort, pas l'app

Le panneau annonce `MIETE GESAMT / **MONAT**` et le Leerstand **du mois** ; la
capacité, elle, écrit `(heute)`. **Mon SOLL confondait deux questions.**
Arithmétique refaite avant tout verdict :

    3 000 € ÷ (12 places × 31 nuits)   =   8,0645 € la place-nuit
    2 places × 15 nuits (17.→31.08)    =  30 place-nuits =   241,94 €
    2 491,94 − 241,94                  =           2 250,00 €   ← au centime

Et de l'autre côté : 3 × 21 nuits + 2 × 15 = 93 place-nuits engagées
× 8,0645 = 750,00 € ; 3 000 − 750 = **2 250,00 €**.

Puis, l'attribution du jour même mesurée à l'écran : `9 frei → 7 frei`,
`600,00 € je Kopf` (3 000 ÷ 5), Leerstand `1 927,42 €`
= 2 250 − (2 × 20 nuits × 8,0645). **Au centime une troisième fois.**

> *Le prorata démontre l'exigence de S-042 mieux qu'un test binaire* : les deux
> places ne coûtent **rien** avant le 17, et **précisément leurs quinze nuits**
> après. « Coût dès la date de début » n'est pas une case cochée, c'est un
> montant qui tombe juste.

**S-042 · PASS.** Terrain rendu : la Zuordnung d'essai du 12.08 est clôturée,
celle du 17.08 reste — elle sert S-043 → S-050.

### Une faute de conduite, et je la note

J'ai enchaîné `vitest && deploy` dans une commande **passée par un tube** :
`$?` rend alors le code du dernier maillon, pas celui de vitest. **Un build
avec 5 tests rouges est parti en production** (`index-BXy0fOd-.js`, quelques
minutes). La casse était bénigne — deux étiquettes non traduites dans cinq
langues, rattrapées par le garde-fou i18n de l'app — mais la méthode, elle,
ne l'est pas. **Le code de sortie des tests se lit sans tube.**

---

# 12.08 · S-043 — ET LE DÉFAUT n°102, LE DEVOIR DÉCLARÉ QUE PERSONNE N'ACCOMPLISSAIT

## D'abord, quel geste ?

La Zuordnung de S-042 **ne nomme personne** : c'est un quota (maison ↔
chantier ↔ nombre de places). Le seul acte qui nomme un être humain est
`+ einquartieren`. C'est donc lui, et lui seul, qui peut prévenir quelqu'un.

**Geste** : `einquartieren` FINALTEST-MA-02 sur FINALTEST-UK-01, à partir du
17.08.

| | |
|---|---|
| notifications AVANT | **182** |
| notifications APRÈS | **182** |

**Zéro.** Et ce n'est pas faute d'avoir su qui prévenir : la Belegung
enregistrée portait `maId: "p99mdwp"` — l'app connaissait la personne, son
compte, sa maison et son adresse, et n'a rien envoyé.

## DÉFAUT n°102 — la déclaration était fausse

La commande §14 portait, noir sur blanc :

```js
meldungen: OHNE("le repository prévient le Mitarbeiter de son logement"),
```

`unterkunftRepository.belegen` écrivait la Belegung, écrivait le Verlauf,
invalidait les caches — **et ne prévenait personne**.

> **Une déclaration fausse est pire qu'un oubli : elle rassure le lecteur
> suivant, qui ne va plus vérifier.** Le formulaire du §14 existe précisément
> pour que « rien à faire » se DÉCLARE au lieu de se deviner ; rempli avec une
> phrase inexacte, il a fait traverser ce trou à un audit d'architecture
> entier sans qu'on s'y arrête.

C'est une quatrième forme de défaut, à côté des trois déjà nommées dans ce
journal : ni un calcul faux, ni un lecteur oublié, ni un déclencheur manquant
— **une promesse écrite qui tient lieu de preuve**.

## Ce que l'avis dit maintenant

`ma:<id>` — la personne, elle seule. Titre, **adresse**, **période**, id
déterministe (règle 19 : rejouer remplace, n'empile pas).

Et le cas qu'on ne pouvait pas ignorer : **un nom écrit à la main n'a pas de
boîte aux lettres** (Wortlaut 45 : « Namen frei schreibbar »). On n'invente
pas de destinataire — le profil Unterkunft apprend que *cette place-là n'a
prévenu personne*, adresse comprise, pour qu'il puisse décrocher son
téléphone. **Le silence ne doit pas passer pour un envoi.**

## S-043 · mesuré à l'écran — bundle `index-BViGudWH.js`

| SOLL (écrit avant) | Mesuré |
|---|---|
| ① l'avis part vers CE MA | `an: ma:fx12lpp` |
| ② il porte l'ADRESSE | `Bahnhofstrasse 20, 66111 Saarbruecken` |
| ③ il porte la PÉRIODE | `2026-08-17 → offen` |
| ④ un seul, pas de doublon | total **182 → 183** |
| ⑤ rien vers les autres MA | aucun autre `ma:` |

9 mesures (`n102-das-erklaerte-versprechen.test.js`), dont la cloche qui tombe
sans empêcher le logement. **5969/5969**, lint 0.

> **RÉSERVE, nommée d'avance et non levée.** Ceci mesure l'ÉMISSION. L'arrivée
> sur l'écran DU Mitarbeiter demande une session Mitarbeiter, que la campagne
> n'a jamais pu ouvrir. **S-043 n'est donc pas un PASS entier** : c'est
> l'émission qui est prouvée, pas la réception.

---

# 12.08 · S-044 — LA CAPACITÉ RESTANTE, LUE PAR QUATRE ÉCRANS

Après les n°97, n°99 et n°100, la question de ce scénario n'est plus *le*
nombre : c'est **la concordance**. Quatre écrans affichent cette capacité.
Relevés dans la même minute, bundle `index-BViGudWH.js` :

| Lecteur | Mesuré |
|---|---|
| KPI Übersicht | `0/12 · 3 geplant · 9 frei` |
| carte Unterkünfte | `0/12 BELEGT · 3 GEPLANT` · `🛏 9 Plätze frei` |
| pastille Zuordnungen | `3 GEPLANT · 0 UNTERGEBRACHT · 9/12 FREI` |
| `FREI GESAMT` du Bedarf | `9` |

**Invariant vérifié partout** : `0 + 3 + 9 = 12`. Quatre lecteurs, un seul
fait. C'est ce que les trois défauts précédents ont coûté à obtenir.

## La question de le propriétaire : « pourquoi VERTRÄGE: FRIST IM BLICK reste à 0 ? »

Parce qu'il n'y avait rien à rater. Le contrat d'UK-01 est `bis: offen`, et la
règle exige **les deux** :

```js
const ende = tag(v && v.bis);
const frist = +(v && v.kuendigungsfristTage) || 0;
if (!ende || !frist) return null;      // pas de fin ⇒ pas d'échéance
```

Un contrat sans terme se résilie n'importe quand avec son préavis : aucune
date à manquer. **`0` est la vérité, pas une panne.**

**Mais « juste » n'est pas « vivant ».** Preuve à l'écran plutôt qu'assertion :
`FINALTEST-UK-02` créée (4 places, 900 €/Monat, contrat 01.08 → **15.09**,
préavis **30 j**) :

| | avant | après |
|---|---|---|
| `VERTRÄGE: FRIST IM BLICK` | **0** | **2** |
| le panneau | — | `KÜNDIGUNGSFRIST · FINALTEST-UK-02 — kündbar bis 2026-08-16` |

Les deux = l'échéance du contrat (15.09, dans 34 j < 60) **et** la date limite
de résiliation. `15.09 − 30 j = 16.08`, au jour près.

## Et une confirmation qu'on n'attendait pas ici

Les deux maisons côte à côte départagent enfin le n°97 **sur le même écran** :

| Maison | Phrase |
|---|---|
| UK-01 (3 places réservées, personne dedans) | `12 Plätze · 3 geplant, noch niemand eingezogen` |
| UK-02 (rien du tout) | `4 Plätze, niemand untergebracht` |

*Une maison vraiment vide garde sa phrase d'origine* — la clause que le banc
du n°97 gardait est ici visible à l'œil, en situation.

**S-044 · PASS.**

---

# S-045 — PREMIER RELEVÉ, ET LE DÉFAUT n°103

En ouvrant l'Unterkunft pour jouer S-045, l'en-tête du premier panneau se
contredisait lui-même.

## DÉFAUT n°103 — un panneau qui s'ouvre pour trois sources et n'en compte que deux

Le panneau **OPTIMIERUNG** apparaît dès que l'une de ses **trois** sources
porte quelque chose — `zusammen` (regrouper), `kuendigungen` (résilier),
`scores` (occupation critique). Son compteur n'ajoutait que les deux premières.

**Mesuré en production**, bundle `BViGudWH` :

> **OPTIMIERUNG (0)**
> KRITISCH LEER · FINALTEST-UK-01: 12 Plätze · 3 geplant, noch niemand eingezogen
> KRITISCH LEER · FINALTEST-UK-02: 4 Plätze, niemand untergebracht

**Un zéro n'invite pas à ouvrir : il dit « rien à voir ici ».** Ici, au-dessus
de deux maisons qui coûtent pour rien — dont une à 900 €/mois. Le panneau
voisin, lui, fait la somme de ses cinq sources et dit vrai
(« KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN (5) »).

**Corrigé**, et la liste des regroupements — plafonnée à 5 — annonce désormais
ce qu'elle ne montre pas, sinon le compteur et les lignes visibles se
contrediraient à leur tour.

**Mesuré après correction, build `Be8QKLCk` : `OPTIMIERUNG (2)`.**

Banc : 6 mesures (`n103-optimierung-zaehler.test.js`), dont la règle générale —
**un panneau visible n'annonce jamais zéro**. **5975/5975**, lint 0.

## S-045 · LE CHANTIER FORTEMENT RACCOURCI — **PASS après correction** · DÉFAUT n°104

**SOLL :** besoin en baisse, maison sous-occupée, **alerte**.

**Joué à l'écran** : FINALTEST-BAU-001 passe de **3 personnes à 1** — deux
retirées du Wochenplan, KW 33.

### Ce qui a suivi le raccourcissement — et ce qui ne l'a pas suivi

| Lecteur | Avant | Après le raccourcissement |
|---|---|---|
| BEDARF · `geplant` | 3 | **1** ✔ *le besoin suit* |
| ZUORDNUNGEN | `3 GEPLANT · 3 RESERVIERT, UNGENUTZT` | **inchangé** |
| OPTIMIERUNG | `UK-01: 12 Plätze · 3 geplant` | **inchangé** |
| UNTERBELEGT | `UK-01: 3/12 geplant — 1000,00 € je Kopf` | **inchangé** |

**Un lecteur sur quatre a bougé.** Le chantier n'a plus besoin que d'une place,
la maison en garde trois réservées, et **aucune alerte ne le dit**. Vérifié
après rechargement complet : ce n'est pas un cache.

### DÉFAUT n°104 — la fonction savait dire ce qui manque, jamais ce qui est en trop

`z.geplant` est saisi à la réservation et **jamais reconfronté au plan**.
`bedarfJeBaustelle` calculait `fehlt` (le manque) depuis toujours ; **son
symétrique n'existait pas**. Des lits payés pour personne, en silence.

**Choix de comparaison, délibéré** : on compare la réservation au nombre de
personnes **planifiées**, pas au sous-ensemble « besoin probable ». Réserver
3 lits quand le chantier ne compte plus qu'une personne est un excédent
**certain**, quelle que soit la distance des domiciles. Comparer à `mitBedarf`
aurait crié au loup dès qu'une adresse reste à vérifier — c'est le cas de tout
le terrain FINALTEST (banc ⑧).

**Mesuré après correction, build `DqKnuxhm` :**

| Baustelle | geplant | gedeckt | Stand |
|---|---|---|---|
| **FINALTEST-BAU-001** | **1** | **3** | **⚠ 2 zu viel gebucht** |
| FINALTEST-BAU-002 | 2 | 2 | Adressen prüfen |

Banc : 9 mesures (`n104-zu-viel-gebucht.test.js`), dont « le manque et
l'excédent ne coexistent jamais », « une réservation terminée ne compte plus »
et la garde contre la fausse alerte. **5984/5984**, lint 0.

**Terrain rendu** : MA-01 et MA-03 sont revenus sur BAU-001 — `geplant 3 ·
gedeckt 3 · Adressen prüfen`, l'état exact d'avant le scénario.

## S-046 · LE CONTRAT APRÈS LE RACCOURCISSEMENT — **PASS après correction** · DÉFAUT n°105

**SOLL :** contrat **non supprimé**, **vacance payée visible**.

### Premier volet — PASS, et l'écran le dit lui-même

> « Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. »

Mesuré sur l'onglet **Verträge & Zahlungen** : trois contrats, dont un
**Beendet** (FINALTEST-UK-01, 1 350,00 €/Monat, 11.08 → 11.08) qui **reste
lisible** à côté de l'actif (3 000,00 €/Monat, 01.08 → offen). Rien n'a été
supprimé par le raccourcissement du chantier.

### DÉFAUT n°105 — la vacance n'était chiffrée que si elle était totale

Deux maisons, deux traitements :

| | Ce qui s'affichait |
|---|---|
| UK-02 · **entièrement vide** | `leer — **900,00 €/Monat für niemanden**` |
| UK-01 · **9 lits vides sur 12** | `3/12 geplant — 1000,00 € je Kopf` |

3 000 € pour 12 places, 3 réservées : **2 250 €/mois payés pour rien** — deux
fois et demie ce que la maison entièrement vide annonce juste à côté. Rien ne
le disait.

Le « je Kopf » se lit d'ailleurs **à l'envers** : il MONTE quand la maison se
vide. Il signale l'anomalie sans jamais nommer la perte.

### La capture a livré une confirmation que je n'attendais pas

Dix pixels plus haut, un KPI que je n'avais pas relevé :

> **LEERSTAND (BEZAHLT, UNBEWOHNT) · 3150,00 €**

soit exactement **2 250 (UK-01) + 900 (UK-02)**. Vérifié dans le code :
`sollIstLeerstand` calcule `kosten × (1 − quote)` **depuis toujours**.

**Le défaut était donc plus précis que je ne l'avais formulé : le total était
affiché, sa décomposition non.** On lisait 3 150 € sans pouvoir savoir d'où ils
venaient — et la seule ligne qui nommait une maison n'en expliquait que 900.

**Mesuré après correction, build `MhelsJ4t` :**

> UNTERBELEGT · FINALTEST-UK-01: 3/12 geplant — 1000,00 € je Kopf ·
> **2250,00 €/Monat für 9 leere Plätze**

Bancs : 13 mesures (`n105-leerkosten-teilbelegt.test.js`), dont la concordance
ligne ↔ KPI et « sans loyer connu, on n'invente aucune perte ».

**Une erreur de banc, corrigée en la commettant** : j'avais écrit l'invariant
`leerKosten + kostenJeKopf × têtes = loyer`. Il est **faux** —
`kostenJeKopf` répartit le loyer ENTIER sur les têtes présentes, c'est pour
cela qu'il monte quand la maison se vide. Les deux chiffres ne sont pas deux
parts d'un même gâteau. Le banc ⑨ garde désormais cette nuance, précisément
parce que je m'y suis trompé.

**5997/5997**, lint 0.

## S-047 · DEUX CHANTIERS SE DISPUTENT LA MÊME PLACE — **PASS après correction** · DÉFAUT n°106

**SOLL :** le conflit est **visible**, pas silencieux.

**Joué à l'écran** : FINALTEST-UK-02, **4 places**, deux Zuordnungen de 3
(BAU-003 et BAU-004) → **6 réservées pour 4 places**.

### Ce que l'app en a dit

> **KRITISCH LEER** · FINALTEST-UK-02: 4 Plätze · 6 geplant, noch niemand eingezogen

Une maison en conflit de places, classée **« critiquement vide »** — et rangée
dans le panneau **OPTIMIERUNG**, celui qui propose *« zusammenlegen, kündigen
oder so lassen »*. **L'app suggérait de résilier une maison dont on manque de
places.**

Le n°97 avait obtenu que les **nombres** soient nommés : « 4 Plätze ·
6 geplant » est exact. Le **verdict**, lui, n'avait pas suivi — `stufe` se
calcule sur les personnes *effectivement* logées (0, personne n'a emménagé) et
ignorait `ueberplant`, que `kapazitaetsBilanz` calcule pourtant depuis
toujours.

**Et la notification, elle, partait bien** (`pruefeKapazitaet` teste
`ueberplant`). Les profils Disposition recevaient donc « Kapazität
überschritten » pendant que l'écran affichait « kritisch leer ».

**Corrigé** : un niveau propre, `ueberplant` — *trop de gens **attendus***,
distinct de `ueberbelegt` — *trop de gens **sur place***. Les deux rouges ; le
second est déjà un problème, le premier se règle avant l'arrivée.

**Mesuré, build `Dnk3XK5F` :**

> **ÜBERPLANT** · FINALTEST-UK-02: **6 geplant auf 4 Plätzen — 2 zu viel
> (2 Baustellen)**

Le conflit se voit, et il **nomme les deux chantiers qui se disputent la
place**.

### La capture a livré un second écart

Le KPI, dix pixels plus haut : **« 0/16 · 9 geplant · 9 frei »**. Or
**0 + 9 + 9 = 18 pour 16 places**.

Aucun des trois n'est faux — `frei` est plafonné à 0 par maison, sinon une
maison sur-réservée « rendrait » des places aux autres. Mais **l'invariant
obtenu au S-044** (« 0 + 3 + 9 = 12 », quatre écrans concordants) **ne PEUT pas
tenir dès qu'une maison déborde**. Le lecteur qui refait l'addition trouve 2 de
trop sans savoir d'où ils viennent.

**Mesuré après correction, build `CrC0QTUL` :**

> **0/16 · 9 geplant · 9 frei · 2 über Kapazität**

L'identité qui tient toujours, et que le banc ⑩ garde :
`geplant + frei − über = kapazität`.

Bancs : 11 mesures (`n106-ueberplant.test.js`), dont « des gens DÉJÀ sur place
en surnombre restent überbelegt », « pile à la capacité, aucun conflit » et
« sans capacité déclarée, on ne crie pas au conflit ». **6008/6008**, lint 0.

**Terrain rendu** : les deux Zuordnungen sont terminées (`⏹ beenden`, motif
au Verlauf). Retour à **0/16 · 3 geplant · 13 frei**, UK-02 de nouveau
« 4 Plätze, niemand untergebracht ».

> **Note d'outillage** : `beenden` passe par un `prompt()` natif. Le premier
> essai a « cliqué » quatre fois sans effet — la boîte se refermait seule et la
> fonction sortait. Les deux Zuordnungen n'ont été soldées qu'après avoir
> neutralisé `window.prompt`. Rien à corriger dans l'app ; c'est mon
> instrument, et c'est noté pour la prochaine fois.


---

# S-048 · UNE PLACE LIBÉRÉE EN COURS DE SEMAINE — **PASS**

**SOLL, écrit avant la mesure.** La chaîne est courte et sa frontière est
nette : `startpunktVon` prend `manuell > Unterkunft > domicile`, et
`maUnterkunftAm` cherche une Belegung où `von ≤ jour ≤ bis` — **`bis`
inclus**. Un `<` au lieu d'un `≤` renverrait le Mitarbeiter chez lui un jour
trop tôt, et le covoiturage irait le chercher à 400 km de là.

## Le terrain a d'abord dû être rendu mesurable

Premier constat, et il valait le détour : **les Belegungen existantes
commençaient le 17.08, alors qu'aucune semaine n'est planifiée après le
16.08.** Les jours où l'on travaille, personne n'est logé ; les jours où l'on
est logé, personne ne travaille. Le covoiturage n'avait rien à grouper.

Et le seul jour réunissant plusieurs personnes sur un même chantier est le
**lundi 10.08** (BAU-001 : MA-01, MA-02, MA-03).

## Mesuré à l'écran — deux fins différentes, le même jour

| Personne | Belegung | Attendu le 10.08 | Mesuré |
|---|---|---|---|
| **MA-01** | `09.08 → 10.08` | logé — `bis` inclus | **groupé au `Start: FINALTEST-UK-01`** ✓ |
| **MA-02** | `10.08 → ouvert` | logé | **« ＋ gleiche Unterkunft »** ✓ |
| **MA-03** | `09.08 → 09.08` | **plus logé** → domicile | **écarté du groupe** ✓ |

```
🚗 FINALTEST-BAU-001 · Sehr gut geeignet
🏠 Start: FINALTEST-UK-01
👤 Fahrer: FINALTEST-MA-01
👷 FINALTEST-MA-02 (+0 km) 🏠 ＋ gleiche Unterkunft

Nicht vorgeschlagen — und warum
FINALTEST-MA-03 · « niemand aus derselben Gegend zur selben Zeit »
```

Les trois partagent le même domicile (Nürnberg) et la maison est à Sarrebruck :
400 km séparent les deux points de départ, l'écart est indiscutable.

**Et l'app fait mieux que le scénario ne demandait :** elle n'écarte pas
MA-03 en silence, elle **dit pourquoi**. C'est « un refus exige son motif »
appliqué à une proposition.

*(L'écran affiche le NOM de la maison, pas son adresse — plus lisible, et ma
première recherche d'« Bahnhofstrasse » a donc échoué sans que rien ne cloche.)*

## Trois observations, sans correction

**① La libération n'agit qu'« heute ».** Le seul geste offert est
« ↩ auszieht heute » : ni date passée, ni date future. Un départ prévu pour
vendredi ne s'inscrit pas — il faudra y penser vendredi. La date de fin ne se
choisit qu'à la **création** de la Belegung.

**② Un doublon est accepté sans un mot.** `belegen` (repository:92) ne vérifie
que la présence de `von` : ni personne déjà logée, ni capacité. J'ai créé deux
fois MA-01 sur la même période sans le vouloir, et rien ne l'a signalé.
`doppelBelegungen` détecte bien le cas — mais **à la date du jour seulement** :
un doublon passé reste invisible.
*Portée réelle du dommage :* `kostenJeKopf` divise le loyer par `koepfeAm`, qui
lit les **Zuordnungen d'abord**. Le doublon ne fausse donc le coût par tête que
les jours où **aucune Zuordnung** ne couvre la maison. Étroit, mais réel.

**③ Une Belegung ne se supprime pas.** Seules les ouvertes portent un bouton,
et il pose une fin. Défendable pour une trace — mais une saisie erronée reste
là pour toujours.

**Vérifié au passage :** le KPI du n°97 tient sur des données neuves —
`0/16 · 3 geplant · 13 frei`, et `0 + 3 + 13 = 16`.

## S-048 · UNE PLACE LIBÉRÉE EN COURS DE SEMAINE — **PASS** (mesuré à l'écran)

**SOLL :** le point de départ du covoiturage revient au domicile.

### La règle, et elle tient

`startpunktVon` : un départ **manuel** prime sur tout ; sinon le **logement
actif** ; sinon le **domicile**. « Actif » se juge au JOUR du trajet (`deckt`),
et c'est là que tout se joue.

Banc : 9 mesures (`s048-platz-frei-startpunkt.test.js`). Séjour du lundi au
**mercredi** :

| Jour | Point de départ |
|---|---|
| 10, 11, **12**.08 | **Herbergsweg 12** (le logement) |
| **13**.08 | **Wohnstraße 5** (le domicile) — sans aucun geste |

Le dernier jour est **inclus** : partir la veille serait une erreur d'un jour,
et le banc ③ la garde. Sont tenus aussi : un séjour sans date de fin ne se
termine pas tout seul, un logement **sans adresse** ne remplace pas le domicile
par du vide, et sans l'un ni l'autre l'app **l'avoue** plutôt que d'inventer.
**6017/6017**, lint 0.

### ⚠ CE SCÉNARIO N'EST PAS UN PASS

La session de production s'est fermée pendant ce scénario, et l'écran demande
e-mail et mot de passe. **Je ne saisis pas d'identifiants** — c'est une limite
que je ne franchis pas, même pour finir un test.

> Un banc vert n'est jamais un PASS. **S-048 reste DÛ au navigateur** : loger
> quelqu'un jusqu'au mercredi, ouvrir la Fahrgemeinschaft du jeudi, et lire
> l'adresse de départ à l'écran. Tout est en place pour le faire en quelques
> minutes une fois la session rouverte.

### Une limite du modèle, nommée — ce n'est pas un défaut

`startpunktVon` passe par `maUnterkunftAm`, qui ne lit que les **Belegungen**
(une ligne nominative par personne). Le modèle du concept 07.08 — les
**Zuordnungen** — ne porte que des **nombres** : « 3 geplant » ne dit pas
*lesquels*. Le covoiturage ne peut donc pas savoir que MA-01 précisément dort
sur place, et gardera son domicile comme point de départ.

Ce n'est pas un oubli de câblage : c'est la règle 20, *« pas un système
hôtelier »*. Mais l'effet pratique mérite d'être écrit — **un covoiturage
peut partir du domicile pour quelqu'un qui dort au chantier**, si personne n'a
saisi de Belegung nominative. À trancher par le propriétaire, pas par moi : soit on
accepte, soit `einquartieren` devient le geste obligatoire dès qu'un
covoiturage existe.

### LA MESURE À L'ÉCRAN — la réserve ci-dessus est levée

Session rouverte par le propriétaire. Le terrain portait déjà le cas : FINALTEST-MA-01
logé à UK-01 (**Bahnhofstrasse 20, Saarbrücken**) du 09 au **10.08**, MA-02 logé
depuis le 10.08 sans fin, MA-03 rentré chez lui le 09.

**A/B sur le MÊME jour — le 10.08 — et les mêmes personnes.** Une seule chose
change : la date de fin du séjour de MA-01.

| | Séjour jusqu'au **10.08** | Séjour jusqu'au **09.08** |
|---|---|---|
| Point de départ | **🏠 Start: FINALTEST-UK-01** | *(la ligne disparaît)* |
| Motif du groupe | ＋ **gleiche Unterkunft** | ＋ **gleiche Wohngegend** |
| Passager | **FINALTEST-MA-02** (+0 km) | **FINALTEST-MA-03** (+0 km) |
| Écarté, et pourquoi | MA-03 — *niemand aus derselben Gegend* | **MA-02** — *niemand aus derselben Gegend* |
| Trajet | −1810,8 km · 277,05 € | −1280,2 km · 195,87 € |

**Tout bascule ensemble, et dans le bon sens.** La place libérée ne se contente
pas de changer une adresse : le covoiturage **se recompose**. MA-02, qui loge
encore, devient celui qu'on ne peut plus regrouper ; MA-03, rentré chez lui,
rejoint MA-01 par le domicile. Le motif affiché passe de « même logement » à
« même quartier d'habitation » — l'app dit *pourquoi* elle regroupe, et le
pourquoi a changé.

**S-048 · PASS.** Terrain rendu : MA-01 est revenu à `09.08 → 10.08`.

> **Deux pièges d'instrument, tous deux à moi.** (1) Ma première écriture de la
> date n'a **pas** persisté — le champ écoute `onBlur`, et je n'envoyais que
> `change`. J'ai bien failli conclure « l'app ne recompose pas » sur une mesure
> qui ne mesurait rien. Le rechargement l'a démasqué : la valeur était revenue.
> (2) Avant cela, j'ai soupçonné un cache d'analyse — à tort. **La règle du
> S-141 a servi deux fois de suite : prouver que la mesure mesure, avant de lire
> ce qu'elle dit.**

## S-049 · L'EINSATZLEITUNG VOIT-ELLE LES LOGEMENTS ? — **PASS** · ET LE DÉFAUT n°107

**SOLL :** décision du 08.08 — **oui**.

### La réponse, mesurée à l'écran

Bascule sur le profil **Einsatzleitung** (« Profil wechseln »). Le menu porte la
section **UNTERKUNFT & FAHRTEN**, avec `Unterkunft` **et** `Fahrgemeinschaft`.
La décision du 08.08 est appliquée. **PASS.**

### DÉFAUT n°107 — la fiche annonçait moins que le profil ne peut

La fiche qu'on lit **avant** de choisir son profil s'était arrêtée à l'état
d'avant la décision :

> 🧭 **Einsatzleitung** — Cockpit · Planung · Bilanz · WhatsApp · Mitteilungen ·
> Anträge (nur Urlaub/Krank/Tausch)

**Ni logements ni covoiturage.** Deux conséquences réelles : celui qui choisit
son profil ignore qu'il aura la main sur les lits et les trajets ; et celui qui
cherche *« qui s'occupe des logements ? »* ne pensera pas à l'Einsatzleitung —
alors que la décision du 08.08 en fait justement ses **« deux satellites
d'exploitation »**.

**Miroir exact du S-087** : là, le libellé annonçait **plus** que la règle. Ici,
**moins**. Les deux se corrigent pareil — on écrit ce qui est vrai.

**Mesuré après correction, build `B17zjWOB` :**

> 🧭 **Einsatzleitung** — Cockpit · Planung · Bilanz · **Unterkunft &
> Fahrgemeinschaft** · WhatsApp · Mitteilungen · Anträge

Et la capture montre les **deux faces** de la décision sur le même écran :
l'Einsatzleitung qui les porte, et juste en dessous les deux profils **dédiés**
`Unterkunft` et `Fahrgemeinschaft` — « un profil à part », comme demandé.

Banc : 6 mesures (`n107-fiche-und-matrix.test.js`). Il ne garde pas *une
phrase* mais la **règle** : ③ **aucune fiche ne promet un domaine que son profil
n'a pas** — vérifié sur les treize profils —, ④ chaque profil dédié nomme son
métier, ⑤ aucun ne se présente muet. Traduit dans les cinq langues (la règle
« le vocabulaire né dans la logique se traduit » a d'ailleurs attrapé la
nouvelle fiche au vol). **6023/6023**, lint 0.

**Terrain rendu** : retour au profil Administrator.

## S-050 · LES COÛTS DE NUITÉE CHEZ LE STATISTIKER — **PASS**, sans défaut

**SOLL :** une seule fois, sur la bonne Baustelle.

**Mesuré à l'écran**, Kosten-Zuordnung, FINALTEST-UK-01 (12 places,
3 000 €/mois, août 2026) :

| Position | Montant |
|---|---|
| Unterkunft UK-01 · 2026-08 (**FINALTEST-BAU-001**) | **450,00 €** |
| Unterkunft UK-01 · 2026-08 (**FINALTEST-BAU-002**) | **300,00 €** |
| **Leerstand** UK-01 · 2026-08 | **2 250,00 €** |
| | **= 3 000,00 €** |

**Le loyer exact, pas un centime de plus.** « Une seule fois » ✓, « sur la
bonne Baustelle » ✓.

### Le calcul se refait à la main, et il est plus fin qu'il n'y paraît

BAU-001 occupe 3 places du 11 au 31 (**63 nuits-places**), BAU-002 en occupe 2
du 17 au 31 (**30**). Soit 93 sur 12 × 31 = 372 → **25 % du mois réellement
utilisé**. 3 000 × 25 % = **750 €**, répartis 3:2 entre les deux chantiers →
**450 / 300**. Le reste, **2 250 €**, est du Leerstand.

*Les nuits décident de la part du loyer qui sert ; les têtes décident du
partage entre chantiers.* Deux questions distinctes, deux clés distinctes.

### Et le Leerstand ne se répartit pas en douce

Bandeau de la Rentabilität, au même instant :

> — **2250,00 € nicht umgelegt** (Gemeinkosten, bewusst keiner Baustelle)

### Quatre lecteurs, un seul euro

Le même 2 250 € se lit à quatre endroits, tous concordants :

| Lecteur | |
|---|---|
| alerte Unterkunft (n°105) | « 2250,00 €/Monat für 9 leere Plätze » |
| KPI `LEERSTAND (BEZAHLT, UNBEWOHNT)` | inclus dans le total |
| position dérivée `Leerstand UK-01 · 2026-08` | 2 250,00 € |
| bandeau Statistik | « 2250,00 € nicht umgelegt » |

*C'est exactement ce que cette campagne cherche à obtenir — et ici, il n'y
avait rien à corriger.*

Banc : 8 mesures (`s050-unterkunft-kosten.test.js`), dont l'invariant
**somme des parts + Leerstand = loyer** sur quatre configurations
d'occupation, les ids déterministes (relancer n'empile pas de doublon) et
« maison pleine → plus de Leerstand du tout ». **6031/6031**, lint 0.

> **Une erreur de banc, notée dans le fichier.** Mon premier fixture donnait un
> contrat à `betragMonat` — champ qui n'existe pas : le loyer se lit
> `betrag + nebenkosten`. Le collecteur rendait un tableau **vide**, et les
> huit mesures échouaient d'un coup. Un banc qui ne mesure rien échoue
> bruyamment ; c'est sa qualité. Le commentaire reste dans le fichier.

---

# 12.08 · F07 · KRAFTSTOFF — S-053 ET LE DÉFAUT n°108

## D'abord, une erreur que je n'ai pas commise de justesse

Le terrain portait une transaction du **09.08** sans Beleg, et j'ai d'abord lu
« 09.08 → 12.08, donc J+3, donc l'étage 1 aurait dû partir ». Zéro `tankbeleg_
mahnung` au magasin : j'allais écrire un défaut. Le calcul exact :

    gesendetAm  2026-08-09T23:11:24Z
    maintenant  2026-08-12T~11:30Z
    écart       2 j 12 h  →  Math.floor = 2      **2 < 3**

L'étage n'était pas atteint. **La sentinelle avait raison, mon arithmétique en
jours-calendrier était fausse** — la règle compte des journées entières
écoulées. *Un défaut déduit d'un raisonnement, sans la mesure, est une opinion.*

## S-053 · le manager accorde un montant DIFFÉRENT, avec motif

**Geste** : Anfrage FINALTEST-MA-04, `Vorschlag 11,23 €` → freigegeben
**8,00 €**.

| SOLL (écrit avant) | Mesuré |
|---|---|
| ④ le motif est **obligatoire** | envoi tenté à vide : `status` reste `eingereicht`, `betragFreigegeben` reste `null`, le formulaire ne se ferme pas |
| ③ les deux montants côte à côte | `Vorschlag 11,23 €` \| `Freigegeben 8,00` — et le pied de page : *« Beide Beträge bleiben dauerhaft gespeichert »* |
| — | le libellé bascule : `BEGRÜNDUNG DER ABWEICHUNG (PFLICHT …)` |
| — | bandeau : `⚠ Abweichung zum Vorschlag: -3,23 € — bitte unten begründen (für Teamleitung/GF/Administrator sichtbar)` |
| ① le MA voit le **montant** | `Kraftstoff freigegeben: 8,00 €` ✓ |
| ② le MA voit le **motif** | **`Gesendet: 8,00 €. Bitte Tankbeleg einreichen.`** — rien d'autre |

## DÉFAUT n°108 — le refus total s'explique, le refus partiel non

L'app **arrache** le motif au gestionnaire : champ `Pflicht`, formulaire
bloqué sans lui, écart chiffré à l'écran. Puis elle le garde.

Le contraste tranche :

| Acte | Le motif part-il au MA ? |
|---|---|
| `ablehnen` — refus **total** | oui, depuis toujours : `text: "Grund: …"` |
| `annehmen` avec montant rogné — refus **partiel** | **non** |

Rogner 3,23 € sur une note de frais est un refus partiel. Il partait muet — et
la liste de ceux à qui l'on montrait le motif, *« Teamleitung/GF/Administrator »*,
omettait précisément **celui dont c'est l'argent**.

**Corrigé** : l'avis nomme l'écart et sa raison **quand il y a écart**. Sans
écart, la note reste interne — c'est le libellé même du champ
(*« dokumentiert die Annahme »*) ; l'envoyer à chaque fois serait du bruit,
pas de la transparence.

## Mesuré après correction — bundle `index-BjVEOOeJ.js`

Terrain neuf (FINALTEST-MA-05, `Vorschlag 20,00 €`), geste rejoué **à
l'écran**, freigegeben `14,00 €` :

```
titel : Kraftstoff freigegeben: 14,00 €
text  : Gesendet: 14,00 €. Abweichung zum Vorschlag (20,00 €): -6,00 €
        — Grund: kein Umweg gefahren, Standardroute abgerechnet.
        Bitte Tankbeleg einreichen.
```

8 mesures (`n108-der-teilweise-abschlag.test.js`) : l'écart en plus s'annonce
avec son signe, un centime n'est pas un écart (même seuil 0,005 que l'écran),
sans Vorschlag on n'invente pas d'écart, et l'Aufrechnung continue de se dire
en plus. **6039/6039**, lint 0.

> **RÉSERVE, la même qu'en S-043 et pour la même raison.** Ceci mesure
> l'ÉMISSION. L'affichage sur l'écran DU Mitarbeiter demande une session
> Mitarbeiter, que la campagne n'a jamais pu ouvrir.

**Terrain rendu** : l'Anfrage d'essai supprimée, MA-04 remise en `eingereicht`.

---

# 12.08 · F07 · S-054 → S-057 — LES TROIS ÉTAGES, ET LE DÉFAUT n°109

Terrain unique : Anfrage FINALTEST-MA-05, `Vorschlag 100,00 €`, accordée
**100,00 €**, sans justificatif — que j'ai ensuite fait **vieillir**. Pas de
fausse horloge : je date la transaction en arrière et je recharge. Le
déclencheur reste celui de la production, seule la donnée vieillit.

## S-054 · 100 € accordés, aucun justificatif — **PASS**

| SOLL | Mesuré |
|---|---|
| ① rien ne se passe encore | `bewegungen []` · solde **0** · `konto null` |
| ② aucune retenue créée | Lohnabzüge **1 → 1**, Rückzahlungen **2 → 2** (ceux d'avant) |
| ④ le badge informe, il ne prélève pas | `🚨 2 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt: …` · `BELEG FEHLT SEIT 0 TAGEN` · `verbuchtDifferenz: 0` |

*« PAS de blocage automatique » (Wortlaut 40) tient au pied de la lettre.*

## S-055 · J+3 — **PASS**

`total 211 → 212`. **Une** notification : `an: ma:0c5fz6o` (lui seul),
`prio: normal`, `Tankbeleg fehlt noch — … (3 Tage offen)`, id
`ks-beleg-mahnung:<belegId>:3`. Rechargement de l'écran : **212 → 212**, rien
ne se duplique.

## S-056 · J+7 — **PASS**

`212 → 213`. Priorité **montée** `normal → wichtig`, et contenu **autre** :
`Tankbeleg seit einer Woche offen — Ohne Beleg kann die Tankfüllung nicht
abgerechnet werden.` L'avis du J+3 reste à sa place, avec son propre id : ce
n'est pas un doublon, c'est l'historique.

## S-057 · J+14 — **PASS**, y compris l'exigence dure

`213 → 215` : deux avis, `kritisch` au Mitarbeiter et l'escalade
`dispo:kraftstoff` (*« FINALTEST-MA-05: 14 Tage ohne Beleg — bitte klären »*).

**Aucune transaction dupliquée** — relevé avant/après :

| | avant | après |
|---|---|---|
| transactions · Belege | 4 · 4 | **4 · 4** |
| transaction de MA-05 | 1 | **1** |
| somme des transactions | 129,32 € | **129,32 €** |
| bewegungen · Lohnabzüge · Rückzahlungen | 0 · 1 · 2 | **0 · 1 · 2** |

*Trois relances n'ont pas déplacé un centime.*

## Le piège du `TL`, et le vrai défaut à un pas de côté

150-SCENARIOS met `TL` dans la colonne profils de S-057. J'ai d'abord cru que
l'escalade J+14 devait viser le Teamleiter. **Le Wortlaut dit le contraire** —
*« rappels après délai, PAS de blocage automatique ; LE GESTIONNAIRE décide au
cas par cas »*. L'escalade vers `dispo:kraftstoff` est donc juste, et j'ai
failli écrire un faux défaut pour la deuxième fois de la journée.

Le Teamleiter manquait bien. Ailleurs.

### DÉFAUT n°109 — la liste exportée que personne n'a relue

Wortlaut §1, mot pour mot : *« Ce montant est **überwacht** par le
geschäftfürung, **le chef d equipe** et le statistiquer. »* Trois surveillants.
La liste en portait deux :

```js
export const KRAFTSTOFF_FREIGABE_UEBERWACHUNG = ["chefin", "statistiker"];
```

**L'historique du magasin signe l'omission** : six Freigaben passées, douze
avis émis, **pas un seul au Teamleiter**.

Deux choses rendent l'oubli grave plutôt que véniel :

**① L'écran le promettait.** Au moment de justifier un écart, le gestionnaire
lit : *« bitte unten begründen (für **Teamleitung**/GF/Administrator
sichtbar) »*. On lui disait que la Teamleitung verrait. Elle ne voyait rien.
Même maladie que le n°102 — une promesse écrite tient lieu de preuve.

**② Un banc gelait l'erreur.** Le n°53 avait exporté cette liste *précisément*
pour qu'elle soit relisable, et un test l'a verrouillée telle quelle :
`expect(...).toEqual(["chefin","statistiker"])`. Il recopiait le code au lieu
de citer la source — il ne prouvait que la **constance** de l'erreur.

> **Rendre une règle visible ne la vérifie pas.** Un banc qui reprend
> l'implémentation au lieu de l'exigence transforme un oubli en acquis.

## Mesuré après correction — bundle `index-DY7i1R6R.js`

Geste rejoué à l'écran, FINALTEST-MA-03, `Vorschlag 32,00 €` → **25,00 €** :

```
dispo:chefin       Kraftstoff-Freigabe: 25,00 €  ·  Vorschlag 32,00 € → freigegeben 25,00 €.
dispo:teamleiter   Kraftstoff-Freigabe: 25,00 €  ·  Vorschlag 32,00 € → freigegeben 25,00 €.
dispo:statistiker  Kraftstoff-Freigabe: 25,00 €  ·  Vorschlag 32,00 € → freigegeben 25,00 €.

ma:v8y10g5   Gesendet: 25,00 €. Abweichung zum Vorschlag (32,00 €): -7,00 €
             — Grund: Umweg nicht belegt, Standardroute abgerechnet.
```

Les n°108 et n°109 tiennent **ensemble**, sur le même geste. 5 mesures neuves
(`n109-der-dritte-aufseher.test.js`) + le banc du n°53 réaligné sur le
Wortlaut. **6044/6044**, lint 0.

**Terrain rendu** : les deux Anfragen d'essai supprimées, 3 transactions,
3 Belege, somme 29,32 €.

## F07 · état

**S-053 · S-054 · S-055 · S-056 · S-057 — les cinq joués.** Défauts n°108 et
n°109. Réserve d'ensemble, la même qu'en S-043 : tout ceci mesure l'ÉMISSION ;
l'écran du Mitarbeiter demande une session Mitarbeiter que la campagne n'a
jamais pu ouvrir.

---

# 12.08 · F02 · ABSENCES — S-020, AVEC SON CONTRÔLE

## D'abord, compter les portes

Avant de mesurer, la leçon du n°53 : *une règle métier vaut ce que vaut le
nombre de portes qu'elle garde.* Trois chemins écrivent un nom dans le plan :

| Porte | Gardée ? |
|---|---|
| saisie manuelle (`setP`) | oui — `planbarGrund` **et** `absenzGrund`, sur `gemeldet` **et** `abgerechnet` |
| assistant « 1-Klick einplanen » (`einplanen`) | oui — il passe par `setP` |
| « Team vom Vortag » (`teamVomVortag`) | oui — corrigé en JOSAN-P1-017, qui écrivait par `mut` en contournant `setP` |

## S-020 · un MA absent est quand même planifié — **PASS**

**Terrain** : `FINALTEST-MA-03`, Urlaub **genehmigt 12.08 → 14.08**. Geste :
l'ouvrir dans le Kasten de FINALTEST-BAU-007 (mercredi 12.08) et l'y saisir.

| SOLL (écrit avant) | Mesuré |
|---|---|
| le refus tombe | champ vidé, rien n'entre au plan |
| il nomme la **raison** | `Urlaub genehmigt` |
| il nomme **début et fin** | `12.08.26 – 14.08.26` |

```
⛔ FINALTEST-MA-03 kann nicht eingeplant werden — Urlaub genehmigt · 12.08.26 – 14.08.26
```

### Le contrôle, sans lequel la mesure ne vaut rien

Un champ resté vide peut aussi vouloir dire *« mes événements n'ont rien
déclenché »*. Même champ, mêmes événements, un nom **non absent** :

| Saisie | Résultat |
|---|---|
| `FINALTEST-MA-03` (Urlaub genehmigt) | refusé, champ vidé |
| `FINALTEST-MA-05` (libre) | **écrit** — plan mercredi : `Dorian Hellmann, FINALTEST-MA-04, FINALTEST-MA-05` |

*C'est le contrôle qui transforme une absence de réaction en preuve de refus.*

### Et le piège que j'avais nommé d'avance

J'avais écrit : *« si le refus n'agit que sur `gemeldet` et laisse passer
`abgerechnet`, l'absent est facturé sans avoir jamais été planifiable. »*
Mesuré sur le champ `wie gemeldet` (= `abgerechnet`) : **même refus, même
phrase**. La porte est fermée des deux côtés.

**Terrain rendu** : MA-05 retiré du plan, l'Antrag d'essai supprimé.

---

# 12.08 · S-019 ET S-015 — ET LE DÉFAUT n°110

## S-019 · l'Abwesenheit vue par le Lohn ET la Verwaltung — **PASS**

Le même écran, ouvert sous les deux profils, porte les mêmes faits :

```
🏖 URLAUB (GENEHMIGT) (1)    FINALTEST-MA-01 · 17.08.26 – 19.08.26 · kommend
🤒 KRANK (BESTÄTIGT) (1)     FINALTEST-MA-01 · 20.08.26 – 21.08.26 · kommend
⛔ NICHT VERFÜGBAR (0)
```

La décision du 08.08 est tenue : ni « la Verwaltung saisit, le Lohn devine »,
ni deux listes qui divergent.

## S-015 · Urlaub approuvé chevauchant une Schicht confirmée — **PASS**

**Terrain** : `b2:t2:p1 = bestaetigt 2026-08-12` — la Schicht de
FINALTEST-MA-04 du 12.08 est bel et bien **confirmée**. Geste : approuver un
Urlaub 12→13.08 depuis la Geschäftsführung.

Trois messages, aucun silence :

```
Antrag genehmigt
⚠ 1 geplante Schicht(en) — Einsatzleitung muss freigeben
🏖 2 Urlaubstag(e) vom Konto abgezogen
```

Et l'arbitrage existe vraiment, avec ses deux issues nommées :

> ⚖ **EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT (1)**
> *Der Urlaub ist genehmigt (Verwaltung, Tage abgezogen). Ob der Mitarbeiter
> WIRKLICH aus seinen geplanten Schichten geht, entscheidet die
> Einsatzleitung — sie weiß, ob die Baustelle ohne ihn hält. Bis dahin bleibt
> die Schicht unverändert stehen.*
> `✓ Freigeben — er geht aus der Schicht` · `✕ Ablehnen — Schicht bleibt`

## DÉFAUT n°110 — l'arbitrage ne disait pas ce qu'il faisait arbitrer

La ligne que lisait l'Einsatzleitung disait `FINALTEST-BAU-007 · 12.08.26`.
Rien de plus. **Deux situations très différentes s'y présentaient à
l'identique** : une Schicht seulement prévue, et une Schicht que le
Mitarbeiter avait **confirmée** — engagement pris, heures comptées, §3.4 qui
veut qu'une Schicht déplacée se re-confirme.

On lui demandait *« ob die Baustelle ohne ihn hält »* en lui cachant ce qui
distingue les deux camps.

### Deux raccourcis qui mentent — et pourquoi je ne les ai pas pris

| Raccourci | Ce qu'il aurait fait dire |
|---|---|
| `!unbestaetigt` | une Schicht **stornierte** passe pour confirmée (le drapeau ne se pose que sur ce qui compte) |
| `torBestaetigt` seul | « confirmée » sur un jour antérieur à l'obligation (*Bestand geschützt*) |

*Sur un écran de DÉCISION, une étiquette fausse est pire que pas d'étiquette.*
D'où trois états, dont `null` = **on ne sait pas, on n'écrit rien**.

### Et l'erreur que le banc n'a PAS vue

Premier essai : `if(!unbestaetigt && !wirk.zaehlt) return null`. **Six mesures
vertes** — ma semaine synthétique avait un statut comptant. À l'écran, une
Schicht confirmée dont le `wirk` ne compte pas sortait `null` : l'arbitrage
n'affichait plus que les **non** confirmées.

> Un écran qui ne sait montrer que la mauvaise nouvelle n'est pas neutre.
> Et c'est la production, pas le banc, qui me l'a appris — encore une fois.

Corrigé à la racine : la porte elle-même pose `zusagePflicht`
(`!nd && !ausfallBezahlt && basis.zaehlt`), là où `basis`, `nd` et
`ausfallBezahlt` existent. **Aucun second calcul de la même règle** — c'est la
faute que ce journal traque depuis le n°97.

## Mesuré après correction — bundle `index-IrhEY8bm.js`

```
FINALTEST-BAU-001 · 10.08.26 · ⏳ nicht bestätigt
FINALTEST-BAU-001 · 11.08.26 · ✓ bestätigt
FINALTEST-BAU-007 · 12.08.26            ← conflit figé AVANT la correction
```

Le `⏳` du 10.08 n'est pas un hasard, et il vaut mieux que l'étiquette : `conf2`
donne cette Schicht `bestaetigt`, **mais sur la version `20:00-05:00`** ; le
plan porte aujourd'hui `22:00 - 05:00`. La Schicht a bougé depuis la promesse,
donc l'engagement ne vaut plus — la règle de S-005 tient jusque dans cette
étiquette.

**Portée, dite franchement** : les Schichten d'un conflit sont figées à
l'approbation. La correction ne vaut donc que pour les conflits **à venir** ;
la troisième ligne ci-dessus le montre et restera muette.

7 mesures (`n110-arbitrage-kennt-die-zusage.test.js`), dont les deux pièges et
le cas que le banc avait manqué. **6051/6051**, lint 0.

**Terrain rendu** : trois Anträge d'essai supprimés, leurs conflits retirés,
les comptes d'Urlaub remis à l'état initial (seul `22zxqsj` conserve ses 3
jours d'origine).

---

# 12.08 · S-017 — ET LE DÉFAUT n°111, UN JOUR PAYÉ DEUX FOIS

**Terrain** : `FINALTEST-MA-01`, **Vollzeit 168 h** (donc Krank payé, n°64),
Urlaub genehmigt **17.–19.08**, puis Krank genehmigt le **18.08** — au milieu
du congé déjà accordé.

## La mesure, sur le document de paie

```
Di  18.08.  Urlaub  —  —  —  8  …  Urlaub
Di  18.08.  Krank   —  —  —  8  …  Krank

Grundlohn  79 h × 18,00 €  =  1 422,00 €
Krank 24 h  ·  Urlaub 24 h
```

**Seize heures pour une journée de huit — 144,00 € versés en trop**, sur un
seul jour et un seul Mitarbeiter. Et le Nachweis est le document qui part chez
le conseiller fiscal.

L'ironie tient en trois lignes d'écart : le même écran énonce
*« …tag ist EIN Tag, er darf nicht in beiden Dokumenten zählen. »* La règle
était écrite, affichée — et pas appliquée ici.

`kategorienAusDaten` empilait une entrée par Antrag et par jour ; rien, ensuite,
ne dédoublonnait. **Cinq lecteurs** puisaient à cette source.

## Quelle catégorie l'emporte ?

Le Wortlaut ne tranche pas ce cas. La priorité est donc **exportée et
commentée**, pas enfouie dans une comparaison — leçon du n°53, et du n°109 où
une liste enfouie n'avait jamais été relue :

```js
export const KATEGORIE_VORRANG = ["Büro", "Krank", "UP", "Urlaub"];
```

*Büro* — un jour réellement travaillé et validé n'est pas une absence.
*Krank* — subi, jamais choisi ; et c'est lui qui doit rendre le jour d'Urlaub,
pas l'inverse : **un arrêt ne se paie pas avec ses congés**.
*UP* — la Schulung est ordonnée par la maison. *Urlaub* — le plus rendable.

Et l'évincée est **nommée** sur la ligne (`statt Urlaub`) : trancher en
silence remplacerait un défaut par un autre.

### Mesuré après correction — bundle `index-CyFObHhq.js`

```
Di  18.08.  Krank STATT URLAUB  —  —  —  8  …  Krank
```

| | avant | après |
|---|---|---|
| lignes le 18.08 | 2 | **1** |
| Ges. Lohn Stunden | 79 | **71** |
| Grundlohn | 1 422,00 € | **1 278,00 €** |
| Urlaub | 24 h | **16 h** |
| Krank | 24 h | 24 h |

`79 − 71 = 8 h × 18,00 € = 144,00 €`, au centime.

## La seconde moitié : le compte ne suivait pas

Une fois le doublon retiré, **le Nachweis comptait 2 jours d'Urlaub et le
compte de la Verwaltung toujours 3** (`genommen: 3`). Deux lecteurs, deux
réponses — la maladie que ce journal traque depuis le n°97.

**On ne réécrit pas un compte de congés tout seul.** C'est la doctrine du
n°33 : le congé accordé ne retire personne du plan de lui-même, l'homme
tranche. Rendre un jour est de la même eau — la Verwaltung sait s'il y avait
un Attest. Ce qui n'était pas acceptable, c'est qu'elle ne le **sache** pas :
le trou n'était pas la règle, c'était le **déclencheur**.

Deux portes mènent à ce fait, et les deux sont gardées : l'approbation d'un
Antrag, et la saisie téléphonique qui vaut immédiatement.

### Et la faute que j'ai refaite

Premier envoi, id `krank-im-urlaub:<antragId>` — **le même pour les deux
profils**. Mesuré : `223 → 224`, seul le Lohn servi, la Verwaltung muette. Le
n°60 l'avait pourtant écrit dans ce dépôt : *« l'id porte le destinataire ;
sans lui, le second avis écrase le premier »*.

> **Une leçon déjà écrite ne protège personne tant qu'on ne la relit pas.**

Corrigé, et re-mesuré sur `index-BmlACTei.js` : `224 → 226`, les deux profils
servis, ids distincts.

### La règle a ensuite quitté le composant

Elle vivait dans `App.jsx` — donc **aucun test ne pouvait la lire**, ce que je
reprochais au n°109 six heures plus tôt. `KRANK_IM_URLAUB_EMPFAENGER` et
`urlaubstageImKrank` vivent désormais dans `modules/abwesenheit/logic.js` ; le
composant ne fait plus que les appeler au bon moment.

**19 mesures neuves** (`n111-ein-tag-zaehlt-einmal` 10 + `n111-krank-im-urlaub`
9), dont — non sans ironie — *« deux congés qui se recouvrent : le jour ne
compte qu'une fois »*, pour ne pas rater le double comptage dans le correctif
du double comptage. **6070/6070**, lint 0.

**S-017 · PASS**, ses quatre SOLL tenus.

**Terrain rendu** : le Krank d'essai supprimé, les avis de test retirés, les
deux Anträge d'origine intacts.

---

# 12.08 · S-018 — ET LE DÉFAUT n°112, LA PROMESSE QUE PERSONNE NE TENAIT

L'app dit au Mitarbeiter, mot pour mot, au moment où il déclare sa maladie :

> **« Die AU kannst du auch später nachreichen. »**

La phrase est juste — on ne bloque pas un malade pour un papier. Mais rien ne
réclamait ce papier.

## La mesure

**Terrain** : `FINALTEST-MA-03`, Krank **genehmigt 03.–05.08**, **sans AU**.
Neuf jours plus tard :

| | |
|---|---|
| notifications | **223 → 223** — aucune |
| écran Abwesenheiten | **ne l'affiche même pas** |

Le second point est le pire. La vue filtre sur *« nur aktuelle & kommende »* :
**un Krank passé sortait du champ AVEC son justificatif jamais fourni.** Le
dossier ne devenait pas urgent, il devenait invisible.

Et pendant ce temps l'argent était parti : en Vollzeit le Krank est payé dès
l'approbation (n°64), AU ou pas. *On promettait un rattrapage que personne
n'organisait, et on payait sans pièce.* Famille du n°102 — une phrase à
l'écran tient lieu de mécanisme.

## Ce qui a été fait, et ce qui a été refusé

**Refusé** : bloquer, ou retenir la paie. Le Wortlaut est constant pour le
Tankbeleg — *« rappels après délai, PAS de blocage automatique ; le
gestionnaire décide au cas par cas »* — et il n'y a aucune raison d'être plus
dur avec un arrêt maladie qu'avec un plein d'essence.

**Fait** : une sentinelle, quatrième du nom, à côté de ses sœurs Kraftstoff,
Material et Fuhrpark. Trois étages **3 · 7 · 14 jours**, l'étage ATTEINT et
non tous les étages franchis. Et une liste visible qui **ignore le filtre à
dessein** : un dossier sans pièce ne disparaît pas parce que la date est
passée.

## Mesuré à l'écran — bundle `index-fP5REzWB.js`

| Étape | Mesure |
|---|---|
| 9 jours | `223 → 224` · `ma:v8y10g5` · `wichtig` · *AU-Bescheinigung seit einer Woche offen* |
| vieilli à 18 jours | `224 → 227` · `kritisch` au MA **+** escalade `dispo:verwaltung` **et** `dispo:lohn` |
| la liste | `KRANKMELDUNG OHNE AU-BESCHEINIGUNG (2)` · `🤒 FINALTEST-MA-03 · 03.08 – 05.08 · 9 Tage ohne AU · ERINNERT · 7 TAGE` |
| **AU déposée** | la section retombe à **(1)**, MA-03 en sort, `227 → 227` — **on cesse de harceler qui a fourni** |

Les ids d'escalade portent le rôle (`…:14:verwaltung`, `…:14:lohn`) : la
leçon que le n°111 m'a coûtée le matin même, appliquée du premier coup.

## Sur le SOLL ④, et je le dis plutôt que de le glisser

J'attendais *« au dépôt, l'effet paie s'applique rétroactivement »*. **Il n'y a
rien de rétroactif à déclencher** : le Krank est payé dès l'approbation, AU ou
non. Le SOLL supposait une retenue qui n'existe pas — et ne doit pas exister.
Ce qui manquait n'était pas un rattrapage de paie, c'était la réclamation du
document. C'est ce qui a été livré.

**10 mesures** (`n112-au-nachreichen.test.js`), dont *« trop tôt pour rappeler
≠ absent de la liste »* — la moitié du défaut tenait dans cette nuance.
**6080/6080**, lint 0.

**S-018 · PASS.** **Terrain rendu** : le Krank d'essai supprimé, les avis de
test retirés (223).

---

# S-013 · LE SAKRA TOMBE MALADE — DÉFAUT n°341
<!-- renuméroté le 26.08 : ce défaut portait le n°108, qui désignait aussi
     « le refus partiel » du Kraftstoff (S-053). Le plus récent bouge
     (git : 13.08 00:46 contre 12.08 22:14). Rien d'autre n'a changé. -->

**SOLL :** l'équipe **perd** son Sakra → alerte « Sakra-fähig » sur les
candidats.

## Ce que l'app savait déjà du Sakra

La pastille existe, et sa condition est juste :

```js
!hatSakra && m && isSakraFn(m.funktion)   // ⭐ Sakra-fähig
```

avec l'infobulle « Dem Team fehlt ein Sakra — dieser Kandidat kann es
stellen ». **Tout le scénario tient donc à `hatSakra`.**

## DÉFAUT n°341 — le Sakra malade comptait encore

```js
const hatSakra = team.some(p => isSakraFn(p.perDay[d].funktion));
```

**Rien que la fonction planifiée.** Un Sakra déclaré malade garde sa ligne au
plan et sa fonction « 150 SA » — donc `hatSakra` restait **vrai**, l'écran
affichait **« ⭐ Sakra ok »**, et **aucun candidat ne recevait la pastille**.
Précisément la situation où elle sert.

**L'information manquante était à dix lignes.** La même fonction appelle
`isAbsent(abs, n, dd)` pour bâtir la liste « nicht frei ». La donnée était là ;
personne ne l'interrogeait ici. *Troisième forme de défaut de ce projet : la
règle est juste, la donnée est présente, mais rien ne l'appelle quand le fait
arrive.*

**Et la conséquence est en cascade** : l'équipe part sans Sakra, donc **sans
responsable du Leistungsnachweis** — le circuit LN s'ouvre sur un trou, en
silence.

**Corrigé** : la règle vit désormais dans `teamHatSakra` (pure, testable) et
consulte les absences. La personne **effective** d'une ligne est
`abgerechnet || gemeldet` — le remplaçant prime sur le remplacé, même
convention que `weekEinsaetze` : **un Ersatz déjà saisi rend son Sakra à
l'équipe, sans rien réclamer.**

Banc : 9 mesures (`n341-sakra-krank.test.js`), dont ③ l'Ersatz qui rend le
poste, ④ le remplaçant lui aussi absent, ⑦ deux Sakras dont un malade, et
⑨ « sans absences connues, la fonction fait foi » — aucune régression sur le
cas courant. **6089/6089**, lint 0. Déployé (`B3s5cozJ`).

## LA MESURE À L'ÉCRAN — **PASS** sur le point décisif

Session rouverte. **FINALTEST-MA-02** (150 SA sur BAU-001) déclaré malade le
10.08 par le chemin réel du scénario : Anträge → « ☎ Telefonisch gemeldet —
Absenz erfassen ». Les Krankmeldungen valent immédiatement.

Assistant de planification du 10.08, en tête de la liste des candidats :

| | Badge de l'équipe |
|---|---|
| absence **active** | **⚠ kein Sakra** |
| absence **stornierte** (contre-mesure) | **⭐ Sakra ok** |

**Le badge bascule dans les deux sens**, sur le même jour et la même équipe —
seule l'absence change. Et la liste des indisponibles le dit avec son motif :
**« FINALTEST-MA-02 · Krank »**.

## Ce qui reste sans preuve à l'écran, et pourquoi

La pastille **« ⭐ Sakra-fähig »** n'a pas pu être observée : elle exige un
candidat **libre** dont la fonction Stammdaten est Sakra, et il n'en existe
aucun sur ce terrain — les 67 candidats du jour sont soit non qualifiés, soit
déjà planifiés (MA-01, MA-03, MA-04), soit malades (MA-02).

> Sa condition tient en une ligne — `!hatSakra && isSakraFn(m.funktion)` — et
> le seul terme qui était faux, `hatSakra`, est désormais mesuré à l'écran dans
> ses deux états. **Je ne l'écris pas comme vu ; je dis ce qui est prouvé et ce
> qui ne l'est pas.**

**Terrain rendu** : l'absence de test est **stornierte** (elle ne compte plus,
`buildAbsences` ne retient que `genehmigt`) et reste lisible au Verlauf.

## DÉCISION DE LE PROPRIÉTAIRE (12.08) — un BÜP ne remplace pas un Sakra

La question méritait d'être posée : le n°94 venait d'établir l'inverse pour le
**Leistungsnachweis** — le BÜP (325/350) le **porte** comme le Sakra.

> **« non c'est bon — un BÜP ne peut pas remplacer un Sakra »**

**Porter le justificatif ≠ tenir le poste.** La règle est écrite dans
`teamHatSakra` et gardée par trois bancs (⑩⑪⑫), parce que les deux notions se
ressemblent assez pour qu'un futur refactor veuille les « unifier » — et cela
laisserait partir une équipe sans Sakra en croyant l'avoir.

---

# S-051 · LE CONDUCTEUR DEMANDE DU CARBURANT — **PASS**, sans défaut

**SOLL :** la demande entre dans la file du manager.

**Joué de bout en bout à l'écran**, par le chemin réel : vue Mitarbeiter de
FINALTEST-MA-01 → Anträge → ⛽ Kraftstoff → « + Neue Anfrage ».

## L'assistant en cinq étapes, et ses deux garde-fous

`1 Schicht · 2 Start · 3 Umwege · 4 Fahrzeug · 5 Senden`

**Il m'a refusé le passage à l'étape 2**, et il avait raison :

> **« Ziel-Adresse muss genau sein: Straße + Ort »**

L'adresse du chantier était *« an der modqu 3 »* — sans ville. Le refus est le
garde-fou n°76, annoncé d'avance dans l'aide de l'écran (« Straße UND Ort sind
Pflicht … sonst kann die Anfrage nicht gesendet werden »). J'ai complété comme
l'aurait fait le conducteur — et l'app a **normalisé** au passage :
« Modqu » → **« An der Modau 3, 66111 Saarbruecken »**.

Second garde-fou, visible dans la liste des véhicules :

> DA-AB 2070 · **⛔ TÜV** — *TÜV abgelaufen — bitte melden*

## Ce que le manager reçoit

| | |
|---|---|
| Demandeur | **FINALTEST-MA-01 · EINGEREICHT 01:12** |
| Schicht | FINALTEST-BAU-006 · Sonntag 09.08.26 · 18:00-02:00 |
| Trajet | Nuernberger Str. 10, Nuernberg → An der Modau 3, Saarbruecken · ↩ und zurück |
| Véhicule | Auto · DA-AB 1070 · 8 l/100 km |
| Distance | **≈ 760,2 km** |
| Proposition | **121,63 €** |
| Décisions | ✓ Annehmen · ✕ Ablehnen |

**Le compteur de la file est passé de « 1 offen » à « 2 offen ».**

Le calcul se refait à la main : 760,2 km × 8 l/100 km = **60,8 L**, à ~2,00 €/L
→ **121,63 €**. Et l'écran ne le fait pas passer pour une facture : *« 💡
Vorschlag — wird von der Disposition geprüft »*, puis, côté manager, *« der
Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst »* — le
champ « Freigegeben » est modifiable, pré-rempli à 121,63.

## Le refus exige son motif, et le dit

Pour rendre le terrain, j'ai refusé la demande. L'app a réclamé :

> **ABLEHNUNGSGRUND (PFLICHT — DER MITARBEITER SIEHT IHN)**

*Non seulement le motif est obligatoire, mais l'écran prévient qu'il sera lu par
la personne concernée.* C'est la règle « un refus exige son motif » (09.08),
appliquée ici avec sa conséquence annoncée.

**Terrain rendu** : file revenue à **(1 offen)** — son état d'avant. La demande
refusée reste lisible avec son motif ; rien ne disparaît.

**Aucun défaut. Aucun code modifié.**

## QUESTION DE LE PROPRIÉTAIRE · « les Kosten du carburant remontent-elles au Statistik ET au Lohn ? »

**Oui aux deux — et ce sont deux circuits différents, pour deux faits
différents.** Mesuré à l'écran, pas cité de mémoire.

### 1 · Vers le STATISTIK — le coût du chantier

Écran **Kosten-Zuordnung**, positions dérivées `[kraftstoff_anfrage]` :

| Position | Montant | État |
|---|---|---|
| Kraftstoff **FINALTEST-MA-01 — FINALTEST-BAU-002** | 0,42 € | bestätigt |
| Kraftstoff **FINALTEST-MA-01 — FINALTEST-BAU-001** | 0,42 € | bestätigt |
| Kraftstoff **Dorian Hellmann — FINALTEST-BAU-007** | 28,48 € | bestätigt |

Chaque demande **libérée** devient une position **nommée** — qui a roulé, pour
quel chantier — et part dans la Rentabilität par la catégorie `kraftstoff`.
Le collecteur est `kostenAusKraftstoff` (`sammler.js`), au même titre que
Material, Schulungen, Ereignisse et Unterkunft.

### 2 · Vers le LOHN — la retenue sur salaire, et seulement la différence

Écran **Lohn (automatisch) → Abzüge → 💶 KRAFTSTOFF-ABZÜGE (1)** :

> **FINALTEST-MA-01 · 0,12 € · 2026-08 · Tankbeleg-Differenz · ✓ ABGEZOGEN**
> *vorgeschlagen von Administrator · 09.08. 18:57 — ✓ Lohnbuchhaltung 09.08. 18:57*

Et la règle est écrite au-dessus de la liste :

> « Offene Tankbeleg-Differenzen, die der Kraftstoff-Manager **zum Abzug
> vorschlägt**. **Erst deine Bestätigung** zieht den Betrag ab UND setzt das
> Kraftstoff-Konto des Mitarbeiters auf 0. Lehnst du ab, bleibt die Differenz
> offen. »

**Ce n'est donc pas le carburant qui part au Lohn — c'est la DIFFÉRENCE entre
ce qui a été libéré et ce que le justificatif prouve.** Le Kraftstoff-Manager
*propose*, la Lohnbuchhaltung *décide*, et la trace porte les deux noms avec
leurs horodatages. Un refus laisse la différence ouverte — rien ne s'efface.

### Les deux ne se confondent pas

| | Statistik | Lohn |
|---|---|---|
| Ce qui remonte | le **coût** libéré | la **différence** non justifiée |
| Rattaché à | la **Baustelle** | le **Mitarbeiter** |
| Qui décide | le Kraftstoff-Manager (Freigabe) | la Lohnbuchhaltung (Bestätigung) |

Côté Mitarbeiter, le miroir existe aussi : **« MEIN KRAFTSTOFF-KONTO −0,59 € —
Offene Differenz, wird mit der nächsten Freigabe verrechnet »**, et l'historique
*« 0,12 € wurden mit deinem Lohn verrechnet (2026-08) — bestätigt von
Lohnbuchhaltung »*. **La personne voit ce qu'on lui retient, et par qui c'est
décidé.**

---

## 13.08 · DÉFAUT n°113 — LE MOIS DE PAIE S'ARRÊTAIT AU BRUTTO

**Trouvé par le propriétaire**, pas par un scénario : « dans le Lohn je ne vois pas de
Abzüge et de montant avant et après les Abzüge comme je l'ai demandé ». Sa
demande du 11.08 était écrite mot pour mot dans le code, en commentaire :

> « on doit voir le montant SANS Abzüge, après le montant AVEC Abzüge » — et
> « ça doit être dans Lohn »

Le n°72 y avait répondu. **Dans le seul `Mitarbeiter-Verlauf`** — celui qui
montre UN employé à la fois. Le tableau qu'on lit le jour de la paie, le
`Lohn-Monat`, s'arrêtait à la colonne Brutto.

### Mesuré à l'écran, des deux côtés, avant correction

| Onglet Abzüge — FINALTEST-MA-01 | | |
|---|---|---|
| Vorschuss | 150,00 € | ✂ ABGEZOGEN · 2026-08 |
| Vorschuss | 300,00 € | ✂ ABGEZOGEN · 2026-08 |
| Kraftstoff | 0,12 € | ✓ ABGEZOGEN |

| Onglet Lohn-Monat — même personne, même mois |
|---|
| `333,28 € Brutto` — **et rien d'autre** |

**450,12 € coupés sur août, et le tableau d'août n'en disait pas un mot.** Le
montant réellement dû — ici NÉGATIF, un reste à devoir — n'était calculé nulle
part. On ne pouvait pas savoir quoi virer.

### Cinq sorties, pas une

Le défaut ne tenait pas à une colonne oubliée mais à un **chemin** : l'écran,
le PDF, l'Excel, le CSV et le DATEV lisaient tous un `res` qui ignorait les
retenues. Le CSV du Verlauf portait pourtant ce commentaire, écrit le 11.08 :

> « un export qui s'arrête au Brutto oblige le Steuerberater à demander le
> reste par téléphone »

…pendant que `csvMonat`, celui de **tout le mois**, s'y arrêtait.

**Même famille que le n°96** (« le n°50 n'avait été corrigé qu'à un endroit »).
D'où la forme de la correction : `abzuegeJeMitarbeiter` lit les deux sources —
celles de l'onglet Abzüge, jamais un second calcul — et `mitAbzuegen` les fait
entrer **une seule fois** dans `res`. Les cinq sorties le lisent ; la sixième
qu'on ajoutera l'aura sans qu'on y pense.

### Deux défauts DANS la correction, trouvés en la vérifiant

1. **La classe `red` ne colorait rien sur une cellule de tableau.** Elle
   n'existe que pour `.wchip`, `.kf-zahl b` et `.btn-mini`. Un versement de
   −116,84 € — un salarié qui doit de l'argent à la maison — s'affichait dans
   le même bleu marine que les montants ordinaires. **Le n°72 l'avait déjà
   posée ainsi dans le Verlauf : jamais rouge depuis.** Une règle `td.red`
   répare les deux écrans.
2. **Deux signes moins différents** côte à côte (`−450,12` en U+2212,
   `-116,84` en ASCII). Uniformisés — puis j'ai cassé le signe de la colonne
   Abzüge en le faisant (`minus()` sur un nombre positif ne trouve rien à
   remplacer), mesuré à l'écran, et corrigé.

### Vérifié en production après déploiement

```
EINSÄTZE  NETTO H  GRUNDLOHN  ZUSCHLÄGE  BRUTTO €   ABZÜGE      AUSZAHLUNG €
   2      15:00    270,00 €    63,28 €   333,28 €  −450,12 €    −116,84 €   ← rouge
   1       7:30      0,00 €        –       0,00 €      –           0,00 €
   2      15:00      0,00 €        –       0,00 €      –           0,00 €
   5      37:30    270,00 €    63,28 €   333,28 €  −450,12 €    −116,84 €   ← Summe
```

Couleur mesurée : `rgb(162, 51, 47)` = `C.red`. **PASS à l'écran.**

### Un choix à valider

La ligne DATEV de la retenue part sous la **Lohnart 2000**, en négatif,
libellée `Abzuege (Vorschuss/Kraftstoff)`. Aucune ligne quand il n'y a rien à
retenir. **À confirmer avec le Steuerberater** — c'est une convention que j'ai
choisie, pas une règle qu'on m'a donnée.

**Bancs :** `src/modules/lohn/__tests__/n113-abzuege-lohn-monat.test.js` — 15
cas, dont les cinq sorties et le mois voisin qui ne doit pas déborder.

---

## 13.08 · S-097 joué à l'écran — DÉFAUT n°114 : LE CADRE N'AUGMENTAIT JAMAIS

Reprise de la série **S-091 → S-150**, celle que ce journal reconnaît n'avoir
jamais ouverte dans l'app. `FINALTEST-PROJEKT-001` portait déjà l'état laissé
par S-092 → S-097 : le Nachtrag est `genehmigt`. C'est justement ce que
S-097 demande de vérifier. Le Wortlaut (Grand scénario n°11) dit :

> Après `genehmigt` : **cadre contractuel augmenté** · Statistik reçoit la
> nouvelle recette · LN/Facturation peut la traiter

### Mesuré avant correction

| | |
|---|---|
| BUDGET (€, VOM KUNDEN) | 600,00 € |
| Ist (70 h corrigées) | 1 750,00 € |
| NACHTRÄGE | N-001 **950 €** · N-002 **500 €** — les deux `GENEHMIGT` |
| Écran | `292 % · Rest: −1150,00 €` · `BUDGET ÜBERSCHRITTEN: 1150,00 €` |

**Le client avait signé 1 450 € de plus, et l'app annonçait un dépassement de
1 150 € sur le cadre du premier jour.** Le vrai cadre vaut 2 050 € : 85 %
consommés, 300 € de reste. Un chef de projet qui lit « dépassé de 1 150 € »
arrête un chantier qui se porte bien — ou réclame un avenant déjà signé.

Et l'app l'écrivait elle-même, deux centimètres plus bas :

> « Genehmigte Nachträge zählen zum Erlös des Projekts »

Elle le disait. Elle ne le faisait pas. `nachtragErloesCt` existait et servait
déjà au forecast ; **personne ne l'appelait dans `budgetStand`**.

### Le deuxième défaut — celui qui a fait échouer ma première correction

Bancs verts, **production inchangée** : toujours 292 %. La cause tient en une
ligne : un Nachtrag **enregistré** porte `betrag`, en euros. `betragCt`
n'existe que sur les candidats détectés et sur les copies converties à la volée
par l'écran (`{...n, betragCt: betrag * 100}` — deux fois dans
`ProjekteBereich`). Toute fonction lisant `betragCt` sur des Nachträge venant
du stockage lisait donc **zéro, silencieusement**.

Mes fixtures portaient `betragCt`. La réalité non. **Un banc vert n'est pas un
PASS** — la règle de ce test final, vérifiée sur mon propre travail.

Une troisième conversion à l'appel aurait marché ; la quatrième aurait été
oubliée. `betragCtVon()` lit les deux formes, une fois pour toutes, et les
quatre lecteurs de `betragCt` de `nachtrag.js` passent par elle.

### Vérifié en production après déploiement

```
85 % · Rest: 300,00 €
Rahmen: 2050,00 € (600,00 € + 1450,00 € genehmigte Nachträge)
MARGE GESICHERT: -300,00 €
```

`BUDGET ÜBERSCHRITTEN` a **disparu** — vérifié à l'écran, liste ET vue ouverte.
La marge reste à −300 € : 1 450 € acquis contre 1 750 € de coûts. C'est un
autre fait, et il ne fallait pas l'effacer en corrigeant le cadre.

**Le candidat Nachtrag change de nature au lieu de se taire** : `bd:100`
(« dépassé, réclame un avenant ») devient `bd:80` (« 85 % du cadre »). Le
projet n'est plus en faute, mais il approche de son plafond élargi — et le
message nomme le nouveau cadre, décomposé.

**PASS à l'écran pour S-097.**

**Bancs :** `src/modules/projekte/__tests__/n114-nachtrag-rahmen.test.js` —
15 cas, dont la forme réelle des données et les deux formes côte à côte.

---

## 13.08 · S-098 et S-099 à l'écran — DÉFAUT n°115 : UN REFUS SANS UN MOT

### S-099 — `abgerechnet` · **PASS**

N-002 (500 €) passé à `ABGERECHNET` d'un clic. Son bouton disparaît ensuite —
c'est un état terminal (`NACHTRAG_UEBERGANG.abgerechnet = []`). Le cadre reste
à **2 050 €** : un accord facturé reste un accord.

### S-097 — « Statistik reçoit la nouvelle recette » · **PASS**

Mesuré dans `Rentabilität je Baustelle` :

```
⚖ Nachträge (genehmigt): 1450,00 € — FINALTEST-PROJEKT-001 (DB Netz): 1450,00 € · 2×
  — zusätzlicher Erlös der Maßnahmen (Modul Projekte)
```

Le pont existe (n°108 de la session parallèle) et il est **volontairement à
part** des colonnes Baustellen, pour que « Erlöse = Rechnungen » reste vrai.
Décision assumée, pas un défaut — et le bandeau compte bien N-002 devenu
`abgerechnet`.

### S-096 — « avant genehmigt, aucune recette acquise » · **PASS**

N-003 créé à 200 € : l'en-tête affiche « 1450,00 € genehmigt, **200,00 € noch
offen** » et le cadre **ne bouge pas**. Une demande n'est pas une commande.

### S-098 — un non-GF ne décide pas · **PASS**

Joué en changeant réellement de profil.

| Profil | Entrées de menu | Boutons sur N-003 `eingereicht` |
|---|---|---|
| **Projektmanager** | 19 | `→ zur Prüfung geben` seulement |
| **Administrator** | 147 | `→ genehmigt (Kunde)` · `→ abgelehnt (Kunde)` · `→ zur Prüfung geben` |

Et la règle ne tient pas qu'à l'écran — vérifié dans le code, elle vit à trois
niveaux : le droit `nachtrag_entscheiden`, puis `nachtragUebergangFehler(…,
{ istGf })`, puis `istGf` repassé au repository qui revérifie. La fiche du
profil le dit aussi : « Nachträge erkennen, **einreichen**, exportieren » —
jamais *genehmigen*.

### Le défaut, trouvé en refermant le dossier

Pour rendre l'état propre, j'ai refusé N-003. **Un clic, et c'était fait.**
Aucun dialogue — `prompt`, `confirm` et `alert` étaient interceptés pendant la
mesure, rien n'est venu. 200 € que la maison renonce à facturer au client, et
pas une ligne pour dire pourquoi.

**Toute la plomberie existait** : la commande accepte `notiz`, le repository
l'écrit dans le `verlauf` du Nachtrag *et* dans l'événement (`grund`). Seul
l'écran ne la produisait jamais — il appelait la commande sans elle. **Une
valeur sans PRODUCTEUR**, le pendant exact des « valeurs sans consommateur »
que ce test final trouve partout ailleurs.

Décision du 09.08 : « un refus exige son motif ». Et la leçon de S-098, jouée
deux heures plus tôt : la règle vit dans la **commande**, pas dans le
formulaire — un garde-fou que l'écran est seul à tenir n'en est pas un.

### Vérifié en production après déploiement

Sans motif, le refus est refusé — N-003 **reste `EINGEREICHT`** :

```
Eine Ablehnung braucht ihren Grund — er steht im Verlauf und geht an den Projektmanager
```

Avec son motif, il passe **et se lit sur la carte** :

```
N-003  ABGELEHNT  200,00 €
⚖ Abgelehnt · Administrator — Kunde verweist auf den Pauschalpreis vom 02.08.
```

Accorder n'exige aucun motif : le client a dit oui, c'est le fait. Le champ
reste offert (un numéro de commande client y a sa place), mais rien n'oblige.

**Bancs :** `src/lib/__tests__/n115-nachtrag-ablehnung-grund.test.js` — 10 cas,
dont « le motif ne rachète pas un droit manquant » (S-098 tient) et « ni un pas
interdit par le circuit ».

---

## 13.08 · S-100 joué à l'écran — LE FAUX NACHTRAG INTERDIT · **PASS**

Wortlaut, Grand scénario n°12, **bloquant** : 100 h contractées, 80 h faites —
« donc aucun dépassement contractuel » — mais Unterkunft chère, Kraftstoff
élevé, Fuhrpark trop cher, Lohn élevé. Attendu : `Statistik → chantier
potentiellement Rot` **et** `Projekte → KEIN NACHTRAG`.

`FINALTEST-PROJEKT-002` créé en production : DB Netz, P-002, budget 4 000 €,
Soll **100 h** à 30 €/h sur le code 100, Ist corrigé à **80 h**. Puis
`FINALTEST-BAU-004` rattachée à la main — la Baustelle déficitaire mesurée le
matin même (400 € d'Erlöse contre 3 803,28 € de coûts, **−3 403,28 €**, ROT).

### Les deux lectures cohabitent sans se confondre

```
60 % · Rest: 1600,00 €              ← barre VERTE, côté contrat
MARGE GESICHERT: -2400,00 €         ← rouge, côté argent
FINALTEST-BAU-004 · ROT · -3403,28 €  ← Statistik
```

Et côté Projekte, avant rattachement :

```
NACHTRAG-KANDIDATEN — DIE MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET (0)
Nichts über dem Soll — alles im Rahmen.
```

**Aucun des coûts élevés n'a fabriqué de candidat.** Ni le Lohn, ni le
matériel, ni les Sonstige Kosten de BAU-004. C'est précisément ce que le
scénario protège : on ne facture pas au client sa propre mauvaise rentabilité.

Après rattachement, **un** candidat paraît — et il ne vient pas des coûts :

```
AUSFALLSCHICHT (BEZAHLT)
2026-08-04 · FINALTEST-BAU-004 · FINALTEST-MA-01 — Ausfallschicht bezahlt   225,00 €
```

Une journée payée non travaillée est un FAIT contractuel, pas un coût de
structure : selon qui a annulé, elle se facture ou non. La liste le dit dans
son titre — « la machine reconnaît, l'homme décide » — et le texte au-dessus
insiste : « was hier steht, ist noch kein Nachtrag ». **Légitime.**

### Une réserve, trouvée en route — à trancher par le propriétaire

Mon premier essai portait un budget de 3 000 € (100 h × 30 €). Avec 80 h
faites, l'écran affichait :

```
NACHTRAG-KANDIDATEN (1)
BUDGET-SCHWELLE ERREICHT — 80 % des Budgets erreicht: 2400,00 € von 3000,00 €
                                                        [⚖ Als Nachtrag erfassen]
```

Un projet qui a fait **80 % de ses heures** et consommé **80 % de son budget**
avance exactement au rythme prévu. Rien n'est au-dessus du Soll. Pourtant l'app
propose d'en faire un avenant.

Le `verbraucht` du budget vaut Σ(heures × prix) : quand le budget saisi égale
Soll × prix, la quote budgétaire et l'avancement des heures sont
**mécaniquement le même nombre**. Le seuil ne dit alors rien que
`Stunden über Soll` ne dise déjà mieux — et il le dit trop tôt.

Une alerte de PILOTAGE (« le budget se remplit ») n'a pas la même nature qu'un
CANDIDAT d'avenant (« on a fait plus que convenu »). Les mélanger dans une
liste munie d'un bouton « Als Nachtrag erfassen » est, dans l'esprit exact de
ce scénario n°12, une invitation au faux Nachtrag.

**Je n'ai rien changé** : retirer une alerte est une décision commerciale, pas
un correctif technique. La question est posée à le propriétaire.

---

## 13.08 · S-091 joué à l'écran — L'ERLÖS APPARAÎT · **PASS**

« La facture est rattachée à la Baustelle → l'Erlös apparaît, et n'existait pas
avant. » Joué sur `FINALTEST-BAU-003`, la seule Baustelle d'août sans recette.

L'écran `Kosten & Erlöse` nomme lui-même les deux chemins — ceux que le propriétaire
avait demandé de tester tous les deux :

> « Erlös zuordnen: **AUTOMATISCH** — Rechnungs-Nr. am Kasten … holt die
> Beträge aus der stillen Rechnungsausgang-Datenbank. Oder **MANUELL** — Nr. +
> Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag »

Chemin **manuel** ici : `FT-2026-S091`, 1 200,00 € net, 03.08 → 03.08, payé.

### Mesuré avant / après, sur le même écran

| | avant | après |
|---|---|---|
| MIT ERLÖS | 4 | **5** |
| NOCH OHNE ERLÖS | **1** | **0** |
| ERLÖS DER PERIODE | 5 800,00 € | **7 000,00 €** |
| BAU-003 | `NOCH OHNE ERLÖS` · ⬇ – | ⬇ **1 200,00 €** · GEWINN 1 200,00 € |

### …et la traversée jusqu'au Statistiker

| FINALTEST-BAU-003 | Erlöse | Kosten | Ergebnis | Marge | Statut |
|---|---|---|---|---|---|
| avant | 0,00 € | 4 568,26 € | −4 568,26 € | — | `UNVOLLSTÄNDIG` |
| après | **1 200,00 €** | 4 568,26 € | −3 368,26 € | **−280,7 %** | `ROT` |

Pilotage : `🔴 4 · ⚪ 3` devient `🔴 5 · ⚪ 2`.

Le passage `UNVOLLSTÄNDIG → ROT` est le vrai résultat du scénario, et il dit
quelque chose que le SOLL n'écrivait pas : **sans Erlös, la Baustelle n'était
pas « saine », elle était INJUGEABLE.** Une marge à « — » n'est pas un zéro,
c'est une absence de verdict. La facture ne rend pas le chantier meilleur —
elle le rend jugeable, et le jugement tombe aussitôt.

Au passage, la correction n°83 est visible sur ce même écran :

```
323 bezahlte Rechnung(en) betreffen Zeiträume, für die keine Woche geladen ist —
sie werden hier nicht gewertet und nicht als Fehler gezählt.
```

**F-Nachtrag (S-091 → S-100) est close, jouée dans l'app** — plus au banc.

---

## 13.08 · DÉFAUT n°116 — LE BUDGET QUI SE REMPLIT N'EST PAS UN AVENANT

**Décision de le propriétaire** sur la réserve laissée par S-100, option 1 : « garder
l'alerte, hors de la liste des candidats — elle informe, elle ne propose plus
d'avenant ».

Le cas mesuré, `FINALTEST-PROJEKT-002`, budget 3 000 € (= Soll 100 h × 30 €),
Ist 80 h :

```
avant   NACHTRAG-KANDIDATEN (1)
        BUDGET-SCHWELLE ERREICHT — 80 % des Budgets erreicht: 2400,00 € von 3000,00 €
                                                    [⚖ Als Nachtrag erfassen]

après   NACHTRAG-KANDIDATEN (1)
        AUSFALLSCHICHT (BEZAHLT) · 225,00 €        ← le seul, et il est légitime
        ◔ 80 % des Budgets erreicht: 2400,00 € von 3000,00 €   ← à côté de la barre
```

Deux natures qu'on ne mélange plus :

| | Ce que ça dit | Ce qu'on en fait |
|---|---|---|
| **Candidat** | « on a fait plus que convenu » | ça se facture |
| **Alerte** | « le budget se remplit » | ça se pilote |

`budgetHinweis()` remplace les entrées `bd:80` / `bd:100` de
`nachtragKandidaten`. L'information ne se perd pas : elle change de place et de
nature. Elle connaît toujours le cadre élargi du n°114 et le décompose.

### Ce que ce défaut apprend sur la méthode

Le banc `audit.projekte-nachtrag.test.js` **validait explicitement l'ancien
comportement** : « l'alerte budget est bien là, à 0 € — c'est un avertissement,
pas une créance ». Le raisonnement semblait solide : un montant à zéro ne
promet rien.

Ce que le banc ne pouvait pas voir, et que l'écran montre : **chaque ligne de
cette liste porte un bouton « ⚖ Als Nachtrag erfassen »**. Un zéro n'empêche
personne de cliquer. Le banc mesurait le montant ; le défaut était dans le
bouton d'à côté.

Encore un banc vert sur un défaut visible — le troisième de cette journée
(n°114 en avait donné un autre). La règle tient : *un banc vert n'est jamais un
PASS*.

### Une correction dans la correction

Mon premier rendu utilisait un `wchip`, qui applique `text-transform:
uppercase` : l'alerte s'affichait « 80 % DES BUDGETS ERREICHT: 2400,00 € VON
3000,00 € ». Une ligne entière de capitales **crie** — exactement ce qu'on
venait de retirer à cette alerte. Elle se lit désormais comme la ligne
« Rahmen » au-dessus, la couleur seule portant le degré.

**Vérifié en production** : `◔ 80 % des Budgets erreicht: 2400,00 € von
3000,00 €`, couleur `rgb(176, 125, 43)`, et un seul candidat — l'Ausfallschicht.

---

# ÉTAT DES SCÉNARIOS AU 13.08 — CE QUI RESTE, ET RIEN D'AUTRE

Recompté ligne à ligne contre les sections du journal, comme le 11.08 — pour
la raison qui y est écrite : *« une liste de restes qui ment fait refaire ce
qui est fait, et masque ce qui ne l'est pas »*.

## Fait depuis le dernier recomptage

| | |
|---|---|
| **13.08** | S-091 · S-096 · S-097 · S-098 · S-099 · S-100 — **F10 close à l'écran** |
| | 4 défauts : n°113 (Abzüge au Lohn-Monat), n°114 (le cadre), n°115 (refus sans motif), n°116 (le budget-candidat) |
| depuis le 11.08 | S-087, S-090, S-117 sont passés **PASS** ; S-013, S-015, S-017 → S-020, S-045 → S-057 joués |

## Ce qui reste — 10 scénarios

| Scénario | Ce qu'il vérifie | Note |
|---|---|---|
| **S-110** | Correction dans un mois **clôturé** — motif obligatoire, Nachtrag si ça touche l'argent | jamais ouvert à l'écran |
| **S-141** | Le MA confirme, réseau coupé — bandeau offline, action conservée | |
| **S-142** | Le réseau revient — **une** confirmation, pas deux | |
| **S-143** | Le MA confirme deux fois — une seule décision | |
| **S-144** | Deux profils touchent le même objet — une passe, l'autre averti | |
| **S-148** | Un chargement d'écran échoue — l'app ne blanchit pas | |
| **S-150** | Archivage / suppression des données de test **par les chemins normaux** | à jouer en dernier |
| **S-135** | Un profil tente un Bereich qu'il n'a pas — refusé côté écran | ⚠ **réserve serveur** |
| **S-136** | Le même essai **côté serveur** — sinon FAIL critique | ⚠ **réserve serveur** |
| **S-139** | Un compte est désactivé | **PARTIEL** — limite éthique |

**Sept sont jouables** tels quels : S-110, S-141 → S-144, S-148, S-150.

**S-135 et S-136 gardent leur réserve** et ne seront jamais déclarés PASS par
cette voie : la vue `Mitarbeiter-Ansicht` prouve l'écran, pas le verrou. Il y
faut une vraie session authentifiée — donc un compte de test que le propriétaire seul
peut créer.

**S-139 reste partiel** : désactiver un compte, ce sont onze personnes réelles
en Disposition. On ne coupe pas l'accès de quelqu'un pour un test.

**S-150 vient en dernier**, par construction : il efface les données que les
autres scénarios utilisent — `FINALTEST-PROJEKT-001` et `-002`, `N-003`
refusé, la facture `FT-2026-S091`, les Baustellen `FINALTEST-BAU-*`.

---

## 13.08 · S-141 entamé — DÉFAUT n°117 : DEUX BANDEAUX, DEUX PROMESSES OPPOSÉES

Réseau coupé sur `FINALTEST-MA-01`, en mode team. Les **deux** bandeaux hors
ligne se sont affichés en même temps, sur le même écran :

```
.off-leiste      Kein Netz — Deine Eingaben werden gespeichert und später gesendet.
.offline-banner  📴 Offline — letzter bekannter Stand. Änderungen erst wieder
                 mit Internet speichern.
```

L'un promet que la saisie partira plus tard ; l'autre annonce qu'elle ne sera
pas enregistrée. Un Mitarbeiter dans un tunnel lit les deux et ne sait pas
s'il doit refaire sa saisie — **le doute exact que la file P8 avait été
construite pour supprimer**.

C'est `OfflineLeiste` qui dit vrai : `sSet` met bien l'écriture en attente
(`ausstandMerken`) et elle repart au retour du réseau. L'ancien bandeau
décrivait un état antérieur à la file — et **son propre commentaire de code
disait « les écritures attendront le retour »**, l'exact contraire de son
texte affiché. Un composant dont le commentaire contredit l'affichage a menti
deux fois.

Supprimé, avec sa classe CSS : laissée seule, elle aurait fini par être
reprise par un futur écran qui aurait hérité de la promesse fausse sans le
savoir.

**Vérifié en production** (bundle `index-BG-edG0q.js`) : `nbBandeaux: 1`.

### Deux erreurs de ma part, consignées

1. **Le backtick dans un commentaire CSS.** `styles.js` est un template
   literal : mes backticks ont fermé la chaîne et cassé cinq bancs de design.
   `ReferenceError: banner is not defined` — le message ne disait rien du
   vrai problème.
2. **Le toast que je ne voyais pas.** J'ai d'abord cru que le bouton
   « Neu bestätigen » ne faisait *rien* : aucune écriture, aucun changement,
   aucun message. En observant le DOM en continu, le message était là :

   ```
   Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.
   ```

   Il disparaît avant mes relevés à 3,5 s. **L'app avait raison, mon
   instrument mesurait trop tard.** §3.4 est appliqué, et il est *dit*.

## S-141 → S-143 : ce qui bloque

Le SOLL est « le MA confirme, réseau coupé → action conservée ». Il faut donc
une Schicht **confirmable**. Or les données ne contiennent que KW 32 et KW 33,
et l'unique Schicht de `FINALTEST-MA-01` est le **10.08** — passée, donc
refusée par §3.4, à juste titre.

**Ces trois scénarios exigent une Schicht planifiée dans le futur.** Elle sera
créée au Wochenplan avant de les jouer — sans quoi on mesurerait le refus
§3.4, pas la file hors ligne.

### Une question pour le propriétaire

Sur une Schicht passée, le bouton **« ✓ Neu bestätigen » reste proposé et
actif**, alors que la règle le refusera toujours. L'app explique clairement
quand on clique — mais elle ouvre une porte qu'elle sait fermée. Faut-il
masquer le bouton après la fin de la Schicht, ou garder le refus expliqué
(qui a le mérite d'enseigner la règle) ?

---

## 13.08 · S-141, S-142, S-143 joués à l'écran — et le DÉFAUT n°118

Pour jouer ces trois scénarios il a fallu **planifier des Schichten futures** :
les données ne contenaient que KW 32 et 33, et la seule Schicht de
`FINALTEST-MA-01` était le 10.08 — passée, donc refusée par §3.4 à juste
titre. Trois Baustellen créées au Wochenplan : `FINALTEST-BAU-S141` (Fr 14),
`-S143` (Sa 15), `-S143B` (So 16).

### S-141 — le MA confirme, réseau coupé · **PASS**

Coupure simulée au plus près du réel : l'écriture échoue, comme dans un
tunnel. Clic sur « ✓ Bestätigen » :

```
4 écritures tentées : state:conf2 · state:eventlog · state:conf · state:notifv2
4 mises en file     : aucune perdue
bandeau : Kein Netz — 4 Änderungen warten — nichts geht verloren,
                      sie werden automatisch gesendet.
toast   : Schicht bestätigt ✓
```

Le bandeau **compte** ce qui attend et **nomme** la promesse. L'écran confirme
au Mitarbeiter que son geste est pris. C'est exactement « action conservée ».

### S-142 — le réseau revient · **PASS**

```
bandeau : Wieder online — … — [Jetzt senden]
4 envois spontanés, une fois chacun · file vidée · bandeau disparu de lui-même
occurrences « BESTÄTIGT » : 1
```

Et la preuve croisée, côté Wochenplan : le vendredi affiche **`✓ 1/1`**. La
confirmation faite hors ligne est arrivée jusqu'au planificateur, **une seule
fois**.

### S-143 — le MA confirme deux fois · **PASS après correction**

Deux mesures. D'abord la porte : une fois décidé, le bouton « Bestätigen »
**disparaît** (`✓ bestätigt` prend sa place, seul « Ablehnen » reste — on peut
changer d'avis). On ne confirme donc pas deux fois par l'écran.

Mais le vrai risque est la **rafale** : trois clics avant que l'écran ne se
redessine. Mesuré sur `FINALTEST-BAU-S143` :

| | avant | après |
|---|---|---|
| `state:conf2` | 3 écritures | **1** |
| `state:eventlog` | **3 lignes** | **1** |
| `state:notifv2` | 3 écritures (4 traces) | **1** |

### DÉFAUT n°118 — un geste, trois traces

La DÉCISION restait unique : l'écran affichait bien un seul « ✓ bestätigt ».
**Ce n'était donc pas la donnée qui était fausse — c'était le journal.**
L'Einsatzleitung recevait trois cloches pour une seule confirmation, et le
Verlauf, dont le seul métier est de dire *qui a fait quoi*, montrait trois
actes là où il n'y en avait eu qu'un. Un journal qui compte mal est pire qu'un
journal vide : on s'y fie.

Le bouton portait pourtant déjà `disabled={busy}`. Mais `setBstBusy(true)` est
un état **React** : il ne s'applique qu'au rendu suivant, et les trois clics
partent dans le même tick, tous avant ce rendu. **Un verrou qui s'arme trop
tard ne garde rien — et il rassure, ce qui est pire.**

Le garde-fou est désormais **synchrone** (`useRef`), posé à la première ligne
du gestionnaire, avant le moindre `await`, et relâché dans un `finally` : un
vrai second geste — changer d'avis, refuser après avoir confirmé — reste
possible. **Ce verrou ferme la rafale, pas la porte.** La clé porte jour,
bloc, Baustelle et statut, pour ne bloquer que le geste identique.

« Ganze Woche bestätigen » est protégé de même : trois clics y auraient fait
trois fois le tour de la semaine.

**Vérifié en production** sur `FINALTEST-BAU-S143B`, même rafale de trois
clics : une écriture par clé, **une** ligne de journal, et la Schicht bien
`✓ bestätigt`.

---

# 13.08 · S-144 — DEUX PROFILS SUR LE MÊME OBJET · **PASS après correction** · DÉFAUT n°119

**Exigence** : *« EL · Verwaltung — une seule passe, l'autre reçoit un refus
explicite. »*

## D'abord, deux fausses pistes que j'ai suivies — et ce qu'elles coûtent

**① Ma sonde a failli me faire écrire que le verrou n'existait pas.**
J'ai testé le compare-and-swap en passant la version comme un nombre :

```
version de depart = 14
ecriture avec version PERIMEE (14) -> ACCEPTEE  ⚠
```

J'étais à une phrase d'annoncer que tout l'étage de verrouillage optimiste
était inerte en production. La lecture du code m'a arrêté : l'API attend
`{da, v}`, pas un nombre —

```js
const kannCas = versionSpalteDa === true && erwartung && erwartung.v != null && erwartung.da;
```

`erwartung.v` valait `undefined`, donc `kannCas` était faux et **ma propre
sonde empruntait le chemin inconditionnel**. Refaite correctement :

```
BONNE version {da:true,v:14}  -> OK, version devient 15
version PERIMEE               -> REFUSEE · kollision=true · "Kollision: state:antraege"
```

**Le verrou fonctionne.** C'est l'instrument qui était faux, pas la machine.

**② Et la même erreur invalidait ma première mesure du scénario.** Mon « autre
appareil » écrivait sans version : chemin inconditionnel, **version inchangée**,
donc aucune collision possible. J'avais mesuré une situation qui ne peut pas
se produire entre deux vrais clients.

> *Une mesure ne vaut que si l'instrument emprunte le même chemin que la vie
> réelle.* Deux fois de suite, mon outil contournait ce qu'il prétendait
> éprouver.

## La vraie mesure — deux écrivains, versions 17 → 18

La Verwaltung refuse le congé ; l'Einsatzleitung l'accorde sur sa version
devenue périmée. Le magasin garde **`abgelehnt`** : *une seule passe*, comme
le scénario l'exige. Mais l'écran de l'Einsatzleitung a dit **trois choses à
la fois** :

```
Antrag genehmigt
Ein anderes Gerät hat gerade gespeichert — deine Ansicht wird aktualisiert.
🏖 2 Urlaubstag(e) vom Konto abgezogen
```

| | Mesuré |
|---|---|
| `state:antraege` | `abgelehnt` — la décision de la Verwaltung tient |
| écran | l'Antrag classé sous **GENEHMIGT** |
| `urlaubKonto` MA-05 | **2 jours décomptés** |

## DÉFAUT n°119 — l'effet partait avant que la décision soit acquise

Le refus ÉTAIT signalé — le scénario est donc à moitié satisfait. Mais :

- le message de succès annonçait ce qui n'avait pas eu lieu ;
- le message de collision parlait d'un **rafraîchissement**, pas d'une
  **perte** : *« deine Ansicht wird aktualisiert »* laisse croire à une
  synchronisation, jamais à une saisie jetée ;
- et surtout **le décompte est parti quand même**. Deux jours retirés du
  compte d'un Mitarbeiter pour un congé refusé — parce que le compte vit sur
  une AUTRE clé, avec son propre verrou, et que cette écriture-là a réussi.

L'écran se rattrapait au filet de 15 s (mesuré : l'Antrag repasse sous
`ABGELEHNT (1)`). **Les jours de congé, non.**

> **Ce que le rattrapage ne répare pas, il ne faut pas le déclencher.**

## La correction

`spiegelSchreiben` **rend le verdict** de l'écriture. L'affichage reste
optimiste — c'est lui que le filet rattrape — mais tout ce qui a des
conséquences attend de savoir : message de succès, décompte de congés,
notification, Verlauf.

Et le message dit maintenant ce qui s'est passé :
*« Ein anderes Gerät war schneller — deine Änderung wurde **NICHT
gespeichert**. Die Ansicht wird aktualisiert. »*

## Mesuré après correction — bundle `index-DbmsIgX4.js`

Même collision rejouée (versions 19 → 20) :

| | avant | après |
|---|---|---|
| messages | 3, dont un faux succès | **1**, et il est franc |
| `urlaubKonto` MA-05 | 2 jours | **aucun décompte** |
| `state:antraege` | `abgelehnt` | `abgelehnt` |

Et le chemin **normal**, rejoué pour vérifier qu'il n'a pas été cassé :
`Antrag genehmigt` + `🏖 2 Urlaubstag(e) vom Konto abgezogen`, statut
`genehmigt`, 2 jours au compte. Intact.

## Ce qui était déjà bon, et qu'il fallait mesurer pour le savoir

7 mesures neuves (`s144-gleichzeitig-schreiben.test.js`) sur un mécanisme que
rien ne couvrait : le rejeu sur l'état frais, la sérialisation par clé, le
fait qu'un échec ne bloque pas la file, et qu'un vrai bug ne soit pas rejoué
dix fois. **Pour les modules (`seriellesRepository`), l'app fait MIEUX que le
scénario ne demande** : deux profils qui touchent des objets différents
survivent tous les deux, sans que personne voie d'erreur. Exiger là un « refus
explicite » serait faire perdre du travail pour rien.

Le trou était dans le chemin legacy, qui ne rejoue pas — et le vrai dégât
n'était pas le refus, c'était **l'effet parti sans lui**.

**6156/6156**, lint 0.

> **Au passage** : le lint était **déjà rouge sur HEAD** avant cette manche
> (`betragCt is defined but never used`, introduit par le n°116). C'est ce qui
> avait laissé partir un build rouge en production le 12.08. Réparé.

**Terrain rendu** : `FT-S144` supprimé, l'entrée de compte de MA-05 effacée.

## 13.08 · S-144 rejoué PROPREMENT — pourquoi, et ce que ça change

La première passe s'est faite pendant que le propriétaire modifiait `state:antraege`
en direct, et après deux sondes fautives de ma part. **Une mesure prise sur un
terrain qui bouge n'est pas une mesure** — je l'ai donc entièrement rejouée
sur un terrain stable, bundle `index-DbmsIgX4.js`, avec un instantané de
référence pris avant et restauré après.

**Base** : `a1786299903423:urlaub:genehmigt` · `a1786299919209:krank:storniert`
· `qpunsyo:krank:eingereicht` · un seul compte d'Urlaub (`22zxqsj`).

### Branche A — collision (versions 28 → 29)

La Verwaltung refuse ; l'Einsatzleitung accorde sur sa version périmée.

| | Mesuré |
|---|---|
| messages | **un seul** : *« Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert. »* |
| `state:antraege` | `abgelehnt` · notiz *« Verwaltung: abgelehnt »* — **une seule passe** |
| `urlaubKonto` | **inchangé** — aucun décompte parasite |
| écran | `ABGELEHNT (1)` **immédiatement**, et toujours 17 s après |

Ce dernier point est meilleur que ce que j'avais consigné : l'écran ne ment
plus du tout, même pas quinze secondes. Le temps réel rapporte l'écriture de
l'autre appareil avant que le filet n'ait à intervenir.

### Branche B — chemin normal, sans interférence

`Antrag genehmigt` + `🏖 2 Urlaubstag(e) vom Konto abgezogen` · magasin
`genehmigt` · compte **2 jours**. Rien n'a été cassé par le garde-fou.

### Terrain

Restauré à l'identique de l'instantané, modifications de le propriétaire comprises.

> **Ce que cette reprise m'apprend, au-delà du scénario** : j'avais déjà écrit
> le verdict. Il se trouve qu'il tenait — mais je ne pouvais pas le savoir, et
> le rejouer était le seul moyen de le dire. *Un résultat juste obtenu sur un
> terrain instable reste un résultat qu'on ne peut pas défendre.*

---

# 13.08 · S-110 — CORRECTION DANS UN MOIS CLÔTURÉ · **PASS après correction** · DÉFAUT n°120

**Exigence** : *« EL · Lohn — motif obligatoire, Nachtrag si ça touche
l'argent. »* Jamais ouvert à l'écran jusqu'ici.

## D'abord, compter les portes

Le déclencheur avait déjà manqué une fois ici — `korrektur.test.js` porte
encore la phrase : *« `korrekturPruefen` existait, écrite et testée, mais
AUCUN chemin de… »*. Trois portes mènent aujourd'hui à un constat de
Durchführung, et **les trois sont gardées** :

| Porte | Garde |
|---|---|
| `setzen` (repository) | `korrekturKontext` → `istGeschlossen` → `korrekturPruefen`, **throw** si non recevable |
| commande §14 `durchfuehrungAbschliessen` | refuse dans `pruefen`, AVANT d'écrire, et annonce l'`art` dans `auswirkungen` |
| `alleDurchgefuehrt` (geste de masse) | les mois clos **sortent du lot**, et on **dit** lesquels — *« les laisser passer en silence rendrait la clôture décorative »* |

## Mesuré à l'écran — août 2026 clôturé pour l'occasion

La clôture prend sa photo : `3 MITARBEITER · 67:30 · 940,78 €`, avec
`⚠ Beim Schließen waren noch 23 Punkte offen.`

Puis, sur l'écran Durchführung :

> 🔒 **Abgeschlossener Monat: August 2026.** Eine Änderung daran ist eine
> Korrektur: Grund ist Pflicht, sie wird im Verlauf als späte Korrektur bzw.
> Nachtrag geführt — und „Alle als durchgeführt“ lässt diese Schichten aus.

| SOLL | Mesuré |
|---|---|
| ② motif obligatoire | le bouton **`✓ Korrektur speichern` est désactivé** tant que le champ est vide ; l'écran demande AVANT d'écrire |
| ③ nommé `Nachtrag` | Verlauf : `aktion: korrektur_nachtrag` · `wort: "Nachtrag nötig"` · `hinweis: "…als Nachtrag einreichen, nicht still korrigieren."` |
| ⑤ au Verlauf sous son nom | idem, avec `akteur`, `grund` et `wirktAuf: [Lohn, Statistik, Verlauf]` |
| ⑥ réouverture | `Öffnen` **désactivé** sans motif ; avec motif : `status: offen`, `wiedergeoeffnetGrund` conservé, **`schnappschuss` gardé**, `verlauf: [geschlossen, geoeffnet(…)]` |

## DÉFAUT n°120 — une liste de rôles écrite dans un vocabulaire que l'app ne parle pas

En rejouant le geste **sous le profil Geschäftsführung** :

```
dieses Profil darf eine abgeschlossene Schicht nicht ändern
```

La liste disait :

```js
erlaubteRollen = ["einsatzleiter", "master", "gf", "teamleiter"]
```

**`"gf"` n'existe pas.** `ROLLEN_DEF` connaît `chefin` — jamais `gf`. Un
fantôme autorisé, que personne ne peut endosser, et la personne visée
verrouillée dehors — alors que sa fiche de poste, dans cette même app, dit
*« voller Zugriff (wie Master) »*.

### Et pour la TROISIÈME fois, un banc gelait l'erreur

`lauf500.familie08` contenait :

```js
it("les quatre profils autorisés sont nommés, pas devinés", () => {
  for (const r of ["einsatzleiter", "master", "gf", "teamleiter"])
```

Le titre était juste — *« nommés, pas devinés »* — mais l'un des quatre noms
ne désignait personne. Après le n°53 et le n°109, c'est la troisième fois dans
ce journal qu'un banc **recopie l'implémentation au lieu de citer la source**,
et ne prouve donc que la constance de l'erreur.

Le nouveau banc ne recopie plus : il confronte la liste au **vocabulaire
réel** (`ROLLEN_DEF`). N'importe quelle entrée inventée le fait tomber.

## Mesuré après correction — bundle `index-BC3kN9f7.js`

Même geste, même profil :

```
✓ Durchgeführt
Verlauf : korrektur_nachtrag · akteur « Geschäftsführung »
          grund « FINALTEST S-110b — correction par la Geschaeftsfuehrung. »
          wort  « Nachtrag nötig »
```

## Une vérification qui aurait pu passer pour un défaut

Après deux corrections, le panneau affichait toujours
`✓ Unverändert seit dem Abschluss` — alors que la clôture promet
*« danach ist jede Abweichung sichtbar statt unbemerkt »*. J'ai comparé les
chiffres vivants à la photo plutôt que de conclure :

| | photo | vivant |
|---|---|---|
| Netto-Stunden | 67:30 | **67:30** |
| Brutto | 940,78 € | **940,78 €** |

Identiques. Le bandeau dit vrai : marquer une Schicht « effectuée » ne crée
pas d'heures, et les deux Schichten touchées appartiennent à des Mitarbeiter
`OHNE SATZ`. **Aucun défaut** — mais je ne pouvais pas le savoir sans mesurer.

7 mesures neuves (`n120-rollen-die-es-gibt.test.js`) + le banc du n°53 de la
famille 08 réaligné. **6163/6163**, lint 0.

**Terrain rendu** : août rouvert par l'écran avec son motif, puis
`state:monatsabschluss` et `state:durchfuehrung` restaurés à l'instantané —
0 mois clos, 3 constats, aucune trace `S-110`.

---

# 13.08 · S-148 — UN CHARGEMENT D'ÉCRAN ÉCHOUE · **PASS**, sans défaut

**Exigence** : *« tous — l'app ne blanchit pas. »*

Le filet existe depuis le 08.08 (`components/FaulerBildschirm.jsx`), né d'un
incident réel de production : sans barrière, `React.lazy` fait remonter
l'échec jusqu'à la racine et React démonte l'application entière — écran
blanc, aucun message, aucune issue.

## Comment j'ai fait échouer un écran pour de bon

Je ne peux pas couper le téléchargement d'un chunk depuis cette console, et
appeler la barrière à la main ne prouverait rien de l'app réelle. J'ai donc
provoqué **une vraie erreur de rendu**, qui passe par le même filet : la
donnée que lit l'écran Unterkunft, corrompue au magasin.

Premier essai : `{"unterkuenfte": "kaputt"}` — **l'écran a tenu**, il affiche
`0/0 · 0 frei`. Le module est défensif (`Array.isArray` partout) et dégrade au
lieu de jeter. Bonne nouvelle, mais la barrière n'était pas atteinte.

Deuxième essai : `{"unterkuenfte": [null, null]}`. Là, ça casse pour de vrai.

## Mesuré à l'écran

```
☰ | Unterkunft | 34 | 🔎 | 🌙 | Deutsch … | 🔑
Dieser Bereich konnte nicht geladen werden.
Cannot read properties of null (reading 'vertragsEnde')
[ Neu laden ]
```

| SOLL | Mesuré |
|---|---|
| ① aucun écran blanc | un message lisible, la page est debout |
| ② message en langue humaine | *« Dieser Bereich konnte nicht geladen werden. »* |
| ③ un bouton offre la sortie | `Neu laden` |
| ④ le reste de l'app reste debout | l'en-tête entier survit ; **le Wochenplan s'ouvre normalement** (`KW 32 · KW 33`) |
| ⑤ pas de boucle de rechargement | aucun rechargement — l'erreur n'étant pas un chunk périmé, `versucheNeuLaden` refuse à juste titre |
| ⑥ revenir sur l'écran fautif n'emporte pas le reste | la barrière réaffiche son message ; l'app continue |

**La panne est contenue à l'écran qui l'a produite.** C'est exactement ce que
le scénario demande, et la barrière est par écran, pas globale.

## Ce que cette mesure NE prouve PAS — dit d'avance, et tenu

Le cas ① du filet — **le chunk vraiment absent après un déploiement**, celui
qui recharge une fois toute seule — demande de couper le réseau sur un fichier
précis, ce que je n'ai pas ici. Il reste couvert par son banc et par
l'incident du 08.08 qui l'a fait naître. **Réserve nommée, pas un PASS
silencieux.**

## Une observation, pas un défaut

La ligne technique (`Cannot read properties of null …`) s'affiche telle quelle
sous le message humain. C'est le choix assumé du cas ③ : le titre parle à
l'utilisateur, la seconde ligne donne à quelqu'un de quoi diagnostiquer. Je
ne le compte pas comme un défaut — mais si un jour l'app s'ouvre à des
utilisateurs externes, c'est la ligne à masquer.

Et pendant la corruption, l'alerte de contrat affichait l'`id` de la maison au
lieu de son nom (`60bc9282-… — kündbar bis 2026-08-16`) : un repli qui ne
survient **que** sur des données corrompues, puisque la liste des maisons
était vide. Rien à corriger ; noté parce que je l'ai vu.

**Terrain rendu** : `state:unterkunft` restauré à l'instantané — les quatre
maisons sont là, l'écran affiche `0/22 · 3 geplant · 19 frei`.

---

# 13.08 · S-150 — SUPPRESSION PAR LES CHEMINS NORMAUX · DÉFAUTS n°121 ET n°122

**Exigence** : *« Admin · EL · Verwaltung · Fuhrpark — le nettoyage est
lui-même une conséquence métier — **aucun orphelin**. »*

## « Aucun orphelin » ≠ « tout effacé »

Écrit avant de mesurer, parce que c'est ce qui décide du scénario : ce qui
**pointe** vers l'objet disparu doit partir ; le **Verlauf** doit rester — ce
qui a eu lieu ne cesse pas d'avoir eu lieu parce qu'on supprime. Un Verlauf
qui garde le nom d'un chantier supprimé n'est pas un orphelin, c'est une
trace. Un coût rattaché à un chantier qui n'existe plus, si.

## Le geste : `FINALTEST-BAU-003`, supprimé par l'écran

Le garde-fou est exemplaire — il **nomme** le chantier, liste les domaines
touchés (*« Material/QR · Rückgaben · LN · Dateien · Zuordnungen ·
Benachrichtigungen »*), avertit que la portée est l'app entière, et exige de
taper `LÖSCHEN`.

| Magasin | avant | après |
|---|---|---|
| plan | 1 | **0** ✓ |
| `state:finanzen` | 1 | **0** ✓ |
| `state:notifv2` | 11 | **2** ✓ — et les 2 restantes *annoncent* la suppression |
| `state:eventlog` | 4 | 1 — la trace de la suppression |
| **`state:unterkunft`** | 1 | **1** ✗ |
| **`state:unterkunft_zuordnungen`** | 2 | **2** ✗ |

## DÉFAUT n°121 — les modules nés après la cascade n'y sont jamais entrés

Le dialogue promet « Zuordnungen ». Les Zuordnungen d'Unterkunft sont restées.

La cause n'est pas un oubli de logique : le module Unterkunft est né le 07.08,
**la cascade ne l'a jamais appris**. Comptage : 38 clés lues par la cascade,
38 clés du backup jamais lues. Six d'entre elles portent réellement un nom de
chantier — `unterkunft`, `unterkunft_zuordnungen`, les trois clés plurielles
de Fahrgemeinschaft, et `projekte`.

**Et la sémantique n'est pas la même pour toutes** — c'est le cœur de la
correction. Une maison SURVIT au chantier : on efface son rattachement, on ne
la supprime pas. Un projet aussi. Une réservation de lits pour un chantier
disparu, elle, n'a plus d'objet. Confondre les deux détruirait ce que
personne n'a demandé de détruire.

### Une quatrième fois la même faute — la mienne, cette fois

Mon premier correctif traitait `projekte` comme portant un champ `baustelle`.
La production dit autre chose : un Projekt porte `baustellen`, **un tableau**.
Et mon banc, écrit sur la même supposition, le confirmait joyeusement.

> Après les n°53, n°109 et n°120, c'est la quatrième fois dans ce journal
> qu'un banc **recopie l'hypothèse au lieu de lire la donnée**. Les trois
> premières fois, c'était le code d'un autre. Celle-ci était la mienne.

Corrigé : les deux formes sont traitées, et le banc lit la vraie structure.

### Mesuré après correction — bundle `index-CKoZhhV9.js`

`FINALTEST-BAU-004` supprimé par l'écran (il portait une Zuordnung Unterkunft
**et** une référence Projekt) :

| Magasin | Réfs BAU-004 |
|---|---|
| `unterkunft_zuordnungen` · `projekte` · `finanzen` · `fahrgemeinschaft*` | **0** |
| `notifv2` · `eventlog` | 1 chacun — l'avis et la trace **de la suppression** |

Et le projet **survit** : `FINALTEST-PROJEKT-002`, budget `3 000 €` intact,
`baustellen: []`. Ce qui n'a plus d'objet part ; ce qui vit reste, moins le
lien mort.

## DÉFAUT n°122 — la plus dangereuse des deux suppressions était la moins bavarde

Le SOLL ⑥ faisait du détecteur d'orphelins de l'app le juge : *« s'il trouve
quelque chose après une suppression normale, c'est que la cascade a laissé un
trou »*. Le détecteur avait **le même angle mort** — il balayait `STATE_KEYS`,
qui ne contient pas les clés Unterkunft. Élargi à `BACKUP_KEYS`.

**Et c'est en l'élargissant que j'ai vu bien pire.** Avant de cliquer, j'ai
calculé ce que le bouton effacerait :

> **215 chantiers réels** — Frankfurt Hbf, Mainz, Saarbrücken, Koblenz,
> Würzburg… — parce que « actif » veut dire « présent dans les semaines du
> plan », et que le plan n'en contient plus que **deux**. Un seul des noms
> était un artefact de test.

Comparons les deux dialogues :

| Action | Ce qu'elle annonce | Portée réelle |
|---|---|---|
| supprimer UN chantier | le **nomme**, liste les domaines, exige `LÖSCHEN` | 1 |
| « Verwaiste Baustellendaten löschen » | ni nom, ni nombre — exige `LÖSCHEN` | **231** |

> **On ne fait pas taper un mot magique pour un acte dont on cache
> l'ampleur.** Le mécanisme n'était pas faux au sens de sa définition : il
> était aveugle.

**Corrigé** : `verwaisteBaustellenFinden` calcule la liste **sans rien
détruire**, et l'écran la montre AVANT de demander. Mesuré sur
`index-CtqmfyHG.js` :

```
🗑 231 Baustellen werden vollständig bereinigt
Altenglan · Aschaffenburg · Auto · Babenhausen · Bacharach · … (+219)
Betroffen ist ALLES, was nicht in den geladenen Planwochen steht
— auch alte, echte Baustellen.
```

**Annulé.** Rien n'a été détruit — et c'est le résultat que je voulais : le
dialogue m'a permis de refuser en connaissance de cause, ce qui était
impossible une heure plus tôt.

## Ce que j'ai réparé à la main, et pourquoi je le dis

Les deux orphelins que mon propre test avait créés sur BAU-003 (le
rattachement de `FINALTEST-UK-02` et ses deux Zuordnungen) ont été remis à
zéro **directement au magasin** — exactement ce que la cascade corrigée aurait
fait. Ce n'est pas une mesure du scénario, c'est une réparation de mon
passage. Les quatre maisons sont intactes.

## Portée du scénario, assumée

Je n'ai pas effacé les 766 références `FINALTEST`. La question de S-150 est
*« la suppression laisse-t-elle des orphelins ? »* — elle se prouve sur des
cas riches, pas sur du volume. Et l'effacement massif aurait détruit le
terrain dont les réserves S-135/S-136 auront besoin le jour où un compte de
test existera.

7 mesures neuves (`n121-kaskade-kennt-die-neuen-module.test.js`).
**6170/6170**, lint 0.

---

# 13.08 · S-135 — UN PROFIL TENTE UN BEREICH QU'IL N'A PAS · **PASS (écran)**

Joué en production sur le profil que le scénario nomme : **Materialwirtschaft**
(« nur Material je Woche »), puis **Fahrgemeinschaft** en contrôle.

## Trois portes, trois refus — tous mesurés

### ① Le menu ne propose pas ce qui est interdit

| Profil | Entrées | Lohn | Projekte | Zahlen-Cockpit | Fuhrpark |
|---|---|---|---|---|---|
| Administrator | ~80 | ✓ | ✓ | ✓ | ✓ |
| Fahrgemeinschaft | 29 | **✗** | **✗** | **✗** | ✓ (lecture) |
| Materialwirtschaft | **17** | **✗** | **✗** | **✗** | **✗** |

Le refus le plus solide est celui qui ne se tente pas : `NAV` est filtré par
`allow` à chaque rendu.

### ② Le deep-link vers un Bereich interdit n'ouvre rien

`?fz=…` (QR véhicule scanné) en profil **Materialwirtschaft**, qui n'a pas
`fzzuord` :

```
URL après : ""            ← l'effet a tourné (c'est lui qui nettoie)
vue        : Wochenplan   ← la Fahrzeug-Zuordnung ne s'est PAS ouverte
```

Idem `?mat=…` en **Fahrgemeinschaft** : resté sur Fahrgemeinschaft.

### ③ Et là où la vue est permise, l'ÉCRITURE est refusée avec son motif

Capture du Wochenplan en Materialwirtschaft :

```
🔒 Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt.
   Änderungen nimmst du in deinem eigenen Bereich vor.
```

C'est plus qu'un refus : la phrase dit **qui** tient cet écran et **où** la
personne doit agir. Un « accès refusé » sec aurait fermé la porte sans indiquer
laquelle est la bonne.

## Ce que je n'ai PAS pu photographier — et je le dis

Le code émet aussi un toast sur le deep-link refusé (« Fahrzeug-Zuordnung —
Diese Ansicht ist für dein Profil nicht freigegeben »). **Je ne l'ai pas
capturé** : un toast vit 2 600 ms, et un rechargement de page place tous mes
relevés après son extinction. Trois tentatives, dont un échantillonnage à
100 ms — l'outil arrive trop tard, pas l'app.

Ce qui EST mesuré : l'URL nettoyée prouve que l'effet a tourné, et la vue
inchangée prouve que la branche du refus a été prise. Le message est sur ce
chemin, mais **je ne l'ai pas vu de mes yeux, et je ne l'écris donc pas comme
observé.**

## L'audit de code — et un point qui attend le propriétaire

Les cinq chemins vers `setView` ont été tracés : `go()` (le seul chemin de
navigation, qui vérifie et **nomme** la vue refusée), les deux deep-links QR
(qui vérifient), le garde au changement de rôle, et le menu (déjà filtré).
Aucune fuite.

Mais [roles.js:215](src/lib/roles.js) porte ceci :

```js
return out.length ? out : ["master"];
```

**Un compte sans aucun rôle connu reçoit `master`** — tous les droits. C'est
atteignable si un rôle est renommé, supprimé, mal saisi, ou après migration.
Ce n'est pas un oubli : c'est documenté (« repli sur [drole] puis ["master"] »)
et **figé par un banc qui l'appelle « repli sûr »**.

C'est le mot *sûr* qui est en cause. Pour un contrôle d'accès, la règle
habituelle est l'inverse : un compte dont on ne sait pas ce qu'il peut faire ne
devrait **rien** pouvoir, pas **tout** pouvoir.

**Je n'y touche pas** — fermer ce repli verrouillerait dehors tout compte réel
qui serait dans ce cas. C'est une décision de le propriétaire, pas une correction
technique.

## S-136 garde sa réserve, entière

« Le même essai **côté serveur** » n'est pas prouvé par ce qui précède : tout
ce qui est mesuré ici est le comportement de l'ÉCRAN, sous un profil choisi
dans l'app. Une vraie session authentifiée sous un compte restreint reste
nécessaire — **S-136 n'est pas PASS, et ne le sera pas par cette voie.**

---

# 13.08 · S-150, SECONDE PASSE — EFFACER *TOUT* FINALTEST

Décision de le propriétaire : « tu effaces tout de finaltest ». Le journal du matin
avait laissé 545 références en place pour garder le terrain de S-135/S-136 ;
S-135 étant joué, la porte s'ouvre.

**Inventaire d'abord** — c'est la leçon du n°122, on ne détruit pas sans
montrer l'ampleur :

| | |
|---|---|
| 8 Baustellen | BAU-001, 002, 005, 006, 007, S141, S143, S143B |
| 4 Unterkünfte · 5 Mitarbeiter · 2 Projekte | |
| **545 références** | dans **25 magasins** |

Les 8 Baustellen supprimées par l'écran, une par une, chaque dialogue **relu
avant de confirmer** (garde-fou : ne jamais valider un dialogue qui ne nomme
pas un `FINALTEST`). **545 → 299 références.**

Puis la suite a buté trois fois. Chaque butée était un défaut.

## DÉFAUT n°123 — un projet ne pouvait pas être supprimé

`projekteRepository.loeschen(id, akteur, grund)` existe depuis toujours, et
bien fait : motif obligatoire, écriture sérialisée, journalisation. **Aucun
écran ne l'appelait.**

```
grep "\.loeschen(" → aucun appelant pour projekte
```

Deuxième famille de ce journal — une fonction complète, et personne pour
l'appeler. Une Maßnahme créée par erreur, un doublon, un projet de test :
rien ne pouvait en sortir.

**Corrigé** : bouton `🗑 Löschen`, mot `LÖSCHEN`, motif obligatoire. Le
dialogue dit ce qui part (les Nachträge) **et ce qui reste** (les Baustellen —
un chantier existe indépendamment de la Maßnahme qui le regroupe, leçon du
n°121). Mesuré en production :

```
FINALTEST-PROJEKT-001
3 Nachtrag/Nachträge · 0 zugeordnete Baustelle(n) bleiben bestehen
Die Löschung wird im Verlauf protokolliert.
[Grund (Pflicht)]  [Zum Bestätigen: LÖSCHEN]
```

Les deux projets supprimés **par ce bouton neuf**.

## DÉFAUT n°124 — les fenêtres système étaient revenues

Cliquer « 🗑 Löschen » sur un logement ne faisait **RIEN**. Le `prompt()` ne
s'ouvrait pas, et rien ne le disait. Sur une suppression, c'est le pire des
silences : on clique, on réessaie, on croit l'app cassée.

Décision du 10.08, écrite dans App.jsx : la boîte de la maison « remplace les
fenêtres système — invisibles en WebView native, incapables de dire ce qu'on
perd, et validées d'un geste distrait ». **Quatorze survivaient** :

| | |
|---|---|
| 10 `prompt()` | Unterkunft, Fahrgemeinschaft, Material, Statistik |
| 10 `alert()` | App.jsx — dont **trois validations d'Antrag côté Mitarbeiter** |

Les modules Unterkunft et Fahrgemeinschaft sont nés les 07 et 08.08, **après**
que la règle a été posée ailleurs. **Même motif que le n°121** : un module né
après la règle ne l'apprend pas tout seul.

Les trois `alert()` de l'`AntragModal` sont les pires : un Mitarbeiter sur son
téléphone appuyait sur « Senden », rien ne partait, et **rien ne le lui
disait**. Le refus se lit désormais dans le formulaire, à côté du bouton.

**Attention au remède** : `prompt(message, défaut)` savait PRÉ-REMPLIR — le
Treffpunkt actuel, le montant dû. Remplacer sans porter `vorgabe` aurait fait
retaper ces valeurs. *Une correction qui dégrade est une correction ratée.*

Un banc interdit désormais toute fenêtre système dans `src/` — il en a
d'ailleurs trouvé quatre que mon premier `grep` avait manquées.

## DÉFAUT n°125 — la maison partait seule

Les 4 logements supprimés, l'inventaire montrait :

```
state:unterkunft            → 0   ✓
state:unterkunft_vertraege  → 4   ✗
```

Des contrats de location rattachés à un logement qui n'existe plus : **la
définition même d'un orphelin**, et exactement ce que S-150 cherche.

Et le dialogue le promettait — « Verträge & Zuordnungen dieser Unterkunft
gehen mit ». **La promesse était de moi, écrite une heure plus tôt dans le
n°124, et le code ne la tenait pas.**

**Corrigé** : la suppression emporte contrats, affectations et échéances de
CETTE maison. Pas celles des autres. Le Verlauf, lui, reste.

### Une cinquième fois la même faute — encore la mienne

Ma première cascade appelait `.filter()` sur `state:unterkunft_vertraege`. La
production dit autre chose : ces magasins sont des **enveloppes**
(`{vertraege:[…]}`), pas des tableaux. Et mon banc, écrit sur la même
supposition, le confirmait joyeusement.

> Après les n°53, n°109, n°120 et n°121, c'est la **cinquième fois** dans ce
> journal qu'un banc recopie l'hypothèse au lieu de lire la donnée. La
> quatrième était déjà la mienne. Celle-ci aussi.

La cascade passe désormais par les accesseurs canoniques (`_vertraege.liste()`
& consorts) : ils savent déballer, et le jour où la forme changera, elle ne
changera qu'à un endroit. Un banc ⑧ vérifie que les enveloppes restent des
enveloppes — les réécrire à plat aurait fait lire zéro contrat le lendemain.

**6194/6194**, lint 0.

## n°125 (c) — MA CORRECTION DÉTRUISAIT UNE COMPTABILITÉ

Arrêt net devant l'écran `Verträge & Zahlungen`, qui énonce la règle en tête
de page :

> **« Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. »**

Ma cascade du n°125 emportait les contrats **et** les paiements. Or un contrat
porte un bailleur et des montants (`FINALTEST-VERMIETER-01`, 1 200 € +
150 €) ; une échéance porte un loyer versé. Ce sont des **traces
financières**, au même titre que le Verlauf : ce qui a été engagé ne cesse pas
de l'avoir été parce que la maison sort du parc.

C'est exactement la distinction du n°121 — « ce qui n'a plus d'objet part ; ce
qui vit reste » — et **je l'ai refaite dans l'autre sens** : j'ai détruit ce
qui devait rester, après avoir corrigé l'inverse le matin même.

**Corrigé** : seule l'**affectation** s'en va (elle logeait quelqu'un ICI, pour
un chantier ; la maison partie, elle ne décrit plus rien). Contrats et
paiements restent. Le dialogue le dit désormais dans les deux sens :

```
Zuordnungen dieser Unterkunft gehen mit.
Verträge & Zahlungen bleiben lesbar — sie sind Buchhaltung.
```

**Un dialogue qui promet une destruction qui n'a pas lieu est aussi faux que
l'inverse.** Le banc ⑤ garde les deux moitiés.

### Ce qui a été détruit entre-temps : rien

Vérifié en production après correction :

```
maisons 0 · zuordnungen 0 · contrats 4 (intacts) · zahlungen 0
```

Aucune maison n'a été supprimée entre le déploiement de la mauvaise cascade et
sa correction. **Les quatre contrats sont là.** Je l'ai vérifié avant de le
dire.

### Une conséquence pour la demande de le propriétaire

« Efface tout de FINALTEST » se heurte ici à une règle de l'app : ces quatre
contrats ne peuvent pas être supprimés par un chemin normal — ils peuvent
seulement être **beendet**. Les effacer demanderait soit de violer la règle,
soit d'écrire au magasin en contournant l'app. **Je ne fais ni l'un ni
l'autre sans décision explicite.**

## S-150 seconde passe — l'état final, et ce qui ne peut pas partir

```
545 → 291 références FINALTEST
```

**Ce qui est parti** : 8 Baustellen, 2 Projekte, 4 Unterkünfte — toutes par
les chemins normaux, chaque dialogue relu avant confirmation. Avec elles :
le plan, les confirmations, les finances, les LN, les Zuordnungen, les
Belegungen, les Fahrgemeinschaften.

**Ce qui reste, et pourquoi** — la question de S-150 n'est pas « reste-t-il
quelque chose ? » mais « reste-t-il des ORPHELINS ? » :

| Magasin | Réfs | Nature |
|---|---|---|
| `state:eventlog` | 110 | **le Verlauf** — ce qui a eu lieu ne cesse pas d'avoir eu lieu |
| `state:notifv2` | 102 | avis, dont ceux **annonçant les suppressions** |
| `state:baustelle_delete_audit` | 10 | **la trace des suppressions elles-mêmes** |
| `state:unterkunft_vertraege` | 4 | « Ein Vertrag wird nie gelöscht » — comptabilité |
| `app:stammdaten` | 5 | les 5 Mitarbeiter |
| autres | 60 | messages, demandes, notation, matériel |

Aucun de ces magasins ne porte de **pointeur mort** : ce sont des traces, ou
des objets vivants.

### Les 5 Mitarbeiter : aucun chemin, et c'est à trancher

Il n'existe dans l'app **ni suppression ni archivage** d'un Mitarbeiter.
`FINALTEST-MA-01` à `-05` resteront donc dans les Stammdaten.

Ce n'est pas absurde — on ne supprime pas un salarié d'un système de paie, les
obligations de conservation l'interdisent. Mais **il n'y a pas non plus de
sortie (`Austritt`)** : personne ne peut marquer qu'un employé a quitté la
maison. Un Wochenplan continuera de le proposer.

**Constat, pas correction.** Ajouter une suppression d'employé sur un système
qui tient la paie serait risqué, et ce n'est pas à moi de le décider.

### Ce que « effacer tout » a coûté — et rapporté

Trois défauts (n°123, 124, 125) et une correction de correction, tous trouvés
**parce qu'on a voulu effacer**. Le nettoyage n'était pas un rangement : c'est
le seul geste qui parcourt toutes les portes de sortie de l'application, et
elles étaient trois à ne pas s'ouvrir.

## ⚠ RECTIFICATION — J'AI AFFIRMÉ UNE ABSENCE QUE JE N'AVAIS PAS VÉRIFIÉE

J'ai écrit plus haut, et dans un message à le propriétaire :

> « Il n'existe dans l'app **ni suppression ni archivage** d'un Mitarbeiter …
> pas même un `Austritt` … personne ne peut marquer qu'un employé a quitté la
> maison. »

**C'est faux, et le propriétaire l'a relevé** : *« il y a l'archivage non… il y a un
système de suppression… prüfen »*. Il avait raison sur les deux points.

| Ce qui existe | Où |
|---|---|
| **Suppression du Mitarbeiter** | `App.jsx:6085` — bouton `×` dans les Stammdaten, boîte de la maison, mot `LÖSCHEN`, la personne est **nommée** |
| **Désactivation du compte** | `App.jsx:5785` — `setActive`, le mécanisme même de S-139 |

Mon `grep` cherchait `maLoeschen` et `"Mitarbeiter löschen"`. Le code dit
`del(i)` et « Mitarbeiter entfernen? ». **L'instrument était trop étroit — et
j'ai transformé « je n'ai pas trouvé » en « ça n'existe pas ».**

C'est exactement le travers que ce journal traque depuis cent défauts, commis
dans le rapport qui les recense. Une absence ne se constate pas au premier
grep : elle se prouve, ou elle ne s'écrit pas.

### Les 5 Mitarbeiter, supprimés par ce chemin

Chaque dialogue relu avant confirmation :

```
FINALTEST-MA-01
Der Eintrag verschwindet aus den Stammdaten.
Zum Bestätigen dieses Wort eingeben: LÖSCHEN
```

`FINALTEST-MA-01` → `-05` : **supprimés**. Le tableau des Stammdaten n'en
porte plus aucun.

## n°125 — VÉRIFIÉ À L'ÉCRAN, sur un cas créé pour ça

La correction avait été déployée sans mesure d'écran : les quatre maisons
étaient déjà supprimées, il n'y avait plus rien à observer. **Un banc vert
n'est pas un PASS** — j'ai donc rebâti le cas.

`FINALTEST-UK-VERIF125` créée (2 places), puis une Zuordnung vers
`FINALTEST-BAU-VERIF`. Terrain : 1 maison, 1 affectation, 4 contrats.

Le dialogue, corrigé, dit désormais les **deux** moitiés :

```
FINALTEST-UK-VERIF125
2 Plätze · Zuordnungen dieser Unterkunft gehen mit.
Verträge & Zahlungen bleiben lesbar — sie sind Buchhaltung.
Die Löschung wird im Verlauf protokolliert.
```

Mesuré après suppression :

| | avant | après |
|---|---|---|
| maisons | 1 | **0** ✓ |
| zuordnungen | 1 | **0** ✓ — elle logeait quelqu'un ICI, elle ne décrit plus rien |
| contrats | 4 | **4** ✓ — « Ein Vertrag wird nie gelöscht » |

Et les magasins sont restés des **enveloppes** (`{vertraege:…}`,
`{zuordnungen:…}`) — c'est le point du n°125 (b) : les réécrire à plat aurait
fait lire zéro contrat le lendemain.

**PASS à l'écran.** Ce que le dialogue promet, le code le fait — et rien de
plus.

---

## 13.08 · DÉFAUT n°126 — LE PROJET PARTAIT SANS SES AVENANTS

Trouvé **une heure après avoir créé le bouton du n°123**, en inventoriant ce
que mes propres tests avaient laissé. Les deux projets supprimés,
`state:nachtraege` gardait encore :

```
N-001  genehmigt    projektId: bhauh35 → n'existe plus
N-002  abgerechnet  projektId: bhauh35 → n'existe plus
N-003  abgelehnt    projektId: bhauh35 → n'existe plus
```

Trois orphelins. **Et le dialogue les annonçait** — « 3 Nachtrag/Nachträge ».

> Deuxième fois dans la même journée qu'un dialogue de ma main promet une
> destruction qui n'a pas lieu (n°125 pour les Unterkünfte). La leçon ne passe
> pas en l'écrivant : elle passe en la vérifiant.

### Pourquoi ils partent, alors que les contrats de logement restent

Un Nachtrag n'existe **que** par son projet : c'est un avenant à CE contrat-là,
il ne veut plus rien dire sans lui. Un contrat de location lie l'entreprise à
un bailleur extérieur et documente des loyers versés : il survit à l'objet
loué.

**La frontière n'est pas « est-ce un montant ? » mais « cet objet a-t-il
encore un sens seul ? »** Le montant ne se perd pas : le Verlauf garde chaque
avenant accordé, avec sa somme et sa date.

### Vérifié à l'écran, sur un cas créé pour ça

`VERIF126` créé avec un avenant. Terrain : 4 Nachträge.

```
VERIF126 · 1 Nachtrag/Nachträge · 0 zugeordnete Baustelle(n) bleiben bestehen
```

| | avant | après |
|---|---|---|
| Nachträge | 4 | **3** — celui du projet est parti |
| les 3 autres | | **intacts** |
| forme du magasin | tableau nu | **tableau nu** |

`state:nachtraege` est un **tableau nu**, pas une enveloppe — vérifié en
production AVANT d'écrire, précisément parce que le n°125 (b) m'a appris à ne
plus le supposer.

**PASS à l'écran.**

---

# 13.08 · S-139 — UN COMPTE EST DÉSACTIVÉ · **PASS** après DÉFAUT n°127

Ce scénario était classé **PARTIEL — limite éthique** depuis le 10.08 : je ne
voulais couper l'accès de personne. le propriétaire a tranché en désignant un compte :
*« teste la desactivation sur le compte de asaph »*. Et l'acte est
**réversible**, ce qui lève l'objection — le compte a été rétabli aussitôt.

## Mesuré, sur `asaphnana@yahoo.fr`

| | |
|---|---|
| avant | `✓ Aktiv` · [Reset] [Deaktivieren] [Löschen] |
| après | `⛔ Deaktiviert` · [Reset] [**Aktivieren**] [Löschen] |
| **Verlauf** | **zéro ligne** ✗ |

La première moitié du SOLL tenait : le statut bascule, le bouton s'inverse, les
rôles restent. **La seconde ne tenait pas.**

## DÉFAUT n°127 — les actes sur les comptes ne laissaient aucune trace

> S-139 : « il ne peut plus rien, **et on sait quand** ».

On ne savait pas. `toggleActive` appelait l'Edge Function et n'écrivait rien —
ni Verlauf, ni même un toast. Personne ne pouvait dire qui avait coupé
l'accès, ni à quelle heure.

Le trou touchait **les trois actes les plus lourds de l'application** — ceux
qui décident *qui entre* :

| Acte | Trace avant |
|---|---|
| `setActive` — désactiver / réactiver | aucune |
| `delete` — supprimer un accès | aucune |
| `resetPassword` — remettre un mot de passe à zéro | aucune |

**Un acte de sécurité sans trace, c'est une porte qu'on ferme sans dire qui
tenait la clé.**

**Corrigé** : les trois passent par le Verlauf, avec l'e-mail concerné et
l'auteur. Deux garde-fous dans la correction :

- la trace part **après** que le serveur a accepté — journaliser avant
  écrirait un acte qui n'a peut-être pas eu lieu (la faute du n°119) ;
- **le mot de passe temporaire n'entre JAMAIS au Verlauf** : on trace le
  geste, pas le secret.

## Vérifié en production, puis rétabli

```
zugang_deaktiviert · domaine « zugaenge »
akteur : wilfried_r@yahoo.fr (master)
ts     : 2026-08-13T14:07:53
toast  : « Zugang deaktiviert — im Verlauf dokumentiert »
```

Puis réactivé : `✓ Aktiv`, rôles LN-Management et Statistiker intacts, et le
Verlauf porte les **deux** actes — `zugang_deaktiviert` puis
`zugang_aktiviert`. Le compte d'Asaph est exactement dans l'état où je l'ai
trouvé.

**S-139 : PASS.** Il ne reste plus que **S-136** (réserve serveur).

---

# 13.08 · S-136 — LE VERROU CÔTÉ SERVEUR, MESURÉ AUTANT QU'IL PEUT L'ÊTRE

**Exigence** : *« Le même essai côté serveur — sinon FAIL critique. »*

La réserve disait, depuis le 12.08 : *« la vue prouve ce qu'une PERSONNE voit,
pas ce que le SERVEUR autorise »*. C'était juste, mais c'était une **opinion
sur ce qu'on ignorait**. Voici ce qu'on peut en savoir sans compte de test —
et c'est beaucoup plus que je ne croyais.

## ① Le sélecteur de profil ne change PAS d'identité — mesuré

| | |
|---|---|
| écran | profil basculé sur **Einsatzleitung** |
| jeton | `user_role` : **`administrator`** |

C'est la démonstration, et non plus la supposition, de pourquoi le PASS
d'écran de S-135 ne peut pas devenir un PASS serveur. **Le sélecteur de profil
est une vue, pas une frontière.** Quiconque testerait les droits en basculant
de profil croirait éprouver un verrou alors que le serveur voit toujours le
même compte.

## ② Le serveur refuse l'anonyme — mesuré

Requêtes REST directes, clé publiable seule, sans jeton utilisateur :

| Table | anonyme | authentifié (`administrator`) |
|---|---|---|
| `app_state` | **401 · 42501 refusé** | 200, 1 ligne |
| `profiles` | 200, **0 ligne** | 200, 1 ligne |
| `event_log` | 200, **0 ligne** | 200, 1 ligne |
| `mitarbeiter` | 200, 0 ligne | 403 · 42501 |

Deux mécaniques distinctes, et les deux tiennent : le magasin principal est
fermé au niveau des DROITS ; `profiles` et `event_log` sont ouverts mais **la
RLS ne rend aucune ligne** — un refus par ligne, sans fuite d'information sur
ce qui existe.

## ③ La matrice de droits est réellement installée — mesuré

`role_permissions` : **229 règles, 12 rôles**. Et `authorize()` s'exécute
côté serveur, lisant le claim du jeton.

| Rôle | Droits | | Rôle | Droits |
|---|---|---|---|---|
| administrator | 50 | | einsatzleiter · verwaltung | 22 |
| geschaeftsfuehrung | 39 | | statistiker · einsatzplaner | 12 |
| teamleiter | 34 | | kraftstoff · fuhrpark · lohn · ln_manager | 8 |
| | | | materialwirtschaft | 6 |

**L'asymétrie est réelle**, pas décorative : 28 permissions que
l'administrateur a et que l'Einsatzleiter n'a pas — `kosten.select`,
`kosten.write`, `fuhrpark.write`, `dokumente.medizinisch.select`,
`dsgvo.export`… Et le Lohn n'en a que huit, toutes en lecture sauf les
Anträge.

## ④ Ce qui reste, et pourquoi — la réserve, enfin précise

`profiles` compte **exactement une ligne** (`content-range: 0-0/1`, contre
`0-0/229` pour le témoin sur `role_permissions`). **Il n'existe aucune session
non-administrateur à ouvrir.**

La réserve n'est donc plus *« on ne sait pas si le serveur protège »*. Elle
est :

> La machinerie est **installée, active et asymétrique** — mesurée sur les
> quatre points ci-dessus. Ce qui manque est un **second compte** pour tirer
> le coup de feu : une session `einsatzleiter` qui demande `kosten.select` et
> se fait refuser.

**S-136 n'est toujours pas PASS** — et il ne le sera pas sans ce compte. Mais
il n'est plus dans le noir : le « FAIL critique » qu'il redoutait (aucun
verrou côté serveur) est **écarté par la mesure**.

## Ce qu'il faudrait, exactement

Un compte de test avec `drole = "einsatzleiter"`, que le propriétaire seul peut créer.
Trois requêtes suffiraient alors, et elles sont déjà écrites :

```
GET /rest/v1/app_state            → doit répondre selon ses droits
POST /rest/v1/rpc/authorize {p_permission:"kosten.select"}   → doit dire false
GET  la table des coûts           → doit refuser
```

Le jour où ce compte existe, S-136 se joue en trois minutes.

## Une alerte pendant la mesure, et ce qu'elle enseigne

le propriétaire a vu Material, Lohn-Monat et la plupart des modules disparaître de son
écran, et m'a demandé ce que j'avais effacé. **Rien** : cette manche n'a
produit que des lectures (jeton, `GET` REST, matrice). Ce qu'il voyait était le
menu du profil **Einsatzleitung**, sur lequel j'avais basculé l'app pour
mesurer le point ① — et qui, par construction, n'a ni Material ni Lohn-Monat.

Vérifié ensuite, base à l'appui : le compte porte toujours ses **quatorze**
`droles` (`master, statistiker, material, lnb, fuhrpark, kraftstoff, lohn,
chefin, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft,
projektmanager, verwaltung`) et le menu complet compte **160 entrées**.

> **La leçon, et elle vaut pour la suite du test** : un test qui bascule le
> profil de production laisse l'utilisateur devant une app amputée sans
> explication. Le geste était juste, son effet de bord ne l'était pas. À
> l'avenir : annoncer la bascule, et revenir au profil d'origine dans la
> foulée — comme on rend un terrain.

---

# 13.08 · CLÔTURE DE LA CAMPAGNE — CE QUI EST JOUÉ, ET LA SEULE CHOSE QUI RESTE

## L'état, sans arrondi

**Les 150 scénarios sont joués.** Un seul n'est pas PASS, et il ne peut pas
l'être ici : **S-136**, qui demande une session non-administrateur pour tirer
sa requête. Sa réserve est désormais *précise* et non plus vague — la
machinerie serveur est installée, active et asymétrique ; il manque un compte.

**127 défauts nommés**, dont les derniers de la campagne :

| | |
|---|---|
| n°119 | l'effet partait avant que la décision soit acquise |
| n°120 | un rôle autorisé qui n'existe pas (`gf` au lieu de `chefin`) |
| n°121 | la cascade de suppression ignorait six magasins |
| n°122 | le nettoyage de masse cachait son ampleur — 231 chantiers réels |
| n°123–126 | les défauts trouvés en effaçant vraiment les données de test |
| n°127 | les actes sur les comptes ne laissaient aucune trace |

## Les cinq leçons que cette campagne a payées cher

**① Un banc vert ne vaut pas un PASS.** Écrit dès le 10.08, vérifié tous les
jours depuis. Le n°110 l'a rappelé le plus durement : six mesures vertes, et
l'écran montrait le contraire parce que ma semaine synthétique avait un statut
comptant.

**② Un banc qui recopie l'implémentation ne prouve que la constance de
l'erreur.** Quatre fois : n°53, n°109, n°120 — et le n°121, où c'était mon
propre banc qui validait ma propre supposition. La parade est toujours la
même : **citer la source, pas le code**. `ROLLEN_DEF` pour les rôles, le
Wortlaut pour les règles, la donnée réelle pour les formes.

**③ Une leçon déjà écrite ne protège personne tant qu'on ne la relit pas.**
Le n°60 disait « l'id porte le destinataire ». J'ai refait la faute au n°111,
le même jour, à quelques heures d'intervalle.

**④ Une mesure ne vaut que si l'instrument emprunte le chemin de la vie
réelle.** Deux fois en S-144 mon outil contournait ce qu'il prétendait
éprouver — et j'étais à une phrase d'annoncer que le verrou de concurrence
n'existait pas.

**⑤ Regarder avant de détruire.** Le n°122 n'a pas été trouvé par un test mais
par le réflexe de calculer ce qu'un bouton allait effacer. 231 chantiers réels
attendaient derrière une confirmation qui n'annonçait ni nom ni nombre.

## Ce qui reste à le propriétaire, et à lui seul

**Un compte de test `drole = einsatzleiter`.** Trois requêtes suffiront, elles
sont écrites au journal. C'est la dernière ligne de la campagne.
