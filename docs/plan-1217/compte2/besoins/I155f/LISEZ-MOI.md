# I155f · BESOINS COMPTE 1 — signale-alle-1218 (quelle_veraltet) et banc-ankertabelle (skipped)

Tête : `reprise/pose-1218-n-essai` 4fc617b767. Paie : aucun fichier lohn* ouvert ni touché. Les deux patchs s'appliquent
(`git apply --check`) sur 4fc617b767 ; preuve = patch appliqué, banc fichier seul, --maxWorkers=1, UTC ET Europe/Berlin, puis retiré.

## 01 — `src/modules/signale1216/__tests__/signale-alle-1218.test.js` : 22/24 → 24/24
- **Rouge** : ② « 28 types rôle » (`expected 29 to be 28`) et « chaque porteur est relu » (`[ 'quelle_veraltet', null ]`).
- **Cause** : `quelle_veraltet` (C2-MAXALTER, concept 13.3, clé `concept:v2_maxalter_1219`) est entré dans `signalPlan.js` par
  0ee052d237 (fusion besoins-c2 af7f886ac3, patch C2-BESOINS 09 ; montage c2 7c62bc90a8). Adressé à `traeger`, sans ablauf
  (`ohneAblauf` : « das Alter einer Quelle ist kein Schritt im Katalog ») : 29ᵉ type « rôle », sans porteur du bureau dans
  `signaleAlle.js` BUERO_TRAEGER. Le type a lieu d'être (signal c2 listé dans c2-cles-2bis SIGNALE_C2) : il reçoit un porteur.
- **Propriétaire** : compte 1 (signale1216/** = zone interdite au compte 2). Origine du type : compte 2.
- **Correctif `01-quelle-veraltet-buero-traeger.patch`** :
  - `signaleAlle.js` : `quelle_veraltet: JEDES_BUERO` dans la règle ④ (« chacun pour lui-même, sans pas ») — c'est exactement ce
    que le banc ② calcule pour un type sans ablauf (`BUERO` sans `lohn`) ; chaque profil voit l'âge de SES sources (Eigentümer).
  - banc : 28 → 29 (preuve git ci-dessus) ; la carte « tout AN » de ③ porte aussi la clé propre `concept:v2_maxalter_1219`
    (comme `hotfix:signal_trous_1217` et `concept:v2_ausfuehrung_1218`) ; GF/master : la liste admise reçoit `quelle_veraltet`
    (④ = tout le bureau sauf Lohn) ; « types sous clé propre » : +2 assertions (absent sans la clé, présent avec).
  - Aucune assertion retirée. Lohn ne reçoit rien (JEDES_BUERO exclut lohn ; assertion ③ « lohn → [] » inchangée).
- **Preuve** : signale-alle-1218 24/24, signalPlan-1216 54/54, en UTC et en Berlin. (c2-cles-2bis : seul rouge = fiche
  ma-sicht-nur-ich-1219 déjà transmise à I156, sans lien.)
- **À décider par C1** : si GF/master ne doivent PAS voir `quelle_veraltet`, la règle ④ ne convient pas : il faut une entrée
  KOORD_ENTSCHEIDUNG (⑤) avec les profils propriétaires des sources, et le banc ② la lira par ce chemin.

## 02 — `src/__tests__/lauf4/banc-ankertabelle.test.js` : 1 passed | 1 skipped → 2 passed
- **Cause du saut** : `describe.skipIf(!AN)`, `AN = K2_ANKER === "1"` (BUGS-947 R1-3) : la table ÉCRIT `docs/AUTOPILOT/VT2609/LAUF-4/
  BANC-ANKER.json` et son RAPPORT dans l'arbre qu'elle mesure, donc elle ne partait jamais avec la suite.
- **Propriétaire** : LAUF 4 · K2 (auteur « Claude », ab068ab8de / c21a03a51d), pas COMPTE2 → patch.
- **Correctif `02-banc-ankertabelle-joue-toujours.patch`** : le banc JOUE toujours ; sans `K2_ANKER=1`, il écrit dans un
  dossier temporaire (`mkdtempSync(tmpdir())`), jamais dans l'arbre ; avec `K2_ANKER=1`, dans LAUF-4/ comme avant. Deux
  assertions ajoutées : la table écrite se relit égale ; l'emplacement suit le mode. Aucune assertion retirée, rien supprimé.
- **Preuve** : 2 passed, 0 skipped, en UTC et en Berlin (≈ 20 s par passe) ; `git status` propre après la passe (rien écrit
  sous docs/AUTOPILOT).
