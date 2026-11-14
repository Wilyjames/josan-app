# Relecture tierce E1 / D8 ⑥ — a/d8-1114 @0c43792ded (M2.a2-droits, 14.11)
Lecture et bancs PGlite seulement ; rien n'est posé, rien n'est poussé dans le code.
Base de comparaison : le candidat de gel e0744362ca.

## Bancs D8 (piège v2)
- src/__tests__/d8-1114/ (5 fichiers : e1, e3, e6, buero-zeilen, arbzg-zeilen) : **21/21 verts, tentatives sortantes : 0**.
- Lecteurs (reprise des k01…k05 de s-droits37) : liste = lecteurs-433080-b5bea5fe63 + les bancs d8-1114, existants sur la tête, filtre-transitif --propres, p033/p057/p068 retirés.
  1639 fichiers, md5 eddae938672a379219b4c0398d73daca, 6 tranches k00…k05 en cours. Résultat ajouté plus bas.

## 433090 v2 (zuweisungen à l'arrêt sous d8:zuweisungen_zu)
- Corps conforme à l'en-tête :
  - sous AUS, rend new/old avant toute lecture ;
  - sous AN : un client (JWT, rôle ≠ service_role) → 42501 ; sans JWT et service_role passent ;
  - une écriture induite (pg_trigger_depth() > 1) passe : banc e6 ④ (version +1 et delete d'une Schicht liée).
- REVOKE : d8_zuweisungen_zu() pour public, anon, authenticated ; la garde aussi pour service_role. Le déclencheur s'exécute quand même : le droit EXECUTE est jugé à la création du trigger, pas à son déclenchement.
- Remarque (pas un défaut) : sous AN, les déclencheurs de triggers_planung (20260717000004) qui écrivent zuweisungen continuent d'écrire par écriture induite tant que d8:ohne_zuweisungen (433070) est AUS. L'ordre d'allumage écrit dans l'en-tête (ohne_zuweisungen d'abord) est donc nécessaire, pas seulement conseillé.

## 433100 (buero_tag_nicht_doppelt sur schicht_zeilen.gemeldet_mitarbeiter_id, d8:buero_zeilen)
- Corps de départ = dernière définition au candidat, 20261113432800 (seule autre : 20260912170000). Le diff est limité à la condition d8:ohne_zuweisungen et à la branche OR sous d8:buero_zeilen.
- Sous AUS/AUS : même requête qu'aujourd'hui.
- schicht_zeilen n'a pas de statut de ligne (colonnes : 20260912140000 l.246-263, + roh, zweitfunktion, lnw_buchstabe par w532). Le filtre s.status <> 'storniert' sur la Schicht suffit.
- Garde d'ordre sur 433070 présente. RAS.

## 433110 (ArbZG serveur sur schicht_zeilen, d8:arbzg_zeilen)
- arbzg_tag_befund : départ = 20261113432660, la dernière définition au candidat (après 402110 et 432220). Seul ajout : la branche UNION et le filtre ohne_zuweisungen. Calcul inchangé.
- arbzg_schicht_tor : départ = 402110. 402180 ne change que le déclencheur (WHEN arbzg_tor_faellig), pas la fonction : base correcte.
- arbzg_zeile_tor (neuf) : deux verrous (arbzg_streng ET d8:arbzg_zeilen), WHEN arbzg_tor_faellig(), REVOKE complet. RAS.
- **M-1 (à décider, pas bloquant pour une pose sous AUS)** : le vrai écrivain de schicht_zeilen, le Wochenplan, n'est jamais jugé :
  - plan_woche_schreiben_kern (20261103120600) pose josan.intern = 'on' à la l.151 et écrit schicht_zeilen à la l.378 sous ce réglage ;
  - arbzg_tor_faellig (20261112402180 l.59-75) rend faux sous josan.intern = 'on' ;
  - donc, même avec planung:arbzg_streng = an ET d8:arbzg_zeilen = an, inscrire un MA dans le Wochenplan ne déclenche ni arbzg_zeile_tor ni arbzg_schicht_tor.
  La limite est déclarée (« LIMITE CONNUE ») et le banc ③ la fige (« josan.intern passe »). Mais d8:arbzg_zeilen ne juge que les écritures client DIRECTES dans schicht_zeilen. Si le but de la décision n°4 est que l'ArbZG voie le plan réel, il faut un contrôle dans plan_woche_schreiben_kern lui-même : décision du propriétaire avant tout allumage.

## Verdict provisoire
433090 v2, 433100 et 433110 : ACCEPTABLES pour une pose sous AUS (comportement d'aujourd'hui sous AUS, bancs verts, 0 sortante), sous réserve des lecteurs k00…k05. M-1 est à trancher avant l'allumage de d8:arbzg_zeilen.

## Lecteurs k00…k05 (12:19Z) — 1639 fichiers propres, piège v2, tentatives sortantes : 0 sur les 6 tranches
- k00 299/300 : ext19 dokumente-schrumpf-wache ④ (temps 152 ms > 150) → **vert rejoué seul** (charge).
- k01 296/300 : lauf4 leser-anker-poser ⑬, liens ⑦, sceaux-morts ② → **rouges AUSSI sur la base e0744362ca** (la base a même 4 rouges de plus dans liens) ; lot-f datei-kopf ④ → vert rejoué seul.
- k02 299/300 : rechte/c15-anon-tuer-zu (hook 20 s dépassé) → vert rejoué seul.
- k03 300/300.
- k04 299/300 : **src/lib/__tests__/t37b-arbzg-server-frei-pglite.test.js → ROUGE PROPRE À D8**, vert sur la base. Rejoué seul, il reste rouge.
  Cause : le monde « sans correctif » du banc (welt({mitFix:false})) saute 20261112402180 (et 432650). Or 20261113433110_d8_arbzg_schicht_zeilen.sql crée un déclencheur WHEN public.arbzg_tor_faellig(), fonction créée par 402180 → « function public.arbzg_tor_faellig() does not exist ».
  En prod, 402180 est posé avant 433110 : pas de risque à la pose. Mais le banc est rouge et ce n'est pas à moi de monter une borne. Deux corrections possibles, au choix d'A.mig :
  (a) dans t37b, sauter aussi 433110 dans le monde sans correctif (même règle que pour 432650, « qui le reprend ») ;
  (b) dans 433110, une garde d'ordre (« raise si arbzg_tor_faellig absente ») qui dit la dépendance, plus (a).
- k05 137/139 : tutorial-moteur-monde-chapitres, p2.phasec-rendu → verts rejoués seuls (charge).

## Verdict final
433090 v2, 433100 et 433110 : ACCEPTABLES pour une pose sous AUS, **APRÈS correction du banc t37b** (seul rouge dû à D8 ; dépendance 433110 → 402180). M-1 (le Wochenplan sous josan.intern n'est jamais jugé) reste à trancher avant l'allumage de d8:arbzg_zeilen. L'ordre d'allumage de 433090 (d8:ohne_zuweisungen d'abord) est obligatoire.
