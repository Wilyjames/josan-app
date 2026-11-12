# RAPPORT — Revue 18 « fuhrpark » (`a/rev-fuhrpark-1111`, 11.11.2026)

## État : FINI. Rien d'inachevé dans le périmètre.
- Tête de la revue : voir `git log -1 origin/a/rev-fuhrpark-1111` (dernier commit de code : 4944c9e010, P029-4).
- Audit fusionné et jugé : `a/mod-fuhrpark-1111` @ 8e3995ccb3 (refetché : inchangé). Ses 8 commits : tous BONS.
- Les fautes du parcours 099 (P099-02, -03, -05, -08) sont CORRIGÉES (f9d8bd65ff, b7a165134c) ; aucune ne reste.
- Prochaine étape (hors fenêtre) : poser la migration 20261111308000 en staging, puis H3 ; faire corriger H1/H2.
- Pour reprendre : `git fetch origin a/mod-fuhrpark-1111` ; corriger dans `src/modules/fuhrpark` ; banc dans `src/__tests__/rev-fuhrpark-1111/` ; rejouer ; pousser.

## Corrections (toutes avec banc de comportement, rouge avant / vert après)
| id | fichier | ce qui change | commit |
|---|---|---|---|
| n°9 | FahrzeugProtokollSheet.jsx:92 | protocole refusé → plus de signature PNG orpheline (validation avant `saveFile`) | f51cb24fea |
| P009-07 | logic.js:877, FahrzeugProtokollSheet.jsx | MA sans permis qui signe lui-même → « Melde dich beim Fuhrpark » | 815197314a |
| F13 | tuevNeu.js:29 | Ereignis TÜV « gültig bis 15.03.2028 » (plus l'ISO) | rev-fuhrpark 3 |
| n°11 | FuhrparkBereich.jsx:1233 | > 60 protocoles → ligne « n weitere, ältere Protokolle » | rev-fuhrpark 4 |
| n°12 | 3 bancs audit-1011-* | `__dirname` → import.meta.url (eslint), assertions inchangées | rev-fuhrpark 5 |
| R9 | FuhrparkWaechter.jsx:72-73 | cloche TÜV « (01.11.2026) » (plus l'ISO), ids inchangés | 45028253d8 |
| P069-01 | effizienz.js:349 | véhicule saisi à 00:33 → 1 jour (jour de Berlin) | rev-fuhrpark 10 |
| P069-09 | repository.js:266-268, FuhrparkBereich.jsx | deux onglets : seuls les champs touchés depuis l'ouverture s'écrivent (fiche + ADAC) | rev-fuhrpark 11/13/14 |
| P069-02 | repository.js:1078, FuhrparkBereich.jsx:949-990 + migration | porte client = table des droits (comme le serveur), ✎ visible, Speichern une fois ; droit donné à la GF par migration | 48c9087593, 913311e9a5, fa3f38648e, f436afa0d6 |
| P099-02/03/08 | FuhrparkBereich.jsx:951-977 | formulaire Führerschein amené à l'écran avec le nom ; « Führerschein-Nr. ist Pflicht » ; geprueftVon = personne connectée | f9d8bd65ff |
| P099-05 | logic.js:315 | « gg-js123 » après « GG-JS 123 » → refusé ; plaque ancienne inchangée reste éditable | b7a165134c |
| P029-4 | FuhrparkBereich.jsx:214/1426/1440/1445 | ADAC expiré : puce rouge « abgelaufen », non compté | 4944c9e010 |

## Décisions tranchées (délégation de le propriétaire du 10.11)
- n°10 + P099-03 : sans aucun numéro (ni avant ni maintenant) → refus ; numéro EXISTANT effacé exprès → enregistré avec l'avertissement « gilt als „fehlt“ » (le seul geste écran qui retire un permis reste).
- Point 2 de l'audit : rouvrir une période reste refusé sous TÜV dépassé (TÜV d'abord, puis rouvrir) — 2d95e41ec9.
- Point 7 de l'audit : « läuft heute/morgen ab » gardé ; la clé `status` ne change pas — 2d95e41ec9.
- P069-02 : DECISIONS-1111 n° 30 (coordinateur) — droit ajouté à la Geschäftsführung.

## Migration
- `supabase/migrations/20261111308000_gf_fuehrerschein_pflegen.sql` — **NON POSÉE**. Une ligne `role_permissions (geschaeftsfuehrung, sonder.fuehrerschein_pflegen)`, `on conflict do nothing`, aucun autre profil, aucune suppression. Manifeste : `ausstehend` ; `db-manifest vergleich` = 0 écart. Parité : banc PGlite `rev-15` (une ligne de plus, aucune de moins, idempotente). Client tolérant avant/après (lit la table). Ordre : code → migration → H3.

## Fautes hors périmètre (aussi dans docs/REVUE-1111/fuhrpark.md)
- H1 `src/legacy/App.jsx:6310` : « läuft in 1 Tagen ab » → morgen/heute (même ligne).
- H2 `src/modules/todo/logic.js:367` : idem.
- H3 `src/lib/rechteKatalog.js:105` : `standard: ["master", "fuhrpark", "chefin"]` — APRÈS la migration.

## Bancs joués (codes de sortie nus)
- Final : `src/modules/fuhrpark` + `src/__tests__/mod-fuhrpark-1111` + `src/__tests__/rev-fuhrpark-1111` + bancs extérieurs lisant les fichiers touchés + bancs des migrations + `w2/m02-manifest-rekonstruktion-pglite` → 222 fichiers, 3500 tests → 0
- `npx eslint src/modules/fuhrpark src/__tests__/rev-fuhrpark-1111 src/__tests__/mod-fuhrpark-1111` → 0 (0 erreur, 1 avertissement ancien FuhrparkWaechter.jsx:104)
- `node scripts/db-manifest.mjs vergleich` → 0 écart
- Invariants : `git diff --numstat` App.jsx / styles.js / roles.js → vide ; FuhrparkBereich.jsx 2377, logic.js 1765, repository.js 1965 lignes (inchangés).

---
# Reprise M1.c-flotte (11.11.2026, 04:50Z)
- Tête reçue : 24cf919747 ; `a/mod-fuhrpark-1111` @8e3995ccb3 déjà contenue (`merge-base --is-ancestor` = 0). 29 commits devant `origin/coord/train-ecrans-5` @ac82d59cc9, rien de fondu.
- Fusion du train @ac82d59cc9 (fa9756f67) : un conflit, `supabase/baseline/manifest-abweichungen.json` — résolu = version du train (112000, 120000, 121000 retirées de l'attente) + la ligne `"20261111308000": []` de la branche (migration NON POSÉE).
- Bancs après fusion : `npx vitest run src/modules/fuhrpark src/__tests__/rev-fuhrpark-1111 src/__tests__/mod-fuhrpark-1111` → 102 fichiers, 862 tests → 0 ; `npx eslint` mêmes dossiers → 0 (0 erreur, 1 avertissement ancien FuhrparkWaechter.jsx:104).
- Verrou de lot : `FuhrparkBereich.jsx` figure dans `a/lot-c-sid-1111` et `a/lot-j-geld-sicht-1111` (3 lignes, `BearbeitetGerade`) → non touché avant leur VERDICT.
- **POINT D'ARRÊT** : wagon rendu à A. Suite : seconde revue — lenteur mesurée, collisions, serveur (RLS, index, N+1), CSS 390/820/1440.

## SAUVEGARDE §8 (11.11, 09:05Z) — arrêt sur ordre de M1.chef-modules (relève inscrite dans annuaire/M1.md)
- Aucun code modifié depuis le RENDU (@0d1e9b4dda) : rien d'inachevé dans l'arbre.
- Seconde revue, fait : CSS aux 3 tailles (390×844, 820×1180, 1440×900), profil Administrator, monde local PGlite + vite, 14 véhicules inventés à noms longs — les 11 écrans (fzliste, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten) : 0 débordement horizontal, 0 date ISO à l'écran, 0 erreur de page, 0 bouton < 28 px au téléphone. Réserve : à la première passe le clic menu « fzliste » a rendu l'écran TÜV & Wartung (même texte que fzwartung) ; une seconde sonde donne bien « Fahrzeugliste » — l'écran fzliste lui-même n'a donc PAS été mesuré, à refaire.
- Seconde revue, NON faite : lenteur mesurée, collisions, serveur (RLS, index, N+1) — la lecture a été coupée par la limite d'usage avant tout résultat.
- Fautes reçues sur le bus, NON traitées, NON acquittées (boîte M1.c-flotte) : PR-verw-c-08 (fiche périmée annule TÜV et statut de l'autre ; dit doublon de P069-09 par …-o362, à vérifier) ; P023-D1 (FuhrparkBereich.jsx:1959/1970/1992/2035, € Kraftstoff lisibles par l'Einsatzleitung, derrière AUS) ; P039-1, 2, 6, 7 (pastille de suppression, Versicherung à rebours, hors ligne, Fahrer sans permis — part fuhrpark).
- Consigne du chef reçue : lots C et J ne gèlent pas le module ; avant d'écrire un fichier, `git log --oneline <merge-base>..origin/a/lot-c-sid-1111 -- <fichier>` (idem lot J).
- Commits fa9756f67 et 0d1e9b4dda portent une ligne Co-Authored-By (règle §7) : laissés tels quels, aucun force-push.
- **POINT D'ARRÊT** : wagon rendu à A (@0d1e9b4dda, VERDICT non reçu). Reprendre par les fautes du bus ci-dessus, puis collisions / serveur / lenteur, puis fzliste aux 3 tailles.

---
# Reprise M2 → M1.c-flotte (11.11.2026, ~12:00Z–12:25Z)
- Piège du revert : option (b). Train @e7cd763130 fusionné (9402ca5bda), revert de ee95dc3f40 (77561617f5) : le travail rev-fuhrpark revient (diff train..HEAD -- src/modules/fuhrpark = notre travail).
- MIG 20261111308000 : ⑥ de w2/fuehrerschein-setzen suit la décision n° 30 ; scripts/rechte/zurueck-auf-27-10.mjs entrée N30 (comme G1). RENDU à A : bus …it7w.
- Corrections : P023-D1 / S-FLOTTE-03c (rev-fuhrpark 24, kfGeld.js, AUS kraftstoff:geld_einsatzleitung_maske) ; P039-1 part fuhrpark + P039-2 (rev-fuhrpark 25).
- HOTFIX-FLOTTE F-BEDARF (ordre de le propriétaire 12:05Z) : planBedarf.js, bedarfGlocke.js (AUS fuhrpark:bedarf_glocke), FahrzeugBedarf.jsx (en tête de fzzuord + vue fzbedarf). RENDU à A.chef-train : bus …ozhg (demande D1 App.jsx:5557 `<FuhrparkWaechter data={data}/>`).
- Bancs : hotfix-flotte-1111 14/14 ; module + voisins 109 fichiers verts après la correction 107 lignes ; build 0.
- **POINT D'ARRÊT** : deux RENDU faits (MIG, F-BEDARF). Reste dans la boîte (non acquitté) : P039-6 (hors ligne), P039-1/7 part fahrgemeinschaft, PR-verw-c-09/10, PR-dispo-c-01…04, P099-01/07, P069-05, audit-knopf-ohne-grund, PR-lohn-f-02 — tous sur a/rev-fahrgemeinschaft-1111 (non fondue au train : merge normal) sauf P039-6. Suite F-BEDARF 13:30Z : outils selon retour d'A/M2.
- 12:27Z : F-BEDARF n°2 (outils) RENDU à A.chef-train (bus …vrlu) @d822cd1037 : Treffpunkt = adresse du chantier avec sa source, onglet Wochenrückblick (semaine + Vorschau). Demande App.jsx:5557 `<FuhrparkWaechter/>` → `<FuhrparkWaechter data={data}/>` (remplacement, 22520 lignes). **POINT D'ARRÊT** : hotfix livré ; suite = fautes Fahrgemeinschaft sur a/rev-fahrgemeinschaft-1111.
- 13:00Z : F-BEDARF n°3 RENDU à A (bus …kdwk) @85b4544f4b — baustellenOrt (lib) branché, aucune classe CSS neuve, kontrollen 0, fuhrpark 114/114, build 0. **POINT D'ARRÊT** : hotfix prêt ; suite = fautes Fahrgemeinschaft.
