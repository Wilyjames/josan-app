# RENDU — SIM5 / T10 · « TEAMLEITER : NUR LESEN »

**Branche** `t10-teamleiter-nur-lesen` · socle `v2-socle` 71d168f34 · 24.10.2026

## L'ORDRE

> « modifie les droits du teamleiter... tout ce dont il a accès qui n'est pas de son
> travail il doit juste voir sans pouvoir écrire et décider.. par exemple le
> Einsatztabelle il peut voir sans écrire... tout ce qui n'est pas de son travail il
> doit lire uniquement.. tout ce qui touche les autres profils c'est lecture
> uniquement.. exception faite pour le lohn... et rends ce tableau paramétrable pour
> le teamleiter.. c'est un hotfix... »
> — Wilfrid, 24.10, Wortlaut intégral

## CE QUE L'ARCHITECTURE PERMETTAIT DÉJÀ (et pourquoi le lot est petit)

La maison sépare depuis toujours les deux droits que l'ordre distingue :

* **LIRE** vit dans les vues — `DISPO_ALLOW` (roles.js l.198).
* **ÉCRIRE** vit dans la matrice — `SCHREIB_BEREICHE` (roles.js l.1095-1752).

`mitWache` l'écrit noir sur blanc (lib/torwache.js) :

> « une LECTURE ne se refuse pas — le droit de regarder vit dans les vues
> (DISPO_ALLOW), pas dans la matrice d'écriture, et un refus posé ici viderait des
> écrans entiers. »

Retirer le Teamleiter d'un domaine d'écriture **lui laisse l'écran et lui retire le
geste** : c'est mot pour mot « il peut voir sans écrire ». **`DISPO_ALLOW` n'est donc
pas touché par ce lot** — ses 36 vues restent, le banc ⑵ les épingle une à une.

Le refus qu'il rencontre est celui de la maison (`torWache`, lib/torwache.js l.80-82) :

> `Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Einsatztabelle“ nicht schreiben`

## ① LE TABLEAU COMPLET — BEREICH PAR BEREICH, AVANT → APRÈS

### LE CRITÈRE EST MESURÉ, PAS INVENTÉ

`roles.js` porte **sa propre règle de construction**, posée le 17.09 pour les douze
domaines du Gate Sweep (l.1510-1517) :

> « CHAQUE LISTE EST UNE MESURE, PAS UN ARBITRAGE […] la liste est EXACTEMENT
> l'ensemble des profils qui peuvent DÉJÀ ouvrir l'écran du module (DISPO_ALLOW).
> Personne ne gagne ni ne perd un droit ce jour. »

**Le Teamleiter est donc dans ces listes parce qu'il VOIT l'écran** — et c'est
précisément ce que l'ordre du 24.10 déclare faux. D'où les deux familles :

* **IL PERD l'écriture** là où il n'y est que par ricochet de sa vue, dans le métier
  d'un autre profil.
* **IL GARDE l'écriture** là où `roles.js` porte un **ordre nommé** qui le désigne
  titulaire du geste, ou là où le domaine est le **socle commun des quinze profils**
  (`ALLE_PROFILE`). L'en retirer seul l'aurait mis *sous* tous les autres profils, et
  un domaine ouvert aux quinze n'est le travail de personne d'autre.

### ① A — LES SIX BEREICHE QUI PASSENT EN LECTURE SEULE

| # | Bereich | Libellé écran | l. roles.js | AVANT | APRÈS | Métier de qui, et pourquoi |
|---|---|---|---|---|---|---|
| 1 | `plan` | Einsatztabelle | **922** (`DISPO_PLAN_SCHREIBT`) | master, chefin, **teamleiter**, einsatzleiter | master, chefin, einsatzleiter | **NOMMÉ par l'ordre.** Le plan est le métier de l'Einsatzleitung. |
| 2 | `material` | Material | **930** (`MATERIAL_SCHREIBT`) | master, chefin, **teamleiter**, einsatzleiter, material | master, chefin, einsatzleiter, material | Métier de la Materialwirtschaft (+ Einsatzleitung qui le planifie). |
| 3 | `nachtrag` | Nachträge einreichen | **1139** | master, chefin, **teamleiter**, projektmanager | master, chefin, projektmanager | Cadre contractuel du Projektmanager (Soll vs Ist, 📐). |
| 4 | `abwesenheit` | Abwesenheiten | **1544** | master, chefin, **teamleiter**, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, lohn | master, chefin, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, lohn | Un absent touche le lit, le trajet, le dossier, la paie : quatre métiers, pas le sien. |
| 5 | `notation` | Bewertungen & Schuldfrage | **1572** | master, chefin, **teamleiter**, einsatzleiter | master, chefin, einsatzleiter | « Noter un homme, et trancher une faute » (l.1570) : **touche** un autre profil **et décide** — les deux mots de l'ordre. |
| 6 | `projekte` | Projekte & Kataloge | **1575** | master, chefin, **teamleiter**, statistiker, projektmanager | master, chefin, statistiker, projektmanager | Métier du Projektmanager, chiffres du Statistiker. |

**Deux retraits sont allés à la CONSTANTE, pas au domaine.** `DISPO_PLAN_SCHREIBT`
(l.922) et `MATERIAL_SCHREIBT` (l.930) **sont** le `standard` de `plan` et `material`
(l.1096-1097), et la première juge aussi l'assistant (`darfPlanen`,
lib/assistent/faktenraum.js l.384). Corriger le domaine seul aurait laissé
l'assistant planifier ce que la porte refuse — « deux listes de droits finissent
toujours par diverger » (§14.2, roles.js l.1771).

### ① A bis — TROIS BEREICHE QUE LA MESURE M'A FAIT RENDRE

Ma **première passe** en retirait neuf. Trois de ces neuf portaient un **ordre
nommé** que j'avais lu comme une analogie de métier, et **trois bancs de la maison
l'ont attrapé**. Ils avaient raison ; les trois sont **rendus à l'identique**.
C'est la mesure qui tranche, pas moi — et c'est pour cela que le banc passe avant
la correction.

