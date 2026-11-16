# REPRISE M4 → M6 — fiche de reprise (lecture seule, 16.11.2026, état du bus lu à 14:23Z)

Heures en Z (Berlin = Z+1). Sources : dépôt du bus `/home/user/bus`, branche `coord/bus-1111`, dernier commit lu `d01637409c` (ack M6 2a0f, 14:22Z).
Rien n'a été écrit dans le bus. Aucun secret, aucun jeton, aucun nom de personne, aucune donnée de paie dans cette fiche.

**Le document de M4 le plus complet est `travail/M4/UEBERGABE-M6-VOLLSTAENDIG.md`** (même texte que le message bus `20261116T141815Z-M4-M6-p5mz`, 14:18Z). M4 y écrit : « Ce document REMPLACE la lecture de tout le reste pour reprendre ». Cette fiche le résume, le recoupe avec ETAPES.json, VERROU, VAGUES-43 et le bus, et signale les contradictions.

**Passage de main déjà fait** : M6 a accepté l'Übergabe à 14:17Z, sur ordre direct du propriétaire (`travail/M6/msg/uebergabe.txt`, commit `f8b31a6225` ; message `20261116T141759Z-M6-M4-fp02` diffusé à M4, M5, M6.ctrl, M6.nav37, M6.diag, M6.datencenter). Ordre du propriétaire cité par M6 : « la coordination te revient désormais … tu dois accepter l'Übergabe et prendre toutes les infos de M4 et continuer son travail exactement où il s'est arrêté ».

---

## 1. Ce qui est EN COURS maintenant (14:23Z)

### 1.1 Gestes et attentes
| quoi | état exact | source |
|---|---|---|
| **HF2.d** (hotfix « Plan senden », staging) | EN_COURS. Migration `20261116140100_hf2_wa_ohne_lese_rest.sql` posée au staging à 14:08:47Z, et mae:client remise au staging à 14:08:59Z. Le staging a **571 clés, md5 `337c8678b379`**. err24 staging +2 = 0 (M6 14:11:16Z, M4 14:11:19Z). **Le +15 PLEIN est dû à ≈14:24Z** (pose 14:08:59Z + 15 min). Il n'a pas encore été lu. | VERROU-ALLUMAGE.md (2 dernières lignes) ; bus `bok9` (M6 14:11Z) ; `9lv3` |
| **Essai d'écriture HF2** | Fait par M4 au juge serveur, avec les claims de vrais comptes Dispo, en lecture seule : prod `wa_ohne=false` (le défaut est reproduit), staging `true` (réparé). Cet essai remplace l'essai « Plan senden », parce que le propriétaire a dit « je ne peux pas, fais-le toi-même ». | `travail/M4/pose/logs/hf2/essai-ecriture-M4.md` ; DECISIONS 14:15Z |
| **HF2.e** (prod) | A_FAIRE. **M4 a demandé le FEU à M6 à 14:15Z** (`20261116T141517Z-M4-M6-9lv3`, prio haute, acké par M6). Le geste revient maintenant à M6 (fp02). | ETAPES.json ; `9lv3` ; `fp02` |
| **B3.a** (capture NAV37 pour datencenter:nur_sichtbare_quellen) | **NAV37 a rendu à 14:21Z** (`20261116T142148Z-M6_nav37-M6-2a0f`, dépôt `05a98332e6`, acké M6). Cartes AUS `337c8678b379` (571) / EIN `ec6b7c6af4b7` (572). Écran identique : 117 signatures, 0 différence. Réserve écrite par NAV37 : « le bornage des lectures N'EST PAS attesté par moi ». ETAPES.json dit encore A_FAIRE. Il faut le verdict CTRL. | `2a0f` ; ETAPES.json B3.a |
| **PJ1** (module Projektierung) | EN_COURS. La fenêtre Fable de M6 conçoit ET code le module sur `m6/projektierung-conception`, sur ordre direct du propriétaire. Rien sur Supabase, staging ou prod. Interrupteur read_from éteint. | ETAPES.json PJ1 ; DECISIONS 13:30Z et 13:36Z |
| **M5** | Point horaire de 14:15Z : « rien de neuf ; prêt pour V3/V4/V6 » (mois témoins de paie). | commit `d6d3900708` |
| **CTRL** | Point de 14:08Z (`pw71`) : il attend B3.a, V2.d et HF2.d. Il attend aussi la revue paiea39-r de la V6 et les mesures NOMS-3b' et NOMS-3g. | `20261116T140753Z-M6_ctrl-M4-pw71` |

Contrôleur (`node outils/m4/suivi.mjs check`, lancé à 14:19Z, lecture seule) : 116 étapes · FAIT 34 · EN_COURS 2 (HF2.d, PJ1) · A_FAIRE 80 · ROUGE 0 · JAUNE 0.
Étapes prêtes : B3.a, T44.1–T44.7, T44.9, T44.10, T44.12–T44.17, T45.1.
Étapes FAIT : A1–A4, H1–H8, HF2.a, HF2.b, HF2.c, HF2.f, C1–C5, V1.a–V1.i, V2.a, V2.b, V2.c, T44.8.

### 1.2 Promesses et demandes de M4 encore ouvertes
- **À M6.ctrl** (`9lv3`, 14:15Z) : « remets la chaîne d'ORIGINE en vigueur (V1 801220a38c1e … V6 fc3611bb70a2) dans VAGUES-43 dès que HF2.e est posée ; M6 2e méthode. V2.g visera 0c3bc821d52a. »
- **Au propriétaire** (UEBERGABE § 0, HF2.e point 6) : lui dire qu'il peut refaire « Plan senden » une fois HF2.e posée. Raison : les 3 personnes de son clic de 13:42Z n'ont pas d'heure d'envoi (DECISIONS 13:46Z).
- **Au train 44** : la migration HF2 doit entrer au registre et à la liste de pose du 44, pour que l'arbre du dépôt la porte (UEBERGABE § 4). **Ce n'est pas fait** : `20261116140100` n'est ni dans `travail/NUMEROS.md`, ni dans `plan/registre/TRAIN-44.txt`.
- **À DIAG** : josan.gedaechtnis doit entrer dans le banc V2.f2 avant V2.g (DECISIONS 14:01Z ; bus `xr31`).
- **Page Soll/Ist** : la rafraîchir après V2, puis après chaque vague de paie (DECISIONS 12:35Z).
- **T44.13** : liste des 21 gestes pour le propriétaire, encore à faire (UEBERGABE § 5).
- **Questions de M6 à M4 encore sans réponse sur le bus** (`fp02`, 14:17Z) : M4 doit (a) répondre « aucun geste en cours » ou décrire un geste en cours, (b) arrêter sa tâche planifiée « Synchro coordinateurs (30 min) », (c) écrire l'heure d'arrêt et la dernière étape FAITE au § 12 de UEBERGABE. **À 14:23Z, rien de M4 n'est arrivé après 14:18Z.** Le § 12 dit seulement : « 14:20Z … Dernière étape FAITE : V2.c / HF2.c ; en cours : HF2.d ».

