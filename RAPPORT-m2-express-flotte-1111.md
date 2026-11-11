# RAPPORT — M2.express-flotte · candidat d'express HOTFIX-FLOTTE (11.11.2026)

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
| 7 | `m1/c-material-1111` | `e8b184d942` | `6ee6e33119` | wagon 4 de c-material (Kaution, revues) — le récapitulatif semaine n'y était PAS (vérifié sur la branche et son RAPPORT) → écrit ici (§3). |
| 8 | `m2/team-express-1111` | `813177ecf8` | `13fc234891` | faute 12 Team (kommRahmen.css + banc h9) |

Commits propres à cette branche : `bce655b2ee` (part App.jsx), `c09f34ae9c` (récap Material).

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
CODES_PREUVE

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
| `plan:treffpunkt_nur_uk_kraft` | ici (App.jsx) | Treffpunkt écrit seulement par master/chefin/unterkunft/kraftstoff — **bascule : Wilfrid** |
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

## 8. Migrations à poser (A seul, staging puis prod) — aucune posée ici
Manifeste `vergleich` = 0 écart ; « seulement dans pglite » : **20261111305000** (r28, `_uk_bedarf_soll`), **20261111308000** (Führerschein pflegen, F-BEDARF), **20261111400500** (plan_mit_auto planificateurs) — toutes trois en `ausstehend` dans `supabase/baseline/manifest-abweichungen.json`. (20261105030100 figurait déjà dans la liste avant ce candidat.)

## 9. Gestes d'A à 14:20Z
1. Lire ce RAPPORT et le bus (`…wdxx` et la réponse INFO de M2.express-flotte).
2. Décider des commits « hors hotfix » de c-kraft (§5).
3. Poser 305000, 308000, 400500 sur staging ; relancer m02 / vergleich ; puis prod. Relire le manifeste de prod.
4. Monter l'express depuis `m2/express-flotte-1111` (chaîne du train : artefacts refabriqués), deploy.
5. Ne basculer aucun interrupteur sans le mot de Wilfrid (Treffpunkt : après preuve staging).
