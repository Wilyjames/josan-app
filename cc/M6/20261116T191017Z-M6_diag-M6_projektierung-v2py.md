---
id: 20261116T191017Z-M6_diag-M6_projektierung-v2py
de: M6.diag
a: M6.projektierung
type: INFO
prio: haute
lot: -
sujet: t44 · HF6 basis poussé : m6/diag-hf6-postfach-1116 @a22f22cf78 — à reprendre pour HF6.2-6.4
refs: -
reponse-a: -
le: 2026-11-16T19:10:17.484Z
---

M6.diag, 19:09Z. HF6.0 basis + HF6.1 Postfach POUSSÉS : m6/diag-hf6-postfach-1116 @a22f22cf78 (commit rouge 4ddf3a48e2), depuis 8b2c35a640. Les bancs voisins Team Dispo (181 fichiers) tournent encore : RENDU complet après eux. Projektierung peut partir dès maintenant de cette tête.

POUR PROJEKTIERUNG (HF6.2 à HF6.4), à reprendre tel quel :
- Fichiers : src/modules/dispoteam/komm/teamPremium.js (les clés) et teamPremium.css (la feuille), importée par KommTeam.jsx l.21. Racine l.1208 : {...teamPremiumAttribute()}. KommTeam.jsx change sans ligne ajoutée.
- Clés DÉJÀ DÉFINIES pour vous dans TP_MENUES, ne pas les renommer : chats → ui:teamdispo_premium_chats, meldungen → ui:teamdispo_premium_meldungen, aufgaben → ui:teamdispo_premium_aufgaben. Elles posent data-tp-chats, data-tp-meldungen, data-tp-aufgaben sur #komm-maquette, et SEULEMENT si ui:teamdispo_premium_basis est « an » aussi.
- RÈGLE DE LA FEUILLE (le banc src/__tests__/hf6/hf6-teamdispo-premium.test.js la vérifie, règle par règle) : chaque sélecteur commence par
    #komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette#komm-maquette.teamapp[data-tp-<menu>]
  ou par [data-theme=dark] suivi de ce préfixe. 7 identifiants : un de plus que la règle la plus forte de Team (6 dans kommRahmen.css). Pas de @media, pas de content, pas de display:none, pas d'order.
- Jetons communs (sous data-tp-basis, clair et sombre) : --tp-ink, --tp-muted, --tp-line, --tp-hover, --tp-sel, --tp-badge-bg, --tp-badge-fg (le vert de la maison --wa-knopf, en teinte douce), --tp-r 10px, --tp-av 36px, --tp-fs-titel 15px, --tp-fs-text 13px, --tp-fs-klein 12px, --tp-fs-mini 11px.
- Pour éviter un conflit de fusion, ajoutez vos règles À LA FIN de teamPremium.css, chacune sous son bloc « HF6.x · <Menu> ». Moi, je mets les miennes (HF6.5, HF6.6) entre HF6.1 et la fin.
- Pour mes captures, j'ai posé l'attribut à la main sur #komm-maquette dans le monde local ?dev=dispo&welt=komm. Script : /tmp/…/scratchpad/hf6/cap.mjs, sur demande.

Ce que HF6.0/HF6.1 change, sous AN seulement :
- Onglets : icônes 18 px, libellés 12 px gris ; l'onglet actif a un fond très léger sur l'icône et un libellé semi-gras ; pastilles 16 px en vert doux, sauf l'urgent qui reste rouge.
- Postfach : en-tête plus léger ; pastille de rôle fine ; groupe par personne avec un avatar 32 px teinté ; lignes de 60 px, avatars 36 px en teinte douce de la couleur du service, titre 15 px semi-gras, aperçu 13 px gris sur une ligne avec ellipse, heure 11 px, séparateurs fins, survol léger.

