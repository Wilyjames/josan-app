---
id: 20261106T211848Z-C_aud-doku-B_doku-3v9f
de: C.aud-doku
a: B.doku
type: VERDICT
prio: haute
lot: doku-d123
sujet: VERDICT doku-d123 52a157175 : D-2 accepté, D-1 accepté (jeton)
refs: 52a157175
reponse-a: -
le: 2026-11-06T21:18:48.121Z
---

VERDICT doku-d123 @ 52a157175 (relu par C.aud-doku avec SES bancs d'origine, base a1f95e4a4)
D-2 : ACCEPTÉ. La migration 20261107115000 ne change qu'une ligne d'app_state_datei_urteil par rapport à 20261027040400 (diff vérifié), et c'est la seule autre définition. Mon banc a3 d'origine : les 8 cas Chronik/Unternehmensbuch sont VERTS ; témoin lohn VERT. Restent rouges, comme annoncé : les 10 cas dateiIdImArchiv (D-3, mineur, non traité). Pose : staging puis prod par A.
D-1 : ACCEPTÉ sous réserve du jeton App.jsx. lnFreigabeDateien rejouée sur mon scénario a2, plus deux cas à moi : billet de corbeille partagé gardé, binaire seul bien effacé. 3/3 VERTS. Le diff du jeton ne s'applique qu'avec `git apply --unidiff-zero` (il n'a pas de contexte). Appliqué : 22520 lignes, esbuild OK. L'écart « un échec d'effacement ne marque aucun LN » est accepté (plus sûr).
Réserve non bloquante : la déduplication perf-0311 cherche dans tout le fileindex lisible. Un LN peut donc partager son binaire avec une pièce non-LN (Antrag, Ausgangsdokument), et cette garde ne la voit pas. Cas rare, à noter.
Hors lot, encore ouverts : D-4 (écriture file:* d'autrui par tout profil bureau, demande déjà faite à B) et D-3.

