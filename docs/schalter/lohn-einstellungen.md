# Interrupteur `lohn:einstellungen` — l'écran Lohn › Einstellungen (P1 P49, train 42)

**Position par défaut : AUS.** Valeur qui allume : `"ein"` (lue par `lohnEinstellungenAn`, src/modules/lohn/einstellungen/repository.js).

## Ce qu'il change
| | AUS (prod, inchangé) | ein |
|---|---|---|
| Onglet « Einstellungen » dans Lohn | absent | présent, à côté de Konditionen |
| Lecture de `state:lohneinstellungen` | aucune (la porte refuse avant de lire) | les versions datées |
| Calcul de la paie | inchangé | inchangé tant qu'un réglage n'est pas relié (« Anbindung folgt ») |

L'écran montre chaque réglage de paie, avec sa valeur, sa source (Standard, « ab MM.JJJJ », Code fest, « Entschieden 14.11. »), son explication et son Verlauf. Un réglage relié se change par une NOUVELLE version : gültig ab (un mois ouvert), motif obligatoire, Vorschau avant Speichern et, pour les Stichtage, le Bundesland, la Minijob-Grenze et les seuils d'alerte, une confirmation. Une version n'est jamais changée ni retirée. Écrire demande le droit `lohn.einstellungen_pflegen` (Lohnmanager et Administrator) ; le serveur le contrôle par la garde du SQL P49 (A.mig).

## Bascule et retour (A seul, après la pose du SQL P49)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:einstellungen":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'lohn:einstellungen' where key = 'read_from';
```

## Bancs
- src/modules/lohn/einstellungen/__tests__/lohnein-t1.test.jsx : catalogue = inventaire, décisions du 14.11, une explication par réglage, confirmation, ajout seul, Vorschau, AUS (la porte refuse avant de lire, l'onglet manque, le calcul est identique avec ou sans versions).
- Banc pglite de la garde : avec le SQL P49 (travail/M3.paiea39/p49-sql/ sur le bus).
