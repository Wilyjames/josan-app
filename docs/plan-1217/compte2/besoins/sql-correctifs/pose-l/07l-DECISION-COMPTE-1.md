# 07l — F44 sur la pose l (prod) : texte de la décision du compte 1

Écrit par la fenêtre C2-F44-VARIANTE-L (COORDINATION 2, lot interne I62), le 19.12.2026.
Patch : `07l-F44-ereignis-frist-vorwaerts-sur-pose-l.patch`, à appliquer sur `f2434b4a77` (la prod) après `04l` et `05l`.

**C'est un changement sans clé, en prod.** La migration `20261219506206` redéfinit la porte `zwilling_ereignis_melden` pour
toutes les sortes, dès qu'elle est posée. Les clés qui ouvrent ses appelants sont déjà « an » en prod
(`zwilling:ein_zustand_1213`, `n3:q2_reste_1213`, `zwilling:concept_reste_1213` : `ist-prod.json`, lu le 18.12 à 20:30Z,
branche `reprise/plan-1217`). Le changement est donc visible dès la pose.

## Ce qui change (règle)

| Cas (même fait : même sorte, même objet) | Avant (730700, prod) | Après (506206) |
|---|---|---|
| Une frist plus récente arrive | la frist avance ; un fait fermé se rouvre | **pareil** |
| La même frist arrive | rien ne bouge | **pareil** |
| Une frist **plus ancienne** arrive | la frist **recule** ; un fait fermé **se rouvre** | la frist reste ; un fait fermé reste fermé |
| Aucune frist (NULL) n'arrive sur un fait daté | la date est **effacée** ; un fait fermé **se rouvre** | la date reste ; un fait fermé reste fermé |
| Titre d'une sorte datée | celui de la dernière frist envoyée | celui de la frist **retenue** |
| Santé (`krankmeldung`, `arbeitsunfall`, `ausfall`) | refusée (`42501`) | **pareil** |
| Droits (`revoke` / `grant`), `security definer`, `search_path`, déclencheurs | — | **identiques à l'octet** (prouvé par le banc 07l) |

Conséquence voulue : on ne peut plus corriger une frist vers une date plus ancienne par cette porte. Un humain ferme alors le fait.

## Les 7 appelants nommés par PROD-L-CHAINE (arbre `f2434b4a77`)

Un seul point du code appelle vraiment le RPC : `ereignisMelden`, dans `src/modules/zwillingZustand/laden.js:58`.
Deux relais y mènent : `ereignisEinmal` (`assistenten.js:36`, une fois par poste et par objet) et `planGesendetMelden`
(`planAenderung.js:28`). Ces deux relais ne figurent pas dans la liste des 7.

