# Interrupteur `material:miete_ende_projekt_abschluss` — fin de Baustelle = clôture du projet (train 42)

14.11.2026, M1.ba-22, train 42. Décision du propriétaire, QCM n°2 du 14.11 07:29Z :
« Fin de Baustelle = clôture du projet. »
Client seul, aucune migration, aucun droit ne change, rien n'est stocké : c'est une LECTURE.
Code : `src/modules/material/mieteEndeProjekt.js` (la clé, `projektAbschlussTag`,
`projektEndeLeser`), lu par le juge unique `src/modules/material/mieteEnde.js`
(`mieteEndeLeser`, 4e argument `projekte`, optionnel).
Les écrans prennent la liste par `src/modules/material/useProjekteFuerEnde.js` — un seul
`queryKey` `["projekte"]`, celui que la maison emploie déjà, et un import DYNAMIQUE du dépôt
des projets (aucun asset neuf, borne `MAX_ASSETS` de `public/sw.js`).
Écrans concernés : `MaterialMiete.jsx`, `MaterialModulKopf.jsx`, `MaterialPostfach.jsx`,
`MaterialWocheRecap.jsx` (par `materialWocheAnomalien`).
Banc : `src/modules/material/__tests__/t42-miete-ende-projekt-abschluss.test.js` (14 cas).

## Ce que fait l'interrupteur
- AUS (défaut) : l'app du 11.11, au jour près. `useProjekteFuerEnde` ne lit MÊME PAS les
  projets (`enabled` faux) et rend `null` ; la fin d'une Baustelle garde ses deux sources,
  le dernier jour planifié et l'archive de la Baustelle (`baustellenArchiv` des Stammdaten).
- EIN (`"an"`) : une troisième date entre dans le même juge — la clôture du projet
  (`archiviert` / `archiviertAm`, posée par « Archivieren » dans Projekte, réversible).
  La règle du 11.11 ne change pas : le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ;
  sinon la PLUS ANCIENNE des dates connues, désormais trois. Un projet repris de l'archive
  (« Aus dem Archiv holen ») retire sa date. Plusieurs projets sur le même nom de Baustelle :
  la clôture la plus ancienne. Le nom est normalisé comme partout (espaces, casse).

Mesure d'origine : un projet clôturé dont la Baustelle n'avait pas été archivée À LA MAIN ne
donnait jamais « Baustelle beendet ». Le Mietmaterial resté dehors et la Kaution restée
« offen » ne remontaient nulle part. Sous EIN, la location reçoit « Baustelle beendet » au
lieu du simple doute « Baustelle nicht (mehr) im Plan ».

## Pourquoi une clé
Comportement neuf sur un juge déjà en prod (PROTOCOLE §5) : sous EIN, des locations qui ne
portaient aucun signal en portent un, et le compteur « fällig » de l'en-tête bouge. Cela
s'allume sur décision, pas à la pose.

## Contrôle avant d'allumer
- Contrôle visuel par nav37 / nav37b (règle du propriétaire du 13.11), à 390 et 1440 px,
  en clair et en sombre, AUS puis EIN :
  - Material › Mietmaterial › onglet « Übersicht » : le signal « Baustelle beendet » sur une
    location dont le projet est clôturé.
  - Material, en-tête du module : le compteur « fällig » (`MaterialModulKopf`).
  - Material › Postfach : l'entrée du signal.
- Vérifier avec le propriétaire la lecture retenue : cette clé AJOUTE la clôture du projet aux
  deux sources du 11.11, elle ne les remplace pas. Si le propriétaire veut que la fin vienne
  UNIQUEMENT de la clôture du projet, c'est le même fichier et le même banc — le juge change,
  et la clé reste.
