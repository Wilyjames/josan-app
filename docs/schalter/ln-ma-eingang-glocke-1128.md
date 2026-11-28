# Interrupteur `ln:ma_eingang_glocke_1128` — le dépôt du Mitarbeiter sonne chez le LN-Management

Audit de l'application, lot LN (M3, 28.11.2026), branche `m3/app-audit-ln`, partie de cc0c183f08.

- Où : `app_config.read_from["ln:ma_eingang_glocke_1128"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Serveur seul : migration `20261128210000_ln_ma_eingang_glocke.sql` (fonction `ln_ma_eingang_glocke_trg`, déclencheur `trg_97_ln_ma_eingang_glocke`, AFTER sur `app_state`, clé `state:ln`). Aucun client changé, aucun droit changé.

## Le défaut
L'écran MA dépose le LN par `MaPlan.upLn` (photo/PDF) et par « digital erfasst » (`maDesign2/plan/planGesten.js`). Ces deux chemins écrivent `state:ln` directement (rec `quelle: "mitarbeiter"`) et ne passent pas par `lnRepository.einreichen`, qui est le seul à poser la cloche `ln-eingereicht:<clé>` à `dispo:lnb`.
Mesuré en prod (lecture seule, 28.11.2026) : 0 cloche `ln_eingereicht` depuis le 30.10.2026, alors qu'au moins 8 dépôts MA ont eu lieu du 16.11 au 23.11. Le LN-Management ne voit le dépôt qu'en ouvrant son Postfach.

## AUS (défaut, livré ainsi)
La fonction rend dès la lecture de la clé : comportement d'aujourd'hui.

## AN
Une session Mitarbeiter écrit dans `state:ln` un rec `quelle: "mitarbeiter"`, `st` à `hochgeladen` ou `digital`, et l'état, le fichier ou l'horodatage est nouveau. Le serveur envoie alors, dans la même transaction et avec les droits du Mitarbeiter (`glocke_senden`), la cloche que pose le client du Sakra :
- même id `ln-eingereicht:<clé>` ;
- même `typ` (`ln_eingereicht`, ou `ln_korrigiert` après un refus, titre « … korrigiert — N. Prüfung ») ;
- même `ziel` (`view: ln`, semaine, Kasten, jour, `lnKey`, `eingereichtAm`).
Les retraits existants (acceptation, refus, retrait du dépôt) la retrouvent donc.
Les jours d'un même dépôt (même Kasten, fichier et heure) ne font qu'une cloche, sur le premier jour. Les recs `quelle: "sakra"` (chemin `lnRepository.einreichen`) ne sonnent pas deux fois. Le rejeu de la file hors ligne sonne au moment où l'écriture arrive. La cloche est best-effort : si elle échoue, le dépôt passe quand même.

## Banc
`src/__tests__/app-audit-ln/ln-ma-eingang-glocke-pglite.test.js` : clé AUS, AN (une cloche par dépôt, chantier et date), rejeu sans nouveauté, correction après refus, écriture hors session. Rouge avant : sans la migration, le cas AN ne trouve aucune cloche.

## Retour arrière
Retirer la valeur : `update public.app_config set value = value - 'ln:ma_eingang_glocke_1128' where key = 'read_from';`. Le déclencheur, lui, part par le ROLLBACK de la migration. La pose de la migration et l'allumage reviennent au coordinateur seulement, staging d'abord.
