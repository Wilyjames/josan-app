# État de la fenêtre B (SESSION B, colonne B, lots B5+) — mis à jour toutes les 10 min

**Mise à jour** : 17.12.2026, 12:11 UTC.
**Branche** : `reprise/ablaeufe-katalog-1217`. Dernier lot poussé : `9a4e6eacde` (LOT 48, V9c). ls-remote = local : OUI.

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
V6.reprise est TERMINÉE pour les 10 domaines. Vernetzung : 253/253 tests en UTC et en Berlin. Build factice : 139 assets, reel 0.
Le détail de chaque lot est dans docs/stand-1217/B.md ; les comptes et les bancs dans docs/schalter/vernetzung-wirkung-1217.md.

## Lot en cours : V9b res (LOT 49), NON COMMITÉ
- Fichiers écrits, lint OK, pas encore testés :
  - `src/lib/vernetzung/wirkung/objektTuer.js` (nouveau) : clé `vernetzung:entwurf_objekt_1217` (AUS) ; objektEntwurf et objektAus (champ `json` ≤ 64 KiB, objet ordinaire seulement) ; table OBJEKT_TUER pour les 23 pas OBJEKT de res ;
  - `src/lib/vernetzung/wirkung/res.js` : il enregistre par-dessus quand la clé est AN.
- Plafonds prévus : Fahrt anlegen↔löschen 4 ; Miete neu↔archivieren 4 (modification 3, par deckelFuer) ; Verbrauch-Einstellungen↔valeurs d'avant 4 ; 16 pas à 3 ; 4 restent à 2 (ZUSTAND : anfrageZuordnen, unterkunftZuordnen ×2, sucheBeauftragen).
- Étapes restantes : banc `wirkung-v9b-objekt.test.js` ; fiche `docs/schalter/vernetzung-entwurf-objekt-1217.md` et fichenIndex ; tests de vernetzung en UTC et en Berlin ; build ; B.md ; commit et push ; message « B LOT 49 PRÊT ».
- Ensuite le LOT 50 : V9b komm (7 pas ; leurs portes partent des composants : alleProfilRepository.setzen, dispoGruppeRepository.profilSetzen, markiertUmschalten, postfachAktionen.schulungZuweisen…), puis ln et projekte (pas OBJEKT), puis C5.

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
Aucune écrite.

## Clés à allumer (toutes AUS aujourd'hui)
- `vernetzung:wirkung_<domaine>_1217` (10 domaines) ;
- `vernetzung:admin_tuer_1217` (V9a, faite ; client seulement, pas d'entrée ETAT-CIBLE) ;
- `vernetzung:ich_1217` (V9c, faite ; client seulement).

## Blocages
Aucun. Constat hors lot : `t12-etat-cible-pglite` est déjà rouge. Il manque à ETAT-CIBLE 13 gardes de migrations d'autres lots : fix:*_1216/1217, hotfix:*_1216, sicherheit:*_1217. `/scratchpad.log` est toujours à la racine : signalé, pas supprimé.

## Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites.
- Build factice seulement, jamais `npm run build` nu. La commande est dans le résumé de la consigne.
- Tests avec `NODE_OPTIONS=--max-old-space-size=4096` et `--maxWorkers=3`.
- Aucun sous-agent.
