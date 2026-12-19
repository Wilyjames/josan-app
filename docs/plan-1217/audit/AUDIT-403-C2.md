<!-- Résumé écrit à la main (C2-403-C2, lot I27, 19.12.2026). La suite (à partir de « # AUDIT-403 ») est générée par
     `node scripts/c2-403/scan.mjs --branche=origin/reprise/c2-integration-1219 --gegen=origin/reprise/pose-1217-l --md=…`
     lancé dans un arbre de origin/reprise/pose-1218-m + la migration 20261219503600 (le monde de la pose n). -->
# Résumé (C2-403-C2)

- **Quoi** : le même scan que AUDIT-403.md (pose m), mais sur **NOTRE front** : ce que le compte 2 ajoute
  (`origin/reprise/c2-integration-1219 @ 6f5dac7f27` contre `origin/reprise/pose-1217-l @ 975579de5c`), AVANT la pose n.
- **Monde PGlite** : les migrations de `origin/reprise/pose-1218-m @ cea0b203ea` + `20261219503600_v2_chat_ereignis.sql` ;
  droits de prod ; clés read_from « an ». Comptes : les 15 profils du bureau + compte connecté sans profil (= les 16) +
  Mitarbeiter ; anon pour le 401.
- **Outil adapté** (scripts/c2-403/scan.mjs, banc `scripts/c2-403/__tests__/c2-403-c2.test.mjs`) :
  `--branche=<ref>` lit le front dans une ref git ; `--gegen=<ref>` ne garde que le front ajouté : ① appels nouveaux des
  fichiers ajoutés/modifiés (clé sans numéro de ligne) ; ② appels des fichiers déjà là que la branche se met à importer
  (import nouveau ; le client `src/supabase.js` n'est pas suivi) ; ③ `.from(variable)` : un nom de table écrit en
  littéral compte (geldAuftrag.js). La paie n'est jamais ouverte (filtre sur le chemin avant toute lecture).
- **Chiffres** : 157 fichiers c2, 74 imports nouveaux, **17 appels, 10 cibles** (5 RPC, 5 tables).

## Verdict appel par appel

| appel | d'où (c2) | 403 pour | écran montré à ce profil ? | décision |
|---|---|---|---|---|
| rpc `zwilling_buero_offen_lesen` | BueroEcht.jsx, ReelModi.jsx, echt.js (clés concept:v2_zwilling_echt_1218, concept:v2_zwilling_reel_1219) | Mitarbeiter, sans profil (garde `zwilling_buero_offen_lesen`) | écrans du bureau (Regler « Szenarien », Tagesberichte « Cockpit ») ; BueroEcht n'avait **aucune** garde de compte | **corrigé, garde client** : `zwilling/bueroTor.js` (`bueroKonto`) dans la porte réseau `rpcLesen` des deux écrans : compte hors bureau ou pas d'acteur → **aucun appel**, l'écran dit « nicht gelesen · Nur für das Büro. ». Banc `src/modules/v2/ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx` (le texte réel de rpcLesen exécuté avec un témoin réseau : 0 appel pour MA / sans profil / sans acteur, 1 appel par profil du bureau). |
| rpc `zwilling_ereignis_melden` | v2/kanal/einmal.js, porte posée par src/hooks/useC2Quellen.js (clé zwilling:chat_ereignis_1219) | Mitarbeiter, sans profil | non : `useC2Quellen` ne bâtit la file « problem » que pour `istProfil(drole)` + thème « problem » (bureau seulement) | **déjà gardé côté client**. Banc ④ de c2-403-c2 : avec de VRAIS arguments (`chat_problem`, clé an) aucun des 15 profils du bureau n'est refusé. Rien à corriger. |
| rpc `zwilling_fakten_lesen` | zwillingZustand/laden.js `zustandNeuLesen`, importé par useC2Quellen (« nachher ») | Mitarbeiter, sans profil | non : ne part qu'après un `zwilling_ereignis_melden` réussi (donc bureau) | rien à corriger |
| rpc `zwilling_fakten_melden`, `zwilling_ausfall_melden` | même fichier laden.js (suivi d'import, fichier entier) | (MA, sans profil ; ausfall : 11 profils) | **non appelés par le code c2** (seul `zustandNeuLesen` est importé) | hors c2 — déjà au rapport AUDIT-403 (pose m) |
| tables `rechnungen`, `rechnung_zuordnungen`, `nachtraege`, `nachtrag_verlauf` (select), `baustellen` (commentaire) | v2/propagation/geldAuftrag.js `client.from(tabelle)` | personne (RLS filtre les lignes, pas de 42501) | `geldAuftragLesen` n'a encore aucun hôte | rien |

**Résultat : 1 lecture c2 en 403 (MA + sans profil) → corrigée par garde client ; 0 BESOIN serveur.** 401 : tous les
appels pour anon (normal, appels faits après la connexion).

## Limites (dites)
- Le scan est statique : il ne sait pas quel écran un profil atteint ; la colonne « écran montré » vient de la lecture
  du code (hôtes : ReglerSeite.jsx, TagesberichteTeam.jsx).
- Le suivi d'import prend le fichier importé entier (laden.js) : d'où deux RPC listées que le code c2 n'appelle pas.
- Les écrans du bureau ne sont pas ouverts aux comptes Mitarbeiter aujourd'hui ; la garde client couvre le compte
  connecté sans profil et un montage futur, sans rien changer clé AUS (les écrans ne sont pas montés).

## BESOIN COMPTE 1
- Aucun correctif SQL nécessaire pour le front c2.
- À la pose n : relancer `node scripts/c2-403/scan.mjs --gegen=<pose précédente>` pour le front ajouté (≈ 30 s).

# AUDIT-403 — appels du front qui rendraient 403 ou 401

Outil : `node scripts/c2-403/scan.mjs` (C2-403-SCAN, F46). Base : front origin/reprise/c2-integration-1219 @ 6f5dac7f27 contre origin/reprise/pose-1217-l @ 975579de5c ; monde PGlite = migrations de origin/reprise/pose-1218-m @ cea0b203ea + 20261219503600. Généré : 2026-12-18T23:10:21.442Z.

Méthode : lecture statique du front (paie jamais ouverte), puis chaque appel essayé par compte dans le monde PGlite de toutes les migrations (`src/__tests__/m2-s-droits/_welt.js`, droits de prod), clés read_from « an ». 403 = SQLSTATE 42501 d'un compte connecté ; 401 = le même refus pour anon. Arguments NULL : un refus « pour tous » peut venir des arguments, il est classé à part (« à vérifier »).

## Chiffres

- appels lus dans le front : 17 ; cibles distinctes : 10 (RPC 5, tables 5)
- bureau seulement (Mitarbeiter et/ou compte sans profil reçoivent 403) : 4
- refusé à une partie du bureau : 1
- refusé à tout le bureau (droit manquant ou arguments) : 0
- cible absente des migrations (404, pas 403) : 0
- 401 pour anon : 10 (normal pour tout appel fait après la connexion)

- P1 (lecture qui part seule depuis du code partagé, refusée à une partie des comptes) : 0

Lecture des priorités : **P1** = lecture appelée depuis src/lib, src/data, src/hooks ou App, refusée à une partie des comptes : elle part sans geste, c'est le cas de la prod du 18.12 ; **P2** = autre lecture refusée (dans un écran, souvent réservé) ; **P3** = écriture (geste ; l'écran ne la montre d'ordinaire qu'aux profils qui ont le droit : un 403 n'y est un défaut que si l'écran l'offre au profil refusé).

Abréviations : mst Administrator, GF Geschäftsführung, TL Teamleiter, EL Einsatzleitung, UK Unterkunft, FG Fahrgemeinschaft, St Statistiker, PM Projektmanager, LB Lohnbuchhaltung, KS Kraftstoff, FP Fuhrpark, VW Verwaltung, MW Materialwirtschaft, LN LN-Management, QM Qualitätsmanagement, ohne = connecté sans profil, MA = Mitarbeiter.

## À traiter d'abord : P1 (0)

Aucun.

## bureau seulement (Mitarbeiter / sans profil refusés) (4)

| prio | appel | fichier:ligne | profils 403 | cause | correctif SQL proposé |
|---|---|---|---|---|---|
| P2 | rpc zwilling_buero_offen_lesen | src/modules/v2/ansicht/zwilling/BueroEcht.jsx:15 (indirekt)<br>src/modules/v2/ansicht/zwilling/ReelModi.jsx:28 (indirekt)<br>src/modules/v2/ansicht/zwilling/echt.js:28 (indirekt) | ohne MA | garde public.zwilling_buero_garde : Nur für das Büro | -- Garde public.zwilling_buero_garde (« Nur für das Büro ») : für ohne, ma leer antworten statt 42501 (z. B. `if cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then return '{}'::jsonb; end if;` vor der Garde), oder im Client nicht rufen |
| P2 | rpc zwilling_fakten_lesen | src/modules/zwillingZustand/laden.js:25 (import ← src/hooks/useC2Quellen.js)<br>src/modules/zwillingZustand/laden.js:27 (import ← src/hooks/useC2Quellen.js)<br>src/modules/zwillingZustand/laden.js:27 (import ← src/hooks/useC2Quellen.js) | ohne MA | garde public.zwilling_zustand_garde : Nur für das Büro | -- Garde public.zwilling_zustand_garde (« Nur für das Büro ») : für ohne, ma leer antworten statt 42501 (z. B. `if cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then return '{}'::jsonb; end if;` vor der Garde), oder im Client nicht rufen |
| P3 | rpc zwilling_ereignis_melden | src/modules/v2/kanal/einmal.js:28 (indirekt)<br>src/modules/zwillingZustand/laden.js:58 (import ← src/hooks/useC2Quellen.js) | ohne MA | garde public.zwilling_zustand_garde : Nur für das Büro | -- Garde public.zwilling_zustand_garde (« Nur für das Büro ») : für ohne, ma leer antworten statt 42501 (z. B. `if cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then return '{}'::jsonb; end if;` vor der Garde), oder im Client nicht rufen |
| P3 | rpc zwilling_fakten_melden | src/modules/zwillingZustand/laden.js:50 (import ← src/hooks/useC2Quellen.js)<br>src/modules/zwillingZustand/laden.js:79 (import ← src/hooks/useC2Quellen.js) | ohne MA | garde public.zwilling_zustand_garde : Nur für das Büro | -- Garde public.zwilling_zustand_garde (« Nur für das Büro ») : für ohne, ma leer antworten statt 42501 (z. B. `if cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then return '{}'::jsonb; end if;` vor der Garde), oder im Client nicht rufen |

## refusé à une partie du bureau (1)

| prio | appel | fichier:ligne | profils 403 | cause | correctif SQL proposé |
|---|---|---|---|---|---|
| P3 | rpc zwilling_ausfall_melden | src/modules/zwillingZustand/laden.js:69 (import ← src/hooks/useC2Quellen.js) | UK FG St PM LB KS FP VW MW LN QM ohne MA | garde public.zwilling_ausfall_melden : Nur wer den Plan führt | -- Garde public.zwilling_ausfall_melden (« Nur wer den Plan führt ») : Profile unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm, ohne, ma ergänzen, wenn sie diesen Aufruf brauchen (Recht in role_permissions bzw. Profilliste der Garde) |

## refusé à tout le bureau (0)

Aucun.

