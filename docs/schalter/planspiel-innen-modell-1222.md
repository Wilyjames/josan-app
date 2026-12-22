# planspiel:innen_modell_1222

**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des nouveaux intérieurs (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md`, fenêtres INTERIEURS-3, INNEN-W1, INNEN-W2, INNEN-W3).
**Profil** : les profils qui ouvrent déjà le Planspiel ; chacun ne lit que ce que ses écrans lui montrent.
**Rückweg** : clé absente, illisible ou ≠ "an" → `host/innen.js#innenLesen` rend le modèle d'hier, sans champ de plus, et rien n'est lu. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Pourquoi** : ordre du Chef (22.12) : l'intérieur d'un lieu est l'intérieur d'un vrai bâtiment, avec les vraies données.

**Ce que fait la partie W3** (Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale ; profils Geschäftsführung, Statistik, Projektleitung, Administration) :
- la sortie de l'intérieur porte en plus `modell1222` : la question du lieu, ses pièces dans l'ordre du travail, chaque objet dans une seule pièce avec sa cause, son responsable, son échéance, ses heures et ses conditions, la porte fermée d'un objet bloqué, la sortie vers le bâtiment suivant, et tous les contenus d'aujourd'hui replacés dans une pièce (`inhalte`) ;
- trois sources qui n'étaient pas lues : les Einweisungen (du Wochenplan), les coûts et le Defizit (la lecture de l'écran « Kosten & Erlöse », ses droits), la vraie file des Signale (la Glocke de la personne connectée).
**Ce que fait la partie W1** (Baustellen, eine Baustelle, Wochenplan, Berichte und LN-Management, Mitarbeiter, eine Person, Projekte, Sakra) :
- `modell1222` dans la même forme : pièces dans l'ordre du travail (de « Bedarf » à « Ablage »), couloirs (`achse.gaenge`), meuble de chaque pièce, porte fermée avec raison et responsable, pièce vide qui dit pourquoi ;
- le Sakra, « kein Inneres » hier, s'ouvre avec ses vrais objets (seul effet visible sans le dessin du socle) ;
- six sources qui n'étaient pas lues : Bestätigungen, Durchführung (sans le motif), état des Leistungsnachweise, signatures dans l'app, absences (personne et jour), droits d'écrire ; pour les Berichte, le lien compte → personne.

**Fichiers W1** : `host/innenW1Modell1222.js`, `host/innenW1Lesen1222.js`. **Bancs W1** : `host/__tests__/innen-w1-modell-1222.test.js`, `host/__tests__/innen-w1-lesen-1222.test.js`.

**Seules, ces parties ne changent rien à l'écran** : le dessin des pièces est celui du socle (INTERIEURS-3).

**Rien d'inventé** : une lecture tombée ou un écran sans droit = « nicht gelesen », jamais 0. Lecture seule, aucune écriture. La paie, le motif d'une absence, le texte d'une Nachricht, la personne d'un accident ne sortent pas.

**Fichiers W3** : `host/innenW3Modell1222.js`, `host/innenW3Lesen1222.js`, `host/innenW3Auszug1222.js`, `lesen/innen/modell1222/domaenen/`.
**Bancs W3** : `host/__tests__/innen-w3-1222.test.js`, `lesen/innen/modell1222/domaenen/__tests__/` (UTC et Europe/Berlin).

## Pose — Empfehlung

**Empfehlung: aus** tant que le dessin des pièces n'est pas dans l'app ; ensuite **an**.
