# Interrupteur `urlaub:jahreswechsel_18h` — passage d'année des comptes de congés (P1 P37)

**Position par défaut : AUS.** C'est une règle de congés, donc de l'argent : M4 seul allume, au train 43, après la relecture à quatre yeux (M3.paiea39), le contrôle de l'écran et le comptage agrégé des comptes concernés. Staging avant prod. **À allumer avant le 01.01.2027** (Frist de l'audit 18-H4).
Origine : audit 18-H1/H4 et QCM du propriétaire U1/U2 (30.10.2026). Source `fix/k1-urlaub-jahreswechsel` @b621430c68, RÉÉCRITE le 14.11 sur la base du train 39 (couloir LU, `m3/t41-lu-1114`).
Lecture : `src/modules/abwesenheit/luSchalter.js` (`luAn`). Règle : `src/modules/verwaltung/jahreswechsel.js`.

## Ce que la base fait déjà (inchangé, AUS comme AN)
- AD-2 (11.11) : un report porte SON année (`uebertragJahr`) ; échu le 01.04, il reste perdu au changement d'année.
- R5 = QCM U3 : au 01.04, seule la part NON consommée du report meurt (`uebertragWirksam`).

## Ce qu'il change
| | AUS (aujourd'hui) | AN |
|---|---|---|
| Passage vers une année plus tardive | seulement s'il y a une poche `genommenJahre` ; le report n'est pas recalculé | toujours (18-H4) ; nouveau report = max(0, reste de l'année quittée au 31.12), avec le droit du contrat et les jours réellement pris (18-H1) ; l'ancien report est rangé dans `uebertragJahre[an]` (Rückweg) |
| Déchéance du report au 01.04 | toujours | jusqu'au report 2026 : toujours ; dès le report 2027 : seulement si un avertissement est inscrit au compte avant le 01.04 (`uebertragHinweise[jahr]`, QCM U2) |
| Liste « Urlaub » (Verwaltung) | un compte resté sur l'an passé s'affiche sur l'an passé | il s'affiche comme le passage l'écrira (puce « ↻ 2026 → 2027 ») ; bandeau « n Urlaubskonten stehen noch im Vorjahr » + bouton « Jahreswechsel AAAA für alle buchen » avec aperçu |
| Fiche du compte | — | champ date « Hinweis auf den Verfall gegeben am » ; aucun report écrit tant que Anträge, Bürotage et Stammdaten ne sont pas lus |
| Verlauf `urlaub_jahreswechsel` | genommen seul | ancien et nouveau report, plus le reste de l'an passé |

Aucune porte d'écriture nouvelle : le bouton « pour tous » appelle `urlaubJahrUebernehmen`, compte après compte (idempotent). Aucune migration.
Écrans MA (App.jsx MaStunden, maDesign2 Stunden) — T41 VW-18 (PLAN-4 n°15) : sous la même clé, ils lisent le compte par `urlaubMaKonto` (src/modules/verwaltung/urlaubMaAnzeige.js), avec le droit du contrat et les faits, comme la liste de la Verwaltung ; le titre porte l'année du compte montré (un compte sans poche ne dit plus « Urlaubsanspruch 2026 » en 2027). AUS : la lecture d'aujourd'hui, mot pour mot. Lignes App.jsx : travail/M4/lignes/T41/VW-18.txt ; banc `src/modules/verwaltung/__tests__/vw18-ma-titel-jahr.test.js`.

## Bascule et retour arrière (M4)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"urlaub:jahreswechsel_18h":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'urlaub:jahreswechsel_18h' where key = 'read_from';
```
Un compte déjà passé AN reste écrit (année, report, `uebertragJahre`) après le retour AUS : le Rückweg se fait compte par compte, en remettant l'année dans la fiche.

## Bancs
`src/modules/verwaltung/__tests__/p37-jahreswechsel-18-h1-h4-u2.test.js` (bloc AUS = la règle d'aujourd'hui ; bloc AN = 18-H1, 18-H4, U2, écran).

## Écran à contrôler (clé AN, date simulée en local)
Verwaltung › Urlaub, au 01.02.2027 avec des comptes restés en 2026 : bandeau + bouton, aperçu, puis passage ; puce « ↻ » ; dans la fiche, le champ « Hinweis » et la puce « ohne Hinweis: kein Verfall » ; 390 px et bureau.

## Remarques de la relecture paie (4 yeux, non bloquantes)

- Un compte resté **deux ans** en arrière : seule la première année intermédiaire compte les jours réellement pris (belegtDurch) ; l'année suivante se juge sur le compteur `genommen`. Cas rare, accepté.
- Clé AN, report ≥ 2027 **sans** avertissement : rien ne déchoit, mais `uebertragVerfallBuchen` (bloc 10, sentinelle P39) pose encore la marque et la ligne de Verlauf « verfällt » avec une liste vide — comme la base les années où personne ne perd rien. Suite proposée : ne pas écrire quand la liste est vide.
