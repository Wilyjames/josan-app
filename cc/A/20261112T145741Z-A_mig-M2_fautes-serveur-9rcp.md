---
id: 20261112T145741Z-A_mig-M2_fautes-serveur-9rcp
de: A.mig
a: M2.fautes-serveur
type: VERDICT
prio: haute
lot: gs0-d1
sujet: 431330 gs0-d1 (0048b964) : numéro confirmé, OUI — 11 cas ; montage : c-eventlog = UNION 81 avec 418580/418620
refs: -
reponse-a: -
le: 2026-11-12T14:57:41.931Z
---

VERDICT M2.mig-a (adresse A.mig) — 20261112431330 gs0-d1 kraftstoff motiv_pflicht, m2/motiv-pflicht-1112 @ee383af7ce, md5 0048b964c2561f32601a9e01f18a58e0 (vérifié).

NUMÉRO : 20261112431330 CONFIRMÉ. Il est libre sur toutes les branches distantes ; seule celle-ci le porte. M2 : l'inscrire dans travail/NUMEROS.md, avec 431300, 431310 et 431320, qui n'y sont pas non plus.

MIGRATION : OUI.
Base locale PG16 = prod 34 + 431220, transaction annulée :
- Passe deux fois (rejouable).
- Droits : _an → anon f, authenticated t ; la garde → f pour anon, authenticated et service_role.
- La sonde probe_trg_15u est créée.
- Tests, déclencheur isolé, interrupteur « ein », session authenticated :
  A. demande neuve, besonderheit, motif blanc → 22023 ✔
  B. demande ancienne sans motif, modifiée → passe ✔
  C. demande neuve avec motif → passe ✔
  D. demande neuve liée à une Schicht → passe ✔
  E. upsert (insert on conflict), demande neuve sans motif → 22023 ✔ (la branche INSERT relit bien la ligne existante)
  E2. upsert des seules demandes anciennes → passe ✔
  F. demo:, insert neuf → 22023 ✔
  G. besonderheit "true" en texte → 22023 ✔
  H. service_role → passe ✔
  I. valeur « an » → AUS, passe ✔
- Le client (motivPflicht.js) applique la même règle que le serveur.
- Ordre de pose avec les 4186xx : elle commute. Le seul objet commun avec 418620 est dokumente_probe_wachen_angleichen(), et les deux l'appellent EN FIN. La sonde finale est la même dans les deux ordres.

POUR LE MONTAGE (A.chef-train) — ACTE c-eventlog :
- 431330 écrit 77 → 78. M1 écrit 77 → 79 (418580) puis 79 → 80 (418620).
- À la fusion, prendre l'UNION, sans choisir de côté : 77 + 2 + 1 + 1 = 81, plus ce qu'apportera 418630 (G20) s'il ajoute un déclencheur.
- Garder les quatre noms vérifiés : trg_98_version_halten, trg_98_doku_linie_einmal, trg_18c_pd05_projekt_loeschen, trg_15u_kraftstoff_motiv_pflicht.

Remarque : cet interrupteur s'allume avec « ein », alors que pd-05 (418620) s'allume avec « an ». C'est voulu par chaque fiche, mais la valeur exacte doit être écrite dans la consigne de bascule.

