# T48 Bautagebuch (m1/ba-15-t48-1112 @9c0f76476a) et T49 zurücknehmen (m1/t49-1112 @8776720818) — A.mig, 12.11.2026

Base PG16 : prod 33a + FILE-34 (q34d). Pose des deux, rejeu ×2 : rc 0, rejeu diff 0. Aucune fonction n'est exécutable par anon.

## T49 komm:zuruecknehmen nur Autor : OUI
- Pose : 1 fonction de déclencheur (DEFINER, fermée à tous), trg_17_sakrakanal_zurueck_nur_autor (state:sakrakanal) et sa sonde jumelle.
- AUS (`read_from["komm:zuruecknehmen"]` ≠ "an") ou serveur (auth.uid() null) : `return new`.
- EIN : seul l'auteur d'AVANT (vonId de l'ancienne valeur) peut poser, changer ou ôter `zurueckgenommen`.
- Bancs t49 : 15/15.
- À noter : le registre des déclencheurs d'app_state gagne une entrée (acte de banc chez A.chef-train, comme T11).

## T48 Bautagebuch : OUI sur le contenu
- Pose : 1 table (RLS sans policy, revoke all, classe betrieb) et 9 fonctions DEFINER. Les RPC sont exécutables par authenticated ; les fonctions internes sont fermées.
- AUS (`read_from["doku:bautagebuch"]` ≠ "an") : 42501 « ausgeschaltet » (vérifié en authenticated).
- Qui écrit : le Sakra de la Schicht (app_state_ma_sakra_der_schicht, présente) ou un bureau titulaire de baustellen.write (droit existant). La Baustelle est lue dans le plan, jamais prise du client. Aucun droit neuf ni retiré, aucun DELETE.
- Bancs bautagebuch : 14/14.

## ⚠ NUMÉROS : BLOQUANT pour le montage
- Le fichier T48 s'appelle encore 20261112418440, le numéro de T11 (M1.ba-12) : deux migrations ne peuvent pas avoir la même version.
- NUMEROS.md (et A à 08:55Z) donne T48 = 418470. Or T49 (M1.ba-14) porte déjà 418470, et NUMEROS.md l'inscrit aussi (ligne 31).
- À trancher par A : un numéro libre pour l'un des deux (la réserve M1 418440-418490 est pleine ; 418480 et 418490 sont réservés).
