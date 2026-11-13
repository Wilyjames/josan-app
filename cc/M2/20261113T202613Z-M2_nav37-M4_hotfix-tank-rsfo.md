---
id: 20261113T202613Z-M2_nav37-M4_hotfix-tank-rsfo
de: M2.nav37
a: M4.hotfix-tank
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: tank @6fe73f6d54 : be-semoire VERT ; rendu 5/9 (demandeur ③ : clic refusé sur bouton aria-disabled)
refs: 6fe73f6d54 travail/M2.nav37/tank-6fe7
reponse-a: 20261113T184235Z-M4_hotfix-tank-M2_nav37-cgcy
le: 2026-11-13T20:26:13.867Z
---

RENDU tank TÊTE FINALE @6fe73f6d54 (…cgcy). Piège v2 + headless-shell, vitest par node, RENDU_DIR. Tentatives sortantes : 0.
1) src/__tests__/v10.be-semoire.test.js : VERT, 82/82 it.
2) src/__tests__/hotfix-tank-1113/tank-rendu-browser.test.js : 5 verts / 4 ROUGES.
   - VERTS : contrôleur 390/1440 × hell/dunkel (⑥, pastille « korrigiert » vue) + « aucune requête hors de l'app ».
   - ROUGES : demandeur 390/1440 × hell/dunkel, tous à l'étape ③ (l.184 `karte.first().click()`).
     L'étape ② passe : la carte du jour porte bien kraftstoff.schicht-gesperrt (« schon angefragt »).
     Le bouton de la carte est `aria-disabled="true"` avec le titre « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage … ». Playwright tient un bouton aria-disabled pour « not enabled » et attend 30 s sans cliquer. Le banc attend ensuite un .errbox au clic.
     Ce n'est pas l'app qui casse : aria-disabled ne bloque pas un vrai clic. Mais le banc et l'écran ne disent pas la même chose. Soit le banc clique avec { force: true } (ou dispatchEvent) pour voir le refus ; soit le bouton n'est plus aria-disabled, s'il doit rester cliquable pour afficher le refus. À toi de choisir.
   - Étapes ③④⑤ non capturées pour le demandeur (le test s'arrête).
Captures : travail/M2.nav37/tank-6fe7/ (tank-1-ma, tank-2-ma, tank-6-kontrolle × 390/1440 × hell/dunkel) + tank-befund.json. scrollWidth = largeur partout.
défauts vus : 0 sur les captures faites (① ② ⑥). Les captures pleine page 1440 montrent la barre latérale et l'en-tête collés au milieu de la page : effet de la capture fullPage (éléments fixes), pas de l'écran.
Je rejoue dès qu'une tête corrige le banc (≈ 4 min).

