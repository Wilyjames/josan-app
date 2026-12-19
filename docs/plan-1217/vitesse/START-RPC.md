# START-RPC — les appels zwilling_* du démarrage : clé, profils, droits

Fenêtre V2-SELBST, 18-19.12.2026. Branche reprise/start-rpc-1218 (vitesse3 967427600f, sur la pose m).

## Méthode
1. **Démarrage réel de chacun des 16 profils.** Banc `scripts/vitesse-1218/messen.mjs` : build réel, double PGlite servi en HTTP, sans ralentissement. Le serveur factice note chaque RPC (nom, statut, code PostgREST, arguments), de la connexion au calme.
   - Clés : les 275 de PROD-STAND-1218, plus les clés allumées en prod ce soir (message COORD 23:38) : `fix:leser_akteur_1218`, `fix:material_gsmr_1218`, `concept:v2_ueberwachung_1218`, `concept:v2_signal_zustaende_1218`, `fix:v2_geld_sicht_1218`, `fix:abwesenheit_fremd_maid_1218`, `hotfix:chiffres_c5_1217`, `hotfix:signal_trous_1217`.
   - `vernetzung:wirkung_projekte_1217` est mis AUS.
2. **Famille retenue** : `zwilling_*`, `autopilot_*`, `netz_*`, `vernetzung_*`. Cela donne 19 RPC et 273 appels (profil × arguments), figés dans `src/__tests__/start-rpc-1218/start-rpc.json` par `scripts/vitesse-1218/start-rpc.mjs`.
3. **Clé serveur** : la dernière définition de chaque fonction dans `supabase/migrations`, en suivant ses fonctions de garde (`*_an()`, `*_garde()`) jusqu'aux clés `read_from` lues. « absente » = clé hors de PROD-STAND, dont l'état en prod n'est pas connu ici.
4. **Droits** : `scripts/c2-403/scan.mjs` de ROUGES (reprise/rouges-403-1218 17df74ae46), lancé sur cette branche. On ne relève que les 42501 de `ma` (Mitarbeiter) et `ohne` (compte sans profil). Les 22023 du scan ne viennent que de ses arguments NULL.

## Résultat
**0 appel refusé au démarrage, sur 16 profils, avec les clés de prod d'aujourd'hui.**

Le seul refus mesuré était celui de la prod du 18.12 : Mitarbeiter, 403 sur `zwilling_ablauf_stufen_lesen` et `zwilling_schutz_regler_lesen`. Il ne se produit que si `fix:leser_akteur_1218` est AUS. Clé AN (en prod depuis ce soir), il disparaît. Ce n'est donc pas un défaut.

| RPC | Migration | Clé(s) serveur, état en prod | Profils qui l'appellent au démarrage | 42501 (scan ROUGES) | Couverture |
|---|---|---|---|---|---|
| `autopilot_stufen_lesen` | 20261214120400 | `zwilling:autopilot_1214` an | 15 profils du bureau + MA | ohne | sans profil : AUDIT-403 ROUGES |
| `netz_signal_regler_waechter_tage` | 20261204202210 | `zwilling:signal_regler_1204` an | 15 profils du bureau + MA | — | — |
| `zwilling_ablauf_kontrolle` | 20261217410100 | `fix:nur_hauptprofil_1213` absente, `sicherheit:krank_datum_1217` absente | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_ablauf_stufen_lesen` ¹ | 20261217120300 | `concept:vernetzung_1217` an, `vernetzung:kette_1217` an, `zwilling:regler_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_ersatz_offene` | 20261213640300 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an, `zwilling:q6_konzept_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_fakten_lesen` | 20261213121300 | `fix:nur_hauptprofil_1213` absente, `zwilling:ein_zustand_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_fakten_melden` | 20261218200000 | `concept:v2_ueberwachung_1218` an, `fix:nur_hauptprofil_1213` absente, `zwilling:ein_zustand_1213` an, `zwilling:material_objekt_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_fristen_wirksam` | 20261213140000 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_glocke_ziele` | 20261213110000 | `fix:nur_hauptprofil_1213` absente, `zwilling:katalog_ueberall_1213` an, `zwilling:katalog_verteilung_1213` an | chefin, einsatzleiter, master, unterkunft, verwaltung | ohne | sans profil : AUDIT-403 ROUGES |
| `zwilling_katalog_stand` | 20261213690000 | `fix:nur_hauptprofil_1213` absente, `zwilling:eine_verteilung_1213` an, `zwilling:katalog_verteilung_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_kette_woche_schreiben` ² | 20261213650100 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an | chefin, master | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_kette_woche_spanne` | 20261213640100 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an, `zwilling:q6_konzept_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_messung_lesen` | 20261213631100 | `fix:nur_hauptprofil_1213` absente, `zwilling:messung_alles_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_messung_stunden_setzen` | 20261213720100 | `fix:nur_hauptprofil_1213` absente, `zwilling:messung_alles_1213` an | chefin, lohn, master, qm | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_prognose_schreiben` | 20261213700000 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an | chefin, master | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_schutz_regler_lesen` ¹ | 20261217120200 | `concept:vernetzung_1217` an, `vernetzung:schutz_regler_1217` an, `zwilling:regler_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_soll_lesen` | 20261213060000 | `zwilling:stundenkette_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_vorausblick_fakten` | 20261213640400 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an, `zwilling:q6_konzept_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |
| `zwilling_vorwarnung_melden` | 20261213640400 | `zwilling:fristen_wirken_1213` an, `zwilling:leitstand_voll_1213` an, `zwilling:q6_konzept_1213` an | 15 profils du bureau | ohne, ma | MA : non appelé au démarrage (mesuré) ; sans profil : AUDIT-403 ROUGES |

