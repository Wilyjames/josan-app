# R9 staging · antraege:ma_antrag_maid_1122 (n°1019)

**Verdict : OUI**

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"** (laissée, staging avant prod).
- `read_from.antraege_eigen_strikt` = `ein` (lu, pas changé).
- Compte : **r9-sakra-1118** (Mitarbeiter, fiche MA liée), réservé à cet essai par M6. Son mot de passe a été réinitialisé au staging par `login.cjs`, sur feu vert de M6. Aucun autre compte n'a été touché (r9-ma non utilisé). Un 1er passage, sans connexion, a été arrêté à 16:30 UTC : la consigne de départ interdisait toute réinitialisation.
- Geste : Team › Antrag stellen › « Urlaub & Abwesenheit », von/bis, remarque « R9 Test », « Urlaub beantragen ». Puis rechargement, Team › Für dich › Gesendet. Largeur 390. Toutes les écritures du navigateur ont été capturées, et `glocke_*` a été aborté.
- Accueil de premier lancement (« Willkommen ») fermé par « Später einrichten » avant le geste AUS, sans écriture comptée.

| | AUS (16:34 UTC) | AN (16:35 UTC) |
|---|---|---|
| dates | 2027-03-01 → 03-02 | 2027-03-08 → 03-09 |
| écritures | 1 `app_state_eigen_schreiben_eintrag` (state:antraege) + 1 `team_eingang_melden` | identique |
| objet envoyé : maId ? | **absent** (art, bis, detail, erstellt, id, name, status, typ, von) | **présent** (mêmes champs + maId) |
| ligne stockée `public.antraege_kv_eintraege` | a1795365267324-vt3fkq, urlaub, eingereicht, **sans maId** | a1795365367598-139c6u, urlaub, eingereicht, **avec maId** |
| maId = une fiche MA r9 | — | oui (pas celle de r9-ma) |
| Team › Für dich › Gesendet | **Gesendet · 0** « Noch nichts gesendet » | **Gesendet · 1** : « 08.03. – 09.03. · 2 Arbeitstage · gesendet am 22.11. » |
| glocke_* (aborté) | 3 (glocke_unveraendert_lesen, glocke_senden) | 3 (mêmes) |
| erreurs de page / HTTP ≥ 400 | 0 / 0 | 0 / 0 |
| console | 3 « ERR_FAILED » = les 3 glocke abortés | idem |

- Sous AUS, le défaut se reproduit à l'identique : le dépôt part sans maId, et le MA ne voit pas son Antrag (porte stricte).
- Sous AN, le dépôt porte le maId. La porte `antraege_eigen_strikt` rend l'Antrag au compte qui l'a déposé, ce qui prouve que le maId est bien celui de la fiche liée à r9-sakra. L'Antrag apparaît sous Gesendet avec ses dates.

## Limites
1. Seul le type Urlaub a été déposé. Krankmeldung et les autres types passent par le même `submit` (règle appelée une seule fois dans le bundle), mais ils n'ont pas été rejoués.
2. L'Antrag AUS (sans maId) reste invisible pour son auteur, même sous AN. C'est voulu par la fiche : les Anträge anciens ne sont pas corrigés.
3. Je n'ai pas cliqué de bouton de retrait sur l'Antrag AN (hors périmètre de la clé ; voir team:gesendet_zurueckziehen_1121, qui peut maintenant être rejoué avec r9-sakra).
4. Côté bureau, je n'ai pas vérifié que l'Antrag est vu « comme avant ». cmp-paie AN/AUS n'a pas été fait (demandé par la fiche à la pose).
5. 2 Urlaubsanträge de test restent au staging sur r9-sakra, statut eingereicht (aucun DELETE). Plus 2 avis `antrag_neu` qui n'ont pas été envoyés (glocke_senden aborté).
6. La prod n'a pas été lue.

## Cadre commun (22.11, 16:29–16:38 UTC)
- Staging seul. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de push, pas de déploiement.
- Version servie pendant tout l'essai : `index-CAgI4k_b.js`. Clé et règle dans `App-JsKrXxyR.js` : `schalterAn("antraege:ma_antrag_maid_1122")`, puis `{...neu, maId}` si fiche liée et sans maId déjà présent. Elle est appelée au dépôt `submit` (`Q$({id,typ,name,status:"eingereicht",erstellt,...n}, H)` puis `erfassen`), ce qui correspond à fd93c08627.
- État de la base avant l'essai : 91 lignes state:antraege, dont 88 sans maId. Les 3 Anträge r9-ma plus anciens n'ont pas de maId (pas touchés).
- Fichiers : scratchpad/r9-1122/n1019/ (n1019.cjs, probe.cjs, out-AUS.json, out-AN.json, writes-*.json en noms masqués, shots-*.png, bundle.js, chunks/).