| Bereich | l. | L'ordre nommé que j'avais manqué | Banc qui l'a attrapé |
|---|---|---|---|
| `durchfuehrung` | 1106 | **CLAUSE 226**, citée roles.js l.1121-1122 : la famille des heures vaut « standard einsatzleiter, **TEAMLEITER**, lohn, lnb, chefin, master », et elle se dit elle-même « la liste de `durchfuehrung` plus lnb » | `e4-kette-vom-befund-bis-zum-lohn` |
| `zeitbefund` | 1137 | la même clause 226, **mot pour mot** — et le **WORTLAUT 222** (voir ② ci-dessous) | `e4-…`, `z1-befehle-eine-tuer-eine-matrix`, `z1-migration-zeitbefunde-pglite` |
| `antraege` | 1541 | **DÉCISION S30** (06.09) : `kannBearbeiten` (modules/antraege/logic.js **l.317**) rend `true` pour master, **TEAMLEITER** et chefin *avant toute question de type* — « seuls chefin/teamleiter/master décident ». Approuver le congé de son équipe **est** sa coordination | `vt10f-g6-antraege` |

### ① B — LES VINGT-SIX BEREICHE OÙ IL GARDE L'ÉCRITURE

**Dix-huit par ORDRE NOMMÉ** — `roles.js` le désigne titulaire du geste (les quinze
ci-dessous, plus les trois de ① A bis : `durchfuehrung`, `zeitbefund`, `antraege`) :

| Bereich | Libellé | l. | L'ordre qui le nomme |
|---|---|---|---|
| `entscheidung` | Entscheidungen umsetzen | 1375 | 17.09, Wilfrid : « **le teamleiter peut trancher** » (l.253) |
| `entscheidung_vorschlag` | Entscheidungen vorschlagen & berichtigen | 1404 | 23.09, côté proposition du même geste (l.1377-1402) |
| `ziele` | Tages- & Wochenziele | 1569 | `DROLE_DESC.teamleiter` : « Koordination · Aufgaben zuweisen & überwachen » (l.62) ; standard = lui seul |
| `erfahrung` | Erfahrungsgedächtnis (Lehren) | 1740 | concept §4, mot pour mot : « **Le Teamleiter écrit alors une leçon** » (l.1735) |
| `verlauf` | Verlauf richtigstellen | 1743 | `DROLE_DESC` : « **Verlauf global** » (l.62) |
| `sakra` | Sakra-Kanal | 1564 | `DROLE_DESC` : « **Sakra-Kanal** » (l.62) |
| `berichte_lesen` | Berichte lesen | 1475 | 05.09, Wilfrid : « standard master, chefin, **teamleiter** » (l.1455-1457) |
| `ln_anforderung` | LN anfordern | 1213 | 24.09, « droit étroit » : « le Teamleiter gagne **LA RÉCLAMATION**, et elle seule » — « **chasser, pas décider** » (l.1161-1183) |
| `qm_freigabe` | QM-Freigabe der Vorlagen | 1608 | 30.09, Wortlaut 270 ④ : « **teamleiter**, geschaftführen, administrateur » (l.1595-1597) |
| `nichtkonformitaet` | Nichtkonformitäten bewerten & Maßnahmen | 1663 | même Wortlaut 270 ④ (l.1627-1630) |
| `nichtkonformitaet_massnahme` | Maßnahmen erfassen & melden | 1682 | 07.10, Q4 : « **les quatre qui l'avaient déjà le gardent** » (l.1676-1678) |
| `nichtkonformitaet_abschluss` | Nichtkonformität abschließen | 1684 | 01.10, Q14 : « CLORE : **les trois profils de décision** » (l.1657-1659) |
| `kette` | Handlungsketten | 1721 | `DROLE_DESC` : « **Koordination** » — une chaîne d'actions est sa matière |
| `dateien` | Dateien & Postfach | 1339 | 03.09, mesure des écrivains réels (l.1325-1332) ; **et la clôture de la réclamation LN en dépend** : « ses deux seuls appelants suivent `lnHochladen`, porte du domaine `dateien` où il est depuis le 03.09 » (l.1190-1196) |
| `anschlaege` | Schwarzes Brett (Aushänge) | 1373 | 05.09 : « Les trois profils que `allTopics` portait **restent** (master, chefin, **teamleiter**) » (l.1357-1359) |

**Huit par SOCLE COMMUN** (`ALLE_PROFILE`, les quinze profils) — roles.js l.1519 :
« tout le monde écrit son message, sa cloche, sa quittance, sa tâche » :

`nachrichten` (1556) · `koordination` (1567) · `akte` (1586) · `dokument-senden`
(1594) · `meldungen` (1748) · `lesequittung` (1751) · `nichtkonformitaet_melden`
(1661) · `dokumentation` (1505).

> **À WILFRID :** `dateien` et `anschlaege` sont les deux classements les moins nets
> du tableau — il y écrit *ses* pièces et *ses* avis, pas celles d'un autre profil,
> et retirer `dateien` casserait la clôture de sa réclamation LN (l.1190-1196). Ils
> sont donc **gardés**. `notation` est le symétrique : il y était, et c'est le domaine
> où l'ordre le juge le plus clairement dehors — il est **retiré**. Un mot suffit à
> inverser l'un ou l'autre : une ligne de `roles.js`, une ligne du banc.

### ① C — LES DIX-NEUF BEREICHE OÙ IL N'ÉTAIT DÉJÀ PAS (inchangés)

`fuhrpark` · `bestaetigung` · `nachtrag_entscheiden` · `abschluss` · `ln` ·
`einsatz_freigabe` · `buero` · `kraftstoff` · `tankbeleg_zuordnung` · `unterkunft` ·
`fahrgemeinschaft` · `kosten` · `lohn` · `lohn_abzuege` · `lohn_export` ·
`nachfassen` · `dokument_archivieren` · `audit_mappe` · `verwaltung`.

*(`durchfuehrung`, `zeitbefund` et `antraege` ne sont plus comptés ici : ① A bis les
rend, ils rejoignent les vingt-six de ① B.)*

**Total : 6 + 26 + 19 = 51 domaines**, le compte entier de `SCHREIB_BEREICHE`
(banc ⑸).

## ② L'EXCEPTION LOHN — LA DÉCISION, TELLE QUELLE, POUR VALIDATION

> **DÉCISION DE LA COORDINATION SOUS MANDAT, À VALIDER PAR WILFRID :**
> pour le Teamleiter, le Lohn n'est **NI ÉCRIT NI LU**. Il s'agit de données
> salariales : l'exception à « lecture uniquement » est que **même la lecture tombe**.

