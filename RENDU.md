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

### ① A — LES NEUF BEREICHE QUI PASSENT EN LECTURE SEULE

| # | Bereich | Libellé écran | l. roles.js | AVANT | APRÈS | Métier de qui, et pourquoi |
|---|---|---|---|---|---|---|
| 1 | `plan` | Einsatztabelle | **922** (`DISPO_PLAN_SCHREIBT`) | master, chefin, **teamleiter**, einsatzleiter | master, chefin, einsatzleiter | **NOMMÉ par l'ordre.** Le plan est le métier de l'Einsatzleitung. |
| 2 | `material` | Material | **930** (`MATERIAL_SCHREIBT`) | master, chefin, **teamleiter**, einsatzleiter, material | master, chefin, einsatzleiter, material | Métier de la Materialwirtschaft (+ Einsatzleitung qui le planifie). 2ᵉ exemple grisé que Wilfrid lit à l'écran. |
| 3 | `durchfuehrung` | Durchführung | **1106** | master, chefin, einsatzleiter, **teamleiter**, lohn | master, chefin, einsatzleiter, lohn | Le constat d'après la Schicht : Einsatzleitung + Lohnbuchhaltung (« il commande la paie », 11.08). Aussi porte d'entrée des heures dans la paie → ②. |
| 4 | `zeitbefund` | Zeiterfassung | **1137** | master, chefin, einsatzleiter, **teamleiter**, lohn, lnb | master, chefin, einsatzleiter, lohn, lnb | La saisie des heures nourrit le salaire → ②. |
| 5 | `nachtrag` | Nachträge einreichen | **1139** | master, chefin, **teamleiter**, projektmanager | master, chefin, projektmanager | Cadre contractuel du Projektmanager (Soll vs Ist, 📐). |
| 6 | `antraege` | Anträge (Urlaub, Tausch, Vorschuss) | **1541** | master, chefin, **teamleiter**, einsatzleiter, verwaltung, lohn | master, chefin, einsatzleiter, verwaltung, lohn | Touche le dossier d'un homme et sa paie → Verwaltung, Lohn, Einsatzleitung. Il était là par la règle du 17.09. |
| 7 | `abwesenheit` | Abwesenheiten | **1544** | master, chefin, **teamleiter**, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, lohn | master, chefin, einsatzleiter, unterkunft, fahrgemeinschaft, verwaltung, lohn | Un absent touche le lit, le trajet, le dossier, la paie : quatre métiers, pas le sien. |
| 8 | `notation` | Bewertungen & Schuldfrage | **1572** | master, chefin, **teamleiter**, einsatzleiter | master, chefin, einsatzleiter | « Noter un homme, et trancher une faute » (l.1570) : **touche** un autre profil **et décide** — les deux mots de l'ordre. |
| 9 | `projekte` | Projekte & Kataloge | **1575** | master, chefin, **teamleiter**, statistiker, projektmanager | master, chefin, statistiker, projektmanager | Métier du Projektmanager, chiffres du Statistiker. |

**Deux retraits sont allés à la CONSTANTE, pas au domaine.** `DISPO_PLAN_SCHREIBT`
(l.922) et `MATERIAL_SCHREIBT` (l.930) **sont** le `standard` de `plan` et `material`
(l.1096-1097), et la première juge aussi l'assistant (`darfPlanen`,
lib/assistent/faktenraum.js l.384). Corriger le domaine seul aurait laissé
l'assistant planifier ce que la porte refuse — « deux listes de droits finissent
toujours par diverger » (§14.2, roles.js l.1771).

### ① B — LES VINGT-TROIS BEREICHE OÙ IL GARDE L'ÉCRITURE

**Quinze par ORDRE NOMMÉ** — `roles.js` le désigne titulaire du geste :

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

**Total : 9 + 23 + 19 = 51 domaines**, le compte entier de `SCHREIB_BEREICHE`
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

**AUCUN FLUX LOHN STRUCTUREL NE LUI EST CASSÉ : il n'en avait aucun.** La consigne
demandait de ne pas briser un rôle structurel du Teamleiter dans un flux Lohn précis
(ex. validation d'équipe) — la mesure n'en trouve pas un seul.

**ET ① RESSERRE ②.** `durchfuehrung` et `zeitbefund` étaient les **deux seules portes
par lesquelles le Teamleiter écrivait DANS la paie** sans détenir aucun domaine Lohn :
le constat d'après la Schicht « commande la paie » (roles.js l.1103) et la
Zeiterfassung la nourrit. Leur retrait en ① ferme ce contournement.

**UNE RÉSERVE NOMMÉE, ET LAISSÉE EN PLACE :** le Teamleiter garde la vue `finanzen`
(et le socle `STATS_BASE`, la Rentabilität, le Wirtschafts-Cockpit). Ce **n'est pas**
du Lohn : ce sont les **coûts et la rentabilité par chantier**, et c'est la décision
du 17.09 qui les lui donne explicitement — « Les CHIFFRES ne sont pas un gain, il a
déjà `finanzen` et le socle STATS_BASE » (roles.js l.265-266). Rien n'y a été touché.
Si Wilfrid veut aussi fermer `finanzen`, c'est **une ligne de `DISPO_ALLOW`** — mais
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

Nouveau : **`src/__tests__/sim5-teamleiter-nur-lesen.test.js`** (360 l., 33 cas).

| Étape | Commit | Code nu | Résultat |
|---|---|---|---|
| **ROUGE** (banc seul, `roles.js` intact) | `d34c6c04` | **1** | 14 rouges / 19 verts (33) |
| **VERT** (après ①②③) | `21a10c0c` | **0** | **33 verts / 33** |

Les cinq clauses : ⑴ écriture refusée dans l'Einsatztabelle et les huit autres
Bereiche non-siens, **avec le motif de refus de la maison** (`torWache`) · ⑵ la
lecture reste ouverte partout (`DISPO_ALLOW` épinglé vue par vue) · ⑶ Lohn : ni
lecture ni écriture · ⑷ la case TEAMLEITER sort du grisé · ⑸ garde-fou : la matrice
des quatorze autres profils, **écrite à la main** et non lue d'un fichier généré — un
garde-fou qui se régénère suivrait la faute qu'il doit attraper.

