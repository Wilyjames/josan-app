# Lot T1-greffe — « Erledigt » du porteur, 21 conditions de fin, pas de relais après la dernière étape (M40-T1G, 04.12)

Décisions M10 n° 1, 2 et 100. Branche **`m10/a-t1-greffe-1204` @57a18d38b0**, partie de `m10/a-integration-6-1204` @974bb13f1b.
Source des greffes : `m10/zw-schritt-ende-1204` @2c68807f89 (jamais posée telle quelle). Commits `M40-T1G <m40@bus>`, pas de PR,
pas de force-push, merge seulement. Livré **AUS**.

## Migration et inverse
- `supabase/migrations/20261204201990_netz_schritt_ende_greffe.sql` (numéro libre sur tous les origin/m10/* et origin/m3/* au départ).
  Garde en tête : refuse si A5 (200400) ou les lignes « -- lot T17 » de 201950 manquent.
- `supabase/rollback/20261204201990_netz_schritt_ende_greffe_inverse.sql` : 55000 tant que la clé serveur dit « an » ; rend les
  3 corps redéfinis à l'octet ; retire les 8 fonctions neuves. Banc : aller-retour (corps = 201950/200230/100000, puis re-aller = le fichier).
- **Fonctions neuves** (8) : `netz_schritt_ende_katalog()` (21 conditions, égalité avec `KATALOG` du jumeau), `_ketten_stand()`
  (l'ancienne `netz_schritt_ende_ketten()` du conteneur, renommée — le nom est à A5), `_bedingung(text,text,jsonb)`, `_fertig(text)`,
  `_fertig_da(text,text)` (minces, sur `netz_schritt_ende_ketten('[]')` d'A5) — service_role ; `_lesen()`, `netz_schritt_erledigt(uuid)`
  (porteur ou Leitung ; 55000 / 42501 / 22023), `netz_schritt_ende_meine()` — authenticated.
- **Redéfinitions** = dernier corps en vigueur à l'octet + lignes « -- lot T1-greffe » (prouvé au banc) : `netz_motor_ticken` (201950,
  +4 lignes), `netz_motor_fakt_da` (200230, +3), `netz_motor_aktion_anlegen` (20261204100000, +1 : décision 2).
- `netz_schritt_ende_an()` d'A5 réutilisée (même clé serveur). Aucune table, aucune colonne, 0 DELETE, aucune paie lue ni changée.

## Clés et ordre d'allumage
1. Poser 201990 après 201950. 2. `netz:schritt_ende_1204` (clé **serveur d'A5** : l'allumer allume A5 ET la greffe ensemble ; dépend
de `netz:motor_1201`). 3. `zwilling:schritt_ende_1204` (clé **client**, avec `tagesbericht:netz`) : bloc « Vom Netz gestartete Schritte »
+ « Erledigt » dans « Meine Ablauf-Schritte », ligne « Endbedingung » sur « Einstellung testen », jumeaux sous la marque.
Retour : client d'abord, puis serveur, puis l'inverse. Fiche `docs/schalter/netz-schritt-ende-greffe-1204.md` ; ETAT-CIBLE.md/.json et
`manifest-abweichungen.json` (201990) mis à jour.

## Bancs (UTC ET Europe/Berlin, `--maxWorkers=1`, lourds sous `flock`)
| Banc | UTC | Berlin |
|---|---|---|
| AUS moteur md5 (pris sur 974bb13f1b AVANT, fixture bb72d449…) | vert | vert |
| AUS client md5 « Meine Ablauf-Schritte » (fixture b49edc8e…) + contre-épreuve AN | vert | vert |
| PGlite du lot (⓪ rouge sur la base, ① corps à l'octet + garde + 55000/42501, ② AN, ③ KATALOG, inverse aller-retour) | 18/18 | 18/18 |
| Gleichlauf moteur = jumeau ancien = jumeau rapide (décision 2 comprise) ; AUS = jumeaux de la base à l'octet | 4/4 | 4/4 |
| Clé client (schalter) | vert | vert |
| Voisins : netz-motor-1201-2/3, netz-schritt-ende (A5), a16, verantwortung (+gleich), eskalation, eskalation-ablauf, deckel, vertretung | 10/10 (126) | 10/10 (126) |
| Gleichlauf 1201 + signal-weg | vert | vert |
| Chromium : porte visuelle sous `.app-bg`, clés de prod, 390/1280 × clair/sombre (AUS, AN, Erledigt, nicht gelesen, refus) | 3/3 | 3/3 |
| t12-etat-cible | **rouge hérité** (voir Q1) | idem |
| Légers tagesbericht + jumeaux (216 fichiers) | 212 verts, 4 rouges **hérités** (Q4) | idem |

- Eskalation G2, **mesure seule** (aucune borne relevée), passage au volume, meilleur de 2 : UTC base 489 · AUS 507 · AN 468 ms ;
  Berlin base 581 · AUS 585 · AN 514 ms (≤ 700 ms).
- `node scripts/db-manifest.mjs vergleich` : **0 écart** (3019 acceptés). Build : 140 assets (MAX 140), dist/ rebâti avec adresses
  factices. eslint 0 sur tous les fichiers touchés. Aucun lookbehind dans src.
- Listes de migrations des bancs voisins : 201990 ajoutée en tête des « derniers corps » (motor-2 N34, motor-3 `posiert`), dans `NACH`
  de vertretung, et dans `ohne` des mondes qui s'arrêtent avant 201950 (sa garde l'exige). Aucune assertion affaiblie.
- Captures : `travail/M10/captures-visuel-1204/T1-greffe/` (20 PNG).

## Écarts au texte de la mission, à trancher
- **E1** `tagesbericht_netz_lage` **non redéfinie** : A5 y ajoute déjà les Abläufe démarrés par le Netz et finis (dossier calculé) ;
  une seconde voie ferait deux vérités. `_fertig` / `_fertig_da` lisent la réponse d'A5.
- **E2** `netz_motor_aktion_anlegen` redéfinie (+1 ligne) au lieu d'une ligne dans ticken : c'est la seule porte commune au relais
  réel (`ausfuehren`) et simulé (ticken) ; décision 2 y est jugée une fois.
- **E3** fonction neuve `netz_schritt_ende_meine()` : le porteur doit voir SES étapes nées du moteur pour appuyer sur « Erledigt »
  (elles ne sont pas des Aufgaben de « Meine Ablauf-Schritte »). Jamais une autre personne ni l'objet.

## Questions
- **Q1** t12-etat-cible rouge **sur la base aussi** : `ETAT-CIBLE.json` a `read_from|zwilling:eskalation_verantwortung_1204` que
  l'inventaire du banc ne trouve pas (201320 la lit dans une expression `c.value ->> 'zwilling:eskalation_1204' = 'an' and c.value ->>
  '…verantwortung_1204'` que la regex ne voit pas). Pas touché (ni banc ni fiche) : à l'intégrateur / M3.
- **Q2** D9 : sans nom d'Ablauf dans le Stamm, le bloc montre l'identifiant tel quel (ex. `fahrgemeinschaft_ausfall`), signalé ici.
- **Q3** une clé serveur pour A5 et la greffe : si M3 veut allumer A5 seul, il faudrait une clé serveur propre à la greffe (non fait).
- **Q4** 4 rouges légers **identiques sur la base 974bb13f1b** (vérifié dans un worktree de la base) : `styles.test.js` (14 classes
  `tb-schritt*` de SchrittSteuerung.jsx non déclarées), `schritt-steuerung-1204-aus.test.jsx` (contre-épreuve AN), et
  `netz-echt-text-1202-chromium` / `netz-echt-alles-text-1202-chromium` (« Build failed »). Aucun fichier du lot n'y touche.
