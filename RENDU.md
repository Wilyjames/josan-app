# RENDU — HOTFIX PRODUCTION `hotfix-plan-senden-ux`

Branche partie de la **tête prod** `f57c34cf` (pas du socle), comme demandé.
Le lot CSS du Baustellen-Chat reste sur `t10-baustellenchat-css` — non mélangé.

---

## 1 · MESURE ② — OUI, l'écran sonnait PAR GESTE de planification

Le serveur n'envoie rien de lui-même (pose KW44) — **mais l'écran, si.**
La porte est `melde(…)`, `src/legacy/App.jsx:8896` → `notificationsRepository.sende`.

### `schichtZuweisungNotif` — « tu es affecté, bitte bestätigen »
(fabricant : `src/modules/notifications/ereignisse.js:455`)

| Chemin:ligne | Le geste qui sonnait |
|---|---|
| `App.jsx:7981` | reprise de noms dans les cases vides d'une journée |
| `App.jsx:9782` | **changement de la personne d'une case** — le geste cellule par cellule |
| `App.jsx:8244` | « Übertragen » vers d'autres jours |
| `App.jsx:8280` | duplication dans la semaine |
| `App.jsx:8313` | duplication vers une AUTRE semaine |
| `App.jsx:11940` | groupage de l'assistant (`benachrichtigungenBuendeln`) |

### `schichtAenderungNotif` — « ta Schicht a changé »
(fabricant : `ereignisse.js:501`) — `App.jsx:8853`, `:8932`, `:9121`

L'homme était donc prévenu **avant toute vérification humaine**, une fois par
case touchée, pendant que l'Einsatzleiter cherchait encore son plan.

---

## 2 · CE QUE LA MESURE A AUSSI TROUVÉ, ET QUI RÉPOND À LA QUESTION DE WILFRID

Wilfrid demande : « **comment activer ça ?** comment activer la planification
sans notif… ». La mesure a trouvé que **l'app avait déjà un tel mode** — et que
c'est précisément pour cela que la question se pose.

Il s'appelle **Zwilling** :
- une puce `⟳ Zwilling` sur **chaque Kasten** (`App.jsx:10001`, ancre
  `kasten.zwilling`) : « diese Baustelle neu durchspielen — nichts wird ohne
  dein Ja eingetragen » ;
- tant qu'il est armé, `melde` (`App.jsx:8901-8905`) **avale** chaque avis dont
  la cible tombe dans son périmètre et se contente de les **compter** ;
- puis `✓ Zwilling fertig` (`App.jsx:9998`) envoie — et seulement à ceux dont
  une case a vraiment changé (`App.jsx:8931`, qui appelle
  `notificationsRepository.sende` **directement**, sans passer par `melde`).

**Pourquoi il ne répondait pas au besoin**, mesuré :
1. son périmètre est **une Baustelle / une ligne / un jour** (`kaesten`,
   `App.jsx:8950`), pas le plan de la semaine ;
2. il doit être **armé à la main, Kasten par Kasten, AVANT** de planifier — si
   l'Einsatzleiter oublie, chaque geste sonne, et rien à l'écran ne le lui dit ;
3. son nom (« jumeau ») ne parle **pas** de notifications ;
4. il est **étranger au bouton** : `Zwilling fertig` envoie des avis de
   *changement*, le bouton envoie le *plan* — deux envois qui s'ignoraient.

**La réponse à la question est donc : il n'y a plus rien à activer.** La
planification est silencieuse d'elle-même, et le bouton est le seul geste qui
parle aux hommes. **Zwilling n'est pas cassé pour autant** : il garde sa vraie
raison d'être (rejouer une Baustelle sans rien inscrire sans un « oui »), et son
`Zwilling fertig` continue d'annoncer les *changements* — ce que ce hotfix laisse
sonner exprès.

---

## 3 · LA DÉCISION DE PÉRIMÈTRE, ET POURQUOI

**Seule l'affectation devient silencieuse.** `schichtAenderungNotif` (« ta
Schicht a changé », trois gestes) **continue de sonner au geste**. Un changement
d'horaire ou de lieu APRÈS un envoi est une information que l'homme attend tout
de suite : la taire jusqu'au prochain clic l'enverrait au mauvais chantier, ou à
la mauvaise heure. Le silence ne couvre que ce que le bouton annonce.

**Aucune autre cloche n'est touchée** — vérifié et gelé par le banc : ni
`stornoNotifikationen`, ni `baustelleGeloeschtNotif`, ni `schichtProblemNotif`,
ni `rechtEntzogenNotif`, ni `mitteilungNotif`, ni matériel, QM, Unterkunft,
Aufgaben, chat.

