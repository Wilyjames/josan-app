# LANGUE-PATCHES (C2-LANGUE-PATCHES, lot interne I18, compte 2) — 19.12.2026

Source des fautes : `docs/v2-1216/rapports/C2-LANGUE-1219.md` (branche `reprise/c2-langue-1219` @ 6697356a37),
contrôleur `scripts/c2-langue/pruefen.mjs` de la même branche.

- **Base des patchs : `origin/reprise/pose-1218-m` @ cea0b203ea.**
- Les 5 fichiers visés sont **identiques à l'octet** dans `origin/reprise/pose-1217-l` @ 975579de5c :
  **chaque faute existe aussi dans pose-l**, et les 5 patchs y passent `git apply --check` (et s'y appliquent ensemble).
- Cette branche ne modifie AUCUN fichier de code : elle ne contient que ce fichier et les `.patch`.
- Paie : aucun fichier de paie ouvert ; les lignes de paie d'App.jsx (16195, 16909 « Mindestvergütung 8 h ») ni lues pour
  correction ni patchées. Le banc `mobil-b/paie-octets` reste vert après les patchs.

## Ordre d'application (BESOIN COMPTE 1)

```
git apply docs/plan-1217/compte2/langue-patches/01-v2-lage-modell-zitat.patch
git apply docs/plan-1217/compte2/langue-patches/02-v2-ausfuehren-schnittstelle.patch
git apply docs/plan-1217/compte2/langue-patches/03-v2-tore-geste.patch
git apply docs/plan-1217/compte2/langue-patches/04-app-std-zitat.patch
git apply docs/plan-1217/compte2/langue-patches/05-banc-rueckbau-app-sprache.patch   # OBLIGATOIRE avec 04
```

01, 02, 03 sont indépendants. **04 et 05 vont ensemble** : sans 05, sept bancs qui exigent « App.jsx = leur base, à
l'octet » passent au rouge (einsatz-ruhig, gewohnheit-ruhig, chiffres-einsatz, hotfix-wochenplan, uhrzeit-lesen,
lager-zuordnen ; tous lisent `ohneWochenplan1215`). Aucun fichier généré à régénérer.

## Les fautes corrigées (14 lignes, 4 fichiers de code + 1 banc)

