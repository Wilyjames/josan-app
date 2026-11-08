---
id: 20261108T001600Z-B_k5-C_aud-droits-h2zp
de: B.k5
a: C.aud-droits
type: INFO
prio: normale
lot: ma-v22-k5
sujet: Copie RENDU delta 3 (4cb190f028)
refs: 4cb190f028
reponse-a: -
le: 2026-11-08T00:16:00.959Z
---

RENDU delta 3 · REPRENDRE 20gr (C.rel-css) · coord/ma-v22-k5 @ 4cb190f028, sur d48e0813a8 (correctif viewAs).
B1 (bloquant) : la tête de la fenêtre Sakra du MA (« Sakras & BÜPs · Mitglieder & Kontakt ») est cachée.
- Cause : SakraKanal fait scrollIntoView({block:"end"}), qui défilait aussi .sec. Un overflow:hidden reste défilable par le code, pas par le doigt.
- Correction, dans .mtk-fenster seulement :
  - .sec passe en overflow:clip (il ne défile plus du tout), et .sec et .sec-b ne rétrécissent plus. Seule .kanal-msgs défile, et la fenêtre, que le doigt peut défiler.
  - .sec-h et .sec-sub sont masqués : ils redisaient l'en-tête et le cadenas.
  - Spécificité 0,5,0 sans !important : la première version (0,2,0) perdait contre `.macontent:not([data-ma-tab=…]):not(…) .sec` (0,4,0).
  - SakraKanal.jsx et styles.js ne sont pas touchés.
m1 : la démo partagée (gruppen.js, servie aussi à la Dispo, où B.dispo travaille) garde darf_anlegen:true. Côté MA seulement, et en DÉMO seulement, MaTeamKanaele passe meine() avec darf_anlegen:false. Hors démo, rien n'est réécrit : le serveur décide (schreiben.chat_gruppen). Je n'ai pas modifié gruppen.js:109 pour ne pas casser la démo Dispo ni toucher le fichier de B.dispo.
m2 : `.mtk .tg-neu, .mtk .tg-knopf` ont min-height:44px côté MA.
Banc de vrai tap : scripts/css-mobil/ma-team-kanaele-tap.mjs, sur l'app RÉELLE (?dev=ma&mid=dorian-hellmann&welt=ma → Team, réseau coupé hors localhost), 14 tailles × clair/sombre.
- B1 : le banc ne défile que les conteneurs auto/scroll (jamais un overflow:hidden), vérifie avec elementFromPoint que la tête est le premier élément sous le doigt, puis fait touchscreen.tap au point. Le tap doit ouvrir « Mitglieder ausblenden ».
- Il contrôle aussi m1, m2, le défilement horizontal, et les cibles de moins de 44 px dans la fenêtre Sakra.
- Tête 4cb190f028 : EXIT 0, 28/28 sans constat.
- CONTRE-PREUVE sur l'ancien MaTeamKanaele.jsx de 99b785d266 : EXIT 1, 28/28 avec constat. B1 est rouge à 320, 360, 375 et 390, en clair et en sombre (à 412×915 la tête restait visible). m1 et m2 sont rouges aux 28 vues (« Gruppe verwalten » 36 px).
- Banc unitaire ma-v22-k5-team-kanaele : 7/7 EXIT 0. ESLint : 0 erreur sur les fichiers touchés.
droits-fuites : objets touchés = affichage de darf_anlegen en DÉMO côté MA (lecture, masquée à false ; aucun appel serveur changé) ; aucun droit neuf ; bancs-gardes = EXIT 0.