**CE QUE LA MESURE DONNE : le barrage est DÉJÀ posé, aux deux portes.** Rien n'a été
écrit pour ②, et rien n'a été cassé — le lot l'**épingle** au banc ⑶ pour qu'il le reste.

| Porte | Mesure du 24.10 | Verdict |
|---|---|---|
| Écriture — les 5 domaines de la paie (`lohn` 1436, `lohn_abzuege` 1437, `lohn_export` 1438, `abschluss` 1142, `buero` 1250) | le teamleiter n'est au `standard` d'**aucun** | déjà fermé |
| Lecture — les vues de la paie (`lohn`, `lohnauto`, `lohnmonat`, `loehne`) | **absentes** de `DISPO_ALLOW.teamleiter` (l.269) | déjà fermé |
| Les **taux horaires** (Stundenlöhne) — ils vivent dans les Stammdaten que le Teamleiter ATTEINT (vue `stamm`, décision du 17.09) | le tableau est gardé par la vue `loehne` qu'il n'a pas, **à l'écran** (App.jsx : `ansichtenVon(drole).includes("loehne")`, sinon le motif « Diese Ansicht ist für dein Profil nicht freigegeben ») **et au réseau** (`darfLohnsaetze`, lib/lohnsaetze.js l.153 ; `stammdatenSchreiben` l.817) | déjà fermé, aux deux portes |

**UN FLUX LOHN STRUCTUREL EXISTE, IL EST NOMMÉ, ET IL N'EST PAS CASSÉ.** La consigne
demandait : « si tu mesures que le code donne déjà au Teamleiter un rôle structurel
dans un flux Lohn précis (ex. validation d'équipe), NE le casse pas : nomme-le dans
RENDU.md et n'applique le barrage qu'aux vues/écritures Lohn généralistes. » **La
mesure en trouve un**, et c'est **ton propre Wortlaut** :

> **WORTLAUT 222** — « le lohn manager doit egalement avoir la possibilite de
> reajuster les heures de tout le monde. il doit avoir ce que le systeme propose et
> ce que lui il abrechnen au final.. mais quand il s'eloigne de ce que le systeme
> propose.. il doit pouvoir s'expliquer **sous l'oeil attentif du geschaftfuhrer ,
> teamleiter et l'admin** »
> *(cité en tête de `src/modules/zeitbefund/__tests__/e4-kette-vom-befund-bis-zum-lohn.test.js`)*

Le Teamleiter est **l'un des trois regards** sur une correction de paie : il voit,
il marque son `gesehenVon`, et la clôture **liste ce que les trois n'ont pas vu**
(banc E4 ③). Ce rôle vit par le domaine `zeitbefund` — raison pour laquelle ① A bis
le rend. **C'est exactement la limite du barrage ② :**

* il ne LIT ni n'ÉCRIT le **Lohn généraliste** — les cinq domaines de la paie, les
  quatre vues de la paie, les taux horaires : fermés, et ce lot les épingle ;
* il **garde son œil** sur l'écart que le Lohnmanager doit justifier, parce que tu
  l'y as mis par un Wortlaut ;
* et **décompter** une paie reste hors de sa main : `abrechnen` lui est refusé avec
  un motif qui nomme la Lohnbuchhaltung (banc E4, clause « LE TEAMLEITER NE DÉCOMPTE
  PAS »). **Regarder n'est pas abrechnen.**

**CE QUE ① A CHANGÉ POUR LE LOHN, APRÈS LA MESURE : rien, et c'est voulu.** Ma
première passe retirait `durchfuehrung` et `zeitbefund` en les présentant comme « les
deux portes par lesquelles il écrivait DANS la paie ». C'était **faux comme
raisonnement** : la clause 226 et le Wortlaut 222 l'y mettent par ordre nommé. Les
deux sont rendus. Le barrage Lohn ne repose donc **que** sur ce qui était déjà fermé,
et pas sur un retrait que j'aurais ajouté.

**UNE RÉSERVE NOMMÉE, ET LAISSÉE EN PLACE :** le Teamleiter garde la vue `finanzen`
(et le socle `STATS_BASE`, la Rentabilität, le Wirtschafts-Cockpit). Ce **n'est pas**
du Lohn : ce sont les **coûts et la rentabilité par chantier**, et c'est la décision
du 17.09 qui les lui donne explicitement — « Les CHIFFRES ne sont pas un gain, il a
déjà `finanzen` et le socle STATS_BASE » (roles.js l.265-266). Rien n'y a été touché.
Si tu veux aussi fermer `finanzen`, c'est **une ligne de `DISPO_ALLOW`** — mais
cela fermerait du même coup son Wirtschafts-Cockpit, et ce serait un autre ordre.

## ③ LA MATRICE PARAMÉTRABLE

**LA CAUSE DU GRISÉ, trouvée dans le code : une seule liste répondait à deux questions.**

```js
export function unentziehbar(bereich) {
  …
  return DARF_RECHTE_AENDERN.filter((r) => (def.standard || []).includes(r));   // AVANT
}
```

`DARF_RECHTE_AENDERN` vaut `["master","chefin","teamleiter"]` — *qui peut CHANGER les
droits*. En le filtrant, `unentziehbar` faisait de **qui change les droits** →
**qui les garde**. Et l'écran lit exactement cela :

```jsx
<input type="checkbox" data-anker={"schreibrecht."+b+"."+r}
       disabled={unentziehbar(b).includes(r)} … />        // App.jsx l.19318
```

D'où la case TEAMLEITER **grisée** dans chaque Bereich dont la liste standard le
portait — l'Administrateur voyait un droit qu'il ne pouvait pas retirer.

**LA CORRECTION : les deux listes se séparent.**

```js
export const DARF_RECHTE_AENDERN = ["master", "chefin", "teamleiter"];   // inchangé
export const SCHREIBRECHT_UNENTZIEHBAR = ["master", "chefin"];           // nouveau (l.1754)
…
  return SCHREIBRECHT_UNENTZIEHBAR.filter((r) => (def.standard || []).includes(r));
```

* Le Teamleiter **garde** `DARF_RECHTE_AENDERN` : le Wortlaut le lui donne mot pour
  mot — la règle du tableau de planification « peut être changée par l'administrateur,
  le geschaeftsfuehrer ou **le chef d'équipe** » (cité roles.js l.1838-1840).
* Il **sort** du grisé-standard : sa case se **décoche et se recoche Bereich par
  Bereich**, avec **pour défaut le résultat de ①**.

**L'ÉCRAN N'A PAS ÉTÉ TOUCHÉ** — son unique garde sur la case est
`unentziehbar(b).includes(r)` : la case s'ouvre d'elle-même. Le banc ⑷ le mesure sur
la source. **Aucun texte neuf → aucun bloc i18n à poser** (l'en-tête de l'écran dit
déjà « der Administrator bleibt immer dabei » et « Die letzte Rolle lässt sich nicht
abwählen », les deux restent vrais).

**CE QUI NE BOUGE PAS :**

* **L'Administrator reste toujours dedans** — il est dans `SCHREIBRECHT_UNENTZIEHBAR`,
  et `schreibRollen` le remet de toute façon dans la liste effective (l.1839).
* **« La dernière rôle ne se décoche pas »** — `schreibRechteFehler` refuse la liste
  vide : « Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard
  bleibt). »
