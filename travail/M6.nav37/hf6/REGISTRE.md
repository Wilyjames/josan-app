# HF6 — Team-Dispo, les 6 menus restants : captures AVANT / APRES

M6.nav37 — 17.11.2026 06:33Z

## Ce qui est demandé

Les 6 rubriques du Team-Dispo encore sans capture : Chats, Meldungen,
Aufgaben, Anträge, Anforderungen, Anfragen. Une image clé éteinte, une
image clé allumée, pour chacune. 1400 clair.

## Méthode

- Build **local** (`dist-dev`), serveur `vite dev` local, hôte
  `bank.staging.localhost`. **Rien n'est posé, ni déployé, ni allumé
  nulle part** ; ni le staging ni la prod n'ont été ouverts ; aucune clé
  `VITE_SUPABASE_*`.
- Porte du monde : `welt=komm` **seule**. C'est la seule qui donne à la
  fois le contenu komm **et** une session réelle qui lit la carte
  `read_from`. Avec `dev=` ou `demo=` le harnais coupe le réseau et la
  carte n'est jamais lue : la capture ne traverserait pas le chemin
  `clé → schalterAn → attribut`. Ici elle le traverse — c'est ce que
  prouve la colonne `tp` ci-dessous.
- Chaque course ne change **qu'une** clé par rapport à la base.

## Carte lue (règle 6a8i)

| rôle | fichier | md5 | clés |
|---|---|---|---|
| base AUS | `carte-prod-829.json` (carte prod hf/1116, relevée le 16.11) | `5cfa759c6af9` | 829 |

La base porte déjà `ui:teamdispo_premium_basis` et
`ui:teamdispo_premium_postfach` à `an` — ce sont les deux seules clés
teamdispo allumées en prod aujourd'hui.

Cartes EIN, **vérifiées fichier par fichier** (md5 relevé sur le fichier
lui-même, pas sur une liste) :

| clé ajoutée | fichier | md5 | clés | perdues | valeurs changées |
|---|---|---|---|---|---|
| `ui:teamdispo_premium_chats` | `carte-ein-hf6w-chats.json` | `9371cbf7027f` | 830 | 0 | 0 |
| `ui:teamdispo_premium_meldungen` | `carte-ein-hf6w-meldungen.json` | `3f5167d81d46` | 830 | 0 | 0 |
| `ui:teamdispo_premium_aufgaben` | `carte-ein-hf6w-aufgaben.json` | `9157e21dbe69` | 830 | 0 | 0 |
| `ui:teamdispo_premium_antraege` | `carte-ein-hf6w-antraege.json` | `a9101fb29538` | 830 | 0 | 0 |
| `ui:teamdispo_premium_anforderung` | `carte-ein-hf6w-anforderung.json` | `6424a52abaed` | 830 | 0 | 0 |

Les md5 complets sont dans `cartes.md5`.

## Mesures

`tp` = les attributs `data-tp-*` réellement présents sur la racine au
moment de la capture. AUS = `basis` + `postfach` ; EIN = les deux, plus
exactement un attribut neuf. Les 12 courses basculent.

| rubrique | clé | tp ajouté à l'allumage | lignes | éléments masqués |
|---|---|---|---|---|
| Chats | `ui:teamdispo_premium_chats` | `data-tp-chats` | 5 | 20 |
| Meldungen | `ui:teamdispo_premium_meldungen` | `data-tp-meldungen` | 0 | 5 |
| Aufgaben | `ui:teamdispo_premium_aufgaben` | `data-tp-aufgaben` | 4 | 17 |
| Anträge | `ui:teamdispo_premium_antraege` | `data-tp-antraege` | 2 | 11 |
| Anforderungen | `ui:teamdispo_premium_anforderung` | `data-tp-anforderung` | 12 | 29 |
| Anfragen | `ui:teamdispo_premium_anforderung` | `data-tp-anforderung` | 4 | 13 |

Les journaux complets du harnais sont dans `journaux/` (ils ne portent
aucun texte d'écran : `texte` est nul et `zeilen` vide sur toutes les
courses — seulement des comptes et des condensés).

