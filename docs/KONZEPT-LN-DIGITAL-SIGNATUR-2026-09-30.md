# KONZEPT — Le Leistungsnachweis signé dans l'app (« le LN digital »)

Wortlaut 260 (30.09.2026, 08h44) et 263 (30.09.2026, vers 17h40), docs/ANFORDERUNGEN-WORTLAUT.md. Ce concept dit le chemin complet d'un Leistungsnachweis, de sa préparation à son retour signé, tel qu'il est construit dans le Cockpit. Une partie est en ligne (les zones, la signature côté Dispo), une partie est en cours chez les agents L2 (le manager corrige, envoie, reçoit le retour) et M1 (la Sakra signe depuis son téléphone). Rien ici n'est inventé : chaque pas nomme la porte qui le fait.

## 0. Ce que Wilfrid a dit, mot pour mot

Clause 260 : « Oui, tous » (Checkliste, Kontrolle et LNW ; Einsatzleitung, SA, Lagerist et Sakra signent chacun depuis leur compte, le client sur l'appareil de la Sakra), puis « mais on doit aussi pouvoir signer sur la version papier ».

Clause 263 : « apres le leistungsnachweis soit vorbeireiten dans l application , le Leistungsnachweismanager avant l envoie au Sakra ( ou a qui de droit ) peut le modifier manuellement ou l ajuster selon la realite sur le terrain. une fois que tout est fait selon sa modification il envoie au sakra ou a qui de droit qui peut le recevoir dans son profil ( dans l app) ou via wiassap. . Le Sakra ou ceux qui recoivent le leistungsnachweis doivent pouvoir signer le leistungsnachweis . le bauüberwacher doit pouvoir signer au nr 12 ( quelquen soit le type de LN infrago , FWD ou Fsg). […] Le sakra ne signe que sur le LN de infrago. […] Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et egalement renvoyer par pdf au leistungsnachweis manager... ... c est ici le LN digital..tout les ln ne se feront pas signer digitalement mais c est une alternative qui doit etre possible..parcek tout les bauüberwacher n accepte ps la signature digital »

## 1. Les six pas, et qui fait quoi

1. **Préparer.** L'app prépare le LN depuis le Wochenplan (LN-Vorbereitung, clauses 230, 237, 257) : une feuille par Leistungszeitraum et par Baustelle, le type déduit du Kunde (InfraGO, FWD, FSG), les noms « abgerechnet als » (245), le matériel et son statut par jour (262), la Sakra du jour. Ce qui manque est nommé (« zu ergänzen »), jamais deviné.
2. **Corriger.** Le Leistungsnachweis-Manager ouvre le LN vorbereitet et, AVANT l'envoi, modifie à la main toutes les informations : les champs de tête et chaque cellule de chaque feuille (heures, pause, lettre de fonction, remarque, colonnes matériel), la table du matériel. Chaque correction porte sa couche (« befund ») et son origine (« ln-manager »), et se trace au Verlauf. Un LN dont une zone est déjà signée ne se réécrit pas : une correction fait une version neuve, vierge de signatures (260).
3. **Envoyer.** Le LN conforme part au Sakra ou à qui de droit, par trois chemins qui existent déjà pour tout document : dans l'app (« In der App senden », cloche avec le PDF joint, destinataires proposés = les personnes planifiées, cochables), par WhatsApp (le PDF partagé), et en téléchargement. Le PDF se voit avant de partir (258).
4. **Recevoir et faire signer le client au n° 12.** Celui qui reçoit (le Sakra, ou qui de droit) ouvre le LN dans son profil, dans l'app : depuis sa Sakra-Mappe (section « Dokumente » de sa Schicht du jour, mission M1). Il tend son appareil au Bauüberwacher, qui signe au n° 12 (la zone « auftraggeber », présente sur les trois types de LN) : son nom est tapé, le trait est dessiné au doigt, l'heure est celle du geste, et la signature porte la mention « auf dem Gerät des Sakra » avec le nom du compte de la Sakra à côté. Personne ne signe pour lui.
5. **La Sakra signe elle-même, sur l'InfraGO seulement.** Sur le LN InfraGO, la zone « Sachlich richtig durch SAKRA » (ta capture) se signe depuis le compte de la Sakra planifiée sur ces Schichten (codes 150, 175, 325, 350) ; sur le FWD et le FSG, la Sakra ne signe pas (seuls le client et, en interne, l'Einsatzleitung « firmenintern geprüft » signent). Une fois signée, la ligne « Firma und Name des SAKRA in Blockschrift » du PDF porte « Josan GmbH » et le nom du signataire tel que sa signature le porte ; jamais avant.
6. **Revenir.** Le LN signé se télécharge en PDF et revient par PDF au Leistungsnachweis-Manager : automatiquement quand la dernière zone signable est signée, ou par le geste « Zurück an den Manager » du receveur. Il arrive dans la cloche des comptes qui tiennent le Leistungsnachweis, avec la pièce, et se range dans le Leistungsnachweis-Postfach (clause 266, concept à part).

