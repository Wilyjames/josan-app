# concept:v2_unterkunft_storno_1220 — „Meine Signale“: stornierte Unterkunft mit Restkosten (Konzept §12.1, l. 893)

**Clé** : `read_from["concept:v2_unterkunft_storno_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte
`read_from` déjà lue. Il faut AUSSI les clés d'hier de « Meine Signale » (`concept:signale_v2_1216`, `concept:v2_signale_1218`,
`concept:v2_echte_daten_1217`) : sans elles, `v2MeineSignale` rend `[]` comme hier et cette clé n'ajoute rien.

**Décision du Chef (20.12.2026, 21:22Z, MESSAGES-C3.md, bloc « C3 21:23Z ») :** « §12.1 : OUI. Les frais d'annulation restants d'un
logement s'affichent SEULEMENT s'ils ont été saisis à la main par le bureau ; sinon « Preis nicht festgelegt ». Rien n'est jamais
calculé ni inventé. »

**Retour** : sous la clé, pour les profils Unterkunft et Verwaltung, une ligne par contrat d'Unterkunft « Storniert » dont la période
n'est pas finie (fin = `bis`, sinon `von` ; fin ≥ aujourd'hui, date de Berlin) :
« Unterkunft storniert · Restkosten » — « ohne Ton · eine Unterkunft · 14.01.2027 – 20.01.2027 · storniert am 18.12.2026 ·
Restkosten: 90,00 € (vom Büro erfasst am 19.12.2026) », ou « … · Restkosten: Preis nicht festgelegt » si rien n'est saisi.
(Montants des exemples inventés.)

**Profil** : Unterkunft, Verwaltung (die Empfänger des Hinweises „Unterkunft-Vertrag storniert“ der Unterkunft), mit „Meine Signale“. Ein Mitarbeiter: nichts.
Jamais le nom de la maison, une ville ni le motif de l'annulation (« eine Unterkunft »).

**Rückweg** : clé ≠ "an" → `zusatz.js` ne garde aucune porte, `signaleTor.js` rend le tableau d'hier (même objet), rien n'est lu ni
calculé (banc : sérialisation identique, aucun appel de lecture). Aucune donnée écrite par le client : retirer la clé suffit.

## Pourquoi
Concept §12.1, tableau, ligne « Hébergement annulé » : effets « toutes les nuits, occupants, trajet de remplacement et conditions
d'annulation » ; le dossier se clôt sur « une solution confirmée pour chaque nuit nécessaire et des coûts résiduels identifiés ».
Avant : aucun code pour les coûts résiduels (inventaire CONCEPT-COMPLET 1220, §12.1 « aucun code »).

## Ce que fait la clé AN
- `src/modules/v2/propagation/unterkunftStorno1220.js` (nouveau, pur sauf la lecture à la demande) :
  - contrats lus par la porte `lesen(clé, défaut)` que `anschluss/zusatz.js` reçoit déjà de son hôte (gardée SEULEMENT clé AN) ;
  - frais restants : RPC `v2_unterkunft_storno_rest_lesen` (table neuve, voir « Ce qui manque ») ; absente ou en erreur → aucun montant ;
  - index des frais en `Map` (contrat → cents) ; aucun calcul de montant, aucun repli sur le prix de l'offre (`angebot.stornoEuro`
    vaut 0 quand le champ est vide : il ne distingue pas « saisi » de « vide », et c'est un coût prévu, pas un reste).
- Calcul SEULEMENT au montage de « Meine Signale » (`signaleTor.js v2MeineSignale`, appelé par `holen` de Mein Zwilling), et seulement
  pour les deux profils destinataires : jamais au démarrage de l'app, jamais dans le relais appStand. Lecture au plus une fois par 5 min.
  À la première ouverture, la lecture part ; les lignes viennent à l'affichage suivant (« neu laden » ou nouvelle ouverture).
- Contrats non lus → aucune ligne (rien d'affirmé). Canal « still » : aucun son, aucun envoi, aucune écriture.

## Ce qui manque (dit tel quel) — BESOIN COORD2
- La donnée « frais restants saisis » n'existe pas. SQL écrit seulement (jamais appliqué), avec son inverse :
  `docs/plan-1217/compte3/besoins/concept_v2_unterkunft_storno_1220.sql` — table `public.v2_unterkunft_storno_rest`
  (vertrag_id, betrag_cent ≥ 0, erfasst_am, erfasst_von), RLS sans politique, lecture `v2_unterkunft_storno_rest_lesen()`
  (droit `ansicht.unterkunft`) et saisie `v2_unterkunft_storno_rest_setzen(text, integer)` (droit `schreiben.unterkunft`), les deux
  derrière la clé (55000 si AUS).
- Saisie : aucun écran n'est codé ici. Écran existant qui pourrait l'accueillir : la fiche du contrat dans Unterkunft
  (`src/modules/unterkunft/`, action « Stornieren » de `unterkunftVertragRepository.stornieren`), un champ « Restkosten (€) » sous le
  contrat « Storniert ». Hors des fichiers de ce lot : non codé.

## À allumer avec
Les clés de « Meine Signale » ci-dessus (déjà AN en prod). AN avant la migration : chaque ligne dit honnêtement « Preis nicht festgelegt ».

**Empfehlung: an** — client seul, AUS = octet, lecture seulement à l'ouverture de l'écran, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/unterkunftStorno1220.js` (nouveau, pur : aucun client de base), `src/modules/v2/anschluss/unterkunftStornoTor1220.js`
(nouveau : la seule lecture RPC, importée par signaleTor.js seulement — le noyau `anschluss/index.js` n'atteint pas `kern/appTor.js`,
banc `src/__tests__/quellen-vertretung-porte/vertretung-porte-1219.test.js` ①), `src/modules/v2/anschluss/signaleTor.js` (1 ligne complétée + import sur
une ligne existante), `src/modules/v2/anschluss/zusatz.js` (porte gardée clé AN, sur des lignes existantes) ; ligne dans
`src/modules/v2/pilot/plan.js`. `propagation/l2.js` et `modell/ressourcen.js` (cités par la fiche du lot) : non touchés, rien à y faire.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/unterkunft-storno-1220.test.js` : AUS = octet (signaleTor, zusatz), rien lu ; AN : montant saisi,
« Preis nicht festgelegt » sans saisie / sans migration / RPC en erreur, période finie ignorée, contrat non annulé ignoré, profil non
destinataire ou MA : rien ; aucun nom de maison ni motif ; une lecture par 5 min. Banc SQL statique du besoin (pas de PGlite, ordre n°46).
`src/modules/v2/ressourcen/__tests__/fahrzeug-doppelt-1220.test.js` : §7.8 « double retrait » de la place de véhicule (banc seul, sans clé).

## Standardwerte
Aucune valeur à régler. Montants au format allemand (90,00 €), dates TT.MM.JJJJ, lecture au plus toutes les 5 min.