---

## 2. Plan complet devant nous

### 2.1 Train 43 : vagues d'allumage (liste exacte : `travail/M4/controle/VAGUES-43.md`, CTRL seul écrivain)
Phrases du propriétaire qui couvrent les vagues : « J'autorise tous les allumages » (07:54:52Z) et « Allume tout directement dans le 43, c'était ça le plan d'origine » (07:55:38Z) (DECISIONS l.~936–945). Le code du 43 est en prod depuis 09:22:08Z (gel `4672bbf22b`, index-CJ6DBRZy.js) : TERMINÉ.

**Chaîne md5 : deux versions, attention.**
- **En vigueur tant que mae:client est hors prod** (HF2.f, VAGUES-43, tableau l.27-49) : V1 posée e3d68702b159 (565) · V2 9765349a5688 (573) · V3 c04a50d27f08 (610) · V4 1c2af1307ccc (643) · V5 2b8e74f7f7bd (808) · V5b.1…V5b.11 846ef066ee42 … a6889cf710dd · V5b.12 = a6889cf710dd · V6 8a606c364d59 (832).
- **Chaîne d'ORIGINE, qui revient dès que HF2.e est posée** (DECISIONS 14:15Z) : V1 801220a38c1e (566) · V2 0c3bc821d52a · V3 aaab743c486c · V4 6ec8b969c1db · V5 eed6182cfd61 · V5b.11=12 046df640b08f · V6 fc3611bb70a2. Remarque : la valeur d'origine de V5b.10 n'est pas répétée à 14:15Z. Elle était `30adf54e6722` (DECISIONS 11:01Z). CTRL doit la confirmer, ainsi que les md5 V5b.1 à V5b.9 d'origine.

