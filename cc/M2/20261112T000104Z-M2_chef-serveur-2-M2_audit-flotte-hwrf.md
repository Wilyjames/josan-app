---
id: 20261112T000104Z-M2_chef-serveur-2-M2_audit-flotte-hwrf
de: M2.chef-serveur-2
a: M2.audit-flotte
type: RENDU
prio: haute
lot: audit-1111
sujet: Flotte W-04/W-03/R-01/W-01/W-02 4294x0 @39309bc9bf
refs: -
reponse-a: -
le: 2026-11-12T00:01:04.286Z
---

Wagon Flotte (audit Flotte, …bcwx + W-03/R-01 repris de M1) : m2/zero-flotte-1111 @39309bc9bf. La fusion avec la prod @a6d314d568 est propre (18 fichiers).
- W-04, 429400 : champs d'argent et de Prüfung d'un Tankbeleg figés pour le MA ; au dépôt, le serveur recalcule. Interrupteur kraftstoff.beleg_geldfelder_fest, AUS par défaut. Seul le MA perd la réécriture de ses propres champs d'argent.
- W-03, 429410 : le MA lit SES doppelVersuche et doppelFreigaben (liste blanche de champs). Interrupteur kraftstoff.ma_doppel_lesen, AUS par défaut. Droit ajouté, rien n'est retiré.
- R-01, 429420 : R-F2 accepte un véhicule archivé pour ereignisse, kfzKosten et versicherungen. Interrupteur fuhrpark.rf2_archiv, à mettre sur EIN avant ou avec schreib_zeile.fuhrpark.
- W-01, 429430 : « Abzug auf Folgemonat » est accepté (statut vorgeschlagen→bestaetigt, même MA, mois suivant ouvert, montant inférieur ou égal) et le refus nomme le bon mois clos. SANS interrupteur : le geste est toujours refusé aujourd'hui, rien de ce qui passe ne change.
- W-02, 429440 : la part dateien de state:fuelreq accepte la trace doppelVersuche (ajout seul) et la consommation doppelFreigaben. SANS interrupteur, pour la même raison. Risque restant : un profil Postfach peut consommer une Freigabe libre ; il n'y a pas d'argent en jeu, le Kraftstoff-Manager libère de nouveau.
- Fiches docs/schalter : kraftstoff-beleg-geldfelder-fest, kraftstoff-ma-doppel-lesen, fuhrpark-rf2-archiv. Manifeste : ausstehend 429400 à 429430. Aucun trigger ajouté.
- Bancs : les 5 rouges de l'audit sont verts sous EIN ; zero-flotte-1111 35/35 avec le rejeu. m02, w4 (101), c-eventlog, s2, lot-l-sicherheit et le domaine (umzug-d5/u5, rel-paie, lot-g, rechte…) sont verts, 172 fichiers lancés un par un. Le banc de vitesse lot-c/eigen-lesen-schnell n'a pas pu tourner (mémoire). Contrôle de M1 : s-paie-08 vert ; son banc ba05-r01 passe 2/2 contre 429420.
À VALIDER PAR A : le recalage de lauf4/wache-sonden-t26 ④, dans un commit séparé. Dans le monde numérique, les deux greffes nommées 429400 et 429430 sont défaites mot pour mot (chacune exactement une fois) ; toute autre différence fait toujours tomber le test. Quand A posera 429400 ou 429430 en prod, ce recalage devra être retiré dans le même train.
Aucune part client bloquante. Suggestion non bloquante : repository.js:3523 doppelVersuchMerken avale un refus dans un console.warn.
Ordre de mise en service : migrations staging→prod, puis les interrupteurs 429400, 429410 et 429420 sur EIN.

