# RENDU M2.nav37 · banc rendu vorwarnen @37304999b1 (passe 98)

Banc : src/__tests__/rendu-vorwarnung/vorwarnung-rendu-browser.test.js, piège v2 @497c453ffc, headless-shell.
Passe complète : 14/25. Rejeu seul : 14/25, mêmes rouges. Tentatives sortantes : 0 (les deux).

Cause unique : le MONDE n'est pas posé. Pour les 4 passes (aus, ein, ohneMorgen, ohne) :
  tabelle = { ok:false, code:"erst_lesen", kaesten:[] }.
  Le pilote vorwarnung-rendu.mjs:80 appelle plan_woche_schreiben(TAG, woche, null) : p_gelesen = null
  sur une semaine déjà là → refus CAS « erst_lesen » (comportement voulu de l'app, cf. wortlaut-532 ⑤).
  Donc pas de cinq personnes à 13 h → aucune ligne ArbZG dans « Heute zuerst ».

Rouges (11) : « la semaine est écrite… » + pour chaque passe EIN/ohne : « 1 seule ligne ArbZG » (0 au lieu de 1),
« dessin des autres lignes » (null.punkt), « même hauteur » (null.hoehe), « texte non coupé » (null).
Verts (14) : le reste (Assistent, Befehl-Entwurf, page AUS…).

Capture ein-390-heute-zuerst.png : NON produite (pas de ligne). Captures présentes : aus-390-seite, ein-390-assistent,
ein-390-befehl-entwurf (travail/M2.nav37/vorw/), JSON vorw-ergebnis.json.
À corriger dans le pilote (lire la semaine puis écrire avec l'empreinte, ou monde vide). Pas un défaut d'app vu ici. Je ne touche rien.