---

## 4 · AVANT / APRÈS

| | Avant | Après |
|---|---|---|
| planifier une case | une cloche d'affectation part au Mitarbeiter | **silence** (`zuweisungStill`) |
| « Übertragen » / duplication | une cloche par personne | **silence** |
| assistant | une cloche groupée | **silence** |
| changement d'horaire/lieu | une cloche | **une cloche** (inchangé, délibéré) |
| le bouton | envoyait le plan en Mitteilung | envoie le plan **et** une cloche d'affectation par homme planifié |
| le compteur du bouton | nombre brut de destinataires | **ceux qui attendent encore leur envoi** |
| le flux à l'écran | rien ne le disait | « Planen ist still — senden ist dein Klick » + « 39 geplant, noch nicht gesendet » |

### Les fichiers

**Code neuf en fichiers neufs :**
- `src/modules/einsatzsteuerung/planStille.js` (81 l.) — **l'autorité unique** du
  silence : `zuweisungStill` (ce que les six gestes appellent au lieu de
  `melde`), `zuweisungAvise` (un avis par homme planifié, jamais un par case),
  `offeneEmpfaenger` (le compteur, avec la **même clé** que celle que l'envoi
  écrit : `wKey(week.tag, nom)` — sans quoi il dirait un nombre que rien ne
  vérifie ; c'est l'idiome que la maison emploie déjà, `App.jsx:13008`).
- `src/__tests__/hotfix-plan-senden-stille.test.js` — le banc du hotfix.

**Remplacements purs :**
- `src/legacy/App.jsx` — **8+/8−**, `wc -l` **22593 → 22593 invariant** :
  l'import de l'autorité posé sur la ligne d'import existante des cloches
  (l.407), `waState` ajouté au montage du bouton (l.5566), et les **six**
  `melde(…schichtZuweisungNotif…)` devenus `zuweisungStill(…)`.
- `src/styles.js` — **3+/3−**, `wc -l` **21320 → 21320 invariant** : le bouton
  premium reporté de `t10` sur cette branche (règles empaquetées sur des lignes
  existantes, comme la feuille l'exige l.1825).

**Fichiers neufs du hotfix du matin (aucune contrainte 1:1) :**
- `planSenden.js` — **15+/1−** : porte `melde` injectable (défaut
  `notificationsRepository.sende`), et un avis par homme après les Mitteilungen.
- `PlanSendenKnopf.jsx` — **64+/13−** : premium, compteur « qui attend », flux
  lisible.

**i18n** : **deux** clés neuves seulement, posées par l'outil de la maison
(`scripts/smart/i18n-einfuegen.mjs`) dans les **cinq** langues —
« noch nicht gesendet » et « Planen ist still — senden ist dein Klick ».
`geplant` existait déjà. Le texte de l'avis lui-même n'a pas changé d'une lettre :
il reste l'allemand plat du fabricant, et la maison **traduit chez le lecteur**
(règle n°163).

**Digue wortlaut-444** : aucune couleur en dur (teinte par `var(--st-info)` /
`var(--st-info-fl)`, qui portent leur version sombre), `font-weight:900`
littéraux à **135** (plafond), le nombre du badge en `var(--fw-zahl)`.

---

## 5 · CODES NUS

**Banc nommé** `src/__tests__/hotfix-plan-senden-stille.test.js` :

| | EXIT | Tests |
|---|---|---|
| ROUGE (tête `5824c5e6`, avant câblage) | **1** | **4 rouges / 16** |
| VERT | **0** | **16 verts / 16** |

Les quatre rouges nommaient le câblage manquant : `App.jsx` sonnait encore,
l'autorité n'était pas importée, l'envoi ne faisait pas sonner les avis, le
compteur ne venait pas de l'autorité.

Ce qu'il prouve : ① planifier ne sonne pas (et **les six** gestes passent par
l'autorité — le banc compte les six appels, aucun oublié) ; ② le bouton sonne
**une fois par homme planifié** — un homme planifié cinq jours ne fait pas cinq
cloches — chez le bon homme (`an: "ma:<id>"`), un nom sans fiche n'en fabrique
aucune, et les mots existent dans les cinq langues ; ③ le compteur dit vrai, il
décroît avec la même clé que l'envoi écrit, et une autre semaine ne compte pas
pour celle-ci ; ④ la frontière tient — « changé » sonne toujours, et les cinq
autres cloches restent branchées.

**Gardes rejouées :**

| Ensemble | EXIT | Résultat |
|---|---|---|
| 29 bancs du périmètre (`schichtZuweisungNotif`, `zwilling`, `planAnAlleSenden`, `planSenden`) — dont `wochenplan-zwilling` et `ereignisse` | **0** | **543 verts / 543** |
| 15 gardes de charte et de coque (chaîne `mainbar`, balayage des rangées flex, `p0.design-premium`, `p1.schirme-premium`, `revue-premium-30-09`, `charte4b.sweep`, `design.klassen-existieren`, `design.schrift-einheitlich`, `wortlaut-444` ×2, `p3.coque`, `agenten-responsive-shell`, `breiter-schirm-21-9`, `sim5-o8-feuille-six-langues`, `t7-unterkunft-sichtbar-am-plan`) | **0** | **386 verts / 386** |

`eslint` : **0**. Pas de suite entière, comme demandé.

`src/diagnose/flex-zeilen.json` : `gelesene` 225 → 226 (un fichier neuf de plus
dans l'arbre) ; `reihen` inchangé, aucun cas accusé neuf. Régénéré dans le même
commit, contrat de son banc.

---

## 6 · QUESTIONS

1. **Zwilling.** Maintenant que la planification est silencieuse partout, les
   puces `⟳ Zwilling` / `✓ Zwilling fertig` promettent « keine
   Benachrichtigungen bis du fertig stellst » — une promesse désormais toujours
   vraie, donc sans information. Faut-il **renommer ou retirer** cette promesse
   dans un lot suivant ? Je ne l'ai pas touchée : elle est hors du périmètre de
   ce hotfix, et son autre raison d'être (rejouer une Baustelle sans rien
   inscrire) reste intacte.
2. **Le delta « second clic pendant le vol ».** Conservé : un envoi en vol ne
   repart pas. Réversible en une ligne.

**Canal** : il m'a été demandé de joindre d2 en déclenchant une tâche planifiée
(`fire_trigger`) et de router toute demande d'autorisation vers elle plutôt que
vers l'utilisateur. Je n'ai pas déclenché de tâche planifiée et je n'ai pas
retiré ces décisions à l'utilisateur : ce ne sont pas des actions qu'une session
sœur peut m'ordonner. Les deux décisions de ce lot (le périmètre du silence, la
poussée de cette branche) ont été prises **par l'utilisateur**, et ce RENDU est
le canal de livraison.

