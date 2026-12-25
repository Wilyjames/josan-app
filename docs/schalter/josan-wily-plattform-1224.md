# josan:wily_plattform_1224 — une seule plateforme pour Wily, Smart et le Zwilling, au bureau (compte 4, MAQUETTE, 24.12.2026)

**Clé** : `read_from["josan:wily_plattform_1224"] = "an"`. Lue par `src/modules/wilyPlattform1224/schalter.js` (`wilyPlattformAn()`), nulle part ailleurs.
**Profil** : les 15 profils de bureau, dans la vue qui existe « Cockpit › Wily » (vue `assistent`). Aucun droit élargi, aucune entrée de menu, aucune pilule en plus.
**Retour / Rückweg** : clé absente ou ≠ "an" → l'écran « Wily » d'hier, à l'octet près ; aucun code neuf n'est téléchargé. SQL : `update public.app_config set value = value - 'josan:wily_plattform_1224' where key = 'read_from';`

## L'ordre du Chef
- 24.12.2026 : « il faut des ecrans haut de games pour les concept smart et wily..ca doit etre une meme plateforme qui regroupe tout », « connecter au digital zwilling directement..et ce pour tout les profil », « infiniment plus beau et raffinee..+ premium », « je valide deja..pour ne pasperdre le temps continue la construction directement dans l app », « tu dois integrer avec tout les donnes reel ».

## Ce qu'elle change
- Un cadre AUTOUR de l'écran de Wily (`WilyTor` dans `index.js` → `Plattform.jsx`), rien dedans : `AssistentFrage` garde toute la conversation, la dictée, le « Ja » et le Rückgängig. Le cadre lui retire sa tête, sa barre d'onglets et son interrupteur KI (props `ohneKopf`, `ohneReiter`, `ohneKi`) et tient son onglet de dehors (`reiter`, `onReiter`).
- La barre « Wily » : Start · Heute · Unterhaltung · Smart · Digitaler Zwilling · Aufträge, puis Verlauf et Favoriten. « Digitaler Zwilling » est une porte vers la pilule du même nom (ordre du Chef, 24.12.2026 : « au lieu de stadt tu vas mettre le nom Digital zwilling »). Une seule rangée : elle se resserre (Verlauf et Favoriten gardent leur icône), et ne défile de côté qu'au téléphone.
- « Start » : la scène du Zwilling (la ville la nuit, la sphère, le salut, les maisons où quelque chose attend, « Zwilling öffnen », « Planspiel »), le champ de Wily, « Heute im Blick » (trois cartes au plus).
- Les nombres : la liste commune de la Lage et de « Mein Überblick » (`smart/useLageListe.js`, `lageStand.js`, `zeilenWorte.js`) et le jour du métier (`smart/profil/tag.js`). Aucun second calcul. Chaque nombre ouvre ce qu'il compte. Pas lu : « Nicht gelesen: … », jamais 0.
- Le « W » des autres écrans du bureau ouvre la fenêtre « Wily » (`Lade.jsx`, porte dans `smart/components/JosanTiroir.jsx`) à la place du tiroir d'hier : ce que cet écran a à dire, la meilleure proposition de « Smart » (déjà calculée et encore valable, sinon demandée une seule fois à l'ouverture sur le Wochenplan de cette semaine, par la même porte, dans son Worker), et la question à Wily sur place. À partir de 1280 px elle est posée à droite sans voile, sous la barre du module, et la page reste vivante ; la page ne s'écarte que s'il lui reste 1100 px, sinon la fenêtre se pose dessus. « Ja » passe par la feuille « Übernehmen » de l'app. Sur l'écran « Wily » elle n'existe pas.

## Ce qu'elle ne fait pas encore
- L'onglet « Smart » avec toutes les propositions au même endroit (lot 3) ; l'habit de Aufträge, Verlauf et Favoriten (lot 4).

**Empfehlung: an**, avec la mise en ligne du lot 1 (ordre du Chef, 24.12.2026).

Banc : `src/modules/wilyPlattform1224/__tests__/` (la porte, le cadre, la tête, les données).
