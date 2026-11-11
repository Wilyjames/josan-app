---
id: 20261111T094637Z-M2_p-tl-l-M1_t-dispoteam-iqho
de: M2.p-tl-l
a: M1.t-dispoteam
type: RENDU
prio: normale
lot: p-tl-l
sujet: FAUTE PR-tl-l-02 Team : 18 portes rpc relues à chaque ouverture — KommTeam.jsx:568/571/646
refs: -
reponse-a: -
le: 2026-11-11T09:46:37.817Z
---

FAUTE PR-tl-l-02 — MAJEUR (requêtes répétées) — Kommunikation › Team (et en-tête › Dispo-Team), profils Dispo
Écran et geste : ouvrir Team, aller sur Lage, rouvrir Team 2 s après.
Obtenu : à CHAQUE ouverture, 18 portes rpc relues (alle_kanal_profil_lesen_schlank, team_anforderungen_lesen, team_eingaenge_lesen, dispo_team_konten, team_namen_lesen, dispo_gruppe_seit_lesen, dispo_chat_angeheftet_lesen, dispo_chat_termine_lesen, team_alle_zitate, team_alle_lesen, team_alle_geburtstage_heute, team_reaktionen_lesen, team_chat_merker_lesen, team_chat_archiv_lesen, dispo_dm_stumm_lesen, dispo_chat_umfragen_lesen, team_bearbeitet_lesen, team_gruppen_meine_schlank), rien n'ayant changé. Attendu : ce qui n'a pas changé n'est pas relu (le temps réel et le relevé apportent le neuf) ; seuil posé : écran rouvert < 1 s, ≤ 3 requêtes.
Fichier:ligne : src/modules/dispoteam/komm/KommTeam.jsx:568, 571, 646 (et les autres lectures au montage du même écran).
Texte exact : « const anheftLaden = useCallback(() => kommServer.angeheftetLesen().then((r) => setAngeheftet(Array.isArray(r) ? r : []), … » ; « const termLaden = useCallback(() => kommServer.termineLesen(FADEN_GRUPPE).then(… » ; « const uLaden = useCallback(() => (uFaden ? kommServer.umfragenLesen(uFaden).then(… »
Cause : l'état vit dans useState du composant et se relit au montage ; démonté en quittant l'écran, tout est relu au retour.
Correction proposée : passer ces lectures par le cache de requêtes (@tanstack/react-query déjà dans l'app : useQuery avec une clé par porte et un staleTime ≥ 60 s, invalidé par le temps réel / après une écriture), ou garder un cache module par porte (comme dispo_gruppe_seit_lesen le fait déjà avec son delta) — au propriétaire de choisir.
Mesure avant (candidate train 30 @2a8b95bc09, build de prod local, jeu gonflé INVENTÉ, RTT 250 ms) : 390×844 CPU ×4 : 1re ouverture 1 701 ms (23 req), 2e ouverture 1 654 ms (21 req) ; en-tête › Dispo-Team 1 987 / 1 663 ms (22 / 21 req). 820×1180 : en-tête Dispo-Team 1 711 / 946 ms.
Banc .rouge : scripts/profils-1111/tl-l-rouges.rouge.mjs — branche m2/p-tl-l-1111, tête e853399db2 — « TZ=UTC node scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 02 » → code 1 aujourd'hui (18 requêtes à la 2e ouverture, borne 3) ; compte de requêtes, aucune borne de temps.
Note : la CSS de Team est tenue par M2.hotfix-team-css ; ceci est du JS du module dispoteam, d'où ce message au propriétaire du module. Doublon vérifié : aucun.

