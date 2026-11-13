# Schalter `read_from["smart.ki_knopf"]` — der Knopf „Assistent KI: an / aus“ (SMART, Zug 36, vorbereitet, NICHT umgelegt)

M2.smart-ki, 12.11.2026. Plan validé par M2 (17:43Z, …ckl7 + …bcjr).
Migration : `supabase/migrations/20261113432960_smart_ki_schalter.sql` (droit neuf `sonder.josan_ki`, RPC `smart_ki_setzen`).
Code : `src/modules/smart/kiSchalter.js`, `src/modules/smart/components/KiSchalter.jsx`, monté dans
`src/modules/assistent/components/AssistentFrage.jsx` (écran « Josan-Assistent », taille `gross`).
Bancs : `src/__tests__/smart-srv/smart-ki-setzen-pglite.test.js` (16 profils + anon, serveur),
`src/modules/smart/__tests__/ki-schalter-sichtbar.test.jsx` (16 profils, écran).

## Deux interrupteurs, deux rôles

| Clé | Rôle |
|---|---|
| `smart.kein_modell` (fiche `smart-kein-modell.md`) | Le RÉGLAGE : `"ein"` = aucun appel au modèle. C'est lui que le bouton change. |
| `smart.ki_knopf` (cette fiche) | L'AUS de la FONCTION « bouton » : sans lui, aucun bouton, et `smart_ki_setzen` refuse (42501). |

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute : kein Knopf (DOM byte-gleich), `smart_ki_setzen` → 42501 für alle, `read_from` bleibt unberührt. |
| `"ein"` | Wer `sonder.josan_ki` trägt (Standard : Administrator, Geschäftsführung) sieht im Josan-Assistenten „Assistent KI: an / aus“. Der Klick ruft `smart_ki_setzen(p_an)` : `an` entfernt `smart.kein_modell`, `aus` setzt es auf `"ein"`, in EINER Anweisung, andere Schlüssel bleiben ; eine Zeile `event_log` (`smart.ki_schalter`, vorher/nachher/von). |

Kein Recht wird entzogen. Das Recht `sonder.josan_ki` ist neu und öffnet nur diese RPC.
Andere Browser lesen die Änderung mit ihrem Cache von `read_from` (höchstens 5 Minuten).

## Reihenfolge

Migration 432960 (A.mig, Koordinator) → App mit dem Knopf → Staging : Zählung → Umlegen → Probe GF → Prod nach GO.

## Zählung (nur lesend)

```sql
select value->>'smart.ki_knopf' as knopf, value->>'smart.kein_modell' as kein_modell, (select count(*) from public.role_permissions where permission = 'sonder.josan_ki') as rollen from public.app_config where key = 'read_from';
```

Erwartet vor dem Umlegen : `knopf` null, `rollen` 2 (administrator, geschaeftsfuehrung).

## Umlegen

```sql
update public.app_config set value = value || '{"smart.ki_knopf": "ein"}'::jsonb where key = 'read_from' returning value->>'smart.ki_knopf' as v;
```

Der Code liest genau `"ein"` (`git grep "smart.ki_knopf"` : `kiSchalter.js`, Migration 432960).

## Zurück

```sql
update public.app_config set value = value - 'smart.ki_knopf' where key = 'read_from';
```

Danach : kein Knopf, `smart_ki_setzen` → 42501. Der Stand von `smart.kein_modell` bleibt, wie er zuletzt gesetzt war
(zurück zu „wie heute“ : `smart-kein-modell.md`, Abschnitt Zurück).
