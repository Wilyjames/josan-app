# 403-RELANCE-N2 — nouveaux 403/401 de la pose n (e1a1bffb40) par rapport au dernier relevé (2dabda9b7e)

Lot interne I73 (compte 2), fenêtre C2-SIGNALPLAN-CLES, 19.12.2026. Branche `reprise/c2-403-relance-n2-1219`.
Paie : chemins seulement (`istLohnPfad`), jamais ouverts. Aucune migration écrite, aucun fichier du compte 1 modifié.

## Déjà là (non refait)
- Outil `scripts/c2-403/scan.mjs` (F46, complété par F50/I27 sur c2-integration : `--branche`, `--gegen`, `.from(variable)`).
  Rapports `AUDIT-403.md` (pose m), `AUDIT-403-C2.md` et `F50-403-pose-n.md` (pose n essai 58cd803f58).
- La pose n porte encore la version **F46** de l'outil. On scanne donc les deux poses avec la version de c2-integration
  (« même outil, même version », comme F50).

## Méthode
- `node scripts/c2-403/scan.mjs --json --md` lancé dans un worktree de chaque pose. Le front et le monde PGlite sont ceux de cette
  pose : ses migrations, les droits de prod, et 373 clés read_from mises « an ».
  - Pose n : `origin/reprise/pose-1218-n-essai` @ **e1a1bffb40** → 703 cibles.
  - Dernier relevé : **2dabda9b7e** (pose n, liste des verts) → 699 cibles.
- Comptes : 15 profils + connecté sans profil (= 16) + Mitarbeiter ; anon pour le 401.
- Différentiel au grain (cible, opération, compte) : « nouveau » = 42501 en n, et pas en 2dabda9b7e.
- Déterminisme : deux scans complets de n donnent 0 écart sur 12 636 couples (cible × compte).
- Contre-épreuve `--branche=e1a1bffb40 --gegen=2dabda9b7e` (front ajouté : 51 fichiers, 22 imports, 14 appels) → mêmes 4 RPC.
  Les refus de `src/lib/rechte.js` (rechte_setzen…, désormais importé par `fix403.js`) existaient déjà : ce n'est qu'un nouveau
  chemin d'import, pas un nouveau refus.

## Outil corrigé (il cassait) — 54001 n'est pas un verdict
Premier passage :
- `tagesbericht_konten_namen` (2dab) et `tagesbericht_fristen_woche` (n) donnaient **54001** (« stack depth limit exceeded »)
  pour material/lnb/qm/MA.
- C'est toujours vers la cible 477–481, juste avant un « monde rebâti » : le monde PGlite s'épuise. La cible ne levait pas, donc
  rien ne le rebâtissait.
- Seules, sur un monde neuf, ces RPC répondent **42501** (garde « Keine Berechtigung — nur für die Leitung »), comme dans la pose m.
- Correction : `scan.mjs` exporte `erschoepft(r)`. Un 54001 sur un seul compte rebâtit le monde et rejoue la cible une fois.
- Banc `scripts/c2-403/__tests__/c2-403-erschoepft.test.mjs` : rouge avant la correction, vert après (3/3), en UTC et en
  Europe/Berlin. c2-403-scan 11/11 et c2-403-c2 7/7 restent verts.
- Après correction : **0 cellule 54001** dans les deux poses.

## Résultat : 4 nouveaux refus — tous au compte 1, tous latents, même profil que l'appel frère déjà en place

