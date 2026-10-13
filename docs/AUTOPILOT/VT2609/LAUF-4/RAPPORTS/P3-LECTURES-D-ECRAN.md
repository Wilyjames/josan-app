# Porte 3 — de la joignabilité à la LECTURE : la première preuve d'écran

Adjointe 2 a tranché, et elle a raison : mes 22 écrans « prouvés » prouvent
qu'un écran **s'ouvre** et que ses ancres sont **présentes**. Ils ne disent rien
de ce qu'on y a **lu**. Le PASS écran de la campagne valait zéro et aucun
fichier de preuve d'écran n'existait.

**Vérifié moi-même avant d'y toucher**, et son zéro est exact :

```
ecran : 0 fichier(s), 0 ligne(s), 0 geste(s), 0 illisible(s)
  fonctions : 0 PASS, 0 FAIL, 767 nicht gespielt
```

**Après cette séance :**

```
ecran : 1 fichier(s), 2 ligne(s), 2 geste(s), 0 illisible(s)
  fonctions : 2 PASS, 0 FAIL, 765 nicht gespielt
```

Zéro orphelin (`verwaist`), zéro illisible, `register-spalten.mjs` sort en
code 0. Deux cellules passent de `nicht gespielt` à PASS, et ce sont des
**lectures**, pas des joignabilités.

## Le sol, nommé comme elle l'a demandé

| | |
|---|---|
| **tête mesurée** | **`d3e1828ec`** — lue sur `origin/v2-socle` par celui qui agit, et c'est bien la tête (elle n'avait pas bougé) |
| arbre | matérialisé par `git worktree add /t35 d3e1828ec` |
| **paquet servi et son adresse** | Vite-dev, module `/src/legacy/App.jsx` transformé, servi sur **`http://localhost:5199`**. Pas de `dist`, donc **pas de `index-<empreinte>.js`** : sur Vite-dev l'identité est le couple (arbre servi, marqueurs de nom), et la lignée les littéraux `josan:`. |
| **arbre réellement servi** | vérifié par observation directe : `/proc/697/cwd -> /t35` |
| garde ① | `serveur: vite-dev`, `ok: true`, **4/7** littéraux vus |
| marqueurs ① relevés AVANT | `kastenFortsetzen` 6 · `WOCHENPLAN_DICHTE_KEY` 7 · `uebersetzungenLaden` 14 · `zeilenOrdnen` 13 |
| selbsttest / garde | **code 0** et **code 0**, lus NUS |
| densité | `addInitScript` |
| écritures | **aucune** — zéro verbe interdit, aucune ancre-panneau refermée, `assistent.befehl.ja` jamais touché |

## Ce qui rend une lecture jugeable, et ce qui l'empêche

L'oracle d'une lecture est **`rezepte[].lesen[]`** du registre
(`scripts/v10/register-schirme-p5.mjs`). Sans oracle écrit, je lis et je
rapporte, mais **je n'écris pas de ligne de preuve** — et c'est une règle que
le code impose, pas une prudence de ma part. `register-spalten.mjs:43` :

> « Une seule dernière ligne qui ne dit pas PASS (FAIL, BLOCKED, OHNE, un statut
> absent ou inconnu) la fait FAIL : **un inconnu n'est jamais un vert.** »

Donc un PASS sans oracle serait un faux vert, et un statut neutre fabriquerait
un faux rouge. **Les deux inventeraient un fait.** Je n'écris que ce qui se
juge contre un oracle écrit.

## Les deux lectures prouvées

### 25 · `datencenter-nachweis-paket` — recette `dcnp-r2`, **zéro geste**

Oracle : « Le bouton est grisé et son `title` dit *Zuerst einen Kasten
wählen.* »

Lu à l'arrivée, sans jouer un seul geste : le bouton d'export est **désactivé**
et son `title` porte exactement **« Zuerst einen Kasten wählen. »**. Les deux
clauses tiennent. C'est une lecture pure : l'écran est là à l'arrivée (forme
`OUVERTE_A_L_ARRIVEE`, déjà mesurée), et l'oracle ne demande qu'un regard.

**Non joué, et dit comme tel** : la seconde clause de `dcnp-r2` (« après le
choix du Kasten seul, *Zuerst den Zeitraum wählen.* ») demande de choisir un
Kasten. Elle attend un second tour ; la ligne de preuve porte ce `nicht_gespielt`.

### 29 · `datencenter-fiche` — recette `dcf-r1`, **un geste**

Oracle : « `datencenter.fiche` montre `.herkunft`, `.versionen`, `.zeiger`,
`.geschlossen` et `.anforderungen` ; l'adresse devient
`/datencenter/dc-dok-<empreinte>` et un rechargement rouvre la même fiche. »

Les trois clauses tiennent : **les cinq sections sont là**, l'adresse porte bien
le motif `/datencenter/dc-dok-…`, et après un rechargement l'adresse est
identique et la fiche est de nouveau rendue. Tout est lecture — ouvrir une fiche
et recharger n'écrivent rien.

## Les quatre natures du « non jouable », distinguées

Elle a raison de les séparer : elles se comptaient dans la même colonne et ça a
coûté 474 fausses réparations.

### 30 · `nk-register` / `nk-r1` → **GARÉ** (attend un témoin)

Et c'est ici que j'ai failli écrire trois faux rouges.

