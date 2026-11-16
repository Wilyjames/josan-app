# HF6.1 — Postfach AVEC CONTENU, AVANT / APRÈS

M6.nav37 · 16.11.2026 · course 20:02Z (clair) et 20:05Z (sombre)
Arbre : `/home/user/wt/hf6`, branche HF6 de DIAG, `bcd651553c`.
Build local, serveur local. Rien n'a été posé, déployé ni allumé nulle part ;
l'app du staging et celle de la prod n'ont pas été ouvertes ; aucune clé
`VITE_SUPABASE_*` réelle n'entre dans ce build (bouchons FAKE / 127.0.0.1:9).

## Les deux cartes (règle 6a8i)

| moitié | fichier | md5 | clés |
|---|---|---|---|
| AVANT | `carte-aus-prod-804.json` | `68eb27a5cd9e` | 804, les deux clés HF6 absentes |
| APRÈS | `carte-ein-hf6-postfach.json` | `5b8d61a163b4` | 806 = les 804 + `ui:teamdispo_premium_basis=an` + `ui:teamdispo_premium_postfach=an` |

Garde du harnais à la course : `cible=806 prod=804 neuves=2 valeursChangees=0
clesPerdues=0`. Deux clés neuves, aucune valeur existante touchée.

## Mesure (lue AVANT de regarder une image)

| | AVANT | APRÈS |
|---|---|---|
| `data-tp*` sur `#komm-maquette` | `[]` | `[data-tp-basis, data-tp-postfach]` |
| lignes (`button.pf-t`) | 12 | 12 |
| non-lues | 3 | 3 |
| personnes (`.pf-h`) | 1 | 1 |
| liste vide (`.empty-l`) | non | non |
| `nElems` | 351 | 351 |
| `texteMd5` | `dfd31c30c45d` | `dfd31c30c45d` |

Identique en clair et en sombre.

**Le correctif agit, et il change l'habillage, pas la structure** : même nombre
d'éléments, et le texte de l'écran identique à l'octet près.

## La condition « au moins 3 personnes » n'est PAS tenue

12 lignes : largement au-dessus des 5 demandées. **1 personne** : en dessous des 3.

Ce n'est pas un défaut de capture. `src/lib/demo/kommWelt.js:169` construit CHAQUE
entrée du Postfach avec LA MÊME valeur de `wer` et de `maId` — une seule et même
personne pour les douze fils. Les désignations visibles plus bas dans ce fichier
sont `letzterVon`, l'expéditeur du dernier message, pas le salarié propriétaire de
la boîte.
`posteingangNachMitarbeiter` (`src/modules/chat/logic.js`) groupe par `maId` : les
douze fils forment un seul groupe. Le Postfach de ce monde est, par construction,
**une personne et douze Abteilungen**. Atteindre trois personnes demanderait de
modifier le jeu de DIAG ; je ne l'ai pas fait.

## Comment l'écran a été atteint, et les deux impasses

Le monde komm exige `import.meta.env.DEV` et `welt=komm` (`kommWelt.js:26-30`).

1. `?dev=dispo&welt=komm` — **impasse prouvée**. `dev-harnisch.js:88` fabrique un
   compte sans connexion ; surtout, `demoWeltNetz.js:28-40` : dès qu'il y a `dev=`
   ou `demo=`, tout fetch du client Supabase est refusé LOCALEMENT en 400
   DEMO_WELT. Or `backendFlag.js ladeKonfig()` lit la carte par
   `supabase.from("app_config")` : la carte reste nulle, `readFromKarte()` rend
   `{}`, et `GEMERKTE_SCHALTER` ne retient que trois clés, aucune
   `ui:teamdispo_premium_*`. Sous `?dev=…`, les clés HF6 lisent AUS quoi qu'on
   fasse : une paire prise là aurait montré deux écrans identiques.
2. Monde du banc, connexion normale : les clés basculent bien
   (`[] → [data-tp-basis, data-tp-postfach]`), mais le Postfach est **vide**
   (`.empty-l` affiché, 0 ligne, 0 personne).
3. **`welt=komm` SEUL, sans `dev=`** — la porte retenue. `kommWeltAktiv()`
   n'exige que `DEV` + `welt=komm`, alors que le verrou réseau et le faux compte
   exigent `dev=`. Session réelle, carte vraiment posée, contenu komm.

## Instrument

`rendu-38-v6.mjs`, md5 `4f7b94f2c25a`, déposé ici. Deux changements de cette course :

- `R38_DEVSERVER=1` sert l'app par `vite dev` au lieu d'un dist statique. Raison :
  `vite build` force NODE_ENV=production (vite 8.1.4, `node.js:35551` ;
  `DEV = !isProduction`), et poser NODE_ENV=development au build fait passer
  `assets/` de ~140 à **303** fichiers — le garde `k4-asset-grenze` du projet
  refuse, à raison. **Aucun garde n'a été touché.** L'hôte reste
  `bank.staging.localhost` : `umgebung.js` choisit « staging » sur ce nom, et sur
  `127.0.0.1` l'app refuserait de démarrer.
- Le harnais imprimait « fait <tag> » alors qu'aucune image n'était écrite :
  `page.screenshot(...).catch(() => {})` avalait l'échec. L'échec et la taille du
  fichier obtenu sont désormais dans la mesure (`bild`, `bildOktett`), et un
  « IMAGE MANQUANTE » part sur la sortie d'erreur. C'est ce trou qui avait produit,
  une course plus tôt, un « fait » sans image.

## Masque E78 — exactement ce qui est flouté

15 nœuds, désignés par sélecteur et jamais par personne :

- `.pf-h b` — le nom
- `.pf-h small` — la fonction et le compteur de non-lus
- `.pf-h .av` — les initiales de l'avatar
- `.pf-t .pv` — l'aperçu du message

Restent nets : le titre d'Abteilung, l'heure, la pastille de non-lus, et toute la
mise en page — c'est elle qu'on juge. Dans ce monde les personnes sont déjà des
substituts, pas des personnes réelles ; le flou s'ajoute par prudence, il ne remplace pas la règle.
Les mesures ne portent aucun nom : `texte` est nul, seul son md5 est gardé.

## Réserve de lecture

Les images sont prises à la taille de la fenêtre (1900 × 900), pas en page
entière : les dernières des douze lignes sont sous le pli. Ce qui est au-dessus
suffit à juger l'habillage ; si le propriétaire veut les douze, il faut une
capture en page entière, et je la referai.

## Fichiers

| fichier | md5 |
|---|---|
| `avant-1900-clair.png` | `85892db2ca62` |
| `apres-1900-clair.png` | `7758c9ed478c` |
| `avant-1900-sombre.png` | `907b71f4850b` |
| `apres-1900-sombre.png` | `3ca66ba5e56d` |
| `mesure-1900-clair.json` | `decf77af5abd` |
| `mesure-1900-sombre.json` | `bb5ea317ce0c` |
| `carte-aus-prod-804.json` | `68eb27a5cd9e` |
| `carte-ein-hf6-postfach.json` | `5b8d61a163b4` |
| `rendu-38-v6.mjs` | `4f7b94f2c25a` |

md5 de ce registre après la correction E78 : voir le commit (il se calcule sur le fichier déposé).

J'ai ouvert les quatre images une par une avant d'écrire ce registre.
