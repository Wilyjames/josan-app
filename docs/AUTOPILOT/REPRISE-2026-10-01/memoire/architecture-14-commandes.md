---
name: architecture-14-commandes
description: §14.1/§14.2 livrés — comment ajouter un acte métier sans casser le contrat des sept étapes
metadata: 
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-07T13:49:23.991Z
---

Depuis le 07.08.2026, tout acte métier de josan-app passe par une **commande**
(`lib/befehle.js`). Une définition doit déclarer les sept étapes — `rechte`,
`pruefen`, `schreiben`, `auswirkungen`, `verlauf`, `meldungen`, `invalidieren` —
sinon elle **refuse de s'enregistrer au chargement du module**. Une étape sans
objet se déclare `OHNE("la raison")`.

**Why:** l'application faisait déjà ces sept choses, mais recopiées à la main
dans chaque repository et chaque écran ; c'est là que se logeaient tous les
oublis trouvés en cliquant (garde-fou jamais appelé, trace absente, cloche qui
reste). Le contrat rend l'omission impossible plutôt que détectable.

**How to apply:** un nouvel acte → `befehlDefinieren` dans
`lib/befehle.metier.js` (ou le `befehle.js` du module) ; son `bereich` doit
exister dans `SCHREIB_BEREICHE` (`lib/roles.js`) — c'est là que vivent TOUS les
droits d'écriture, plus jamais une liste de profils dans un JSX. La trace et les
cloches restent écrites par les repositories (point de passage unique du
magasin) : la commande le déclare en `OHNE`, elle ne les duplique pas.
Le banc `src/__tests__/architektur.befehle.test.js` garde le contrat.

Piège connu : le registre juge les doublons sur `bereich`+`titel`, pas sur le
nom seul — un module réévalué (HMR, import statique + dynamique) ré-enregistre
le même acte et doit reprendre sa place. Voir [[verification-navigateur-piege]].