| # | Fichier:ligne | Rôle | Sorte · frist envoyée | Ce qui change pour l'utilisateur |
|---|---|---|---|---|
| 1 | `src/modules/zwillingZustand/laden.js:58` | **le seul appel RPC** (`ereignisMelden`, sous `zwilling:ein_zustand_1213`, « an ») | toutes | Ce qui est décrit pour 2 à 7 et pour la Planänderung. Pas de nouveau message d'erreur : la porte ne refuse rien de plus. |
| 2 | `src/modules/zwillingZustand/n3Emittenten1213.js:64` (émis par `:79`, `n3Emittieren`, sous `n3:q2_reste_1213`, « an ») | « Nachweis läuft ab », un fait par pièce | `nachweis_ablauf` · frist = `gueltigBis` de la pièce | **Le seul changement visible au quotidien.** Si le `gültig bis` d'une pièce est **corrigé vers une date plus ancienne** (faute de saisie) ou **effacé**, la carte « Nachweis läuft ab » **garde l'ancienne échéance, plus tardive**. Si elle était fermée, elle **ne se rouvre pas**. L'alerte peut donc venir trop tard pour cette pièce. Le titre ne porte pas de date et ne change pas. En revanche, un appareil en retard (ancienne Vorschau) ne fait plus reculer l'échéance d'une pièce renouvelée, et ne rouvre plus une carte déjà traitée : c'est le bug F44 corrigé. Un renouvellement (date plus tardive) rouvre la carte, comme avant. |
| 3 | `src/modules/zwillingRegler/conceptReste/reglerReste.js:77` (`stoerungMelden`, écran `StoerungMelden.jsx`, sous `zwilling:concept_reste_1213`, « an ») | Störung : Sperrpause entfällt, Panne, neuer Auftrag… | frist **toujours NULL** | **Rien.** NULL sur NULL ne rouvrait déjà rien et n'effaçait rien. |
| 4 | `src/modules/zwillingRegler/anker.js:325` (`EREIGNIS_ANKER`) | lecture : la sorte → sa ligne du catalogue | — (n'appelle pas) | **Rien.** La carte montre la frist retenue, au lieu de la dernière envoyée. |
| 5 | `src/modules/zwillingRegler/q6/AusfallUebernehmen.jsx:6` | commentaire : la Schicht découverte passe par `zwilling_ausfall_melden` | — (n'appelle pas cette porte) | **Rien.** `ausfall` reste refusé par la porte (`42501`), comme avant. |
| 6 | `src/modules/v2/propagation/ereignisse.js:118` | V2 : règle d'id `ereignis:<art>:<objektArt>:<objektRef>` (deux canaux, un fait) | — (n'appelle pas ; sa frist est un entier côté client, `:132`) | **Rien.** L'id ne change pas. |
| 7 | `src/modules/planspiel1215/host/planspiel.gen.js:983` et `:4186` | Planspiel : texte de la fiche (« File · zwilling_fakten · zwilling_ereignis_melden ») | — (texte) | **Rien.** Le texte reste vrai. |
| (relais) | `src/modules/zwillingZustand/planAenderung.js:21-28` (après `PlanSendenKnopf`) | « Planänderung · KW nn » | `planaenderung` · frist = lundi de la semaine envoyée | **Rien en pratique.** La référence hache la semaine et les destinataires, donc une même référence porte toujours le même lundi. Si deux appareils envoient la même semaine, la frist, le titre (KW) et l'état ouvert ou fermé sont les mêmes qu'avant. |

En résumé, pour l'utilisateur, une seule chose change : sur la carte **« Nachweis läuft ab »**, une échéance corrigée vers une
date plus ancienne, ou effacée, n'est plus reprise. On gagne ceci : un second appareil ne fait plus reculer une échéance et ne
rouvre plus une carte déjà fermée.

**Décision du compte 1** : poser 07l tel quel (sans clé), ou demander le garde-fou ci-dessous.

## Option (NON appliquée) : garde-fou par clé

Une clé `zwilling:frist_vorwaerts_1219`. AUS, la porte fait exactement ce qu'elle fait en prod. AN, elle applique 506206.

Texte (la même migration, avec seulement la clause `on conflict` changée et une petite fonction de lecture de clé, sur le
modèle de `zwilling_material_objekt_an()` de 730000) :

```sql
create or replace function public.zwilling_frist_vorwaerts_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:frist_vorwaerts_1219' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_frist_vorwaerts_an() from public, anon, authenticated;
grant execute on function public.zwilling_frist_vorwaerts_an() to service_role;
-- dans zwilling_ereignis_melden (le reste à l'octet, revoke/grant de la porte inchangés) :
  on conflict (id) do update
    set titel = case when public.zwilling_frist_vorwaerts_an() and greatest(z.frist, excluded.frist) is distinct from excluded.frist
                     then z.titel else excluded.titel end,
        frist = case when public.zwilling_frist_vorwaerts_an() then greatest(z.frist, excluded.frist) else excluded.frist end,
        letzte_am = now(),
        offen = z.offen or case when public.zwilling_frist_vorwaerts_an()
                                then excluded.frist is not null and (z.frist is null or excluded.frist > z.frist)
                                else excluded.frist is distinct from z.frist end,
        geschlossen_am = case when z.offen or case when public.zwilling_frist_vorwaerts_an()
                                                   then excluded.frist is not null and (z.frist is null or excluded.frist > z.frist)
                                                   else excluded.frist is distinct from z.frist end
                              then null else z.geschlossen_am end;
```

Coût :
- **une fonction nouvelle** (`zwilling_frist_vorwaerts_an`) : née ici, elle n'a pas besoin de ligne `SANS_AUCH` pour elle-même.
  Mais l'inverse doit la `drop` : c'est le seul `drop` de la série, à faire relire ;
- **migration et inverse à refaire**, à ne pas confondre avec 506206 : nouveau numéro (par exemple 20261219506207), nouvelles
  lignes NACH, SANS_AUCH, `NACH_661000` et `spaeter`, nouveau banc (AUS = prod à l'octet en comportement, AN = 506206) ;
- **une fiche de clé** `docs/schalter/zwilling-frist-vorwaerts-1219.md`, et la clé dans les registres de clés (bancs de
  registre des clés de la pose l) ;
- **le temps d'exécution** : une lecture de `app_config` de plus par appel, faite deux à quatre fois dans la clause. C'est
  négligeable, la porte est appelée une fois par poste et par objet ;
- **le prix fonctionnel** : tant que la clé est AUS, le bug F44 reste en prod. La clé ne sert qu'à retarder la décision, ou à
  revenir en arrière sans migration.

Estimation : une demi-fenêtre, soit la migration, l'inverse, le banc, la fiche et les listes, prouvés UTC et Berlin.
