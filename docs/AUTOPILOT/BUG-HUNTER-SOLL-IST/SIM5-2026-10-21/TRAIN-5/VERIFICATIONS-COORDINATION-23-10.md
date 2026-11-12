# TRAIN 5 — vérifications de la coordination (23.10.2026, session cloud de reprise)

> Quatre points du tableau §10 du prompt de reprise, vérifiés sur la tête du
> train 4 (`7334b6b6e`). Trois étaient DÉJÀ couverts par le train 4 ; le
> quatrième (Nachweis.pdf) est maintenant vérifié et CLOS.

## #11 — `fz_tuev` écrit quatre fois : DÉJÀ CORRIGÉ (train 3 + train 4)

- L'idempotence du sens est posée par `20261023000000` (EN PRODUCTION) :
  `notification_upsert` déduplique un avis non lu/non retiré sur
  (destinataire, type, titre, texte, cible) ; la coupe de `quelle_id` se fait
  côté serveur (160), à UN seul endroit.
- Les deux troncatures inégales (160 dans `glocke_senden`, 120 dans la
  fonction edge `notify`) sont ALIGNÉES : `notify/index.ts:198` coupe à 160
  avec le commentaire ABW-NOTIF-FZ-TUEV-DOPPELT-01 (code écrit, déployé avec
  le train 3).
- La clef inventée `nx-<uuid>` (une clef FRAÎCHE à chaque passe,
  BLANC-O4-NOTIF-01) est traitée par `20261023002000` (train 4, à poser) :
  une source inventée ne passe à rien.
- Le banc `src/__tests__/sim5-abw-notif-fz-tuev-doppelt-pglite.test.js`
  mesure les trois mécanismes. RIEN À ÉCRIRE AU TRAIN 5 pour ce point.

## #12 — Verlauf : lecture bornée : DÉJÀ ÉCRIT (train 4, OPT-01 d'O4)

- `src/lib/verlauf.js` : `spanneWeit` (élargie d'un jour, UTC contre local),
  `scheibenLesen` borne `sGetBereich` quand l'appelant passe la spanne ;
  `verlaufListe(domaene, spanne)` et `verlaufArchiv(domaene, spanne)`.
- `VerlaufView.jsx:266` et `dokumentation/repository.js:557` passent la
  spanne. Banc : `sim5-opt-01-das-journal-liest-nur-die-gezeigte-spanne.test.js`.
- L'index `20261023030000` (sans `concurrently`) est dans le manifeste du
  train 4. RIEN À ÉCRIRE AU TRAIN 5 ; reste la pose de la migration.

## #10 — les 27 périodes du Rechnungsausgang : MESURÉ, rien ne manque au lecteur

- `fix/A18-27-PERIODES-MESURE.md` : les 27 cellules font 25 chaînes, 23 lues,
  2 refusées à raison (fautes d'année « 206 », « 20226 » du vrai classeur —
  les tronquer FABRIQUERAIT une période). Le correctif réel (le drapeau
  `zeitraumNichtGelesen` enfin LU et nommé à l'import, cellule par cellule,
  cinq langues) est écrit, banc rouge d'abord. Les deux cellules fautives se
  corrigent DANS LE CLASSEUR de le propriétaire, pas dans le code.

## #15 — Nachweis.pdf : vérification FINIE, question CLOSE

Ce qui restait à confirmer (prompt de reprise §5) :

1. **Aucun sigle écrit en dur** ✓ — `src/modules/lohn/nachweisVorlage.js`
   construit toutes ses lignes depuis `FUNKTIONS_KATALOG` (`f.code`,
   `f.kuerzel` : l.74, 89, 127, 177-179). Les sigles renommés (250 BAE,
   400 ATWS BED, 300 SAS) suivent donc le catalogue. Les seuls littéraux
   « ATWS/SAS » hors catalogue vivent dans `demoData.js` (décor de démo) et
   `dispoImport.js` (`DISPO_SCHREIBWEISEN` : table de LECTURE des graphies
   d'un import externe — légitime, elle traduit vers le catalogue).
2. **Le gabarit suit le client** ✓ — `src/lib/lnw.js` : `vordruckVon(typ)`
   (lib/kunden.js) choisit entre LNW_FWD, LNW_FSG, LNW_INFRAGO, gardé par
   `istMusterTyp` (refus `kein_muster` sinon, jamais un repli silencieux).
   Trois gabarits, pas deux : FSG imprime le formulaire du FWD avec sa marque.
3. **La fonction dans le PDF** ✓ — la colonne de rôle passe par
   `rollenCodeFuer` : la table du Kunde d'abord (choix humain inscrit aux
   Stammdaten), puis `ROLLEN_MAPPING[typ]`, avec les codes INTERDITS refusés
   (`300 SAS → O` refusé côté FWD ET FSG) ; `lnw.js` n'écrit pas de sigle en
   dur.

→ La « seule question qui restait à le propriétaire » (§5 du prompt de reprise) est
close côté code. La relecture humaine des traductions TR/PL/RO reste due
(décision §0 bis), sans lien avec ce point.
