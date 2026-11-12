# W9-CONTRASTE — les familles « contraste » les plus répandues des 5 audits

**Poste** M3.audit-buero · **lot** `css-contraste` · **branche** `m3/css-contraste-1112`,
neuve depuis `ed6b4c7ad0`, avec `m3/css-postfach-sombre-1112` @`fee73911f7` **fondue**
(merge, jamais rebase) — elle contient déjà la tête hotfix @`bb1434959b`.
**12.11.2026.**

---

## POINT D'ARRÊT

1. **Fait** : branche créée et fusion faite ; les trois fichiers protégés
   (`App.jsx`, `src/lib/roles.js`, `src/lib/tutorial/`) et `styles.js` sont
   **intacts** (`git diff` contre la base est vide pour les quatre).
2. **Famille 1 — DÉJÀ LIVRÉE** dans `css-postfach-sombre` et fondue ici.
   Porteur confirmé en source **et** par le relevé de faux positifs du poste
   admin : `BaustellenPostfach.jsx` lignes 1335-1336, couleurs en ligne
   `C.green`/`C.amber`, palette claire sans variante sombre. Mesuré par mon banc
   **2,50:1 et 2,71:1** (deux valeurs : les rangées alternent leur fond), corrigé,
   banc vert.
3. **Les chiffres hérités ne tiennent pas à la vérification — à re-mesurer.**
   Pour la famille 3, l'audit donne « 2,76:1 · `rgb(122,90,18)` sur
   `rgb(248,239,216)` ». Je recalcule ce couple : **5,56:1**. Et en sombre,
   « 3,7:1 · `rgb(217,160,91)` sur `rgb(46,34,19)` » : je trouve **6,74:1**.
   Les deux seraient donc **au-dessus** du seuil, pas en dessous.
   Mon propre calcul est vérifié sur un cas connu : `#2A6B45` sur `#1B222D` donne
   2,70:1 à la main et 2,71:1 au banc — l'écart ne vient pas de ma formule.
   **Conclusion : aucune famille n'est corrigée sur la foi du chiffre hérité.**
   Chaque ratio est re-mesuré par mon banc avant tout correctif.
4. **Banc W9 écrit et lancé** : premier passage ROUGE, 12 fautes. Et il tranche
   le doute du point 3 — **trois des sept familles sont des FAUX POSITIFS** de
   l'audit hérité (familles 1 déjà corrigée, 3 et 7 jamais défectueuses).
   Détail dans « Ce que le banc mesure vraiment ».
5. **Reste à faire** : corriger les familles **2** et **5** (réelles) ; atteindre
   les familles **4** et **6**, dont la cible n'a pas été rencontrée (navigation
   ou données de démonstration) ; puis banc vert, build, lecteurs, RENDU.

---

## Ce que les cinq audits disent, et ce que j'en retiens

| n | sélecteur | cas | écran (chemin) | ce que l'audit mesure | lecture |
|---|---|---|---|---|---|
| 1 | `td.r > span` | 1191 | buero · postfach | 2,34:1 | **fait** — mesuré 2,50 et 2,71 |
| 2 | `.kf-item-h > .kf-item-d` | 641 | admin · `/ueberwachung` | `#9AA0A8` sur blanc, 2,64:1 | crédible : `styles.js:2804` pose `C.slate2`, **sans variante sombre** |
| 3 | `.wax-tagz > .wax-tagst.st-offen` | 300 | admin · `/wa/kw46-2026` | 2,76:1 / 3,7:1 | **douteux** : je recalcule 5,56 et 6,74 |
| 4 | `.pk-z.pk-real > .fns.pk-leer` | 188 | admin · `/ln` › Präsenz | `#9AA0A8` sur blanc 2,64:1 ; `#6C7889` sur `#151B24` 3,86:1 | crédible ; une variante sombre existe déjà mais reste faible |
| 5 | `.kpi-row > .kv` | 160 | admin · `/ln` › Rechnungen | `#7A5A12` et `#2A6B45` **sur fond sombre** `#1B222D`, 2,5:1 | crédible : même maladie que la famille 1, palette claire en ligne (`KpiKachel.jsx`) |
| 6 | `.modal-h > .antrag-ic` | 238 | admin · modales | blanc sur `#C9A44C`, 2,36:1 | **à scinder** : « ? » est du texte, 🔑 et 🔎 sont des émojis en couleur — `color` ne les peint pas |
| 7 | `.lnp-zahlen > .lnp-zahl > b` | 166 | admin · `/ln` › Postfach, **sombre seulement** | `#E4EAF2` sur `#F6F4EE`, 1,1:1 | crédible et grave : une encre de thème SOMBRE sur un fond CLAIR figé |

