# A.chef-train.zero — état

**Horodatage** : 2026-11-12T07:45:58Z
**Base** : `coord/train-ecrans-5` @ `bcf6e6d236` (33a + 2 commits d'A)
**Mission** : inventaire ZÉRO ROUGE, achèvement de la couverture. Échéance 08:30Z.
**Rendu** : branche `a/zero-rouge-1112`, fichier `docs/ZERO-ROUGE-1112.md`.

## Déjà rendu (poussé 07:15Z, commit 7292d84dc, base 8ccb1e3112)

3 128 fichiers joués sur 7 090 joignables (44 %). **8 rouges**, tous rejoués seuls :
2 ARTEFACT, 1 BANC, 5 NON DÉTERMINISTE. **Aucun n'accuse l'app.**

## En cours

| | |
|---|---|
| À jouer sur cette base | 3 995 fichiers (3 991 jamais joués + 33 modifiés depuis la tête 33, moins `spiegel`) |
| Moitié 1 | 633 / ~1 998 fichiers, 4 fichier(s) en échec |
| Moitié 2 | 711 / ~1 998 fichiers, 3 fichier(s) en échec |
| `spiegel-inkrementell` | à part, une passe seule, en dernier |

Deux exécutions à la fois au plus, les 5 variables Supabase retirées.
Ni `skip`, ni `.todo`, ni borne relevée. Aucun banc ni source modifié.

## Part non couverte

**165 bancs à navigateur**, non joués, listés dans le fichier de rendu. Motif : la preuve
de confinement exigée est réfutée — `src/supabase.js` porte un repli codé en dur vers la
production et la page ouvre un WebSocket temps réel vers elle ; `ctx.route` n'intercepte
pas les WebSockets et la serrure réseau de la suite ne couvre que Node. Un seul banc était
réellement exposé : `src/__tests__/h2bis/h2bis-tour8-sw.test.js`.
Je n'ai pas vérifié la garde `@6dfaaf9adb` : la consigne reste « aucun banc navigateur ».

## Risque d'échéance

Au rythme observé, les deux moitiés finiraient vers 08:35Z, soit après l'échéance.
Je m'arrêterai vers 08:05Z pour rejouer et classer les rouges, et je rendrai à l'heure
ce qui est mesuré, la part non jouée nommée — plutôt que des rouges non classés.
