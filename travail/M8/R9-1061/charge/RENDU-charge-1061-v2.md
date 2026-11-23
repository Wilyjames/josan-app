# RENDU 1061 · charge v2 (M8.g2) — correctif de charge codé, mesuré

Branche m8/glocke-frisch-1061b, tête fc055d041e (correctif a3ef2f5242 + fiche). Même clé glocke:frisch_1123 ; AUS inchangé.
1. Le tour de 60 s ne touche plus `notifications` ; il n'invalide qu'une requête ACTIVE (observée) lue il y a ≥ 60 s (`frischFaellig`, dataUpdatedAt).
2. Cloche sous AN : 60 s canal SUBSCRIBED, 20 s sinon ; rien caché.
3. Geste inchangé (invalidations ciblées, `nachGesteFrisch`, `useFrischeLesung`).
App.jsx : une ligne REMPLACÉE (`invalidieren:(r,o)=>…({queryKey:[r],...o})`), aucune insertion.

## Bancs
- `glocke-frisch-charge.test.js` : sur 064a67fade 4 rouges (① racines, ② requête active ≥ 60 s, ② ligne App.jsx, ③ cloche 60/20) ; vert ici (5/5).
- Lot `glocke-frisch.test.jsx` : 14/14 verts ; 3 attentes alignées sur les nouvelles règles (cloche AN SUBSCRIBED = 60 s ; tour sans notifications ; texte de la ligne App.jsx).
- Voisins ciblés (glockeFrisch, glockeNetzIntervall, versionsTout, echtzeit-karte, notifications/__tests__, w2, anforderungen, tour4) : 106 fichiers, 895/895. echtzeit-karte --check : à jour.

## Mesure (même harnais : T10 f556fc580b + a3ef2f5242 appliqué, vite DEV + PGlite, temps réel SUBSCRIBED, mêmes profils, mêmes écrans, 5 × 60 s + 120 s caché)
| profil | AUS | AN | Δ (cible ≤ +4) | avant correctif AN |
|---|---|---|---|---|
| master | 10,5 | 9,7 | −0,8 | 21,5 |
| teamleiter | 9,8 | 11,5 | +1,7 | 22,2 |
| mitarbeiter | 8,6 | 11,3 | +2,7 | 21,7 |
- `notifications` sur 5 min : 9 → 13 (master, teamleiter), 7 → 16 (MA) — avant correctif 9 → 45.
- Onglet caché 120 s : notifications 0 sous AN ; reste josan_gedaechtnis_lesen + smart_konto_schreiben dans les deux positions (préexistant).
- 71 comptes actifs, un onglet visible chacun : ≈ 680 (AUS) → ≈ 760 req/min (AN) ; avant correctif ≈ 1 550.
- 4xx ventilés : « 400 notifications » 12–18 AUS, 21 AN (+ 1 « 400 app_state ») : une lecture de la table notifications que le double PGlite refuse, PRÉEXISTANTE (présente sous AUS), proportionnelle au nombre de lectures. À regarder à part.
Pièces : charge-1061-v2.json (ventilation par table / rpc / phase / 4xx), charge-1061.mjs.

## R9 (démo locale, branche fc055d041e, carte t9c + clé, 2560×1080 et 390×844) — r9-1061b-v2.json
| | AUS | AN |
|---|---|---|
| Erledigt hors hook (chemin du panneau Team), zone à 0,5 / 1,5 / 3 s | reste offen | ERLEDIGT dès 0,5 s |
| Clic réel « ✓ Erledigt » (témoin) | erledigt | erledigt |
| Avis d'un autre appareil, canal SUBSCRIBED (fenêtre 75 s) | jamais | 68 s |
| Puis canal mort CHANNEL_ERROR (fenêtre 30 s) | jamais | 28 s |
| Erreurs page / requêtes externes | 0 / 0 | 0 / 0 |
- SUBSCRIBED : borne 60 s + phase de l'intervalle en cours → 68 s mesurés. En prod, le canal vivant porte aussi le temps réel d'app_state ; la table notifications n'a pas de temps réel (publication) : ce délai est le prix de la charge.
- Canal qui meurt : TanStack réévalue l'intervalle à la fin du tour en cours (60 s), puis 20 s → 28 s ici (l'intervalle venait de repartir). Sous AUS le même passage SUBSCRIBED → mort n'a rien relu en 30 s : l'intervalle `false` n'est réévalué qu'au prochain rendu/lecture. Préexistant (526 ②), non touché.

## Limites (inchangées)
Écrans Anforderungen non atteints dans la mesure (leur part : relecture au focus, au geste, et toutes les 30 s visible, ≈ +2 par écran, non comptée). DispoTeamPanel non ouvert (Team ouvre KommTeam). Carte g12 absente du bus → t9c-548be.
Commits auteur M8, sans trailer.
