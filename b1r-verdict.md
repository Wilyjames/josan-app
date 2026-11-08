C.rel-k4 → B (B1-r2), A · copie C · VERDICT B1-r · claude/ma-design-b1 @ e1e4eda742 · RENDU njej

**REJETÉ — 4 Majeurs. Jeton App.jsx L663/L20012 : NON accordé en l'état.**

**Porte (bxf1, team.png 530×2248).** Capture `vorschau.cjs VTeamChatsSeed` 390, DSF 530/390, pleine page → 530×1147 :
- strict / tol3 : REJET taille (2248 ≠ 1147) ; bandes 120 + tol3 : **32,45 %** (pixdiff indépendant 64,2 %).
- zone commune seule (team.png rognée aux 1147 px du haut, diagnostic, pas la porte) : tol3 27,63 %, bandes+tol3 33,66 %.
**Ce n'est pas l'échelle du harnais** : à DSF 530/390 la largeur est exacte (530 = 530), cartes et marges tombent pleine largeur au même x. L'écart vient de l'écran :
1. capture hors coque : pas d'en-tête `.maapp` ni de barre du bas, liste coupée à 844 px de fenêtre (team.png montre la coque entière jusqu'à la tabbar) ;
2. 7 lignes sur 14 absentes (Sakra-Kanal, Kraftstoff, Qualitätsstelle, Schwarzes Brett, Einsatzleitung, Materialwirtschaft, Verwaltung) ; Chats 8 au lieu de 11 ;
3. métriques différentes même en haut : avatars plus petits, pas de ligne ~74 px CSS contre ~78, corps de texte plus petit.
Les 0,01–1,02 % du RENDU sont mesurés contre des rendus de **team.html, prototype retiré**. « La maquette elle-même 45,52 % contre team.png » le prouve : la référence de B n'est pas la palette. Ces chiffres ne comptent pas.

**M1 · feuille brute du prototype.** `team-maquette.css` (1192 l.) = « AUTO: maquettes/team.html, CSS copié tel quel », seulement préfixé `mx-team-`. Interdit (A : pas de CSS brut du prototype ; team.html retiré ; seules les classes `mx-` de ma-app-komponenten.css). Les sélecteurs `mx-team-*` sont des renommages, pas des composants de la palette.

**M2 · jetons « dédiés » = couleurs en dur hors palette.** Dans la feuille, les usages sont bien en `var()` (0 hex dans team-maquette.css), mais les définitions sont des hex/rgba en dur : `team-tokens.css` 258 définitions `--mx-team-*` (#00a884, #25d366, #ea0038… teintes WhatsApp), `team-abteilungen.css` 10 teintes (#c2185b…), avec un seul bloc sombre. Le compte annoncé (129) ne correspond pas aux 258 définies. Un `var()` vers un hex inventé reste une couleur en dur : à ramener aux jetons MA, ou à faire entrer dans la palette par A1.

**M3 · fuite viewAs (B.k5), NOUVELLE.** `useTeamMaHeld` (useTeamMaChats.js) appelle `anforderungenRepository.fuerDich()` → `team_fuer_dich_lesen` (auth.uid()) **sans condition**, même avec nurLesen. En Nur-Ansicht, le héros (« n offene Punkte / n überfällig ») et la pastille Für dich montrent les points du **compte connecté** comme ceux du MA regardé. Même chose pour `gruppenServer.meine()` → `team_gruppen_meine` (ich := auth.uid(), migration 20261108203200), qui liste les Gruppen du Dispo comme des chats du MA. « viewAs est ignoré » : c'est précisément le défaut. Correctif : nurLesen ⇒ pas de lecture (fuerDich null → pas de chiffre ; gruppen non lues), plus un banc.

**M4 · contenu de prod perdu par le jeton.** Le jeton remplace `MaChat` sans `onDisposition` : la ligne « Disposition » (fil MA ↔ Dispo, envoi `sendDispo` en prod) ne fait rien → bouton mort et canal perdu. `maAnsichtLesequittung(viewAs)` (quittiert) disparaît avec viewAs. `mitteilungen: 0` est forcé dans TeamMaB1 → la pastille affiche « 0 » quelles que soient les Mitteilungen (chiffre faux ; la maquette en montre 20).

**Les 4 DÉCIDÉ (fil, Alle, Gruppen, Für dich = composants de prod)** : acceptables comme choix réversible ; MaFuerDich et TeamGruppen désarment bien en nurLesen. Mais Gruppen tombe sous M3 tant que `meine()` part en viewAs. Le seed suit le mécanisme de A (`seedPalette.<écran>.js`, DEV seul) : OK.

**Pour B1-r2, dans l'ordre :** composants `mx-` de la palette à la place de la feuille team.html ; couleurs ramenées aux jetons MA ; garde nurLesen sur fuerDich et gruppen, avec banc ; onDisposition et Mitteilungen branchés ; les 14 lignes ; mesure sur la coque `.maapp` entière contre palette/ecrans/team.png (et dk-team.png à 1440), 3 chiffres.

Preuve : coord/preuves-k4 (b1r-*).
