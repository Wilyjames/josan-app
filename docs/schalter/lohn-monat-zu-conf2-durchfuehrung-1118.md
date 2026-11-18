# Interrupteur `lohn:monat_zu_conf2_durchfuehrung_1118` — le mois clos fermé au serveur pour la Bestätigung et la Durchführung (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_zu_conf2_durchfuehrung_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_monat_zu_conf2_ds_an()` (migration `20261118140000_lohn_monat_zu_conf2_durchfuehrung.sql`). Interrupteur SERVEUR.
**Seul M6 allume.** Ordre : migration posée (AUS : rien ne change), staging, puis prod.

## Pourquoi
Ticket M6 (défaut de paie confirmé CTRL, 18.11.2026) : la garde de mois clos ne couvrait que `plan:week:*` ; le refus « mois clos » de la Durchführung n'existait que dans l'écran (`korrekturKontext`). Une écriture directe sous des claims de compte pouvait changer la Bestätigung (`state:conf2`, lue par la paie via torBestaetigt) ou la Durchführung (`state:durchfuehrung`, lue par wirkungVon) d'une Schicht d'un mois clos.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Aucune garde de mois sur `state:conf2` et `state:durchfuehrung` au serveur. | Déclencheur `trg_17_lohn_monat_conf2_ds` (BEFORE INSERT OR UPDATE sur `app_state`, clés `state:conf2`, `state:durchfuehrung` et `demo:`) : pour une session de COMPTE (claims, rôle ≠ service_role), toute Schicht `b<bi>:t<d>` dont l'entrée naît, disparaît ou change et dont le jour (lundi de la semaine — `plan:week:<tag>.monday`, sinon le tag — + d) tombe dans un mois clos (`lohnmonat_geschlossen`, la source de la paie et de la garde du plan) → 42501 « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ». Les entrées inchangées passent ; un mois rouvert passe ; service_role et SQL ne sont pas jugés. | écriture refusée (serveur) — aucun calcul ne change | `lohn-1117/monat-zu-conf2-ds-pglite`, `lohn-1117/monat-zu-zuweisung-rpc-pglite` |

## Le chemin des RPC (point 5a)
Les RPC `schicht_bestaetigen` / `schicht_ablehnen` / `woche_bestaetigen` (`rpc_schicht_antwort`, 20261106150600) écrivent la table `zuweisungen`, pas `state:conf2`. Même interrupteur, même garde : déclencheur `trg_17_lohn_monat_zuweisung` (BEFORE INSERT OR UPDATE sur `zuweisungen`). Session de COMPTE seulement ; une écriture INDUITE (déclencheur d'une autre table) est jugée comme une écriture directe (R-a, M3 : l'absence approuvée qui passe une Schicht verte d'un mois clos en « pendeln » → 42501 ; la version de Schicht induite ne touche aucune colonne de Bestätigung et passe) ; seule la DIFFÉRENCE d'une colonne de Bestätigung (`status`, `bestaetigte_version`, `antwort_am`, `ablehnungsgrund`, `quelle`, `whatsapp_validiert_von`, `schicht_id`) est jugée — une réécriture identique passe ; jour = `schichten.datum` ; mois clos → 42501, même message. Le jugement de l'écriture INDUITE vient d'une migration NEUVE, `20261118140500_lohn_monat_zuweisung_garde_induit.sql` (create or replace de `lohn_monat_zuweisung_garde` sans le passe-droit `pg_trigger_depth() > 1`) ; `20261118140000` reste octet pour octet celle de 69043e5814. Un déplacement de zuweisung (`schicht_id` change) est jugé sur l'ancienne ET la nouvelle Schicht (R-c). Rollback de 140500 seule : rejouer la fonction de 140000. Banc : `lohn-1117/monat-zu-zuweisung-rpc-pglite`.

## Le jour d'une Schicht (R-b)
Le jour = `monday` de `plan:week:<tag>` lu en heure de Berlin (+ t<d>) ; le tag ne sert que si la semaine manque. Banc : Wechselwoche réelle d'octobre 2026 (monday `2026-10-25T23:00:00.000Z`) et semaine du passage (19.10–25.10). Le refus nomme le mois : « Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen ».

## Avant de basculer (lecture seule)
```sql
select value ? 'lohn:monat_zu_conf2_durchfuehrung_1118' as schon_da from public.app_config where key = 'read_from';
select count(*) as geschlossene_monate from public.monatsabschluesse where kanal = 'baustelle' and status = 'geschlossen';
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:monat_zu_conf2_durchfuehrung_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, compte Lohn) : une Durchführung d'une Schicht de novembre s'écrit ; la même d'un mois clos → message « Monat … ist abgeschlossen » et rien d'écrit ; le mois rouvert → elle s'écrit.
Retour en arrière : supprimer l'entrée.
