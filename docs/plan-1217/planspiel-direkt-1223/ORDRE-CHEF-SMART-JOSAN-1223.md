# DEUXIÈME ORDRE DU CHEF (23.12.2026, 08:45) → COORD4, compte 4 : le Smart et le Josan-Assistent, à 100 %, puis reliés au jumeau numérique

**Les mots du Chef, recopiés :**
> « Le smart de l app et tout son concept..ainsi que le josaan assistant de lapp doivent etre programmer a fond..je dis bien a 100% et ensuite joint au jumesu numerique..lautre fenetre peut le faire egalement »

« À 100 % » : plus une ligne « partiel ». « Ensuite joint au jumeau numérique » : Smart, Josan et le Zwilling ne sont plus trois choses à côté l'une de l'autre, mais une seule tête.

## Ce qui fait foi
1. `docs/KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md` (497 lignes, accepté ; les onze réponses du Chef au §15). C'est LE cahier.
2. `docs/KONZEPT-SMART-MITDENKEN-2026-09-30.md` : les **sept** dimensions (la section « 3 bis », dix de plus, est abandonnée par l'ordre 290). Et `…-CONCRET-FR-…`, les exemples.
3. `docs/ANFORDERUNGEN-WORTLAUT.md`, ordres 268, 274, 290, 380 à 387, 556 (« Josan nie oben »).
4. `docs/PLAN-SMART-1112.md` (595 lignes) : l'état lu dans le code **le 12.11.**, avec les listes FAIT / MANQUE / FAIBLE. Il a six semaines : point de départ, pas vérité.
Code : `src/modules/smart/` (44 fichiers, 5 212 lignes), `src/modules/assistent/` (48 fichiers, 5 927 lignes), `src/lib/smart/`, `src/lib/assistent/`, `src/modules/planspielFassung/josan/`. 51 clés `josan`, `assistent`, `smart` en production, 50 allumées ; `josan.arbzg_tor` reste éteinte (ordre du Chef).

## Étape A : le tableau, ligne par ligne (d'abord, en une heure ou deux)
Chaque phrase du V5 (§2 à §9, §12) et chaque dimension : **existe-t-elle aujourd'hui dans la tête `c8df5beecde`, où (fichier, ligne), pour quel profil, visible à quel écran, prouvée par quel test ?** Deux états seulement : FAIT avec preuve à l'écran, ou MANQUE. Le tableau va dans ce dossier, le Chef peut le lire.
À vérifier en premier, notés MANQUE ou FAIBLE le 12.11. : Verbunden montré sur 2 objets sur 8 (Baustelle, LN, Fahrzeug, Monat, Dossier, Dokument) · Audit-Probe absent du groupe SMART (§15 réponse 2) · ordres permanents sans moteur au serveur (§7.2 règle 6) · matin et soir pour chaque profil (§4.3) · livre des ordres et « Später » gardés sur un seul appareil · relais entre profils jusqu'au bout (§7.3) · les 16 fiches de profil complètes (§5) · le catalogue par domaine (§4.2, 157 lignes : chaque question a une vraie réponse) · la mesure du §12 (un chiffre qui dit si on « ressent » le Smart).

## Étape B : programmer tout ce qui manque
En parallèle, une fenêtre par bloc : (1) le catalogue des questions et la grammaire (§4.2, §6) ; (2) agir : ordres, exécution, relais, ordres permanents au serveur (§7) ; (3) les seize profils, matin et soir (§4.3, §5) ; (4) Verbunden et Herkunft partout (§2.4, §9) ; (5) la Lage et la bande « Josan denkt mit » (§2.2, §2.3) ; (6) Planungsassistent et Prüfassistent (§7.4, §7.5).

## Étape C : une seule tête avec le jumeau numérique
- **Les mêmes données** : Josan répond avec les Teile du direct (`planspielFassung/direkt/`) ou les mêmes calculs que la Lage. Même question, même chiffre, à l'écran, dans la réponse de Josan et dans la ville. Prouvé par un test par question chiffrée.
- **De Josan vers la ville** : « Was brennt heute? », « Wer kann am Donnerstag in … einspringen? », « Was passiert, wenn … ausfällt? » : la réponse nomme le cas, les options possibles (heures, véhicule, trajet, lit, Nachweis), et ouvre CE cas dans le Planspiel d'un clic. « Wenn? » se joue vraiment dans le moteur, en simulation.
- **De la ville vers Josan** : le bouton « Frage an Josan » de la page porte déjà la phrase (`josan/anschluss.js`) ; il doit aussi porter le cas ouvert, et la réponse en parler.
- **Une seule liste de ce qui attend une personne** : « Mein digitaler Zwilling », la Lage, la bande de Josan et la première page du Planspiel tirent la même liste dans le même ordre (voir `ORDRE-CHEF-ZWILLING-1223.md`, partie 1). Une chose réglée à un endroit disparaît partout.
- **Décider reste humain** : Josan prépare, la personne dit oui ; l'autopilote garde ses freins et ses niveaux (Zwilling-Steuerung).
- **Mémoire** : l'issue observée d'une décision est dans le même souvenir pour Josan et pour le Zwilling (`gedaechtnis`).

## Règles
Mêmes règles que l'ordre 1 : dit simplement, téléphone 360 × 780 d'abord, vite (aujourd'hui `josan_gedaechtnis_lesen` part 9 fois et `smart_konto_lesen` 6 fois en une ouverture : une fois suffit), en temps réel, « nicht gelesen » jamais un faux 0, le Smart ne met rien en haut de l'écran (ordre 556), la frontière des données du §10 (décision 56), aucune paie individuelle, aucun vrai nom ni montant dans un commit ou sur le bus.
Base : `reprise/c2-h96-tete-1223` @ c8df5beecde. Branches `c4/smart-josan-…-1223`. Clé `josan:zwilling_eins_1223`, livrée éteinte, je l'allume à la pose. Migrations à partir de `20261223300000`. PRÊT = sha + tests + captures dans `prets/COORD4.md`. Je pose en staging puis en production.
**Ordre 1 (écrans du Zwilling) et ordre 2 avancent en même temps, avec des fenêtres différentes.** Si le compte 4 n'a pas assez de fenêtres libres, dis-le dans `prets/COORD4.md` : je prends des blocs ici.
