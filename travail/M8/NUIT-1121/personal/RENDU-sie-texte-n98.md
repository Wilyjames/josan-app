RENDU n°256 (2026-11-21T11:45Z) — les 4 phrases du n°98 au vouvoiement. Textes seuls, SANS clé (M6 b6aj). M3 relit.
- n°98 PAS EN PROD : 621393fd8e n'est pas ancêtre de 726322de76 (base commune 7bb3913653, train N2). Branche faite sur 621393fd8e comme prévu.
- branche m8/nuit-sie-texte-n98-1121 · tête 787766da52 · arbre 638e3f0eb4 · base 621393fd8e · 2 commits (banc rouge, correctif), auteur M8.
- fichiers : bestaetigung/kollisionGehalten.js 5+/5− (l.57 commentaire, l.59-62 les 4 constantes, en place) ; les 4 bancs du n°98 (m8-nuit-1121/antwort-fehlertexte, kollision-gehalten, -pglite, -woche) : attendus mis au vouvoiement, 11+/11− ; NEUF nuit-1121-personal/sie-texte-n256.test.js (32). n+ 48 / n− 16.
- textes (allumés dès la pose, aucune clé) :
  « Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen. »
  « Ihre Antwort wurde nicht übernommen, weil Ihr Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen. »
  « Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen. »
  « Ihre Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten. »
- ROUGE AVANT : vitest run nuit-1121-personal/n256-sie-texte-n98 (nom du 1er commit) → 1 ; « expected 'Deine Antwort wurde nicht übernommen,…' to be 'Ihre Antwort wurde nicht übernommen, …' » (2 rouges / 1 vert).
- VERT APRÈS : sie-texte-n256 → 0 (3) : les 4 textes mot pour mot, aucun du/dir/dein…, mêmes erreurs reconnues, « Failed to fetch » garde son texte. Banc renommé (sans n<NNN> en tête) : sur cette base, heritage ⑤ exige une ligne d'héritage pour tout n<NNN> ≤ max_n ; relevé non touché.
- voisins : bestaetigung ENTIER + m8-nuit-1121 + le banc → 0 (82, 628) ; datencenter + audit-schirm-rendu + palette (coord/uebergabe @33333e3848, ① joué) → 0 (81, 1125). eslint 0. build 0.
- CHAÎNE LAUF 4 : kontrollen 0 (point fixe) ; liens 0 ; --plan 0 ; --tabellen 0 ; --ancres 0 ; profil-tage 0 ; joubar 0 ; ecran/leseplan 0 ; leser-anker --tabelle 0 ; --lots v3 --tabelle 0 ; --lots kontrolle --tabelle 0 ; leser-anker-poser 0. 13 artefacts réécrits (1626+/1377− : base ancienne, artefacts en retard) ; artefacts REMIS, aucun posé.
- HÉRITÉ : src/__tests__/lauf4/liens.test.js ⑧ « la table de jeu ne nomme que des liens du registre… » ROUGE sur 621393fd8e propre (worktree, sans mon changement) ; vert quand la chaîne réécrit les artefacts. lauf4 sur artefacts remis : 1 rouge (celui-là) / 2371 verts / 5 sautés.
- ce que voit le Mitarbeiter : sur la carte du plan, « Ganze Woche bestätigen » et la cloche, le toast d'erreur de la réponse dit « Ihre Antwort … » au lieu de « Deine Antwort … ».
- pas joué : suite entière. Aucune écriture en base.
