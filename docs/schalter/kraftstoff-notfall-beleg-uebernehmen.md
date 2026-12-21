# Interrupteur · Le ticket d'une Notfall-Tankung acceptée est son Tankbeleg · `read_from["kraftstoff:notfall_beleg_uebernehmen"]`

> HF9, 17.11.2026, ordre du propriétaire (« corriger en profondeur le circuit Tank »). **Standard AUS. Ce document ne bascule rien.**
> Aucune migration : la clé n'est lue que par l'app (`src/modules/kraftstoff/repository.js`, `notfallBelegNachAnnahme`).

## Le défaut
Le Mitarbeiter dépose une Notfall-Tankung avec son ticket (obligatoire), le montant et les litres. Le Tank-Manager ouvre le
ticket et accepte. La porte `annehmen` pose alors, comme pour toute demande, un Tankbeleg vide (`status: "fehlt"`) : le
téléphone du Mitarbeiter affiche aussitôt « Tankbeleg fehlt », les relances partent, et il doit renvoyer le même ticket.

## Clé
`app_config.read_from["kraftstoff:notfall_beleg_uebernehmen"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS.

| Valeur | Effet |
|---|---|
| absente / autre | l'app d'aujourd'hui : Tankbeleg « fehlt », réclamé au Mitarbeiter |
| `"ein"` | après l'acceptation d'une demande qui porte `nachtraeglich` et son ticket, le ticket est déposé comme Tankbeleg (« eingereicht ») par la porte `belegEinreichen` — celle de l'envoi du Mitarbeiter : doublons, mois, différence, miroir serveur. La demande passe à « beleg_erhalten » ; le Tank-Manager contrôle le Beleg comme tout autre. |

## Ce qui ne change jamais
- Une demande ordinaire (sans `nachtraeglich`) : rien.
- Un accord à 0,00 € : aucun Beleg déposé (rien à justifier).
- Si le dépôt du Beleg échoue (doublon refusé, mois arrêté…), l'acceptation tient et le Beleg reste réclamé, comme en AUS.
- La différence ticket / montant accordé suit la règle du Beleg (`belegDifferenz`) : accordé plus que le ticket → la
  différence revient à la maison, exactement comme si le Mitarbeiter avait envoyé ce ticket.

## Basculer (staging d'abord, essai réel : Notfall-Tankung → annehmen → « Belege prüfen »)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:notfall_beleg_uebernehmen":"ein"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'kraftstoff:notfall_beleg_uebernehmen' where key = 'read_from';
```
Les Belege déjà déposés restent : ce sont des Belege ordinaires.

## Banc
`src/__tests__/hf9/hf9-notfall-beleg-nach-annahme.test.js` (vrai `kraftstoffRepository`) : rouge sans le correctif (5 cas), vert avec (9 cas).
