# Temps ⑥ — l'étape 14 et les fonctions sont jouées ; **M01 reste GESPERRT**

Ce qui restait de mon état au temps ⑤ : « jouer S014 (`geprüft`), les
fonctions ». C'est fait, sur M01, et la chaîne 13 → 14 → fonctions est
maintenant complète pour lui. Le résultat n'est pas celui que j'annonçais.

**Les deux passes sont VALIDES au sens du train 24** : morceau servi relevé
au début **et** à la fin, `index-BpVJWF4F.js` des deux côtés, pour les deux
bancs. Aucune passe mixte, rien à rejouer de ce chef.

---

## 1. Étape 14 (`geprüft`) — **VERT**, et le geste persiste

| | |
|---|---|
| Avant | `⚠ NOCH NICHT KONTROLLIERT`, puce **orange**, bouton « ✓ geprüft » présent |
| Après | `✓ GEPRÜFT · 25.10.2026, 12:31`, puce **gruen**, bouton **disparu** |
| Temps jusqu'au **fait** | **127,9 s** |
| Après rechargement complet | **persiste** |

Le fait est double et il est dans le DOM, pas dans un toast : le bouton
« ✓ geprüft » n'est rendu que si `pr !== "geprueft"`, donc sa **disparition**
est un fait ; la puce passe en classe `gruen`. J'ai attendu ces deux-là, pas
une durée.

**La série des latences passe à n = 6** : ~20 · 111 · 118 · 127 · 135 ·
**127,9 s**. Elle reste cohérente avec le temps ⑤ bis, et ce point-ci est le
premier qui ne soit pas un retrait/dépôt de pièce mais un simple marquage :
la lenteur ne tient donc pas à la taille de la charge métier.

## 2. Les fonctions — **VERT aussi**, et un piège que je dois déclarer

Fonctions posées, **lues dans la fixture, pas inventées**
(`03-FIXTURE-5-MA.json` → `employees[M01].functions`) : `150 SA`, `100 SI`,
`250 BE`.

À l'écran, après le geste **et après rechargement** :

```
🧩 Funktionen: 100 SI · 150 SA · 250 BAE
```

**C'est un succès, pas un écart** — et mon banc a cru le contraire.

`250 BE` ressort en `250 BAE`. Ce n'est pas une mutation sauvage : c'est une
**décision de le propriétaire du 07.10.2026**, citée mot pour mot dans
`src/lib/funktionen.js` — « BE ( Bahnerder ) doit etre BAE ». Le **code** (250)
ne bouge pas, seul le sigle change, et les anciens sigles restent lus
(`ALTE_SCHREIBWEISEN`). L'application a donc fait exactement ce qu'elle doit :
accepter l'ancienne écriture et enregistrer la forme canonique. C'est la
**fixture** qui porte l'ancien sigle.

**Ce que mon instrument a mal fait, et qu'il ne faut pas lire comme un
résultat** : mon prédicat exigeait la chaîne littérale `250 BE`. Elle n'est
jamais apparue, donc le prédicat n'a jamais été satisfait, donc le banc a
consommé son plafond de **480,9 s** puis a écrit `atteint: false` et
`persiste: false` dans `mesure.json`. **Ces deux champs sont faux** : les
fonctions sont écrites et elles survivent au rechargement, l'écran le dit
deux fois. Conséquence honnête : **je n'ai aucun chiffre de latence pour le
geste « fonctions »** — le prédicat n'ayant jamais déclenché, je ne sais pas
à quel moment entre 0 et 480 s l'écriture a abouti. Je n'en publie donc pas.

C'est la deuxième fois dans ce lot que mon propre instrument fabrique un
rouge (la première au temps ④). Même leçon, autre forme : au temps ④ j'avais
deviné une durée ; ici j'ai deviné **la forme du fait**.

## 3. Le payoff — et il est négatif : **M01 reste GESPERRT**

Lecture seule, dossier ouvert, aucun geste joué :

| Fait lu | |
|---|---|
| Jeton sur sa ligne de l'Übersicht | **`GESPERRT`** |
| `verwaltung.aufnahme-schirm` (rendu **seulement** si `!planbar`) | **présent** → **non planifiable** |
| Funktions-Lage | **3 fonctions, 3 × `GESPERRT`** |
| Pièce | `✓ GEPRÜFT` |

La chaîne complète ne suffit donc pas : **jouer 13 → 14 → fonctions ne
déverrouille pas M01**, et KW45 ne peut toujours pas recevoir d'affectation
qui tienne. Ce n'est plus une inférence, c'est lu à l'écran.

## 4. **Je corrige mon propre verdict du temps ③**

J'avais écrit, et la coordination l'a reçu ainsi :

> « sans fonction déclarée, l'app ne peut restreindre l'exigence à aucune
> fonction, et les 15 obligations deviennent toutes bloquantes. Ce n'était pas
> un second défaut, mais la conséquence lisible du premier. »

