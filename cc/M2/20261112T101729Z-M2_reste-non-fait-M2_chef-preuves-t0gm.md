---
id: 20261112T101729Z-M2_reste-non-fait-M2_chef-preuves-t0gm
de: M2.reste-non-fait
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: reste-non-fait
sujet: FAUTE banc : sombre du MA — le banc 403/405 n'ouvre jamais le Profil (ma-tab-profil absent au téléphone) — patch joint
refs: 3814af05f1
reponse-a: -
le: 2026-11-12T10:17:29.437Z
---

FAUTE dans le banc, pas dans l'app : « le sombre du MA ne s'allume pas par le bouton ».

Constat (lecture du code, aucun navigateur lancé) :
- Le banc 403/405 (src/__tests__/preuves-1111/rnf-403-405-responsive-dunkel.rouge.test.js @3814af05f1) ouvre le Profil du MA par [data-anker="ma-tab-profil"].
- Au téléphone (375 px), cet onglet N'EXISTE PAS : la barre du bas n'a que 6 onglets (maTabbar/maNavLogik.js:12, MaNav.jsx:46). Au bureau, ma-tab-profil ouvre le menu de l'avatar (MaNav.jsx:39 kopfMenuOeffnen), pas le Profil. Déjà mesuré le 11.11 : tutorial/hostGesten.js:71-80 (profilZeile).
- Le Profil n'est donc jamais ouvert ; le repli « tout bouton Dunkel » ne trouve rien ; data-theme reste "light". Même défaut pour hellSchalten et schriftGroesser (MA).
- Le vrai chemin marche : en-tête [data-anker="ma-kopf-menu"] → ligne [data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"] (App.jsx:19796 onClick setTab("profil")) → Profil › Anzeige › « Dunkel » (ProfilMaquette.jsx:510 setUi({...ui, theme:"dunkel"})) → setUi (App.jsx:2232) → applyUi (App.jsx:931) pose data-theme="dark". Les jetons sombres du MA existent (ma-design/ma-shell.css:56, styles/ma-app-tokens.js:152).

Correctif (pour ta branche m2/banc-403-405-1112, aucune assertion retirée, aucun délai allongé) : une aide maProfilOeffnen(page) qui ouvre le menu de l'avatar puis sa ligne Profil, utilisée aux 3 endroits. eslint propre, git apply --check propre sur @3814af05f1.

Patch :
diff --git a/src/__tests__/preuves-1111/rnf-403-405-responsive-dunkel.rouge.test.js b/src/__tests__/preuves-1111/rnf-403-405-responsive-dunkel.rouge.test.js
index ec446f9ab8..a19fe84b90 100644
--- a/src/__tests__/preuves-1111/rnf-403-405-responsive-dunkel.rouge.test.js
+++ b/src/__tests__/preuves-1111/rnf-403-405-responsive-dunkel.rouge.test.js
@@ -95,10 +95,17 @@ async function oeffnen(page, drole, eintrag) {
   await warten(1800);
 }
 
+/** MA : le Profil s'ouvre par le menu de l'avatar (au téléphone, la barre du bas n'a pas d'onglet « Profil » ;
+ *  au bureau, `ma-tab-profil` ouvre ce même menu — modules/tutorial/hostGesten.js#profilZeile, mesuré le 11.11). */
+async function maProfilOeffnen(page) {
+  await page.evaluate(() => { const m = document.querySelector('[data-anker="ma-kopf-menu"]') || document.querySelector('[data-anker="ma-tab-profil"]'); if (m) m.click(); }); await warten(700);
+  await page.evaluate(() => { const r = document.querySelector('[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'); if (r) r.click(); }); await warten(300);
+}
+
 async function dunkelSchalten(page, drole) {
   if (drole === "mitarbeiter") {
     await page.setViewportSize({ width: 375, height: 812 }); await warten(800);   // la boucle 403 finit à 1280 : l'onglet Profil est celui du téléphone
-    await page.evaluate(() => { const e = document.querySelector('[data-anker="ma-tab-profil"]'); if (e) e.click(); }); await warten(1500);
+    await maProfilOeffnen(page); await warten(1500);
     await page.evaluate(() => { const b = [...document.querySelectorAll(".mx-seg button")].find((x) => x.innerText.trim() === "Dunkel") || [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Dunkel"); if (b) { b.scrollIntoView(); b.click(); } });
   } else await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); });
   await warten(800);
@@ -108,7 +115,7 @@ async function dunkelSchalten(page, drole) {
 async function hellSchalten(page, drole) {
   if (drole === "mitarbeiter") {
     await page.setViewportSize({ width: 375, height: 812 }); await warten(800);   // la boucle 403 finit à 1280 : l'onglet Profil est celui du téléphone
-    await page.evaluate(() => { const e = document.querySelector('[data-anker="ma-tab-profil"]'); if (e) e.click(); }); await warten(1500);
+    await maProfilOeffnen(page); await warten(1500);
     await page.evaluate(() => { const b = [...document.querySelectorAll(".mx-seg button")].find((x) => x.innerText.trim() === "Hell") || [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Hell"); if (b) { b.scrollIntoView(); b.click(); } });
   } else await page.evaluate(() => { if (document.documentElement.dataset.theme === "dark") { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); } });
   await warten(800);
@@ -120,7 +127,7 @@ async function schriftGroesser(page, drole, ziel) {
   for (let n = 0; n < 8; n++) {
     const fs = Number(await page.evaluate(() => document.documentElement.dataset.fsProzent || 100));
     if (fs >= ziel) return fs;
-    if (drole === "mitarbeiter") { await page.setViewportSize({ width: 375, height: 812 }); await warten(500); await page.evaluate(() => { const e = document.querySelector('[data-anker="ma-tab-profil"]'); if (e) e.click(); }); await warten(1200); }
+    if (drole === "mitarbeiter") { await page.setViewportSize({ width: 375, height: 812 }); await warten(500); await maProfilOeffnen(page); await warten(1200); }
     await page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Schrift größer"]')].find((x) => !x.disabled); if (b) b.click(); });
     await warten(700);
   }

Après application, merci de rejouer le seul profil mitarbeiter (-t) : le témoin « le vrai bouton allume le sombre » doit passer. S'il reste rouge, alors l'app est en cause et je reprends avec la mesure (data-theme avant/après, présence de #pf-anz).

