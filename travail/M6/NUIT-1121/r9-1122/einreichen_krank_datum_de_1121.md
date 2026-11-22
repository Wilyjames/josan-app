# R9 staging · einreichen:krank_datum_de_1121 (niveau 2)

**Verdict : OUI**

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"**.
- Geste : compte r9-ma-1118 (Mitarbeiter), Team › « ＋ Einreichen » › Krankmeldung, von/bis + remarque « R9 Test » › « Krankmeldung senden ». Toutes les écritures du navigateur ont été capturées, `glocke_*` a été aborté.
- Dates éloignées et distinctes, pour éviter le garde-fou de chevauchement : AUS 2027-02-01 → 02-02, AN 2027-02-08 → 02-09.

| | AUS (11:30 UTC) | AN (11:32 UTC) |
|---|---|---|
| écritures | 1 `app_state_eigen_schreiben_eintrag` (state:antraege) + 1 `team_eingang_melden` | identique |
| `von` envoyé / stocké | 2027-02-01 / 2027-02-01 | 2027-02-08 / 2027-02-08 |
| `bis` envoyé / stocké | 2027-02-02 / 2027-02-02 | 2027-02-09 / 2027-02-09 |
| `detail` (texte) | « Krank 2027-02-01 – 2027-02-02 · R9 Test » | « Krank 08.02.2027 – 09.02.2027 · R9 Test » |
| champs stockés hors `detail` au format JJ.MM.AAAA | 0 | **0** |
| glocke_senden (aborté) | 1 | 1 |
| erreurs de page / HTTP ≥ 400 | 0 / 0 | 0 / 0 |

- Contrôle en base (lecture, `public.antraege_kv_eintraege`, quelle state:antraege) : 2 lignes, `typ` krank, `status` eingereicht, `von`/`bis` en ISO dans les deux cas. Dans `daten`, aucun champ autre que `detail` n'a le format allemand (comptage SQL : 0 et 0).
- Seul le texte `detail` passe en date allemande sous AN, ce qui correspond à la fiche. **Aucun champ de date stocké ne change de format.**
- Limites :
  1. Abwesenheit : une Krankmeldung « eingereicht » ne crée aucune ligne d'Abwesenheit, seules des écritures vers state:antraege sont parties. La conversion en Abwesenheit, à l'approbation par l'Einsatzleitung, n'a pas été testée. Elle relit `von`/`bis` (ISO), pas `detail`.
  2. Le texte `detail` est lui-même STOCKÉ, en DE sous AN. C'est voulu par la clé, et aucun lecteur ne parse de date dans `detail` (grep : seul l'affichage `detailZumZeigen`, antraege/logic.js:247, qui gère les deux formes).
  3. Le texte affiché dans « Meine Anträge » n'a pas pu être relevé par le script (0 ligne capturée).
  4. Le staging a été redéployé pendant la session. La fonction `krankDetail` est identique dans les deux bundles (seuls les noms minifiés changent).
  5. 2 Krankmeldungen de test restent au staging sur r9-ma (aucun DELETE, conformément aux règles).
- Note : un essai AN a d'abord échoué à la connexion (« falsch »), car un autre agent avait réinitialisé en même temps le mot de passe de ce compte partagé. Le second essai a réussi.

## Cadre commun (22.11, 11:18–11:43 UTC)
- Staging seul. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de déploiement.
- Version servie au début : `index-BLOZHjo2.js`. À la fin : `index-Cs82zpVv.js`. **Le staging a été redéployé pendant la session, à une heure inconnue entre 11:18 et 11:43.** Les 5 clés sont présentes dans les deux bundles.
- Comptes r9 sur le staging : r9-ma-1118 (Mitarbeiter), r9-sakra-1118 (Mitarbeiter), r9-buero-1118 (disposition/fuhrpark), r9-lohn-1118 (disposition/lohn), r9-m6-1117 (administrateur). Le droit « bestaetigung » a pour valeur standard master/chefin/einsatzleiter (src/lib/roles.js:1101) : **aucun compte r9 non admin ne l'a.**
- Sur r9-ma : 0 Einsatz en KW 47, 48 et 49. Sa cloche ne contient que des avis « Fahrzeug » : 0 bouton Ablehnen, 0 bouton Bestätigen.
- Outils : scratchpad/r9-1122/m6k/ (k5.cjs, passiv.cjs, probe-ub.cjs, probe-ma.cjs).
