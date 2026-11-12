# Interrupteur `verlauf.lohn_maske_serveur` — G10 (masque du Fixgehalt du Verlauf, côté serveur)

État 11.11.2026 · M2.chef-serveur-2 · faute G10 (GESAMT-K4 ; docs/AUDIT-1111/lohn.md n° 72).
Migration `20261111429910_g10_verlauf_lohn_maske_serveur.sql`. **Défaut : AUS** (clé absente).
Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["verlauf.lohn_maske_serveur"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : chaque chemin de lecture rend, octet pour octet, ce qu'il rend aujourd'hui.
- **EIN** (`'ein'`) : pour tout profil **sans** `lohn.betraege_lesen` (le critère des RPC du journal), le Fixgehalt ne sort plus par aucun chemin.

## Ce qui ferme (mesuré, droits de production)

| Chemin | AUS (aujourd'hui) | EIN |
|---|---|---|
| `verlauf_seite`, `verlauf_gezielt`, `verlauf_zu_refs`, `verlauf_richtigstellungen` | la ligne `buero_kondition(_entfernt)` est masquée, mais **sa Richtigstellung** rend le montant (vorher, nachher, `details.richtig`) — Teamleiter, Einsatzleiter, QM | la correction se tait comme au client (`lohnMaske.js#korrekturOhneBetrag`) : vorher → `verlauf_ohne_fixgehalt`, nachher « — », `details.richtig` « — » |
| `event_log` en direct (REST, policy `event_log_select`, droit `verlauf.select`) | ligne brute, Fixgehalt en clair — Teamleiter, QM | les lignes de Fixgehalt et leurs corrections ne se lisent plus en direct (les RPC les rendent masquées) |
| journal KV `app_state` `state:eventlog`, `_tag_*`, `_archiv_tag_*` (droit `ansicht.verlauf`) | entrées brutes — Teamleiter, QM | une tranche qui porte une ligne de Fixgehalt (ou sa correction) n'est plus lisible ; les autres tranches restent |

La liste est celle du client, mot pour mot : `GEHALT_AKTIONEN` = `buero_kondition`, `buero_kondition_entfernt` ; une correction l'est si `details.vorher.aktion` **ou** `details.korrigierteAktion` en fait partie (`korrigiertGehalt`). Banc de comparaison client ↔ serveur : ④ du banc ci-dessous.

Les **taux horaires par personne** restent l'affaire de l'interrupteur n° 26 (`verlauf:lohnsatz_maske`, `docs/schalter/verlauf-lohnsatz-maske.md`) — EIN ne les touche pas. Les deux posés : plus aucun montant par aucun chemin, KV compris (n° 26 seul ne ferme pas le KV).

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)

- Teamleiter, QM : ne voient plus le Fixgehalt d'une personne (correction, lecture directe, KV). Ils voient toujours la ligne (qui, quand, sur qui, modus) par le Verlauf.
- Einsatzleiter : ne voit plus le montant d'une correction de Fixgehalt.
- Les autres profils sans droit : rien (ils ne lisaient déjà aucune ligne Lohn).
- Master, Geschäftsführung, Lohn (`lohn.betraege_lesen`), Mitarbeiter, anon : **rien ne change**.

Réserve : une tranche KV fermée l'est entière pour ce lecteur ; ses entrées restent lisibles par `verlauf_seite` si elles ont été reprises en table (`verlauf_uebernahme_aus_kv`, la lesematrice `state:eventlog*` est « scharf » depuis la reprise). Une entrée KV jamais reprise ne se verrait plus du Teamleiter/QM.

## Bascule

```sql
-- EIN
update public.app_config set value = value || '{"verlauf.lohn_maske_serveur":"ein"}'::jsonb where key = 'read_from';
-- Retour arrière (AUS)
update public.app_config set value = value - 'verlauf.lohn_maske_serveur' where key = 'read_from';
```

Contrôle (Staging, EIN) : en Teamleiter, `select count(*) from event_log where aktion like 'buero_kondition%'` → 0 ; le Verlauf montre une correction de Fixgehalt « — → — ». En Lohn : montant en clair.

## Bancs

- `src/__tests__/m2-zero-g10/g10-verlauf-maske-serveur-pglite.test.js` — ⓪ mesure prod (rouge documenté), ① AUS octet pour octet (19 comptes × 6 chemins), ② EIN, ③ témoins, ④ client ↔ serveur, ⑤ rejouable / forme / ROLLBACK.
- `src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js`, `n490-lohnsatz-maske.test.js`, `src/__tests__/w4/`, `src/__tests__/lot-l-sicherheit/`, s2.

## Retour arrière

Retirer la clé (AUS) : effet immédiat, aucune donnée touchée. En dernier recours : réappliquer `verlauf_wert_maske`, `verlauf_details_maske`, `verlauf_direkt_verdeckt`, `app_state_lesbar` sans les branches marquées `/* 20261111429910 */`.