Ma première passe a lu les trois clauses en échec : `nk.ungelesen` absente,
`nk.leer` présente, et les comptes de `nk.filter` lus **« Offen · 0 ·
Wirksamkeit offen · 0 · Nicht wirksam · 0 · Geschlossen · 0 · Alle · 0 »** —
des zéros là où l'oracle exige « nicht gemessen ». Cela ressemblait exactement à
la loi de la nuit : une absence rendue comme un zéro.

**C'était un faux rouge de MESURE.** Le geste de `nk-r1` est : « Ouvrir
`nk.schirm` **AVANT que la lecture du registre ait répondu** », et son titre le
dit — *« Un registre non lu n'est pas un registre vide »*. J'avais lu 3 s après
l'arrivée, donc **après** que la lecture avait répondu : là, « Offen 0 » est un
**vrai** zéro, `nk.leer` est juste, et `nk.ungelesen` doit être absente.

J'ai donc couru la fenêtre : navigation puis échantillonnage toutes les 40 ms
dès la première image où `nk.schirm` existe. **Fenêtre non attrapée** — dès la
première image (t = 2 416 ms) la lecture avait déjà répondu. Et le code dit
pourquoi : la source est **locale et synchrone**,
`useQuery({ queryFn: () => REGISTER.liste() })` (`NkRegister.jsx:130`). Il n'y a
aucun réseau à retenir depuis le navigateur, donc **l'image « non lu » n'est pas
observable par le joueur d'écran** sur cette route.

**Le code, lui, implémente la loi correctement** —
`NkRegister.jsx:138` : `const gelesen = frage.data !== undefined && !frage.isError;`
puis `{!gelesen ? <div data-anker="nk.ungelesen"> : <p data-anker="nk.leer">…}`,
et `if (!gelesen) return null;` pour les comptes. C'est **exactement le critère
dont l'absence était le défaut de `KoordinationWaechter`** que j'ai signalé plus
tôt (il gardait sur `ko.laedt` au lieu de `gelesen`). Même loi, juste ici,
fausse là-bas.

Donc : **GARÉ**, et le témoin existe déjà ailleurs —
`src/modules/audit/__tests__/qm2-der-schirm-des-registers.test.jsx:136-145`
assure les deux branches. Ce n'est ni un défaut, ni un impossible, et **aucune
ligne de preuve n'est écrite pour lui** : je ne pose ni le faux vert, ni le faux
rouge.

### 27 · `datencenter-zu-klaeren` → **NON JOUABLE PAR DESSEIN**

Les oracles de `dcz-r1` et `dcz-r2` exigent un effet sur le monde partagé : un
toast « **Zuordnung bestätigt** », la ligne qui quitte la file, et le Verlauf qui
porte `dokumentregister_zeiger_bestaetigt` **avec le nom de la session** ;
`dcz-r2` exige une boîte de refus avec « Grund (Pflicht) ». Confirmer un pointeur
écrit au registre des documents, et `bestaetigen` est l'un des dix-huit verbes.
La règle de CET s'applique : le clic écrit un état partagé. **Pas joué.**

### 41 · `assistent-befehl` → **NON JOUABLE PAR DESSEIN**

L'oracle de `befehl-r1` exige que l'ordre soit **exécuté** :
« `assistent.befehl.bericht` porte une étape *durchgeführt* ; la cellule du
Wochenplan porte le nom » — et le second essai parle de `schicht_entfernt` et
d'une cloche « Aus Schicht entfernt » **chez la personne**. C'est
`assistent.befehl.ja`, sous interdiction absolue : le clic exécuterait l'ordre,
sur une Schicht et sur un homme. **La preuve d'une ancre n'a jamais à écrire
dans le monde.** Pas joué, et il ne doit pas l'être par ce joueur.

Rien ici n'est **IMPOSSIBLE** (rien n'attend un correctif) ni **GESTE SANS
PORTE** (les quatre portes existent et sont mesurées).

## Ce que cette séance ne prouve pas

- Elle ne prouve **pas** que les 22 joignabilités sont des lectures. Elles ne le
  sont pas, et c'est tout l'objet de cette page.
- Elle ne prouve que **deux** recettes sur les quatre dont j'avais la charge, et
  **une seule clause sur deux** pour `dcnp-r2`.
- Elle ne dit rien des 765 cellules restées `nicht gespielt`.

## Ce que le chemin demande maintenant

La colonne écran se remplit par des oracles **lisibles sans écrire**. Le crible
est mécanique et bon marché : prendre chaque `rezepte[].lesen[]` du registre et
le trier en « jugeable par un regard » contre « exige un effet sur le monde ».
Le premier tas est du travail pour ce joueur ; le second appartient au banc, qui
peut écrire dans un monde jetable. C'est, je crois, la bonne division — et elle
explique pourquoi la colonne écran était vide alors que le banc a 28 fichiers.

---

*Preuve : `BEWEIS-2026-12-16.jsonl` (2 lignes, le jour est celui du fichier —
ces lectures sont des scénarios `U|` du P5, non liés à un geste du Drehbuch, et
le dernier jour de la fenêtre leur sert de case). Relevés :
`DOSSIERS/P3-LECTURES-ECRAN.json`, `DOSSIERS/P3-NK-FENETRE.json`.*
