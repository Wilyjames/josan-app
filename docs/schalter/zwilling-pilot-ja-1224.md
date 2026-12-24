# zwilling:pilot_ja_1224 — un Ablauf hängt : demander au profil qui le tient (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["zwilling:pilot_ja_1224"] = "an"`. Aucune migration.
Demande `concept:v2_audit11_1219`, `josan:zwilling_eins_1223`, `smart.staffelstab_lage` (la porte des questions entre profils).
Modules : `src/modules/zwillingNeu/ablaeufe/pilotFrage.js`, `PilotFrage.jsx` (neufs), des lignes changées en place dans `Ablaeufe.jsx`, deux lignes dans `ablaeufe.css`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → la feuille d'hier. Une question déjà partie reste chez son destinataire, il peut y répondre.

## Le défaut

Le moteur « pilot » du chapitre 11 (qui n'a pas attesté, ce qui attend derrière) n'avait pas d'écran. La feuille d'un Ablauf qui hängt disait pourquoi, sans rien proposer à la Leitung.

## Ce qui change, clé allumée

Leitwerk › Entscheidungen & Abläufe › un Ablauf « In Verzug » ou « Hängt » : « Ich schlage vor: Fuhrpark fragen, wann es weitergeht und was fehlt, denn … ». « Ja, fragen » envoie la question à ce profil (cloche et Lage, la porte de Wily « Frag die … ») ; la réponse revient au demandeur et se lit dans la feuille. « Rückgängig » la retire tant qu'elle est ouverte. L'état est relu au serveur : rouvrir la feuille ne redemande rien.

Rien pour Lohn, ni pour son propre profil, ni quand l'étape a déjà son geste (« Weitergeben », « Ja », « Erledigt melden »). La question suit la règle santé du destinataire. L'étape, son échéance et son porteur ne changent pas.

## Essais

`src/modules/zwillingNeu/ablaeufe/__tests__/pilot-frage-1224.test.jsx`.
