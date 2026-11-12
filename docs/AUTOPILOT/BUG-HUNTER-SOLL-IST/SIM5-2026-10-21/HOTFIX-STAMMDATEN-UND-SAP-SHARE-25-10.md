# HOTFIX 25.10.2026 — STAMMDATEN REPARABLE, ET LES DEUX NUMÉROS VIENNENT DU WOCHENPLAN

**Branche de travail : `pose-train26`** (ordre de le propriétaire dans sa fenêtre : « va à
pose-train 26 »). Rien n'est posé : ce document et le code attendent la poseuse.

**Les deux demandes, mot pour mot** (le propriétaire, 25.10, fenêtre unique) :

1. « Le SAP Nummer et le Share-ID doivent être pris du Wochenplan, pas de Stammdaten. »
2. « Le Stammdaten ne fonctionne pas, les choses sont gâtées à l'intérieur …
   on ne peut pas ajouter de nouveaux Mitarbeiter. Et quand on ajoute et on
   recharge, ça donne le mauvais. »

---

## ① STAMM-NEUE-FICHE-ZEILE-DA — le refus qui ne pouvait plus se défaire

**C'est la cause du « ça ne fonctionne pas », et elle est MESURÉE**, pas déduite :
banc `src/__tests__/sim5-stamm-neue-fiche-zeile-da.test.js`, qui joue le magasin
comme la production (régime `tables` sur `verwaltung`). Rouge avant, vert après ;
la clause ③ (la vraie collision) est verte **dans les deux sens** — c'est la
non-régression.

`fichenZuerst` (`src/lib/lohnsaetze.js`) refusait le geste **entier** dès qu'une
LIGNE existe pour une fiche dont la page n'a pas d'« avant » :

```js
if (z && (!alt || !ficheGleich(z.fiche, alt))) throw kollisionWegen(neu);
```

`alt` vient du BLOC que cette page a lu. **Une fiche neuve n'y est jamais, par
construction.** Et cet état arrive tout seul : le garde-fou ⑧ écrit la LIGNE
d'abord, le BLOC ensuite — si le bloc échoue (vraie collision, ou refus de droit
déguisé en collision, toute la famille de J-LOHN-BLOCK), la ligne est déjà là.

Ce qui tue, c'est la suite : `sSeriell` enveloppe le rappel dans
`mitWiederholung`, dix essais. Chaque essai relit le **même** bloc, qui ne porte
toujours pas la fiche — `alt` manque encore, la même exception retombe. **Dix
fois, puis le toast.** Rien ne pouvait plus débloquer cette fiche : ni recharger,
ni retaper, parce que rien dans l'état ne change entre deux essais. Et comme la
porte jette avant d'écrire, **tout le geste meurt avec elle**, pas seulement la
fiche neuve.

Mesure du banc, avant correctif : `kollision: true`, message
« Daten wurden zwischenzeitlich geändert… », **0 RPC envoyé**, le bloc reste à
1 Mitarbeiter sur 2.

**La règle posée n'est pas neuve — c'est celle de la maison**, écrite trente
lignes plus haut dans le même fichier : `fichenAbgleichen` (chemin de LECTURE)
pose chaque fiche « sur la version qu'on vient de lire », sans « avant », parce
que « le bloc gagne et retourne aux lignes ». L'écriture dit maintenant la même
chose. Une ligne remplacée 1:1 ; l'explication en fin de fichier, comme
J-LOHN-BLOCK (ce module est cité par numéro de ligne).

**Ce qui n'est pas affaibli, et je le nomme :**

