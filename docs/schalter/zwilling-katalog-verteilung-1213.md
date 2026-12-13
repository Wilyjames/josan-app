# zwilling:katalog_verteilung_1213

**Clé** : `read_from["zwilling:katalog_verteilung_1213"] = "an"` (AUS par défaut). Z1, étape 1 du Josan Zwilling.

**Pourquoi** (propriétaire, mission Z1 du 13.12, concept ch. 3) : le catalogue (KATALOG-1213, 1535 lignes : chaque
décision, action et alerte de l'app avec ses profils destinataires) devient la table de distribution UNIQUE. Les 91 lignes
choisies par la propriétaire (`eig`) sont reprises telles quelles (`herkunft = inhaberin`).

**Serveur** (`20261213030000_zwilling_katalog_verteilung.sql`, additif, RLS, aucune table existante modifiée) :
- tables `zwilling_katalog`, `zwilling_vertretung`, `zwilling_anker`, `zwilling_katalog_verlauf` — aucun accès direct ;
- `zwilling_verteilung(id)` : « cette ligne va à quels profils, donc à quelles personnes aujourd'hui » ; titulaire absent
  (fenêtre d'absence du Tagesbericht) → la Vertretung du profil ; sans Vertretung : `ohne_vertretung` ;
- `zwilling_katalog_stand()` (la file de chaque poste), `zwilling_katalog_lesen()` (l'écran de réglage),
  `zwilling_katalog_setzen` / `zwilling_vertretung_setzen` (Geschäftsführung et Administrator seulement, journal),
  `zwilling_meine_ablaeufe()` (étapes ouvertes des Abläufe dont la ligne du modèle nomme mon profil ; titre seul).
- Clé AUS : toutes les portes répondent 55000.

**Client, AN**
- `src/lib/entscheidungen.js` : la file (Kompass, bande, pastilles du menu, Lage) donne EN PLUS à chaque profil ce que le
  catalogue lui adresse, et ce que reçoit un profil absent qu'il remplace aujourd'hui. Rien n'est retiré (étape 8). Les
  droits restent ceux du profil réel ; les faits de paie et d'absence (`ZWILLING_GESCHUETZT`) ne vont jamais au-delà de
  l'écran d'origine. Un fait reçu par le catalogue dont l'écran n'est pas au menu se range dans la Lage.
- « Mein digitaler Zwilling » (vue Fokus) : les étapes que le catalogue m'adresse, « zur Kenntnis », comptées ; la carte
  « Verteilung nach Katalog » (Geschäftsführung, Administrator) ouvre le réglage : lignes, Vertretung, Verlauf.
- Lage : « Alles erledigt » / « Alles im grünen Bereich » seulement si les portes du plan ET la file du Kompass sont à
  zéro, la file lue, aucune source muette ; sinon « n Punkte warten auf dich » ou « Noch nicht alles gemessen ».

**AUS** : à l'octet comme avant (aucune lecture serveur, aucune entrée, la file d'hier).

**Bancs** : `src/modules/zwillingRegler/__tests__/katalog-verteilung-1213.test.js` (file, AUS = hier, Vertretung,
protection paie/absence, rattachement, migration à jour) ; `…-pglite.test.js` (serveur sur l'arbre entier) ;
`…-schirm.test.jsx` (écrans).

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes. Inverse serveur (ferme les portes, n'efface
rien) : `supabase/rollback/20261213030000_zwilling_katalog_verteilung_inverse.sql`.

## Correctif du 13.12.2026 (audit A, 13) — migration `20261213110500_zwilling_ausfall.sql`
- `zwilling_katalog_setzen` : une ligne `herkunft = inhaberin` (choix de la propriétaire) ne se règle que par la Geschäftsführung ; tout autre profil, l'Administrator compris : 42501.
- Écran Verteilung : chaque ligne porte sa marque (« Vorschlag », « Entscheidung der Inhaberin », « Vom Administrator geändert ») ; sur une ligne de la propriétaire, « Ändern » est désactivé pour qui n'est pas la Geschäftsführung, avec la raison en `title`.
- Bancs : `katalog-verteilung-1213-schirm.test.jsx`, `katalog-verteilung-1213-pglite.test.js`, `src/modules/zwillingZustand/__tests__/ausfall-1213-pglite.test.js` ④.
