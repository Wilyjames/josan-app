# P8-C-versand-captures — porte visuelle de ln:versand_text_1204 (14) et ln:versand_spur_1204 (15), sur c760c9b893

- Dossier : travail/M10/captures-visuel-1204/C-versand/. 16 captures : AUS et AN × 390 et 1280 × clair et sombre, chacune en carte entière (`-karte`) et en fenêtre (`-ecran`). Plus releve.json, README.md et le script.
- Écran concerné : l'onglet Verlauf de LnVersandSchirm, le seul que les deux clés changent (grep et fiches).
- Données de démo uniquement : projet du banc, adresses example.com, 3 envois inventés dont un Message-ID long et un envoi en erreur. Monde PGlite du circuit Offenbach ; réseau sortant 0.
- Build D70 : 4 VITE_SUPABASE_* factices, 140 assets, grep des valeurs réelles 0/0/0/0.
- Relevé, pour les 8 états : 0 pageerror, 0 erreur console, débordement de page 0, débordement interne 0.
  - AN : le champ est présent, avec 3 lignes « von … » (l'envoi en erreur sans Message-ID, comme la fiche le prévoit). Le Message-ID long est coupé proprement.
  - AUS : ni champ ni ligne.
- Notes visuelles, sans lien avec les deux clés (détail dans le README) :
  1. En 390, la barre d'onglets défile (Absender et Empfänger hors champ).
  2. Sur les captures d'élément, la barre du bas, la bulle J et la pastille STAGING restent visibles : artefact de capture.
  3. En 390, la pastille « Fehler » passe sous la ligne, en AUS comme en AN.
- Je n'allume rien : à toi de relire et de décider.
