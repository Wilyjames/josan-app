# Interrupteur `read_from["todo:fremde_abteilung_sperre"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-04)

13.11.2026. Aucune migration : la garde vit dans le client (`src/modules/todo/aufgabe.js`, `fremdeAbteilungGesperrt`).
Faute : `docs/AUDIT2-1113/a2-gestes.md` A2-gestes-04 (MAJEUR, droit trop large).
Bancs :
- `src/__tests__/audit2-1113/a2-gestes/a2-gestes-04-fremde-abteilung-oeffnet-aufgabe.test.js` (constat ; reste ROUGE tant que AUS, vert EIN) ;
- `src/__tests__/audit2-1113/a2-gestes/a2-gestes-04b-fremde-abteilung-schalter.test.js` (AUS = aujourd'hui ; EIN = refus ; porteur, poseur, GF gardent leurs gestes).
État : **AUS partout** (aucune entrée). AUS = la prod d'aujourd'hui, au bit près (`fremdeAbteilungGesperrt` rend `false` sans lire autre chose).

## Ce que l'interrupteur change (EIN)
Dans « Meine Aufgaben » (AufgabePanel) et à la porte `koordinationRepository.todoStatus` (qui appelle `aufgabeStatusFehler`) :
un profil qui n'est **ni** l'Abteilung porteuse (`besitzerRolle`), **ni** le poseur (`aufgabePoseur`), **ni** `sonder.koordination_ueber`
ne peut plus passer une tâche à `offen`, `zugewiesen`, `in_arbeit` ou `blockiert`. Refus : « Nur die zuständige Abteilung (oder wer die Aufgabe gegeben hat) ändert ihren Stand ».
Le panneau ne lui offre plus que « Zuweisen » (décision D1 du 11.11 : visibilité et Zuweisen pour tous).

Inchangé : « Erledigen », « Prüfen », « Zur Nachbesserung » (gardes existantes) ; « Wieder öffnen » d'un état final (GF/Admin) ;
une tâche confiée à une PERSONNE sans Abteilung (`besitzerRolle` vide) reste ouverte à tous, comme `darfAufgabeMelden` ; la visibilité.

## Qui perd quoi
Tout profil Dispo **étranger** à la tâche (exemple du banc : Kraftstoff sur une tâche Lohn posée par le Teamleiter) perd
« Starten », « Blockieren » et le retour à « Offen ». C'est le geste fautif : il effaçait `erledigtAm` d'un travail rendu
et le sortait de « Zu prüfen » chez le poseur. Le porteur, le poseur et la GF / Administrator (`sonder.koordination_ueber`) ne perdent rien.

## Allumer
```sql
update public.app_config set value = value || '{"todo:fremde_abteilung_sperre": "an"}'::jsonb where key = 'read_from';
```
Ordre : staging → observation → prod. Le client relit `read_from` toutes les 5 minutes.

## Observer
Journal client : aucun refus « Nur die zuständige Abteilung … ändert ihren Stand » attendu d'un porteur, d'un poseur ou de la GF.

## Retour
```sql
update public.app_config set value = value - 'todo:fremde_abteilung_sperre' where key = 'read_from';
```
Immédiat, sans deploy.

## Limites connues
- Garde client seulement : une écriture REST directe de `state:koordination` n'est pas jugée ici (comme les autres gardes de `aufgabeStatusFehler`).