**Anforderungen a été repris une seconde fois, liste défilée en bas**
(`journaux/outbox-bas.json`, `hf6-bas.sh`). La rubrique porte 12 lignes
pour 900 px de haut : la première capture s'arrête à la 9e. Sans cette
reprise, les lignes 10 à 12 n'auraient figuré sur **aucune** image — ni
montrables au propriétaire, ni vérifiables pour le masque. Le défilement
porte sur le conteneur interne `div.list.km-rubrik` ; le document
lui-même ne défile pas, donc une capture « pleine page » ne sert à rien
ici (essayée, image identique à l'octet près). Détail au passage : la
hauteur de liste change un peu à l'allumage (butée de défilement 282 px
éteinte, 249 px allumée).

## Trois points qui ne se voient pas sur les images

1. **Anforderungen et Anfragen partagent une seule clé**
   (`ui:teamdispo_premium_anforderung`). Ce sont deux entrées de menu,
   mais **elles s'allumeront ensemble** : il n'y a pas moyen d'en ouvrir
   une sans l'autre. À savoir avant d'allumer.

2. **Aufgaben n'est pas vide.** La rubrique porte 4 tâches, mais le
   filtre par défaut « Für mich » est vide sous cette identité. J'avais
   d'abord relevé « 0 ligne » et conclu « vide » : c'était faux, les
   filtres annoncent « Alle · 4 ». La capture est prise sur « Alle »
   pour montrer une liste peuplée. Le défaut à l'ouverture reste un
   écran vide — c'est une observation à passer, pas un défaut constaté.

3. **Meldungen est réellement vide**, et la cause est nommée : les
   éléments komm sont adressés à `ICH_EMAIL = "master@josan.local"`
   (`src/lib/demo/kommWelt.js`), identité portée par le seul compte du
   harnais DEV — celui-là même qui interdit la lecture de la carte. Donc
   sous la porte `welt=komm` il n'y a rien à afficher. Ce n'est pas la
   clé qui ne marche pas : `data-tp-meldungen` apparaît bien.
   **Observation** : le rail affiche le badge **3** en face de « Keine
   Mitteilungen ». Je ne la qualifie pas de défaut — le compte d'ici
   n'est pas celui de la prod.

## Masquage des noms (E78)

**14 images déposées, 14 ouvertes et regardées**, une à une, après le
dernier réglage du masque — y compris les deux vues défilées
d'Anforderungen, où se trouvent les 3 lignes qu'aucune autre image ne
montre.

Le harnais avait d'abord produit 24 fichiers : pour chaque capture, un
doublon suffixé `-bande`. Je l'avais pris pour une vue pleine page et
annoncé comme telle. Vérification faite, les deux fichiers étaient
**identiques octet pour octet** (c'est une vignette recadrée prévue pour
un autre banc, qui recadre ici la racine entière). Les doublons sont
retirés ; il reste 14 images distinctes.

Deux fuites ont été trouvées **en ouvrant les images**, pas par le
compte d'éléments masqués :

- un prénom en clair dans un aperçu de Chats — la ligne d'anniversaire :
  le masque ne visait que `.pf-t .pv` ;
- six noms complets dans les **titres** d'Anträge et d'Anfragen, que
  j'avais gardés nets en les croyant inoffensifs.

**La règle a été inversée** : on masque par défaut tout ce qui peut
porter un nom, **titres compris** ; on ne garde net que ce qui a été
vérifié inoffensif — en-tête de rubrique, pastilles de filtre, heures,
badges d'état, gabarit. Le masque est posé **par sélecteur**, jamais par
nom : aucun prénom ne figure dans le script ni dans aucun fichier déposé.

Ce qui reste net sur les images, vérifié : « Ganzes Team », « Gerade
niemand online », les en-têtes DISPOSITION / MITARBEITER / BAUSTELLEN /
DRINGEND / DIESE WOCHE / NEU, les pastilles de filtre avec leurs
compteurs, les heures et les jours, les badges (`offen`, `zugewiesen`,
`Überfällig`), et le paragraphe d'explication d'Anträge — qui ne cite
que des rôles (Geschäftsführung, Einsatzleitung, Teamleiter,
Lohnbuchhaltung), aucun nom.

## Fichiers

- `<rubrique>/aus-…png` : clé **éteinte**. `<rubrique>/ein-…png` : clé
  **allumée**. 1400 × 900, clair.
- `outbox/…-bas.png` : la même rubrique, liste défilée en bas (lignes 4
  à 12). Avec la vue non défilée (lignes 1 à 9), les 12 lignes sont
  couvertes.
- `cartes.md5`, `journaux/`, `hf6-1400.sh` et `hf6-bas.sh` (les courses
  telles qu'elles ont tourné).
