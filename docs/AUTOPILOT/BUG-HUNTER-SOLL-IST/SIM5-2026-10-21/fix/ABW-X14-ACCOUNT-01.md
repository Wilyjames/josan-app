# ABW-X14-ACCOUNT-01 — CORRIGÉ (O2 a posé l'effaceur, O1 pose l'appel)

**Ligne** : O1 la coque · **Verdict** : CORRIGÉ le 22.10 au matin · **Reproduit** :
oui, rouge en main, puis vert. Le geste en deux mains annoncé au §4 ci-dessous a
eu lieu : `spiegelVergessen()` existe dans `src/lib/storage.js` (O2, fondu dans
`sim5/korrektur-o1` par droit explicite), son appel vit dans `src/AuthGate.jsx`
(O1). Voir le §7, écrit après coup.

## 1. Pas périmé par la bascule 555

Les écarts ont été mesurés sur le lot 554 (`ac3d9d4ba`). Vérifié sur la tête
courante, qui porte le lot 555 (`f7c4044bd`, `index-DDW1eYaE.js`) :

```
git diff --stat ac3d9d4ba HEAD -- src/AuthGate.jsx src/lib/storage.js \
  src/lib/ui-schrift.js src/lib/navigation/merkliste.js src/lib/geraete-schluessel.js
(vide)
```

Les cinq fichiers qui portent ce fait sont **identiques, octet pour octet**,
entre le build mesuré et le build servi. L'écart tient.

## 2. Reproduit, sans navigateur, sur le vrai `AuthGate`

Banc : `evidence/ABW-X14-ACCOUNT-01/fix/sim5-x14-der-spiegel-wechselt-nicht-den-besitzer.test.js.txt`
(à recopier dans `src/__tests__/` pour le rejouer). Il monte le VRAI `AuthGate`
sur le moteur de crochets du banc voisin `abmelden-nur-dieses-geraet`, pose un
stockage de départ en miniature, joue le « Abmelden » de l'app
(`App.onSignOut`) et relit les clefs.

Sortie : `evidence/ABW-X14-ACCOUNT-01/fix/rouge.txt` — **2 rouges sur 5**, et
ce sont les deux bons :

```
① le miroir `spiegel:*` du premier compte part avec lui
   expected [ 'spiegel:app:stammdaten', 'spiegel:plan:week:19.10-25.10.26',
              'spiegel:state:abschluss' ] to deeply equal []
② la date du miroir `spiegelstand:*` part avec le miroir qu'elle date
   expected [ 'spiegelstand:app:stammdaten',
              'spiegelstand:plan:week:19.10-25.10.26' ] to deeply equal []
```

Les trois autres clauses passent déjà et disent ce qui est **juste**
aujourd'hui : la file reste, les décisions de l'appareil restent, et les trois
clefs que S5 a vues partir partent bien.

## 3. La cause

`src/AuthGate.jsx:857-961`, `signOut` : le départ voulu efface le push, le
profil hors ligne (`josan_profil_offline`, l.877), le monde de la porte
(`josan:anmelde-welt`, l.878), la Mappe du jour (l.883), les clefs de
`sessionStorage` du monde d'exercice et du choix de profil, puis la session.
**Le miroir du serveur n'y figure pas** — et il ne peut pas y figurer :

`src/lib/storage.js:160-217` écrit `spiegel:<clef>` (l.162) et
`spiegelstand:<clef>` (l.202-206), et **ces deux préfixes ne sont nommés
nulle part ailleurs** que là et dans `modules/diagnose/sammler.js:55,62`.
`storage.js` n'exporte aucune fonction d'oubli : `spiegelAltlastenEntfernen`
(l.148) est privée et ne vise que `state:eventlog_archiv*`.
`wirdVomCacheGeleert` (`lib/geraete-schluessel.js:109`) ne les vise pas non
plus, et le dit en toutes lettres (l.103-107) — mais ce texte parle du bouton
« App-Cache leeren », pas d'un **changement de propriétaire**.

**C'est pourquoi c'est un routage et pas un correctif.** La règle de la maison
(`lib/geraete-schluessel.js:18-23`) est née de ce défaut exact : « Ces noms
s'écrivaient à trois endroits … trois autorités pour un seul fait, et le 13.09
en a montré le prix ». Balayer `spiegel:` depuis `AuthGate` ferait de lui la
**troisième** autorité sur ce préfixe. L'effaceur appartient à l'écrivain.

