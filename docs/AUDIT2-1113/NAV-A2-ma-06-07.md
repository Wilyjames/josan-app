# Enveloppe de banc navigateur — A2-ma-06 et A2-ma-07 (pour M2.nav37)

Branche : m1/a2-ma-fix-1113 (correctifs) ; colonne ee18deeb2c (faute visible). Méthode : headless-shell
(`chromium.launch()` sans executablePath, ou /opt/pw-browsers/chromium_headless_shell-*/…/chrome-headless-shell), lancé par vitest,
sous le piège v2 @497c453ffc, `env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY` → « tentatives sortantes : 0 ».
Monde de banc / démo seulement, jamais une URL réelle. Montage possible : la scène existante src/__tests__/mod-mab3-1111/tank-buehne.mjs (même aide).

## A2-ma-06 — QR scanné à l'appareil photo (lien profond ?mat=<id>)
1. Ouvrir l'app MA sur l'onglet Material avec `?mat=<artikelId existant>` (le jeton matDeepLink).
2. Attendre 1 s.
- Attendu (fix) : la fiche de l'article est ouverte (« Mitnehmen » / « Zurückbringen » visibles) et le reste.
- ee18 : la fiche s'ouvre puis disparaît ; on voit la vue d'ensemble Material (MaterialMa).
Fichiers : src/modules/maB3/MaterialMaEinstieg.jsx ; material/components/MaterialMaBereich.jsx:187-190.

## A2-ma-07 — « Foto des Ablageorts ansehen (zuerst öffnen) »
Monde : une Übergabe au MA avec `fotoId` d'une image de banc (PNG 2×2), non confirmée.
1. Onglet Material : la carte Übergabe montre « ✓ Alles annehmen » DÉSACTIVÉ.
2. Taper « Foto des Ablageorts ansehen » (data-a="mtFoto").
- Attendu (fix) : une feuille montre l'image (.mx-sh-b[data-foto="ablageort"], <img> chargée) ; après fermeture, « Alles annehmen » est actif.
- ee18 : l'ancien écran s'ouvre en haut, sans photo ; au retour « ‹ Material », « Alles annehmen » est actif sans photo vue.
Témoin : photo introuvable (fotoId sans fichier) → la feuille dit « Foto nicht verfügbar … » et débloque (même règle que l'ancien écran).
