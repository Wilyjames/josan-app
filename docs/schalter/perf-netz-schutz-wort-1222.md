# `perf:netz_schutz_wort_1222` — das Schutzurteil des Motors liest seinen reinen Wort-Teil aus dem Speicher (clé serveur)

Empfehlung: an (C2-VITESSE-SERVEUR, 22.12 ; même verdict à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Schutzliste und der Automatik von heute (gleiches Urteil, Leistung). Rechte unverändert.

C2-VITESSE-SERVEUR (compte 2), 22.12.2026. Clé serveur `read_from["perf:netz_schutz_wort_1222"]`, lue par
`public.perf_netz_schutz_wort_1222_an()`. Seul « an » allume ; toute autre valeur = AUS. Migration
`supabase/migrations/20261222125200_perf_netz_schutz_wort_1222.sql`, **écrite seulement** (COORD2 la pose en staging, compare les
md5, puis la prod). Elle réemploie la table `netz_wort_memo_1221` (20261222110000, déjà en prod) ; aucune table neuve.
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN verdict (paie, argent, client, « neu », extra).

## Le défaut (performance seulement)
`netz_schutz_liste` juge ses 312 éléments par `netz_motor_schutz` ; la moitié du temps part dans `netz_schutz_wortliste`.

## Pourquoi c'est sûr
Seules les fonctions PURES de mots (`netz_echt_alles_lohnwort`, `netz_schutz_wortliste`, `netz_echt_alles_norm`) sont lues en
mémoire, par md5(empreinte du code || texte), avec la même empreinte que `perf:netz_wort_memo_1221` : une liste de mots changée →
l'ancienne mémoire n'est plus lue. Le VERDICT (extra, « neu », classes, paie par étape, clés) est recalculé à chaque appel. Mémoire
absente ou vide → calcul complet.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le noyau `schutz_urteil_kern_1214`, intact | `schutz_urteil_kern_1222` : le même, deux lignes changées (les mots par `schutz_wort_memo_1222`) |

**Remplissage** : l'API appelle `netz_schutz_liste` et `netz_automatik_heute` (STABLE) en lecture seule : elles lisent la mémoire sans
l'écrire. La migration la remplit une fois, puis le job pg_cron `netz-wort-memo-fuellen-1222` la remplit chaque nuit (02:47 UTC, clé AN
seulement). **Après un changement des listes de mots**, pour ne pas attendre la nuit (service_role) :

```sql
select public.netz_wort_memo_fuellen_1222();
```

Sans cela : juste, mais aussi lent qu'avant jusqu'à la nuit. Un texte modifié est calculé comme hier, lui seul.

Mesure (PGlite, monde inventé, clés de prod, Chefin, lecture seule, 40 paires alternées AUS / AN, médianes) :
| | UTC | Berlin |
|---|---|---|
| `netz_schutz_liste` | 223 → 131 ms (−41 %) | 199 → 118 ms (−40 %) |
| `netz_automatik_heute` (avec `perf:autopilot_heute_1221` AN) | 89 → 73 ms (−18 %) | 106 → 90 ms (−15 %) |
| `netz_eskalation_lesen` | 230 → 152 ms (−34 %) | 227 → 175 ms (−23 %) |

`netz_zwilling_verlauf(28)` en profite aussi (même juge) : Berlin 458 → 348 ms (−24 %), 24 paires alternées sur 24, machine chargée.

Si presque tout était classé « frei » : `netz_schutz_liste` −19 à −24 %. En prod : nicht gemessen.

Allumer : `read_from["perf:netz_schutz_wort_1222"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222125200_perf_netz_schutz_wort_1222_inverse.sql`.

Banc : `src/__tests__/c2-vitesse-serveur-1222/netz-schutz-wort-1222-pglite.test.js` (7 cartes de clés × décision absente / appliquée,
éléments + 252 pas × signaux + titres pièges + revue M3, froid et chaud, lecture seule, liste de mots changée, inverse). UTC et Europe/Berlin.
