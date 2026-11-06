# PREUVE-LENTEUR-2 — coord/lenteur d27525c96 → ce033e354 (tour 2)

Relecteur adverse, session session_016ocQJbdhZshvNt4tD5Soz8, 06.11.2026.
Tête relue : **ce033e354** (annoncée par le coordinateur ; 0afd9fee7 + LENTEUR-KIT-D2.md). La branche porte aussi `c951efb61` (5a, module pur non branché) : **non relu ici**.

## VERDICT : REJETÉ (ce033e354) — deux Majeurs. M-1 est fermé pour les lectures signalées, mais il en reste une variante ; le bundle régresse hors ligne.

## Identité
- `git diff d27525c96 0afd9fee7 | git patch-id --stable` = `5c71502f56d2…` (annoncé : conforme) ; jusqu'à `ce033e354` = `60420aa6a5a3…` (annoncé : conforme).
- `git merge-tree --write-tree` contre 0da52d588 et 78c7a3e0d : rc 0 pour les deux, aucun conflit.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- Portes au code nu : `liens.mjs --plan --controle` 0 ; `refus-motif-leer.mjs` 0. ESLint (fichiers touchés, App.jsx entier) 0. `vite build` réel 0 (via bundle-faul.mjs, borne d'assets comprise).

## Bancs (un fichier à la fois)
| Banc | base d27525c96 | tête ce033e354 |
|---|---|---|
| l1-ecrans-a-la-demande (18) | 14 rouges | 18/18 |
| l3b-lecture-tombee (7) | 6 rouges | 7/7 |
| lm-rejeu-recul (7) | module absent | 7/7 |
| l3-premier-tic-cible (6), l2 (6) | 6/6, 6/6 | 6/6, 6/6 |
| sonde T1 `sonde-lecture-tombee` | rouge (0da52d588 : vert) | **vert** |
| **sonde T2 `sondes/sonde-semaine-401.test.js`** | 0da52d588 : **vert** ; d27525c96 : rouge | **ROUGE** |

l3 a été modifié (`bekannt` donne une version aux BOOT_SCHLUESSEL, `gefallen: () => false`) : c'est une adaptation à la nouvelle règle, pas un affaiblissement, et l3b porte les cas tombés.

## Mutants du relecteur (sondes/mut-t2.sh)
Dans versionsTout.js, contre l3b et l3 :
- tués : X1 (`tombe` ignoré), X2 (relevé sans version ignoré), X3 (boucle BOOT retirée), X6 (`lesungGefallen` par défaut à false), X7 (version null prise pour connue) ;
- **X4 (`sitzungTotSchonGemeldet` retiré) : SURVIT** ;
- X5 (un `gefallen` qui lève est jugé sain) : survit (défensif).

Dans rejeuRecul.js, contre lm : R1 (file vide sans remise à zéro), R2 (pas de plafond), R3 (`schonUnterwegs` compté) et R4 (pas de dispersion) sont tués. R5 (`darf()` retiré d'OfflineLeiste) est tué.

## M-1 (T1) : fermé pour les lectures SIGNALÉES
Une lecture tombée qui passe par `sGet` appelle `leseFehlerMelden` (storage.js:491). Le registre ne se vide qu'à la relecture réussie de cette clé, `leseFehlerListe()` n'est donc pas vide, et le premier tic fait `alles()`. Le chemin groupé `sGetViele` retombe sur `einzeln` puis sur `sGet` : il est couvert lui aussi. La sonde T1 est verte.

### MAJEUR M-1bis — une lecture tombée sur **401** n'est pas signalée, et le signal de session morte s'efface
`src/lib/versionsTout.js:37` (`lesungGefallen`) s'appuie sur `sitzungTotSchonGemeldet()`, qui vaut `gemeldet`. Or :
- sur 401, `storage.js:491` appelle `sitzungTotMelden()` et **pas** `leseFehlerMelden` ;
- `gemeldet` repasse à false dès que le refresh « réussit » (`sitzung-tot.js:137`, `beendet === false`) ou que n'importe quelle lecture réussit (`sitzungWiederDa`, storage.js:468).

Au premier tic, `tombe` vaut donc false. Les clés tombées qui sont dans BOOT_SCHLUESSEL sont relues, mais **les semaines du plan (`plan:week:*`, lues au démarrage par `wochenLesen(fenster.sofort)`, App.jsx:1525) ne sont pas dans BOOT_SCHLUESSEL**.

**Scénario.** Une Dispo ouvre l'onglet le matin avec un jeton expiré pendant la nuit. La lecture groupée des semaines prend un 401 : on a `sitzungTotMelden`, puis `einzeln`, puis `sGet` en 401, et on obtient le **miroir d'hier** avec `versionen.delete`. Le refresh réussit et la session revit. Personne n'écrit la semaine. À T+2 min, le tic est ciblé et la semaine n'est pas relue jusqu'à T+32 min. Pendant ce temps, la Dispo voit et édite le plan d'hier, et `writeWeek` (chemin kv) repart sans version, donc **sans CAS** (storage.js:826). À la base 0da52d588, la fenêtre est de 2 min ; ici, elle est multipliée par 15.

**Preuve.** La sonde est verte sur 0da52d588 et rouge sur la tête. X4 survit dans l3b.

**Correctif simple.** Rendre le signal COLLANT. Par exemple, un compteur de lectures tombées depuis le chargement, posé dans le `catch` de `sGet` (storage.js:490-492) quelle que soit la cause, lu par `lesungGefallen`. Ou bien appeler aussi `leseFehlerMelden` sur 401. Ajouter X4 au banc.

### MAJEUR B-1 — les 14 écrans `faul` ne marchent plus hors ligne après un déploiement
`public/sw.js:88` ne précache que la coquille `KERN`. Les `/assets/*` n'entrent au cache qu'au premier fetch (cache d'abord, à l'exécution). Avant, ces 14 écrans étaient dans le chunk App, mis en cache dès le premier démarrage en ligne d'un build. Maintenant, chacun est un chunk haché à part, que rien ne précharge : aucun `X.vorladen()` ni `leerlaufNach` pour eux (seul `konditionenVorladen.js` le fait, pour un autre écran). Chaque déploiement change les hachages. Un écran pas encore ouvert EN LIGNE depuis le dernier déploiement échoue donc hors ligne : `faul` affiche le message d'erreur et attend `online` (FaulerBildschirm.jsx:77). Il n'y a pas de plantage (ce n'est pas le B-1 de H2-bis), mais l'écran est perdu hors ligne.

**Scénario.** Un Sakra est sur le chantier sans réseau, le matin qui suit un train. Il ouvre la saisie des heures de son équipe (`Zeiterfassung sicht="sakra"`, App.jsx:20809, dans MaPlan, chargé aussi par MaSchlank via `ladeApp`). Base : l'écran s'ouvre. Tête : « Laden fehlgeschlagen » jusqu'au retour du réseau. Mêmes cas : `DurchfuehrungBoard` (App.jsx:5768, terrain) et `FahrzeugProtokollSheet` (protocole véhicule, sur la route).

**Correctif simple.** Après le premier rendu, `leerlaufNach(() => [AssistentPanel, …, LagerAbgleich].forEach((F) => F.vorladen().catch(() => {})))`. Le chemin critique reste léger et le cache retrouve les 14 chunks. Il faut un banc qui exige le préchargement de chaque cible de l1. Vérifier aussi `MAX_ASSETS` (140) avec +14 fichiers par build.

### Bundle (point 1) : le reste est conforme
- Les 13 lignes sont des remplacements purs. Le diff montre 13 hunks −1/+1 aux lignes 160 203 214 225 252 294 367 438 519 520 527 531 597. Les autres imports des lignes 225, 294, 438, 531 et 597 sont intacts. App.jsx garde 22520 lignes.
- Chaque écran a son repli de chargement (Suspense, `LadeWache`) et sa barrière d'erreur : c'est `faul()` (FaulerBildschirm.jsx), comme pour les 51 écrans déjà `faul`.
- Démarrage : la Dispo démarre sur la `lage` (`startAnsicht`, roles.js:669), et `LageSchirm` reste statique. Le MA démarre sur `plan` (`MA_START_REITER`). `LageMitarbeiter` est l'onglet `heute`, à un tap : ce n'est pas un écran de démarrage. Les DROLE_START (koord, cockpit, gfcockpit, datencenter…) ne sont pas touchés.
- **Gain sur un build réel** (bundle-faul.mjs, Brotli q9) :
  - base d27525c96 : 7 chunks, 6 926 693 o bruts, **1 664 212 o br** ;
  - tête : 6 chunks, 6 555 604 o bruts, **1 572 956 o br** ;
  - soit **−91 256 o br (−5,5 %)**, conforme à l'annonce (1 664 450 → 1 572 524).

## Écritures sans CAS
- versionsTout : voir M-1bis (fenêtre ×15 dans ce cas).
- Le recul du rejeu ne touche pas au CAS. L'événement `online` envoie toujours tout de suite (storage.js:1604).

### Mineurs
- m-1 `src/lib/rejeuRecul.js:13` : si le serveur revient sans événement `online` (fin d'une panne 5xx, tunnel, `navigator.onLine` resté vrai), la file attend jusqu'à 5 min ±20 % au lieu de 10 s. La saisie arrive plus tard (CAS gardé : collision plutôt qu'écrasement). Le commentaire « l'événement online part tout de suite » est vrai par storage.js:1604, pas par OfflineLeiste (`auf` ne fait que compter).
- m-2 `src/lib/versionsTout.js:37` : une semaine servie depuis la copie de l'appareil en mode `tables` (`planAusGeraetMelden`, planung.js:900) n'est pas une « lecture tombée » pour `lesungGefallen`. Elle n'est donc pas relue au premier tic. La version KV est connue : c'est sans effet sur le CAS, mais l'écran est moins frais. On pourrait inclure `planAusGeraet().length` dans le signal.
- m-3 LENTEUR.md, section Point 6 : « Geste : coordinateur (konfig) ». Or le kit dit que `konfig` refuse `kvs:*`, et le geste est du SQL. À aligner.

## m-2, m-3, m-4 du T1 traités par documentation : SUFFISANT
- m-2 : le coût est chiffré (≈ 0,8 s, une fois par appareil, pour un non-MA) et le choix inverse aurait pénalisé 85 MA.
- m-3 : le commentaire dans versionsTout.js est juste (passe complète des 30 min).
- m-4 : LENTEUR.md dit maintenant interrupteur de BUILD et staging AN.

## Kit D2 (LENTEUR-KIT-D2.md) : SÛR et RÉVERSIBLE, une réserve
- **Client prod 0da52d588.** `einDokument.js:62/69` passe `r.quelle` tel quel (`spiegel` accepté) et lit `version` comme avant. Le chemin générique reste en kv, car `leseModusFuer` (kvTabellenLesen.js:24) vaut `kv` tant que `leseOffen("dokumente")` est faux (`sperre` non nul, kvLeseQuellen.js:45-46). Le client supporte donc `tables` : seule la porte serveur change.
- **Serveur** (migration 20261031021000:100-113). En tables, la porte n'agit que si `app_state_lesbar` (droit inchangé), `grund` nul et la ligne du miroir présente ; sinon elle relit le KV. Le chemin MA (`eigen`) n'est pas touché.
- **Écriture.** L'upsert fusionne (`coalesce(value,'{}') || excluded`) et garde les autres domaines (`kvs:dateien` = dual). Le retour `value - 'kvs:dokumente' - 'kvs:dokumente:seit'` est sûr, et la porte relit le KV dès l'écriture. Un `konfig` concurrent qui réécrirait `read_from` entier ne peut que faire retomber en kv, ce qui est le sens sûr.
- **Réserve (Mineur m-4).** En tables, la porte rend la fiche du MIROIR avec la version du KV. Si le miroir divergeait sans ligne `kv_spiegel_fehler`, l'écran montrerait une fiche périmée sous une version à jour. Le contrôle APRÈS ne mesure que `abweichungen_1h`, qui n'est plus alimenté en tables, comme le kit le dit. Ajouter au §3 la requête `d2_parite_comptes` rejouée à +1 h et à +24 h, avec arrêt et retour si `contenu_different > 0`.

## Fichiers de preuve
`sondes/sonde-semaine-401.test.js` (à copier dans `src/__tests__/sondes/`) et `sondes/mut-t2.sh`.
