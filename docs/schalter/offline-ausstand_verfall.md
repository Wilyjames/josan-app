# Interrupteur `offline:ausstand_verfall` — une saisie hors ligne de plus de 7 jours est retenue

Fiche posée le 14.11.2026 par M4.SOCLE-RESEAU, item G5 (train 41), avec le code.
Clé CLIENT : aucune migration ne la lit, aucune donnée serveur (vérifié : `grep` sur `supabase/migrations/`
ne la trouve nulle part). Pas de ligne ETAT-CIBLE, donc.

- Part code : `src/lib/storage.js` (les deux ensembles de motifs ; la garde du rejeu ; la frise, les bords
  et `ausstandVeraltet` en fin de fichier), `src/lib/kollisionsText.js` (la phrase du motif),
  `src/data/ausstandVerfall.js` (l'interrupteur lui-même), `src/data/backendFlag.js` (le lecteur).
- Banc : `src/__tests__/qcm/o3-veraltete-offline-eingaben.test.js` (20 verts, AUS et EIN tous deux pesés).

## Ce que fait l'interrupteur

- **AUS (défaut)** : le rejeu est EXACTEMENT celui d'aujourd'hui. Une saisie du mardi part le vendredi
  comme une saisie de cinq minutes. Une entrée qui porterait déjà le motif « veraltet » repart elle aussi :
  AUS ne doit laisser aucun reste.
- **EIN (`"an"`)** : au rejeu, une entrée de la file dont le `ts` dépasse `AUSSTAND_VERFALL_MS`
  (SEPT JOURS, une seule constante nommée) n'est pas envoyée. Elle est RETENUE avec le motif
  « veraltet » — un motif de retenue, comme une collision : rien n'est jeté, le bandeau le dit, et
  `ausstandBestaetigen(key)` la laisse partir dès que la personne a revu sa propre saisie.

## Pourquoi (QCM O3, décision du propriétaire)

Chaque ligne de la file porte son `ts` depuis R24 · A10⑧, mais personne ne le regardait. Sans collision
(personne n'avait écrit entre-temps), une vieille saisie GAGNE, puisqu'elle est la dernière écriture :
un téléphone resté une semaine sans réseau dans une veste écrasait en silence tout ce qui avait été
corrigé pendant la semaine. Sept jours : assez large pour qu'un vrai trajet hors ligne — week-end,
chantier sans réseau — ne soit jamais retenu, assez court pour qu'une saisie vraiment oubliée ne gagne
plus d'elle-même.

## Les deux bords, et chacun protège quelqu'un

- Une saisie déjà `bestaetigt` n'est PLUS JAMAIS retenue : la personne vient de décider.
- Un horodatage invraisemblable n'est pas un âge : `ts:1` (la date-repère qu'une page ouverte avant le
  fix n°404 laissait) ou une horloge mal réglée. Avant `AUSSTAND_TS_FRUEHESTES`, on ne juge pas —
  sinon la ligne serait retenue pour toujours, pour un âge que personne n'a mesuré. Même règle que sans `ts`.

## La valeur est lue SUR L'APPAREIL

Par `schalterAnGemerkt` (localStorage `v2:schalter_gemerkt`), comme `start_wache_netz_tot` : un téléphone
passe des jours sans réseau, et c'est là que la règle sert — la carte `read_from` du serveur n'est pas
lisible dans ces heures-là.

**L'ordre des deux questions est une règle, pas un goût** : la question pure (`ausstandVeraltet`) passe
AVANT l'interrupteur. Lire l'interrupteur appelle `ladeKonfig()`, qui lance une lecture de carte
asynchrone ; demandé à chaque rejeu, cela laissait de l'état debout d'un banc à l'autre
(`lib/__tests__/agenten-konf2-S10` rougissait, mesuré le 14.11). Le banc O3 pèse maintenant cet ordre.

## Écran à capturer

Bandeau hors ligne (`src/components/OfflineLeiste.jsx`) : « … wartet auf dein OK » avec le motif
« veraltet » et ses gestes « Prüfen & senden » / « Verwerfen ». 390 et 1440, clair et sombre.