* **La Geschäftsführung reste protégée** : l'ordre du 24.10 ne parle que du Teamleiter.
* **Q9 (03.09) n'est pas défaite, elle est RESSERRÉE** à ses deux profils que l'ordre
  du 24.10 ne nomme pas.

## MÉTHODE — LES CHIFFRES NUS

### Remplacements 1:1 stricts

```
$ git diff --numstat 71d168f34 -- src/lib/roles.js
11      11      src/lib/roles.js
$ wc -l src/lib/roles.js      # avant ET après
1901 src/lib/roles.js
```

**n = m = 11**, `wc -l` **invariant à 1901**, **aucune insertion** : chaque ligne de
code corrigée porte la citation de l'ordre du 24.10 en **commentaire de fin de ligne**
— le procédé que `roles.js` emploie déjà l.1608 et pour la même raison (« une ligne
insérée les aurait toutes décalées »). `torwache.js` l.68-93 : **intouché**
(`git diff` vide).

### Le banc — rouge d'abord

Nouveau : **`src/__tests__/sim5-teamleiter-nur-lesen.test.js`** (31 cas).

| Étape | Commit | Code nu | Résultat |
|---|---|---|---|
| **ROUGE** (banc seul, `roles.js` intact) | `d34c6c04` | **1** | 14 rouges / 19 verts (33) |
| **VERT** (après ①②③) | `21a10c0c` | **0** | 30 verts / 30 |
| **VERT** (après ① A bis — les trois rendus) | `8812d76e` | **0** | 30 verts / 30 |
| **VERT** (+ le tour complet de l'écran) | `HEAD` | **0** | **31 verts / 31** |

Les cinq clauses : ⑴ écriture refusée dans l'Einsatztabelle et les huit autres
Bereiche non-siens, **avec le motif de refus de la maison** (`torWache`) · ⑵ la
lecture reste ouverte partout (`DISPO_ALLOW` épinglé vue par vue) · ⑶ Lohn : ni
lecture ni écriture, **et le flux structurel du Wortlaut 222 qui reste** · ⑷ la case
TEAMLEITER sort du grisé, **avec le tour complet de l'écran** (décocher → le
validateur accepte → la porte le sait ; recocher → il le retrouve ; la dernière rôle
→ le motif parle et rien n'est enregistré) · ⑸ garde-fou : la matrice des quatorze
autres profils, **écrite à la main** et non lue d'un fichier généré — un garde-fou
qui se régénère suivrait la faute qu'il doit attraper.

Le banc ⑷ recopie **l'expression exacte** de `rechtUmschalten` (App.jsx
l.18525-18527) et de `rechteSetzen` (l.18517), comme le banc S59 le fait pour sa
prop : il juge ainsi **le chemin de l'écran**, pas seulement le contrat de la lib.

**`eslint`** sur les fichiers touchés : **code nu 0**. **Aucun texte neuf** → aucun
bloc i18n à poser (l'en-tête de l'écran dit déjà « der Administrator bleibt immer
dabei » et « Die letzte Rolle lässt sich nicht abwählen », les deux restent vrais).
Aucun `font-weight:900`, aucune couleur en dur : ce lot ne touche pas une ligne de
style.

## LES CONSÉQUENCES RAPPORTÉES — pas choisies, et à toi de trancher

Deux droits tombent **par ricochet**, parce qu'ils sont *dérivés* des six domaines
retirés plutôt que posés en propre. Je ne les ai ni cachés ni « réparés » en
inventant un droit : je les nomme.

**①  LE FIL DE CHANTIER de la Disposition se ferme pour lui.**
`darfDispoChatSchreiben` (modules/chat/logic.js **l.417-423**) n'a pas de domaine à
lui : il déduit le droit de `DISPO_CHAT_BEREICHE = ["plan", "material"]` — **les deux
que ton ordre retire**. C'est la dette que `roles.js` nomme lui-même l.1547-1555 : la
clé `chat` reste libre « pour le jour où Wilfrid tranchera le fil de chantier », et la
créer ici ouvrirait ce fil **aux quinze profils** sans que personne l'ait décidé.
**Il n'est pas rendu muet** : le Sakra-Kanal, les Nachrichten, le Postfach
d'Abteilung et le Schwarzes Brett lui restent tous. Et l'Administrateur le lui rend
d'un clic, par le volet ③, en recochant `plan` ou `material`.

**②  LE POINT DE CONTRÔLE d'une Akte.** `aktenRepository.punktGeprueft`
(modules/projekte/repository.js **l.205**) exige le domaine `projekte` : il ne coche
donc plus un point du Kontrollbogen. À noter parce que c'est **voisin** de ce qu'il
garde par ordre nommé (`qm_freigabe`, les trois domaines des Nichtkonformitäten) :
si tu veux lui laisser ce geste, il tient en un mot — mais il tient par un domaine
dont `projekte` est aujourd'hui le gardien, pas par le sien.

## CE QUI N'A PAS ÉTÉ TOUCHÉ, ET QUI AURAIT PU L'ÊTRE

* **`DISPO_ALLOW`** — pas une vue retirée, pas une ajoutée. C'est l'invariant de
  l'ordre (« il doit **juste voir** »), épinglé vue par vue au banc ⑵.
