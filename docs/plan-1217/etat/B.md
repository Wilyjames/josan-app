# État de la fenêtre B (SESSION B, colonne B, lots B5+) — mis à jour toutes les 10 min

**Mise à jour** : 17.12.2026, 11:54 UTC.
**Branche** : `reprise/ablaeufe-katalog-1217`. Dernier lot poussé : `d36d872554` (LOT 46). ls-remote = local : OUI.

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
V6.reprise est TERMINÉE pour les 10 domaines. Vernetzung : 253/253 tests en UTC et en Berlin. Build factice : 139 assets, reel 0.
Le détail de chaque lot est dans docs/stand-1217/B.md ; les comptes et les bancs dans docs/schalter/vernetzung-wirkung-1217.md.

## Lot en cours : V9a (LOT 47), NON COMMITÉ
But : sortir callAdmin et demoAdmin hors de legacy/App.jsx, sous une clé AUS, sans toucher App.jsx. Zugang aktiv et Rollen à 4 ; einladen et löschen à 3 ; Passwort reste à 1.
Fichiers écrits, lint OK, pas encore testés :
- `src/lib/adminTuer.js` (nouveau) : ADMIN_TUER_SCHALTER = `vernetzung:admin_tuer_1217` ; copie de demoAdmin et de callAdmin (adminMitFrist, adminAntwortFehler) ; supabase.js en import dynamique ; gardes « pas soi-même » (auth.getSession), garde master/chefin pour soi ; cloches rechtEntzogenNotif ; gestes zugangAktivSetzen, zugangRollenSetzen, zugangEinladen, zugangLoeschen ; aides de banc `_adminClientSetzen`, `_demoZuruecksetzen`.
- `src/lib/vernetzung/wirkung/zugangTuer.js` (nouveau) : ZUGANG_TUER et zugangTuerGesten(PLAN_GESTEN).
- `src/lib/vernetzung/lauf.js` : `export const wirkungKarteLesen`.
- `src/lib/vernetzung/wirkung/plan.js` : 2 imports ; registrieren() enregistre les gestes V9a par-dessus (même id) seulement si la clé est AN.
Étape exacte : enregistrer la clé. Il reste à :
1. Ajouter l'entrée read_from `vernetzung:admin_tuer_1217` (migration null) à la fin de docs/schalter/ETAT-CIBLE.json.
2. Écrire une fiche (docs/schalter/vernetzung-admin-tuer-1217.md, clé dans l'en-tête, section Retour), puis lancer `node scripts/zwilling-fichen-index.mjs`, qui régénère fichenIndex.json.
3. Écrire le banc `src/lib/vernetzung/__tests__/wirkung-v9a-admin-tuer.test.js` : clé AUS → gestes inchangés (plafond 1, KONTO_DEMO) ; clé AN → 4/4/3/3 ; paires ; gardes ; Vorführmodus ; client mocké.
4. Relancer vernetzung en UTC et en Berlin, puis le build factice ; écrire B.md (LOT 47) et la fiche ; commit, push, ls-remote, message « B LOT 47 PRÊT ».

## Ensuite
- V9b : brouillon structuré (objet JSON validé par la porte), sous une clé AUS ; les pas « OBJEKT » (res, komm, ln, projekte) montent à 3 ou 4 selon leur rückweg.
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
- `vernetzung:admin_tuer_1217` (V9a, en cours).

## Blocages
Aucun. `/scratchpad.log` est toujours à la racine : signalé, pas supprimé.

## Règles de travail
- Commits : `git -c user.name=REPRISE -c user.email=reprise@bus commit`, chemins explicites.
- Build factice seulement, jamais `npm run build` nu. La commande est dans le résumé de la consigne.
- Tests avec `NODE_OPTIONS=--max-old-space-size=4096` et `--maxWorkers=3`.
- Aucun sous-agent.
