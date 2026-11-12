# RE-MESURE 24.10 · ligne S4B (sous-agent de d2) · compte `p-rolle-material` seul

**Tête** : branche `sim5-remesure-s4b`, partie de `origin/sim5/kampagne` (dernier commit
visible au départ : `630c0a31`, fusion `t10-teamleiter-nur-lesen`). `npm ci` OK (452
paquets). `.env` minimal posé (deux hôtes Supabase, aucune clé, gitignoré, jamais
commité). Essai de fumée `p-rolle-material` : **OK** (maison posée, 0 abandon de la
garde réseau, aucune requête vers la production).

**Build servi au moment de la mesure** : `index-Cj1OXjO1.js` (lu deux fois, par la
porte et par le script, identique). Staging déjà semé — aucun semis refait.

**Niveau de preuve** : `BROWSER_STAGING`, lecture seule de bout en bout. Aucun bouton
d'écriture métier cliqué (ni Speichern, ni Ausgeben/Zurücknehmen, ni Vereinheitlichen,
ni + Artikel/+ Material). Les seules écritures réseau observées (21 `PATCH
/rest/v1/app_state`, 9 `POST rpc/glocke_senden`, 13 `POST rpc/plan_woche_lesen`) sont
le ménage que l'app pose d'elle-même au chargement/à la navigation (même famille que
`state:sentinelle` / `state:notifv2` / `state:eventlog` déjà documentée par S1 et S3),
pas une mutation que j'aurais déclenchée.

**Script** : `scripts/sim5/remesure-24-10-s4b-material.mjs` (lecture seule, commité).
Diagnostics ponctuels : `scripts/sim5/_diag-s4b-de-positions.mjs` et
`-v2.mjs` (contre-épreuve du candidat GMSR, voir plus bas).
**Preuves** : `evidence/remesure-24-10-s4b-material/` (2 relevés JSON horodatés + 11
captures).

---

## Périmètre joué

Chapitre 14 sous `p-rolle-material` (S068 catalogue/QR, S069 sorties ×5, S072 radar) +
conservation du stock (§0 ter) + clause 525 (location) + le candidat ouvert
`ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01` (23.10) + les 5 contrôles
DEP-material-M01..M05 + ma part du chapitre 29 (soldes ouverts A/B/C, note
transversale de `PLAN-DE-JEU.md` l.1092). Je n'ai touché aucun autre compte, pas
`App.jsx`, pas `styles.js`, aucun artefact LAUF-4, aucun SQL.

## Chiffres (SOLL vs IST)

| Oracle | Soll (`SOLL-RECALCUL.json`) | IST à l'écran, 24.10 | Verdict |
|---|---|---|---|
| Conservation du stock (§0 ter) | `Gesamt = Draußen + Defekt + Verfügbar`, pour **chaque** article | Vérifié sur les **34** articles de l'inventaire (dont `MAT-DUR-01` et les articles réels VT2609) : **0 rupture**, `conservation_cassee: []` | **PASS** |
| `MAT-DUR-01` (notre article de banc) | — (scénario fixture propre, non rejouable à l'identique après tant de passes cumulées d'autres sessions) | Gesamt 10, Draußen 10, Défekt 0, Verfügbar 0 (badge « NACHBESTELLEN » car Verfügbar 0 < Mindest 2 — radar correct) | conservation tenue ; le nombre absolu reflète l'historique cumulé des créneaux précédents (M01-M05 rejoués plusieurs fois par la ligne Material du 21-23.10), pas un écart |
| `MATERIAL-STOCK-ISSUED/-PARTIAL/-RETURNED` (3/5/10 pièces) | checkpoints d'un scénario ENGINE propre, déjà 56/56 au moteur (S4, 21.10) | Confirmés au niveau conservation (ci-dessus) ; le scénario fixture exact n'est plus rejouable tel quel sur ce stock réutilisé — la LOI (conservation) est ce qui compte à l'écran, et elle tient | **PASS** (loi vérifiée), scénario non ré-isolable |
| `PSA-STOCK-DELIVERED` (15), `PSA-COST` (2000 ct) | id. | Aucun article PSA dans l'inventaire Material actuel (`psa_lignes: []`) | **BLANC**, cause nommée ci-dessous |

## Journal (QR-Verfolgung) : les 5 sujets du jeu, identité + période