| n° | fichier:ligne (pose-m = pose-l) | avant | après | banc(s) verts UTC + Berlin après le patch |
|---|---|---|---|---|
| 01 | `src/modules/v2/ansicht/lage/modell.js:147` | `« bereit » nur, wenn …` | `„bereit“ nur, wenn …` | lage-voll-1218 17/17, lage-kopf-details-1218 6/6, bedingungen-libell-1218 6/6, libellen-1218 16/16, quellen-montage-1218-chromium 5/5 |
| 02 | `src/modules/v2/ausfuehrung/ausfuehren.js:72` | `Keine Tür des Moduls angeschlossen.` | `Keine Schnittstelle des Moduls angeschlossen.` | ausfuehren 9/9, autopilot-ressourcen-1214-ausfuehren 4/4, lib/vernetzung ausfuehrer-v5 11/11 |
| 03 | `src/modules/v2/ausfuehrung/tore.js:44` | `… gewählt (TAUSCH_AUTO_FREIGEGEBEN = false).` | `… gewählt.` (code retiré ; le commentaire l.43 garde la référence) | tore 15/15, tore-ln-vernetzung-1218 5/5, zulaessigkeit 18/18, zulaessigkeit-ln-vernetzung-1218 7/7 |
| 03 | `src/modules/v2/ausfuehrung/tore.js:104` | `Kein bestehender Autopilot-Geste „…“: die V2 erfindet keinen neuen.` | `Keine bestehende Autopilot-Geste „…“: die V2 erfindet keine neue.` (die Geste ; la fin de phrase suit le genre) | idem |
| 03 | `src/modules/v2/ausfuehrung/tore.js:129` | `Josan führt den bestehenden Geste aus.` | `Josan führt die bestehende Geste aus.` | idem |
| 04 | `src/legacy/App.jsx:6814` | `24 h` | `24 Std.` | voir « bancs App.jsx » |
| 04 | `src/legacy/App.jsx:7793` (title) | `… ${AUSLASTUNG_SEUIL_H} h/W` | `… ${AUSLASTUNG_SEUIL_H} Std./Woche` | idem |
| 04 | `src/legacy/App.jsx:7836` (title) | `Ruhezeit unter 11 h zwischen zwei Schichten` | `Ruhezeit unter 11 Std. zwischen zwei Schichten` | idem + regelung-rendu-browser 22/22 |
| 04 | `src/legacy/App.jsx:11828` (title) | `${kp.roh} h → ${kp.korrigiert} h` | `${kp.roh} Std. → ${kp.korrigiert} Std.` | idem |
| 04 | `src/legacy/App.jsx:11829` (texte, **même faute, absente du rapport**) | `✎ ${kp.roh} h → ${kp.korrigiert} h` | `✎ ${kp.roh} Std. → ${kp.korrigiert} Std.` | idem |
| 04 | `src/legacy/App.jsx:11995` | `2 Schichten: Tag und Nacht (12 h)` | `2 Schichten: Tag und Nacht (12 Std.)` | idem |
| 04 | `src/legacy/App.jsx:12915` | `nur dieser Tag geht auf « offen » zurück.` | `… auf „offen“ zurück.` | idem |
| 04 | `src/legacy/App.jsx:13128` (title) | `Nur diesen Tag auf « offen » zurücksetzen` | `… auf „offen“ zurücksetzen` | idem |
| 04 | `src/legacy/App.jsx:14128` | `→ ${volumenVon(v)} h` | `→ ${volumenVon(v)} Std.` | idem |
| 04 | `src/legacy/App.jsx:14481` | `zurück auf « eingereicht ».` | `zurück auf „eingereicht“.` | idem |
| 05 | `src/__tests__/hotfix-wochenplan-1215/rueckbau.js` (banc) | `ohneWochenplan1215` retire 3 compléments d'App.jsx | + `RUECKBAU_SPRACHE_1219` : les 10 lignes de 04 (ligne entière nouvelle → ligne entière d'avant, chacune présente UNE fois). Le reste d'App.jsx reste comparé à l'octet : aucune garde affaiblie. | einsatz-ruhig-1215 9/9, gewohnheit-ruhig-1215 10/10, chiffres-einsatz-1215 20/20, hotfix-wochenplan-1215 15/15, uhrzeit-lesen-1215 13/13, lager-zuordnen-1215 26/26 |

Seul le texte affiché change : aucune clé, aucun identifiant (`ohne_hand`, `verboten`, `allein`, `tausch_umsetzen` inchangés),
aucun code. `tt()` est l'identité (`src/i18n.js:17`) : pas de dictionnaire à suivre.

**App.jsx (épinglé) : lignes complétées, aucune ajoutée.** `wc -l` = 22520 avant ET après (pose-m et pose-l) ;
`git diff --numstat` du patch 04 = 10 ajoutées / 10 retirées. Les bancs d'épingles (`garde-epingles` 11/11,
`einsatz-ruhig` ⑤, `chiffres-einsatz` ⑤ « 22520 lignes ») sont verts.

**Bancs App.jsx** (tous verts UTC + Berlin, chacun seul, `--maxWorkers=1`) : regelung-rendu-browser 22/22,
plan-fusion-kasten-felder 5/5, hf-texte-1214 30/30, garde-epingles 11/11, lauf4/gardien-textes-figes-pglite 6/6,
mobil-b/paie-octets 11/11, faute-t27-1 3/3, dark-inline-styles 5/5, k-audit-fix-schalter 15/15, aud-appjsx-queue 13/13,
flex-zeilen.sweep 14/14, + les 6 bancs du patch 05.

## Fautes ÉCARTÉES (14 lignes du rapport)