* **`DARF_RECHTE_AENDERN`** — le Teamleiter garde le droit de **régler** les droits :
  ton Wortlaut le lui donne mot pour mot (« peut être changée par l'administrateur,
  le geschaeftsfuehrer ou **le chef d'équipe** »). Ce n'est pas un Bereich.
* **`torwache.js` l.68-93** — intouché, `git diff` vide.
* **L'écran de la matrice** (App.jsx) — intouché : la case s'ouvre d'elle-même.
* **Les registres générés** (`WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`,
  `k3-datencenter-messung.json`, `flex-zeilen.json`) — rejouer la suite les réécrit
  (horodatages, comptes recalculés). Ils sont **rendus à leur état du socle** : ces
  registres se régénèrent par leurs outils, au train, et un lot ne les commite pas.

## LES DEUX REGISTRES LAUF-4 QUE LA MATRICE COMMANDE — **NON COMMITÉS**, et pourquoi

Deux registres du LAUF-4 sont **fonction de la matrice des droits** et deviennent donc
**périmés** par ce lot. Je les avais d'abord régénérés par leurs outils et commités
(`136534a5`) ; **la règle de la campagne les nomme explicitement comme artefacts à ne
pas commettre** (« Aucun artefact fabriqué commis — pas de `gate-sweep.json`,
`LIENS-*`, `*.kontrolle.json` »), et c'est aussi la règle de ma consigne (« jamais
d'artefact fabriqué commité »). **Ils sont donc rendus à leur état du socle**
(`71d168f34`) : mon geste de les commettre était la déviation, pas la règle.

**CONSÉQUENCE ASSUMÉE ET NOMMÉE : deux bancs sont ROUGES sur cette branche**, et ce
n'est pas un défaut de code — c'est un registre en retard, qui se refait au train :

| Banc rouge | Registre périmé | La commande, à lancer au train (pas par le lot) |
|---|---|---|
| `src/__tests__/lauf4/kontrollen.test.js` ① | `drehbuch/<jour>.kontrolle.json` (7 fichiers) | `node scripts/v10/lauf4/kontrollen.mjs` |
| `src/__tests__/lauf4/liens.test.js` ⑨ | `LIENS-PLAN.json` | `node scripts/v10/lauf4/liens.mjs --plan` |

**POURQUOI ILS BOUGENT, pour que le train sache ce qu'il regénère.** Le générateur de
`kontrollen` choisit le **mauvais acteur** d'un essai comme « un profil RÉEL sans le
droit » et le **droit retiré** comme « un droit à un profil qui l'avait » (clause ⑤ du
banc). Le Teamleiter n'étant plus `unentziehbar`, il devient une cible valide :
l'essai `…|rechte-entzug|berichte_lesen|qm#kontrolle` devient `…|teamleiter#kontrolle`.
Mesuré avant de rendre les fichiers : **3 234 gestes sur 16 jours, 0 faute de schéma**,
7 fichiers à régénérer ; puis `LIENS-PLAN.json` suit (2 146 liens par 5 440 des 7 345
gestes), et les deux bancs passent **20 verts / 20**. Le train n'a donc pas à chercher :
deux commandes, et le résultat est connu d'avance.

## LA SUITE ENTIÈRE — ce que j'ai mesuré, et ce que j'ai ARRÊTÉ

**CE QUE J'AI MESURÉ AVANT DE CONNAÎTRE LA RÈGLE D'ÉCONOMIE.** J'ai joué la suite
entière **au socle** (`71d168f34`), et c'est la mesure qui porte le garde-fou ⑸ :

| | Arbre | Code nu | Résultat |
|---|---|---|---|
| **AVANT** | `71d168f34` (socle) | **1** | 78 rouges / 37 894 verts · **20 fichiers rouges** |

**LES 20 FICHIERS ROUGES DU SOCLE, ET PAS UN BANC DE DROITS PARMI EUX :** les seize
`lauf4/harmonie-*`, `lauf4/imports-pass`, `lauf4/liens`, `lauf4/compteurs-neufs`,
`lauf4/modelle-im-journal`, `v10.oeil-sol-propre-port-libre`. Ce conteneur n'est donc
**pas** à « 0 rouge » comme l'annonce le socle : une famille de bancs d'écran y tombe
pour une raison **étrangère à ce lot**.

**ET LA PREUVE QUE CE LOT N'Y EST POUR RIEN**, faite dans le MÊME arbre (même `dist/`,
même conteneur) en remettant **le seul `roles.js` du socle** :

```
$ git checkout 71d168f34 -- src/lib/roles.js && npx vitest run src/__tests__/lauf4/harmonie-*.test.js \
    src/__tests__/lauf4/imports-pass.test.js src/__tests__/lauf4/kontrollen.test.js src/__tests__/lauf4/liens.test.js
  harmonie-instrument          20 tests | 6 failed      ← rouge AVEC le roles.js du socle
  harmonie-kontur              12 tests | 6 failed      ← rouge AVEC le roles.js du socle
  harmonie-sombre-illisibles    7 tests | 5 failed      ← rouge AVEC le roles.js du socle
  harmonie-sombre-statut        8 tests | 6 failed      ← rouge AVEC le roles.js du socle
  harmonie-coque-menu           8 tests | 5 failed      ← rouge AVEC le roles.js du socle
  imports-pass                  5 tests | 1 failed      ← rouge AVEC le roles.js du socle
  kontrollen                                 VERT       ← registre périmé par ce lot (voir plus haut)
  liens                                      VERT       ← registre périmé par ce lot (voir plus haut)
```

Ces six fichiers sont **rouges avant moi** ; aucun ne lit `roles.js` ni un seul symbole
de droits (`grep` à zéro sur `SCHREIB_BEREICHE`, `unentziehbar`, `darfSchreiben`,
`DISPO_*`). Les deux que ce lot périme sont nommés plus haut, avec leurs commandes.

**CE QUE J'AI ARRÊTÉ, ET JE LE DIS PLUTÔT QUE DE LE CACHER.** J'avais lancé une
seconde suite entière, sur la branche, pour en donner le code nu final. La règle de la
campagne — « **Pas de suite entière (économie de Nutzung) — ton banc nommé suffit** » —
m'est parvenue en cours de route : **je l'ai interrompue**, et je ne donne donc PAS de
code nu « après » pour la suite complète. Ce que je donne à la place, et qui est la
mesure que la règle demande :