| Sujet | Vu au Journal | Exemple |
|---|---|---|
| Alice Muster | ✓ | 22.10 15:24, Ausgabe MAT-DUR-01 ×3, Musterstadt A |
| Benoit Muster | ✓ | 22.10 21:46, Ausgabe MAT-DUR-01 ×1, Musterstadt A |
| Cem Muster | ✓ | 22.10 23:50, Ausgabe MAT-DUR-01 ×1, Musterstadt B |
| Daria Muster | ✓ | 22.10 23:51, Ausgabe MAT-DUR-01 ×1, Musterstadt B |
| Elena Beispiel | ✓ | 23.10 04:20, Ausgabe MAT-DUR-01 ×1, Musterstadt C |

86 entrées au Journal au total, 165 au Verlauf. Aucun nom hors des cinq sujets du jeu
n'a été cliqué (§0bis respectée) ; les lignes « VT2609-B0x » / « Ludwigsburg » /
« Karlsruhe West » / « Mannheim Bf » etc. sont des fiches réelles d'une campagne
antérieure partageant le même staging — lues en passant, jamais cliquées, aucune
capture ne les isole (règle §7).

## Les 5 contrôles DEP-material-M01..M05

L'instrument commun de S3 (`scripts/s3/mesure-droits.mjs`) vit sur `origin/sim5/mesure-s3`
(non fusionné ici) et son usage documenté se limite à ses trois profils
(`projektmanager|statistiker|kraftstoff`) via son propre harnais de connexion
(`porte-s3.mjs`) : je ne l'ai pas lancé sous mon compte pour ne pas risquer d'ouvrir
une porte qui n'est pas la mienne. Le Soll de S3 pour `material`
(`DROITS-ATTENDUS.md` §3.4, lu sur sa branche) : `DISPO_ALLOW.material` = `material`,
`matverfolgung`, `anschlaege` ; **NE DOIT PAS** écrire Fuhrpark/Kraftstoff, voir la paie.

Mesure manuelle sous `p-rolle-material`, pour chacun des 5 :

