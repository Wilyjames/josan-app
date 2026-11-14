# P3 P105 — contrôle visuel MA-design contre les maquettes : LISTE POINT PAR POINT
Déposée par M3.ma-b (couloir C-MA-b), 14.11. Train 42.

**Pourquoi une liste et pas des captures.** P105 demande de comparer les écrans MA aux maquettes signées. Le faire ici voudrait dire monter une borne de banc (vite local + Chromium, `?demo=…`) : les règles dures me l'interdisent. M3 a tranché (11:43Z) : liste de contrôle à M4, sans rien monter. Chaque ligne dit **où regarder**, **quoi mesurer**, **ce qui est attendu** et **la source de l'ordre**. nav37 (ou qui tient la borne) coche.

**Format proposé pour le retour** : une ligne par point → `point · largeur · thème · écart mesuré · verdict (vert / rouge) · capture`.
**Largeurs et thèmes** : 390 et 1440, clair et sombre (règle des captures du programme). Les points qui nomment une autre largeur la portent en toutes lettres.

## A. Planche 1b — Heute (maquettes heute-vor.png, heute-waehrend.png, heute-nach.png)
| n° | où regarder | quoi mesurer | attendu | source |
|---|---|---|---|---|
| A1 | Heute, l'écran entier | porte pixels (écart à l'image) | sous le seuil ; la dernière mesure donnait 10,4 à 10,9 % — jamais passée | LOT-16 l.204 (1b-verdict:3) |
| A2 | Heute en phase « läuft », SANS check-in fait | la rangée d'actions : Route et Chat | **pas de saut de ligne** en läuft (il n'est voulu qu'en « vor »). ATTENTION : quand « Vor Ort seit » est affiché (check-in fait), le saut est déjà caché par `.mx-btn.here~.mx-brk{display:none}` (ma-app.js:1193) ; le doute porte sur läuft SANS check-in, où `.here` n'existe pas (MaHeute.jsx:135). **Si la capture confirme le défaut, le correctif est d'une ligne et je le pose : il me faut l'image heute-waehrend.png pour ne pas inventer.** | LOT-16 l.206 (1b-verdict:40) |
| A3 | Heute, le héros | marge avant Fahrgemeinschaft ; « Vor Ort seit » en vert ; halo | comme l'image | LOT-16 l.207 (1b-verdict:44) |
| A4 | en-tête et barre du bas | « Nicht stören » en frei, avatar, hauteur et ombre de la barre | comme l'image | LOT-16 l.208 (1b-verdict:51) |
| A5 | Heute et « Für dich » | semis : documents BS, compteurs, libellés, Tankbeleg, FG, LN | comme l'image | LOT-16 l.209 (1b-verdict:56) |

## B. Planches b1r / b1r8 / b1r9 — Team MA (team.png)
| n° | où regarder | quoi mesurer | attendu | source |
|---|---|---|---|---|
| B1 | Team MA, coque entière | les 14 lignes + une mesure d'ensemble | sous le seuil (b1r9 était encore rouge) | LOT-16 l.215 (b1r-verdict:24) |
| B2 | Team MA, bureau | couleurs A1 : fond, pilule inactive, « Einschalten », pastille, heure | les jetons A1, comme l'image | LOT-16 l.218 (b1r8-verdict:34) |
| B3 | Team MA, **thème sombre** | contraste des compteurs d'onglets | mesuré à 1,93:1 — sous la norme, à corriger ou à accepter par écrit | LOT-16 l.219 (b1r8-verdict:37) |
| B4 | Team MA, **téléphone** | la pilule « Mitteilungen 20 » | pas coupée au bord droit | LOT-16 l.221 (b1r9-verdict:28) |
| B5 | Team MA | typographie du héros et des lignes ; icône « Archiviert » | comme l'image ; icône pleine | LOT-16 l.222 (b1r9-verdict:29) |
| B6 | la barre latérale `.mx-side` | le fond navy | plus clair que l'image : à aligner | LOT-16 l.225 (b2r-verdict:18) |

## C. Planches c1 / c1c — Profil
| n° | où regarder | quoi mesurer | attendu | source |
|---|---|---|---|---|
| C1 | Profil, carte « Passwort ändern » | la casse du titre | en capitales, comme les autres titres | LOT-16 l.232 (c1-verdict:30) |
| C2 | en-tête ET Profil, même personne | les initiales | les mêmes des deux côtés | LOT-16 l.233 (c1c-verdict:26) |
| C3 | **1440** | le harnais coque-profil : `.mx-avb` | invisible aujourd'hui : harnais à réparer avant de mesurer | LOT-16 l.234 (c1c2-verdict:8) |
| C4 | porte Profil | l'image de référence | **tant qu'elle n'est pas signée, ne jamais compter « porte franchie »** | LOT-16 l.235 (c1c2-verdict:15) |
| C5 | Profil › Mein Fahrzeug | la plaque (« GG-JS … », « BS-014 ») | d'un seul tenant, plus coupée au trait d'union — **CORRIGÉ au T42, m3/t42-ma-b-1114 @32a94e03f0** : à confirmer à l'écran | LOT-17 l.115 (ma-c1 T2/T3) |

## D. Planche coq8728 — Heute frei / Heute läuft
| n° | où regarder | quoi mesurer | attendu | source |
|---|---|---|---|---|
| D1 | Heute frei, arbre de semis | le compte « mit Frist heute » | l'écran dit « 1 », l'image « 2 » : vérifier le semis avant de toucher au code | LOT-16 l.239 (coq8728-verdict:20) |
| D2 | Heute läuft | écart à l'image | au-dessus de 5 % : à remesurer APRÈS le bandeau | LOT-16 l.240 (coq8728-verdict:21) |

## E. Planche 76 — MaPlan, à faire valider
| n° | où regarder | quoi | source |
|---|---|---|---|
| E1 | MaPlan (semaine du Mitarbeiter) | la planche 76 n'a jamais été validée : il faut une image signée avant toute mesure, comme pour C4 | PLAN-3 ligne P105 |

## F. Ce que P105 ne peut pas prouver sans décision
- **F1** : « quelle maquette "Für dich" fait foi » n'est pas tranché (LOT-16 l.180). Le train 42 a corrigé le DOUBLE titre (un seul « Für dich », m3/t42-ma-b-1114 @43fa8ae47d) sans rien présumer du dessin : la comparaison à l'image reste suspendue à cette décision.
- **F2** : C4 et E1 demandent une image de référence SIGNÉE. Sans elle, un « vert » ne vaut rien.

## G. Déjà corrigé au train 42 par C-MA-b (à confirmer à l'écran, pas à re-corriger)
| point | commit | écran |
|---|---|---|
| plaques sans césure | @32a94e03f0 | Profil › Mein Fahrzeug |
| Nur-Ansicht : la porte d'écriture est absente (plus de bouton grisé) | @68074b7cb8 | Heute › Abweichung melden, vue empruntée |
| un seul « Für dich » | @43fa8ae47d | Heute, un jour sans Schicht |
| fermeture du panneau « Alles zur Schicht » (Échap, fond, avant Dokumente) | @80c6e86ee4 (banc seul) | Heute › Alles zur Schicht |
| focus du panneau (HeuteKarten) | lignes déposées : travail/M4/lignes/T42/P3-P104-HeuteKarten.txt, posées par J4 | Heute › Alles zur Schicht |