| fichier:ligne | faute signalée | pourquoi écartée |
|---|---|---|
| `src/modules/zwillingRegler/verhalten/planZwilling.js:179, 208, 296, 297, 308, 309, 319, 320, 331, 332, 343` (épinglé, 11 lignes) | « h » au lieu de « Std. » | **Déjà réglé par une clé** : `hotfix:chiffres_einsatz_1215` passe chaque texte du Zwilling par `stdStatt()` (`src/lib/hotfixChiffresEinsatz1215.js:164`, « 24 h » → « 24 Std. ») quand elle est « an ». Clé AUS, la règle du dépôt exige planZwilling.js = la base **à l'octet** : `chiffres-einsatz-1215` ② et ⑤, `einsatz-ruhig-1215` ⑤, `gewohnheit-ruhig-1215` ⑤ le comparent à leur sha de base, et ③b « clé AUS : la carte d'aujourd'hui (Median, h) » attend « h ». Patch essayé dans l'arbre jetable : 8 tests rouges (dont la couche AN, qui ne retrouve plus ses motifs). Si l'écran montre encore « h », c'est que la clé est AUS : l'allumer, pas patcher le fichier. |
| `src/modules/v2/autonomie/zulaessigkeit.js:134` | CODE « app_config read_from » | Ce n'est pas un texte affiché : 4ᵉ champ `quelle` de la blockade (provenance, comme `"autopilot.js:24"`, `"Migration 20261214160200"` sur les lignes voisines). Le texte affiché est le 3ᵉ champ, « Schalter nicht gelesen », déjà juste. Aucun lecteur (`ansicht/selbst/faelle.js`, `gedaechtnis/assistent.js`, `zeit/glossar.js`) n'affiche `quelle`. |
| `src/modules/v2/autonomie/zulaessigkeit.js:49` | « Geste und eigene Schutzregel » (terme interne) | « die Geste » est un mot allemand correct et le terme de l'app (Autopilot-Geste) ; le rapport ne proposait pas de correction (« à revoir »). Après 03, tore.js l'accorde au féminin partout : cohérent. Rien à changer. |
| `src/modules/v2/anschluss/lage.js:60` (et l.57) | CODE `zwilling_selbststaendigkeit_lesen` dans `liest` ; accents FR dans `porte` | Pas affiché : `VERBRAUCHER` n'est lu que par le banc `lot6-konvergenz-1218` (ids seulement). Le rapport disait « si affiché » : il ne l'est pas. |

Hors rapport, vus par `pruefen.mjs` et laissés : App.jsx:16195 et :16909 (paie, intouchables) ; App.jsx:12367
(« Abgerechnet als », colonne d'Abrechnung : voisinage de la paie, non lu) ; App.jsx:22001, 22013, 22015 (guillemets
d'attributs HTML `charset="utf-8"`, `class="sig"` : du code, pas une faute).

Déjà corrigées par C2-LANGUE dans les fichiers du compte 2 (non refait) : `V2LageVoll.jsx:84` et `profilSchalter.js:85`.

## Preuves

- `git apply --check` : 5/5 sur pose-m @ cea0b203ea et 5/5 sur pose-l @ 975579de5c ; appliqués ensemble dans l'ordre :
  +45 / −16 lignes, App.jsx 22520 lignes.
- `pruefen.mjs --dateien modell.js ausfuehren.js tore.js App.jsx` : **20 fautes avant → 6 après**, les 6 restantes
  hors champ (paie ×2, 12367, attributs HTML ×3). Les 3 fautes de grammaire (ausfuehren:72, tore:104, :129), que
  `pruefen.mjs` ne sait pas voir, sont vérifiées dans le diff.
- Bancs (état final, patchs 01–05 appliqués, planZwilling non touché) : 38 fichiers × UTC et Europe/Berlin, chacun seul, `--maxWorkers=1`, contrôle `grep -E 'failed|skipped|:: *$'`
  vide pour tous **sauf** `hf-ma-sicht-1129/b6bis-wa-leser-garde` : **rouge AUSSI sur pose-m sans patch** (même
  sortie : `supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql` = lecteur de state:wa non classé) ;
  sans rapport avec ces patchs → BESOIN COMPTE 1 : classer cette migration dans la table du banc.
- Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`, `npx vite build`), les 5 patchs appliqués :
  **156 assets, 0 hôte réel** (seul `https://faux.supabase.co` dans dist).
