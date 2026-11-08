# Lot E8 — les colonnes « fermables tout de suite » en CHECK NOT VALID

05.11.2026 · AUD-BACK-G6-013, suite d'E3 (`20261105010000_audit_e3_status_check.sql`) et d'E7
(`docs/BUSINESS-AUDIT-20261104-E7/status-schreiber.md`). **Préparé, rien n'est appliqué** : le lot est
soumis au propriétaire avant toute pose (staging puis prod).

- Migration : `supabase/migrations/20261105070000_audit_e8_status_check_12.sql` — 13 `CHECK … NOT VALID`,
  rejouable (nom vérifié dans un `DO`, un CHECK déjà validé n'est jamais redescendu), **aucun `VALIDATE`**,
  aucune ligne, aucun droit, aucun rôle touchés. Inscrite « ausstehend » dans
  `supabase/baseline/manifest-abweichungen.json` (`node scripts/db-manifest.mjs vergleich` → 0 écart).
- Mesure lecture seule : `node scripts/status-check-12-trocken.mjs` imprime un SQL
  `begin transaction read only; … rollback;` à coller dans l'éditeur SQL (staging, puis prod).
  Par contrainte (et par `quelle`/`teil` pour les tables KV4) : `zeilen`, `null_zeilen`, `leer_zeilen`,
  `verstoesse`, `werte_ausserhalb`, puis un total par contrainte avec `validierbar`. L'expression comptée est
  **celle du CHECK** (le banc prouve que `pg_get_constraintdef` rend la même définition).
  `--validate` imprime seulement la liste **commentée** des `alter table … validate constraint …;`.
- Banc : `src/__tests__/audit-e8/e8-status-check-12-pglite.test.js` (30 essais).
- Correctifs d'écrivain (lignes modifiées sur place, aucun compte de lignes ne bouge) :
  `notation/logic.js#stellungnahmeFehler` et `notation/repository.js#stellungnahmeStatus` refusent un statut
  hors `STELLUNGNAHME_STATUS` ; `supabase/functions/backfill/index.ts` (seul écrivain de
  `fahrzeug_dokumente`) borne `art` par `imEnum(…, DOK_ARTEN, "sonstiges")`.

## Le tableau

NULL : les colonnes KV4 sont générées (`daten ->> '…'`) ; une fiche sans la clé (collection sans statut)
donne NULL → **admis**. La chaîne vide `''` n'est posée par aucun écrivain → **refusée** dans les listes KV4.
Les tables de reprise ont déjà `NOT NULL` (sauf `von_status`).

| Colonne | Liste (CHECK) | Écrivain(s) vérifié(s) | NULL | Validate quand |
|---|---|---|---|---|
| `kraftstoff_kv_eintraege.status` | fuelreq/anfragen = `KRAFTSTOFF_STATUS` ; /belege = fehlt, eingereicht, geprueft ; /rueckzahlungen = offen, erledigt ; /lohnabzuege = vorgeschlagen, bestaetigt, abgelehnt, storniert ; tankbelegzuordnung = `ZUORDNUNG_STATUS` ; autres teile libres | `kraftstoff/repository.js` (tous les `status:` littéraux), `ln/managementRepository.js` (E7 `zuordnungMitStatus`) | admis | après `kraftstoff-status-leer-trocken.mjs` et ce script à 0 |
| `antraege_kv_eintraege.status` | sonstige_antraege/antraege = `ANTRAG_STATUS` ; **state:antraege non borné** | `antraege/repository.js` (création beantragt/kollege, transitions gardées par `antragUebergangFehler` ⊂ `ANTRAG_STATUS`) | admis | à 0 |
| `antraege_kv_eintraege.typ` | sonstige_antraege/antraege = `ANTRAG_TYP` (tausch, vorschuss) ; **state:antraege non borné** | création refusée hors `ANTRAG_TYP` (`antragFehler`) | admis | à 0 |
| `koordination_kv_eintraege.status` | todos = `TODO_STATUS` ; ziele = `ZIEL_STATUS` ; berichte = `BERICHT_STATUS` ; entscheidungen/-Aufschuebe sans statut | `koordination/repository.js` (`todoFehler`, garde `ZIEL_STATUS`, `istBerichtStatus`, « Unbekannter Status ») | admis | à 0 (fiches d'avant 02.09 possibles) |
| `ln_kv_anfragen.status` | offen, erledigt | `ln/anfrageRepository.js` `anfordern` / `erledigen` (seuls écrivains) | admis | à 0 |
| `notation_kv_eintraege.status` | notenVorschlaege = `VORSCHLAG_STATUS` ; stellungnahmen = `STELLUNGNAHME_STATUS` ; bewertungEreignisse/regeln sans statut | `notation/repository.js` (vorgeschlagen, `vorschlagEntscheidungFehler`) ; **corrigé ici** : `stellungnahmeSpeichern`/`stellungnahmeStatus` acceptaient n'importe quel statut | admis | à 0 |
| `fahrgemeinschaft_vorschlaege.status` | `FG_STATUS` | aucun écrivain depuis la reprise du 12.09 (`coalesce(…, 'Vorschlag')`) ; le KV écrit « Vorschlag » | NOT NULL | à 0 |
| `statistik_entscheidung_verlauf.status` | `ENTSCHEIDUNG_STATUS` + offen (`wirkungBewerten`) + `?` (reprise) | reprise du 12.09 seule | NOT NULL | à 0 |
| `todo_status_verlauf.von_status` | NULL ou `TODO_STATUS` | reprise du 12.09 (`nullif(von, '')`) | admis | à 0 |
| `todo_status_verlauf.nach_status` | `TODO_STATUS` + `?` | reprise du 12.09 (`coalesce(nach, '?')`) | NOT NULL | à 0 |
| `unterkuenfte.status` | `UNTERKUNFT_STATUS` (Aktiv, Voll, Nicht verfügbar, Beendet) | reprise du 12.09 (`coalesce(…, 'Aktiv')`) ; copie relationnelle morte (q7) | NOT NULL | à 0 |
| `steuerfall_antworten.art` | `FALL_ART` (abwesenheit, unterkunft) | reprise du 12.09 (segment de `fallSchluessel`) ; aucun INSERT client dans le code | NOT NULL | à 0 |
| `fahrzeug_dokumente.art` | `DOK_ARTEN` de `FuhrparkBereich.jsx` : uebergabeprotokoll, fahrzeugschein, versicherung, tuev, adac, rechnung, sonstiges | **corrigé ici** : `backfill/index.ts` copiait `clean(d.art)` ; la liste du commentaire de colonne (schein, protokoll…) était fausse | NOT NULL | à 0 |

**Écartée** : `finanz_ausgaben.typ` — aucun écrivain (ni client, ni reprise, ni fonction) ;
`AUSGABE_TYPEN` (lib/geld.js) n'est lu par aucun écran et la démo écrit « Miete/Lager », « Material » :
la liste du code n'est pas celle des données. À rouvrir quand un écrivain existera.

**Bornée à moitié** : `state:antraege` (Abwesenheit) dans `antraege_kv_eintraege` — statuts écrits par
`legacy/App.jsx` (eingereicht, in_pruefung, genehmigt, abgelehnt, storniert, rueckfrage), `zeitbefund`
(genehmigt), `abwesenheit` (storniert) ; types venus de l'écran (urlaub, krank, gespraech, sonstige…).
Liste candidate connue, mais à **mesurer** d'abord (clé ancienne) : pas de CHECK sur cette `quelle` ici.

## Ce que NOT VALID veut dire ici

- Les lignes existantes ne sont pas vérifiées ; toute ligne **insérée ou modifiée** l'est. Une ligne hors
  liste d'avant reste lisible, mais sa prochaine modification est refusée (23514) — y compris l'`UPDATE`
  d'un `ON DELETE SET NULL` quand un profil est supprimé (`created_by`, `wer_id`, `von`). D'où la mesure
  avant la pose, et le VALIDATE seulement à `verstoesse = 0`.
- KV4 : le miroir `kv4_spiegeln` écrit fiche par fiche ; une fiche refusée part dans `kv_spiegel_fehler`
  (23514) et **manque** dans la table (le banc le montre). Les écrivains client sont donc bornés avant.

## Ordre proposé

1. `node scripts/status-check-12-trocken.mjs` sur staging puis prod (lecture seule).
2. Une contrainte à `verstoesse > 0` : élargir la liste aux valeurs mesurées (décision) ou la retirer du lot.
3. Pose de la migration (décision du propriétaire), staging puis prod ; retirer la ligne « ausstehend »
   après la pose et le manifeste réécrit.
4. `node scripts/status-check-12-trocken.mjs --validate` : décommenter un `VALIDATE` à la fois, seulement là
   où la mesure dit 0 (staging ET prod).
