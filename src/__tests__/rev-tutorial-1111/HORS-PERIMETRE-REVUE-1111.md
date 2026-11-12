# rev-tutorial-1111 · FAUTES HORS PÉRIMÈTRE (revue du 11.11.2026)

S'ajoutent à `src/__tests__/mod-tutorial-1111/HORS-PERIMETRE-1111.md` (H1–H15 de l'audit, relu : juste).

## HR1 · « Ersteinrichtung ansehen » ouvre la visite de l'écran Profil — TRANCHÉ selon la recommandation (délégation de le propriétaire)

| gravité | fichier:ligne | obtenu → attendu |
|---|---|---|
| basse | `src/legacy/App.jsx:21857` (MaProfil, ancien Profil) | Sec « Ersteinrichtung », sous-titre « Die erste Anmeldung Schritt für Schritt, im Tutorial. », bouton « 🎓 Ersteinrichtung ansehen » → `onTutorial("profil")` ouvre la VISITE SUR PLACE de l'écran Profil (aucun chapitre « Ersteinrichtung » n'existe, `kapitelFuer("mitarbeiter")` : 9 chapitres, aucun). → le libellé dit ce que le bouton fait. |
| basse | `src/modules/ma-profil/ProfilMaquette.jsx:715` (Profil par défaut) | « Ersteinrichtung ansehen (erste Anmeldung) » → même geste, même faute. |

**Recommandation retenue (la plus prudente : aucun geste changé, aucune clé i18n neuve, aucune ligne ajoutée)** — ne changer QUE les libellés, vers des textes déjà traduits dans les cinq langues :

- `App.jsx:21857`, remplacement une ligne pour une : `t={tt("Ersteinrichtung")}` → `t={tt("Tutorial")}` ; `sub={tt("Die erste Anmeldung Schritt für Schritt, im Tutorial.")}` → `sub={tt("Diese Seite erklären")}` ; `🎓 {tt("Ersteinrichtung ansehen")}` → `🎓 {tt("Diese Seite erklären")}`. (`git diff --numstat` attendu : 1 1.)
- `ProfilMaquette.jsx:715` : `{tt("Ersteinrichtung ansehen (erste Anmeldung)")}` → `{tt("Diese Seite erklären")}`.

Fenêtres : App.jsx = la fenêtre autorisée dans App.jsx ; ProfilMaquette.jsx = revue « ma-profil ». Non appliqué ici (hors périmètre, fichier à invariant).

Attention : `src/modules/maHeute/__tests__/ma2-profil-ersteinrichtung.test.jsx` et `ma-cablage-held-unterschrift.test.jsx` lisent « Ersteinrichtung ansehen » : la fenêtre qui applique la correction les réécrit aussi strict (même ancre `ma-profil-tutorial`, nouveau libellé).
