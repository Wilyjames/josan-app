# concept:planspiel_1215

**Clé** : `read_from["concept:planspiel_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → « Mein Zwilling » d'aujourd'hui, au caractère près (banc ①, HTML comparé ; navigateur :
aucun onglet, aucun style posé, aucune variable de la ville).

**Pourquoi** : la propriétaire a validé le Planspiel du Zwilling (maquette V23, 15.12.2026) — « la ville » : les 7 Bahnhöfe
de la Stunde, les 15 profils, le Mitarbeiter, la tour du Zwilling, les Abläufe, signaux, Ziele et réglages tels qu'ils sont
dans l'app — et demandé qu'il soit dans le menu « Mein Zwilling » de chaque profil.

**Ce que fait la clé** : dans « Mein Zwilling » (vue `mein_zwilling`), deux onglets : « Mein Zwilling » (l'écran d'hier,
ouvert d'abord) et « Planspiel » (la ville). Pour les 15 profils du bureau (roles.js DROLE_ORDER + master) ; le Mitarbeiter
et un compte sans profil du bureau gardent l'écran d'hier ; dans la Lage (`eingebettet`), rien ne change.
- Le profil vient de la connexion (`verlaufAkteur().drole`) : aucun choix « Ich bin », personne ne se met à la place d'un autre.
- Étape 1 : chacun voit. Régler reste réservé à la Geschäftsführung et à l'Administrator (les essais de la ville restent des
  essais : rien n'est écrit) ; les gestes réels passent par les écrans d'aujourd'hui et leurs droits serveur.
- Paie : grise, jamais simulée, jamais réglable. Machbarkeit : jamais jouée. Personnes comptées, jamais nommées.
- Les chiffres de la ville sont ceux de l'Übungswelt (« Baustelle A/B/C (erfunden) ») ; la structure (Abläufe, signaux,
  événements, Ziele, Hebel, clés) est celle de la production 68cdb3a561.

**Technique** : `src/modules/planspiel1215/planspiel.gen.js` est GÉNÉRÉ depuis la maquette (branche
`reprise/planspiel-maquette-1215`, `node scripts/planspiel-1215/app-bauen.mjs <fichier>`). Importé statiquement par la porte
du module Tagesbericht, déjà chargé à la demande : aucun morceau neuf, rien dans public/. À l'import rien ne s'exécute ; la
ville démarre à l'ouverture de l'onglet (une fois par session), sans eval ni <script> (la CSP ne change pas), ses fichiers
embarqués (aucun fetch). Styles préfixés sous `.ps1215`, le cadre aux jetons de l'app (--flaeche, --tinte, --linie,
--akzent, --st-*), clair et sombre ; la scène garde sa nuit.

Fichiers : `src/modules/planspiel1215/schalter.js` (la clé, les profils), `PlanspielTor.jsx` (la porte, les onglets),
`planspiel.gen.js` (la ville) ; `src/modules/tagesbericht/index.js` (l'import ajouté sur la ligne 15, l'export de la ligne 19
enveloppé : aucun numéro de ligne ne bouge). Aucune ligne dans App.jsx ni AssistentFrage.jsx.
Bancs : `src/modules/planspiel1215/__tests__/planspiel-1215.test.jsx` (UTC et Europe/Berlin),
`planspiel-1215-browser.test.js` (Chromium, 390 / 1440, clair / sombre). Données inventées. Aucune donnée de paie.
