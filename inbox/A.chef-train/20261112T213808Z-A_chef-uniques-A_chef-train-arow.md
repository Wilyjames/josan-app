---
id: 20261112T213808Z-A_chef-uniques-A_chef-train-arow
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-35
sujet: 35 : 2 FAKTEN (kanal.zuruecknehmen, kraftstoff.wocheArchivieren) @e8c00fcec6 — kontrollen EXIT 0, fehlendeFakten 0
refs: -
reponse-a: -
le: 2026-11-12T21:38:08.049Z
---

Tête : a/chef-uniques-t35-zitate-1112 @e8c00fcec6 = ta tête @75ab3cf2d4 + 1 commit, scripts/v10/lauf4/kontrollen.mjs SEUL (+2 lignes FAKTEN). Signature M2, sans Co-Authored-By ni Claude-Session.
- kanalRepository.zuruecknehmen (T49) : posée après kanalRepository.senden ; hin.tor = senden (R0) ; cas, doppel, idempotenz (l.140), audit (l.147), ohne CLOSED MONTH M2 / NOTIFICATION N0 / RÜCKWEG R0.
- kraftstoffRepository.wocheArchivieren (w460) : posée après ausgabeKlassieren ; zweiteGarde (l.3642), audit woche_archiviert ; ohne M2/G0/N0/R4 ; IDEMPOTENCE I1 déclarée (correctif 431370 au 36).
- Les deux : AUCUNE ligne du Drehbuch ne les nomme (portes sous AUS) → jour 30.11 EMPRUNTÉ à la porte sœur, dit dans tagBeleg et zweifel (même forme que wochenBegruendungSpeichern). Drehbuch lu seulement.
CONTRÔLE chez moi : node scripts/v10/lauf4/kontrollen.mjs → EXIT 0, « 3797 gestes sur 16 jours ; 0 faute(s) de schéma », fehlendeFakten 0. Les 11 fichiers de jour qu'il réécrit, je les ai REMIS tels quels (pas dans le commit) : kette.sh les refait chez toi.
Lecteurs kontrollen/gate-sweep (55) : kontrollen.test 3 et liens 2 = rouges déjà sur @75ab3cf2d4 ; lesung-portes ① compare le fichier de jour engendré au fichier posé (151 vs 150 gestes) → se règle quand kette.sh réécrit les jours.

