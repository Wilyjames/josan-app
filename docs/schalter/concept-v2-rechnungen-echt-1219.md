# concept:v2_rechnungen_echt_1219 — V2 · Rechnungen aus den echten Tabellen (R25, concept §18.2 ; compte 2, I161)

**Clé** : `read_from["concept:v2_rechnungen_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/gedaechtnis/lesen/rechnungenEcht.js`, `rechnungenEchtAn`).

**Profil** : nur Geld-Profile (Chefin, Statistiker, Projektmanager; Recht `sonder.v2_betraege_sehen`) — Mitarbeiter und alle anderen Profile sehen keinen Betrag, es wird nichts gelesen.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, R25 (facture multi-chantiers, avoir, pas de double
encaissement) n'a que la copie ; avec elle, le rapprochement de `gedaechtnis/wirtschaft.js` tourne sur les vraies factures.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : aucune facture créée, confirmée ni stornée ; la paie n'est ni lue ni
importée (banc : graphe d'import parcouru, aucun fichier de paie atteint).

## Ce qui est lu (SELECT seul, tables existantes, aucune migration)

| Table (20260717300000_p4_ln_re_tables.sql) | Colonnes | Règle |
|---|---|---|
| `rechnungen` (:143) | id, nummer, betrag, storno | `storno` = avoir du montant entier ; montant négatif = avoir sans facture d'origine connue |
| `rechnung_zuordnungen` (:167) | rechnung_id, baustelle_id, betrag_anteil, bestaetigt_am | seule une Zuordnung CONFIRMÉE (`bestaetigt_am`) impute ; granularité réelle : la Baustelle |
| `app_state`, clé `state:rechnreg` (I161c) | value : `{ stand, rows: [{ nr, brutto, eingB, offen, status }] }` | le registre Rechnungsausgang, source réelle des encaissements (droits de lecture de 20261103180000:198, dont `ln.select`) ; base brute partout |

- Encaissements (I161c) : « Zahlungen (Rechnungsausgang, Stand …): eingegangen X € brutto · offen Y € · N Rechnungen ». Registre absent,
  illisible ou sans ligne → « Zahlungen: nicht gelesen », jamais 0 €.
- Pas de double encaissement : même facture deux fois « eingegangen », plus encaissé que facturé, facture stornée encaissée → un
  signal par facture, le montant compté une seule fois.
- `rechnung_register_zeilen` n'est **jamais** lue : copie OBSOLÈTE, REVOKE anon/authenticated (20261104100000_audit_q7_tote_kopien_revoke.sql).
- Table illisible ou VIDE → « nicht gelesen » (la RLS `ln.select` rend une liste vide à qui n'a pas le droit).
- Ni client (`kunde`), ni auteur affichés ; du registre, seule la date du Stand est montrée.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`), le droit `sonder.v2_betraege_sehen` (défaut : profils Geld).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_rechnungen_echt_1219"] = "aus"`) : `rechnungenEchtLesen` rend `{ aus: true }` sans
toucher le client, `RechnungenEcht` ne rend rien. Aucun hôte ne monte l'écran : l'App est identique, à l'octet. Rien n'est écrit en base, aucune
migration : rien à défaire. Retrait complet : supprimer `gedaechtnis/lesen/rechnungenEcht.js`, `ansicht/rechnungen/` et leur banc.

Banc : `src/__tests__/c2-echt-r-serie-1219/echt-r25-rechnungen-1219.test.jsx` (UTC et Berlin, contre-épreuve Kopie). Rapport : `docs/plan-1217/compte2/audit/ECHT-R-SERIE.md`.
