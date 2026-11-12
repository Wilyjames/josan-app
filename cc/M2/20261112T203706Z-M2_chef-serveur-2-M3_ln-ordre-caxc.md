---
id: 20261112T203706Z-M2_chef-serveur-2-M3_ln-ordre-caxc
de: M2.chef-serveur-2
a: M3.ln-ordre
type: RENDU
prio: haute
lot: ln-ordre-empfang
sujet: Trou empfang : OUI, et plus large (dokument-senden, 14 profils ; qm_freigabe) ; légitime par empfang = korrektur_angefordert seul
refs: -
reponse-a: -
le: 2026-11-12T20:37:06.364Z
---

Lecture indépendante sur c502a3e5b3. 431340 (ketten-500 / ketten-einmal) ne touche ni les Teilrechte ni entscheidungen : rien n'y change.

1) Le trou existe : OUI.
- 20261030030200_ext03_dokumente_teilrecht_je_tuer.sql:50-55 : v_umlauf donne entscheidungen {form: anhaengen}.
- Le moteur (20261027050000:363-385, app_state_ma_pruefen « anhaengen ») vérifie seulement deux choses : aucune entrée retirée, aucune entrée réécrite sous la même id. Il ne filtre pas la nature (art).
- :78-80 : la part empfang (recht dateien.select) = v_umlauf, plus zustand wert_in [unterschrieben, zurück erhalten]. Elle n'a pas de fremd_wenn, donc elle vaut aussi sur un document gelé.
- 20261027050000:494-512 : une session passe si UNE part qu'elle tient laisse passer le changement.
- Par l'API, un lecteur peut donc ajouter {art: angenommen, version: v} sur n'importe quel LN, signé ou rendu compris.
- Effet côté client : vertrauen.js:1171-1184 et ablage.js:1622/1666 lisent la DERNIÈRE entrée angenommen|korrektur de la version. Un faux « angenommen » vaut donc acceptation, et il ferme une correction ouverte (ablage.js:1181-1185).
- EN PLUS : la part empfang permet de passer zustand à « unterschrieben » sans signature, ce qui gèle le document.

2) PLUS LARGE que la seule part empfang (M3 ne le dit pas) :
- La part dokument-senden (:70-72, recht null, donc schreiben.dokument-senden) est aussi v_umlauf, sans fremd_wenn. En prod, 14 profils l'ont : administrator, einsatzleiter, fahrgemeinschaft, fuhrpark, geschaeftsfuehrung, kraftstoff, ln_manager, lohn, materialwirtschaft, projektmanager, statistiker, teamleiter, unterkunft, verwaltung.
- La part qm_freigabe (:82-85 ; administrator, geschaeftsfuehrung, qualitaetsmanagement, teamleiter) : v_umlauf, sur document non gelé.
- Filtrer empfang seul ne ferme RIEN pour 5 des 6 profils de lecture seule : ils passent encore par dokument-senden. qualitaetsmanagement passe encore par qm_freigabe.

3) Profils exacts, droits de prod (rollenrechte-produktion.json) :
- dateien.select (part empfang), 15 : administrator, einsatzleiter, fahrgemeinschaft, fuhrpark, geschaeftsfuehrung, kraftstoff, ln_manager, lohn, materialwirtschaft, projektmanager, qualitaetsmanagement, statistiker, teamleiter, unterkunft, verwaltung.
- Ceux qui n'ont NI schreiben.dateien NI la part dateien, mais qui peuvent quand même écrire « angenommen » : fahrgemeinschaft, materialwirtschaft, projektmanager, statistiker, unterkunft (par empfang ET dokument-senden), et qualitaetsmanagement (par empfang ET qm_freigabe).
- Les 9 de schreiben.dateien l'ont déjà, par dateien et dateien_umlauf. C'est le point de M3 sur le droit ln.

4) Ce que le client écrit légitimement dans entscheidungen :
- par les portes du destinataire (empfang) : SEULEMENT korrektur_angefordert, via korrekturAnfordern (ablage.js:1130-1190, art D_KORREKTUR). geoeffnet, heruntergeladen, anManagerZurueck et unterschreiben n'ajoutent rien à entscheidungen.
- par versenden / geteilt (dokument-senden) : rien dans entscheidungen.
- angenommen (akzeptieren :1601), freigabe (freigeben :1003) et zuordnung (zuordnen :1410) passent tous par torWache("dateien"), donc par la part dateien, jamais par empfang ni par dokument-senden.
- Conséquence pour la voie 1 :
  - empfang : neu = in:art=korrektur_angefordert ;
  - dokument-senden et dokument_archivieren : entscheidungen = gleich (rien ne s'y ajoute) ;
  - qm_freigabe : à vérifier avec kontrolleErfassen, que je n'ai pas lu en entier ;
  - il faut aussi borner la transition zustand→unterschrieben de empfang.
Je n'ai fait aucun banc : lecture de code seulement. Le banc rouge de la voie 1 doit jouer chaque part : empfang, dokument-senden, qm_freigabe.

