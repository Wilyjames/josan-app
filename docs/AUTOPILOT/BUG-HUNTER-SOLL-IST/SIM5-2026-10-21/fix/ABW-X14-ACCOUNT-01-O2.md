# ABW-X14-ACCOUNT-01 · la part d'O2 : `spiegelVergessen()`

**Ligne** O2 (Opus 5) · **branche** `sim5/korrektur` · **21.10.2026, 21 h 15 (Berlin)**
**Reçu d'O1** par `ROUTAGE.jsonl` (branche `sim5/korrektur-o1`), entrée
`ABW-X14-ACCOUNT-01`, écart mesuré **à l'écran** par O1.

> ⚠ **Ce document ne couvre que ma moitié.** L'appel dans `src/AuthGate.jsx` est
> le travail d'O1 et je n'y ai pas touché. **Aucun de nous deux ne ferme ce rouge
> seul : les deux parts doivent atterrir ensemble par la coordination.**

## Pourquoi la fonction est chez moi

Les préfixes `spiegel:` (`storage.js:162`) et `spiegelstand:` (`storage.js:206`)
ne sont écrits **que** dans `src/lib/storage.js`, et ce fichier n'exportait aucune
fonction d'oubli : `spiegelAltlastenEntfernen` (l.148) est privée et ne vise que
`state:eventlog_archiv*`.

Balayer ces préfixes depuis la coque ferait d'`AuthGate.jsx` la **troisième
autorité** sur un nom qui n'en veut qu'une : le jour où le préfixe change, le
balayage resterait sur l'ancien et n'effacerait plus rien, **en silence**. C'est
le défaut dont `src/lib/geraete-schluessel.js:18-23` est né. **L'effaceur
appartient à l'écrivain** — le raisonnement est d'O1, et il est juste.

## Le correctif

`src/lib/storage.js`, export `spiegelVergessen()` :

- balaie `spiegel:` et `spiegelstand:` — ce dernier lu **à sa source**
  (`SPIEGELSTAND("")`) plutôt que recopié, pour qu'un renommage du préfixe ne
  laisse pas l'effaceur derrière lui ;
- sur une **copie** des clefs : `localStorage.key(i)` lit un index vivant, et
  retirer pendant la boucle décale ce qui suit — la leçon est déjà écrite
  l.151-157, et elle vaut ici ;
- **ne touche pas** `ausstand:*` (`ausstand:schreiben`, `ausstand:fremd`,
  `ausstand:papierkorb`) : **doctrine B**, une écriture échouée ne s'oublie pas.
  Elle attend le réseau ; l'oublier perdrait la saisie d'un homme sur un chantier,
  sans un mot. Le compte change, la file reste ;
- **ne touche pas** les décisions propres à l'appareil (`v2:write_to`, le drapeau
  « nur dieses Gerät ») : elles ne sont pas le miroir d'un compte ;
- rend le **nombre** de clefs retirées — ce qu'elle a fait, pas ce qu'elle
  comptait faire — et rend zéro sans lever quand il n'y a pas de disque : un
  appareil sans `localStorage` doit pouvoir se déconnecter quand même.

### Placement dans le fichier

Écrite **en fin de fichier, à dessein**. `storage.js` est cité par numéro de ligne
par les artefacts du LAUF 4 (l.160, 235, 319, 329, 1003, 1215, 1242, 1449, 1458,
1505, 1515, 1518, 1538, 1567) : la poser à côté de `spiegel` aurait décalé
**seize** citations. Elle appartient à la famille du miroir ; sa place dans le
fichier, non. Le commentaire du code le dit, pour que personne ne la déplace sans
savoir. Vérifié après coup : 1646 → 1695 lignes, **aucune ligne existante
déplacée**, citations relues et intactes.

## Le rouge, d'abord

`src/lib/__tests__/sim5-x14-spiegel-vergessen.test.js`

- rouge : `evidence/ABW-X14-ACCOUNT-01/fix/rouge-o2.txt` — `TypeError:
  spiegelVergessen is not a function`, **6 échoués**. La fonction n'existait pas.
- vert : `evidence/ABW-X14-ACCOUNT-01/fix/vert-o2.txt` — **6/6**.

Le faux `localStorage` du banc **se décale pour de vrai** : son `key(i)` lit un
index vivant, comme le vrai. Le cas ③ pose cinq clefs `spiegel:` et cinq
`spiegelstand:` d'affilée ; une implémentation qui retirerait pendant sa boucle
n'en verrait qu'une sur deux et **échouerait ici**. La garde ne se contente pas de
décrire la leçon, elle la met à l'épreuve.

## Les contrôles

| contrôle | résultat |
|---|---|
| `sim5-x14-spiegel-vergessen.test.js` | **6/6** |
| `agenten-bau7-ausstand-verwerfen-und-papierkorb.test.js` et 6 voisins | **99/99** |
| `node scripts/v10/gardes/gate-sweep.mjs` | 673 portes, **4206 verts, 0 rouge** |
| `npx vitest run src/__tests__/gate-sweep` | **55/55** |

## Ce qui reste à faire, et par qui

**O1** : l'import et l'appel dans `src/AuthGate.jsx`, juste **après**
`supabase.auth.signOut` (l.939), là où vivent déjà les trois autres oublis —
**pas avant**, parce que `abmelden-nur-dieses-geraet.test.js` mesure une fenêtre
en caractères autour de l'armement du drapeau n°338 (683 sur 700, 17 de marge).

**La coordination** : faire atterrir les deux parts **ensemble**. Ma moitié est
inerte tant que personne ne l'appelle — elle n'enlève rien et ne casse rien, mais
elle ne ferme pas l'écart non plus.
