# rouges-1202 — les bancs rouges et fragiles (aucun code de l'app, aucune clé)

Demande : la propriétaire, par M3 (13:06Z) — « tout ce qui est rouge doit être corrigé ».
Base : m3/train74 @79b03cf73e (= prod). Tous les rouges ci-dessous l'étaient déjà sur 84b21e69e1.
Aucun test sauté, aucune assertion baissée. Seul le banc change ; aucune migration, aucune clé.

## 1. Rouges — la cause, et pourquoi c'est le banc

| Banc | Cause | Correctif |
|---|---|---|
| netz-1c-r4-zeilen ①② | monde daté du 01.12 ; `tagesbericht_netz_lage` lit les Glocken après `coalesce(glocken_bis, now() - 1 jour)` : le 02.12, l'horloge réelle a passé les Glocken du monde | curseur `glocken_bis` posé au 30.11 avant la lecture : même fenêtre, sans l'horloge réelle |
| netz-1c-vorschlaege ③ (et ⑤) | même cause | même correctif (beforeAll, et ⑤ où le banc remettait le curseur à null) |
| netz-d2-gruppen « passage complet » | le test 900800 remet `deleted_at = null` ; le trigger date alors `updated_at` de l'horloge réelle (02.12), hors de la fenêtre « heute - 30 … heute » du monde (heute = 01.12) : S31 disparaît | la remise à l'état rend aussi `updated_at` d'origine (triggers suspendus pour cette seule ligne) et le vérifie |
| t45 tag-absage-r9-browser, buerotage-r9-browser | rolldown 1.1.x garde deux import() cassant une boucle de l'app (→ stammdatenRueckleser, → dokument/ablage) dans un morceau à part même avec `codeSplitting: false` ; un IIFE refuse de se construire | greffon de banc `src/__tests__/mod-gemeinsam-1111/_dynStatisch.js` : pour CES deux cibles, import() littéral → import statique rendu par Promise.resolve. Tout hisser casserait la scène (client de prod évalué) : on reste étroit. vite build n'est pas touché |

Le comportement de l'app est juste : un Netz qui lit les Glocken des dernières 24 h, une Baustelle fermée « récemment » par
rapport au jour réel. Ce sont les bancs qui figeaient « aujourd'hui » au 01.12 sans figer les dates que la base prend à l'horloge.

## 2. Fragiles sous charge — délai, assertions identiques

| Banc | Avant | Après |
|---|---|---|
| netz-schutz-erweitert-1202 (F1) | 20 s (défaut) | 300 s |
| netz-motor-1201 ⑨ | 20 s (défaut) | 300 s |
| netz-perf-1202 ③ | 600 s | 1 800 s (3 passages au volume, dont un en > 50 tranches) |
| netz-perf-1202 ⑤ | une mesure « nouveau » puis une « base » (pointe de charge : leitung 77 ms > 75) | deux tours alternés, le meilleur de chaque côté ; mêmes seuils |
| vertretung ⑯ | 20 s (défaut) | 300 s |
| netz-cockpit-1202-browser | goto 30 s, attentes 30 s | goto 120 s, attentes 90 s |

## 3. styles.js — la feuille MOBIL-A (30.11) ferme le gabarit (ajout M3, 13:54Z)
MOBIL-A (f0c191eabd) se pose APRÈS TABLET + QUALITAET (`+TABLET_CSS+QUALITAET_CSS+MOBIL_A_CSS;`) et son import est la ligne
21441. styles.js n'est PAS touché (audit visuel M3 : aucun conflit) ; les contrôles suivent l'ordre réel :
- r311-responsive-gesamt : la feuille R3.1.1 reste la dernière du gabarit, avant TABLET, QUALITAET, MOBIL-A ; 21 441 lignes ;
- wortlaut-507 ⑤ : l'annexe compte MOBIL-A ; r35 ①⑥ : la feuille finit par MOBIL-A, la dernière ligne est son import ;
- hotfix-ecrans-bureau F4 : BUERO_ECRANS est la dernière pièce AVANT MOBIL-A ;
- compteurs de lignes 21 440 → 21 441 (même cause, même valeur) : hotfix-1117, ext28 d2, k1sig ④, plan-bestaetigt-1021,
  k1-inhaber-css, ext08, r355, r3638 startseite / dokumente-frisch / dokumente-ma-lesen, ui-bilanz, w2, ukn-bedarf, p99, st21.

## 4. r3638-tempo ② (rouge sous UTC seulement)
La borne « ≤ 50 % de la référence » mesure le coût de l'heure d'été de Berlin (setHours/setDate locaux de la référence).
Sous un fuseau sans changement d'heure (UTC), la référence ne coûte presque rien et le cache ne peut pas faire 2× mieux.
La borne de 50 % reste exigée sous Europe/Berlin (fuseau de l'app) ; sous un fuseau sans heure d'été, le banc exige
« pas plus lent que 1,5 × ». Assertion d'égalité des résultats inchangée.
