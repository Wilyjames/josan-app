# RAPPORT — M2.express-flotte · candidat d'express HOTFIX-FLOTTE (11.11.2026)

**ÉTAT : PRÊT — mis à jour 14:15Z après la fonte de l'express 31f.** Tête de code `dbe6eac124` (+ ce RAPPORT). Version précédente : `948f476a70` (13:58Z). App.jsx 22520 · styles.js 21440 · roles.js 1901.

Branche : `m2/express-flotte-1111`. Base : `origin/coord/train-ecrans-5 @eadc4e6a19` (express 31d, la prod ; vérifiée par ls-remote à 13:05Z).
Mandat : bus `20261111T125606Z-M2-A-wdxx`. Spec : `…f520`, compléments `…eeih`, `…o6ki` ; retour d'A `…ssyf` ; répartition `…9kz3`.
**Rien n'est posé, rien n'est déployé.** Prod et staging restent à A. Pas de PR.

## 1. Les wagons, dans l'ordre de fonte (merge seulement, aucun rebase)

| # | wagon | tête | commit de fonte | note |
|---|---|---|---|---|
| 1 | `a/hotfix-flotte-ort-1111` | `f103ef37e9` | `0e8081dee9` | `src/lib/baustellenOrt.js` (fonction centrale) + banc |
| 2 | `a/hotfix-flotte-rechte-1111` | `ca89046c48` | `c9e0763d65` | `sonder.plan_mit_auto` (rechteKatalog) + **migration 20261111400500 (NON posée)** |
| 3 | `a/hotfix-flotte-app-1111` | `526acc9920` | `5466b735c6` | App.jsx:7566, défaut plan_mit_auto (ligne remplacée) |
| 4 | `a/rev-fuhrpark-1111` (F-BEDARF n°3, M1.c-flotte) | `e19f7c5e2a` (= `85b4544f4b` + RAPPORT) | `e945d6c089` | conflit manifeste résolu (union 308000 + 400500). Retrait du 31 (`ee95dc3f40`) déjà reverté DANS le wagon (`77561617f5`). Contrôle : `git diff origin/a/rev-fuhrpark-1111 HEAD -- src/modules/fuhrpark` = **vide** → travail entier. Porte aussi MIG **308000** (non posée), P023-D1/S-FLOTTE-03c, P039-1/2. |
| 5 | `m1/c-kraft-1111` (K-PROGNOSE corrigé, RENDU `…yci1`) | `7b205162c8` | (merge du 13:07Z) | fiches kontrollen + classes CSS + baustellenOrt. **Tête entière** (décision M2), voir §5. |
| 6 | `a/rev-unterkunft-1111` (r28 + HOTFIX Unterkunft) | `e8a8601476` | `7dd8d5828f` (Reapply) + `055a3ed3b2` | **Piège du revert** : `git revert d57540dc9a` (le retrait du 31) PUIS merge de la tête. Manifeste : on garde celui du train + `ausstehend["20261111305000"]` (repris du wagon). Contrôle : `git diff origin/a/rev-unterkunft-1111 HEAD -- src/modules/unterkunft src/__tests__/mod-unterkunft-1111 <305000>` = 1 banc diffère (r3638-tempo-archiv, version du train, plus récente). Porte MIG **305000** (non posée). |
| 7 | `m1/c-material-1111` | fondu `e8b184d942`, **ramené à `67a0229f89`** (tête nommée par A) | `6ee6e33119` + revert `315651c3d6` | wagon 4 (deux majeures d'argent corrigées, sans migration). **`bb8532a06d` (vue des montants de la Kaution) laissé hors express par revert, à trancher par A (train 32)** — décision M2 13:38Z : il change qui voit des montants, sans interrupteur AUS. Les 2 commits de rapport restent. Le récapitulatif semaine n'était PAS sur la branche → écrit ici (§3). |
| 8 | `m2/team-express-1111` | `813177ecf8` | `13fc234891` | faute 12 Team (kommRahmen.css + banc h9) |
| 9 | `origin/coord/train-ecrans-5` (express 31e, EN PROD) | `341b2c658d` | `59d8202837` | HOTFIX Tank (ma-b3.css +2, 1 banc, artefacts) — merge propre |
| 10 | express 31f (EN PROD, HOTFIX Tankbeleg) | `391e5d4592` | `87bd861085` + `dbe6eac124` | conflit dans `MeineAnfragen.jsx` avec c-kraft : on garde la porte de c-kraft `{tuer && …}` (`belegTuerOffen`, banc lot2 K1 la cite mot pour mot), qui couvre déjà le cas de 31f (Schicht à venir, argent parti) : les cas du banc `beleg-vor-der-schicht` passent avec `belegTuerOffen` (vérifié par un banc temporaire, retiré). `belegEinreichbar` reste dans `logic.js` et `tankBeleg.js` (téléphone). Le train 32a @c18767b15b (migrations) n'est PAS fondu : seul 31f était demandé. |

Commits propres à cette branche : `bce655b2ee` (part App.jsx), `c09f34ae9c` (récap Material), recalage des fiches kontrollen (§4), `315651c3d6` (revert bb8532a06d).
A est revenu à 13:22Z (bus …g0rp) et laisse le candidat à M2.express-flotte ; têtes figées par A.chef-lib (…6b75) : ort `f103ef37e9`, rechte `ca89046c48`, app `526acc9920` — ce sont celles fondues.

## 2. La part App.jsx (terrain d'A.hotfix-bureau, portée PROVISOIREMENT)
Lignes **remplacées**, aucune insertion. Comptes après chaque patch et à la tête : **App.jsx 22520 · styles.js 21440 · roles.js 1901**.
- **Treffpunkt** réservé à unterkunft + kraftstoff (+ master/chefin), derrière l'interrupteur **AUS** `read_from["plan:treffpunkt_nur_uk_kraft"]` :
  `src/lib/treffpunktRecht.js` (neuf) ; App.jsx l.169 (import), l.9305 (porte `setDay` : `tp` refusé sans droit), l.10717 (champ `readOnly` + titre).
  AUS = comportement d'aujourd'hui pour tout profil. Fiche `docs/schalter/plan-treffpunkt-nur-uk-kraft.md` ; banc `src/__tests__/hotfix-flotte-1111/treffpunkt-schalter.test.js` (AUS/AN, 9).
  **Limites dites dans la fiche** : pas de porte serveur (le serveur accepte encore `tp` de tout écrivain du plan) ; unterkunft/kraftstoff n'écrivent pas le plan aujourd'hui → à prouver sur staging avant de basculer.
  La copie du Treffpunkt dans les nouvelles Schichten (~l.12005) n'est pas touchée : c'est une reprise de la valeur du Kasten, pas une saisie.
- **Adresse du chantier = Treffpunkt résolu** : le seul calcul de distance d'App.jsx est `FuelSec` (Kraftstoff, distance automatique). l.98 (imports `baustellenOrt`, `adresseAusPunkt`, `kurzLinkPunkt`), l.12433 (`zielVon` : `baustellenOrt` du jour → adresse si `quelle==="treffpunkt"`, sinon l'adresse de base comme hier), l.12436/12442 (le calcul attend `zielVon`). Pas touché : `naeheVon` (l.7851, heuristique PLZ synchrone de la planification, sans réseau) — à basculer plus tard sur un cache de Treffpunkt résolus.
- **FAUTE M1.c-flotte** (`…nepe`) : l.5557 `<FuhrparkWaechter data={data}/>` (la cloche Fahrzeugbedarf reste éteinte tant que `fuhrpark:bedarf_glocke` n'est pas « an »).
- **FAUTE M1.c-material** (`…un5d`) : `stammdaten={data.stammdaten}` sur `<MaterialModulKopf>` l.15613 et `<MaterialMiete>` l.15640.

## 3. Récapitulatif de la semaine Material (complément 2, point 4)
`src/modules/material/wochenRueckblick.js` (pur) + `components/MaterialWochenRueckblick.jsx` (classes existantes seulement), affiché dans l'onglet **Buchhaltung** de Mietmaterial :
par Baustelle et par semaine (lundi–dimanche, navigation ‹ / ›) : sorti, rendu, manquant (sorti non rendu dans la semaine + perdu/endommagé), loué (Menge) et coût de la semaine (`grundKosten` ; forfait et frais annexes la semaine du début ; Kaution hors coût) ; semaine suivante = lignes Material du Wochenplan. Montants seulement sous `mieteGeldSicht`. Lecture seule. Banc `src/modules/material/__tests__/hotfix-flotte-wochen-rueckblick.test.js` (6).

## 4. Preuve sur la tête finale (codes nus)
Tête de preuve : `948f476a70` (le commit de ce RAPPORT ne touche que ce fichier). Toutes les commandes en `TZ=Europe/Berlin`, `BANK_TMP` neuf et court à chaque tranche.

| étape | code |
|---|---|
| `npm run build` | 0 |
| porte 1 `liens.mjs --plan --controle` | 0 (après la chaîne : gate-sweep → kontrollen → liens → liens --plan) |
| porte 2 `refus-motif-leer.mjs` | 0 |
| `ERZEUGEN=1 vitest gate-sweep` | 0 (40/40) |
| `node scripts/v10/lauf4/kontrollen.mjs` | 0 — 3772 gestes / 16 jours, 0 faute de schéma |
| `node scripts/db-manifest.mjs vergleich` | 0 (0 écart ; 305000, 308000, 400500 « seulement dans pglite ») |
| m02-manifest-rekonstruktion-pglite + design.klassen-existieren | 0 — 5/5 |
| lauf4 (12 bancs du train) + gate-sweep + design + m02 + hotfix-flotte-1111 + hotfix-flotte-ort | 0 — 23 fichiers, 246 tests (après chaîne ; les 4 bancs d'artefacts relus après régénération) |
| fuhrpark + rev-/mod-fuhrpark-1111 + w2/fuehrerschein-setzen-pglite + w4 + kraftstoff + parcours-033-1111 | 0 — 351 fichiers, 4100 tests (+1 expected fail) |
| unterkunft + mod-unterkunft-1111 + material + notifications + bugs947/l13 + hotfix-team-css + dispoteam/komm + src/lib/__tests__ | 838 fichiers, 9097 verts, 1 rouge (lot522, motif `<FuhrparkWaechter/>` mot pour mot) → banc élargi à `data={data}`, 12/12 |
| lecteurs : tous les bancs qui citent les lignes touchées + 160 lecteurs d'App.jsx tirés + 60 lecteurs de styles.js | 251 fichiers : 248 verts, 3 rouges → corrigés (`0dc2e5d831`), rejoués : 0 |
| rejeu final fuhrpark + 249 + lot522 sur la tête | 0 — 107 fichiers, 1228 tests (fuhrpark entier + rev-/mod-fuhrpark + 249 + lot522 + audit-schirm-rendu) ; befaehigungen ⑥ et 249 : 38/38 |

**Rejeu après la fonte de 31f, sur `dbe6eac124`** : build 0 ; portes 0 / 0 ; gate-sweep 0 ; kontrollen 0 (3772 gestes) ; vergleich 0 (mêmes trois migrations à poser) ; m02 + design.klassen + lauf4/kontrollen 0 (15/15) ; kraftstoff + maB3 + tous les bancs qui citent MeineAnfragen / tankBeleg / belegEinreichbar : 0 — 192 fichiers, 1727 tests.

**Corrections faites pendant la preuve (à relire par A) :**
- `kontrollen.mjs` : numéros de ligne des fiches recalés (carte base → tête, mécanique) — `kraftstoff/repository.js` décalé par c-kraft (195 citations), `unterkunft/repository.js` par r28 (177 + 5). `lauf4/kontrollen.test` ⑦ était rouge, il est vert. Les deux fiches neuves de c-kraft (`wochenBegruendungSpeichern`, `ausgabeKlassieren`) sont présentes (grep : 2).
- App.jsx l.9305 : la garde du mois clos reste mot pour mot (`agenten-bau7` ①), la garde Treffpunkt suit.
- `FuhrparkBereich.jsx` (wagon c-flotte, P069-02) : la clause 249 voyait deux saisies « crier » ; les champs en cours d'édition écrivent par `setEditRoh`, la porte du refus garde son nom `setEdit` et le setter local de l'écran ADAC devient `setAdacEdit`. Même comportement.
- `MaterialWochenRueckblick` peint « Wird geladen … » au lieu de `null` (`audit-schirm-rendu` ⑨).
- banc `lot522-notify-form-und-refus` : motif élargi à `<FuhrparkWaechter data={data}/>`.

Artefacts fabriqués (gate-sweep.json, *.kontrolle.json, LAUF-4/*.json) **non committés** : la chaîne du train les refait.

## 5. Hors hotfix, portés par le wagon c-kraft (décision M2 : tête entière, pas de cherry-pick ; A décide à 14:20 s'il les garde)
- `94c99bc25a` Wagon 32 · P053-4 (lohnabzug relit la liste après un refus)
- `23228ce64e` Wagon 32 · V-12 / V-13 (départ pré-rempli via adresseGenau)
- `050d79eaf9` Wagon 32 · F22b (eslint kraftstoff 1 → 0)
- `8c8b1fa9f5` Wagon 32 · S-FLOTTE-10b (heure du téléphone, interrupteur `kraftstoff:server_eingang`)
- `9864803c48` Wagon 32 (2) · P033-F3/F4/F6
- `dd4a5047d4` Wagon 32 (3) · P063-F5 (hors ligne)
- `e5867bb3f3` Wagon 32 (4) · décision n° 15 (Anforderung « Tankbeleg senden »)
- plus anciens, même branche : `70847ab99a` lot 1 (P053-1, P033-F5), `fb8943d069` lot 2, `93a5980c83` WIP lot 3
- rapports : `f8c82aa8af`, `8ff4cc6d4a`

## 6. Interrupteurs (tous AUS dans ce candidat ; personne n'a basculé)
| interrupteur | porteur | effet sous « an » |
|---|---|---|
| `plan:treffpunkt_nur_uk_kraft` | ici (App.jsx) | Treffpunkt écrit seulement par master/chefin/unterkunft/kraftstoff — **bascule : le propriétaire** |
| `fuhrpark:bedarf_glocke` | F-BEDARF | cloche « <MA> braucht ein Fahrzeug » (dispo:fuhrpark + chefin) |
| `kraftstoff:anforderung_schliessen` | c-kraft (wagon 32) | — voir RAPPORT c-kraft |
| `kraftstoff:geld_einsatzleitung_maske` | c-kraft | — voir RAPPORT c-kraft |
| `kraftstoff:server_eingang` | c-kraft (S-FLOTTE-10b) | — voir RAPPORT c-kraft |

## 7. Ce qui manque (dit, pas deviné)
- Porte SERVEUR du Treffpunkt (SQL neuf, numéro à demander à M2/A) ; preuve staging que unterkunft/kraftstoff peuvent écrire `tp`.
- `naeheVon` (proximité PLZ du planificateur) lit encore l'adresse de base.
- Unterkunft (r28) : texte de cloche avec KW et noms = migration à venir (RAPPORT r28 l.9).
- Buchhaltung Unterkunft / Kraftstoff / récap Fuhrpark : ce que les wagons portent, rien de plus.

**Note de M2 pour A (13:18Z)** : K-PROGNOSE (c-kraft) stocke la Begründung par semaine dans `state:fuelreq`. La migration **422100** (s-flotte, HORS du 32, absente de ce candidat) en change la spec : elle ne doit pas partir avant d'avoir été alignée sur ce stockage.
Têtes plus neuves de c-kraft / c-flotte après la fonte : NON prises (consigne M2 13:21Z) ; voir §10.

## 8. Migrations de l'express — « ausstehend », A pose staging puis prod — aucune posée ici
- **20261111400500** (plan_mit_auto pour les planificateurs, wagon rechte)
- **20261111308000** (Führerschein pflegen, porté par F-BEDARF / rev-fuhrpark)
- **20261111305000** (r28, `_uk_bedarf_soll` sans doublon, porté par rev-unterkunft)

Manifeste `vergleich` = 0 écart ; « seulement dans pglite » : **20261111305000** (r28, `_uk_bedarf_soll`), **20261111308000** (Führerschein pflegen, F-BEDARF), **20261111400500** (plan_mit_auto planificateurs) — toutes trois en `ausstehend` dans `supabase/baseline/manifest-abweichungen.json`. (20261105030100 figurait déjà dans la liste avant ce candidat.)

## 9. Gestes d'A à 14:20Z
1. Lire ce RAPPORT et le bus (`…wdxx` et la réponse INFO de M2.express-flotte).
2. Décider des commits « hors hotfix » de c-kraft (§5).
3. Poser 400500, 308000 et 305000 sur staging ; relancer m02 / vergleich ; puis prod. Relire le manifeste de prod.
4. Monter l'express depuis `m2/express-flotte-1111` (chaîne du train : artefacts refabriqués), deploy.
5. Ne basculer aucun interrupteur sans le mot de le propriétaire (Treffpunkt : après preuve staging).
