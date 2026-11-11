# RAPPORT — a/fix-lib-3-1111 (poste A.l-p030)

11.11.2026. Fichiers du poste : `src/lib/entscheidungen.js`, `src/lib/globalSuche.js`, `src/lib/konsequenzen.js` et leurs bancs.

## Fait
| Sujet | Commit | Fichier | Ce qui change |
|---|---|---|---|
| P030-1/2/3 | 7fd36dbfa, e787c03a9, ce7d2cbc7 (avant la reprise) | globalSuche.js, entscheidungen.js | inchangé, non réécrit |
| Fusion candidate train 30 | 40d5627cd | — | `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc0, merge propre |
| a/fix-lib-2-1111 @6d31bbf36 | — | — | déjà ANCÊTRE de la branche (P020-F9/F7/F15) : rien à fusionner, rien refait |
| F95 = F17 = P082-3 = P090-01 (décision n° 20) | fadbe3640 | globalSuche.js | la loupe ne lit les Anträge que si `allow` porte « antr » — derrière l'interrupteur `read_from["suche:antraege_nur_antr"] = "an"` ; absent = AUS = la loupe d'avant. Fiche : docs/schalter/suche-antraege_nur_antr.md |
| T12 (reprise de 6d12f7208, mod-lib 7) | fadbe3640 | globalSuche.js | un trou (null) dans semaines / Kasten / Mitarbeiter / Anträge ne fait plus tomber la recherche |
| N3 (reprise de b4c3f5dc0, mod-lib 5) | fadbe3640 | entscheidungen.js | le retard d'une Entscheidung se compte en jours de Berlin |
| P016-F1 (reprise de f57c0fb21, rev-lib 12) | fadbe3640 | entscheidungen.js | `SPERRE_ZIEL` : ma_nicht_planbar et pflicht_vor_einsatz arrivent chez Teamleiter / Einsatzleiter sur « plan » (ÉLARGIT, pas d'interrupteur) |
| K3 (reprise de 0e5d89256, mod-lib 8) | fadbe3640 | konsequenzen.js | « +1,5 h im Lohn » (virgule) |
| P032-3, part lib | 098f7b9c5 | entscheidungen.js | `ENTSCHEIDUNG_REITER` + `reiterFuer(regel)` : règle LN → onglet (postfach / offen / zeitraum). Additif, rien retiré |
| Fiche de l'interrupteur de P030-3 | fadbe3640 | docs/schalter/entscheidungen-nur_recht.md | manquait |

## Décisions prises (PROTOCOLE §5)
- F95 : nom de l'interrupteur `suche:antraege_nur_antr`. Le lot L (a/lot-l-sicherheit-1111) ne porte NI la ligne 209 NI un interrupteur client pour P082-3 (vérifié : son diff de globalSuche.js = 1 ligne, l.154 `s.unter` ; sa fiche ne connaît que l'interrupteur SERVEUR `antraege_daten_nur_ansicht`, P085-3). Par analogie avec P030-3 (`entscheidungen:nur_recht`, même mécanisme `schalterAn`).
- P016-F1 rejoué sans interrupteur : il AJOUTE une ligne au radar de deux profils, il ne réduit rien (tranché par la revue lib, délégation du 10.11).
- P032-3 : dans entscheidungen.js seule la table peut vivre ; l'ancre `teamleiter-ln-anfordern` reste (bancs code-anker-register / woche3 l'épinglent). La part écran est routée (ci-dessous).

## Fautes routées (bus)
- 20261111T040321Z-A_l-p030-A_u-app2-asr3 → A.u-app2 : P032-3 App.jsx:5726/6140 (`onGehZu` avec `reiterFuer`).
- 20261111T040323Z-A_l-p030-M1_r26-un12 → M1.r26 : P032-3 LnManagementView.jsx:310/318.

## Bancs (codes nus)
- Rouge AVANT (sources de 40d5627cd, bancs neufs) : `vitest run src/__tests__/fix-lib-3-1111 src/__tests__/parcours-082-1111` → code 1, 16 rouges / 23.
- APRÈS, à 098f7b9c5 : les 189 bancs voisins (tous les fichiers de banc qui nomment globalSuche, entscheidungen ou konsequenzen, + les bancs neufs), en 12 tranches de 16 : codes 0 0 0 0 0 0 0 0 0 0 0 0 — 189 fichiers, 3056 tests, 3056 verts, 0 rouge.
- Bancs neufs : src/__tests__/parcours-082-1111/suche-zeigt-fremde-antraege.test.js ; src/__tests__/fix-lib-3-1111/reprise-mod-lib-n3-k3-t12.test.js ; src/__tests__/fix-lib-3-1111/tl-radar-sperre.test.jsx ; src/__tests__/parcours-032-1111/erledigen-kennt-den-reiter.test.js.
- Bancs existants mis à la nouvelle forme (même nombre, même rigueur) : src/__tests__/bugs947/l03/S068-1-S068-2-S068-3.test.js (virgule) ; src/lib/__tests__/d1-die-eine-warteschlange-der-entscheidungen.test.js (Sperre du Teamleiter sur « plan »).
- Un premier rejeu des 186 fichiers en UNE commande a dépassé 900 s sans rendre (code 124) : d'où les tranches.
- NON joués : `npm run build` ; banc .rouge p090-01 de a/parcours-090-1111 (même faute que P082-3, à reprendre) ; sonde Playwright schirm-032 ② (attend App.jsx) ; mesure de lenteur de `sucheAlles` avant/après ; les 3 tailles d'écran.

## Migrations
Aucune.

## État sur le train
- Sur `origin/coord/train-ecrans-5` : devant 500, derrière 0 ; `git merge-tree --write-tree` propre.
- Avec a/lot-l-sicherheit-1111 : conflits HORS de mes fichiers (docs/LOT-L…, docs/schalter/lot-l-sicherheit.md, l14…pglite.test.js, w4-reihenfolge-31-32-pglite.test.js, manifest-abweichungen.json) ; globalSuche.js se fond (lignes différentes).

## POINT D'ARRÊT (11.11, relève demandée par A.chef-lib)
Branche verte sur ses 189 bancs voisins à 098f7b9c5 (+ ce rapport). Reste, dans l'ordre :
1. `npm run build` à 0.
2. Reprendre le banc .rouge de a/parcours-090-1111 (p090-01-lupe-antraege-ohne-recht) : le verdir avec l'interrupteur EIN, ou noter qu'il double parcours-082.
3. Demander sur le bus à M1.lot-l1 / M1.lot-l2 de confirmer qu'ils ne coderont pas la ligne 209 (constaté absent de leur branche) et leur donner le nom `suche:antraege_nur_antr`.
4. Mesure avant/après de `sucheAlles` ; les trois tailles (390/820/1440) de la loupe avec l'interrupteur EIN (local).
5. RENDU complet au chef (ce rapport en tient lieu pour l'instant) ; à chaque « TRAIN n en prod » : merge de la tête de coord/train-ecrans-5.
6. FAUTES REÇUES NON TRAITÉES (bus, non acquittées, lues seulement au titre) : 20261111T034634Z-M1_r16c-A_l-p030-e5uj (P060-F3 : la loupe montre montant et état d'une Rechnung sans vue finanzen/ln) ; 20261111T041834Z-M2_v17-A_l-p030-1bia (P085-6 : la branche écrit « Urlaub / Abwesenheit », le banc du parcours 085 attend « Urlaub » — reprise du banc demandée). Acquittée mais à finir : 20261111T034759Z-M1_r17a-A_l-p030-my9y (P082-3 fait ; sa part P085-2 non regardée). Acquittée, faite : 20261111T040115Z-M2_v04-A_l-p030-1ddd (P016-F1).
Les commits fadbe3640 et 098f7b9c5 portent encore une ligne Co-Authored-By (poussés avant que la règle me parvienne ; non réécrits, pas de force-push).
