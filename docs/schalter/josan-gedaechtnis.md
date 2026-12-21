# Interrupteur `josan.gedaechtnis` — l'historique, les favoris et les veilles de Josan sur le compte

12.11.2026 · suite JOSAN ASSISTANT G8, M2.smart-f2.
- Plan : `docs/PLAN-m2-josan-g8-1112.md`, avec les décisions de M2 de 14:50Z.
- Migration : `20261112431320_josan_gedaechtnis.sql` ; numéro confirmé par A.mig (bus 20261112T144024Z).

## Clé

`read_from["josan.gedaechtnis"] = "ein"`. La clé est absente partout : **AUS**.
- **AUS** : `geraeteSpeicher()` (`src/modules/smart/speicher.js`) rend exactement ce qu'il rendait, le même objet. Le serveur refuse aussi (42501).
- **EIN** :
  - l'historique (la **question seule**, jamais les phrases de la réponse), les favoris et les veilles voyagent avec le compte ;
  - les deux hôtes, l'assistant et la porte `veilleSetzen` d'App.jsx, prennent ce stockage : aucune ligne d'App.jsx ni de src/lib ne change ;
  - c'est indépendant de `smart.auftragsbuch_server` (CH3) : les deux se composent, sans clé commune.

## Droits

- Seul le titulaire du compte, quel que soit son profil, lit et écrit ses lignes. La garde du serveur prend toujours `auth.uid()`. Il n'y a aucun lecteur admin.
- Table : RLS active, aucun droit pour public, anon ou authenticated ; service_role seul.
- `josan_gedaechtnis_lesen` et `josan_gedaechtnis_schreiben` : `security definer`, execute pour authenticated seulement.
- Plafonds : 50 questions, 20 favoris, 40 veilles, 64 Ko. Un `stand` périmé est refusé (40001) : le client relit et fusionne.
- **Aucun DELETE.** « Verlauf leeren » pose `geleert_am`. L'historique ne garde que 90 jours. La ligne ne disparaît qu'avec le profil (cascade).

## Passage des données

- Sur l'appareil, la copie est rangée par compte (`<clé>@konto:<id>`, et la base de fusion `<clé>@basis:<id>`).
- Les favoris et les veilles de l'appareil sont repris **une fois**, par le premier compte qui ouvre avec EIN.
- Le vieil historique de l'appareil **n'est pas repris** : il reste sur l'appareil.
- Fusion de deux appareils :
  - une étoile ôtée reste ôtée ;
  - une veille rouverte, close ou annoncée garde son dernier état ;
  - `gemeldet` gagne toujours, donc la cloche ne sonne qu'une fois.

## Compter avant d'allumer (LECTURE SEULE)

```sql
select art, count(*) as konten, sum(jsonb_array_length(wert)) as eintraege
  from public.josan_gedaechtnis group by art order by art;
select coalesce((select value ->> 'josan.gedaechtnis' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.gedaechtnis":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'josan.gedaechtnis' where key = 'read_from';
```

Après le retour, la copie par compte reste sur l'appareil et la ligne reste sur le serveur. Rien n'est perdu : tout revient au prochain EIN.

## Bancs

- `src/__tests__/smart-srv/josan-gedaechtnis-pglite.test.js` (11) : AUS = refus du serveur ; deux appareils ; un autre compte ne lit rien ; anon et compte inactif refusés ; RLS ; plafonds et formes ; `saetze` refusé ; 40001 ; favoris ; veilles ; `geleert_am` ; 90 jours ; migration rejouable. Sans la migration (`M_ROT=1`) : 10 rouges sur 11.
- `src/modules/smart/__tests__/gedaechtnis-konto.test.js` (8) : AUS = le même objet ; fusions ; question seule ; héritage ; illisible jamais écrasé.
