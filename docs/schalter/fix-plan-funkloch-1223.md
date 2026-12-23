# fix:plan_funkloch_1223 — la saisie du Wochenplan faite pendant une coupure de réseau n'est plus perdue

**Clé** : `read_from["fix:plan_funkloch_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien sur la paie.

**Rückweg** : « aus » ou absente → le chemin d'hier, à l'identique. Une saisie encore gardée sur l'appareil n'est alors plus reprise d'elle-même ;
le dépôt du dernier souffle (« wartet auf dein OK ») reste.

**Pourquoi** : mesuré à deux navigateurs sur la version en service (c38833ce6b3, clés de la prod, base inventée) : 8 s sans réseau, un champ tapé,
retour du réseau → le serveur ne reçoit jamais rien et l'écran revient à l'ancienne valeur, alors que le bandeau dit « Deine Eingaben werden
gespeichert und später gesendet ». L'écriture tombait à sa relecture, la file (`src/lib/schreibfile.js`) oubliait la valeur, et la relecture de
fond remettait l'ancienne à l'écran.

**Ce que fait la clé** (`src/lib/planFunkloch.js`) : une écriture tombée faute de réseau attend et repart au retour, fusionnée sur la base du moment
de la saisie. Le travail d'un collègue reste ; le même champ changé des deux côtés ouvre le choix habituel (« Meine behalten / Die andere behalten »).
Page rechargée ou fermée pendant la coupure : la saisie reste sur l'appareil, pour le même compte, et part à la prochaine lecture du plan ; si un
champ se contredit, la valeur enregistrée reste et le bandeau nomme les deux, jusqu'à « Verstanden ».

**Rien ne s'oublie en silence** : semaine illisible ou erreur passagère du serveur (5xx, délai, collision) → la saisie reste sur l'appareil, le bandeau le
dit, nouvel essai à la lecture suivante. Refus définitif (droit, mois clos, Plansperre) → jamais rejoué, valeur et motif au bandeau. Plus de 24 h → pas
envoyée, dite au bandeau avec sa valeur. Semaine montrée depuis la copie de l'appareil (aucune lecture du serveur, donc pas de fusion possible) → la
saisie se dépose dans la file « wartet auf dein OK ».

**Serveur en panne, réseau présent** (A1, 23.12) : une réponse 5xx (ou 429) comptait comme un refus, la saisie était oubliée au rechargement. Elle attend
maintenant comme pendant une coupure : bandeau « noch nicht gespeichert » avec la valeur, nouvel essai de lui-même (5 s, puis de plus en plus espacé, 60 s au
plus), aussi après un rechargement. Vu dans l'app montée avec `start_wiederholt_1223` : écriture en panne, puis serveur entier en panne, page rechargée,
collègue qui change une autre case entre-temps : une seule écriture, les deux saisies là. Un refus (droit, mois clos, Plansperre) reste un refus.

**Boutons** : dès que l'écriture n'attend plus que le réseau, un bouton (« ＋ Schicht », « ＋ Material ») ou une carte de l'assistant reprend la main, et
l'échange se confirme sans attendre le serveur, comme hors ligne avant.

**Page rechargée, puis écran de panne à l'ouverture** (23.12) : le plan pouvait être lu avant les clés ; la saisie restait sur l'appareil jusqu'au chargement
suivant, et le bandeau pouvait dire « NICHT gespeichert ». Elle part maintenant dès que les clés arrivent, et ce bandeau s'en va. Les clés arrivent en secondes
avec `start_wiederholt_1223`, au bout de 5 minutes sans elle : allumer les deux ensemble.

**Empfehlung: an**

**Banc** : `src/lib/__tests__/plan-funkloch-1223.test.js`, `src/data/__tests__/plan-funkloch-nachholen-1223.test.js` ; essai à deux navigateurs : `scripts/planspiel-direkt-1223/zwei.mjs` (branche c4/direkt-k11-1223).