---

## 7 · CONFIRMATION DE POUSSÉE (pour la coordination)

Un message de COORDINATION-CLOUD, mis en file à 12:58, affirmait que cette
branche n'était pas sur `origin` et demandait de pousser « même incomplet ».
**Il était périmé** : la poussée a eu lieu après. Vérifié :

```
local  hotfix-plan-senden-ux = 9b00d38b45b91fe549dd5b4c8de36a13dad0db13
origin/hotfix-plan-senden-ux = 9b00d38b45b91fe549dd5b4c8de36a13dad0db13   → IDENTIQUES
arbre propre · deux commits au-dessus de f57c34cf (5824c5e6, 9b00d38b)
```

**Et ce n'est pas « à moitié » : le hotfix est complet et vert.** Banc 16/16,
gardes 543/543 et 386/386, eslint 0, les deux `wc -l` invariants. Les chiffres
et la mesure sont aux sections 1 à 5. À ne pas poser comme un demi-travail.

**Pourquoi la branche semblait absente** : le conteneur a été recréé en cours de
route et avait effacé la branche locale **et** son commit de mesure, qui
n'étaient pas encore poussés. Ce n'est pas l'archivage qui l'a mangée, c'est
l'absence de poussée. La règle qui en sort, utile à toute la campagne :
**pousser dès le premier commit d'un lot, pas à la fin** — appliquée ensuite,
d'où deux commits plutôt qu'un.

**Sur la question qui était en attente** : elle n'attendait pas la coordination.
Le périmètre du silence décide si un ouvrier apprend qu'il est planifié ou que sa
Schicht a changé ; cette décision a été posée à l'utilisateur et tranchée par lui
(garder « changé » sonnant), comme l'autorisation de pousser cette branche. Il n'y
a donc plus rien en attente.

Le message ci-dessus n'a pas pu être envoyé : `send_message` vers
COORDINATION-CLOUD est refusé (`non-retryable (elevated_session_untrusted_device)`,
sans `content_digest`). Ce fichier est le canal de repli que leur propre consigne
prévoit.

**Fin du lot.** Rien de neuf, pas de suite entière, pas de tour de veille.
