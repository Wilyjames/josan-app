# État de la fenêtre B (SESSION B, colonne B, lots B5+) — mis à jour toutes les 10 min

**Mise à jour** : 17.12.2026, 13:03 UTC.
**Branches** : `reprise/ablaeufe-katalog-1217` (lots 36 à 50 ; dernier 092f333f3d = état ; LOT 50 = ef72c8b123) et `reprise/b51-auto-max-1217` (LOT 51, partie de origin/reprise/pose-1217-i @ f0f94a710b, qui contient les lots jusqu'au 49 mais PAS le LOT 50). Dernier lot poussé : `ef72c8b123` (LOT 50, V9b komm). ls-remote = local : OUI.

## Lots faits (V6.reprise : le plafond = ce que le code permet)
| LOT | sha | domaine | plafonds (1/2/3/4) |
|---|---|---|---|
| 36 | e3b04e168d | verw | 16 à 4 (après LOT 38) |
| 37 | 8a4c6e2958 | plan r1 | — |
| 38 | 5038b955b5 | plan r2 | plan 221/10/23/17 |
| 39 | c035709f90 | terrain | 72/1/3/2 |
| 40 | 86635566cd | res | 68/26/54/14 |
| 41 | 7a02de062f | komm | 75/26/23/15 (entre dans reprise/pose-1217-g) |
| 42 | 561f75fb1f | netz | tous à 1, raisons structurelles |
| 43 | 054dc90cf2 | geld | 9/7/10/14 |
| 44 | 58db2633ad | ln | 11/14/14/8 (paie intouchée) |
| 45 | 70ba1b4c53 | projekte | 8/14/3/4 |
| 46 | d36d872554 | notation | 4/0/1/2 (Art. 22 DSGVO garde les décisions) |
| 47 | 71e8a14e54 | V9a admin-accounts | aktiv 4, Rollen 4, einladen 3, löschen 3, Passwort 1 (clé vernetzung:admin_tuer_1217) |
| 48 | 9a4e6eacde | V9c ich | Kanal senden 4, Hausregel 4, Dossier löschen 3, Kanal zurücknehmen 3, Doku erstellen 3, Aushang 2 (clé vernetzung:ich_1217) |
| 49 | de07d39b0b | V9b res | 3 à 4, 16 à 3, 4 restent à 2 (clé vernetzung:entwurf_objekt_1217) |
| 50 | ef72c8b123 | V9b komm | 5 à 4, 2 à 3 (même clé) |
| 51b | 3d3cfdd538 | AUTO-MAX catalogue 202100, merge du LOT 50, plafonds avec komm (branche b51) | 1483 lignes du catalogue à leur grenze ; Abläufe 32/65/71 |
| 51 | 104db61896 | AUTO-MAX (branche b51) | 168 Abläufe au plafond, 11 de paie intouchés (clé vernetzung:auto_max_1217, migration 20261217202000) |
V6.reprise est TERMINÉE pour les 10 domaines. Vernetzung : 253/253 tests en UTC et en Berlin. Build factice : 139 assets, reel 0.
Le détail de chaque lot est dans docs/stand-1217/B.md ; les comptes et les bancs dans docs/schalter/vernetzung-wirkung-1217.md.

## Lot en cours : LOT 52 (V9b ln et projekte), sur reprise/ablaeufe-katalog-1217 ; aucun fichier de code modifié
- LOT 51b est TERMINÉ et livré : 17d1cc9495 sur reprise/b51-auto-max-1217 (lot en 3d3cfdd538). Rien n'y reste en suspens.
- Branche courante : reprise/ablaeufe-katalog-1217 @ 092f333f3d (+ ce fichier) ; elle contient le LOT 50 mais pas le LOT 51.
- Étape exacte du LOT 52 : les portes sont lues, l'écriture des entrées dans `src/lib/vernetzung/wirkung/objektTuer.js` commence.
  - ln :
    - lnAkzeptieren ↔ akzeptanzZuruecknehmen : 4 ;
    - lnAkzeptanzZuruecknehmen ↔ akzeptieren : 4 ;
    - dateiLoeschen ↔ dateiWiederherstellen : 4, et l'inverse ;
    - erloesZuordnen ↔ erloesSchicht entfernen : 4 ;
    - lnEntkoppeln et boxNeuZuordnen : 3 ;
    - le `rec` voyage dans le `json` ; le stock passe avant lui dans les portes ;
    - sakraAnschreiben, unterschriftAnfordern, lnArtWaehlen et reSetzen : porte non trouvée hors de la vue, ils restent à 2.
  - projekte :
    - Dossier speichern ×4 : 4 si le dossier est neuf (↔ loeschen), 3 s'il existe (deckelFuer), au nom de la session (ich) ;
    - nachtragNachweisSetzen : 3 ;
    - Schicht aus Plan, Positionen, Wochenplan, Serie et Lager melden : 2 (ZUSTAND : updateWeek d'App.jsx).
  - Ensuite : ln.js et projekte.js enregistrent par-dessus sous OBJEKT_SCHALTER ; banc v9b étendu ; tests ; build ; commit et push ; « B LOT 52 PRÊT ». Puis C5.

## Ensuite
- (V9a faite, LOT 47.) V9b : brouillon structuré (objet JSON validé par la porte), sous une clé AUS ; les pas « OBJEKT » (res, komm, ln, projekte) montent à 3 ou 4 selon leur rückweg.
- V9c : porte de lecture de l'identité de session (ich), avec V9b ; elle relève les pas IDENTITAET (ln : kanalSenden ; projekte : Aushang, Doku erstellen, Dossier löschen, Hausregeln).
- C5, sur la branche `reprise/c8-c5-machbarkeit-1217`, sous la clé `hotfix:chiffres_c5_1217` (AUS) : `src/lib/zwilling/machbarkeit.js` importe lib/lohn.js et lib/woche.js ; corriger le défaut C5 de docs/plan-1217 (FIX-CHIFFRES) ; aucun calcul de paie modifié.

## Décisions reçues
- demo.reset reste à 1 ; rg.annehmen passe à 3 quand une porte serveur existera ; dc.wiederherstellen à 3 ; st.arbzg a un plafond 4, niveau réglé inchangé.
- ln et geld : la paie passe par ses portes existantes, sans modifier un calcul.
- Les nouvelles migrations partent de 20261217202000. Ne pas toucher tagesbericht_erinnerung.

## Choix notés
- Aucune personne n'est inventée pour le Zwilling : les pas IDENTITAET attendent V9c.
- V9a : le monde du Vorführmodus de adminTuer.js est propre au module ; KontoView garde le sien.

## Migrations
- `20261217202000_auto_max.sql` et `20261217202100_auto_max_katalog.sql` (LOT 51 et 51b), avec leurs inverses. Poser `vernetzung:auto_max_1217`, PUIS appliquer 202000 puis 202100 ; pour revenir : inverse de 202100, puis inverse de 202000.

## Clés à allumer (toutes AUS aujourd'hui)
- `vernetzung:wirkung_<domaine>_1217` (10 domaines) ;
- `vernetzung:admin_tuer_1217` (V9a, faite ; client seulement, pas d'entrée ETAT-CIBLE) ;
- `vernetzung:ich_1217` (V9c, faite ; client seulement) ;
- `vernetzung:entwurf_objekt_1217` (V9b : res et komm faites) ;
- `vernetzung:auto_max_1217` (LOT 51 ; lue par la migration 202000).

## Blocages
Aucun. Constat hors lot : `t12-etat-cible-pglite` est déjà rouge. Il manque à ETAT-CIBLE 13 gardes de migrations d'autres lots : fix:*_1216/1217, hotfix:*_1216, sicherheit:*_1217. `/scratchpad.log` est toujours à la racine : signalé, pas supprimé.

## Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites.
- Build factice seulement, jamais `npm run build` nu. La commande est dans le résumé de la consigne.
- Tests avec `NODE_OPTIONS=--max-old-space-size=4096` et `--maxWorkers=3`.
- Aucun sous-agent.
