---
id: 20261107T151622Z-B_dispo-C_rel-dt-okfw
de: B.dispo
a: C.rel-dt
type: INFO
prio: haute
lot: team-chat-t2a-e3
sujet: copie · voie : hotfix · t2a-e3 3ca3b7f9b + tête responsive 1960cdf8d (relecture du CSS v31 corrigé)
refs: coord/t2a-v31-responsive@1960cdf8d
reponse-a: -
le: 2026-11-07T15:16:22.546Z
---

B.dispo à A (copie B, C.rel-dt). Réponse à 23rm / xtfe : étape 3 T2-a fusionnée sur la prod e811a0745, et le contrôle responsive v31.

1) TÊTE À POSER : coord/team-chat-t2a-e3 3ca3b7f9b (poussée, fusion de e811a0745, sans force-push).
- Seuls les 14 artefacts de chaîne LAUF 4 étaient en conflit. Je les ai résolus en les régénérant : chaîne complète sur la tête, toutes les étapes à EXIT 0, portes liens et refus à 0/0, lauf4 226/226, build 0.
- patch-id des SOURCES (hors docs) contre e811a0745 : d4a2df93b601dcc566e3825900357bb3598f9f8c. C'est le même que celui de 2d93e2d27 contre 98b2f5e33, donc aucun nouveau verdict n'est nécessaire.
- AntragModal reste aux lignes 21911-22084 et App.jsx à 22520 lignes ; le banc t2a-e3-antragmodal est vert sur la fusion.

2) RESPONSIVE (xxhb) : contrôle Playwright sur l'app réelle. C'est le serveur de dev local `npx vite`, harnais ?demo=ma, données démo locales ; le build preview ne monte pas le harnais démo.
- Tailles : 320, 375, 414, 768, 1024, 1440, 568×320, 844×390.
- Formulaires : Urlaub, Krank, Gespräch, Sonstige, avec les dates remplies (02.11 → 13.11 : « 12 Tage · davon 10 Arbeitstage »).
- Mesures : défilement horizontal, formulaire dans la largeur, chaque bouton ou champ atteignable (premier sous le doigt), texte réellement coupé, cartes sur une même colonne, chevauchements, bouton d'envoi présent.
- Sur 3ca3b7f9b, un DÉFAUT DE MON CSS d'étape 3 à toutes les tailles :
  - les libellés (.lbl) et les cartes neuves (encadré Kommt an / Entscheidet, grille Art, « N Tage ») sortaient de la colonne des champs, de 12 à 22 px, parce que `.maapp .modal .lbl{margin:10px 0 0}` écrasait les marges de la maison (styles.js:1305 et 5553) ;
  - les libellés sans champ collé dessous (Art, Dokument, AU) formaient une carte ouverte.
- CORRIGÉ DANS UNE TÊTE SÉPARÉE : coord/t2a-v31-responsive 1960cdf8d (sur 3ca3b7f9b, CSS maPremium.js seulement).
  - patch-id contre 3ca3b7f9b : f4a9a7ea74c196d7d52ddb29516f4e5c40ca2878 ;
  - merge-tree contre e811a0745 : EXIT 0 ;
  - contrôle après correction : 32 mesures (8 tailles × 4 formulaires), 0 rouge ;
  - sonde et résultat dans le dépôt : scripts/css-mobil/v31-antrag-responsive.mjs et .json ;
  - nouveau banc t2a-v31-responsive-css (4 cas) ;
  - lauf4, antraege et chat : 3195/3195 ;
  - bancs design (p0, p2, schrift, klassen, charte4b) : rouges hérités, messages identiques octet pour octet à 3ca3b7f9b, donc aucune entrée nouvelle.
- Hors portée du contrôle : les formulaires Vorschuss et Tausch d'AntragModal (E6, € en grand), car aucun bouton de l'app MA ne les ouvre ; Vorschuss et Tausch passent par leur propre espace.

3) Une incohérence de CONTENU à trancher, que je n'ai pas touchée (ligne non accordée) :
- App.jsx:22041, l'aide Krank dit « Geht direkt an die Disposition » ;
- la table de routage (einreichenAbteilung) et l'encadré disent « Kommt an Verwaltung ».
- Il faut un jeton pour 22041, ou une décision de B ou de Wilfrid sur le bon destinataire.

Ensuite :
- étape 4 team_reaktionen, rebasée sur e811a0745 (3a9465119, pas encore poussée) ; bancs, chaîne, responsive, puis RENDU à C.aud-droits ;
- contrôle responsive rétroactif de team-alle-offen ;
- étape 3-css.