Le porteur annoncé par l'audit est « probable » : il cite souvent `App.jsx` et
`src/lib/tutorial/**`, qui sont hors de portée de ce lot. Le vrai porteur est
cherché en source et confirmé au banc avant chaque correctif.

## Deux remarques de méthode

**Un faux positif se note, il ne se corrige pas.** La famille 6 en contient
probablement : un émoji est un glyphe en couleur, la propriété `color` ne
l'atteint pas. Mesurer un « contraste de texte » sur 🔑 n'a pas de sens.

**Les chiffres d'un autre banc ne se reprennent pas sans contrôle.** L'écart
constaté sur la famille 3 (2,76 annoncé, 5,56 calculé) suffit à imposer la règle
pour toutes : ce RAPPORT ne donnera que des ratios mesurés par mon propre banc,
et dira à chaque fois ce que l'audit annonçait.


---

## Ce que le banc mesure vraiment (premier passage, ROUGE : 12 fautes)

| n | famille | nœuds vus | pire ratio **mesuré** | l'audit annonçait | verdict |
|---|---|---|---|---|---|
| 1 | marque LN/RE | 48 | **aucun sous le seuil** | 2,34:1 | **corrigée** (lot `postfach-sombre`, fondu ici) |
| 2 | date d'un élément kf | 56 | **2,64:1** | 2,64:1 | **défaut réel** — à corriger |
| 3 | pastille « offen » | 24 | **aucun** (5,56:1 clair, 6,74:1 sombre) | 2,76:1 / 3,7:1 | **FAUX POSITIF** |
| 4 | tiret « vide » de présence | **0** | — | 2,64:1 / 3,86:1 | cible non atteinte — à instruire |
| 5 | chiffre de tuile | 56 | **2,36:1** | 2,5:1 | **défaut réel** — à corriger |
| 6 | pastille d'icône de modale | **0** | — | 2,36:1 | cible non atteinte — à instruire |
| 7 | chiffres du postfach LN | 88 | **aucun** (13,21:1 en sombre) | 1,1:1 | **FAUX POSITIF** |

### Pourquoi les familles 3 et 7 tombent — et pourquoi ça compte au-delà de ce lot

Ce ne sont pas des cibles manquées : le banc a vu 24 et 88 nœuds. Ce sont deux
erreurs de **mesure**, et pas de la même nature.

**Famille 3 — l'arithmétique.** L'audit cite le bon couple de couleurs,
`rgb(122,90,18)` sur `rgb(248,239,216)`, et l'annonce à **2,76:1**. Ce couple
donne **5,56:1**, à la main comme au banc. En sombre : `rgb(217,160,91)` sur
`rgb(46,34,19)` annoncé 3,7:1, mesuré **6,74:1**. Les deux sont **au-dessus** du
seuil. La pastille « offen » n'a jamais été en défaut.

**Famille 7 — le fond résolu.** L'audit annonce `rgb(228,234,242)` sur
`rgb(246,244,238)`, soit 1,1:1 : une encre de thème **sombre** sur un fond
**clair**. Ce fond-là n'existe pas à l'écran. Le banc mesure la même encre sur
`rgb(27,34,45)`, le vrai fond peint : **13,21:1**.

Le second cas mérite l'attention des cinq postes : **c'est exactement le défaut
que j'ai trouvé dans mon propre banc** du lot `postfach-sombre` — remonter les
ancêtres et s'arrêter sur le mauvais, ou comparer un fond à lui-même. Il rendait
`1,00:1` chez moi, il rend `1,1:1` ici. Si la sonde d'audit partage ce défaut, une
partie des cas « contraste » des cinq audits est à re-mesurer avant d'être
corrigée — et surtout : **corriger sur la foi de ces chiffres aurait repeint des
écrans qui allaient bien.**
