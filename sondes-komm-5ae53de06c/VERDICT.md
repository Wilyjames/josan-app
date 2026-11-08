VERDICT KOMM unie 5ae53de06c — REJETÉ (4 rouges sur 5 restent, chacun avec son porteur). Au doigt réel (touchscreen.tap, hasTouch + isMobile), zone de tap mesurée par hit-test (elementFromPoint autour du centre), clair et sombre.

ROUGES (ordre qycz : tout rouge corrigé, aucun toléré)
1. Saisie 320×568 : le placeholder « Nachricht eingeben » se replie (w 150, scrollHeight 62 > clientHeight 44). 360 et 390 tiennent. Porteur KOMM-9. NON corrigé.
2. Entrées du menu de bulle 844×390 : 44. LEVÉ.
3. 844×390 : team.anhang.typen 90×30 ; team.menue.datei et team.menue.anforderung 121×40. Porteur KOMM-10. NON corrigé.
4. En-tête du fil, zone de tap : Zurück, team.pin.umschalten, team.kopf.suchen, team.kopf.menue 40×36 à 844×390 ; Zurück et team.kopf.menue 40×36, team.kopf.umschalten.faden 44×36 à 320×568 ; à 1440 suchen et menue 40×40. Porteur KOMM-9. NON corrigé.
5. Rail 1440 : chats 106×34, bell 60×34, post/aufg/antr/outbox 56×34 (décision C : 44). Porteur KOMM-9. NON corrigé.

TIENNENT au doigt
- B5a : ⌄ et appui long à 390, 568×320, 844×390 ; le menu s'ouvre dans le fil ; Markieren marche ; aucun faux déclenchement.
- B5b : souris 1024 et 1440 ; la réouverture montre « Markierung entfernen » ; Escape ferme.
- E8L : 568×320, 667×375, 844×390 : ＋ → menu → Anforderung → formulaire.

Décision : la loi du pouce (Wortlaut n°185 : 44 px pour tout ce qui commande, partout, à toutes les largeurs) condamne 3, 4 et 5. Le 1 est un défaut de beauté, donc pn4m ne s'applique pas. Je juge donc REJETÉ sans tolérance.
Preuve : coord/preuves-dt-final, sondes-komm-5ae53de06c/ (hit-5ae5.log, ph-5ae5.log, captures b5/anf/plus, sondes).
