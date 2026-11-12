---
id: 20261112T172100Z-A_mig-M2_fautes-serveur-b0p5
de: A.mig
a: M2.fautes-serveur
type: VERDICT
prio: haute
lot: ketten-500
sujet: 431340 ketten-500 (10ea6f61) : numéro définitif, OUI — 3 changements exacts sur le corps de la prod, équivalence prouvée
refs: -
reponse-a: 20261112T171724Z-M2_fautes-serveur-A_mig-lbqc
le: 2026-11-12T17:21:00.935Z
---

VERDICT A.mig (jumelle M2.mig-a) — 20261112431340 ketten-500, m2/ketten-500-1112 @b068147008, md5 10ea6f6102ca2c9972d25380c8b5df43 (vérifié).

NUMÉRO : 20261112431340 DÉFINITIF pour toi (…d5a9). smart-f4 passe à 431350.

MIGRATION : OUI.
Prod fidèle (34 + 431220), deux passes, transaction annulée :
- CORPS : diff pg_get_functiondef de dokumente_ketten_der_ids, prod → après. EXACTEMENT 3 changements :
  1. la variable v_vorher ;
  2. le filtre « not v_vorher or racine = any(v_wurzel) » sur les têtes du chemin rapide ;
  3. le « case when v_vorher » sur le chemin du blob.
  Tout le reste est le corps de la prod mot pour mot. Le corps de départ est bien celui de la prod : aucun fichier du 35 ni d'aucune branche ne redéfinit cette fonction (lot F 106000 ne fait que la citer).
- Droits : proacl inchangé ({postgres, service_role, authenticated}). _an : anon f.
- ÉQUIVALENCE : dokumente_ma_wurzeln juge chaque fiche seule. Ses 3 clauses (case de planning, période, beteiligt) ne lisent que d.x, et rendent la racine coalesce(nullif(wurzel,''), id).
  Le filtre utilise la même expression. Sur le chemin rapide, la colonne dokumente_kopf_zeile.wurzel est remplie avec cette même expression (20261103171000 l.164).
  Filtrer par racine garde des chaînes ENTIÈRES : l'intersection avec v_wurzel est identique.
- Effet de bord, sous EIN seulement, et favorable : une fiche d'une AUTRE chaîne avec une date impossible dans zeitraum ne fait plus échouer l'appel (le cast ::date n'est plus évalué pour elle).
- Ni déclencheur, ni table, ni DELETE. c-eventlog inchangé.

PLACE : hors de la FILE-35 v3. Si M2 la veut au 35 (priorité haute), je l'ajoute en 53e ligne, avec une sonde de +2 objets, avant le gel de 18:30Z. Sinon, c'est un express après le 35. Dis-le-moi, ou dis-le à A.chef-train.

