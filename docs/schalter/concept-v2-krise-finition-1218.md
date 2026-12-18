# concept:v2_krise_finition_1218 — V2 · finitions de la crise (lot P-B de l'audit §09/§10 ; plan 1217, fenêtre P)

**Clé** : `read_from["concept:v2_krise_finition_1218"] = "an"` — AUS par défaut (absente). Lue côté écran seulement par
`src/modules/v2/ansicht/zwilling/kriseFinition.js` (`kriseFinitionAn`). Aucune migration, aucune lecture serveur.

**Profil** : wer die V2-Krise sieht — keine neue Sichtbarkeit; Beträge nur für die Geld-Profile (`src/modules/v2/anschluss/sicht.js`, `src/modules/v2/ansicht/zwilling/kriseFinition.js`).

**Audit** : `docs/plan-1217/audit/AUDIT-09-10.md` (lot P-B). Règle des montants : `fix:v2_geld_sicht_1218` (concept 16.5) — profils
Geld = `GELD_PROFILE` de `anschluss/sicht.js` (chefin, statistiker, projektmanager), lus pour le profil courant.

**Rückweg** : clé absente ou ≠ "an" → Krise, 16:40, chronologie, Belastungsprobe, Drei Pläne, Ziel suchen, Strategie rendent
exactement la même chose qu'avant (banc à l'octet, `zwilling-finition-1218.test.jsx`). Les fichiers V2 / TERRAIN touchés
(`V2Krise.jsx`, `krise/Krise1640.jsx`, `krise/KriseChronik.jsx`, `krise/KriseBelastung.jsx`) n'ont que des lignes complétées.

## Ce que fait la clé
- **Une seule vérité sur les montants (9.3)** : la carte « Drei Pläne » ne dit plus « nicht gemessen » pendant que la chronologie
  dit 465 €. Profil Geld : le montant de l'exemple, marqué « Beispielpreis (Testdaten) » (320 / 465 / 545 €), la même marque dans
  la chronologie. Hors Geld (ou sans profil) : **aucun €** dans aucun de ces écrans, « Betrag nicht freigegeben » ; l'écran de
  16:40 devient une vue sans montant (acquis, ouvert, repli, commandes) ; pas de plafond en € ni de saisie de coût.
- **Finitions de l'audit** : « A oder B » bleibt als fester Einsatz offen (9.2) ; Belastungsprobe : « P1 und P2 sind dieselbe
  Lösung » et « Vorher lag P2 +225 € über P0 » (9.4) ; à 16:25, le repli sur A et B et son prix (9.5) ; les identifiants en mots
  (« ein Bett », « Mietwagen V-L erhalten ») (9.6).

**Paie** : rien. Rien n'est écrit, réservé ni envoyé.