- la vraie protection (« quelqu'un a changé CETTE personne depuis ma lecture »)
  demande un « avant » pour avoir un sens — elle est intacte ;
- la boucle des DÉPARTS, juste en dessous, portait **déjà** la forme
  `z && alt && !ficheGleich(…)`. L'asymétrie était un oubli, pas une décision ;
- la version relue part toujours (`version: z ? z.version : null`) : la clause ④
  du banc PGlite (« une ligne existante sans version lue est refusée ») reste
  fermée côté serveur ;
- deux appareils ne peuvent pas inventer la même `source_key` — c'est un `uid()`.

**Ce que ça ne fait pas** : supprimer la cause des échecs du bloc.
`supabase.js#set` appelle encore « collision » une mise à jour que la RLS a
filtrée (J-LOHN-BLOCK le nomme déjà). Ce hotfix rend l'état **réparable** au lieu
de **définitif**.

## ② STAMM-NEUE-FICHE-ZWEIMAL — « ça donne le mauvais Mitarbeiter »

Banc `src/__tests__/sim5-stamm-neue-fiche-zweimal-und-unsichtbar.test.js`.

La mutation de `add` faisait `[...(frisch.mitarbeiter||[]), m]` avec un `m`
**fixe**, sous le rejeu de `mitWiederholung`. Si un essai a posé la fiche et s'est
fait refuser plus loin, la relecture la rapporte et l'essai suivant **l'ajoute de
nouveau** : deux entrées, **le même id** — deux cartes, la même clé React, et
`upd(m.id, …)` qui écrit dans les deux. C'est la forme que la maison a déjà payée
au Verlauf (VERLAUF-DOPPELZAEHLUNG-ARCHIV-01, le même jour) : un rappel non
idempotent sous un rejeu. La mutation est désormais idempotente.

## ③ Le geste réussissait et ne se voyait pas

Le bouton était **seul, sous la table** ; la fiche neuve reste en bas
(`mitarbeiterAlphabetisch`, 10.09) ; et une recherche en cours la **cachait**
(`maPasst` ne trouve rien dans « Neuer Mitarbeiter »). Sur un téléphone, 87 fiches
en cartes : le bouton du bas est à des écrans de distance. Un geste qu'on ne voit
pas est un geste qui « ne marche pas ».

Le bouton est aussi **en haut**, dans la barre de recherche ; `add` **vide la
recherche** ; et la carte neuve vient **sous les yeux**, curseur dans son Name
(`neueFicheZeigen`, ancre de ligne `data-ma-id`). Le champ a le focus, donc la
garde « écriture programmée » de `StammTextFeld` ne part pas toute seule.

Mesuré au navigateur (téléphone 420 px, harnais `?dev=dispo`, Administrator) :
filtre « zzz-niemand » → 0 ligne ; clic « + Mitarbeiter » → recherche vidée,
6 lignes, **aucun id en double**, `document.activeElement` = le Name de la carte
neuve, « MITARBEITER (6) ».

---

## ④ LA SAP-NUMMER ET LA SHARE-ID VIENNENT DU WOCHENPLAN

Banc `src/lib/__tests__/sim5-sap-share-aus-dem-wochenplan.test.js`, qui
**remplace** `sim5-t5-a4-sap-share-ma-fiche-fuenf-sprachen` et dit pourquoi.

Le train 5 (23.10, A4 #3) avait posé **deux champs de fiche** (`sapNr`,
`shareId`) saisis à l'écran Stammdaten. L'ordre du 25.10 les retire : **ces deux
numéros n'appartiennent pas à l'homme**, ils appartiennent à la mesure, au
chantier, au jour. Le plan les porte déjà par cellule (`D.sap`, `D.shareId`,
numéros de facturation du n°107) et ils changent d'une Schicht à l'autre : un
seul numéro sur une fiche de personne ne pouvait être vrai que par hasard.
Une seule autorité de mot pour un seul fait (n°326) — et c'est le Wochenplan.

- **Retiré** : les deux colonnes de saisie de la table MITARBEITER (en-tête et
  cellules). Sprache reste la 6e colonne (banc S21) ; Konto suit Urlaub/J.
- **Lu du plan** : `lib/maKennungen.js` → `kennungenAusPlan(ma, wochen)`. Les
  numéros des jours où **cette** personne est au plan, valeurs distinctes,
  semaine la plus récente d'abord, jointes par « · ». L'identifiant décide quand
  les deux côtés en portent un (n°321) ; le nom sinon (semaines anciennes) ; la
  personne **remplacée** ne les lit pas, la remplaçante si (`effektiveZelle`).
  Rien au plan → vide → l'écran dit « — », jamais inventé (F2).
- **Inchangé** : la carte de Schicht du Mitarbeiter lisait **déjà** le plan
  (train 3, `schichtModell` → `components/MaSchichtInfo.jsx`). Le Wochenplan
  garde ses champs de saisie (`kasten-sap`, `kasten-shareid`).
- Une clé neuve au dictionnaire, en fin de chacun des cinq blocs :
  « Aus dem Wochenplan deiner Schichten ».

**Ce qui reste, et ce n'est pas un oubli** : les `sapNr`/`shareId` déjà écrits
dans les fiches (colonne `weitere` en régime tables) **restent en base** et ne
sont plus lus. Effacer de la donnée n'est pas un geste de hotfix : si la
Disposition veut les purger, c'est une migration et donc un arbitrage.

---

## Invariants et portée

- `src/legacy/App.jsx` : **22593 lignes**, inchangé (toutes les retouches sont
  des remplacements 1:1 — aucune citation par numéro ne se décale).
- `src/styles.js` : pas touché (21440).
- `eslint` : muet sur les fichiers touchés. Le seul reste, `HAUS_FARBE` ligne
  7503, est **antérieur** (mesuré sur l'arbre propre avant toute retouche).
- Fichiers touchés : `src/lib/lohnsaetze.js` (1 ligne + explication en fin),
  `src/lib/maKennungen.js` (réécrit), `src/legacy/App.jsx` (6 lignes 1:1),
  `src/i18n.auto.js` (5 clés), 3 bancs.
