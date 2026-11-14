# Interrupteur `lohn:einstellungen` — l'écran Lohn › Einstellungen (P1 P49, train 42)

**Position par défaut : AUS.** Valeur qui allume : `"ein"` (lue par `lohnEinstellungenAn`, src/modules/lohn/einstellungen/repository.js).

## Ce qu'il change
| | AUS (prod, inchangé) | ein |
|---|---|---|
| Onglet « Einstellungen » dans Lohn | absent | présent, à côté de Konditionen |
| Lecture de `state:lohneinstellungen` | aucune (la porte refuse avant de lire) | les versions datées |
| Calcul de la paie | inchangé (constantes du code, à l'octet ; rien n'est lu au démarrage) | une version « gültig ab » ≤ mois du calcul remplace la constante, pour les réglages reliés seulement (les autres : « Anbindung folgt ») |

L'écran montre chaque réglage de paie, avec sa valeur, sa source (Standard, « ab MM.JJJJ », Code fest, « Entschieden 14.11. »), son explication et son Verlauf. Un réglage relié se change par une NOUVELLE version : gültig ab (un mois ouvert), motif obligatoire, Vorschau avant Speichern et, pour les Stichtage, le Bundesland, la Minijob-Grenze et les seuils d'alerte, une confirmation. Une version n'est jamais changée ni retirée. Écrire demande le droit `lohn.einstellungen_pflegen` (Lohnmanager et Administrator) ; le serveur le contrôle par la garde du SQL P49 (A.mig).

## Bascule et retour (A seul, après la pose du SQL P49)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"lohn:einstellungen":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'lohn:einstellungen' where key = 'read_from';
```

## Bancs
- src/modules/lohn/einstellungen/__tests__/lohnein-t1.test.jsx : catalogue = inventaire, décisions du 14.11, une explication par réglage, confirmation, ajout seul, Vorschau, AUS (la porte refuse avant de lire, l'onglet manque, le calcul est identique avec ou sans versions).
- Banc pglite de la garde : avec le SQL P49 (travail/M3.paiea39/p49-sql/ sur le bus).

## Liaison au calcul (P1 P49, 14.11)
- Feuille `src/lib/lohnEinstellungenWirkung.js` : `lohnEinstellungWert(clé, date|mois, standard)`. AUS = le standard passé par l'appelant. EIN = la version la plus récente dont `gueltigAb` ≤ mois ; sans date ou valeur illisible = standard. La liste est posée par la porte (lecture, écriture) et par l'hôte au démarrage (ligne App.jsx l.1626, `travail/M4/lignes/T42/P1-P49.txt`). Le cache des Einsätze est prévenu (`einsatzWelt`).
- Relié : **A9 fz.ganzeSchicht** (`lnOptimierung.zuschlagStundenOpt`).
- Prêt, en attente d'une ligne au porteur : **F1 minijob.grenze** (`minijobGrenze(sd, monat)` ; `nachweis.js` doit passer le mois — zone LM).
- À relier par lignes au porteur : A5/A6/A11 (Stichtage, `lnAbgleich.js`), A14 mindest.tagMinuten et A15 LN-VMA (`lohn.js`), A12 Bundesland (pas de lecteur au gel).
- **A8 (Nachtzuschlag-Deckel) n'est pas réglable** : c'est Q4, refusé par le propriétaire → ligne « Code fest ».
- Banc : `src/modules/lohn/einstellungen/__tests__/lohnein-wirkung.test.js` (AUS identique sur un mois entier, EIN F1/A9).
