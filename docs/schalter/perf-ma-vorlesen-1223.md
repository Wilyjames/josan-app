# perf:ma_vorlesen_1223 — le téléphone du Mitarbeiter lit ses données pendant que le code arrive

**Clé** : `read_from["perf:ma_vorlesen_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : Mitarbeiter seulement. Aucun écran, aucun mot, aucun droit changé.

**Pourquoi** (mesuré, 360×780, processeur ×4, 4G) : les données n'étaient demandées qu'une fois tout le code arrivé, à 4,7 s, puis en cinq vagues l'une derrière l'autre. Ce sont pourtant chaque fois les mêmes demandes.

**Ce que fait la clé** (`src/lib/vorLesen1223.js`)
- L'appareil retient les demandes de lecture du dernier démarrage de ce compte : adresse et corps. **Jamais une réponse, jamais une photo**, 48 demandes et 36 000 signes au plus (24 jusqu'au 24.12. : la fin du démarrage n'y tenait pas).
- Au démarrage suivant elles partent ensemble : les droits dès que la carte des clés est lue, le reste dès que le canal du direct est branché. Ce canal est celui de l'app ; il s'ouvre seulement plus tôt.
- Si l'app fait exactement la même demande, elle reçoit la réponse déjà partie. Sinon rien ne change.
- Une demande partie pour rien n'est plus relancée.

- Depuis le 24.12. (Z1) : si cet appareil a lu la clé « an » la dernière fois (`GEMERKTE_SCHALTER`), elles partent dès que la session est là, sans attendre la carte des clés (84 Ko). La carte dit ensuite autre chose : tout s'arrête et la liste s'efface.

**Ce qui protège** : la fenêtre de lecture de la maison (`leseFenster.js`). Une écriture, une erreur, un signal du direct, un autre canal, 15 s, une déconnexion, un autre compte → l'app redemande. Le serveur juge les droits à chaque demande.

**Mesuré** (`scripts/app-start-1223/ma-erst.mjs`, monde de banc, clés de la prod) : voir la fiche `perf-ma-leicht-1223.md`.

**Remesuré le 24.12.** (app montée, serveur qui répond en parallèle, six ouvertures, médiane, sans la photo ni les fils de Chat des Einsätze, lus exprès après) : 70 ms par aller-retour 1,5 → 0,38 s ; 300 ms 3,4 → 0,61 s. Le canal du direct s'y branche sans délai : en vrai, compter un à deux allers-retours de plus.

**Pas essayé** : vraie base, vrai téléphone. Tout premier démarrage d'un appareil : rien n'est encore retenu, c'est comme hier. Après une mise à jour de l'app la liste reste valable.

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant, et la liste quitte l'appareil.

**Empfehlung: an**

**Bancs** : `src/__tests__/start-ma-leicht-1223/vor-lesen.test.js`.
