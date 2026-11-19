# `ui:abgelehnt_grund_server_1119` — le bandeau « vom Server abgelehnt » dit la vraie cause

**État livré : AUS.** Ticket M6 a50h (19.11.2026). Interrupteur CLIENT, aucune migration.

## Le constat
Quand le serveur refuse une écriture (42501) parce que le mois est clos (« Monat AAAA-MM ist abgeschlossen —
zuerst den Monat wieder öffnen », gardes de mois clos), la file met la saisie de côté (Papierkorb) et le
bandeau de la OfflineLeiste dit « N Eingabe vom Server abgelehnt — <Modul> — keine Berechtigung. Nicht
gespeichert … ». La cause est fausse : la personne a le droit, c'est le mois qui est fermé. Le toast, lui,
montrait déjà le message du serveur.

| | Mise de côté (`verweigertBeiseitelegen`) | Bandeau |
|---|---|---|
| **AUS** | comme aujourd'hui | « … — keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts. » |
| **AN** | garde aussi `serverGrund` : le message du refus, une ligne, 200 signes au plus | mois clos → « … — Monat AAAA-MM ist abgeschlossen — zuerst den Monat wieder öffnen. Nicht gespeichert — … » ; autre message de garde connu → ce message ; refus générique de Postgres (RLS, « permission denied »…) ou aucun message → « keine Berechtigung » comme aujourd'hui |

Le libellé du Papierkorb lui-même (`BEISEITE_GRUND`, « Vom Server abgelehnt (keine Berechtigung) … ») n'est pas
touché : c'est une marque interne de tri. Le texte copié (« Kopieren ») non plus.

## Fichiers
- `src/lib/abgelehntGrund.js` (neuf) — la clé, `serverGrundAus`, `abgelehntUrsache`.
- `src/lib/storage.js` — le refus suit jusqu'à `verweigertBeiseitelegen` (même nombre de lignes).
- `src/components/OfflineLeiste.jsx` — le bandeau (même nombre de lignes).

## Bancs
- `src/__tests__/ui-texte-1119/abgelehnt-grund-server.test.js` — vrai chemin de la file (refus, nouvel essai, mise de côté), AUS / AN mois clos / AN RLS ; choix de la cause.
- `src/__tests__/ui-texte-1119/abgelehnt-grund-band.test.jsx` — le vrai bandeau rendu, AUS et AN.

## Allumage / retour
`read_from["ui:abgelehnt_grund_server_1119"] = "an"` ; retour : retirer la clé. Les `serverGrund` déjà gardés
restent au Papierkorb de l'appareil et ne sont plus lus.
