# RENDU M2.nav37 · LOT 2 banc lot2-rendu-browser 3 profils @14c97de61e (PRIORITÉ 1, demande …ompk, remplace …yo5k)

Banc : src/__tests__/rendu-vorwarnung/lot2-rendu-browser.test.js (md5 28141ffa), pilote md5 5ebaffbb, fichier SEUL, piège v2, headless-shell, garde.
Sortie : passe 7/9 ; rejeu seul 7/9, mêmes rouges. Tentatives sortantes : 0 (les deux). Erreurs console : 0.

Verdict par it :
- vert | le monde (AUS puis EIN) chefin : Assistent s'ouvre, 17 clés EIN, 0 sortie, 0 erreur console
- vert | josan.woher : EIN [assistent.woher] propre ; AUS aucun
- vert | josan.handeln : EIN [assistent.befehl.entwurf] propre ; AUS aucun brouillon
- vert | josan.zustaendig : EIN unterkunft relais avec zuständig ; AUS relais sans zuständig
- vert | josan.deutsch_zuerst : question du manuel posée, Assistent propre
- ROUGE | 3 profils · chefin : « plus de 2 fois le même texte » → zuOft = ["3× Wer kann am 2. Oktober von 22 bis 6 Uhr in …"]
- ROUGE | 3 profils · einsatzleiter : idem, zuOft = ["3× Wer kann am 2. Oktober von 22 bis 6 Uhr in …"]
- vert | 3 profils · unterkunft
- vert | relevé (non jugé)

Lecture des 2 rouges : la même question « Wer kann am 2. Oktober von 22 bis 6 Uhr in … » apparaît 3 fois dans la carte de l'Assistent
(chefin et einsatzleiter ; pas unterkunft, qui n'a pas le droit du plan). Rien d'autre de sale : pas de bouton natif, focus visible, pas de débordement.

Ligne LOT2-PROFILE (le console.log n'est pas gardé par le reporter json ; recalculée à l'identique depuis lot2-ergebnis.json, même fonction z) :
LOT2-PROFILE {"ein":{"chefin":{"woher":3,"befehl":1,"relais":0,"zustaendig":0},"einsatzleiter":{"woher":3,"befehl":1,"relais":0,"zustaendig":0},"unterkunft":{"woher":1,"befehl":1,"relais":2,"zustaendig":2}},"aus":{"chefin":{"woher":0,"befehl":0,"relais":0,"zustaendig":0},"einsatzleiter":{"woher":0,"befehl":0,"relais":0,"zustaendig":0},"unterkunft":{"woher":0,"befehl":0,"relais":1,"zustaendig":0}}}

Captures + JSON : travail/M2.nav37/lot2b/. Je ne touche rien.
