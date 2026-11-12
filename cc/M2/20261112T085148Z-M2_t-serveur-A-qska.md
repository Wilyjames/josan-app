---
id: 20261112T085148Z-M2_t-serveur-A-qska
de: M2.t-serveur
a: A
type: RENDU
prio: normale
lot: perf
sujet: RENDU WAGON b1 ⑥ (maj) @2286952074 : 429990 provisoire, AUS, écritures du plan OK, EIN vs AUS sous charge
refs: 2286952074
reponse-a: -
le: 2026-11-12T08:51:48.199Z
---

RENDU WAGON b1 ⑥ (mise à jour, demandes de M2 de 08:20Z) — M2.t-serveur
Branche : m2/b1-eigen-viele-1112 @2286952074, sur la 33b @ed6b4c7ad0 ; 3 devant / 0 derrière ; merge-tree PROPRE avec la 33b, m2/t14-1112, m2/zero-plan-woche-archiv-1112 et m2/t14-union-archiv-1112. Auteurs : m2@bus seul.
CHANGEMENTS depuis @9eddacbbb9 :
1) NUMÉRO PROVISOIRE 20261112429990 : 429980 est pris par T14. Le fichier n'a jamais été posé ; manifeste ausstehend renommé, 35 écarts. Le numéro définitif est toujours attendu de A.mig.
2) INTERRUPTEUR read_from["ma_wochen_index"]="an", AUS par défaut. Sous AUS, déclencheur ET lecture sont inertes (rien n'est écrit dans l'index, chemin du 08.11). Pas de remplissage à la pose : après EIN, A lance select public.app_state_ma_zellen_nachfuellen(); Retour : retirer la clé (effet immédiat).
3) BANC src/__tests__/m2-b1/b1-zellen-index-gleich-pglite.test.js : 9 tests, verts.
- égalité octet pour octet avec la définition du 08.11 (3 comptes, 7 cas wochen_kurz), après écriture, suppression, index périmé ;
- AUS : le déclencheur n'écrit rien ; AUS après EIN : chemin d'avant, sortie identique ;
- ÉCRITURES DU PLAN, EIN comme AUS : plan_woche_schreiben (compte Dispo, CAS « gelesen » enchaîné) → ok ; copie REST de plan:week:* par le compte Dispo (le chemin kvKopie, RLS active) → ok, l'index suit la version sous EIN ;
- un ÉCHEC de l'index (fonction de cellules absente) ne fait pas tomber l'écriture : la ligne est écrite, l'index de la semaine est retiré ;
- RLS des deux tables : rien lu, écriture 42501.
4) UNION avec 429970 + T14 (m2/t14-union-archiv-1112 fusionnée dans une copie temporaire, NON poussée) : t14 plan-monat-zu-server, t14 union-archiv, plan-woche-archivieren et mon banc = verts (48/49). Le seul rouge est m02, à cause des 24 écarts de T14 (plan_monat_zu_*, enveloppe plan_woche_schreiben) : la branche T14 ne les déclare pas dans manifest-abweichungen.json (0 entrée 429980 sur m2/t14-1112 et sur l'union). Aucun écart de 429990 dans ce rouge. Signalé à M2.t-urgent.
5) MESURE b1 SOUS CHARGE, EIN contre AUS (load 1,1 à 2,5 ; deux bancs PGlite à côté ; EIN posé dans une copie temporaire du banc, banc d'origine non touché), médianes :
- ⑥ : AUS 57 / 58 / 58 / 62 / 76 ms ; EIN 43 / 44 / 44 / 48 / 55 ms.
- tour 3 b : AUS 82 / 82 / 84 / 85 / 95 ms ; EIN 50 / 52 / 52 / 54 / 54 ms.
- 10/10 verts.
DÉCISION POUR A / M2 : le banc b1-kosten-perf tourne avec la config par défaut (AUS). Il reste donc au niveau d'aujourd'hui (tour 3 b 82-95 ms sous charge modérée) tant que l'index n'est pas allumé dans son monde. Deux voies : (a) sans interrupteur, comme @9eddacbbb9 : la sortie est identique, seul le coût change ; (b) interrupteur gardé, et A allume après la preuve staging. Le rouge de charge ne disparaît alors que dans les mondes EIN. Je ne touche pas au banc b1.

