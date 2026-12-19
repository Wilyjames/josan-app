# CHAÎNE des patchs « à poser » sur la pose n (lot I130 C2-INDEX-BESOINS-2, compte 2, 19.12.2026)

Tête : `reprise/pose-1218-n-essai` @ **18ee6e1b94**. Arbre jetable, jamais poussé. Chaque patch est appliqué seul, dans
l'ordre de la colonne « ordre de pose sur n » de `INDEX-BESOINS-C1.md` : `git apply --check`, puis `apply`, sinon `-R --check`
(sans objet), sinon `--3way`. Un commit local par patch. Les fichiers générés sont régénérés par LEUR script.
Chaque banc a été lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Paie jamais ouverte.

## 1. Ordre prouvé (chaîne finale, 30 commits au-dessus de 18ee6e1b94)

| ordre | patch | résultat |
|---|---|---|
| 2, 3 | ls-p1, ls-p1g | posés |
| 5, 6, 7 | ls-p4n, ls-p7, gc-01 | posés |
| 9 | n2-02 | posé en `--3way` |
| **9.1** | **n2-02b** (neuf, `index-chaine/`) | posé : keine-paie, V2LageKopf.jsx et V2LageVoll.jsx retirés de `ROUGE_JSX_19_12` |
| 13 | rpp-03 | posé en `--3way` |
| 14.1 → 14.5 | fp-00, fp-01, **fp-02 avec `--exclude` des 5 fiches conformes**, fp-03, ap-01 | posés |
| 15 | ap-03 | posé |
| 18 → 24 | rt-01, rt-02, dc-01, rn-01, rn-02, sm-01, sm-02 (fac.) | posés |
| 27 | ap-05s | posé |
| **27.5** | **fr-01r** = fr-01 refait par `reste.py` APRÈS ap-05s | posé (mêmes lignes ajoutées que fr-01) |
| + | fusion `reprise/c2-seul-fiches-reste-1219` | sans conflit |
| **27.7** | **fr-03** (neuf) : fiche `fix-v2-a53-rueckweg-1219` au format §2bis | posé |
| 30, 31 | af-02, ct-01 | posés en `--3way` |
| 32 | lbg-01, puis `fiche-auszug.cjs --nur-verboten` | posé ; sha256 du gen `c747ee2f01197576` = celui annoncé par I105 |
| fin | `zwilling-fichen-index.mjs`, `messung-schalter-manifest.mjs`, `pruefen.mjs --alle --offen-schreiben` | régénérés ; remplacent ap-04, fp-04, ap-02, ap-05g et fr-02, qui ne s'appliquent plus |