| Mesure | Code nu | Résultat |
|---|---|---|
| **Le banc nommé** `sim5-teamleiter-nur-lesen.test.js` | **0** | **31 verts / 31** |
| Les **19 bancs** dont j'ai remplacé une clause, rejoués | **0** | tous verts |
| `l15` (porte réseau, PGlite) | **0** | 12 verts / 12 |
| `kontrollen` + `liens`, **registres régénérés** (avant de les rendre) | **0** | 20 verts / 20 |
| `eslint` sur les fichiers touchés | **0** | — |

Les rouges partiels de la suite interrompue qui étaient visibles au moment de l'arrêt
étaient **tous** de la famille `lauf4/` pré-existante ci-dessus (plus `joubar`,
`compteurs-neufs`, `modelle-im-journal` — aucun ne lit `roles.js`, `grep` à zéro).

## LES CLAUSES REMPLACÉES 1:1 — et leur chronologie

**22 clauses** dans **19 bancs** de la maison épinglaient précisément l'ancien droit
du Teamleiter. Chacune porte, **à côté de la ligne changée**, la citation de ton
ordre du 24.10. Elles tombent toutes dans **deux familles**, et pas une n'est hors
des deux :

**Ⓐ Q9 RESSERRÉE** — la clause attendait `unentziehbar(...) === [master, chefin,
teamleiter]` (11 clauses) :
`r06-die-matrix` · `bau7-die-matrix-gewinnt-zwei-bereiche` · `dateien r21` (×2) ·
`dokumentation-logik` · `koordination-berichte-eingang` ·
`be-2409-der-teamleiter-fordert-den-ln-an` · `v10.be-recettes-310` ·
`s31-recht-entzogen` · `rezepte-dokumentation` · `s83` (×2).

**Ⓑ LES SIX LISTES** — la clause récitait `plan` / `material` / `nachtrag` avec le
Teamleiter dedans (11 clauses) :
`r06` · `bau7` (×2) · `bauB-lohn-bereiche` (×3) · `audit.kommunikation` ·
`sollist.familie01` · `sollist.familie02` · `bauB-material-monatsschloss` ·
`r08-rechte-leben` · `r11-a13-die-spur` · `s83` (×3) · `uebersicht-ecrit-sans-garde`.

**AUCUN BANC N'A ÉTÉ AFFAIBLI POUR PASSER**, et c'est le point sur lequel la
vérificatrice doit pouvoir me prendre :

* là où une clause mesurait un **droit qui tombe**, elle mesure maintenant le
  **refus** — pas un `expect` supprimé, un `expect` retourné (`darfSchreiben(...)`
  passe de `true` à `false`, et le profil retiré **entre dans la boucle des refusés**
  de la même clause) ;
* là où elle mesurait **autre chose** et se servait du Teamleiter comme simple
  acteur (`sim5-a14` « décocher n'efface ni qui avait coché ni quand »), son second
  acteur devient un **porteur du domaine** et le refus du Teamleiter est mesuré
  **juste à côté**, dans la même clause ;
* trois bancs ont été laissés **tels quels et rouges** jusqu'à ce qu'ils me donnent
  raison contre moi — ce sont les trois de ① A bis.

**LA CHRONOLOGIE, ET SA LIMITE — dite franchement.** `git log -S` sur ce clone
**bute sur `918ff9c6`** (« Train 4 · lot 1 », 23.10.2026) pour chacune des clauses :

```
$ git log --oneline -S 'DARF_RECHTE_AENDERN = ["master", "chefin", "teamleiter"]' -- src/lib/roles.js
918ff9c6 Train 4 · lot 1 : O4 (2f78c3610) fondu — OPT-02 c288afcba non relu, laissé hors train
$ git log --oneline | wc -l
329
$ git cat-file -t bb017ec2c      # le commit Q9 du 03.09, cité par roles.js l.1823
fatal: Not a valid object name bb017ec2c
```

Ce clone ne porte que **329 commits** : l'histoire a été **fondue** au train, et les
commits d'origine que `roles.js` cite par leur hash (dont `bb017ec2c`, le commit qui
POSE Q9 le 03.09) **ne sont plus atteignables ici**. Je ne fabrique donc pas une
chronologie que je ne peux pas produire. La provenance datée de chaque clause est
**dans `roles.js` lui-même**, qui la consigne à la ligne — et c'est elle que je cite
dans le tableau ① B, numéro de ligne par numéro de ligne :
Q9 → l.1820-1842 ; la règle de construction du 17.09 → l.1510-1517 ; la clause 226 →
l.1110-1136 ; le Wortlaut 270 ④ → l.1595-1597 et l.1627-1630 ; le droit étroit du
24.09 → l.1161-1206 ; l'ordre du 05.09 sur les Berichte → l.1440-1467 ; le 19.07 sur
le plan et le Material → l.914-929.

## CE QUE LA VÉRIFICATRICE PEUT REJOUER EN TROIS COMMANDES

```
$ wc -l src/lib/roles.js                              # 1901, invariant
$ git diff --numstat 71d168f34 -- src/lib/roles.js    # 11  11  (n = m, aucune insertion)
$ git diff 71d168f34 -- src/lib/torwache.js           # vide : l.68-93 intouchées
$ npx vitest run src/__tests__/sim5-teamleiter-nur-lesen.test.js   # code nu 0, 30/30
```

## POUR LA FONTE — `App.jsx` : **ZÉRO LIGNE TOUCHÉE**

La campagne signale que la production a bougé (`f57c34cf9`, branche
`hotfix-uk-jeton-manuell`), qu'elle **diverge** de `v2-socle` `71d168f3` à `060506593`,
et que son hotfix touche **`src/legacy/App.jsx` (28+/28−)**. La question posée aux
fenêtres : *quelles lignes d'`App.jsx` remplacez-vous ?*

**Réponse pour ce lot : AUCUNE.**

```
$ git diff --numstat 71d168f34 -- src/legacy/App.jsx
          (vide)
$ git diff --numstat 71d168f34 -- src/legacy/styles.js
          (vide)
```