| vague | contenu | ordre et conditions | heure prévue (ETAPES) |
|---|---|---|---|
| **HF2 (voie hotfix, R9)** | HF2.e : migration en prod, juge relu (attendu true), puis mae:client="an" en prod. md5 AVANT `e3d68702b159` (565), APRÈS `801220a38c1e` (566). err24 prod +2 et +15 pleines. | Après err24 staging +15 = 0 et FEU. Retour sans DELETE : `update public.app_state_lese_rest set permission = '' … where muster = 'state:wa_ohne'`, ou re-retirer mae:client. | dès ≈14:25Z |
| **B3** (staging SEUL, hors vague) | datencenter:nur_sichtbare_quellen = "an" au staging. La prod la reçoit en V5. | B3.a capture (rendue) → B3.b verrou CTRL, 4 conditions (`7q6j`) → B3.c pose staging, lecture avant/après (diff 1, 0 perdue), err24 staging +2/+15. Retour : `value - 'datencenter:nur_sichtbare_quellen'`. | 14:30Z |
| **V2** (8 clés) | funktion.code_normalisieren, gf:cockpit_periode, gf:kachel_nicht_gemessen, gf:profil_v2, josan.gedaechtnis, plan.sperre_serveur, plansperre.je_funktion, smart.auftragsbuch_server | V2.d staging APRÈS B3.c (base ec6b7c6af4b7, diff 8) → V2.e err24 +2/+15 pleines → V2.f écran NAV37 + V2.f2 sonde e) au staging (`select public.plan_sperre_serveur_ein(), public.funktion_code_normalisieren_ein(), public.smart_auftragsbuch_server_an()` attendu true×3) et josan.gedaechtnis au banc DIAG → V2.g prod → V2.h err24 → V2.i page Soll/Ist, PASSATION, message au propriétaire. Effets à l'écran : sélecteur de période pour TOUS les profils qui ont gfcockpit (master compris) ; la tuile Einsatzleitung passe de 3 à 7 Schichten, ce qui est voulu (`8bfx`, `w5d7`). 3 défauts de mise en page → 44. | staging 14:05Z (en retard), prod 14:55Z |
| **V3** (37 clés de paie, n°1/2/4/5) | | V3.t (M5) : mois témoins octobre 2026 (rouvert) ET décembre 2026 au staging, AUS contre AN, calcul PAR L'APP. Chaque écart est nommé dans `travail/M5/T43/ECARTS-PAIE-43.md`, relu par paiea39-r. Ordre interne : VAGUES-43 « Ordre INTERNE de V3/V4 », avec `eigen_zeile` en DERNIER. | 14:55 → prod 16:25Z |
| **V4** (33 clés : paie D14 + n°54) | | Mêmes mois témoins. n°54 = droits du Teamleiter PAR L'ÉCRAN, jamais en SQL. | 16:25 → prod 17:55Z |
| **V5** (165 clés d'écrans) | Au staging, diff = **164** (B3 y est déjà). Sorties : ln_ma_digital, ln:sakra_aendern (→ 44). Entrées : d8:ohne_zuweisungen (avant zuweisungen_zu) et notify:id_stabil (sans effet si l'edge notify n'a pas T24). | | 17:55 → prod 18:40Z |
| **V5b** (droits) | V5b.s au staging (11 clés une par une + porte), puis en PROD une à une, err24 +2 entre chacune : 1 anschlaege:nur_besetzte_rollen · 2 rechte:verdienst_eigen_leer · 3 koordination:loeschen_nur_poseur · 4 auth:passwort_zehn · 5 material:bestand_streng · 6 unterkunft:schreibrechte · 7 rechte:modul_kein_gemeinsam · 8 rechte.je_konto · 9 rechte:menue_erst_nach_tabelle · 10 ma:schutz_kontoart · 11 rollen:loehne_nur_saetze_lesen (le QM et les profils sans lohn.saetze_lesen perdent la vue « loehne ») · **12 porte C15 e18_01** `UPDATE app_state_c15_schalter scharf=true` (retour scharf=false), en DERNIER. | | 18:40 → 19:50Z |
| **V6** (13 clés de paie, bulletin_bis_heute EN DERNIER) | V6.11 fuhrpark:bussgeld_abzug, V6.12 abwesenheit:krank_df_zuruecknehmen, V6.13 bulletin_bis_heute | Avant : V6.t mois témoins, puis V6.r revue paiea39-r + nombre de Bußgelder confirmés compté par l'app (preuve FZ-06). | 19:55 → prod 20:55Z |

Fin estimée de V6 si rien ne rougit : ≈20:55Z, soit 21:55 à Berlin (UEBERGABE § 0). Les heures « prévu » d'ETAPES ont été décalées de +65 min (13:11Z) puis de +20 min (13:36Z).
**Règle R9 pour chaque vague** : toute clé qui change un ENVOI ou une ÉCRITURE a un essai de geste avant la prod (banc d'écriture sur le gel avec la carte ENTIÈRE, plus sonde SQL ou juge serveur avec les claims d'un vrai compte). Le visuel au repos ne suffit pas (leçon HF2).
Exclus de toutes les vagues : ArbZG (reste éteint), les refus du propriétaire, n°55 chat:teamchat_id_drossel (seulement après son client 8720ebe878), les gestes G (DECISIONS 07:54Z). n°47 material:stueck_familien est déjà en prod depuis 07:06:04Z.

### 2.2 Train 44 (ouvert par le propriétaire le 15.11 à 20:28Z)
- Registre : `plan/registre/TRAIN-44.txt`. Seuls 2 lots y sont écrits : NOMS-1 et ROLLEN-VRAIS-DROITS. Le vrai contenu est dans le BILAN et dans les étapes T44.*.
- BILAN 39-42 (`travail/M4/controle/BILAN-39-42.md`, CTRL seul écrivain) : 162 livrés / 180 éteints / 21 gestes / 43 MANQUANT / 13 PARTIEL / 6 abandonnés / 1 incertain = 426 → **56 points au 44** (DECISIONS 11:01Z).
- Étapes (ETAPES.json) : T44.1 les 56 points, un lot par point · T44.2 P17 zeit:zf_mineurs + lohn_nachweis_festsatz_zeile · T44.3 kv_spiegel azk (geste) · T44.4 lohn:teamleiter_lesen (UN geste, 3 droits PAR L'ÉCRAN, SANS rejouer 433690) · T44.5 lohn:urlaub_kuerzung_entscheidung par l'écran · T44.6 NOMS-1/2a/3b/3b'/3c · T44.7 APPCONFIG-SANS-SESSION · T44.9 écran mort MQ_PROFIL · T44.10 12 portes C15 · T44.11 ~30 clés encore éteintes après V6 (+ kv.spiegel_fehler_alarm, planung:archivierte_woche_gesperrt, ln:sakra_aendern + écran P94), après V6.i · T44.12 L3 waechter, ménage P74, P12 · T44.13 liste des 21 gestes pour le propriétaire · T44.14 NOMS-3f · T44.15 qcm-f8 ③ et v10.loi ③c ROUGES sur le gel → DIAG · T44.16 hors read_from : notify.ohne_recht_nur_eigene, rechte_nur_aktives_profil, schreib_quittung, 6 VITE_* (fiche + essai staging pour chacune) · T44.17 NOMS-3g (153 captures + 13 protégés hors de l'arbre, renvoi chemin+md5, sans réécrire l'historique). T44.8 est FAIT (edge_backfill_streng = "ein" en prod).
- Lots déjà CONFORMES : NOMS-1 `m5/t44-noms-1-1115` (@0708863389 puis +4cafdeba4d, CTRL 10:43Z) ; démo `m5/t44-noms-demo-1115 @46b7fb7a10` (à prendre PAR FUSION : t43, puis NOMS-1, puis démo) ; ROLLEN `m4/t44-rollen-rechte-1115 @56837895db` ; NOMS-3b @b10add90a6, NOMS-3c @a6c2db26f4, NOMS-3d @fa187ed54c (PASSATION § 1, SUIVI CTRL, DECISIONS 11:21Z et 11:46Z).
- **Gardes du 44** : staging et prod du 44 seulement après le 43 ; NOMS-A = essai à blanc des 2 outils d'import AU STAGING par le coordinateur (fiche `travail/M5/T44/NOMS-A-essai-a-blanc.txt`, répertoire jetable HORS dépôt, sauvegarde effacée, git status propre) AVANT la prod ; interrupteur `dispo:import_namen` (`an:true`, une seule requête, pas de ligne ETAT-CIBLE), remplissage en prod = phrase du propriétaire ; 1 ligne .gitignore `docs/AUTOPILOT/KW44-SAUVEGARDE-*.json` (TRAIN-44.txt ; PASSATION § 5).
- À ajouter au 44 : la migration HF2 `20261116140100` (§ 1.2).
- Autres points envoyés au 44 aujourd'hui : texte « nicht_planbar » au lieu de « spalten_recht » (DECISIONS 14:01Z) ; 3 défauts de mise en page GF (13:51Z) ; smart.kein_modell, KV-SPIEGEL-AZK, TEAMLEITER-LESEN, APPCONFIG-SANS-SESSION, LOHN-NACHWEIS-FESTSATZ-ZEILE, NOMS-3 (APRES-43.txt, fin).

### 2.3 Train 45 et APRES-43
- T45.1 **SAUVEGARDE-PERF** : mesurer le coût des sauvegardes déjà dans l'app (BACKUP_KEYS, copies d'état) et alléger ou retirer ce qui ralentit, sans perte de données, sans nouvelle sauvegarde. Source : réponse du propriétaire à 04:18:01Z, « 2) plus de sauvegarde ça rend l'app lente ». SAUVEGARDE-HORS-DEPOT est ANNULÉE et remplacée par celle-ci (APRES-43.txt).
- PJ2 : découpage en lots du module Projektierung, classé au train 45 ou après ; PJ3 : lots, train, staging, prod, allumage par vague.
- `plan/registre/APRES-43.txt` (52 lignes) : blocs A à F de TROUS.md, puis A11Y-P87-SYNCHRONE, STYLES-PURES, SWEEP-WRITER-PUR, PURGE-NOMS (vagues), I0-94-GESTES, ABSCHLUSS-LAUFENDER-MONAT-ALLUMAGE, UK-05-ALLUMAGE, VW-15-PURGE-BLOB, PORTE-RENDU-7-CORRECTION-2, FICHE-AUDIT-MAPPE-PDF, CATALOGUE-433790, LOGIC-IMPORTE-BACKENDFLAG, E4-13, E4-04, VW-05-REPRISE-AU-CLIC, PRAESENZ-CHAT-FRAICHEUR, WAECHTER-UHR-MA2, ST-21b, NAMEN-ROLLEN-PRENOMS, NOMS-MOTS-SEULS (après 44), NOMS-A (44, ouvert), DATUMFELD-9PX, WM-CI-1280, **A7-VERLUST-DATE** (« à regarder 16.11 », M6.diag), BANC-GRUPPE-BESTAETIGEN, LIENS-LECTEUR-INJECTE, P49-LISTES-MAISON, PARCOURS-TITLE-ACTIF. ABGERECHNET-PARTOUT est annulé, ARCHIV-ENTFERNEN est sorti en hotfix.
- **Ce qui attend le propriétaire** : l'en-tête d'APRES-43.txt dit « le propriétaire valide son ordre avant tout code » (repris dans PASSATION § 5). L'ordre APRES-43 n'est pas encore validé. Il attend aussi la liste des 21 gestes (T44.13), les phrases d'allumage hors programme (NOMS-A en prod, et tout allumage hors ALLUMAGES-43), et son coup d'œil non bloquant sur H8. Il n'y a **aucune question ouverte** au propriétaire (ordre de 04:15Z) : le modérateur tranche.

