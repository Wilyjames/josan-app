# C2-SICHT-MA-N (I91, compte 2, 19.12.2026) — ce que voit un compte Mitarbeiter / un profil hors bureau sur la pose n

Pose n figée : `reprise/pose-1218-n-essai` @ **c66236039a**. Branche : `reprise/c2-sicht-ma-n-1219`.
Méthode existante réutilisée, sans la réécrire : `scripts/c2-sicht-ma/pruefen.mjs` (pose m → n) + bancs `src/__tests__/c2-sicht-ma/`.
Règles : un Mitarbeiter ne voit que lui ; jamais de montant de paie ; jamais de motif d'absence (seulement « abwesend ») ;
jamais de ville pour un Mitarbeiter ; noms seulement pour les profils du bureau. Paie : chemins seulement, jamais ouverts.

## Résultat : 0 fuite trouvée sur n

| Périmètre | Comment | Résultat |
|---|---|---|
| Inventaire pose m → n | `pruefen.mjs --ref <n> --base origin/reprise/pose-1218-m` : 287 fichiers, fermeture MA 1407, 53 MA-erreichbar / lecteur selbst | `--check` : 3 « À CONTRÔLER » (backup.js, vernetzung/ausfuehren.js, fuhrpark/repository.js), diff lu : `grund` technique, aucune ligne ajoutée ne lit un motif → inscrits dans GEPRUEFT ; `--check` = 0 |
| Fuites latentes F26/F52 (P1 kern.js, L1a/L1b liste.js, B1 berichte.js, M1–M9 nurSelbst) | bancs existants `sicht-ma-innen` 19, `sicht-ma-planspiel` 13, `sicht-ma-terrain` 3 | **corrigées dans n** : plus aucun `it.fails`, tout vert UTC + Berlin |
| Lecteurs arrivés dans n sans banc MA : `innen/signale.js` (n°47), `innen/baustelle.js`, `innen/mitarbeiter.js`, `innen/ablauf.js`, `lesen/fil.js` | nouveau banc `sicht-ma-n.test.js`, monde piégé (collègue, motif, ville, montants) ; MA avec `selbst`, MA sans `selbst`, profil inconnu « gast » | sains (15 cas) ; Signale refusé avec les droits réels d'un MA ; contre-épreuve : le bureau voit le collègue |
| Signaux de n (signalPlan +60, signaleAlle +64) | lecture du diff | types seulement, destinataires du bureau ; « Un Mitarbeiter : rien de plus » (signaleAlle) |
| Écrans vague 6 : n°77 Entscheidung anlegen | `entscheidungDazu` : `hatRecht("ansicht.entscheidungen")` | standard : master, chefin, qm — pas de Mitarbeiter |
| n°76 pilote (A26/A27/A31) | `hatRecht("sonder.vollzugriff")` | master, chefin |
| n°71 audit §12 | `audit12.js` `wasText` | santé → « Schicht ohne Besetzung », aucun montant |
| n°52 PLANSPIEL-3 F52 | banc `sicht-ma-planspiel` | vert, sans `.fails` |
| n°73 / 74 / 75 | banc seul, langue, inventaire JSON | aucun lecteur ni écran |
| MA-erreichbar nouveaux : MaOptionen, V2TerrainMa, Warum/ruecksprung, QuellenBand, maxAlter, liste/stadt.js | lecture du diff | MaOptionen ouvre Anträge / Chat, aucun motif ; « Stadt » = la ville du Planspiel (jeu), pas un domicile ; Quartiere : PLANSPIEL_PROFILE (bureau) |
| Serveur : 16 migrations ajoutées dans n | banc statique `sicht-ma-n` : chaque `grant execute … to authenticated` passe par `zwilling_regler_garde()` / `vernetzung_auftrag_schritt` / Leitung | 11 RPC ouvertes, toutes gardées, sans exception (`zwilling_ereignis_melden` : `zwilling_zustand_garde()`, « Nur für das Büro » — corrigé par C2-SICHT-MA-PGLITE) |

## Non couvert (dit, pas supposé)

- ~~Pas de banc PGlite de bout en bout~~ → couvert par C2-SICHT-MA-PGLITE (I97) : `src/__tests__/c2-sicht-ma/sicht-ma-pglite.test.js`
  (11 RPC appelées sous JWT Mitarbeiter → 42501 « Nur für das Büro » ; chefin passe la garde ; SELECT des 3 tables nées dans n,
  de profiles et de zwilling_fakten ; mutation de la garde en mémoire → le Mitarbeiter passerait).
- Les écrans du bureau (Leitstand, Lage…) pour un profil bureau autre que la Leitung ne sont pas dans ce lot.

## DELTA (C2-SICHT-MA-DELTA, I103) — pose n essai c66236039a → **453bb89053** (fusion 112)

| Périmètre | Résultat |
|---|---|
| Migrations | 0 nouvelle ; 20261218595600 : 1 ligne de commentaire changée. Les 11 RPC ouvertes à authenticated : inchangées, rejouées sous JWT (sicht-ma-pglite 25/25) |
| pruefen.mjs c66236039a → 453bb89053 | 43 fichiers, 17 MA-erreichbar / lecteur selbst, `--check` = 0 (et 0 contre pose m) |
| A25 `terrain/kennungNamen.js` (Kennung → nom) | banc `sicht-ma-delta` : MA (selbst) « Du » / « eine Person » ; MA sans selbst, profil inconnu, règle non chargée : aucun nom ni id ; bureau : le nom, jamais la ville |
| A32 `ansicht/zweiter/` « Zweite Verantwortung » | porte = clé + `hatRecht("ansicht.entscheidungen")` : MA, compte sans profil, einsatzleiter, lohn → non ; chefin → oui. Sous JWT : droits de production sans mitarbeiter ; `zwilling_buero_offen_lesen` (candidats) MA → 42501, chefin → comptes du bureau seulement ; `zweiter_setzen` / `zweite_lesen` MA → 42501 même nommé en second |
| Correctif paie I100 (`reprise/c2-paie-zweiter-1219`) | **pas livré** à l'heure du lot (ls-remote) ; `sicht-ma-delta` fige le droit : il rougira si I100 le change |
| `keine-paie` sur 453bb89053 | **2 rouges PRÉEXISTANTS** (sans mes fichiers) : `ansicht/zweiter/zweiterStand.js → lib/rechte.js → lib/lohnKontoProfile.js` ; `audit104/HeuteZuerst.jsx → lib/fixProfileSicht1216.js → lib/roles.js → lib/lohnKontoProfile.js` (chemins seulement) — sujet de I100 |
