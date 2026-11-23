# RENDU 1061-b (M8.g2) — la cloche et les listes se rafraîchissent sans rechargement

Branche `m8/glocke-frisch-1061b` (base 007d46ec30). Clé NEUVE `glocke:frisch_1123`, AUS (lue `schalterAn(...) === true` sous try/catch). Fiche `docs/schalter/glocke-frisch-1123.md`.
Aucun fichier de 1061-a touché (notifications/repository.js, aufraeumen.js, repositories de module). Pas de migration. Aucun lien ajouté à LIENS-LAUF-4.json.

## Livré (AN ; AUS = chemins d'hier, aucun hook ajouté)
1. Cloche : `glockeNetzIntervall` rend 20 s dès que l'onglet est visible, même `app_state_rt` SUBSCRIBED ; caché : rien. Lecture inchangée (geteilt + inkrementell).
2. Tables : `starteTabellenRealtime` NON allumé — il exige les 11 tables de KARTE dans la publication `supabase_realtime`, retirées par E4 / AUD-BACK-G6-022 (migration 20261105030400). Changement SERVEUR → au propriétaire. À la place : `tabellenFrischTakt` dans App.jsx, à côté du filet de 2 min : toutes les 60 s, onglet visible, invalide `TABELLEN_WURZELN` (seules les requêtes ACTIVES relisent). Coût : ≤ 21 req/min sur l'écran le plus chargé (relevé lenteur-1118 : un tour = 21 requêtes sur Lage) ; 0 caché.
3. Écritures hors hook → `nachGesteFrisch(["koordination"])` juste après l'écriture :
   - DispoTeamPanel.jsx : onErledigt (todoStatus) et aufgabe (todoSpeichern) ;
   - KommTeam.jsx : même paire (onErledigt l.968, onAlsAufgabe) ;
   - ln/abgelehntSchliesst.js : todoStatus « geprueft ».
   Recensés, NON touchés (repositories, périmètre 1061-a / interdit) : ln/managementRepository.js:301, dispoteam/nachrichtenRepository.js:107, lib/ketten/repository.js (todoSpeichern/todoLoeschen). statistik/befunde.js invalide déjà lui-même.
4. Écrans en état local → `useQuery` (`useFrischeLesung`, clé `["frisch","anforderungen",…]`, racine commune) : DispoAnforderungen, MaFuerDich (Für dich + Tausch), MaTodoKarten. Relus après leur geste (le compteur `nachlauf` d'hier invalide la racine), au focus, toutes les 30 s onglet visible. Coût : +2 / +4 / +4 req/min, 0 caché. Autres candidats vus (useState+useEffect, listes avec Erledigt) non migrés : à décider (DatencenterView, LeitstandRueckzahlungen…).
5. Effet de bord généré : `src/lib/echtzeitKarte.js` régénérée par `scripts/echtzeit-karte.mjs` (une ligne : chat:bilanz gagne la racine `frisch`, inerte sous AUS).

## Bancs
- `src/__tests__/m8-glocke-frisch-1061b/glocke-frisch.test.jsx` : 007d (+ le seul module neuf) 6 rouges / 14 ; ici 14/14.
- lauf4 : 251/251 fichiers.
- Voisins (858 fichiers qui importent mes fichiers + notifications/__tests__) : 927/930 fichiers, 9087/9098 → 2 rouges MIENS trouvés et corrigés (tausch-ansicht : ligne lue par regex ; w2-datenschicht : carte générée). Rejoués : 26 fichiers, 224/224.
- Défauts trouvés en route et corrigés : import App.jsx avalé par un commentaire de fin de ligne (ReferenceError au montage, AUS compris) ; useQuery appelé sous AUS (bancs à React miniature) ; ordre des useState (bancs à états injectés).

## R9 local (vite + Chromium, réseau coupé hors 127.0.0.1, démo dispo/Teamleiter, carte g8 1161 clés, clé absente = AUS, + "an")
Pièces : `travail/M8/R9-1061/b/r9-1061b.mjs`, `r9-1061b.json`. Aucune capture.
| | AUS 2560 | AUS 390 | AN 2560 | AN 390 |
|---|---|---|---|---|
| Erledigt hors hook (chemin du panneau Team), TodoEcke ouverte : zone à 0,5/1,5/3 s | offen/offen/offen | offen ×3 | ERLEDIGT dès 0,5 s | ERLEDIGT dès 0,5 s |
| Clic réel « ✓ Erledigt » (hook propriétaire, témoin) | erledigt | erledigt | erledigt | erledigt |
| Avis « d'un autre appareil » (aucun signal), canal SUBSCRIBED : dans la cloche après | jamais (26 s) | jamais | 16 s | 16 s |
| Lectures TanStack / min, visible, sans geste (Lage) | 0 | 0 | 3 (cloche) | 3 |
| Lectures en 40 s, onglet caché | 0 | 0 | 0 | 0 |
| Erreurs page / requêtes externes | 0/0 | 0/0 | 0/0 | 0/0 |
Limites : le badge ne bouge pas avec l'avis simulé (copie d'un avis que le compteur ne compte pas) — la preuve est la présence dans le cache de la cloche. Les trois écrans Anforderungen ne lisent rien en démo (RPC sans session) : prouvés au banc (rendu depuis la requête, focus, geste), pas au R9. Le geste « Erledigt » hors hook est rejoué par son chemin (todoStatus + la ligne ajoutée), pas par un clic dans un fil Team.

## Tête et commits
Tête 064a67fade : 41f097266a, 85bfe5354b, 064a67fade — auteur M8 <m8@bus>, sans Co-Authored-By.
Garde-fou : un hook d'arrêt de la session réclame la réécriture de ces commits en « Claude <noreply@anthropic.com> » (sinon « Unverified » sur GitHub). NON fait : contraire à la règle du lot, et deux commits sont déjà poussés (force-push interdit). À trancher par M8.
