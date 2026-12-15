# AUTO-VERW · PASSATION (15.12.2026)

Domaine : Verwaltung & Konformität + alarme Sicherheitsrisiko → GF. Coordinatrice : DOK. Base de départ : prod dfa3a8d662.
Données inventées partout, aucun secret, aucun nom réel.

## a. Branche
**`z1/auto-verw-1214` @ 2f2d810860** (après ce fichier : voir le commit qui l'ajoute).
La POSE 3 de DOK prend **4b8aea2071**. 2f2d810860 n'ajoute que `travail/AUTO-VERW/konto-ohne-akte-1214.patch`.
Commits signés `Z1 / z1@bus` (consigne de mission) : GitHub les marque « Unverified ».
État détaillé, historique : bus `coord/bus-1111`, `travail/AUTO-VERW/ETAT-1214.md` (section PASSATION en tête) et `DOUBLONS-1214.md`.

## b. Le passé — journal
| sha | quoi | clé | bancs | posé ? |
|---|---|---|---|---|
| 3b7a018cd6 | lot 1 : migration 180000 (garde du domaine + `verw_sicherheitsrisiko_melden` : fait rouge + cloche kritisch à la GF, plafond 3/jour) ; 180100 brouillon NK | `autopilot:verwaltung_1214` (renommée) | banc verw 1214 UTC + Berlin | POSE 3 (via 4b8aea2071) |
| b031406941 | lot 2 : 180200 (document qui expire → demande au MA), écarts m02 | idem | 7/7, tour 216 fichiers | remplacé (voir 707153635e) |
| 707153635e | décision DOK (doublons) : ticks propres de 180100/180200 RETIRÉS, calcul gardé : `verw_nk_offene_schritte`, `verw_dokument_anfordern_soll` (lecture seule) | — | pglite nk/dok réécrits | POSE 3 |
| e26e535e6f + 2f2cfc7dca | fusion AUTO 397eb216fa ; clé renommée **`autopilot:verw_1214`**, garde par `autopilot_darf('verw', n)` + lecture littérale redondante (garde-fou T12) | `autopilot:verw_1214` (+ maîtresse `zwilling:autopilot_1214`) | T12 vert | POSE 3 |
| 7d0449d169 | voie A (décision DOK) : `dokumentAnfordernAuto.js`, niveau ≥ 4 → vrai geste `vw.dokumentAnfordern` (akteur automatisch, 1×/MA|doc/session) ; branché sur la ligne 239 existante de VerwaltungBereich.jsx | idem | 4/4 UTC + Berlin | POSE 3 |
| a4643825b4 + 645949ca2e | fusion AUTO d0c94adc9e (120700 lit 180100) ; chargement local des niveaux retiré (un seul chargement, chez AUTO) | — | m02 0 écart, build vert | POSE 3 |
| 3ba9dbe716 | fichenIndex régénéré (fiches verw + autopilot) | — | f2b 16/16 | POSE 3 |
| 4b8aea2071 | g6-inverse-gardes : 180000/180100/180200 dans SANS_AUCH (ligne 70 existante) | — | 10/10 ; delta 405 fichiers UTC ∥ Berlin | **tête de la POSE 3** |
| 2f2d810860 | **#253 « Konto ohne Personalakte » en PATCH** (fichier seulement) | `concept:konto_ohne_akte_1214` | rouge sur prod, 4/4 UTC + Berlin ; delta 598 : aucun rouge dû ; build vert | **JAMAIS posé** |

Hors code : audit B § 9–11 (114 lignes jugées), quart 2/4 sur adf47bcb08 (32 fichiers rouges rejugés seuls : 28 charge, 4 préexistants, 0 vrai rouge), contrôle des doublons.

**Pièges rencontrés**
- Garde-fous des bancs : `.drole =` interdit (passer par `zwilling_profil_konten`) ; ne pas nommer `team-anforderung-auto-erinnern` ; T12 ne voit pas une clé concaténée (écrire la lecture `value ->> 'clé'` en clair) ; fichenIndex à régénérer après toute fiche ; g6 bâtit un monde SANS les migrations d'AUTO → toute migration qui appelle `autopilot_darf` va dans SANS_AUCH.
- Lignes épinglées : compléter les lignes existantes (vertretung l.197, ziele.js 25/54/225, laden.js 13/126/138…), jamais derrière un `//`.
- Bancs sous charge : netz-t14 « < 1 s », t45-adac, n1-balayage, kontrast-kopfzeile, banc-spielen rougissent en parallèle et passent seuls → toujours rejouer seul ET sur la prod avant de conclure.
- Rouge de combinaison : autopilot-1214-nk-netz ② supposait 180100 absente (corrigé par AUTO, 6def99d657).
- Un patch envoyé par message est abîmé (entités HTML) → passer par un fichier commité.
- Fusionner la prod dans la branche après la POSE 3 donne 5 conflits sur des fichiers de FUSION (NetzCockpit, ETAT-CIBLE, vertretung, fichenIndex, manifeste) : ne pas les résoudre soi-même.
- Retours de la propriétaire relayés par DOK : Projekte ne fait rien seul ; destinataires = profils de l'app ; paie intouchable ; tout doit être mesuré (jamais « erreicht » sans source).

## c. Où je me suis arrêté — rejouer #253
#253 livré en patch, non posé. Sur la prod du moment :
```bash
git fetch origin z1/auto-verw-1214 && git show origin/z1/auto-verw-1214:travail/AUTO-VERW/konto-ohne-akte-1214.patch > /tmp/k.patch
sha256sum /tmp/k.patch   # attendu d68bbf44c7250725a0e1a10a7c46d36bcfed4b218bf948557ee8acf9971dd896
git checkout -b dok/konto-akte-1214 <prod>   # testé propre sur 4bc171abc4 → arbre ff37538064996320c147dc1fb250dfe19a0025a8
git am /tmp/k.patch
node scripts/zwilling-fichen-index.mjs        # fichenIndex (sur 4bc171abc4 : sha256 cbce4cec…f64c)
node scripts/konto-akte-1214/captures.mjs      # 16 relevés docs/releves/konto-ohne-akte-1214/
```
Ce que fait #253 (AUS = prod à l'octet, aucune migration) : clé AN, master:konto_akte et verwaltung:stammdaten comptent
`kontenPruefung().verwaist` (règle unique de l'app) en plus de leurs règles ; lecture admin-accounts « list » + app:stammdaten
pour master/chefin/verwaltung ; un fait = l'id du compte seul. Fiche `docs/schalter/concept-konto-ohne-akte-1214.md`.

## d. Ce qui reste
- Poser #253 (DOK) et vérifier l'empreinte.
- Vérifier que la POSE 3 est en prod (180000/180100/180200, voie A) ; allumer les clés reste à la propriétaire/Z1, jamais ici.
- Domaine : carte « Heute automatisch erledigt: n » (règle 4 d'AUTO-SYSTEME) non faite ; ligne #13 de l'inventaire.
- Rouges B pris ailleurs : audit-knopf (AblaeufeNeu → AUTO-LN), lookbehind hotfixTexte1214 (HF-TEXTE, en pose).

## e. Tester vite
- Bancs du domaine (UTC puis Berlin, en parallèle, TMPDIR séparés) :
  `TZ=UTC npx vitest run src/modules/verwaltung/__tests__/autopilot-verw* src/modules/verwaltung/__tests__/konto-ohne-akte-1214.test.js src/modules/zwillingRegler/leitstand/__tests__/f2b-leitstand-1213.test.jsx src/lib/zwilling/__tests__/g6-inverse-gardes-1204-pglite.test.js --maxWorkers=2`
- Base reconstruite : `npm run test:db:rekonstruktion` (0 écart attendu).
- Build sans prod : `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_banc_ohne_prod npm run build`.
- Règle DOK : delta seulement, jamais la suite entière ; un rouge se rejoue seul, sur la tête ET sur la prod.
