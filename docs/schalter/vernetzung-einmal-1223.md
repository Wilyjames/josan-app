# `fix:vernetzung_einmal_1223` : un ordre échu n'est exécuté que par une session

**Empfehlung: an**, après la migration `20261223205000` (Z5-SERVER). Livrée AUS.

**AN** : avant d'exécuter un ordre « faellig », la session le réserve au serveur (120 s). Une seule gagne ; l'autre n'écrit rien et ce n'est pas une erreur. Le Stopp est relu à ce moment : l'ordre attend. Si une session réserve puis ne répond plus, l'ordre n'est pas refait seul : il devient « Nicht ausgeführt » (`unklar`) et une personne regarde. Exception : un geste marqué `wiederholbar`, vérifié rejouable, est refait.

**AUS** : le chemin d'hier, sauf pour les gestes marqués `reservieren` (ceux des projets, clé `vernetzung:wirkung_projekte_1217`) : ils réservent toujours, et ne s'exécutent jamais sans réservation.

**Migration absente** : clé AN, le chemin d'hier ; gestes `reservieren` : rien n'est exécuté, l'ordre reste « faellig ».
**Limite** : une app plus ancienne encore ouverte n'appelle pas la réservation.
**Rückweg** : clé sur « aus » ou enlevée, puis l'inverse de `20261223205000`.
**Bancs** : `src/lib/vernetzung/__tests__/vernetzung-einmal-1223.test.js`, `src/__tests__/p3-projekt-auto-1223/`.
