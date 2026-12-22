# planspiel:innen_modell_1222

**Clé** : `read_from["planspiel:innen_modell_1222"]` = "an". Livrée AUS. Clé commune des nouveaux intérieurs (contrat `docs/plan-1217/compte2/CONTRAT-INNEN-1222.md`, fenêtres INTERIEURS-3, INNEN-W1, INNEN-W2, INNEN-W3).
**Profil** : les profils qui ouvrent déjà le Planspiel ; chacun ne lit que ce que ses écrans lui montrent.
**Rückweg** : clé absente, illisible ou ≠ "an" → `host/innen.js#innenLesen` rend le modèle d'hier, sans champ de plus, et rien n'est lu. SQL : `update public.app_config set value = value - 'planspiel:innen_modell_1222' where key = 'read_from';`

**Pourquoi** : ordre du Chef (22.12) : l'intérieur d'un lieu est l'intérieur d'un vrai bâtiment, avec les vraies données.

**Ce que fait la partie W3** (Anträge, Finanzen, Kommunikation, Verwaltung, QM, Signale ; profils Geschäftsführung, Statistik, Projektleitung, Administration) :
- la sortie de l'intérieur porte en plus `modell1222` : la question du lieu, ses pièces dans l'ordre du travail, chaque objet dans une seule pièce avec sa cause, son responsable, son échéance, ses heures et ses conditions, la porte fermée d'un objet bloqué, la sortie vers le bâtiment suivant, et tous les contenus d'aujourd'hui replacés dans une pièce (`inhalte`) ;
- trois sources qui n'étaient pas lues : les Einweisungen (du Wochenplan), les coûts et le Defizit (la lecture de l'écran « Kosten & Erlöse », ses droits), la vraie file des Signale (la Glocke de la personne connectée).
**Ce que fait la partie W2** (Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft, Material) :
- le même champ `modell1222` pour ces cinq lieux : pièces dans l'ordre du travail, lits avec leurs sept nuits, trajets avec leurs places, véhicules avec leur semaine, besoin en matériel de la semaine contre le Lager et la Baustelle ; seulement les gestes possibles dans l'état de l'objet (un lit occupé ne propose plus « Auszug zurücknehmen ») ; contenus d'aujourd'hui sur le monde du banc : 374, retrouvés : 374 ;
- six sources qui n'étaient pas lues : Zuordnungen, Verträge et problèmes de l'Unterkunft (les problèmes seulement si `unterkunft:meldung_status` est AN), trajets écrits à la main et véhicules de la Fahrgemeinschaft, matériel du Wochenplan. Elles passent par la porte `planspiel:innen_quellen_1218` ; sans elle : « nicht gelesen » ;
- jamais un loyer, une Kaution, une adresse, un prix, le texte d'un signalement ; dans Kraftstoff, les montants déjà montrés par l'écran.

**Fichiers W2** : `host/innenW2Modell1222.js`, `host/innenModellW2Lesen1222.js`, `lesen/innen/modell1222/domaenen/` (fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft, material, `_*W2.js`).
**Bancs W2** : `host/__tests__/innen-w2-modell-1222.test.js`, `host/__tests__/innen-modell-w2-lesen-1222.test.js`, `domaenen/__tests__/`.

**Seule, cette partie ne change rien à l'écran** : le dessin des pièces est celui du socle (INTERIEURS-3).

**Rien d'inventé** : une lecture tombée ou un écran sans droit = « nicht gelesen », jamais 0. Lecture seule, aucune écriture. La paie, le motif d'une absence, le texte d'une Nachricht, la personne d'un accident ne sortent pas.

**Fichiers W3** : `host/innenW3Modell1222.js`, `host/innenW3Lesen1222.js`, `host/innenW3Auszug1222.js`, `lesen/innen/modell1222/domaenen/`.
**Bancs W3** : `host/__tests__/innen-w3-1222.test.js`, `lesen/innen/modell1222/domaenen/__tests__/` (UTC et Europe/Berlin).

## Pose — Empfehlung

**Empfehlung: aus** tant que le dessin des pièces n'est pas dans l'app ; ensuite **an**.
