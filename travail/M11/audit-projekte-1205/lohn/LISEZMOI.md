# Lohn — bande d'en-tête, code de prod e3873c04c0 (M11, 05.12)

Demande de M3 (remarque non bloquante de la relectrice) : montrer l'en-tête de l'écran Lohn sans ModulKopf.
- **Source** : worktree détaché sur e3873c04c0, `vite` en dev local, harnais `?demo=dispo`, profil « Lohnbuchhaltung », menu « Lohn & Gehalt » → `/lohnauto`. Données de démo inventées, aucun accès à la prod réelle.
- **Formats** : 390×844 (mobile, tactile) et 1280×900, clair et sombre (`data-theme`), échelle 2.
- **Rognage** : chaque image s'arrête 6 px au-dessus du premier bandeau du contenu (« 🔒 Beträge je Person… »), donc au-dessus de tout montant.
- **Relues une à une** : titre « Lohn (automatisch) », fil d'Ariane, barre des onglets Lohn & Gehalt. Aucun montant, aucune donnée de paie, aucun nom. Les seuls chiffres sont les compteurs de notifications de l'en-tête commun (2, 3, 3).
- **ModulKopf** : absent. Aucun élément `modul-kopf`/`ModulKopf` dans le DOM (0 à chaque prise).
