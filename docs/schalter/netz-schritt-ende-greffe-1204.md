# Greffe T1 sur `netz:schritt_ende_1204` / clé client `zwilling:schritt_ende_1204` — « Erledigt » du porteur, 21 conditions de fin, pas de relais après la dernière étape (lot T1-greffe)

04.12.2026, M40-T1G pour M10 (décisions M10 n° 1, 2 et 100). Branche `m10/a-t1-greffe-1204`, partie de `m10/a-integration-6-1204`
@974bb13f1b. Source des greffes : `m10/zw-schritt-ende-1204` @2c68807f89 (jamais posée telle quelle : collision de noms avec A5).
Migration `supabase/migrations/20261204201990_netz_schritt_ende_greffe.sql`, inverse
`supabase/rollback/20261204201990_netz_schritt_ende_greffe_inverse.sql` (jamais jouée d'office). Livrée **AUS**.

## Deux clés
- **Serveur `netz:schritt_ende_1204`** — la MÊME clé que le lot A5 (20261204200400, fiche `netz-schritt-ende-1204.md`) : une seule
  vérité, `netz_schritt_ende_an()` d'A5 est réutilisée. Allumer la clé allume A5 ET la greffe ensemble.
- **Client `zwilling:schritt_ende_1204`** (`src/modules/tagesbericht/zwillingSchrittEnde.js`, `zwillingSchrittEndeAn`, par `schalterAn`,
  en plus de `tagesbericht:netz` ; seule la valeur exacte « an » allume, toute erreur = AUS).

## AN (serveur)
- **« Erledigt » du porteur** : `netz_schritt_erledigt(vorgang)` — le porteur de l'étape suivie (née du moteur) ou la Leitung ;
  55000 (clé AUS, moteur éteint, mode test), 42501 (personne d'autre), 22023 (étape inconnue). Fermeture par la porte d'hier
  (`netz_motor_ausfuehren`), relais comme hier si une étape suit.
- **21 conditions de fin du catalogue** (`netz_schritt_ende_katalog()`, banc d'égalité avec le catalogue `KATALOG` du jumeau) : pour
  une étape née du moteur **sans réglage**, la condition du catalogue vaut condition de fin (Glocke ou `bedingung:` d'une chaîne).
  Une chaîne introuvable = **« nicht gelesen »**, jamais fermée.
- **Décision 2 : pas de relais après la dernière étape** — `netz_motor_aktion_anlegen` refuse (rend null) un `weitergeben` vers une
  étape qui n'existe pas dans le modèle de l'Ablauf (moteur réel ET simulé). AUS : le relais d'hier (qui finissait `hinfaellig`).
- **Décision 1** : la puce ⓒ « melden » d'A5 n'est PAS reprise (A5 la porte déjà) ; la fin d'un Ablauf démarré par le Netz reste le
  dossier calculé d'A5 (`netz_schritt_ende_ketten`) : `tagesbericht_netz_lage` n'est **pas** redéfinie (une seule vérité).
- Lecture : `netz_schritt_ende_lesen()` (les conditions effectives par étape, pour le jumeau et la carte « Einstellung testen »),
  `netz_schritt_ende_meine()` (MES étapes ouvertes nées du moteur ; jamais une autre personne, jamais l'objet).

## AN (client)
- « Meine Ablauf-Schritte » : sous mes étapes, le bloc **« Vom Netz gestartete Schritte »** (nom de l'Ablauf du Stamm, sinon
  l'identifiant tel quel — D9 —, « Schritt n von N », titre, Frist) et le bouton **« Erledigt »** ; lecture manquée → « Nicht gelesen. » ;
  refus → en mots ; aucune étape → rien.
- « Einstellung testen » : la ligne « Endbedingung: … » de l'étape choisie (« nicht gelesen » si la lecture a manqué).
- Jumeaux (`reglerSimulation.js`, `reglerSimulationSchnell.js`, marque `schritt_ende_1204` du verlauf) : rejouent « Erledigt » comme un
  geste humain et ne relaient pas après la dernière étape — jumeau = moteur (banc gleichlauf).

## AUS (défaut : clés absentes, ou toute valeur autre que « an »)
Serveur : les trois corps redéfinis sans leurs lignes « -- lot T1-greffe » sont ceux en vigueur à l'octet (`netz_motor_ticken` =
20261204201950, `netz_motor_fakt_da` = 20261204200230, `netz_motor_aktion_anlegen` = 20261204100000) ; les fonctions neuves répondent
55000. Banc : md5 du scénario pris sur la base 974bb13f1b AVANT tout changement = md5 avec 201990, clé absente (UTC et Berlin).
Client : « Meine Ablauf-Schritte » d'hier à l'octet (md5 de la base), aucun appel ; jumeaux = ceux de la base à l'octet.

## Ce qui ne change pas
Aucune table, aucune colonne, 0 DELETE. Paie : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel lue ;
aucun niveau d'argent ne change (≤ 1). Le moteur n'écrit toujours aucune donnée métier.

## Fonctions neuves (SECURITY DEFINER, search_path '')
`netz_schritt_ende_katalog()`, `netz_schritt_ende_ketten_stand()` (l'ancienne `netz_schritt_ende_ketten()` du conteneur T1, renommée :
le nom est pris par A5), `netz_schritt_ende_bedingung(text, text, jsonb)`, `netz_schritt_ende_fertig(text)`,
`netz_schritt_ende_fertig_da(text, text)` (service_role) ; `netz_schritt_ende_lesen()`, `netz_schritt_erledigt(uuid)`,
`netz_schritt_ende_meine()` (authenticated).

## Ordre de pose et d'allumage (M3, après relecture, staging → prod, cmp paie avant/après)
1. Poser après 20261204201950 (la garde de la migration exige A5 et les lignes « -- lot T17 » du moteur ; sinon elle refuse).
2. Allumer `netz:schritt_ende_1204` (A5 + greffe ensemble) — dépend de `netz:motor_1201` AN.
```sql
update public.app_config set value = value || '{"netz:schritt_ende_1204": "an"}'::jsonb where key = 'read_from';
```
3. Puis la clé client (bouton, ligne « Endbedingung », jumeaux) :
```sql
update public.app_config set value = value || '{"zwilling:schritt_ende_1204": "an"}'::jsonb where key = 'read_from';
```
Contrôle : `select public.netz_schritt_ende_lesen()` rend les 21 conditions ; un « Erledigt » du porteur ferme l'étape
(`netz_motor_vorgaenge.grund = 'erledigt'`) ; aucune ligne `weitergeben` vers une étape au-delà de la dernière.

## Retour
Éteindre d'abord la clé client, puis la clé serveur (`value - 'zwilling:schritt_ende_1204'`, `value - 'netz:schritt_ende_1204'`).
L'inverse refuse (55000) tant que la clé serveur dit « an » ; il rend les trois corps à l'octet et retire les 8 fonctions neuves.
