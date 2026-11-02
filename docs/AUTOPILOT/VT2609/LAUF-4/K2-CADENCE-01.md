# Cadence · passe 01 — mon propre correctif, mesuré avant d'être annoncé

> **AVANT** : les preuves livrées, socle `12d5b06e7`, instrument `313222203`.
> **APRÈS** : tête `42f13173f` (le commit suivant, `c7e72decc`, n'ajoute qu'un
> document et ne change aucune ligne de code).
> Jours rejoués : **26.11, 30.11, 01.12, 04.12** — les quatre que mon adaptateur
> touche. Un jour par processus, `--no-file-parallelism`, EXIT=0 les quatre fois.
> Écrit dans un **dossier séparé** : on ne nettoie pas une pièce à conviction.

R21 s'applique d'abord à moi : j'ai touché `aufrufer.mjs`, qui FABRIQUE les
preuves. Aucun chiffre avant d'avoir rejoué la chaîne.

## Le compte, par jour

| jour | gestes | PASS | FAIL | NS | MONDE | FEHLER |
|---|---|---|---|---|---|---|
| 26.11 avant | 901 | 441 | 265 | 161 | 33 | 1 |
| 26.11 après | 901 | 441 | **265** | 161 | 33 | 1 |
| 30.11 avant | 662 | 248 | 281 | 110 | 22 | 1 |
| 30.11 après | 662 | 248 | **281** | 110 | 22 | 1 |
| 01.12 avant | 212 | 80 | 80 | 39 | 12 | 1 |
| 01.12 après | 212 | 80 | **80** | 39 | 12 | 1 |
| 04.12 avant | 574 | 297 | 213 | 40 | 23 | 1 |
| 04.12 après | 574 | **298** | **212** | 40 | 23 | 1 |

**Total : FAIL 839 → 838. UN SEUL.**

## Ce que le chiffre cache, et qu'il faut dire à sa place

Mon adaptateur ne ferme pas quatre FAIL. Il transforme **quatre rouges d'outil en
quatre mesures de l'app** — et une seule de ces mesures se trouve verte :

```
26.11  FAIL → FAIL   « (mitarbeiter||[]).map is not a function »
                  →  « relecture en échec : glocke (3 lignes au cloche, aucune
                      ne porte "dokument_ablauf" ; états vus : ungelesen) »
30.11  FAIL → FAIL   « (mitarbeiter||[]).map is not a function »  (masquait la garde)
                  →  « l'oracle attend refus, le banc obtient ok »
01.12  FAIL → FAIL   « (mitarbeiter||[]).map is not a function »
                  →  « relecture en échec : dokumente (0 ligne au centre des
                      documents, aucune ne porte "nicht planbar") »
04.12  FAIL → PASS   « vert ; contrôles non jouables au banc : CLOSED MONTH »
```

Le gain réel n'est pas « −1 FAIL » : c'est que **trois accusations qui parlaient
de mon outil parlent maintenant de l'app**, et qu'on peut enfin les instruire.
Un FAIL qui dit « `.map` is not a function » ne vaut rien ; un FAIL qui dit « la
cloche ne porte pas `dokument_ablauf` » est une piste.

## Ce que le 30.11 a découvert, et qui N'EST PAS À MOI

Le geste `recht-entzogen` du 30.11 attendait un refus (« Rolle „Einsatzleitung“
darf im Bereich „Benachrichtigungen“ nicht schreiben ») et obtient **ok**. Avant,
ma levée masquait la garde : **c'est la première fois que cette garde est
atteinte.** Mais ce n'est pas un défaut neuf, et surtout pas le mien :

```
gestes « recht-entzogen » du 30.11 :                        140
dont le refus est attendu ET non obtenu — AVANT (livré) :    86   dans 19 repositories
dont le refus est attendu ET non obtenu — APRÈS :            87   dans 20 repositories
```

**Mon correctif en ajoute exactement UN à une liste de 86 qui était déjà dans les
preuves livrées.** Le phénomène traverse une quinzaine de repositories —
`fahrgemeinschaften`, `fuhrpark`, `statistik`, `lnManagement`, `material`,
`notifications`… Ce n'est pas quatre-vingt-sept défauts d'app : c'est un seul
fait, et sa cause est dans la machinerie du contrôle LIVE RIGHT REMOVED (le droit
est-il réellement retiré ?) ou dans la matrice, pas dans quatre-vingt-sept
portes. **Je ne le diagnostique pas seul et je ne l'attribue à personne** : je le
nomme, avec son chiffre d'avant, pour qu'il soit instruit par qui tient ce
contrôle.

## Ce que je n'ai pas fait

Je n'ai pas touché les preuves du rejeu livré. Les quatre jours rejoués vivent
dans un dossier à part et ne remplacent rien.
