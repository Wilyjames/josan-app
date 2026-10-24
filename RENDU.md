# RENDU — Weg-Toleranz du Tankgeld-Vorschlag (ordre de Wilfrid, 24.10.2026)

Wortlaut : « Pour le carburant, tu n'as pas mis la tolérance. La tolérance : quand on
calcule le Verbrauch par rapport au kilomètre et au prix de l'essence, on peut par
exemple ajouter 5% sur le trajet. Et ce n'est pas encore paramétrable alors que je
t'ai demandé de le faire. »

Mot de suite (24.10, relayé) : « Oui, applique la tolérance aussi à la
Wochenschätzung et au comparatif Unterkunft, et prépare la migration de la RPC
hors-ligne. » — les trois points « offen » du premier commit sont TRANCHÉS et
livrés par le second commit.

## Tête

Branche `worktree-agent-aa36c2ae6188015df` (= `w-kraftstoff-weg-toleranz` sur
origin, poussée par la coordination), base `origin/v2-socle` (71d168f34),
DEUX commits de lot par-dessus — voir `git log -2` (la tête exacte est dans le
rapport de la fenêtre mère ; rien n'est poussé d'ici).

## Ce qui est fait

Une tolérance en POURCENT appliquée au TRAJET (km) dans la formule du Vorschlag
(km × Verbrauch/100 × Preis), PARAMÉTRABLE, défaut 5 %, jamais en dur :

- **La règle (stockée)** : `verbrauchRegeln.wegToleranzProzent` dans le magasin du
  module (même objet que le seuil d'alerte, même file sérialisée, même porte de
  droit). Lecture : `kraftstoff/repository.js:1085-1092` (`== null` → défaut 5 ;
  0 réglé = 0 voulu, leçon S151-7). Écriture : `wegToleranzSpeichern`,
  `repository.js:1131-1165` (bornes 0–100 % sur la valeur ÉCRITE, virgule
  allemande, valeur absente refusée, second clic « unveraendert », Verlauf
  `weg_toleranz_gespeichert`). Façade : `repository.js:2837` (avant `lohnabzuege`,
  règle du banc n°158). L'écriture du seuil ne l'efface plus et inversement
  (`...alt`, `repository.js:1118-1121`).
- **Le fabricant unique** : `kraftstoff/logic.js:455-458` — `betragVorschlag`
  reçoit un 4ᵉ argument `wegToleranzProzent = 0` et rend
  `km × (1 + t/100) × verbrauch/100 × preis`. REMPLACÉ À VOLUME ÉGAL (3+/3−,
  aucune ligne du fichier ne bouge). Sans 4ᵉ argument : la formule d'hier —
  l'appelant Unterkunft (`unterkunft/entscheidung.js:486`) et tous les tests
  d'hier sont inchangés.
- **Constante et aides (fichier neuf)** : `kraftstoff/wegToleranz.js` (46 l.) —
  `WEG_TOLERANZ_STANDARD = 5`, `wegToleranzWert(regeln)`,
  `wegToleranzHinweis(p, tt)` (« inkl. Weg-Toleranz +5 % », vide à 0).
- **L'écran des réglages (fichier neuf)** : `components/WegToleranzEinstellung.jsx`
  (67 l.), feuille pilotée par props, anker `kraftstoff.einstellungen-weg-toleranz`,
  monté dans `KraftstoffEinstellungen.jsx:30,74` (même `regeln`, même clé de cache
  `VERBRAUCH_REGELN_QK` — aucune seconde autorité).
