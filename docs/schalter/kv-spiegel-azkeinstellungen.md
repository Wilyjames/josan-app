# Interrupteur `kv_spiegel.azkeinstellungen` — P1 P26, train 41 (14.11.2026)

Lieu : `public.app_config`, ligne `key = 'kv_spiegel'`, entrée `"azkeinstellungen"`. Pas d'entrée = pas de miroir (AUS).
Migration : 20261113433305 (A.mig), partie ② de 20261101570200 en variante « miroir seul ». Elle crée `kvs_azkeinstellungen` et `kvs_azkeinstellungen_paritaet` et les inscrit dans kv_spiegel_quellen et kv_lese_quellen. **Elle n'inscrit RIEN dans kv_zeilen_domaenen (pas de KERN) et ne fait pas de « Blob aus ».**
**Seul M4 allume, au train 43.**

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| `state:azkeinstellungen` reste seulement dans app_state, et la porte de lecture rend le KV (`spiegel_aus`). | Chaque écriture de `state:azkeinstellungen` est copiée en lignes dans `lohn_kv_eintraege`, avec une parité de 0. La porte `kvs:azkeinstellungen = tables` lit ces lignes. | Copie serveur, sans effet sur la paie | `p26-1114/azkeinstellungen-spiegel-pglite` |

Avant d'allumer : `select public.kv_spiegel_angleichen('azkeinstellungen', true)` pour reprendre l'existant, puis vérifier que la parité est à 0.
Retour en arrière : retirer l'entrée de `kv_spiegel`.
