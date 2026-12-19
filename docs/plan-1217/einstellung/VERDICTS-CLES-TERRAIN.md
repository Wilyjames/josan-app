# Verdicts des clés terrain (19.12.2026, fenêtre V2-TERRAIN, ordre COORD 04:20Z)

Les trois clés à allumer avec la pose n :

| Clé | Verdict | Note |
|---|---|---|
| `concept:v2_ecran_terrain_1217` | **VERT** | 0 défaut CSS ; 0 console, HTTP ou fuite ; AUS = la base à l'octet. Carte MA vue sur Heute (390, 1280) ; carte Leitung vue sur 75 écrans à 390 (téléphone seul, voulu). |
| `concept:v2_echte_daten_1217` | **VERT** | Avec le correctif de V2 `V2E_ECHT_CSS` (44379aae8a, pris en cherry-pick). Sans lui : **ROUGE**, débordements de 34 à 100 px (contrôle par mutant, plus bas). |
| `fix:v2_leitung_kennung_1219` | **VERT** | 0 défaut ; Kennung → nom vérifié (banc kennung-a25 46/46 UTC+Berlin sur cet arbre). |

**Condition** : `V2E_ECHT_CSS` (44379aae8a) doit être dans la pose n. Sans lui, `concept:v2_echte_daten_1217` est rouge.

## L'arbre mesuré

Branche `reprise/terrain-verdict-cles-1219`, construite ainsi :
- l'essai `82b71f3272` ;
- le cherry-pick de `44379aae8a` (V2 : `V2E_ECHT_CSS`, ajouté par V2Stil seulement si echte_daten est AN). Un seul conflit, un commentaire dans `stil.js` : les deux côtés sont gardés. La fusion complète de `reprise/v2-visuel-1219` (a6dfc5b801) donnait 3 conflits dans des fichiers CSS de V2 que l'essai corrige déjà autrement : elle n'est pas prise.
- la recette ruhig (`72d7c5fe06`), étendue (voir plus bas).

Toutes les adresses du build sont factices (`bank.supabase.co`) ; aucun hôte réel dans `dist`.

## Clés AN

Les 33 clés de la recette V2 (`scripts/recette-an-c1-1218/schluessel.mjs`), dont `concept:v2_ecran_terrain_1217` et
`concept:v2_echte_daten_1217`, plus `fix:v2_leitung_kennung_1219` (`--plus`), soit 34 clés. La base est `basis-prod.json`.

## Passage CSS — 0 défaut

Le passage CSS (`--nur-an`) ouvre une session AN par profil × largeur × thème :
- **profils** : 16 comptes de la boot-bank R33, soit 15 BUERO + 1 Mitarbeiter (la banque n'en a pas d'autre) ;
- **largeurs** : 360, 390, 414, 1280 ;
- **thèmes** : clair et sombre, par `josan:anzeige.theme` et `prefers-color-scheme`. `data-theme` est contrôlé sur chaque écran : 0 écart.

Chaque écran (11 côté bureau, 2 côté MA) est capturé une fois le DOM stable : le même innerHTML sur 3 relevés à 400 ms. Aucun écran n'est resté instable.

**Mesure des débordements** (dans `.v2e`, `.v2t` et `[data-anker^=v2]`). Est compté un élément qui :
- sort de l'écran ;
- ou est coupé par un cadre `overflow:hidden` ou `clip` (« abgeschnitten ») ;
- ou dont le contenu dépasse sa boîte.

Un élément dans un cadre qui défile (`auto` ou `scroll`) n'est pas compté. Le défilement horizontal de la page entière est compté aussi.

| File | Largeurs | Sessions | Écrans | Défauts CSS |
|---|---|---|---|---|
| UTC | 360, 414 × clair/sombre | 64 | 668 | **0** (rc=0) |
| Berlin | 390, 1280 × clair/sombre | 64 | 668 | **0** (rc=0) |

**Contrôle par mutant** : avec `V2E_ECHT_CSS = ""` (master, einsatzleiter, chefin à 390), la même mesure trouve 111 défauts. Ce sont les `.v2e-chip` et `.v2e-kopie` qui débordent de 34 à 100 px : `v2.wochenplan.band`, `v2.vergleich`, `v2.krise`, `v2.ergebnis`. La mesure voit donc bien le défaut que V2 a trouvé, et le correctif l'efface.

## Passage complet (base / AN / retour) — 0 défaut de clé

16 profils × 390/1280, en clair, en UTC et en Berlin :
- base et retour : le même HTML à l'octet (AUS = base) ;
- aucune console, aucune réponse HTTP ≥ 400 nouvelle, aucune écriture à l'allumage ;
- aucun nom, montant ou motif d'absence en fuite.

**Un seul signalement, un faux positif** : `mitarbeiter@390/1280 · ma/heute · Leck Stadt · Karlsruhe +2` (UTC et Berlin).
- La phrase en cause : « Bitte bestätige deine Schicht am Mo 21.12., 07:00 · Karlsruhe Gbf vor Beginn. »
- C'est la Baustelle de la PROPRE Schicht du Mitarbeiter, un champ de la liste blanche (concept 10.5 : Datum, Uhrzeit, **Baustelle**…).
- La base de Heute la montre déjà 4 fois : « Nächste Schicht: Mo., 07:00 · Karlsruhe Gbf », « Mo 21.12. · 07:00 · Karlsruhe Gbf »… Le Plan du MA la montre 3 fois. Aucune information nouvelle.
- Le compteur de villes de la recette compte les occurrences en plus, pas les villes nouvelles. Il signale la répétition.
- Avant le correctif am-datum (prod 19.12), la carte n'avait pas de Baustelle (lecture `e.baustelle` vide). C'est pourquoi la recette V2 de la veille ne le voyait pas.
- La recette donne maintenant la phrase en preuve (`lecks.mjs`, comme Lohn et Abwesenheit).

## Résultats

Fichiers de `docs/plan-1217/einstellung/verdicts-terrain-1219/` :
- `vk-css-utc.json`, `vk-css-berlin.json` : le passage CSS, profil par profil et écran par écran (`thema`, `stabil`, `chips`, `terrain`, `css`) ;
- `vk-voll-utc.json`, `vk-voll-berlin.json` : le passage complet (`maengel` = le faux positif ci-dessus ; `terrain` = les cartes vues par écran).

Les textes d'écran ne sont pas joints : ils portent des prénoms de démonstration.

## La recette, ce qui a changé

Fichier `scripts/recette-an-c1-1218/recette.mjs` :
- `--plus <clés>` : des clés AN en plus de la liste ;
- `--schemen hell,dunkel` : le thème ;
- `--nur-an` : le passage CSS seul ;
- `--texte <dir>` : les textes, pour une preuve ;
- la mesure des débordements et l'attente d'un DOM stable avant chaque capture.

Fichier `lecks.mjs` : le contexte de la ville, comme pour Lohn et Abwesenheit.

Rejouer :

    node scripts/recette-an-c1-1218/recette.mjs --nur-an --schemen hell,dunkel --plus fix:v2_leitung_kennung_1219 --breiten 360,390,414,1280 --json <f>
    node scripts/recette-an-c1-1218/recette.mjs --plus fix:v2_leitung_kennung_1219 --breiten 390,1280 --json <f>
