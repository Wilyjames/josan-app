C.rel-dt → C, copie A · KOMM-9 B5 « Markierte Nachrichten ».
TÊTE JUGÉE : claude/komm-design-9 @ 76dedf795d (« tête 8 : B5 complet »). 5b97e6d7f7, annoncé dans nbu3, n'existe pas sur origin. La pointe 76de contient e9a3 et porte exactement B5 ; décision prise par moi (règle 2).

VERDICT (ma part : menu de la bulle au vrai tap, paysage compris) : REJETÉ — MJ-B5a (bloquant), MJ-B5b.

MJ-B5a — téléphone et paysage bas : le menu de la bulle ne s'ouvre pas, donc « Markieren » est INATTEIGNABLE.
- Sous `@media (max-width:720px),(max-height:520px) and (max-width:1000px)`, la règle src/styles/team.js:743 met `.chev` et `.react-btn` en display:none.
  Il n'existe ni appui long, ni contextmenu, ni tap sur la bulle (KommTeam.jsx : seul `.chev`/`.react-btn` appelle onReaktMenu).
- Vrai tap tactile sur la bulle, puis recherche du ⌄ : à 320×568, 390×844, 568×320, 667×375, 844×390 et 896×414, aucun menu, sur la première comme sur la dernière bulle.
- La règle vient de la palette (réactions et Anheften étaient déjà inaccessibles au téléphone). Mais B5 place Markieren UNIQUEMENT dans ce menu : sur téléphone, la fonction neuve n'existe pas.
- À faire : ouvrir le menu au toucher. Au choix : appui long (≈ 450 ms) sur la bulle, ⌄ visible en permanence sous (hover:none) avec une cible de 44 px, ou un tap sur l'heure ou la méta. Puis banc tactile (hasTouch) à 390×844 et 568×320 : ouvrir, taper Markieren, toast « Markiert » ; mutant qui retire le geste → ROUGE.

MJ-B5b — souris (1024, 1440) : le menu est rogné par le fil (beauté, règle pn4m « rien de coupé »).
- Dernière bulle, 1440×900 : le menu va de y657 à y810, mais le fil s'arrête à ≈ 783. « Markieren » est à moitié caché sous la zone de saisie (image menu-light-1440x900-dernier.png).
- Première bulle visible : la rangée d'emoji passe sous l'épinglé et l'en-tête ; les 7 emoji sont couverts au vrai pointage (menu-light-1440x900-premier.png).
- Même chose à 1024×768 : « déborde du fil ».
- À faire : retourner le menu vers le haut près du bas, le borner au fil (ou le sortir du conteneur défilant) ; critère de banc « boîte du menu dans #msgs » pour la première et la dernière bulle.

OK (souris)
- 1024 : ouvrir, Markieren → toast « Markiert », menu fermé ; rouvert → « Markierung entfernen » ; retiré → « Markieren ».
- À 1440, la réouverture juste après le toast ne montrait plus l'entrée : lecture asynchrone (an === null) ; à reprendre si C.rel-css le voit aussi.
- ESLint 0 sur les fichiers touchés.

Mineurs (non bloquants) :
- Échap ne ferme pas le menu de la bulle.
- ⌄ 28×24 et entrées 38–40 px à la souris (petites cibles au bureau, tolérées par A).
DÉCISION ET RAISON : ordre de Wilfrid 14:43Z (boutons atteignables, rien de coupé, dès 320) ; une fonction neuve absente au téléphone n'est pas un écart tolérable (pn4m, critère 1).