## 2. Ce qui ne se négocie pas

1. Une signature = une personne connectée, un trait dessiné, une heure prise sur l'appareil, un nom. Sans l'un des quatre, un refus nommé (« ohne Person », « ohne Strich »). Le client signe sous le nom qu'il donne, sur l'appareil tenu par la Sakra, et le compte de la Sakra est nommé à côté.
2. Le droit suit la ZONE, pas un domaine de la matrice : la zone « sakra » = une personne planifiée avec l'un des codes Sakra sur les Schichten du document ; la zone « auftraggeber » = le client, sur l'appareil de cette Sakra ; la zone « vorgesetzter » (FWD/FSG) = un profil Einsatzleitung, Teamleiter ou Geschäftsführung ; les noms en Blockschrift et la ligne de chaque Mitarbeiter restent au papier.
3. Un document signé est figé : ni champ ni cellule ne se réécrit ; une correction fait une version neuve, chaînée à la précédente, sans signature.
4. Le papier reste un chemin entier : la feuille s'imprime (vierge ou à moitié signée), se signe à la main, et la pièce signée se dépose en retour (Rückgabe) ; elle se range au même endroit que le LN digital.
5. Rien n'est fabriqué : ni nom, ni date, ni trait, ni case cochée ; le PDF est mesuré avant d'être écrit et relu après.

## 3. Ce qui est déjà en ligne (e21fc26c, 30.09, 18h09)

1. Les zones et leurs ayants droit sur les trois LN et sur la Kontrolle (lib/lnwVordruck.js, lib/kontrolle.js ; banc wortlaut-260-zonen-lnw-und-kontrolle, 17 cas).
2. La porte pure et la porte d'écriture de la signature (lib/dokument/unterschrift.js, dokumentAblage.unterschreiben), le pad par zone dans l'écran du document, les traits dans le PDF, la version figée, la Rückgabe papier (fenêtre voisine, 260).
3. L'hôte de la Dispo : la Checkliste, la Kontrolle et le LNW rouverts depuis le Schicht-Detail ou l'Akte se signent zone par zone, sous le nom complet du compte connecté.
4. L'envoi dans l'app, WhatsApp, le téléchargement et l'aperçu du PDF pour tout document (248, 251, 258).

## 4. Ce qui est en cours (agents, branches sauvegardées, relance dès que le réseau tient)

1. L2 (263) : la correction manuelle par le manager (porte pure `zelleSetzen`, écran de correction), le n° 12 vérifié sur les six Abbildungen, la Blockschrift après signature, le retour au manager `anManagerZurueck`, les cinq langues, le registre, le Gate Sweep. Ses commits : la couche pure, l'écran de correction, le banc du LN digital.
2. M1 (260/263 ④⑤) : la section « Dokumente » de la Sakra-Mappe (les documents de la Schicht du jour, ceux que CETTE personne peut signer en tête), l'écran MaDokument (ouvrir, voir le PDF, signer, faire signer le client, télécharger, WhatsApp, renvoyer au manager), puis six lignes dans App.jsx par l'intégrateur.

## 5. Ce qui te revient

1. Le n° 12 : si les six Abbildungen ne numérotent pas les cases, l'agent nomme dans son rapport ce que « 12 » désigne sur chaque type avant de changer une zone ; tu tranches.
2. Un mot d'état pour « corrigé, conforme, prêt à partir » entre « Entwurf » et « gesendet » : je propose « bereit » ; sans ton mot, l'app s'en tient aux états existants.
3. Qui est « qui de droit » quand le Sakra manque : aujourd'hui, les personnes planifiées sur les Schichten du LN ; si tu veux un destinataire fixe par Kunde (le Bauüberwacher), c'est un champ des Kunden-Stammdaten à ajouter.
