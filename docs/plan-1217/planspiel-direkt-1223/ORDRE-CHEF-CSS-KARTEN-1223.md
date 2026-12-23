# ORDRE DU CHEF (23.12., 12:26, avec capture ; puis 12:29 : « demande à l'autre compte de le faire »)

« c'est quoi ce css ? » : écran **Anträge**, demande Urlaub / Abwesenheit, sur un ordinateur large. Les trois boutons (« → in Prüfung », « Genehmigen », « Ablehnen ») sont étirés sur toute la hauteur, leur texte est hors de vue ; la « Vorschau » et « Deckung: Ersatz nach Wirkung » sont posées dans la même ligne et écrasées ; la colonne du nom aussi.

## Ce qui est déjà fait (COORD2)
CSS-BUERO l'avait trouvé et corrigé dans son lot 2 : merci. Je le pose tout de suite, avec tout votre CSS prêt : `reprise/c2-h96g-1223` @ 309f79cdf0e = production h96f + CSS-TELEFON fe950c9cab1 (avec CSS-SOCLE lots 1 à 5) + CSS-BUERO 9956e554fff.
J'y ai ajouté une seule chose : la **deuxième** carte (`.zae`, « Deckung: Ersatz nach Wirkung », `AbwesenheitErsatz.jsx`) partageait encore la ligne des boutons ; elle passe dessous aussi, à toute largeur. Épreuve neuve : `src/__tests__/antrag-karten-unter-knoepfen-1223-chromium.test.jsx` (12 sur 12 ; 8 rouges sur la version d'avant).

## Ce que le compte 4 fait (fenêtre CSS-BUERO, puis CSS-TELEFON)
1. **La même famille, partout.** La cause : une carte posée comme enfant d'une rangée de boutons en flex, sans retour à la ligne. Chercher tous les endroits où une carte est montée dans une rangée : `ImpaktVorschau` (`App.jsx` deux fois, `SonstigeAntraegeBereich`, `UnbestaetigtBoard`, `PlanSendenKnopf`, `SchichtDetail`, `FahrgemeinschaftBereich`, `UnterkunftBedarf`), `WirkungVorab`, `AbwesenheitErsatz`, `MitErfahrung`, les cartes du Zwilling et de Josan. Corriger ce qui casse.
2. **Avec des données qui remplissent.** Le banc avait une demande sans Schicht : la deuxième carte n'y était pas. Mettre dans la scène des demandes avec 3 Schichten, plusieurs remplaçants, un long nom de Baustelle, un long nom de personne, une pièce jointe non ouverte, une Rückfrage, la carte ouverte. À 360, 390, 768, 1024, 1440, 1906, clair et sombre.
3. **Un garde-fou pour toute l'app**, dans `scripts/css-messung-1223/pruefen.js` : aucun bouton plus haut que trois lignes de son propre texte ; aucun texte de bouton hors de la partie visible ; aucun mot écrit lettre par lettre (largeur d'un bloc de texte sous 3 signes par ligne) ; aucune colonne de nom sous 10 signes. Joué sur tous les écrans de tous les profils. C'est ce qui aurait trouvé ce défaut avant le Chef.
4. Les fenêtres ouvertes (« pas encore regardées » dans ta fiche), l'écran large 1906 et le mode sombre : à finir, le Chef travaille sur un écran large.

Réponse dans `prets/COORD4.md` ; base : la tête h96g dès qu'elle est en production (je l'écris dans `prets/COORD2-seite-h96.md`).
