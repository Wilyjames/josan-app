# Volets 1-2 — Centraliser, et les six accès (ordre 22.10, 15 h 05)

## Volet 1 — UNE source de vérité, tous les lecteurs branchés

**Constat de l'inventaire** (concept §1-2) : le système central EXISTE —
`state:ist` + `state:zeitbefunde`, lus par `befundKarte().istFuer` et tranchés
par `istEinsatz`. L'éclatement était chez les LECTEURS :

- la **paie** lisait déjà par la carte (App.jsx:2499) ;
- le **compte Mitarbeiter** s'y est branché au volet 3 (`spiegelFuer`) ;
- le **LN** ne recevait que le magasin brut `ist` : `lnwVorbereiten`
  ignorait la carte, donc le décompte du Lohn-Manager (update 16 : « le
  décompte commande … la feuille LNW … par construction », leser.js)
  n'atteignait JAMAIS le Leistungsnachweis — c'est CE trou que ce volet ferme.

**Le fix** (rouge d'abord) : `befund` traverse `lnwVorbereiten` →
`lnwEntwurf` → `lnwZeilen` (lib/lnw.js, non cité — inserts commentés) jusqu'à
`lnwZeile`, qui le consommait déjà (Z3) sans jamais le recevoir ; et la chaîne
d'écran `LnManagementView` (1244, même-ligne) → `LnwTab` → `LnwVorbereitung`
→ moteur. Les trois fichiers cités par LAUF-4 sont à hunks 1:1 (mêmes lignes).
`null` = pas de carte : le chemin d'hier (magasin brut `ist`) tient, nommé par
`karteOder` — le banc ③ le fige à l'octet de comportement près.

- Banc : `src/modules/ln/__tests__/sim5-istzeiten-lnw-ueber-die-karte.test.js`
  (3) — ① relevé « ok » écrit PAR LA PORTE atteint la feuille via `befund`
  seul (heures réelles, plus de marque « geplant ») ; ② un décompte atteint
  la feuille (la ligne n'est plus « geplant » ; ses bornes restent celles de
  la proposition : un décompte porte des minutes, pas une plage) ; ③ le
  chemin d'hier ne bouge pas.
- `evidence/FEATURE-ISTZEITEN/volet1-lnw-karte/fix/rouge.txt` (①② rouges,
  ③ témoin vert) puis `vert.txt`.
- **[décision]** Les lectures brutes `ist[e.id]` restantes (concept §1.3)
  restent tolérées par la transition `ALTE_LESER` : les débrancher une à une
  est un chantier Z4, pas le plus petit fix cohérent de cet ordre.

## Volet 2 — les six accès, par les rôles existants

Le mot de le propriétaire : LN-Manager, Lohnmanager, Einsatzleiter, Geschäftsführung,
Teamleiter, Administrator lisent et corrigent — via roles.js/torWache,
« jamais une seconde liste ».

**Constat** : la matrice `SCHREIB_BEREICHE.zeitbefund` (roles.js:1137) nommait
DÉJÀ exactement les six (`master`, `chefin`, `einsatzleiter`, `teamleiter`,
`lohn`, `lnb`). Aucun droit nouveau n'est créé — le volet était satisfait ;
le banc le FIGE pour qu'il ne se défasse pas (pas de rouge possible sur un
ordre déjà tenu : le rouge de ce volet, c'est le banc absent).

- Banc : `src/modules/zeitbefund/__tests__/sim5-istzeiten-zugang-sechs-
  profile.test.js` (4) — ① chacun des six écrit par la porte (mesuré par
  l'effet au magasin) ; ② `fuhrpark` refusé avec son motif, rien d'écrit ;
  ③ la matrice nomme EXACTEMENT les six ; ④ chacun atteint un écran
  Zeiterfassung par ses vues existantes (`DISPO_ALLOW` : durchfuehrung, ou
  ln qui monte Zeiterfassung pour le LN-Manager).
- `evidence/FEATURE-ISTZEITEN/volet2-zugang/fix/vert.txt`.

## Bancs voisins

Suite ln complète : 63 fichiers / 992 tests verts (aucune mise à jour
nécessaire — le chemin d'hier est inchangé). `bugs947/l03/S070-4-S070-5` (9)
vert. Lint à zéro.
