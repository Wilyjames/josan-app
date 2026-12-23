# Trois interrupteurs du compte de congés au changement d'année (23.12.2026, A3-PERSONAL)

`urlaub:dezember_korrektur_1223` · `urlaub:volles_jahr_1223` · `urlaub:uebertrag_minus_1223`

Clés neuves, AUS par défaut. App seulement, aucune migration. Décisions : `docs/plan-1217/compte4/DECISIONS-1223.md`. Elles demandent `urlaub:jahreswechsel_18h`, déjà allumée. Code : `src/modules/verwaltung/urlaubJahresregeln.js`. Banc : `src/modules/verwaltung/__tests__/a3-jahresregeln-1223.test.js`.

## Ce que fait chaque clé
1. **`urlaub:dezember_korrektur_1223`** : un congé de décembre annulé, raccourci ou ajouté après le changement d'année corrige aussi le report. Exemple : report 20, quatre jours de décembre annulés en janvier, report 24. Un jour déjà rendu à cause d'une maladie n'est pas rendu deux fois. Le report ne descend jamais sous 0. **Maladie de décembre déclarée après le changement d'année** (avec certificat, § 9 BUrlG) : les jours de congé touchés reviennent aussi dans le report. C'est calculé à la lecture, rien n'est réécrit ; si la déclaration tombe, la correction tombe aussi. L'écran dit « davon aus Dezember zurück: 2 », jamais pourquoi. Limite : une maladie déclarée avant le changement d'année et retirée après n'est pas reprise du report.
2. **`urlaub:volles_jahr_1223`** : après une année d'entrée incomplète, le compte repart du droit entier de la fiche. Exemple : 12 jours tapés pour 2026, 24 en 2027. Un nombre tapé plus grand que le droit de la fiche n'est jamais réduit. Sans droit connu dans la fiche, rien ne change. Un passage direct sur deux ans (2026 → 2028) est calculé année par année, 2027 compte donc aussi en entier.
3. **`urlaub:uebertrag_minus_1223`** : un report négatif tapé à la main est accepté, compte dans le reste, ne périme pas, et la liste dit « im Voraus genommen ». Aujourd'hui l'app le refuse.

## Quand allumer
La clé 1 n'agit que sur les comptes passés à la nouvelle année **après** son allumage : le passage retient le reste au 31.12. Il faut donc l'allumer **avant le premier « Jahreswechsel buchen »**, avec la clé 2. Un compte déjà passé reste comme avant, l'app ne devine rien.

## Ce qui ne change pas
Un congé de décembre 2026 annulé alors que le compte est déjà en 2028 : les jours ne reviennent pas seuls dans le report. L'app ne devine pas ce qui a périmé entre-temps ; le report se corrige à la main.

Au changement d'année, un reste négatif donne toujours un report de 0. Seul un report tapé peut être négatif.

## Allumer
```sql
update public.app_config set value = value || '{"urlaub:dezember_korrektur_1223": "an", "urlaub:volles_jahr_1223": "an", "urlaub:uebertrag_minus_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée. Les comptes gardent leurs nombres. Un report négatif déjà enregistré ne compte alors plus dans le reste.
