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
Page rechargée ou fermée pendant la coupure : la saisie reste sur l'appareil 24 h, pour le même compte, et part à la prochaine lecture du plan ; si un
champ se contredit, la valeur enregistrée reste et le bandeau nomme les deux, jusqu'à « Verstanden ». Un refus du serveur (droit, mois clos) n'est jamais rejoué. Pendant l'attente,
un double-clic sur « ＋ Schicht » ou « ＋ Baustelle » reste bloqué jusqu'au retour (la même garde qu'aujourd'hui, plus longue).

**Empfehlung: an**

**Banc** : `src/lib/__tests__/plan-funkloch-1223.test.js` ; essai à deux navigateurs : `scripts/planspiel-direkt-1223/zwei.mjs` (branche c4/direkt-k11-1223).
