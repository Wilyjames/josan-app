# Rouges du compte 4 · part 4/6 (MA-RECETTE)

`TZ=Europe/Berlin`, 1857 fichiers en 31 morceaux (même tri que `--shard=4/6`). Morceaux 1 à 23 joués sur 425c6f4b61d, 24 à 31 sur 568046df360 plus cette branche ; tous les fichiers rouges rejoués ensuite sur cette branche. La part entière n'a pas été rejouée d'une traite après les corrections.

## Corrigé ici

| Fichier | Rouges | Cause | Geste |
|---|---|---|---|
| src/__tests__/audit-knopf-ohne-grund.test.js | 1 bouton sur 10 | **app** : « Plansperre » refusait sans dire pourquoi | PlansperreHaupt.jsx : le bouton dit la raison ; les neuf autres : rouges-6 |
| src/__tests__/w2-datenschicht.test.js | 1 | carte générée en retard | `node scripts/echtzeit-karte.mjs` (la tête l'a depuis) |
| src/__tests__/sante-prod/horloge/horloge-navigateur.test.js | 3 | banc : cherche un Chromium absent de la machine | prend d'abord celui de la machine, comme les autres bancs |
| src/modules/statistik/__tests__/c-stat-09-perioden-tabs-daumenbreit.test.jsx | fichier | idem | idem |
| src/modules/zwillingRegler/__tests__/hotfix-ue-schmal-1214-browser.test.jsx | fichier | idem | idem |
| src/__tests__/u-styles-1111/tl-f-01-champs-16px-chromium.test.js | fichier | idem | idem |
| src/__tests__/css-styles-1111/c-stat-08-pouce-au-bureau-browser.test.js | fichier | idem | idem |
| src/modules/v2/ansicht/__tests__/ohne-id-null-prod-1219.test.jsx | 1 | idem | idem |
| src/__tests__/t34-a-assets-37/feuilles-ohne-asset.test.js | 1 | borne figée à 400, relevée à 460 le 23.12 (public/sw.js l.38) | banc à 460 |
| src/modules/cockpitMetier/__tests__/t34-app-branchement.test.js | 1 | l'ancre de la Lage a changé | version de la tête gardée |
| src/lib/__tests__/agenten-zeit-monatsgrenze-und-mitternacht.test.js | 1 | le budget a un Standardwert | version de la tête gardée |
| scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs | 1 | empreintes du 19.12 ; comparées page contre page : « Nichts zu öffnen » en moins, « KW … warten auf deine Antwort » en plus, rien d'autre | six empreintes refaites, UTC et Berlin |
| src/__tests__/k3-plan-woche/index-differenz.test.js | 5 | App.jsx prépare la lecture par vagues sur la même ligne | le banc reçoit le vrai module |
| src/__tests__/bugs947/l10/S183-4.test.js | 1 | import figé mot pour mot | l'import peut nommer d'autres fonctions |
| src/__tests__/corr-verwaltung-1111/p069-kunde-anlegen-rueckmeldung.test.js | 3 | la page ne se construisait plus (.css, ?worker) | même réparation que rouges-5 sur son jumeau |

## Corrigé par une autre part, rejoué vert sur sa branche

| Fichier | Où |
|---|---|
| tagesbericht : zwilling-verteilung, netz-stufe3-vorschlag, zwilling-rejeu-global (l'année dans « seit 30.11.2026 »), erfassungs-stand | rouges-5 |
| ouverture-1219-browser (4) | déjà dans la tête, vert au rejeu |
| lot4-emoji-toast ; agenten-axe-r24-a3 ; les neuf autres boutons de audit-knopf-ohne-grund | rouges-6 |

## Encore rouge : relevés à refaire UNE fois, sur la réunion finale

| Fichier | Geste |
|---|---|
| tests/ablaeufe-1216/katalog-banc.test.mjs (2) | `node docs/ablaeufe-1217/katalog-bauen.mjs`, puis `vernetzung-bauen.mjs` |
| tests/ablaeufe-1216/d5-abdeckung.test.mjs (1) | `python3 -I docs/ablaeufe-1216/dissection/reancrer-alles-1223d.py <base>`, puis `d5bis/zusammenfuehren.mjs` : vert à l'essai (b4a8e0a9749) |
| tests/ablaeufe-1216/dlohn-banc.test.mjs (1) | registre de lecture de la paie à compléter |
| src/__tests__/lauf4/liens.test.js | rouges-5 compare lien par lien (le relevé dépasse la plus longue chaîne possible) ; ⑦ ⑧ ⑨ demandent `node scripts/v10/lauf4/liens.mjs`, puis `--plan` |

## Pas joué

| Fichier | Pourquoi |
|---|---|
| src/__tests__/profils-1111/verw-c-sondes.rouge.test.js | demande un build fait avant (SONDES_DIST) et son lanceur ; garde voulue |

Vu en jouant : `scripts/c2-fichen/pruefen` et `innen-meldungen-1220` ne tombent que par délai (20 s), machine chargée ; verts seuls.
Pour le Büro : dans le plan d'un Mitarbeiter ouvert par la Leitung, la ligne dit « warten auf **deine** Antwort » ; déjà ainsi en production, pas touché.
