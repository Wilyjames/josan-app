# `projekte:plan_ab_morgen_1223` : ce qui est déjà planifié pour un projet

**Clé** : `read_from["projekte:plan_ab_morgen_1223"] = "an"`, AUS par défaut (absente). Client seulement, aucune migration.
**Empfehlung: an.**

**Avant** : l'app compte à part les Schichten à venir d'un projet (`projektIst`, champ `vorschau`), mais aucun écran ne les montrait.

**AN** : sous les chiffres du projet, une ligne : « Ab morgen geplant: 4 Schichten · 32,0 h · 1.600,00 € — noch nicht erbracht, zählt nicht als Ist. »
Sans prix, pas de montant. Sans Schicht à venir, ou plan pas lu en entier, pas de ligne. Aucun calcul neuf, aucun droit neuf.

**AUS / Rückweg** : la ligne disparaît. **Source** : `fix/cockpit-k23-kachel-luecke` @2892a16e9c8.
**Banc** : `src/modules/projekte/__tests__/anciens-1223-spur.test.jsx`.
