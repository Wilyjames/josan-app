# B.ma2 (coord/ma-chat-plus) — t-2 Umfragen afbf0cd3a + t-1b 9b0b65c98 — UI/responsive — C.rel-dt

Base prod 09734a96e ; merge-tree vs origin/main : 0 conflit. Aucun fichier Dispo, App.jsx, roles.js ni styles.js touché.
Droits et SQL : hors de mon périmètre (C.aud-droits).
Arbre jetable, stubs non poussés : `stub-umf.py` (serveur Umfragen en mémoire), `stub-st.py` (statut).
Sonde `umf.mjs` : 14 tailles × clair/sombre, parcours réel 📎 › 📊 Umfrage → saisie (question longue, 3 réponses) → envoi → carte dans la bulle → vote → « Umfrage beenden ».

| Contrôle | Résultat |
|---|---|
| m-ST2 : Abbrechen / Speichern de Mein Status atteignables (clic d'essai Playwright) | 28/28 ok |
| m-ST1 : puce longue sur la bulle d'un collègue (CSS réelle) | passe à la ligne, jamais hors bulle ni coupée, 28/28 |
| Formulaire : rien hors cadre, boutons ≥ 32 px, Senden / Abbrechen / × atteignables | ok* |
| Carte : dans la bulle, réponses non coupées (retour à la ligne), vote 1 clic, Beenden atteignable, formulaire refermé | 28/28 |
| Défilement horizontal | 0 partout |
| Contraste carte, sombre | question 10.71, réponse 13.21, chiffres 7.2, indication 4.54 |
| Contraste carte, clair | question 8.82, réponse 16.34, chiffres 8.18, indication **3.12** (.fns) |

\* À 360 et 375, le premier clic d'essai sur × a été recouvert par la notification de cloche (`.nbell-ruf`, « Neue Benachrichtigung »).
Ce composant existe déjà en prod et n'est pas touché par le lot. La notification disparaît seule et se ferme par ✕. La sonde l'avait fait coïncider en défilant le × sous l'en-tête.
`umf-x.mjs` rejoue la scène à 320/360/375/390 : × atteignable, et le vrai clic retire bien la réponse (3→2).

Observation, non bloquante : l'indication « Eine Antwort wählen » utilise le jeton global .fns, à 3.12 en clair (texte d'aide, déjà ainsi en prod).

VERDICT : t-2 + t-1b ACCEPTÉ (UI/responsive) ; m-ST1 et m-ST2 corrigés.
