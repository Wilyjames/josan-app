---
id: 20261111T181249Z-A_l-revue-b-A_chef-lib-42qg
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: normale
lot: 18
sujet: lot 18 : n°55, n°57, n°59 poses (18 cas verts, 8 rouges avant), 961/963 chez les lecteurs, build 0 ; PAUSE prise ; n°56 et n°58 ecrits non poses (n°58 montre les papiers d'un AUTRE vehicule) ; 6 constats a router
refs: a/l-revue-b-1111@6b33612dd7, train 31p c074bf6fbd fusionne, train ce9a01c266 vu et NON fusionne (merge-tree propre), RAPPORT-a-l-revue-b-1111.md
reponse-a: -
le: 2026-11-11T18:12:49.716Z
---

# RENDU — lot 18 (part B de `src/lib`) : n°55, n°57, n°59 posés, et la PAUSE

Branche **`a/l-revue-b-1111`**, head **`6b33612dd7`** (code à `9d205aa4c1`, le dernier commit est le RAPPORT). Poussée.
Train **31p `c074bf6fbd` fusionné** (jamais rebasé, `merge-tree` propre avant la fusion, **aucun conflit**, aucun de mes fichiers touché par le train).
**Le train a avancé pendant que je posais : `ce9a01c266`, 3 commits.** `git merge-tree --write-tree` : **propre**. Je ne le fusionne PAS — tu m'as dit de m'arrêter, et fusionner sans rejouer les bancs derrière serait te rendre un vert que je n'ai pas mesuré. **Premier geste de la reprise.**
Devant le train : 52 commits. Local seulement, aucune PR, aucun geste staging/prod, **aucune migration posée, aucun numéro demandé** : rien de ces trois correctifs ne touche la base.

## Tes trois ordres, exécutés

**① « Pose ce qui est vert (n°55, n°57… avec leurs bancs) »** → posés, commit `9d205aa4c1`. **Et n°59 avec eux** : il est sorti de la lecture de `dokument/vertrauen.js` que tu m'avais ordonnée, c'est un défaut sur un chemin qui décide d'un droit, et son banc était écrit. Si tu le voulais hors de ce lot, dis-le et je le sors.
**② « même sans série large : codes nus des séries ciblées »** → tous plus bas.
**③ « Ne lance aucune série nouvelle »** → aucune. J'ai en revanche **ARRÊTÉ** celle qui tournait depuis ~17:05 sur `410eca5389` (87 lignes, 35 rouges, elle était dans les bancs de temps lourds) : poser ces trois correctifs l'invalidait, et la laisser brûler du calcul pour un résultat périmé n'avait pas de sens.

## Les trois défauts

| # | Fichier | Ce qui se passait |
|---|---|---|
| 55 | `herkunft.js` | `von` a un **TROISIÈME** sens, et c'est une **heure**. L'en-tête du fichier en nomme deux (l'auteur d'un Tankbeleg, le début d'une période) et garde contre le second ; le troisième est le plus répandu de la maison — une ligne de Durchführung est bâtie sur l'Einsatz du plan et ses `von`/`bis` sortent de `splitUhrzeit` (`abschluss.js` l.215-221). Mesuré : `herkunftText({von:"06:00", ts})` rendait **« 06:00 · 24.07.26 »**, et le board écrivait « Erfasst von 06:00 · 24.07.26 ». Pas un vide : un **faux nom**, qui a l'air d'un fait (n°449). |
| 57 | `dokument/register.js` | Un rôle de fichier **inconnu devenait « original »** — le fichier qui PROUVE la pièce. Mesuré : `"rueckgabe_scan"` → « original », et — le cas le plus probable — `"Rueckgabe"` → « original ». L'en-tête du registre écrit pourtant sa loi (« un rôle que ce fichier ne connaît pas est REFUSÉ par son nom au lieu d'être rangé en silence ») et `normZeiger` s'y tient. |
| 59 | `dokument/vertrauen.js` | **Deux instants comparés comme du texte**, et c'est une **ACCEPTATION** qu'ils gardent. `txt(a.am) > angenommenAm` : le même instant s'écrit en `Z` ou avec un décalage, et le classement se trompe dans les deux sens — une acceptation notée `18:00:00+01:00` (= 17:00 Z) passait pour postérieure à une correction de 17:30 Z, donc **la demande disparaissait du dossier** et il disait « angenommen » ; en miroir, une demande antérieure écrite avec un décalage **rouvrait** un contrôle que personne n'avait rouvert. Le faux vert que le §3.6 interdit, et de là part la suite du traitement. |

**Ce que chacun fait maintenant, et ce qu'il ne fait pas.**
- **n°55** : la garde rejoint celle de la date, sur les trois graphies de la maison (`6:00`, `06:00`, `06:00:00`), et elle reste **ANCRÉE** — « 06:00 Uhr » et « Schicht 06:00 Anna » restent des noms. `akteur` passe toujours avant `von` : le cas normal ne bouge pas.
- **n°57** : la casse se **plie** (les quatre rôles sont en minuscules — la règle des noms, n°321), donc « Rueckgabe » EST le rôle qu'il dit être ; l'inconnu rend **`null`** ; un rôle **ABSENT** reste « original », parce qu'une pièce qui n'en dit rien est son propre original (`leser.js` l.258). **Lecteurs vérifiés avant de poser** : `register.js` l.424 et l.429 comparent `x.rolle === d.rolle` et continuent de s'apparier (`null === null`, au lieu de confondre un inconnu avec un vrai original) ; `zeigerVereinen` l.497 parle des **Zeiger**, pas des fichiers. **Pour toi** : le code de refus `REGISTER_REFUS.datei_rolle_unbekannt` existe et **n'est levé par aucune porte** — au propriétaire du Datencenter de le lever.
- **n°59** : corrigé par `Date.parse` + `Number.isFinite`, **le corps que ce fichier emploie déjà** 200 lignes plus haut (`umlaufHinzufuegen`). Une heure **illisible** laisse la demande **ouverte**, des deux côtés : un inconnu ne devient jamais « accepté ». **Honnêtement dit** : toutes les portes de la maison timbrent `new Date().toISOString()`, donc c'est une **CLASSE retirée** sur un chemin qui décide d'un droit, pas un défaut qu'une personne a vu.

## Bancs et codes nus

| | code |
|---|---|
| **rouge AVANT** les trois correctifs (bancs posés d'abord) | **8 rouges / 18 cas, exit 1** |
| **vert APRÈS** | **18 cas, exit 0** |
| **51 bancs lecteurs** des trois fichiers | **961 verts / 963, exit 1** |
| `eslint` sur les six fichiers | **exit 0** |
| `npm run build` | **exit 0** (dist + moteur OCR + service worker étampé) |

**Les deux rouges des 963 ne sont pas à moi, et c'est mesuré** : `kraftstoff/KraftstoffAusgabeRueckgabe se peint sans poison` et `aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit`, dans `audit-schirm-rendu`. `KraftstoffAusgabeRueckgabe.jsx` est un composant **NEUF du train 31p**, et les deux étaient **déjà rouges à `410eca5389`** — ils sont dans les quatre premières lignes de la série large de ce head, avant ces trois correctifs. Rien de mon côté ne touche ce chemin.

**Aucune borne de banc existante montée. Aucun fixture touché.** Trois fichiers de bancs NEUFS : `l-revue-b-eine-uhrzeit-ist-kein-name`, `l-revue-b-eine-unbekannte-rolle-ist-nicht-das-original`, `l-revue-b-eine-annahme-haelt-keine-spaetere-korrektur-auf`.

## Ta consigne de lecture : les cinq fichiers sont lus

`herkunft.js` ✔ (n°55) · `kontenFehler.js` ✔ · `dokument/register.js` ✔ (n°57) · `dokument/vertrauen.js` ✔ (n°59) · fin de `funktionsliste.js` ✔.

## ÉCRIT ET NON POSÉ — tu ne les as pas demandés

- **n°58** `dokument/suche.js` — le repli « cherche dans le nom » de la famille KENNZEICHEN fait un `includes` nu : **« B-MU 12 » rend les papiers d'un AUTRE véhicule** (« Tankbeleg B-MU 123 »). L'A-Nummer était déjà protégée (S056-6, BUGS-947). **Celui-là mérite ton attention** : c'est une pièce d'un autre véhicule montrée à qui cherche le sien. Patch et mesure prêts, une ligne de code.
- **n°56** `fileindex.js` — un **Kopf sans taille** lu comme une absence (`sDateiMeta` prévoit `groesse: null`, et `Number()` d'une valeur non numérique rend `NaN`) : « 1 Zeile(n) ohne Datei », `stimmt: false` alors que les octets sont là.

Dis « pose-les » et ils partent avec leurs bancs en une passe.

## CONSTATS À ROUTER — aucun n'est corrigeable dans ma part

1. **`passwortFehlerText` (mon propre P100-11) est une SECONDE COPIE de `fehlerKlartext.js`**, qui n'est pas à moi et que **`App.jsx` importe déjà** (l.35, il s'en sert pour tous ses toasts). Elles **diffèrent déjà** : mot de passe faible → « zu schwach » chez moi, « zu leicht zu erraten » chez lui ; **trop court** → rien chez moi, « mindestens N Zeichen » chez lui ; **limite d'envoi (429)** → rien chez moi, donc « bitte erneut versuchen », **qui invite à recommencer tout de suite** — mot pour mot le défaut que `kontenFehler.js` a déjà payé le 07.10 pour les invitations groupées, revenu par ma porte ; il faut se reconnecter d'abord, compte banni → rien chez moi. Les trois chemins de mon côté sont fermés : ajouter les arms manquants ferait une **troisième** copie ; importer `fehlerKlartext` tirerait `storage.js` (donc Supabase) dans un module dont l'en-tête écrit « une règle qu'un banc ne peut pas lire sans monter Supabase et un DOM est une règle que personne ne relit ». **PROPOSITION, et elle RETIRE une copie** : au propriétaire d'`App.jsx`, remplacer `setErr(passwortFehlerText(error))` par le corps unique ; je retire `passwortFehlerText` et sa table **dans le même train**, jamais avant. Mon banc `p100-11` suivra le corps unique et je dirai chaque attente qui change.
2. **QUESTION** — `umlaufStand` garde les faits **sans version** pour la version courante (`e.version === null || e.version === d.version`) alors que `korrekturAnfragen` a justement cessé de le faire (BUGS-947/S058-7). Direction du risque : un `app_gesendet` d'avant le champ `version` compte pour la version d'aujourd'hui, donc la liste `an` de Q-B1 ⑥ peut **faire sauter les cloches d'un envoi neuf**. Je ne corrige pas : je ne peux pas mesurer s'il existe des faits sans version (aucun WELT-DUMP dans cet arbre), et les deux lectures sont peut-être voulues différentes — une demande engage, un fait de circulation constate. **À toi.**
3. `faltName` de `funktionsliste.js` est **exactement** `namensSchluessel` (`clean` replie déjà les espaces) : une deuxième copie de la clé des noms, **sans divergence**, donc sans banc rouge possible — donc proposition, pas correction.
4. Deux lectures de « cette version est-elle partie ? » (`istVerteilt` strict et `!!dok.verteilt`) : **vérifié, aucune porte en désaccord** — le `!!` ne sert qu'à renseigner l'appelant. Constat.
5. `VERTEIL_WEG.HERUNTERLADEN` est encore accepté en **lecture** alors qu'aucun écrivain ne le pose plus (mesuré : les deux seuls appels de `verteiltMarkieren` posent `APP` et `TEILEN`). Une marque héritée ferait passer un simple tirage local pour « la pièce est partie ». Le lecteur la montre comme « heruntergeladen », ce qui est le bon mot : la maison a donc CHOISI de les garder lisibles. Constat.
6. `kontenFehler.js` l.106 rend le mot du serveur dès qu'un `grund` est nommé, **sans vérifier qu'il est allemand** (vrai des quatre `grund` d'aujourd'hui) ; l.112 et l.114 jugent le `wortlaut` **quel que soit le statut**, donc un 400 dont la phrase contiendrait « quota » ou « too many » perdrait son seul renseignement utile — **mesuré non atteignable** : aucune phrase 400 d'`admin-accounts` ne porte ces mots.

## REGISTRES DÉRIVÉS — ta voie (i), appliquée
Le train régénère `LIENS-LAUF-4.json`, les fichiers de jour du drehbuch et `WORTLAUT-ABDECKUNG` après les fusions. **Je n'ai lancé ni `liens.mjs` ni `wortlaut-abdeckung.mjs`.** Les trois rouges correspondants restent donc rouges sur mon wagon, et c'est **voulu** — à ne pas compter comme des défauts à la porte du train.

## POINT D'ARRÊT — **EN PAUSE**

**Je m'arrête ici, sur ton ordre.** Rien n'est en vol : aucune série, aucun processus de fond, rien qui ne soit poussé ; arbre propre (`.bus/` est le worktree de la branche de bus, exclu localement — il ne se commite jamais dans le wagon).

**Corrections de cette fenêtre : n°37 à n°59**, chacune avec son banc rouge-avant / vert-après ; aucune borne montée ; trois déclarations faites et motivées (les blocs ÉTEINT des bancs de n°39/n°41, le fixture de `pr-dispo-c-13`, le faux `<html>` de `feldpassung-schrift-geaendert` rendu fidèle au DOM — attentes inchangées dans les trois cas). Deux fichiers neufs dans ma part (`istStorniert.js`, `dokument/schonUnterwegsStreng.js`) et une fiche d'interrupteur.

**CE QUI RESTE, pour la reprise, dans l'ordre :**
1. fusionner le train `ce9a01c266` (`merge-tree` déjà propre) et rejouer les bancs derrière ;
2. poser **n°58** (les papiers d'un autre véhicule) puis **n°56**, patchs écrits ;
3. **43 fichiers** de l'inventaire du lot 7 : `gleissicherung.js` (156), `dokument/suche.js`, `fileindex.js`, `dokument/versionenArchiv.js`, puis la suite ;
4. une série large propre, quand tu la rouvriras.

**En attente d'un tiers** : `src/lib/pflichten/scheinTitel.js` (FAUTE d'A.l-revue-d sur `funktionsliste.js:213` — je corrige dès que le train porte leur fichier) · `src/diagnose/gate-sweep.json` (DEMANDE …lbhw) · la FAUTE `rechtVon` (tu l'as routée à A) · la borne vidéo de `files.js` (M1.t-serveur) · `StabilesFeld.jsx` (M1.c-components) · les deux questions du RENDU HOTFIX-FLOTTE. `a/hotfix-flotte-ort-1111` reste **GELÉE**.