¹ Avec `fix:leser_akteur_1218` AUS, le Mitarbeiter l'appelait et recevait 403 (mesuré). La garde client de `src/lib/vernetzung/leserRpc.js` (`zwilling:freigabe_vorab_1216` + `fix:leser_akteur_1218`, toutes deux AN en prod) le retient.
² Le scan ROUGES refuse cet appel à 13 profils du bureau. Au démarrage, seuls `chefin` et `master` l'envoient (mesuré) : le client le réserve déjà aux profils qui ont le droit.

## Ce qui manque par rapport à ROUGES
- **Droits** : rien. Les 18 RPC qui refusent `ma` ou `ohne` sont toutes dans `docs/plan-1217/audit/AUDIT-403.md` de ROUGES.
- **Comptes** : `ohne` (compte sans profil) n'est pas mesuré ici. Le banc de démarrage n'a pas ce compte, et c'est ROUGES qui le traite.
- **Ajouté ici** : la preuve dynamique, par profil, de ce que le démarrage ENVOIE vraiment, avec les vrais arguments, et le banc qui la garde.
- **À vérifier en prod** : deux clés gardes ne sont pas dans PROD-STAND (filtre sans `fix:` ni `sicherheit:`) : `fix:nur_hauptprofil_1213` (7 RPC) et `sicherheit:krank_datum_1217` (`zwilling_ablauf_kontrolle`). Le banc les tient pour AUS, et le démarrage passe.

## Correctifs
Aucun. Aucun appel du démarrage ne part sans clé ni vers un profil sans droit, avec les clés de prod. Je n'ai donc posé aucune garde client.

## Bancs
- `src/__tests__/start-rpc-1218/start-rpc-pglite.test.js` (4/4, UTC + Berlin). Il rejoue les 273 appels au nom de leur profil, avec leurs arguments et les clés de prod, dans le monde PGlite (toutes les migrations, droits de prod). Il est ROUGE sur :
  - 42501 (profil sans droit) ;
  - 55000 (clé AUS) ;
  - tout autre code (à juger).

  Deux contre-épreuves vérifient que le banc voit bien les fautes : une clé AUS donne 55000, et `ma` sur `zwilling_schutz_regler_lesen` donne 42501.
- Après une pose, pour ré-mesurer le démarrage réel :
  1. `node scripts/vitesse-1218/messen.mjs --netz aus --cpu 1 --rolle <profil> --prod <PROD-STAND> --an … --json <dossier>/<profil>.json`, pour chaque profil ;
  2. `node scripts/vitesse-1218/start-rpc.mjs <dossier> <PROD-STAND> --an … --pruefen` (code 1 si un appel est refusé ; `--fixture` refige la liste du banc).