- **L'écran qui montre le montant** : `components/KraftstoffAnfrage.jsx:26-32,
  299-301, 933-934` — le Stepper lit la règle (useQuery, même clé), passe la
  tolérance au fabricant, et DIT ce que son chiffre contient : ligne discrète
  « inkl. Weg-Toleranz +5 % » sous le Vorschlag (rien tant que la règle n'est pas
  lue : 0, la formule d'hier ; rien à 0). Le `betragVorschlag` stocké à l'envoi
  porte donc la tolérance, et tout l'aval (Leitstand, plausibilité, rapports) la
  voit par ce seul champ.
- **i18n** : 10 clés neuves dans les CINQ blocs de `src/i18n.auto.js`
  (fr 586-596, en 14513-14523, tr 28419-28429, pl 42325-42335, ro 56237-56247),
  insérées près des clés voisines de l'écran (anchor « Toleranz: Abweichung
  Schätzung ↔ Tankgeld »). Banc de couverture vert.

## Suite du 24.10 (second commit) — les trois « offen » livrés

- **Wochenschätzung (alerte 419)** : `kraftstoff/verbrauchSchaetzung.js:187,198`
  (`fahrtSchaetzen` reçoit `wegToleranzProzent = 0` et fait l'euro par le MÊME
  fabricant `betragVorschlag` — les LITRES restent physiques), `:251,286,335`
  (`wochenVerbrauch` transporte la règle et la dit dans son résultat) ;
  `kraftstoff/hooks.js:29,140,146,148` (`useVerbrauchsWochen` lit la règle sur
  la MÊME clé de cache et la passe — `bereit` exige la lecture, jamais un
  défaut d'écran). L'écart ausgezahlt ↔ Schätzung redevient ce qu'il était à
  tolérance égale.
- **Comparatif Unterkunft** : `unterkunft/entscheidung.js:483-498` —
  `fahrtKosten` applique `P.wegToleranzProzent` par le même fabricant, la
  branche `km_satz` (sans Verbrauch) ne bouge pas, et la FORMULE dit la
  tolérance (« × 1,05 (Weg-Toleranz +5 %) »). La règle est INJECTÉE à la
  lecture des Regeln (`unterkunft/repository.js:2080-2094`, par la PORTE
  `kraftstoffRepository.verbrauchRegeln()`), JAMAIS stockée dans le magasin
  Unterkunft : `parameterSetzen` la refuse nommément et la raye avant toute
  écriture (`repository.js:2156-2170`) — pas de jumeau, une seule valeur.
  Tous les lecteurs réels (UnterkunftEntscheidung, MachbarkeitPanel,
  AkteAnsicht, KraftstoffLeitstand/W269, App.jsx:7462 — SANS toucher App.jsx)
  passent par cette lecture et reçoivent donc la règle.
- **Migration RPC hors-ligne (ÉCRITE, PAS APPLIQUÉE)** :
  `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql` —
  `create or replace` de `public.kraftstoff_anfrage_einreichen` (source nommée :
  20260717200002, l.35-168, seule définition existante), qui lit la MÊME règle
  dans le MÊME magasin que le client (`app_state`, key `state:fuelreq` →
  `verbrauchRegeln.wegToleranzProzent`, `value` est du TEXTE → `::jsonb`),
  même défaut que `wegToleranzWert` (absente/null/négative → 5 ; 0 réglé = 0
  voulu), JSON malformé → défaut sans faire échouer l'Anfrage, aucun droit
  touché, rejouable. C'est la coordination qui la joue.
- **i18n** : 1 clé de plus ×5 (le refus nommé de `parameterSetzen`), collée
  sous les 10 clés du premier commit.

## Le banc nommé

`src/modules/kraftstoff/__tests__/weg-toleranz-regel.test.js` — **27 verts** :
① défaut 5 % appliqué (16,00 → 16,80 € sur 100 km × 8 l/100 × 2 €/l) ;
② tolérance modifiée appliquée (10 % → 17,60 €, virgule allemande, bornes,
   droit, idempotence) ;
③ tolérance 0 = calcul d'hier au centime (24,87 € du banc historique) ;
④ la règle lue depuis le RÉGLAGE (magasin), les deux règles ne s'effacent pas,
   l'écran porte l'endroit nommé et n'invente rien quand la lecture n'est pas là ;
⑤ la Wochenschätzung porte la même tolérance (10,80 → 11,34 € à 5 %, litres
   physiques, 0 = l'estimation d'hier, la règle transportée et dite) ;
⑥ le comparatif Unterkunft l'applique par le même fabricant (32 → 33,60 €),
   la formule la DIT, km_satz ne bouge pas, la lecture des Regeln INJECTE la
   règle Kraftstoff et le magasin Unterkunft ne la stocke JAMAIS (refus nommé) ;
⑦ le miroir SQL : la migration lit `state:fuelreq → verbrauchRegeln`, même
   défaut que `wegToleranzWert`, formule serveur = formule client, rejouable.

## Chiffres des suites jouées (poste, --maxWorkers=1, une suite à la fois)

- `src/modules/kraftstoff/` : **78 fichiers, 887 tests, 0 rouge** (après la suite ;
  875 au premier commit).
- `src/modules/unterkunft/` : **104 fichiers, 1277 tests, 0 rouge** (rejouée
  après l'injection).
- `src/lib/zwilling/.../s7-machbarkeit` + `src/modules/projekte/` : **294 verts**
  (les autres appelants de `fahrtKosten`).
- `src/__tests__/i18n.coverage.test.js` : **10 verts** (11 clés neuves ×5 couvertes).

## Offen (non deviné)

1. **La migration 20261024150000 n'est PAS appliquée** — aucun SQL vers staging
   ou production d'ici ; c'est la coordination qui la joue. Jusqu'à sa pose,
   une Anfrage hors-ligne garde un Vorschlag serveur sans tolérance.
2. **L'Edge Function géocodage** (nommée par le commentaire de la RPC : « Sans
   km : pas de Vorschlag, l'Edge Function géocodage le posera ») n'a pas été
   trouvée dans `supabase/functions/` (aucun calcul de betrag hors `backfill`,
   qui relaie le champ client tel quel). Si elle vit hors du dépôt, son calcul
   doit recevoir la même tolérance — à vérifier là où elle vit.
3. **Les litres de la Wochenschätzung restent physiques** (km réels × l/100) :
   la tolérance majore l'ARGENT du trajet, pas le moteur. Dit dans le code et
   tenu par le banc ⑤ ; si Wilfrid veut aussi des litres tolérés, c'est un mot
   de produit à prendre.