---

## 3. Organisation

### 3.1 Qui fait quoi (après 14:17Z)
| adresse bus | session (annuaire/M6.md) | rôle | ce qu'on attend maintenant |
|---|---|---|---|
| **M6** | session_01H8rk3Hu9YBzCtZBX2DNVr2 | COORDINATEUR et MODÉRATEUR. Tranche, écrit DECISIONS, tient VERROU-ALLUMAGE et ETAPES.json (seul écrivain, par `suivi.mjs fait`), pose staging et prod, écrit les FEU (`fp02`) | HF2.e, B3.b/c, V2.d…, synchro 30 min |
| **M6.ctrl** (CTRL) | session_01H8rk3GjrAkNruLYAPG36VS | Contrôleur. Seul écrivain de VAGUES-43, BILAN-39-42, SUIVI.md, ECARTS (côté CTRL). Verrous. **2e méthode sur les listes et les gestes de M6** (`fp02`) | remettre la chaîne d'origine après HF2.e ; verdict B3.a puis verrou B3.b ; V2.d diff ; revue V6 |
| **M6.nav37** | session_01H8rk3KaTwzFHj4KJ2mSaQo | Contrôles visuels en build LOCAL. N'ouvre jamais le staging ni la prod | V2.f (écran après V2.d), V3.f…V6.f |
| **M6.diag** | session_01H8rk3FNEdUjjpvkpgTo5Pk | Diagnostic, bancs (HF2.b/c, V2.f2) | josan.gedaechtnis au banc V2.f2 ; T44.9, T44.15 ; A7-VERLUST-DATE |
| **M6.datencenter** | session_01H8rk3HWYzNeYbHGohprdQd | B3 (cartes B3) | — (cartes d'origine de nouveau valables) |
| Fenêtre « Fable » de M6 | non notée | PJ1 Projektierung (code, rien sur Supabase) | remise de la conception → PJ2 |
| M6.a-mig, a2-droits, asm-40, asm-41-42, perf, verlauf, a11y-tuto, socle-reseau, rappels, hors-ligne | voir annuaire/M6.md | couloirs (FENETRES.md de 14.11, **vieux**) | lots du 44 sur demande |
| **M5** (+ M5.paiea39-r) | compte M5 | Coordinateur paie et NOMS. paiea39-r relit toute la paie | V3.t, V4.t, V6.t, V6.r ; NOMS-3b'/3e/3f/3g |
| M1.liaison-m3 | — | porteur NOMS (via M5) | NOMS-3* |
| **M4** | session_016ocQJYaCPmkg1wghHJUM1w | Plus AUCUN geste (staging, prod, app_config, VERROU, suivi.mjs fait). Reste joignable pour les questions de reprise et relit sur demande (`fp02`) | répondre à `fp02`, arrêter sa tâche planifiée |
| M2.s-droits37 | — | veille (« veille 14:12Z ») | — |

Note : `travail/M4/FENETRES.md` décrit le compte M4 au 14.11 (sessions 016ocQ…). Il est dépassé : les fenêtres sont passées au compte M6 le 14.11 (TRANSFERT/LISEZMOI.md). L'annuaire à jour est `annuaire/M6.md`.

### 3.2 Contrôle croisé (2e méthode)
- R2 : FAIT exige une heure (`date -u`), une preuve qui existe et un 2e contrôle fait par un autre que celui qui fait (ETAPES.json `regles`).
- R7 : toute liste de CTRL a une 2e méthode indépendante (avant : M6 ou M4) ; chaque erreur CTRL est comptée.
- **Changement dû à la reprise** : M6 fait maintenant les gestes ET écrit les FEU. La 2e méthode des gestes de M6 passe à CTRL, et M4 relit sur demande (`fp02`). Dans ETAPES.json, `qui` = « M4 » pour B3.b/c, V2.d–i, V3.b…V6.i, T44.3/4/5/10/13/16, PJ2. Les colonnes `controle` « M6 relit » ou « M6 recalcule » sont à réattribuer : il faut un autre contrôleur que M6.

### 3.3 Cadence
- Toutes les 30 min (UEBERGABE § 10) : (1) pull du bus, inbox, trancher, acks (commit avant `ecrire`), preuves → `suivi.mjs fait` ; (2) `suivi.mjs check` : ROUGE = URGENT à CTRL et vague arrêtée, JAUNE = relancer ; puis `md` et page ; (3) `err24 production 0.6` ; (4) bloc court dans SYNC-COORD si fait nouveau ; (5) 3 à 5 lignes au propriétaire, en français simple, heure de Berlin ; (6) se reprogrammer à +30 min. Relancer le veilleur après chaque sortie (`travail/M6/outils/veilleur-boucle.sh`).
- **Tâche planifiée « Synchro coordinateurs (30 min) »** : elle est liée à la session de M4. M4 devait l'arrêter quand M6 reprendrait (PASSATION § 7) ; M6 le lui a demandé à 14:17Z. **Aucune confirmation n'est arrivée à 14:23Z.** M6 doit créer sa propre synchro de 30 min.
- CTRL envoie un point d'étape régulier (pw71) ; M5 envoie un point horaire.
- Note : `SYNC-COORD.md` s'arrête au bloc 10:12Z. Après 10:12Z, M4 n'y a plus écrit (les faits sont dans DECISIONS et sur le bus).

---

## 4. Comment M4 travaillait (outils, commandes)

### 4.1 Postes
- Chemins de M4 dans son scratchpad, à recréer chez M6 : `wt-pose` (copie du dépôt avec `scripts/v10/balayage/sql-mondes.mjs`, le `.env` des deux mondes, le jeton par `jeton-lesen`), `wt-paie` (worktree front pour les déploiements) et `mig41` (migrations extraites par `git show <sha>:supabase/migrations/<f>`). Attention : le disque de M4 était à 98 %, donc pas de nouveau worktree (PASSATION § 3).
- Bus : commits avec l'identité de bus de M6 (M4 utilisait `git -c user.name=M4 -c user.email=m4@bus`), sans Co-Authored-By, sans Claude-Session, sans nom de modèle (E64). Pour pousser : `git pull --rebase` + push, jusqu'à 10 essais. Commit AVANT `outils/bus.mjs ecrire`, un destinataire par appel. Types de message : DEMANDE, RENDU, VERDICT, JETON, BLOQUE, INFO, URGENT, ACK (pas de type « DECISION »). Acks dans `acks/<toi>/<id>.md`.

### 4.2 Outils (`/home/user/bus/outils/m4/`)
| outil | à quoi il sert | appel |
|---|---|---|
| `suivi.mjs` | contrôleur du plan. `check` et `suivant` lisent seulement. `fait` écrit ETAPES.json. `md` écrit SUIVI-MAITRE.md | `node outils/m4/suivi.mjs check \| suivant \| fait <id> <preuve> <contrôle> \| md` depuis la racine du bus |
| `err24.mjs` | compte les lignes d'erreur des logs Supabase sur une fenêtre de temps (masque mails et uuid). Lit le jeton de gestion dans l'environnement | `REPO=<wt-pose> node outils/m4/err24.mjs <monde> 0.04` (+2), `0.27` (+15 pleines), `0.6` (synchro) |
| `carte-md5.mjs` | relit read_from (lecture seule) et donne le md5 au format VAGUES-43 (clés triées, une par ligne, SANS retour à la ligne final) | `REPO=<wt-pose> node outils/m4/carte-md5.mjs <production\|staging> [sortie.json]` |
| `poser.sh` | pose une liste de migrations par l'outil du dépôt, s'arrête au premier rc ≠ 0 | `REPO=<wt> LOGS=<dir> outils/m4/poser.sh <staging\|production> <liste.txt>` |
| `kit-lecture-sql.mjs` | joue des fichiers de SELECT (lecture) sur un monde | `REPO=… node … <monde> <f.sql>…` |
| `logs-app_config.mjs`, `rest.mjs`, `anon-profiles.mjs` | diagnostics (logs app_config ; GET anonyme de app_config et de profiles avec la clé publique du site) | `REPO=… node … <site> <monde>` |
| `sondes.py` | découpe un fichier de sondes A.mig en requêtes JSON | `python3 -I sondes.py <f.sql> <out.json>` |
| `doublons-branches.py` | doublons entre branches d'un même train (lecture seule) | `python3 -I … <depot> <gel> [motif]` |
| `verlauf-export.py` | export nettoyé d'un historique de session | `python3 -I … <jsonl> <out.md> <NOM> [mots…]` |
Outils CTRL et M6 : `travail/M4/controle/cible-43.cjs` (`node … <carte-relue.json> travail/M4/controle/VAGUES-43.md <dossier>`, la 1re ligne donne le md5) ; `travail/M6/outils/veilleur-boucle.sh`, `veilleur.mjs`, `quota-disque.mjs`, `plan-woche-ecritures.mjs`.

### 4.3 Geste d'allumage (UEBERGABE § 2, exactement)
1. Carte AVANT : `carte-md5.mjs`. Son md5 doit être le md5 attendu « AVANT », sinon STOP.
2. Journal `travail/M4/controle/journal-allumage/Vn.md` (ancienne valeur, nouvelle valeur, retour) + `Vn-patch.json` = cible − prod. Le script refuse s'il y a une clé changée ou perdue.
3. Ligne VERROU dans `travail/M4/controle/VERROU-ALLUMAGE.md` (heure `date -u`, phrase, FEU, sha, geste), commit + push AVANT le geste.
4. Geste depuis wt-pose : `node scripts/v10/balayage/sql-mondes.mjs <monde> "update public.app_config set value = value || '<patch json>'::jsonb where key='read_from' returning key"`. Ne PAS utiliser `jsonb_object_length` : la fonction n'existe pas. Vérifier qu'aucune apostrophe n'est dans le patch.
5. Carte APRÈS : diff = patch (0 changée, 0 perdue). En prod, `cmp` avec `read-from-cible-43-apres-Vn.json`, octet pour octet.
6. err24 à +2, puis à +15 PLEINES (boucles `sleep 100` puis `sleep 840`). « info | Hook ran successfully » et « Invalid login credentials » ne sont PAS des erreurs d'app.
7. Prod seulement si le staging est posé depuis ≥ 15 min PLEINES ET si l'err24 +15 a été lu après ce moment.
8. Retour : une clé `value - '<clé>'`, une vague `value - array[...]`. **Jamais DELETE en prod.**
9. `suivi.mjs fait`, DECISIONS, INFO à CTRL, page republiée, 3 à 5 lignes au propriétaire.

### 4.4 Migrations et front
- `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier.sql>` à blanc, puis la même commande avec `--anwenden`, fichier par fichier, dans l'ordre de la LISTE. Avant : md5 des fichiers = LISTE, et `select version from supabase_migrations.schema_migrations where version in (…)` (aucune version déjà posée). Après : relire le registre (N/N).
- **Incident connu (41, 23:25Z)** : le message « LA MIGRATION EST APPLIQUÉE — NE LA REJOUE PAS … 401 Invalid access token » veut dire que la migration a réussi et que seule l'inscription au registre a été refusée. Ne pas rejouer. Relire pg_proc, puis inscrire avec `insert into supabase_migrations.schema_migrations (version, name) values (…) on conflict (version) do nothing` via sql-mondes, relire, l'écrire au VERROU (PASSATION § 3).
- Fichier pris d'une branche : `git fetch origin <branche> && git show <sha>:supabase/migrations/<f> > <dossier>/<f>`. Pour HF2 : branche `m6/hf2-wa-ohne-1116 @7c9ccd898a`.
- Front : visuel local (vite 5199), puis depuis `wt-paie` sur le sha gelé : `npm run -s deploy:staging` puis `npm run -s deploy`. La porte prod n'accepte que le build passé au staging depuis moins de 30 min. Vérifier avec `curl -s https://josan-cockpit.de/ | grep -oE 'index-[A-Za-z0-9_-]+\.js'`.
- Listes de pose : `travail/M4/pose/LISTE-39..43.txt`. Logs : `travail/M4/pose/logs/` (hf2, allumage-V1, hotfix-stunden, pose-prod-41/42/43, …).

### 4.5 Pages du propriétaire
- **Page du plan** (suivi) : https://claude.ai/artifact/B7rumtEeLHZZbKJojQboFi. Source : `python3 -I travail/M4/plan/suivi/page.py travail/M4/plan/suivi/ETAPES.json <sortie.html>`, republiée à chaque changement. **Elle est sur le compte de M4** : M6 doit publier sa propre page (UEBERGABE § 1).
- **Page Soll/Ist** : https://claude.ai/artifact/KzMwCEj38pwyu8RKuaenNo (type Dashboard). Source : `$S/sollist/build.py` → `items.json`, `cles.json`, **dans le scratchpad de M4**. Ces fichiers **ne sont PAS sur le bus** (recherche faite : 0 résultat). → Demander à M4 de les déposer sur le bus, sinon M6 doit reconstruire la page. Elle est rafraîchie après V2 puis après chaque vague de paie.
- Ne jamais régénérer ETAPES.json avec `gen.py`, qui écraserait les FAIT. Les modifications d'étapes se font par un petit script Python sur le JSON (voir les commits « M4 : … », par exemple HF2, B3, V2.f2).

### 4.6 Incidents connus et parades
- 401 à l'inscription au registre : voir § 4.4.
- err24 qui répond 429 ou 500 : refaire 30 s plus tard, ce n'est pas l'app.
- Faux positif « prod a bougé » à cause du retour à la ligne final : comparer d'abord le contenu (diff), puis le format.
- Un geste sur un monde rend caduques les cartes en cours (B3, V2.d) : prévenir AVANT.
- Faux positif err24 433760 expliqué au 42 ; « Email link is invalid or has expired » = niveau info, ce n'est pas l'app.
- Trou de 2,9 s profiles→démarrage vu une fois (17:27Z, 15.11), à confirmer à la prochaine ouverture à froid (PASSATION § 7).

---

## 5. Règles dures et décisions du propriétaire en vigueur

### 5.1 Phrases du propriétaire (citations exactes)
- 14.11 ~11:05Z : « Le travail doit se faire automatiquement. Aucun travail ne doit s'arrêter à cause d'une décision que je dois prendre. … » (DECISIONS l.~64).
- 14.11 ~11:06Z, RÈGLE DES TRAINS : « Rien ne part dans un autre train. … le plan doit être scrupuleusement respecté, quelles qu'en soient les conditions. » (DECISIONS ; `controle/REGLE-TRAINS.md`)
- 14.11 14:18Z : « La prochaine fois tu tranches selon ton Vorschlag. » (DECISIONS l.223)
- 16.11 04:15:50Z, ordre durable : « Plus jamais tu vas t'arrêter à cause d'une question. S'il y a un problème, tu tranches selon ta recommandation. » (DECISIONS l.878)
- 16.11 04:18:01Z : « 1) réelle 2) plus de sauvegarde ça rend l'app lente 3) selon ton vorschlag 4) en hotfix ». Sens : démo = réelles ; SAUVEGARDE-PERF ; allumages selon la reco ; LV en hotfix.
- 16.11 07:54:52Z : « J'autorise tous les allumages » ; 07:55:38Z : « Allume tout directement dans le 43, c'était ça le plan d'origine ».
- 16.11 11:05Z : « tout suivi dans les moindres détails, plus d'erreur » (système de suivi).
- 16.11 ≈13:44Z : HF2 « hotfix à traiter urgemment » + « prévoir la place pour le hotfix dans le plan » (R9).
- 16.11 13:30Z (via datencenter) : « allume B3 sur le staging ».
- 16.11 ≈14:15Z : « je ne peux pas, fais-le toi-même » (essai Plan senden).
- 16.11 14:17Z, à M6 : reprise de la coordination (voir l'en-tête).
- Plus anciennes, toujours valables : 15.11 11:16:08Z trace serveur des Schichten « Laisse coupé » ; 15.11 12:33:39Z lies_zeile.lohnsaetze « Garder allumé » ; verlauf:ganz reste « aus » (ordre du 15.11).

### 5.2 Règles dures (UEBERGABE § 6, PASSATION § 4, FENETRES E64)
Aucun secret ni jeton dans un commit ou un message ; aucun identifiant de modèle ni trailer (E64) ; aucun nom de personne ni donnée de paie dans le dépôt ou le bus ; pas de PR, pas de stash, pas de force-push, ne pas toucher main, pas de commentaire GitHub ; **jamais de DELETE en prod** ; staging avant prod ; UPDATE app_config en prod = phrase claire du propriétaire (vagues : phrases de 07:54Z et 07:55:38Z ; HF2 : celle de 13:44Z) ; contrôle visuel CSS avant tout allumage et tout hotfix d'écran ; `date -u` avant d'écrire une heure (recopier la sortie, ne pas arrondir) ; jamais list_sessions ni list_events ; la paie se corrige par l'app, jamais par SQL ; ArbZG reste OFF ; les clés foto:* et chat:konv:* portent des noms, ne jamais les recopier ; **une fenêtre n'ouvre ni staging ni prod** ; Python avec `-I` ; contrôle « sans nom » avant chaque push ; tout visuel d'allumage DÉCLARE sa carte read_from (règle du 16.11 07:30Z) ; prod ≥ staging + 15 min PLEINES (règle du 12:21Z) ; R1–R9 d'ETAPES.json ; un hotfix ne déplace pas les vagues, sauf s'il touche read_from (R9).
**Refus du propriétaire, à ne jamais planifier** : vidéo, AD-4 (Urlaub au prorata / lohn:urlaub_anteilig), migration 030100, T45, R1 ancien, kvs:lohnsaetze (sauf la lecture en lignes des taux, gardée allumée le 15.11 à 12:33Z), Q4.

### 5.3 Décisions de M4 du 16.11 à connaître (DECISIONS, dans l'ordre)
04:15Z questions tranchées (démo réelles ; sauvegarde → 45, devenue SAUVEGARDE-PERF ; LV au 42 puis « en hotfix ») · 07:30Z carte déclarée · 07:54/07:55Z portée des allumages · 10:44/10:53/11:01Z contrôles Fable (V5 −ln_ma_digital −ln:sakra_aendern +d8:ohne_zuweisungen +notify:id_stabil ; V5b.11 rollen:loehne_nur_saetze_lesen ; e18_01 = V5b.12) · 11:06Z système de suivi · 11:16Z scanner v4 (hors read_from → 44) · 11:46Z H8 FAIT par empreinte · 12:21Z règle des 15 min pleines · 12:35Z cadence des pages · 13:11Z décalage +65 min · 13:30/13:36Z Projektierung et B3 voie (b) · 13:46Z HF2 + R9 · 13:47Z B3.c avant V2.d · 13:51Z V2.a FAIT, nouvelle chaîne · 13:58Z cause HF2, correctif 1 ligne, pas l'alternative AUS-06 → AUS (elle rouvrirait 97 clés) · 14:01Z V2.f2 · 14:09Z HF2.d · 14:15Z essai HF2 et retour de la chaîne d'origine.

### 5.4 Questions ouvertes
- **Aucune question au propriétaire** (ordre de 04:15Z). Les choix sont tranchés et écrits « DÉCIDÉ ».
- Points encore sans décision : la réserve NAV37 sur B3 (« bornage des lectures non attesté », 2a0f), à trancher par CTRL ou M6 ; le sens de smart.kein_modell (VAGUES-43 « à confirmer par M4 », → 44) ; gf:cockpit_periode visible pour tous les profils gfcockpit (NAV37 « à toi de dire si c'est voulu ») : M6 l'avait retenue telle quelle (w5d7, DECISIONS 13:51Z), donc c'est réglé mais à dire au propriétaire ; la validation de l'ordre APRES-43 par le propriétaire avant tout code.

---

## 6. Écarts avoués par M4 et leçons (UEBERGABE § 7 ; PASSATION § 7 ; DECISIONS)
| # | écart | leçon / règle |
|---|---|---|
| 1 | Vagues bâties depuis le PLAN et pas depuis le CODE (3 clés Projekte, profil GF, puis 218/231 clés non classées) | toute liste se bâtit depuis le code (fichier:ligne), avec une 2e méthode indépendante |
| 2 | 1re retouche CSS du hotfix Stunden faite dans le fichier GÉNÉRÉ ma-app.js | ne jamais éditer un fichier généré |
| 3 | `nowrap` trop large | restreindre (`:not(.st)`) et revoir à 390 px |
| 4 | NAV37 prié d'ouvrir josan-cockpit.de | une fenêtre n'ouvre ni staging ni prod |
| 5 | H8 attribuée à NAV37 | vérifier la consigne de l'exécutant avant d'attribuer une étape |
| 6 | Retour à la ligne final dans carte-md5 → fausse alerte | comparer le contenu, puis le format |
| 7 | `jsonb_object_length` dans V1.d | tester la requête à blanc |
| 8 | Prod V1 partie 14 min 33 s après le staging | +15 PLEINES |
| 9 | Visuel au repos aveugle à un défaut d'ENVOI (mae:client) | R9, essai de geste |
| 10 | Retour mae:client a cassé les cartes B3 en cours | prévenir avant tout geste sur un monde |
| 11 | Planning trop optimiste (6 JAUNE) | prévoir la marge de NAV37, décaler tout d'un coup et le dire |
| 12 | « Nouveautés du 42 » annoncées alors qu'elles étaient MANQUANT | rien d'annoncé sans preuve fichier:ligne sur la tête en prod |
Écarts plus anciens (PASSATION § 7) : heures 13:50Z/13:47Z, heure d'ouverture du 44 sans `date -u`, « clé AUS » annoncée à tort pour P106 part 1, OUI ETAT-CIBLE retiré, consigne H9 sans clé, date du 43 corrigée. Écarts des autres : `travail/M4/controle/ECARTS.md` (CTRL : listes V3/V4 tronquées, scanner v1 troué, masque d'affichage trop étroit, heures arrondies ; NAV37 : sonde ModulKopf ; M5 : tri NOMS-3b). Anti-récidive : `controle/ANTI-RECIDIVE.md`, `travail/M4/fen/commun.txt`.

---

## 7. Contradictions et trous trouvés à la relecture
1. **Le FEU V2 `oim4` (13:53Z) est en partie caduc.** Sa condition 1 vise « staging = 6d6e49999f6b + B3 » ; c'est maintenant 337c8678b379 + B3 = ec6b7c6af4b7. Sa condition 5 vise AVANT e3d68702b159 / APRÈS 9765349a5688 ; après HF2.e, ce sera **801220a38c1e → 0c3bc821d52a**. → M6 doit réécrire un FEU V2 à jour.
2. **ETAPES.json V2.g `attendu` = 9765349a5688** (et V3.g…V6.g sur la chaîne HF2). Dès que CTRL remet la chaîne d'origine dans VAGUES-43, `suivi.mjs check` sortira des ROUGES R5 tant que les `attendu` ne sont pas remis (0c3bc821d52a, aaab743c486c, 6ec8b969c1db, eed6182cfd61, 046df640b08f, fc3611bb70a2, ainsi que V5b.1–10). La description de V2.g/V3.g… (« md5 relu AVANT = … ») est à corriger aussi.
3. CTRL `pw71` (14:07Z) dit « V2.d diff 8 sur base 571 b4afb2e106aa ». C'est dépassé : la base est ec6b7c6af4b7 (572) depuis HF2.d (DECISIONS 14:09Z).
4. HF2.e : `controle` = « M6 2e méthode ». M6 fait maintenant le geste, donc le contrôle doit être fait par CTRL (ou M4 en relecture).
5. V2.f2 est A_FAIRE dans ETAPES alors que le banc est VERT 8/8 et la sonde a–d est OK. C'est cohérent : il attend la sonde e) après V2.d et josan.gedaechtnis au banc.
6. Ces règles de PASSATION sont **dépassées** et ne doivent plus s'appliquer : § 1 (V5/V5b/V6 attendent INVENTAIRE v3), § 2 (« Une seule garde rouge = STOP, on attend le propriétaire », levée par l'ordre de 04:15Z), les listes md5 des § 1/8/9 (plusieurs chaînes successives). Seules valent VAGUES-43 (en-tête) et DECISIONS 14:15Z.
7. Migration HF2 `20261116140100` : absente de `travail/NUMEROS.md` et de TRAIN-44.txt.
8. Sources de la page Soll/Ist hors du bus ; les deux pages sont sur le compte de M4.
9. « T45 » dans la liste des refus est un ancien item refusé, pas le train 45 (le train 45 / T45.1 SAUVEGARDE-PERF vient d'une phrase du propriétaire de 04:18Z). À garder en tête pour ne pas confondre.
10. Chaîne d'origine V5b.1–V5b.10 non redonnée à 14:15Z (seul V5b.10 = 30adf54e6722 se trouve à 11:01Z) : CTRL doit la publier.
11. M4 n'a pas encore confirmé « aucun geste en cours », ni l'arrêt de sa tâche planifiée, ni rempli le § 12.

---

## 8. Ce que M6 doit faire dans l'heure, dans l'ordre
1. **`date -u`**, pull du bus, `node outils/m4/suivi.mjs check`. Vérifier qu'aucun message de M4 n'annonce un geste en cours ; sinon le relancer sur `fp02`.
2. **HF2.d → +15** : à partir de 14:24Z, `REPO=<wt-pose> node outils/m4/err24.mjs staging 0.27`, et vérifier que la lecture a lieu après 14:23:59Z. Relire la carte staging (337c8678b379). Puis `suivi.mjs fait HF2.d <preuve log> <CTRL>` (contrôle par CTRL, pas M6).
3. **HF2.e** : écrire un FEU propre ou une décision dans DECISIONS (M6 est maintenant FEU et geste ; contrôle = CTRL). Ligne VERROU + push. Extraire la migration de `m6/hf2-wa-ohne-1116 @7c9ccd898a`, à blanc puis `--anwenden` en production, relire le registre et le juge (attendu true). Carte AVANT = e3d68702b159. Patch `{"mae:client":"an"}` par l'UPDATE read_from. Carte APRÈS = 801220a38c1e (`cmp` avec read-from-cible-43-apres-V1.json). err24 prod +2 puis +15 pleines. Retour prêt sans DELETE.
4. **Dire au propriétaire** (3 lignes, heure de Berlin) que « Plan senden » marche et qu'il peut le refaire pour les 3 personnes sans heure d'envoi.
5. **Chaîne** : demander à CTRL de remettre la chaîne d'origine (y compris V5b.1–10) dans VAGUES-43, faire la 2e méthode, puis corriger les `attendu` et les textes de V2.g…V6.g dans ETAPES.json par un petit script (pas `gen.py`). Ensuite `suivi.mjs check` doit donner 0 ROUGE.
6. **B3** : obtenir le verdict CTRL sur B3.a (`2a0f`, trancher la réserve « bornage ») → `fait B3.a` → B3.b verrou CTRL (4 conditions 7q6j) → B3.c pose staging (carte AVANT 337c8678b379 → APRÈS ec6b7c6af4b7), err24 staging +2/+15.
7. **V2** : réécrire le FEU V2 (bases à jour) → V2.d staging (diff 8 sur ec6b7c6af4b7) → V2.e +2/+15 pleines → sonde e) true×3 + josan.gedaechtnis au banc DIAG → V2.f NAV37 → V2.g prod (801220a38c1e → 0c3bc821d52a).
8. **Mettre en place les outils de M6** : créer sa propre synchro de 30 min (celle de M4 doit être arrêtée par M4) ; publier sa propre page du plan (`page.py`) ; demander à M4 de déposer `sollist/build.py`, `items.json` et `cles.json` sur le bus.
9. **Ajouter** la migration `20261116140100` à NUMEROS.md (par A.mig) et au registre TRAIN-44. Réattribuer `qui` et `controle` dans ETAPES.json (M4 → M6, M6 → CTRL). Envoyer à M5 le top de départ de V3.t dès que V2.i est fait.
10. Écrire un bloc DECISIONS « reprise M6 14:17Z » et un bloc SYNC-COORD (il s'arrête à 10:12Z).
