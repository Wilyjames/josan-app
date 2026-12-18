# V2 · R7 — Recette réelle sur staging (mode d'emploi)

> LISTE-RESTE-V2-1218 §3.G, **R7** (partie recette ; la partie « performance » est au lot VITESSE de V2-SELBST).
> Préparé par V2-RECETTE le 18.12. **Exécution : après la pose k, sur ordre de la coordination.**
> Aucune écriture en prod. Sur staging, la seule écriture est la **semaine de test KW02-2031**
> (deux Kästen « R7 Kasten A / R7 Kasten B »), par la porte normale de l'app.

## Ce qui est prouvé

| Scénario (`szenarien.mjs`) | Cas | Attendu |
|---|---|---|
| `veraltet` | R16 · deux sessions, même unité | A écrit le Kasten 0 ; B (lecture plus ancienne) est refusé **avec son motif** `kasten_geaendert` (Kasten 0) ; A reste |
| `getrennt` | deux sessions sur la même semaine | A écrit le Kasten 0, B le Kasten 1, sur des lectures anciennes : les deux changements tiennent |
| `gleichzeitig` | R16 · même Kasten au même instant | exactement un gagnant ; l'autre refusé `kasten_geaendert` ; la relecture montre le gagnant |
| `wiederholt` | R18 · coupure entre geste et réponse | la même demande renvoyée ne crée pas de seconde version (refus nommé ou succès sans écriture) |
| `anderswo` | R20 · navigateur fermé, reprise ailleurs | l'autre appareil relit le même état, la même version, les mêmes empreintes |
| `navigateurs-fermes.sql` | R35 · tous les navigateurs fermés | les tâches serveur ont tourné pendant la fenêtre, ou leur échec est visible (`fehlgeschlagen`) ; aucune session navigateur |

Les scénarios tournent **déjà** en PGlite, sur la base entière avec ses migrations et deux comptes :
`src/modules/v2/recette/__tests__/r7-staging-szenarien-pglite.test.js` (avec des contre-épreuves).

## Avant de lancer (coordination)

1. Pose k appliquée sur staging (migrations comprises).
2. Deux comptes de TEST sur staging. A doit pouvoir écrire le Wochenplan (Einsatzleitung). B est un autre compte (Geschäftsführung). Chacun a son jeton de session (connexion dans deux navigateurs différents, ou via l'API d'authentification).
3. Variables, jamais affichées :
   `STAGING_URL`, `STAGING_ANON_KEY`, `STAGING_JWT_A`, `STAGING_JWT_B` (et en option `PROD_REF`).

## Lancer

```bash
node scripts/v2-recette-staging/lauf.mjs --ja-staging --json /tmp/r7-ergebnis.json
```

Sortie : une ligne masquée par scénario (`ok` / `ABWEICHUNG`, cas, constat) ; code 0 si les cinq passent.
L'exécutant refuse :
- une URL qui n'a pas la forme `https://<ref>.supabase.co` ;
- la prod ;
- deux jetons identiques ;
- tout appel autre que `plan_woche_lesen` / `plan_woche_schreiben`.

À la fin, la semaine de test est remise à « R7 Kasten A / B ».

## R35 — navigateurs fermés

1. T0 : noter l'heure UTC, fermer **tous** les navigateurs et onglets de l'app staging.
2. Attendre au moins 65 minutes (komm-autopilot-1214 à :11/:41, l2-fristen-glocken à :41).
3. Sans rouvrir l'app, lancer `navigateurs-fermes.sql` en lecture seule (qfull, transaction read only), avec `:fenster_debut` = T0.
4. Attendu :
   - `laeufe > 0` pour komm-autopilot-1214 et l2-fristen-glocken ;
   - `fehlgeschlagen = 0`, ou les échecs listés, donc une indisponibilité signalée ;
   - `sitzungen_aktualisiert = 0`.

## Retour à la recette

Les résultats (JSON + sortie SQL) reviennent à V2-RECETTE. Les réserves R16/R18/R20/R35 de RECETTE.md sont levées par un rejeu du générateur.