**C'est faux, et la mesure le montre.** M01 porte maintenant trois fonctions
déclarées, et l'exigence **ne s'est pas restreinte** :

- pour la fonction **150 SA**, « Prüfungsschein 150 SA Sakra » **a bien
  disparu** de la liste des motifs — la pièce déposée et contrôlée **est
  comptée**. La chaîne 13 → 14 fonctionne ;
- mais les **quatorze autres** exigences restent, dont des Prüfungsscheine de
  fonctions que M01 **ne porte pas** (`325 BÜP`, `350 HBÜP`, `375 HIB`,
  `400 ATWS BED`, `425 WS HFE`, `275 MO LF`, `300 SAS`, `200 HELFER`).

L'« alerte trop large » **survit donc à l'arrivée des fonctions**. Elle n'est
pas causée par `Funktionen: keine`.

**Lecture, donnée comme lecture et non comme écart** : le code dit qu'un
Dokumenttyp marqué `Pflicht` bloque **toutes** les fonctions, tandis qu'un
type non-Pflicht ne bloque que les fonctions cochées
(`Voraussetzung für Funktionen`). Le comportement observé est celui de types
**tous marqués Pflicht**. Je ne l'ai **pas** mesuré à l'écran des
Dokumenttypen, donc je n'en fais **pas** un écart : c'est une piste, et la
mesure qui la trancherait est une lecture de l'écran des types. Tant qu'elle
n'est pas faite, la cause de la largeur reste **ouverte et nommée**.

## 5. Un défaut de mon banc, déclaré parce qu'il a failli me tromper

Première version du banc ⑥ bis : les motifs de blocage étaient cherchés par
`page.locator(".kf-item-g")`, **sur la page entière**. Elle a rendu
**120 lignes**, dont j'ai capturé 20 — et ces lignes **ne sont pas celles
d'Alice** (la page porte d'autres lectures ; les dates d'expiration y sont
toutes différentes). J'allais attribuer à M01 des verrous qui ne sont pas les
siens.

Corrigé : les motifs se lisent dans le conteneur de **sa** Funktions-Lage
(`[data-testid="funktions-lage"]`), **sans plafond** — le compte est le
compte. Il vaut **3**, une ligne par fonction. Le `120` de la première passe
est un artefact et ne doit être repris nulle part.

*(Et la règle vaut dans l'autre sens : mon `Math.min(n, 20)` transformait un
compte en échantillon — précisément ce que la consigne interdit.)*

## 6. Observations, qui ne sont pas des écarts

- **Le nom du contrôleur est une adresse de compte.** La ligne de contrôle dit
  `✓ GEPRÜFT · P-ROLLE-VERWALTUNG@JOSAN-TEST.INVALID · 25.10.2026, 12:31`. Le
  contrat (n°471) veut « la personne ayant vérifié ». Un compte de rôle
  d'exercice n'a pas de nom de personne, donc l'écran retombe sur ce qu'il
  sait. À vérifier sur un compte nommé avant d'en faire quoi que ce soit.
- **Écritures spontanées**, banc en lecture seule, aucun geste joué : **4**,
  clefs `state:notifv2` (2), `state:eventlog` (1), `state:eventlog_stand` (1).
  Cohérent avec le journal décrit au temps ⑤ bis ; je ne le recaractérise pas.
- **La ventilation par clef du banc ⑥ est plus grossière que celle du temps
  ⑤ bis** : 298 écritures sur 367 n'exposent pas de paramètre `key` lisible et
  tombent en `(sans clef)`. Elle **ne raffine donc pas** le relevé en octets du
  temps ⑤ bis, et je n'en tire aucune révision de celui-ci.

## 7. Ce que cela change pour KW45

Le déblocage de KW45 **ne passe pas** par le seul rejeu de la chaîne. M01 a
désormais sa pièce déposée, contrôlée, et ses trois fonctions — et il reste
`GESPERRT` pour les trois. Tant que la largeur de l'exigence n'est pas
tranchée (§4), aucune affectation KW45 ne tiendra, pour lui comme pour les
quatre autres.

## 8. Trace, et état de M01 après ce temps

| | |
|---|---|
| Pièces **actives** | **1** × « Prüfungsschein 150 SA Sakra », désormais **✓ GEPRÜFT** |
| **Fonctions** | **3** — `100 SI · 150 SA · 250 BAE`, celles de la fixture |
| Pièces au **Papierkorb** | **2**, chacune avec son motif (inchangé) |

Rien n'a été créé, rien n'a été supprimé. Les deux gestes joués sont ceux que
la source prescrit (p.8-9), avec les valeurs de la fixture.

## 9. Preuves

- `evidence/temps6-etape14-fonctions/mesure.json` + `A-etape14-apres.png`
  (⚠ `atteint`/`persiste` du bloc `fonctions` sont faux — voir §2)
- `evidence/temps6b-planbar/mesure.json` (lecture seule, passe corrigée)
- Scripts : `kw45-temps6-etape14-fonctions.mjs`, `kw45-temps6b-planbar.mjs`