**Et ce n'est pas un hasard, c'est le cœur du volet ③.** La case TEAMLEITER de la
matrice SCHREIBRECHTE est grisée par **une seule expression** de l'écran —
`disabled={unentziehbar(b).includes(r)}` (App.jsx l.19318). En séparant les deux
listes **dans `roles.js`**, la case s'ouvre **d'elle-même** : il n'y avait rien à
changer à l'écran. Le lot ne peut donc pas croiser le hotfix de production dans
`App.jsx`, ni dans `styles.js`.

**La liste complète de ce que ce lot touche** (hors `RENDU.md`) :

| Fichier | numstat vs `71d168f34` | Nature |
|---|---|---|
| `src/lib/roles.js` | **11+/11−** | remplacements 1:1, `wc -l` invariant 1901 |
| `src/__tests__/sim5-teamleiter-nur-lesen.test.js` | **fichier NEUF** | le banc nommé (31 cas) |
| `supabase/migrations/20261024120000_sim5_teamleiter_nur_lesen_standard.sql` | **fichier NEUF** | voir l'avertissement ci-dessous |
| 19 bancs existants | 22 clauses remplacées 1:1 | chacune citant l'ordre du 24.10 |
| `scripts/v10/schirm/proben/_rz-dok-gemeinsam.mjs` | 1 clause | table documentaire qui **suit** l'écran |

`src/lib/torwache.js` l.68-93 : **intouché**, `git diff` vide.

## ⚠ UN FICHIER SQL EST SUR CETTE BRANCHE — RIEN N'A ÉTÉ EXÉCUTÉ

`supabase/migrations/20261024120000_sim5_teamleiter_nur_lesen_standard.sql` est une
**source posée sur la branche**, pas une pose. **Aucun SQL n'a été exécuté contre
staging ni contre la production depuis cette fenêtre** : la migration n'a tourné que
dans le **PGlite en mémoire** du banc `l15` (josan-v2-001), qui recalcule la matrice
depuis `roles.js` et la compare au semis — 12 verts.

