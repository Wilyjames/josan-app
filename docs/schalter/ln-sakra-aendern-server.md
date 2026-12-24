# Interrupteur `ln:sakra_aendern` — part SERVEUR (train 42, P3 P94, migration 20261113433490)

**État voulu : aus.** Le Chef a refusé ce droit le 23.12.2026 (20:26) : le Sakra ne corrige pas lui-même son Leistungsnachweis. La clé est éteinte dans les deux bases ; ne pas la rallumer sans son mot.

La même clé allume le client (fiche du client : `docs/schalter/ln-sakra-aendern.md`, branche du lot C-LN) et le serveur.

- Où : `app_config.read_from["ln:sakra_aendern"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Serveur : `public.app_state_ma_dokumente` devient une enveloppe. Le corps d'avant s'appelle `app_state_ma_dokumente_basis` et juge tout comme avant. Sous AN, avec le droit `ln.sakra_aendern`, l'enveloppe accepte UNE Fassung neuve d'un LN (LNW-FWD, LNW-FSG, LNW-INFRAGO), si le compte est Sakra du Kasten (Funktion 150/175), si aucun client n'a signé, si le LN-Manager n'a pas accepté, si le LN n'est pas clos, et si la Fassung suit son Vorgänger (`ln_sakra_fassung_grund`). La Fassung d'avant ne change pas.
- Droit : `ln.sakra_aendern` (catalogue, standard mitarbeiter). La pose ne le donne à personne.

## AUS (défaut)
L'enveloppe rend exactement la basis : une Fassung neuve du Mitarbeiterkonto est refusée (42501), comme aujourd'hui.

## Allumage (dans cet ordre, staging d'abord)
1. `read_from["ma:schutz_kontoart"] = "an"` (20261113433010). Sans elle, une ligne `('mitarbeiter', …)` dans role_permissions éteint la garde Mitarbeiter (trg_15) pour CHAQUE compte MA.
2. Écran des droits : `ln.sakra_aendern` à la rôle mitarbeiter.
3. `read_from["ln:sakra_aendern"] = "an"` (serveur et client ensemble).

## Retour arrière
Immédiat : `update public.app_config set value = value - 'ln:sakra_aendern' where key = 'read_from';` — l'enveloppe rend la basis. Le droit se retire par l'écran des droits (journal). Les Fassungen déjà écrites restent.

## Banc
`src/__tests__/t42-sql/p94-sakra-ln-aendern-pglite.test.js`.
