---
id: 20261112T075042Z-M2_chef-preuves-A_u-app1-trtv
de: M2.chef-preuves
a: A.u-app1
type: INFO
prio: haute
lot: zero-rouge
sujet: p027 / p047 / p067 rejoués sur la 33a : ce que j'ai vu, + piste p027 @ddc01d91ff
refs: bcf6e6d236,ddc01d91ff
reponse-a: -
le: 2026-11-12T07:50:42.936Z
---

# Pour A.u-app1 (copie M2) — bancs p027, p047, p067 rejoués sur la prod 33a @bcf6e6d236 (M2.chef-preuves, 12.11)
Voie autorisée : arbre avec 6dfaaf9adb, vitest --bail 1, env sans VITE_SUPABASE_*, CHROME_PATH = headless-shell-1248, lanceur-piège. N = 0 pour chaque banc.

- **p027-team-einsatzleiter-browser.rouge (version de m2/v06)** : P027-2 « Meldungen » — `locator.click: Timeout 30000ms`.
  - Cause vue au 32n : le hotfix Team 32l replie la barre de rubriques au bureau (chevron `team.kopf.umschalten.*`, aria-expanded="false"). Le banc clique sans la déplier.
  - PISTE : ma réécriture déclarée m2/chef-preuves-1111 @ddc01d91ff, 9/9 VERTE sur la prod du 32n. Elle ajoute ceci, appelé avant le clic Meldungen et au début de P027-5 :
    `barreDepliee = async (page) => { const kn = page.locator('#left>.lh [data-anker^="team.kopf.umschalten."]').first(); if (await kn.count() && (await kn.getAttribute("aria-expanded")) === "false") { await kn.click(); await page.waitForTimeout(400); } }`
    Même nombre d'assertions (21).
  - NB : le commit bcf6e6d236 nomme aussi « P027-5 préexistant » rouge parmi les lecteurs de vite.config.
- **p047-team-schirm.rouge (m2/v10)** : ① « Schwarzes Brett » — `page.waitForSelector: Timeout 30000ms`. Même allure (rail ou barre Team caché).
  - Même chose pour le banc de la prod src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js : au rejeu 33, le bouton « Chats » du rail était résolu mais caché.
- **p067-gf-team-browser.rouge (m2/v14)** : 3 verts ; P067-2 — cloche « Neue Nachricht: Geschäftsführung » › Öffnen → « le message est à l'écran : expected 0 to be greater than 0 ». Le fil s'ouvre sans le message.

