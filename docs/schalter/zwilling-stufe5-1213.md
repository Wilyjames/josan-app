# zwilling:stufe5_1213

**Clé** : `read_from["zwilling:stufe5_1213"] = "an"` (AUS par défaut), **en plus** de `zwilling:regler_1213`. Z1, A5 :
le niveau 5 de l'autonomie (KONZEPT ch. 14, « Observateur — le Zwilling ajuste ses propres seuils »).

**Serveur** (`20261213775000_zwilling_stufe5.sql`, additif ; `20261213090000` n'est pas réécrite) :
- deux tables neuves, RLS, aucun accès direct, classes `system` : `zwilling_stufe5` (Schwelle et Grenzen d'une ligne,
  jamais effacée, `aktiv = false`) et `zwilling_stufe5_anpassung` (chaque ajustement, avant / après / pourquoi, défaire
  marqué, jamais effacé) ;
- **lignes éligibles** (liste fixe, par ancre du catalogue) — seules celles dont l'action a un seuil réglable :
  | ancre | Frist ajustée | unité | mesure (28 jours, ≥ 5 cas) |
  |---|---|---|---|
  | regel `aufgabe_ueberfaellig` | relance `aufgabe_eskalation` (hier 24 h) | stunden | médiane fait ouvert → clos |
  | modell `nachtrag` | relance `nachtrag` | tage | médiane « eingereicht » → décidé (`nachtrag_verlauf.ts`) |
  | regel `nachweis_laeuft_ab` | vorwarnung `nachweis` | tage | médiane fait ouvert → clos |
  jamais paie (modul lohn), jamais fait protégé, jamais Geld. Pas ici : avances TÜV / Führerschein (trois paliers qui
  doivent rester décroissants), `veraltet` (aucun historique daté). Toute autre ligne : **23514** « Diese Zeile hat keine
  einstellbare Schwelle » ;
- `zwilling_stufe5_setzen(id, min, max, grund)` — Geschäftsführung seule (42501) ; niveau 4 déjà tenu (23514) ; même
  historique que la montée au niveau 4 (**23P01**, la règle d'hier : ≥ 30 exécutions, ≤ 5 % corrigées, 0 erreur) ; bornes
  entières, 1 ≤ min ≤ max ≤ 720 h / 90 j (22023). `zwilling_autonomie_setzen(id, 5)` y passe (bornes déjà posées, sinon
  22023) ; redescendre sous 5 éteint la ligne ;
- **ajustement** `zwilling_stufe5_anpassen` (service) appelé **au moment de la mesure** par `zwilling_autonomie_messen`
  (le mécanisme existant ; aucun planificateur neuf), au plus une fois par 20 h et par ligne : médiane arrondie au-dessus,
  **bornée** par min / max, écrite en Frist `firma` (`herkunft = abgeleitet`) ; journal `zwilling_regler_verlauf`
  (`von_profil = zwilling`, avant, après, « Zwilling, Stufe 5: Median … (n Fälle)[, begrenzt auf a–b] ») ; un échec ne
  touche jamais la mesure. Ligne eig = true (herkunft `inhaberin`) : seulement si la Geschäftsführung a posé le niveau 5
  elle-même (vérifié à chaque ajustement) ; le catalogue n'est jamais modifié ;
- **défaire** `zwilling_stufe5_rueckgaengig(anpassung, grund)` — Leitung (Geschäftsführung, Administrator) : la dernière
  anpassung, tant que la Frist vaut encore ce que le Zwilling a écrit ; valeur d'avant rendue (ou Frist `aktiv = false`
  s'il n'y en avait pas) ; journal ; la ligne reste tranquille 7 jours ;
- `zwilling_stufe5_lesen()` — tout le bureau : lignes à seuil, valeur en vigueur, bornes, mesure, dernier ajustement ;
- plafond (`zwilling_autonomie_grenze`) : 5 pour une ligne éligible, clé allumée ; sinon celui d'hier.
- Aucune donnée de paie lue, aucun montant : seulement des dates.

**Client, AN** : onglet « Selbstständigkeit » du Regler (ancien et premium) — la ligne affiche « Stufe 5 · passt eigene
Schwellen an », la Schwelle en clair, ce qui vaut, les Grenzen (boutons − / +), la mesure, le dernier ajustement
(avant → après, pourquoi, quand) et « Rückgängig ». La marche 5 devient cliquable quand le niveau 4 est tenu, l'historique
suffit et les Grenzen sont posées. Libellé « Zwilling (Stufe 5) » dans le Verlauf.

**AUS** : plafond 4, « Stufe 5 gibt es noch nicht » (0A000), la marche 5 « bald », aucune lecture, aucune mesure ne
déclenche rien ; les portes neuves répondent 55000.

**Bancs** : `src/modules/zwillingRegler/stufe5/__tests__/stufe5-1213-pglite.test.js` (serveur, arbre entier : refus hors
seuil, sans historique, ajustement dans les bornes seulement, journal, défaire, eig, inverse),
`src/modules/zwillingRegler/stufe5/__tests__/stufe5-1213-schirm.test.jsx` (écran).

**Retour** : `read_from` sans la clé ; inverse serveur (corps d'hier rendus, portes fermées, rien d'effacé) :
`supabase/rollback/20261213775000_zwilling_stufe5_inverse.sql`.
