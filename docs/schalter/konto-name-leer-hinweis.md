# `konto:name_leer_hinweis` — « Mein Konto » : Name vide, un message qui reste

**AUS par défaut.** Éteint, l'écran d'hier à l'octet.

## Le défaut

Vu par NAV37, tranché par M6 (`wsyh`) : dans **Mein Konto**, « Speichern » avec
le champ **Name** vide n'enregistre rien, et la personne ne comprend pas
pourquoi sa saisie a disparu au rechargement.

## Ce que j'ai MESURÉ sur la base `8b2c35a640`, et qui corrige l'énoncé

L'énoncé dit « **aucun** message ne s'affiche ». C'est inexact, et il vaut mieux
le savoir avant de juger le lot : `saveInfo` (`App.jsx`) appelle déjà
`toast(tt("Name fehlt"), "warn")`. Un message EXISTE.

Ce qui manque n'est donc pas le message, c'est qu'il **tienne** : une cloche
s'efface au bout de quelques secondes, s'affiche loin du bouton, et **ne dit pas
la conséquence** — « rien n'a été enregistré ». Le cas ① du banc le prouve sur
la vraie ligne, cloche comprise.

**Et un point que ce lot NE ferme PAS** : le symptôme rapporté « une case cochée
revient décochée après rechargement ». Mesuré : sous le bouton « Speichern » de
Mein Konto, il n'y a **aucune case** — `saveInfo` écrit le nom, le téléphone et
l'anniversaire. La seule case voisine (« Rollen / Profile ») est enregistrée par
`saveRollen`, une autre porte, et les réglages d'affichage (police, taille)
s'écrivent à chaque changement, sans passer par ce bouton. **Ce symptôme a donc
une autre cause, et il reste ouvert.** Il ne faut pas le refermer avec ce lot.

## Ce que le lot fait

| | clé AUS | clé AN |
|---|---|---|
| Name vide → écriture | rien | rien (**inchangé**) |
| Name vide → message | la cloche « Name fehlt » | un message **à côté du bouton**, qui reste tant que le champ est vide |
| Name vide → focus | non | sur le champ **Name** |
| Name rempli | comme aujourd'hui | comme aujourd'hui |
| les autres refus (nom trop long, téléphone, anniversaire) | leur cloche | leur cloche, **inchangée** |

Texte, mot pour mot (M6) :
**« Name darf nicht leer sein — nichts gespeichert »**

**CE LOT NE CHANGE AUCUNE ÉCRITURE.** Rien n'était enregistré, rien ne l'est.
Il ne change que ce que la personne **voit**.

### Une décision que je déclare

Sous AN, la cloche « Name fehlt » **ne sonne plus** : le message à côté du
bouton la remplace. Deux messages pour la même chose, dont l'un plus faible,
c'est exactement ce que le commentaire de P060-F4 interdit dans ce fichier
(« plus deux messages contraires »). Si M6 préfère garder les deux, cela se
défait en une ligne (`glocke` dans `nameLeerUrteil`).

## Où

- `src/modules/konto/nameLeerHinweis.js` — **toute** la logique, pure.
- `src/legacy/App.jsx` — **quatre lignes REMPLACÉES, aucune insérée** : l'import
  (posé **avant** le commentaire de fin de ligne, sinon le `//` l'avale en
  silence — déjà vu sur `logic.js`), l'état + la référence posés sur la ligne de
  `bump`, la ligne de `saveInfo`, le champ Name, le bouton. **22521 lignes,
  à l'unité.**

## Les harnais `saveInfo`

Six bancs **exécutent** les vraies lignes de `saveInfo` avec une **liste fermée
de noms libres** (`new Function`). Trois noms neufs y entrent
(`nameLeerUrteil`, `setKNameHinweis`, `nameRef`) : sans les ajouter, ces bancs
tombent en `ReferenceError` — pas sur une assertion, ce qui se cache bien dans
une grande passe. Ils sont donc **complétés**, clé **éteinte**, **aucune
assertion touchée** :

`p060-f4-f5-mein-konto`, `p060-f4-konto-toast.rouge`, `p020-f8`, `p050-f1`,
`p050-konto-speichern-meldet-gespeichert-trotz-kollision`,
`p070-08-telefon-ziffern` (+ `.rouge`). `S021-1` lit le texte de la source et
n'a rien demandé : la ligne qu'il cite n'a pas bougé.

**Ordre de cueillette** : **P47b d'abord** — il touche aussi `saveInfo`.

## Allumage

```sql
insert into app_config (key, value) values ('konto:name_leer_hinweis', 'an');
```

Pas avant la **capture au propriétaire** : c'est un message à l'écran.

## Retour arrière

```sql
delete from app_config where key = 'konto:name_leer_hinweis';
```

Immédiat, sans migration.

## Droits

`droits : aucun`. Aucune clé de droit neuve, `roles.js` intact (1902), aucune
migration, aucun SQL hors la clé elle-même.

## Banc

`src/__tests__/t44-konto-1117/konto-name-leer.test.js`, **9 cas** : ① l'éteint
(la cloche d'hier, mot pour mot, rien d'écrit, aucun message, aucun focus) ·
② l'allumé (le message, le focus, toujours rien d'écrit, **aucune cloche en
plus**), le nom rempli, les trois autres refus inchangés, le nom fait d'espaces
· ③ la source (le message est sur la ligne du bouton, le champ porte sa
référence, App.jsx reste à 22521, la clé porte son nom, `roles.js` intact).

**Rouge d'abord, prouvé** sur `8b2c35a640`, le module greffé et le branchement
NON posé : **4 rouges**, tous pour la bonne raison — l'écran n'a aucun message
à montrer, et la source n'a pas son ancre.

**Profil** : jedes Büro-Profil — Ansicht „konto“ (Mein Konto), die die Rechte-Matrix keinem Profil nimmt; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:6132` (`view==="konto"`), `src/lib/roles.js:570` (`v === "konto"`).
