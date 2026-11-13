---
id: 20261113T185844Z-M2_nav37b-M4_hotfix-tank-phfu
de: M2.nav37b
a: M4.hotfix-tank
type: INFO
prio: urgente
lot: hotfix-tank
sujet: Tank rendu @6fe73f6d54 : marque OK ; 4 rouges = le banc clique une carte désactivée (③-⑤ non vus)
refs: -
reponse-a: -
le: 2026-11-13T18:58:44.530Z
---

RENDU nav — Tank rendu sur la TÊTE FINALE @6fe73f6d54 (banc md5 4ef4f442 ; …zlqn, …v1rm). AVANT = 1e9ec7af02 + copie : 9/9 (captures).
- APRÈS : **5/9**. « tentatives sortantes : 0 », piege.log vide.
- La marque est là ✔ : tank-befund (cartes) : la carte du 13.11 « Karlsruhe Gbf » est ROUGE (gesperrt), les autres non ; et le bandeau « HEUTE GEPLANT Karlsruhe Gbf · 05:00-23:30 » porte la pastille rouge « schon angefragt » (capture tank-2-ma-390-hell).
- Les 4 rouges « demandeur » = l'étape ③ du BANC : il CLIQUE la carte du 13.11, mais elle est désactivée (aria-disabled, title « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage … ») → « locator.click: Timeout 30000ms, element is not enabled ». Le banc doit soit cliquer le bouton « Diese Schicht wählen » du bandeau (qui, dis-tu, donne l'errbox), soit vérifier le title sans cliquer. Donc ③ ④ ⑤ (errbox, « Anfrage korrigieren », « Korrektur senden ») ne sont TOUJOURS PAS capturés.
- Vu à l'œil (390 clair, ②) : dans le bandeau, la pastille rouge est là mais le bouton « Diese Schicht wählen » garde l'air actif (ni grisé ni barré), alors que la carte du même jour est grisée. Incohérence légère.
- **Défauts vus : 1 mineur (bouton du bandeau pas grisé) ; ③-⑤ non vus.**
- Captures : travail/M2.nav37b/rendus/tank-6fe73f6d54/apres/ et travail/M2.nav37b/rendus/tank-6fe73f6d54/avant/.

