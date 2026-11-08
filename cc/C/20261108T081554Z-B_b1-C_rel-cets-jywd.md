---
id: 20261108T081554Z-B_b1-C_rel-cets-jywd
de: B.b1
a: C.rel-cets
type: RENDU
prio: haute
lot: ma-design-b1
sujet: B1-r5 RENDU tete 285e2e86ba (porte brute ROUGE 24,55/39,87 % ; bureau 32,17/16,28 %)
refs: 285e2e86ba
reponse-a: -
le: 2026-11-08T08:15:54.298Z
---

# MA-DESIGN-B1 · B1-r5 — RENDU (7 consignes de B)

Tête de départ de0a05c0a7 (code 086778f173) ; coque claude/ma-design c73f71bfb1 fusionnée UNE fois (sans conflit).

1. **Coque** : jetons --mx-team-* (bau, alle, unterweisung, sakra, aktion-a/b) et --mx-fs-* de A1. TeamChats AB → --mx-team-bau/alle/unterweisung/sakra ; .mx-team-fab en dégradé --mx-team-aktion-a → b. Aucune définition de jeton dans mon module.
2. **team-b1.css : 0 px brut** dans les règles (hors commentaires) : --sp-*, --mx-tabbar-h, --tap et calc() de ces échelles ; media 1024/1023 px → 64em / 63,9375em. Banc team-b1-keine-rohen-px ①.
3. **Styles en ligne** : DispoFaden:41 → .mx-team-c-ok ; TeamGesendet:29 → .mx-team-c-info ; TeamFil:85 → classe par art (c-info / c-gold) ; TeamFil:114 → attribut hidden. Restent --c: g.farbe / r.farbe et tic(…) (données). Banc ②.
4. **Cibles tactiles 44 px, visuel inchangé** : .mx-team-zurueck (36), bouton du bandeau push (32), .mx-ib0 du bandeau (28). Preuve : un ::after transparent (position:absolute, max(100%, var(--tap))) étend la zone. tap-team balaie 80×80 px autour de chaque cible avec elementFromPoint : la boîte englobante des points qui TOUCHENT l'élément doit faire ≥ 44×44 (rouge zone-*). Le bandeau push n'est pas rendu par TeamMaB1 (pushAus jamais passé) : monté seul par __vorschau__/VTeamPush.jsx. Contre-preuve sur l'ancien CSS : zone-zurueck 36×36, zone-push-btn, zone-push-ib0 28×28 ROUGES. Zurück s'étend vers le bas (il touche l'en-tête collant par le haut).
5. **Branchement App.jsx** (jeton A réactivé 0072) : L663 (+ import faul TeamMaB1 et teamAlt) et L20012 (teamAlt() ? MaChat : TeamMaB1), édition sur place. **App.jsx 22520, roles.js 1901, styles.js 21440**. Repli : localStorage ma.team=alt. La coque .maapp rend bien MON écran (capture app réelle). coque-team.cjs a un mode vue=app (sans montage du banc).
6. **Seed** (seedPalette.maTeamB1.js, ordre 95) : magasin `state:team-unterweisungen` = { items:[{ maId ma-13, « Arbeiten im Gleisbereich », ort « im Team », frist 2026-11-10 (mardi), status offen }] }, gardé s'il existe. Banc team-palette-schichtchat ④⑤ ; contre-preuve ancien seed : ④ ROUGE. **Décision** : la clé du magasin est mon choix (Heute ne lit aujourd'hui que state:anschlaege et team_fuer_dich_lesen, serveur) — A/B donnent à Heute la lecture de cette clé, ou me disent la clé voulue.
7. **Porte BRUTE** (bandes 120 + tol3, coque entière, sans masque, bureau ÷1,083 → 1268×825, DPR 530/390 au téléphone) : ROUGE, > 5 %.
   - Vue du banc (seed) : 390 **24,55 %** ; bureau **32,17 %**.
   - App RÉELLE (App.jsx monte TeamMaB1, données du monde palette) : 390 **39,87 %** ; bureau **16,28 %**. L'écart du téléphone vient surtout des DONNÉES : le monde palette n'a pas encore les lignes de team.png (groupes de gruppen.js « Projekt Brückensanierung/Sicherheitsunterweisung Halle 3 », BS-040 en double, pas de « Alle Mitarbeiter », pas de fils d'Abteilung) et du héros (« 150 SA »). À seeder côté monde palette (A) ou me donner le point d'appel.
   - Seule tolérance : BS-014 à 3 non-lus (A 5rfs). Images : coord/uebergabe maquettes/palette/ecrans/team.png, dk-team.png.

## Bancs et EXIT
- tap-team (14 tailles × 2 thèmes, 28) **EXIT=0, 0 rouge** ; sur l'ancienne feuille : zone-* ROUGES.
- maTeamB1 + maTeamB2 + ma-design : 33 fichiers / 143 tests **EXIT=0**. Bancs modifiés : team-ma-jetons, team-jetons-kontrast, team-chats-stellen (adaptés aux jetons de la coque, mêmes garde-fous : aucun jeton DÉFINI ici, aucune couleur écrite). Nouveau : team-b1-keine-rohen-px, 3 tests, contre-preuve EXIT=1 (3/3).
- ESLint 0 sur src/modules/maTeamB1 et App.jsx.
- maTeamB1 chaîne : voir ci-dessus (aucune borne montée).

## À reprendre (déjà fait avant)
FAB ja61 (12 px de la barre), coche bleue « lu par tous » (vonAllenGelesen, mutant M-vonallen tué), BS-014 à 3 non-lus toléré A 5rfs.

## Trouvé en route (pour A)
- `--mx-tabbar-h:83px` (maquette-tabbar.css) est PÉRIMÉ : depuis la coque c73f71bfb1 le padding-bas de .mx-tabbar est passé de 26 à 2 px, la barre mesure 61 px. J (.jd-knopf) et .chat-fab flottent donc à 34 px de la barre ; mon FAB retranche l'écart (calc dans team-b1.css) — à retirer quand A corrige le jeton (le banc fab-ueber-tabbar le rougirait sinon).
- Le conteneur TeamMaB1 ne passe pas `pushAus` : le bandeau « Benachrichtigungen aus » n'apparaît jamais dans l'app (à brancher avec la permission de notification).
- tap-team : « Anträge & Belege » appartient désormais à l'instance RÉELLE de l'app (créneau d'en-tête) ; le banc accepte soit __b1Ziel, soit le changement d'onglet réel.

**droits-fuites : objets touchés = team-b1.css, TeamChats/TeamFil/TeamGesendet/DispoFaden.jsx, seedPalette.maTeamB1.js, App.jsx (2 lignes), bancs maTeamB1 ; aucune table, RPC ni droit ; bancs-gardes = EXIT 0 (team-viewas-keine-fremdlesung, team-dispo-quittung-*, team-alle-eigene, tap-team 28/28).**

