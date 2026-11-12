# H-CSS-POSTFACH — HOTFIX : Baustellen-Postfach sur téléphone, « trop grossier » (propriétaire, 12.11 08:58 heure locale)

Compte : **M3** (M3.chef-css, porteur du jeton styles.js) · priorité : URGENT · express dès le vert.

## Ce que montre la capture du propriétaire (téléphone Android, environ 412 px CSS de large, thème clair, profil bureau avec la barre du bas « Baustellen-Postfach / Wochenplan / Mehr »)
Tout est démesuré, les blocs sont lourds et ça déborde :
1. En-tête : les 3 boutons carrés (équipe, cloche 99+, loupe) font environ 52 px avec de gros cadres ; le titre est très gras.
2. La barre d'onglets sombre (Wochenbilanz / Baustellen-Postfach / Datencenter / N…) a une pilule dorée énorme et une police environ 1,3 × trop grande ; « N… » est coupé sans indice de défilement.
3. Le champ « Suche » et le sélecteur « Baustelle » font environ 64 px de haut, avec une très grande police.
4. Navigation de semaine : ◂ / ▸ sont de gros carrés, « KW 46 » est en très grand titre, et « Diese KW » est un gros bloc.
5. Carte de la Baustelle :
   - « Postfach herunterladen » est un bouton pleine largeur au texte pâle (a-t-il l'air désactivé ? contraste) ;
   - Akte / Checkliste / Kontrolle vorbereiten sont de gros boutons sur 2 lignes ;
   - la ligne de contact (chip arrondi : nom + 3 boutons 📞 💬 ✉) DÉBORDE de sa pilule : le bouton ✉ est coupé par le bord, et son icône est minuscule dans un gros bouton.
6. Barre du bas : « Baustellen-Postfach » passe sur 2 lignes, le badge 624 est gros, l'avatar J est collé au bord.
Le style n'a pas bougé dans les trains 33/33a/33b (les 3 CSS de la 33a sont limités à komm, planung et maapp ; c'est vérifié). C'est donc un défaut ANCIEN. Piste probable : la règle des cibles 44 px a été appliquée par une mise à l'échelle de la police au lieu d'une zone de tap. Et/ou le téléphone a une échelle de texte système plus grande (Android). L'app doit tenir à 100 % ET à 130 %.

## À livrer
- Une densité « téléphone » pour l'écran Baustellen-Postfach et son cadre (en-tête, onglets, barre du bas), entre 360 et 480 px :
  - police du corps 15-16 px, titres 18-20 px, « KW 46 » au plus 20 px ;
  - champs à 44 px de haut (pas plus) ;
  - boutons à 40-44 px de haut avec la zone de tap ≥ 44 px gardée par du padding ou un ::after, PAS par la taille de la police ;
  - pilule d'onglet compacte, avec un dégradé de bord qui montre qu'on peut défiler.
- La ligne de contact ne déborde jamais : les 3 boutons font 40 px, leurs icônes 20 px, et le nom est coupé avec « … ».
- Les actions Akte / Checkliste / Kontrolle vorbereiten forment une rangée qui passe à la ligne proprement ; « Postfach herunterladen » a un contraste AA, ou est un vrai état désactivé avec sa raison.
- Barre du bas : libellé sur 1 ligne (abréviation « Postfach » si < 400 px), badge compact.
- Règle styles.js : on REMPLACE, jamais d'insertion (21440 lignes). Le reste en CSS de module, à portée limitée (sélecteurs scopés comme kommRahmen.css).

## Preuve exigée (navigateur seulement dans un arbre avec la garde, avec env -u, par vitest)
Captures avant/après à 360, 390, 412 et 480 px, en clair et en sombre, à 100 % et 130 % de texte. Mesures :
- aucun débordement horizontal ;
- cibles ≥ 44 px ;
- police du corps ≤ 16 px à 100 % ;
- la ligne de contact entière dans sa pilule.
Les autres écrans du même cadre (Wochenplan, Mehr) ne régressent pas.