## 4. Le correctif demandé à O2, et le mien derrière

**O2, dans `src/lib/storage.js`** — un export, à côté de `spiegel` et
`spiegelStandMerken` :

```js
/** Le miroir de CE lecteur-ci part avec lui : une copie ne change pas de
 *  propriétaire. Ne touche NI `ausstand:*` (doctrine B) NI les décisions de
 *  l'appareil. */
export function spiegelVergessen() { … }   // balaie `spiegel:` et `spiegelstand:`
```

Balayer sur une **copie** des clefs : `localStorage.key(i)` se décale quand on
retire pendant la boucle (la leçon est déjà écrite l.151-157).

**O1 (moi), dans `src/AuthGate.jsx`** : l'import et l'appel, posés juste après
`mappeVerwerfen()` (l.883), là où vivent déjà les trois autres oublis. Je suis
le seul intégrateur de ce fichier ; **aucun de nous deux ne peut poser ce
correctif seul.** Dès que l'export existe sur `sim5/korrektur`, l'appel part
sur `sim5/korrektur-o1` dans le même geste que le banc ci-dessus, recopié dans
`src/__tests__/`.

⚠ **REMPLACER, JAMAIS INSÉRER** : `AuthGate.jsx` n'est pas cité par ligne dans
les artefacts du LAUF 4, mais `abmelden-nur-dieses-geraet.test.js` compte les
littéraux `auth.signOut(` du fichier et mesure une **fenêtre en caractères**
autour de l'armement du drapeau n°338 (voir le bloc l.900-921 : 683 caractères
sur une limite de 700, 17 de marge). Les deux lignes nouvelles se posent donc
**après** `supabase.auth.signOut`, ou la fenêtre se referme. Rejouer
`src/__tests__/abmelden-nur-dieses-geraet.test.js` dans le même geste.

## 5. Ce qui doit partir, ce qui doit rester — et pourquoi

Le brief demandait un ménage **ciblé**, pas un balayage. Chaque famille a été
regardée chez **ses lecteurs**, pas seulement chez son écrivain.

| Famille | Lue par | Nature | Verdict |
|---|---|---|---|
| `spiegel:*` (81) | `spiegelLesen`, `storage.js:163` — seulement quand la lecture serveur tombe | **COPIE** du serveur, faite par CE compte | **part** |
| `spiegelstand:*` (97) | `spiegelStandLesen`, `storage.js:210` — à la mise EN FILE d'une écriture (l.785, l.1239), jamais au rejeu | la **date** du miroir ci-dessus | **part avec lui** |
| `ausstand:*` (1) | `ausstandLesen`, rejeu `ausstandSenden` | écritures que le serveur n'a pas vues | **reste** — doctrine B, et `kontoAngleichen` (l.896) GARE déjà ce qui est à un autre compte, sans l'envoyer ni le jeter |
| `josan:anzeige` | `lokaleAnzeige`, `lib/ui-schrift.js:185` | **DÉCISION** de l'appareil : thème, taille, police, langue | **reste** — Wortlaut 207 et 208 ; voir `fix/ABW-X14-ACCOUNT-02.md` |
| `josan:navigation` | `lib/navigation/merkliste.js` | récents et favoris, **décision d'une personne**, sans dossier où la ranger | **reste** — même question que ci-dessus, même SOLL_TO_DECIDE |
| `josan_login_lang` | `AuthGate.jsx:98` | la langue de la porte, avant qu'un compte existe | **reste** |

**Et effacer le miroir ne casse pas le mode hors ligne.** Le démarrage sans
réseau (`AuthGate.jsx:625-626`, `profilNotausgang`) exige une session vivante
**et** `josan_profil_offline` — or ce dernier est déjà effacé par ce même
départ (l.877), et le jeton `sb-*` aussi. Après un départ VOULU, le démarrage
hors ligne est donc **déjà impossible** : le miroir ne sert plus personne. Un
simple **rechargement**, lui, ne passe pas par `signOut` : session, profil
hors ligne et miroir y restent tous les trois, et le tunnel continue de
fonctionner exactement comme avant.

## 6. Ce qui reste à faire à l'écran, et à qui