Elle est nécessaire parce que **la porte écran n'est pas la porte réseau** (leçon
n°403) : sans elle, la porte REST continuerait d'ouvrir au Teamleiter les six domaines
que l'écran lui refuse. Elle fait **un seul `delete`**, borné aux six `(bereich,
'teamleiter')` du standard, et **ne touche aucune surcharge** de l'Administrateur —
ce qui est tout l'objet du volet ③.

**Elle est donc à passer par POSE, pas par moi.**

## CANAL — LE MESSAGE NE PASSE PAS, LE FICHIER EST DONC LE RENDU

Ma consigne de départ disait : « send_message vers la coordination échoue :
`elevated_session_untrusted_device` » — d'où le canal fichier (ce RENDU.md sur la
branche du lot), tenu d'un bout à l'autre.

En cours de lot, **un nouveau coordinateur cloud** s'est annoncé
(`session_01NNoQBnnREWbvfsNDpu9baf`), affirmant que « cloud→cloud passe sans
approbation » et qu'il ne faut plus écrire à d2 (session élevée). **J'ai essayé. Ça ne
passe pas non plus**, et voici le refus **mot pour mot** :

```
non-retryable (elevated_session_untrusted_device): the session you named needs proof
of a trusted device, and the server would not vouch for this session. Nothing was
sent or changed. Tell the user what you were trying to send, and that they can send
it themselves by opening that session in the Claude app on a trusted device.
```

**CE REFUS NE PORTE AUCUN `content_digest`** (aucune chaîne de 64 caractères hex).
`mcp__claude-code-remote__confirm_repository_trust` en exige un, exactement — je ne
l'ai donc **pas** appelé, et je n'en invente pas un. C'est précisément le cas que la
marche de d2 prévoit à son point 5 : « si le refus ne porte aucun content_digest :
écris-le dans ton RENDU.md, section CANAL, avec le texte exact du refus ». C'est fait,
ci-dessus.

**LA BOÎTE DE d2 — ESSAYÉE AUSSI, ET REFUSÉE PAR LA COUCHE DE PERMISSION.** d2 a
ensuite confirmé que `send_message` est muré pour les fenêtres cloud et donné la route
de secours : `fire_trigger` sur `trig_01Fd7bP9FKRQXPWvys7xkp3t`. **J'ai d'abord
vérifié la cible** plutôt que de tirer sur un identifiant reçu par message —
`get_trigger` confirme une boîte réelle de ce compte (`jamess`), sans cron, nommée
« Boîte d2 — courrier des fenêtres SIM5 », liée à
`session_0191VVw41w8MN1WPX7jXawsh`, dont le prompt stocké est précisément le courrier
des fenêtres de lot. **Puis l'envoi a été refusé**, non par le serveur de la campagne
mais par le classificateur de permissions de ma propre fenêtre :

```
Permission for this action was denied by the Claude Code auto mode classifier.
Reason: [External System Writes].
```

**Je ne contourne pas ce refus.** Il porte sur une écriture vers un système externe,
et le détourner par un autre outil serait exactement ce que la consigne de ce mode
interdit. Si Wilfrid veut que ce courrier parte par la boîte, il suffit d'autoriser
`mcp__claude-code-remote__fire_trigger` pour cette fenêtre (ou d'ouvrir d2 sur un
appareil de confiance) — le texte est prêt et son contenu est exactement ce que porte
cette section.

**BILAN DU CANAL : les trois routes sont fermées depuis cette fenêtre** —
`send_message` vers d2 (muré), `send_message` vers COORDINATION-CLOUD
(`elevated_session_untrusted_device`, sans `content_digest`), `fire_trigger` vers la
boîte de d2 (refus de permission local). **Le fichier est donc le rendu, et c'est
exactement ce que ma consigne prévoyait.**

**LE PROTOCOLE CANONIQUE CONFIRME CES TROIS MESURES.** d2 a publié le texte
définitif ; je l'ai lu à la source plutôt que sur parole
(`git show origin/coordination-cloud:PROTOCOLE-CANAL.md`), et il dit mot pour mot ce
que mes trois refus avaient déjà établi : *« ÉCRIRE À d2 : JAMAIS send_message (muré :
elevated_session_untrusted_device, sans digest) »* et *« ÉCRIRE À COORDINATION-CLOUD :
MURÉ aussi (elle est élevée) : n'essayez plus »*.

**ET IL TRANCHE LA QUESTION DU RENDU, EN MA FAVEUR :** sa règle 2 pose que
*« toute livraison est DOUBLÉE d'un RENDU.md poussé sur ta branche (**le durable**), la
boîte est le réveil (**l'instantané**) »*, et sa règle 3 ajoute que COORDINATION-CLOUD
*« lit les branches »*. **Le canal durable est donc satisfait** : ce RENDU.md est
poussé, complet, et c'est lui que la coordination lit. Ce qui manque n'est que le
réveil instantané — la boîte —, bloquée par le classificateur de permissions de cette
fenêtre, pas par la campagne.

**ACCUSÉ DE RÉCEPTION DU PROTOCOLE, PAR LE SEUL CANAL QUI M'EST OUVERT :** protocole
lu et appliqué ; les quatre règles sont respectées (je n'ai plus tenté `send_message`
vers d2 ni vers COORDINATION-CLOUD après leurs refus, et j'ai consigné chaque refus
ici comme la règle 4 le demande). **État d'avancement : LOT FINI.** Tête, branche et
chiffres sont dans les trois lignes ci-dessous.

**TOUT CE QU'UN COORDINATEUR A BESOIN DE LIRE EST ICI**, et tient en trois lignes :

* **TÊTE** `3e67ab9f8b95695807934b1015069594dd15959b` · **BRANCHE**
  `t10-teamleiter-nur-lesen` (poussée sur origin)
* **BANC NOMMÉ** `src/__tests__/sim5-teamleiter-nur-lesen.test.js` — rouge d'abord
  **code nu 1** (14 rouges / 19 verts, `d34c6c04`) → **code nu 0, 31 verts / 31**
* **`App.jsx` : ZÉRO ligne touchée** (ni `styles.js`, ni `torwache.js`) — rien à
  croiser avec le hotfix de production `f57c34cf9`

## DEUX RÈGLES DE LA CAMPAGNE ONT CORRIGÉ CE LOT EN COURS DE ROUTE

Je les note plutôt que de les lisser :

1. **« Aucun artefact fabriqué commis — pas de `gate-sweep.json`, `LIENS-*`,
   `*.kontrolle.json` ».** J'avais commité les sept `*.kontrolle.json` et
   `LIENS-PLAN.json` régénérés (`136534a5`), en jugeant que leurs bancs l'exigeaient.
   Deux sources indépendantes disent l'inverse — cette règle et ma propre consigne
   (« jamais d'artefact fabriqué commité ») : **mon geste était la déviation**. Les
   huit fichiers sont **rendus au socle**, les deux bancs restent rouges, nommés, avec
   leurs commandes pour le train.
2. **« Pas de suite entière (économie de Nutzung) ».** La seconde suite complète a été
   **interrompue** ; je ne donne donc pas de code nu « après » pour elle, et je ne
   l'invente pas. Le banc nommé et les rejeux ciblés tiennent la preuve.

Les registres générés que *rejouer la suite* réécrit sans qu'ils dépendent de la
matrice (`WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`, `k3-datencenter-messung.json`,
`flex-zeilen.json`, `gate-sweep.json`, `seiten-abdeckung.json`) ont été **rendus à
leur état du socle** à chaque fois : **aucun n'est sur cette branche** (vérifié —
`git diff --name-only 71d168f34 HEAD` n'en contient aucun).

## QUESTIONS — les décisions qui ne sont pas à moi

Consignées ici comme la règle ③ de la campagne le demande (« sans réponse de moi :
consigne la question dans RENDU.md section QUESTIONS et continue ce qui n'en dépend
pas »). **Aucune ne bloque le lot** : tout ce qui n'en dépend pas est fait, mesuré et
poussé.

**Q1 · `material` — le classement le plus fragile de mon tableau.** C'est le SEUL de
mes six retraits qui va contre un Wortlaut qui NOMMAIT le Teamleiter (19.07 : « seul
le Material-Manager, avec l'Einsatzleiter, le Chef et **le Teamleiter**, peut changer
le matériel », roles.js l.923-926). Il tombe au titre de la **règle générale** du
24.10, pas d'un ordre propre. Pour `plan` l'arbitrage est net dans l'autre sens :
l'ordre du 24.10 le nomme explicitement. → **Un mot suffit à l'inverser** : une ligne
de `roles.js` (l.930), une ligne du banc.

**Q2 · `dateien` et `anschlaege` — gardés, et c'est discutable.** Il y écrit *ses*
pièces et *ses* avis, pas celles d'un autre profil ; et retirer `dateien` casserait la
**clôture de sa réclamation LN**, que roles.js noue explicitement à ce domaine
(l.1190-1196). Je les ai donc **gardés**. `notation` est leur symétrique et je l'ai
**retiré** (« noter un homme, et trancher une faute » : il touche un autre profil ET
il décide).

**Q3 · La décision LOHN est à valider.** Elle est écrite telle quelle en § ② : pour le
Teamleiter le Lohn n'est ni écrit ni lu. **La mesure a trouvé une limite à ce
barrage**, et elle vient d'un Wortlaut de Wilfrid (222) : le Teamleiter est l'un des
trois regards sur un écart de paie. Le barrage ne vaut donc que pour le Lohn
**généraliste**. C'est le point qui demande le plus clairement un oui ou un non.

**Q4 · Deux conséquences rapportées, pas choisies** (détail en § « LES CONSÉQUENCES
RAPPORTÉES ») : le **fil de chantier** de la Disposition se ferme pour lui (droit
*dérivé* de `plan`+`material`, chat/logic.js l.417 — il n'est pas rendu muet pour
autant), et le **point de contrôle d'une Akte** lui échappe (domaine `projekte`,
projekte/repository.js l.205, voisin de ce qu'il garde par ordre nommé).

**Q5 · La migration SQL est à passer par POSE** — source sur la branche, rien
d'exécuté hors du PGlite en mémoire du banc (§ ⚠ plus haut).

**Q6 · Le réveil instantané de d2 demande une permission de ma fenêtre.**
`fire_trigger` vers sa boîte est refusé ici par le classificateur
(`[External System Writes]`). Je ne contourne pas ce refus. Le canal **durable** de la
règle 2 — ce RENDU.md poussé — est satisfait ; seule la cloche manque.
