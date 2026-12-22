# `perf:netz_wort_memo_1221` — der Schritt-Richter merkt sich seinen reinen Wort-Teil (clé serveur)

Empfehlung: an (C2-VITESSE, 22.12 ; accord COORD2 ; même verdict à l'octet, prouvé au banc)

**Profil** : Kein Bildschirm: schnellere Server-Lesung der Eskalationsketten (gleiches Urteil, Leistung). Rechte unverändert.

C2-VITESSE (compte 2), 22.12.2026. Clé serveur `read_from["perf:netz_wort_memo_1221"]`, lue par `public.perf_netz_wort_memo_1221_an()`.
Seul « an » allume ; toute autre valeur = AUS. Migration `supabase/migrations/20261222110000_perf_netz_wort_memo_1221.sql`,
**écrite seulement** (COORD2 la pose en staging, compare les md5, puis la prod).
Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change AUCUN verdict de garde-fou (paie, argent, client, doute).

## Le défaut (performance seulement)
`netz_eskalation_lesen` ≈ 1 011 ms en prod : `netz_reglage_schutz(ablauf, nr)` juge chacun des pas (252 au banc), ≈ 2,2 ms l'un,
dont la moitié dans trois fonctions de MOTS appliquées au texte du pas (`netz_echt_alles_lohnwort` ×4, `netz_schutz_wortliste`
×≤4, `netz_echt_alles_norm` ×3).

## Pourquoi c'est sûr
Ces trois fonctions sont **pures** : aucune table, ni heure, ni appelant, ni clé (fermeture des dépendances vérifiée,
`scripts/c2-vitesse/abhaengig.mjs`). Leur résultat ne dépend que du texte. La mémoire `public.netz_wort_memo_1221` est indexée
par md5(empreinte du code || texte) : si l'une des trois fonctions (ou `netz_wort_urteil_1221`) change, l'ancienne mémoire
n'est plus jamais lue. Tout le reste du juge (classes, empreintes « frei », schutz_extra, valeurs du moteur, droits) est
recalculé à chaque appel. Une transaction en lecture seule lit la mémoire sans y écrire ; un échec d'écriture ne change
jamais le verdict. Le cache du verdict ENTIER a été refusé : il dépend de l'appelant et du jour.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| le corps de 20261204100040, à l'octet | même verdict, à l'octet ; la partie « mots » lue dans la mémoire (calculée une fois par texte) |

Mesure (PGlite, monde inventé grossi, 53 Abläufe / 252 pas, clés de prod AN, Chefin, médiane de 5, mémoire chaude) :
`netz_eskalation_lesen` ≈ 557–620 ms → **≈ 209–273 ms**. Mémoire froide (1er appel après pose ou changement de texte) : comme AUS.
En prod : nicht gemessen.

Allumer : `read_from["perf:netz_wort_memo_1221"] = "an"` (après la migration). Retour : « aus » (effet immédiat) ; inverse SQL
`supabase/rollback/20261222110000_perf_netz_wort_memo_1221_inverse.sql` (corps de 20261204100040, table et fonctions retirées).

Banc : `src/__tests__/c2-vitesse-1221/netz-wort-memo-1221-pglite.test.js` (6 cartes de clés du juge, 252 pas + 40 titres pièges,
mémoire froide et chaude, netz_eskalation_lesen entier, lecture seule, empreinte, inverse). UTC et Europe/Berlin.