La relecture au staging appartient à S5, propriétaire de la mesure : rejouer sa
recette (`ist/formes-X12-X14.json`, étapes 1 à 7) une fois le correctif posé,
et vérifier qu'aucune clef `spiegel:*` du premier compte n'est présente pendant
la session du second. Et le blanc **BL-X14-02** reste ouvert : savoir ce que le
second compte **LIT** de ce cache demande deux comptes aux droits franchement
disjoints, que ni O1 ni S5 ne détiennent.

## 7. Le geste, posé le 22.10 au matin

**Le rouge d'abord, sur la tête du jour.** Le banc est recopié de
`evidence/ABW-X14-ACCOUNT-01/fix/` dans
`src/__tests__/sim5-x14-der-spiegel-wechselt-nicht-den-besitzer.test.js` et joué
tel quel :

```
Tests  2 failed | 3 passed (5)
① le miroir `spiegel:*` du premier compte part avec lui
   expected [ 'spiegel:app:stammdaten', 'spiegel:plan:week:19.10-25.10.26',
              'spiegel:state:abschluss' ] to deeply equal []
② la date du miroir `spiegelstand:*` part avec le miroir qu'elle date
   expected [ 'spiegelstand:app:stammdaten',
              'spiegelstand:plan:week:19.10-25.10.26' ] to deeply equal []
```

Deux rouges sur cinq, et ce sont les deux de la mesure de S5 : le rouge est le
bon, pour la bonne raison. Sortie complète : `evidence/.../fix/rouge.txt`.

**Le correctif, deux lignes RÉÉCRITES, aucune ajoutée.**

- `src/AuthGate.jsx:35` — l'import de `spiegelVergessen` est posé **sur la ligne
  de `mappeVerwerfen`**, pas sous elle.
- `src/AuthGate.jsx:941` — l'appel est posé **sur la ligne de
  `absichtFallenLassen`**, qui suit immédiatement `supabase.auth.signOut`.

`git diff --numstat src/AuthGate.jsx` rend `2  2` : deux lignes pour deux
lignes, le fichier garde ses 1246 lignes. C'est la règle **REMPLACER, JAMAIS
INSÉRER**, et elle n'est pas de précaution ici : `AuthGate.jsx` est cité par
numéro de ligne par les artefacts du LAUF 4, **l.909 comprise**
(`HERITAGE-LAUF-4.json`) — une seule ligne ajoutée au §3 de `signOut` aurait
décalé cette citation.

**Et l'appel est APRÈS la sortie d'authentification, non avant.** Le §4
ci-dessus l'annonçait, la coordination l'a redit : le banc
`abmelden-nur-dieses-geraet` mesure une fenêtre en CARACTÈRES (683 sur 700, 17
de marge) entre l'armement du drapeau n°338 et chaque sortie d'auth. Tout ce qui
se pose **avant** `supabase.auth.signOut` entre dans cette fenêtre ; ce qui se
pose après n'y entre pas. Les deux lignes du jour ne touchent donc pas la
fenêtre, et le banc le confirme.

**Le vert, et les voisins.**

```
npx vitest run src/__tests__/sim5-x14-der-spiegel-wechselt-nicht-den-besitzer.test.js \
               src/__tests__/abmelden-nur-dieses-geraet.test.js \
               src/__tests__/agenten-r23-sitzung-passwort-und-profil.test.js --maxWorkers=1
Test Files  3 passed (3)      Tests  37 passed (37)
```

Les cinq clauses du banc X14 passent, et les deux bancs voisins qui gardent le
départ — la portée « nur dieses Gerät » et le drapeau n°338 — passent avec eux :
**aucun ancien vert perdu**. Sortie : `evidence/.../fix/vert.txt`.

**Gate Sweep.** Aucune porte de repository n'est touchée (ni `AuthGate.jsx` ni
`storage.js` n'en portent), et la mesure le dit : `673 portes, 4206 gruen,
0 rot`, puis `npx vitest run src/__tests__/gate-sweep` → `55 passed`. Aucun
`src/diagnose/*.json` n'a bougé.

**Ce qui reste, et à qui.** La relecture à l'écran du staging est à S5
(`BLANC-O1-02`) : rejouer `ist/formes-X12-X14.json` étapes 1 à 7 et vérifier
qu'aucune clef `spiegel:*` du premier compte n'est là pendant la session du
second. Un correcteur n'a aucun compte staging (CONSIGNES §0).