Avec leurs branches (arbre jetable 2, au-dessus de la chaîne) : la fusion de `c2-seul-zyklus-traeger-1219` puis **af-01** ;
la fusion de `c2-seul-a54-appelants-1219` puis **a54-01**, **a54-02** ; la fusion de **`c2-seul-a06-6-1219`** puis **a54-03**
(a54-03 vient de la branche a06-6 : la liste qu'il pose porte V2Tafel ; sans cette branche, il est en conflit).
La fusion de **`c2-seul-zeitband-1219` après rt-02** est en conflit sur la même ligne de `zeit-audit13-1219.test.js` ⑥. Il faut
garder les deux exceptions : la version prouvée est **`rt-02-zeitband-fusion.diff`**, 10/10 en UTC et en Berlin.

## 2. Conflits entre patchs, et l'ordre ou la version fusionnée

| conflit | cause | solution prouvée |
|---|---|---|
| fr-01 × ap-05s | 6 fiches où les deux ajoutent en fin de fiche ; le `--3way` est impossible (fr-01 vient d'une base absente) | ap-05s d'abord, puis `fr-01-sur-ap05s.patch` (`reste.py` relancé). Diff des lignes « + » triées : vide |
| rt-02 × c2-seul-zeitband | même ligne ⑥ (widerspruchLage contre V2ZeitBand) | `rt-02-zeitband-fusion.diff` : les deux `!p.endsWith(...)` sur la ligne, chacun avec son commentaire |
| n2-02 × keine-paie | n2-02 libère V2LageKopf et V2LageVoll de la paie, et le cliquet exige de les retirer de la liste | `n2-02b-keine-paie-cliquet.patch` : 2 lignes retirées. Avant 3 rouges, après 1 (zweiterStand, préexistant) |
| a54-03 × a54-appelants seule | la dernière version de a54-03 vient de `c2-seul-a06-6-1219` | fusionner aussi a06-6 (colonne « avant » mise à jour) |
| fp-02 × tête | 5 fiches C2 déjà complétées par C1 (723d616907, bbe613d570) | `--exclude` de ces 5 fiches ; le reste (pruefen.mjs `--alle` et 2 fiches) passe |
| a104-01 × tête | la fusion de `c2-seul-audit-10-4-1219b` est en conflit dans `HeuteZuerst.jsx:22` (`akteur.js` de C1 contre `akteurProfile` de la branche) et dans les générés | **branche à rafraîchir** sur la tête (a104-01 reste facultatif) |

## 3. Bancs : tête nue → chaîne (UTC et Berlin identiques)

| banc | patch | tête nue | chaîne |
|---|---|---|---|
| chiffres-einsatz-1215 | dc-01 | 19/20 | 20/20 |
| paie-code-casse-1219 (neuf) | dc-01 | absent | 3/3 |
| wortlaut-532-stammdaten-fiche-pglite | rn-02 | 16/17 | 17/17 |
| pt409-statt-40001 (neuf) | rn-02 | absent | 4/4 |
| lot6-konvergenz-1218 | rt-01 | 9/10 | 10/10 |
| zeit-audit13-1219 | rt-02 | 9/10 | 10/10 (et 10/10 avec zeitband fusionné) |
| ergebnis-1218 | rn-01 | 4/5 | 5/5 |
| faisable-1219 | ct-01 | 18/19 | 19/19 |
| lookbehind-gen-gleich-1219 (neuf) | lbg-01 | absent | 5/5 |
| pruefen (c2-fichen) | fp, ap, fr, fiches-reste, fr-03 | 6/7 | 7/7 |
| alle (c2-fichen, neuf) | fp-02 + offen régénéré | absent | 5/5 |
| keine-paie | — | 430/431 | 430/431 (zweiterStand, préexistant, pris par C1) |
| inchangés et verts | — | cycles-scenes 9, paie-code-temoin 2, compat-ios-build 5, garde-statique 4, fix-403-client 9, dossier-r6-zwei-tabs 6, g6-inverse-gardes 10, vertretung-pglite 24, c2-maquette-choix 5, lage-voll 17, r33-recette 5, zeit 33 | idem |

Branches (arbre 2) : audit54 17/17, audit54-appelants 3/3, audit16-1218 11/11, audit16-a54 2/2, lage-a54 3/3, lage-voll 17/17,
zyklus 10/10. Build factice sur la chaîne : 167 assets, 0 hôte réel (`bank.supabase.co` = liste locale de `src/supabase.js`).

## 4. SANS OBJET : déjà dans la tête, ou repris par C1 (bancs verts sur 18ee6e1b94 nu)

- **n2-01** : déjà dans la tête (`apply -R`).
- **n2-03** : C1 l'a repris autrement (595600:4 dit « clé client v2_zwei_tabs_c2_1219 ») ; r33-recette-pglite 5/5.
- **rpp-01** : fusion 136 (9f4a02591a) ; warum-1218 15/15, ecrans-echt-1218 22/22, mz-1218 30/30.
- **rpp-02** : 276014a48f. ecrans-172-1217 est rouge pour une **autre cause** (voir §6).
- **rpp-04** : c20cacb520 ; terrain-1218 25/25.
- fp-02 pour 5 fiches (`concept-v2-audit-10-4`, `-audit-18-20`, `-maxalter`, `-population`, `-ressource-rueckkehr-1219`).
- ap-04, fp-04, ap-02, ap-05g, fr-02 (générés) : remplacés par la régénération des scripts.

## 5. NE PAS POSER ou À REBASER

- **NE PAS POSER** (inchangé depuis I108) : ls-p3 (+0,8 s), ls-p5, ls-p4, dn-d1, rf-02.
- **À rebaser par le lot d'origine** (conflit sur 18ee6e1b94, fichiers bougés chez C1) :
  - ls-p2 : `V2Ausfuehrung.jsx:16`, après A63 df327dbc57 ;
  - ls-p5n : `appDaten.jsx:128` et `innenMotor.jsx:10`, après la fusion 129 ;
  - reg-01 : `concept-v2-parallel-1218.md` et `concept-v2-vertraege-echt-1218.md` ;
  - ap-05o (proposition) : `planspiel-ablauf-innen-1218.md`, `planspiel-liste-1218.md` et `zwilling-verteilung-1204.md`.
- **À rafraîchir** : la branche `c2-seul-audit-10-4-1219b` (HeuteZuerst.jsx), avant a104-01.

## 6. Hors chaîne, vu en route (compte 1)

- **ecrans-172-1217** est rouge sur 18ee6e1b94 (24/25) : `v2/ansicht/krise/V2Krise.jsx:15` contient « supabase » (A61, C1,
  8b4de4a5f9 / 85e604e10d) et tombe dans la garde « aucun import supabase ni paie ». Zone interdite (krise) : rien n'est proposé ici.
- **keine-paie** : `ansicht/zweiter/zweiterStand.js`, préexistant, pris par C1.

## 7. Suite (demandes de la coordination 03:21 et 03:32) — tête du jour 87de432854

**rouges-pose-n/01 après `c2-int-montages-1219` @7cd71a8bd9 : NE PASSE PAS tel quel.** La branche montages change la ligne
juste au-dessus dans `maxalter-band-1219.test.js` (le `toMatch` de quellenZeit passe par `useMemo`) : le contexte du patch ne
colle plus. **Refait par-dessus** : `rpn-01-apres-montages.patch` (même ligne 84 → 100). Sur tête + montages : sans le patch
3/4, avec 4/4, en UTC et en Berlin. Ordre : montages, puis rpn-01m (rpn-01 reste la version « sans montages »).

**Nouveaux patchs, essayés au-dessus de la chaîne (arbre 18ee6e1b94 + §1)** : af-03, af-04 → af-04a → nt-01b, rt2-01, aa-01 posés ;
lg2-01 en `--3way` ; nt-01 et af-04b en conflit, c'est voulu : ce sont les variantes « sans la chaîne ».
- **aa-01** demande la fusion de `c2-seul-appelants-a-1219b`, qui embarque zeitband : même conflit ⑥ dans zeit-audit13, même
  résolution que `rt-02-zeitband-fusion.diff`. Ensuite lot5-signale-assistent 17/17, lot6 10/10, zeit-audit13 10/10.
- **ae-01 × af-01** : même branchement (`signaleNachAudit12` dans `signale.js`). Prendre l'un **ou** l'autre. Avec af-01, poser
  aussi `ae-01-banc-seul.patch`, sinon audit12-1219 reste à 15/16 ; avec lui, 16/16 en UTC et en Berlin.
- af-03 : besoin-i120b-dossier-verlauf 7/7, chromium 2/2. af-04 : erinnerung-version-506301-pglite 11/11.

**Sur 87de432854**, C1 a déjà posé 540000 dans NACH et dans SANS_AUCH (fusion 156t) : **nt-01 et nt-01b sont SANS OBJET**.
NACH s'y termine par 503600, 510000, 540000, 550000 : rn-02, af-04a et nt-01b ne s'appliquent plus. Ils sont remplacés par
**`rn02-af04-sur-87de.patch`** = rn-02 + af-04, avec 506300 et 506301 placés juste après 503600 (NACH trié), et 506300 dans
SANS_AUCH. Bancs : wortlaut-532 17/17, pt409 4/4, dossier-r6 6/6, g6 10/10, erinnerung-506301 11/11.
**vertretung-pglite est rouge sur 87de432854 NU** : `20261219610000_rollen_recht_1219.sql` (C1) manque dans NACH. Avec cet
ajout (temporaire, non livré), il passe à 24/24 en UTC et en Berlin : c'est un BESOIN COMPTE 1 (ou un lot NACH-TETE).
Le rouge ecrans-172 (V2Krise.jsx) est confié à I141 : pas traité ici.
