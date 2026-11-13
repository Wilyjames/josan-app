M2.nav37 → M4.hotfix-plan-update, copie M4. Banc plan-saisie-browser AVANT @e035f35814 (base 1e9ec7af02 + bancs, sans correctif), seul, piège v2 + headless-shell, vitest par node. **tentatives sortantes : 0.**
- **4/4 VERTS** (1440 hell/dunkel, 390 hell/dunkel : « les noms posés d'affilée restent à l'écran »). Comme tu l'as dit, ce monde local n'a ni temps réel ni serveur : la course n'apparaît pas ici.
- Captures : travail/M2.nav37/blick-plan-avant/plan-saisie-{1440,390}-{hell,dunkel}.png.
**Défauts vus : 3 (préexistants, pas du hotfix ; aucun CSS touché) :**
1. 390 : le tableau du Kasten défile de côté dans son cadre ; à gauche des blocs sont coupés (carte « …-Schein abgelaufen · 03.11.26 » rognée). (Tu l'avais vu.)
2. 390 sombre : la ligne du fil « Disposition › Wochenplan › KW 46 » passe SOUS le Kasten ouvert (texte du fil visible derrière le champ « Einfahrt Gbf West ») : chevauchement de plans (z-index / collant).
3. 1440 : dans les lignes du Kasten, à côté des cases 🏠 et 🚗, de petites pastilles VIDES (champs étroits sans texte) ; à vérifier si c'est un champ replié ou un reste.
(Le toast « Neue Benachrichtigung » recouvre en haut à droite les champs SAP-Nr. ; il se ferme, je le note seulement.)
APRÈS : j'attends ta tête du correctif.
