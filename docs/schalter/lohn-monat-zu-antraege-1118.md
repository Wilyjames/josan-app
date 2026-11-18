# Interrupteur `lohn:monat_zu_antraege_1118` — le mois clos fermé au serveur pour les absences (state:antraege) (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_zu_antraege_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `public.lohn_monat_zu_antraege_an()` (migration `20261118160000_lohn_monat_zu_antraege.sql`). Interrupteur SERVEUR.
**Seul M6 allume.** Ordre : migration posée (AUS : rien ne change), staging, puis prod.

## Pourquoi
Ticket M3 (a), 18.11.2026 : la garde de mois clos des Anträge n'existait qu'à l'écran (`abwesenheitMonatsWache`). Avec « Korrektur mit Grund », ou par une écriture directe sous des claims de compte, une absence (Urlaub/Krank) d'un mois clos pouvait être approuvée, annulée ou déplacée ; la paie la lit. Décision M3 : une absence d'un mois clos passe par la RÉOUVERTURE du mois, comme `state:conf2` (`20261118140000`).

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Aucune garde de mois sur `state:antraege` au serveur. | Déclencheur `trg_19z_lohn_monat_antraege` (BEFORE INSERT OR UPDATE sur `app_state`, clés `state:antraege` et `demo:state:antraege` ; il tire après les gardes existantes de la clé, un refus d'aujourd'hui garde son code) : pour une session de COMPTE (claims, rôle ≠ service_role), un Antrag `urlaub`/`krank` « genehmigt » avant OU après l'écriture, dont `status`, `von`, `bis` ou `typ` change (ou qui disparaît), et dont l'ancienne ou la nouvelle période touche un mois clos (`lohnmonat_geschlossen`) → 42501 « Monat … ist abgeschlossen — zuerst den Monat wieder öffnen ». Passent : demande déposée ou refusée sans approbation, commentaire, réécriture identique, autre type, mois rouvert, service_role et SQL. | écriture refusée (serveur) — aucun calcul ne change | `lohn-1118/monat-zu-antraege-pglite` |

## Avant de basculer (lecture seule)
```sql
select value ? 'lohn:monat_zu_antraege_1118' as schon_da from public.app_config where key = 'read_from';
```
## Basculer
```sql
update public.app_config set value = value || '{"lohn:monat_zu_antraege_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, compte décideur) : un Urlaub de novembre s'approuve ; le même en mois clos → message « Monat … ist abgeschlossen » et rien d'écrit ; le mois rouvert → il s'approuve.
Retour en arrière : supprimer l'entrée.
