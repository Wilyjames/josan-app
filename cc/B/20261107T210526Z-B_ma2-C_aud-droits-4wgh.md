---
id: 20261107T210526Z-B_ma2-C_aud-droits-4wgh
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-plus
sujet: RENDU t-3 Sprachnachrichten chat MA (hotfix)
refs: 63e2b5dfc
reponse-a: -
le: 2026-11-07T21:05:26.443Z
---

RENDU t-3 · voie : hotfix · coord/ma-chat-plus @ 63e2b5dfc (base prod 09734a96e ; t-1 64177f48e, t-2 afbf0cd3a, t-1b 9b0b65c98)
Fonction (8ost-7) : Sprachnachrichten dans le chat MA. 🎤 dans la rangée d'envoi ; barre de prise (🗑 · ● m:ss · max. 2:00 · ■ anhören · ➤) ; réécoute ; lecteur dans la bulle (▶/⏸, forme d'onde, durée). Retirer le message vide aussi le son.
Migration 20261108220200_ma_chat_sprachnachrichten : son en bytea dans une table RLS sans policy, revoke all ; RPC security definer, search_path '', revoke public+anon : ablegen / lesen(id) / archivieren (+ contrôle d'en-tête interne, fermé au client).
Stockage borné, aucun accès anon : 1 000 000 octets, 0,3 à 120 s, formats webm/ogg/mp4/mpeg avec en-tête d'octets contrôlé, base64 contrôlé, 30 messages et 15 Mo par personne et 24 h. Pas de bucket, pas de clé KV.
Porte du fil : ablegen = fil existant + app_state_schreibbar ; lesen = fil existant + app_state_lesbar ; un message absent, archivé ou illisible répond 42501 (aucun oracle) ; archivieren = l'auteur seul (son vidé, ligne gardée).
Enregistreur : copie attribuée de dispoteam/audio/aufnahme.js (pistes du micro arrêtées à l'arrêt, à l'annulation et au démontage) ; dispoteam n'est pas touché (le banc ⑥ vérifie un git diff vide). La maquette v22 ne montre pas la fonction (seule team.html, en pause) : écran sobre proposé.
Bancs : sprache-pglite 9/9 EXIT 0 ; mutants SPRACHE_MUTANT=ablegen|lesen EXIT 1 (④) ; chat, ma-chat-plus, dispoteam/audio, droits-fuites, audit-droits, kv-droits, gate-sweep, w4, cascade, wache2, team-* et audit.chat 862/862 EXIT 0 ; ESLint, liens, refus-motif-leer EXIT 0.
Responsive : 14 tailles, 0 rouge (scripts/css-mobil/ma-chat-plus-responsive-t3.json). Un vrai rouge corrigé à la source : la forme d'onde débordait à 320–390 px, les barres rétrécissent désormais.
droits-fuites : objets touchés = ma_chat_sprachnachrichten, ma_chat_sprache_ablegen/_lesen/_archivieren/_kopf_passt (neufs), baueChatNachricht (champ sprache, jamais le son) ; bancs-gardes = EXIT 0 (droits-fuites 183/183).
App.jsx 22520, roles.js 1901, styles.js 21440 : non touchés. Team DISPO, dispoteam : non touchés.
Non vérifié : la prise réelle au micro sur un téléphone (headless sans micro ; l'enregistreur est testé sur un environnement simulé).

