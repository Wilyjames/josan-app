# Interrupteur · read_from["ma:meine_dokumente"] — le Mitarbeiter lit le fichier et le nom de SES pièces (« Meine Dokumente »)

M1.a3-sql, train 39, E7 (audit trains 1–37). Migration `20261113433050_e7_k3_meine_dokumente.sql` (reprise de 20261031123100_k3_meine_dokumente, jamais posée ; numéro A.mig …y5em ; OUI M4 …nsd7 : périmètre RPC + écran ma-profil, **sous AUS**). **VUE AJOUTÉE (lecture). Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- Audit du 30.10.2026, Befund 04-1 : la Verwaltung dépose pour un homme son contrat, ses attestations, ses Belehrungen, ses Nachweise (`state:verwaltung.maDokumente[]`). Le fichier et son nom (`dateiId`, `fname`) vivent dans la Personalakte (n°403, `state:personalakte`), fermée au compte `mitarbeiter` (verwaltung/repository.js `SENSIBEL`).
- Écran d'aujourd'hui : « Meine Nachweise » ne montre que les pièces issues d'un Nachweis (types `ausNachweis` / reprises de qualis), sans fichier. Les autres pièces n'arrivent pas à l'homme.

## Porte AN
- `meine_dokumente()` (RPC neuve, security definer, aucun paramètre) rend, pour une **session Mitarbeiter** (`app_state_ma_sitzung`), SES pièces actives : `id, typ_id, name` (nom du type), `ausgestellt, ablauf, datei_id, fname`.
- « Ses » pièces = la règle de la part eigen de `state:verwaltung` qu'il lit déjà (`maDokumente.mitarbeiterId` ∈ `app_state_eigene_ids()`) : mêmes pièces, plus le fichier et le nom.
- Jamais : `notiz`, `pruefung`, `kategorie`, les pièces supprimées/archivées (`deletedAt`), les pièces d'un autre.
- AUS : 0 ligne pour tous ; l'écran ne montre pas la section.

## Qui gagne / qui perd quoi à AN (monde de la matrice RLS, droits de PRODUCTION)
- **Comptes Mitarbeiter** : GAGNENT le fichier et le nom de leurs pièces actives, toutes catégories (schein, pruefung, medizinisch — la leur —, vertrag, aufenthalt_arbeit, psa_quittung, sonstiges). Ils ne perdent rien.
- **Comptes Dispo, compte sans profil** : rien avant, rien après (0 ligne).
- anon : 42501.
- ⚠ Question d'A.mig, à regarder AVANT AN : une pièce RH déposée en `sonstiges` (p. ex. une Abmahnung) deviendra visible, avec son fichier, pour l'homme concerné. Si ce n'est pas voulu : ne pas basculer, ou demander une liste de types autorisés.

Banc : `src/__tests__/e7-1113/k3-meine-dokumente-pglite.test.js` (AUS = 0 ligne pour tous ; AN : ses pièces seulement, parité avec la part eigen, ni notiz ni pruefung ; Dispo et sans profil → 0 ; retour AUS ; droits ; anon 42501). Mutant tué : sans le filtre `mitarbeiterId` (Anna verrait la pièce de Bernd).

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select d->>'typId' as typ, count(*) from public.app_state a, jsonb_array_elements(a.value::jsonb->'maDokumente') d
 where a.key = 'state:verwaltung' and coalesce(d->>'deletedAt','') = '' group by 1 order by 2 desc;   -- quels types deviendront visibles
```
Contrôle à l'écran (local seulement) : profil d'un Mitarbeiter, section « Meine Dokumente ».

## Basculer / retour
```sql
update public.app_config set value = value || '{"ma:meine_dokumente":"an"}'::jsonb where key = 'read_from' returning value->>'ma:meine_dokumente' as v;   -- AN
update public.app_config set value = value - 'ma:meine_dokumente' where key = 'read_from';                                                          -- retour
```
