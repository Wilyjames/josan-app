# FILE DES ÉTAPES — l'étape suivante de chaque lot

Écrite par la coordinatrice (COORD), qui seule la tient. Relevé du **15.10.2026, 00:30**,
sur `origin/v2-socle` = `4f70dd84c` et sur les 18 branches `l4c-*` lues à l'instant.

**A1 distribue cette file** : aucune fenêtre ne reste sans travail. Pour chaque lot elle
lit la ligne ci-dessous, la remet à la fenêtre, et note dans `ETAT-CLOUD.md` à quelle heure
elle l'a remise. Un lot qui a déjà dépassé son étape le dit sur sa page : A1 ne le réveille
pas pour rien. Un lot dont la ligne dit ATTEND ne reçoit rien tant que sa condition n'est
pas levée.

---

## Les deux adjointes

- **A1** — mesurer la liaison cloud→cloud (message d'essai à K3), écrire le verdict
  « JE PEUX » / « JE NE PEUX PAS » dans `ETAT-CLOUD.md`, puis distribuer cette file.
  Ensuite : un relevé par demi-heure, et la section « RÉPONSES DES LOTS ».
- **A2** — vérifier les CINQ RENDU prêts pour le train et rendre un verdict par branche :
  `l4c-anc1` `d30ebcf1a`, `l4c-cet` `30a1f97bf`, `l4c-d1` `45bb8ca75`,
  `l4c-d2` `1ba644d19`, `l4c-k7` `0297ccb19`. Pour chacune : `merge-tree` contre le socle
  frais, les bancs du lot au code de sortie nu, chaque affirmation contre une mesure.
  « BON POUR TRAIN <branche> <tête> » ou « EXCLU <branche> <tête> : <motif> ».

## Les rouges nommés (règle de Wilfrid : aucun ne survit au train suivant)

- **K1** — SON ROUGE, en main : `liens.mjs` sort 1 sur `portesEcriture !== 502 ||
  fonctions !== 765` (l.6268) alors que le code porte 513 portes. Recompte INDÉPENDANT,
  les 11 portes nées depuis nommées une par une avec leur commit, sentinelle et
  `liens.test.js` mis à la mesure, motif daté. Puis la porte B (318 sans amont, 272 sans aval).
- **K12** — SON ROUGE, en main : `gate-sweep.test.js` tombe en TIMEOUT à 20 000 ms
  (l.362, triple boucle `SPALTEN.tore × KONTROLLEN`). Corriger la cause, jamais relever
  le plafond. Puis les colonnes banc et écran des deux registres.
- **K9** — rouge `leseplan` FERMÉ (sort 0, 193 lectures qu'il cachait) : bon travail.
  En main : le relevé de présence des trois variables de staging, puis la porte D.

## Les lots en cours

- **K2** — famille 5/14, `dateien/lohnexport.js`, puis les suivantes. Ensuite le bruit de
  classe C (`checkinBuchen`, 157 cas, adaptateur dans `aufrufer.mjs`). LE REJEU UNIQUE
  reste en dernier, instrument figé : ta branche est hors trains pendant la course.
- **K3** — fermer les soirs de l'oracle jusqu'à 28/28. Avec K2 pour les classes I et M.
- **K4** — ton BLOQUÉ est refermé (§2 : un `ohne-schirm` consommé sort en « porté », et le
  reclassement des 37 d'`objekt` est à K7, pas à toi). En main : ton groupe II, puis la
  suite de ta page. Puis le groupe III que CET te nomme : 31 portes.
- **K7** — les 2 trous d'inventaire : `hoch474-wochenplan-reihe` et `-woche`. Ton
  extraction est livrée et ANC2/ANC3 travaillent dessus ; reclasse les 37 citations
  d'`objekt`, c'est ton outil qui porte la règle.
- **M4** — continuer le tri : tout geste FAIL devient défaut d'app (porte, `fichier:ligne`,
  domaine), bruit d'instrument, ou défaut du Drehbuch. Pousse tôt : D1, D2, D3 attendent ta file.
- **D1** — ⭐ LE JETON `src/legacy/App.jsx` EST À TOI, et à toi seul, jusqu'à ton prochain
  RENDU. Tu l'avais demandé pour la moitié ⑤ du constat ④. Règle absolue : on n'insère
  jamais une ligne dans App.jsx, toute pose se fait SUR LA MÊME LIGNE, sinon toutes les
  citations du LAUF 4 se décalent. Rends le jeton dans ta ligne d'état.
- **D2** — phrase orpheline faite. Suite : les défauts de ton domaine dans la file de M4
  (`origin/l4c-m4`), banc rouge, correction, vert.
- **D3** — les défauts de ton domaine dans la file de M4. Les 12 portes d'idempotence ne
  sont pas à toi.
- **D-IDEM** — ⭐ WILFRID A TRANCHÉ le 15.10 : forme (a), un `clientRequestId` par envoi,
  le second IGNORÉ. Finis tes 8 bancs rouges restants, puis corrige les 13 portes, les
  quatre d'argent en premier. `berichtAnlageNachreichen` « même dateiId » reste au banc.
- **CET** — relire les gabarits de S1/S2/S3 à mesure qu'ils arrivent (`origin/l4c-cets1`,
  `-cets2`, `-cets3`) et les inscrire au catalogue. En attendant : le groupe III (31) va
  à K4, le groupe IV (135) aux lots ANC, le groupe V (47) est à trancher et je le prends.
- **CET-S1** — produire les gabarits de ton paquet : 115 portes.
- **CET-S2** — produire les gabarits de ton paquet : 114 portes.
- **CET-S3** — produire les gabarits de ton paquet : 130 portes.
- **ANC1** — (a) est RENDU. En main : (b) les composants partagés, `RueckwegKnopf` (une
  REPRISE : sortir l'identité de `testId`) et `RevisionKnopf`. Les 7 partagés sont à toi
  seule. Pas de jeton App.jsx pour l'instant : il est chez D1.
- **ANC2** — poser ton paquet de l'extraction de K7, fichiers disjoints d'ANC1 et ANC3.
- **ANC3** — poser ton paquet de l'extraction de K7, fichiers disjoints d'ANC1 et ANC2.

## ATTEND, et ne reçoit rien tant que la condition n'est pas levée

- **E1, F-COND, F-CLASS** — pas ouvertes. Condition : les trois variables
  (`JOSAN_V10_KAMPAGNE_PASSWORT`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING`)
  posées ET le staging qui répond. Le réseau est ouvert depuis le 15.10. K9 mesure la
  présence des trois ; je lirai son relevé avant d'ouvrir quoi que ce soit.
- **K13** — le bilan, phase G : rien à résumer tant que les portes de phase ne sont pas vertes.

## À la main de Wilfrid, et de personne d'autre

1. **La forme de l'idempotence** — ✔ TRANCHÉE le 15.10 : forme (a), un `clientRequestId`
   par envoi, le second ignoré. Transmise à D-IDEM.
2. **Les trois variables de staging** et le réseau. Réseau : fait. Variables : en cours.
3. **La production** : au guichet, sur son ordre seul. Aucun lot n'y touche, jamais.
4. Signer `EXCLUSIONS-PHASE-B.md` quand K1 l'aura écrite.
