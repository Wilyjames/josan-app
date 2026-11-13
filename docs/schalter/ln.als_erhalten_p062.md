# Interrupteur `read_from["ln.als_erhalten_p062"] = "an"` (M1.ba-13, audit LN, FAUTE-ln-01)

12.11.2026. Interrupteur CLIENT (`schalterAn`, src/data/backendFlag.js) : aucune migration, aucune garde serveur.
Faute : FAUTE-ln-01 (bus, lot audit). « 📱 per WhatsApp erhalten ✓ » sur un écran périmé (deux onglets) posait
st « whatsapp » (accepté) par-dessus un refus, sans un mot. alsErhalten n'avait pas la garde P062-1, que portent
akzeptieren et ablehnen.
Banc : `src/__tests__/audit-ba13/ln-01-als-erhalten-ohne-p062.rouge.test.js`. Il couvre AN, AUS, un écran à jour et un témoin.
État : **AUS partout** (clé absente). Le code posé seul ne change rien.

## Ce que l'interrupteur change (AN)
`lnManagementRepository.alsErhalten` appelle `inzwischenEntschieden(key, rec)`. Si le LN a été décidé
(geprueft, whatsapp, excel ou abgelehnt) depuis que l'écran l'a lu, le geste est refusé avec le message
« Inzwischen entschieden — bitte die Ansicht neu laden ». Rien n'est écrit.
Inchangé : un écran à jour, le double clic (schonSo, avant la garde) et tous les profils.

## Qui perd quoi
Personne ne perd un droit. Le LN-Manager (master, chefin, lnb) perd seulement le geste sur un écran périmé :
il recharge la vue, puis il décide.
Sous AN, le dépôt du hotfix LN-papier passe par alsErhalten et reçoit donc la même garde.

## Allumer
```sql
update public.app_config set value = value || '{"ln.als_erhalten_p062": "an"}'::jsonb where key = 'read_from';
```
Ordre : staging → observation → prod. Le cache client se relit toutes les 5 minutes, sans deploy.
ETAT-CIBLE.json : la ligne est à poser par A (acte de registre), valeur AUS (null).

## Retour
```sql
update public.app_config set value = value - 'ln.als_erhalten_p062' where key = 'read_from';
```
Immédiat, sans deploy.
