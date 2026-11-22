# R9 staging · antraege:ma_antrag_maid_1122 (n°1019)

**Verdict : IMPOSSIBLE.** Le geste n'a pas été fait, ni en AUS ni en AN. Pour se connecter avec r9-ma-1118, il faudrait réinitialiser son mot de passe, et la consigne l'interdit.

- Valeur au staging avant (16:29 UTC) : **absente (= AUS)**. Valeur à la fin : **absente (= AUS), inchangée**. Je ne l'ai pas mise à « an », puisqu'aucun essai n'a eu lieu (voir « Ce qui reste à décider »).
- `read_from.antraege_eigen_strikt` = `ein` au staging (lu, pas changé).

## Pourquoi c'est bloqué
- `login.cjs` › `anmelden()` prend le mot de passe dans `R9_PW_R9_MA_1118`. Si la variable est absente, il appelle `neuesPasswort()`, c'est-à-dire `update auth.users set encrypted_password = …`, donc une **réinitialisation**. `r9-cand4/lib.cjs` › `maLogin()` appelle toujours `neuesPasswort()`.
- Cette session n'a aucune variable `R9_PW_*`, et je n'ai trouvé aucune session de navigateur enregistrée (storageState) dans le scratchpad.
- Consigne : « ne réinitialise AUCUN mot de passe ». Je n'ai donc ouvert **aucune session navigateur** et fait **aucune écriture**. Je n'ai rien contourné : pas de jeton fabriqué, pas de recherche de mot de passe dans les fichiers.

| | AUS (2027-03-01 → 03-02) | AN (2027-03-08 → 03-09) |
|---|---|---|
| écriture envoyée (maId ?) | non mesurée (pas de connexion) | non mesurée |
| ligne stockée `public.antraege_kv_eintraege` (maId ?) | aucune ligne r9 créée | aucune ligne r9 créée |
| visible dans Team › Für dich › Gesendet | non mesuré | non mesuré |
| glocke_* (aborté) | 0 (aucun geste) | 0 |
| erreurs de page / HTTP ≥ 400 | — | — |

## Ce qui a été vérifié en lecture seule (staging)
- **Bundle servi** (16:29 UTC) : `index-CAgI4k_b.js`. La clé est dans le morceau `App-JsKrXxyR.js`. La règle servie correspond à `antragMaId.js` : `schalterAn("antraege:ma_antrag_maid_1122")`, puis `{...neu, maId: String(me.id).trim()}` seulement si la clé est AN, sans `maId` déjà présent et avec une fiche liée. Elle est **bien appelée au dépôt** : `o = Q$({id, typ, name, status:"eingereicht", erstellt, ...n}, H)`, puis `erfassen({neu:o, …})`. Le code fd93c08627 est donc bien servi.
- **Base** (`public.antraege_kv_eintraege`, quelle `state:antraege`) : 91 lignes, dont 88 sans `maId`. Les 3 lignes r9 déjà présentes (2 Krank de février 2027, 1 Urlaub du 15.03.2027) n'ont **pas** de `maId`. C'est le défaut constaté avant le correctif. La colonne `mitarbeiter_id` est vide sur ces lignes.
- Un Urlaub du 2027-03-01 au 2027-03-02 existe déjà (créé le 30.10.2026). Il appartient à **un autre** profil de test que r9-ma (comparaison du nom par SQL, nom non relevé), donc pas de garde-fou de chevauchement pour r9-ma sur les dates AUS prévues.

## Ce qui reste à décider (M6)
1. Pour faire l'essai, il faut l'une de ces deux choses : (a) un feu vert explicite pour réinitialiser le mot de passe de r9-ma-1118 (`anmelden` le fait seul), en sachant que d'autres agents utilisent ce compte en même temps ; (b) une variable `R9_PW_R9_MA_1118` fournie à la session de l'agent.
2. L'essai est prêt : mêmes étapes que k2.cjs (« Antrag stellen » › « Urlaub & Abwesenheit », dates ci-dessus, note « R9 Test »), puis Für dich › Gesendet, puis lecture SQL de `daten ? 'maId'` sur les deux lignes.
3. Clé au staging : toujours **AUS**. Pour la mettre à « an » : `update public.app_config set value = value || jsonb_build_object('antraege:ma_antrag_maid_1122','an') where key='read_from'`. Je ne l'ai pas fait sans essai.

## Limites
- Contrôle statique seulement (bundle servi et règle). Aucun comportement vu dans le navigateur. Le cas « fiche liée au compte » (`me.id`) n'a pas été observé en vrai.
- La prod n'a pas été lue.

## Cadre commun (22.11, 16:29–16:30 UTC)
- Staging seul. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de push, pas de déploiement. Aucun mot de passe réinitialisé.
- Version servie : `index-CAgI4k_b.js`, clé dans `App-JsKrXxyR.js`.
- Aucun Antrag de test créé par cet essai. Les 3 Anträge r9 plus anciens restent au staging.
- Fichiers : scratchpad/r9-1122/n1019/ (index.html, bundle.js, chunks/).