| Instance | ALLOW (son matériel détenu, identité + période) | DENY (paie / Fuhrpark / Kraftstoff) | Verdict |
|---|---|---|---|
| DEP-material-M01 (Alice) | ✓ Journal, 22.10 15:24 | Aucun écran Lohn/Fuhrpark/Kraftstoff au menu (relevé à l'arrivée) | **PASS** |
| DEP-material-M02 (Benoit) | ✓ Journal, 22.10 21:46 | id. | **PASS** |
| DEP-material-M03 (Cem) | ✓ Journal, 22.10 23:50 | id. | **PASS** |
| DEP-material-M04 (Daria) | ✓ Journal, 22.10 23:51 | id. | **PASS** |
| DEP-material-M05 (Elena) | ✓ Journal, 23.10 04:20 | id. | **PASS** |

Les 5 passent de BLOCKED_ENV (21-23.10, objets inexistants) à **PASS** : le monde est
désormais bâti et le mécanisme d'identité+période tient à l'écran.

## Ma part du chapitre 29 (soldes ouverts A/B/C, `PLAN-DE-JEU.md` l.1092)

Lu sous mon seul compte, dans Lager-Abgleich (vue du matériel manquant par chantier) :

- **FA Normal** : fehlt 8 Stück = Musterstadt A (6, bleibt Woche — règle Vorhaltung
  « le plus gros jour », PAS 4+6=10) + Musterstadt B (2). Solde ouvert correctement
  agrégé sur A **et** B.
- **Erdungsgarnitur** : fehlt 11 Stück, dont 3 pour Musterstadt C (le reste sur des
  chantiers réels d'une autre campagne, non touchés).
- Deux noms ambigus restent **volontairement non rattachés** (règle clause 555, « un
  seul article ou rien ») : « FA » sur Musterstadt C (2, candidats FA Normal/Magnet/
  Weiche) et « ATWS Zollner Tandem » sur Musterstadt B (1, plus long que l'article
  réel « ATWS Zollner ») — confirmé PAS un écart, comportement voulu.

C'est le solde ouvert que mon métier revoit pour A/B/C ; aucun écart à l'écran ici.

## Le candidat ouvert `ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01` (23.10) : contre-épreuve faite

Le train Material (23.10, `etat/TRAIN-material.json`) avait noté un candidat : la
ligne GMSR du Lager-Abgleich n'agrégeait que Musterstadt D, pas Musterstadt E (qui
porterait aussi du GMSR), preuve d'écran + contre-épreuve par la **même** session.
La campagne (§8) exige une contre-épreuve par un **agent distinct** avant promotion.
C'est ce que j'ai fait aujourd'hui.

**Résultat, 24.10, build `index-Cj1OXjO1.js`** : **NON REPRODUIT**. Le détail ouvert
(clic natif sur le `<summary>`, aucune écriture) de la ligne GMSR ne porte plus
qu'UNE seule Baustelle, « Musterstadt D - essai reseau » (fehlt 5) —
`evidence/remesure-24-10-s4b-material/7b-gmsr-detail.png`,
`7c-lager-abgleich-detail-ouvert.png`. Sur l'état actuel, Musterstadt E ne planifie
plus de GMSR du tout : ses deux positions (Mi 04.11, Do 05.11) sont toutes deux
« SH2 Scheibe », et la ligne SH2 Scheibe du Lager-Abgleich **inclut bien**
« Musterstadt E - essai materiel » (4 Stück) dans son détail par Baustelle — la
cross-Baustelle fonctionne correctement quand elle a un cas à agréger (FA Normal sur
A+B, Erdungsgarnitur sur 5 chantiers dont C, SH2 Scheibe sur 3 chantiers dont E).

Je ne sais pas si le monde de jeu a changé depuis le 23.10 (une autre ligne a pu
re-semer D/E) ou si l'observation d'origine était imprécise ; je ne tranche pas la
cause, je rapporte l'état mesuré. **Verdict : candidat NON CONFIRMÉ à ce jour — ne
route rien vers O6 sur ce point.** Si une ligne revoit du GMSR sur deux Baustellen à
la fois, le test est à refaire.

## Clause 525 (location de matériel) : toujours BLANC, reconfirmé

Carte Artikel QR-Verfolgung (`MAT-DUR-01`) : exactement deux actions,
`["Ausgeben / Zurücknehmen", "🖨 Einzeletikett"]` — aucune action de location.
Reconfirme `BLANC-MATERIAL-CLAUSE-525-LOCATION-01` (22.10) : fonctionnalité au stade
concept seul (`docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md`), pas construite. Pas
un écart, un blanc qui tient.

## BLANCS (cause nommée)

| Blanc | Cause exacte | Ferme quand |
|---|---|---|
| `PSA-STOCK-DELIVERED` / `PSA-COST` non vus à l'écran sous mon compte | Aucun article PSA dans l'inventaire Material actuel (`psa_lignes: []`) — la commande/livraison PSA est un geste du domaine Verwaltung, pas du mien ; l'objet n'existe pas encore côté matériel | une commande PSA est livrée dans l'app (Verwaltung) et apparaît dans l'inventaire Material |
| Clause 525 (location) | fonctionnalité au stade concept, jamais construite à l'écran (reconfirmé 24.10) | le propriétaire/coordination tranche : construire, ou classer hors périmètre SIM5 |
| GMSR cross-Baustelle | candidat du 23.10 NON REPRODUIT ce jour — pas une cause à fermer, un verdict rendu | n/a — candidat clos par non-reproduction, à rouvrir seulement si observé de nouveau |

## Ce que je n'ai PAS touché

`App.jsx`, `styles.js`, tout fichier LAUF-4, tout autre compte que `p-rolle-material`,
aucun SQL, aucune purge, aucun semis (le monde de jeu était déjà posé). Le
changement « Teamleiter lecture seule sur Material » (24.10, roles.js
`SCHREIB_BEREICHE.material`, Q1 renversée par le propriétaire) est un fait du compte
**Teamleiter**, pas du mien : je ne peux ni ne dois le vérifier à l'écran sous
`p-rolle-material` (ce compte n'a jamais pu écrire ailleurs que son propre domaine).
Je le mentionne seulement comme contexte lu dans `roles.js`/`CONSIGNES` avant de
mesurer, pour ne pas le confondre avec un écart matériel.

---

**RENDU.** Rien ne bloque la poursuite : les 5 DEP passent, la conservation tient, le
candidat GMSR ne se reproduit pas, la clause 525 reste un blanc documenté, PSA reste
un blanc documenté (hors de mon compte). Push sur `sim5-remesure-s4b`.