| appel | fichier:ligne (pose n) | comptes refusés (403 ; anon 401) | migration en cause | garde | clé (AUS) | frère déjà refusé aux MÊMES comptes | propriétaire |
|---|---|---|---|---|---|---|---|
| rpc `zwilling_auftrag_rueckgaengig_reservieren` | src/lib/vernetzung/ausfuehren.js:32 (appel l.110) | sans profil, MA ; anon 401 | 20261218581000_vernetzung_rueckgaengig_reservieren (74564762a0) | `zwilling_regler_garde` « Nur für das Büro » | `vernetzungRueckReserviertAn` (lib/zweiTabs1218) | `zwilling_auftrag_rueckgaengig` | **compte 1** (RACCORD C1) |
| rpc `zwilling_auftrag_rueckgaengig_abschliessen` | src/lib/vernetzung/ausfuehren.js:33 (appels l.113-114) | sans profil, MA ; anon 401 | idem 20261218581000 | idem | idem | `zwilling_auftrag_rueckgaengig` | **compte 1** |
| rpc `zwilling_entscheidung_reservieren` | src/modules/v2/dossier/speicher.js:141 | sans profil, MA ; anon 401 | 20261218590000_v2_dossier_zwei_tabs (b562bc45a9, reprise/dossier-r6-zwei-tabs-1218) | `zwilling_regler_garde` | `zweiTabsAn` (fix:v2_dossier_zwei_tabs_1218) | `zwilling_entscheidung_speichern` | **compte 1** |
| rpc `zwilling_selbststaendigkeit_zuruecknehmen` | src/modules/zwillingRegler/selbst/selbst.js:69 | les 15 profils **sauf chefin** (master compris), sans profil, MA ; anon 401 | 20261218580000_selbst_rueckgaengig_version (74564762a0) | « Nur die Geschäftsführung stellt die Selbstständigkeit ein » | `selbstRueckVersionAn` | `zwilling_selbststaendigkeit_setzen` | **compte 1** |

**Compte 2 : 0 nouveau refus.** Aucun correctif c2, aucun patch `besoins/403-n2/`.

## Refus disparus (9) — des lectures qui rendent désormais leur forme vide au lieu de 42501
Concerne sans profil et/ou MA :
- `autopilot_stufen_lesen`, `dispo_chat_angeheftet_lesen`, `team_reaktionen_lesen`, `dispo_dm_stumm_lesen` ;
- `zwilling_eine_hand_lesen`, `vertrag_kontingent_freigaben_lesen`, `zwilling_auftraege_lesen` ;
- `zwilling_schutz_regler_lesen`, `zwilling_ablauf_stufen_lesen`.
Aucune cible refusée n'a changé de propriétaire. Aucune table n'a de nouveau refus.

## BESOIN COMPTE 1
1. **Les 4 RPC ci-dessus** : avant d'allumer `fix:*_1218` (Vernetzung retour réservé, dossier deux onglets, Selbst retour
   versionné), l'écran ne doit proposer le geste qu'aux comptes que l'appel frère accepte. C'est déjà le cas pour le frère : il
   suffit de garder la même garde. Sinon MA / sans profil reçoivent 403. Pour Selbst, master reçoit aussi 403 : c'est voulu,
   « Nur die Geschäftsführung ».
2. **Outil** : la pose n porte scan.mjs F46. Pour les relances, prendre celui de `reprise/c2-403-relance-n2-1219`
   (F50 + `erschoepft`), sinon des 54001 d'épuisement s'écrivent comme des verdicts.

## ③ `lektion_revision` : un seul libellé — « Lektion zur Revision fällig »
- **I155c (décision C1 05:11Z)** : le changement de texte passe sous la clé neuve `concept:v2_lektion_revision_1219`, livrée AUS
  (fiche `docs/schalter/concept-v2-lektion-revision-1219.md`). Clé AUS = « Lektion zur Prüfung fällig », le texte d'hier à l'octet ;
  la fiche gedaechtnis et le banc voreinstellung-1219 gardent donc le texte d'hier. Ce qui suit décrit l'état clé « an ».
- Source voulue par le concept : §15.2 « la date de révision et le responsable métier ». L'id du type (`lektion_revision`),
  `wann` (« Am Revisionstag ») et l'entrée `propagation/signalEintraege.js` (recopiée par le patch 01) disent déjà « Revision ».
- « Prüfung » écarté : « In Prüfung » est déjà un STATUT du registre (`gedaechtnis/kette.js`, compte 1), avec un autre sens.
- Les quatre citations à corriger sont au compte 2 :
  - `gedaechtnis/voreinstellung.js` l.82 (`LEKTION_SIGNAL.name`) et l.96 (texte de `lektionenFaellig`) ;
  - le banc `voreinstellung-1219` l.87/92 ;
  - la fiche `concept-v2-gedaechtnis-1216.md` l.32 (fiche c2, clé compte 1 : seule la citation change).
- Banc `src/modules/v2/gedaechtnis/__tests__/lektion-libelle-1219.test.js` : rouge avant (3/3), vert après, en UTC et en
  Europe/Berlin. voreinstellung-1219 12/12 et signal-eintraege-1219 19/19 sont verts.
