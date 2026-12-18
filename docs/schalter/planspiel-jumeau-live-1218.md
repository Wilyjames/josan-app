# planspiel:jumeau_live_1218

**Clé** : `read_from["planspiel:jumeau_live_1218"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/puls.js` rend une fonction d'arrêt vide : aucun abonnement, aucune minuterie, aucun import, aucune lecture ; la ville d'aujourd'hui, à l'octet (garde ⑦ étendue : `planspiel-1215-garde/garde-aus-octet-live.test.jsx`). Éteindre en cours de route : au prochain montage de la scène, le pouls ne redémarre pas ; la ville n'écrit rien, il n'y a rien à annuler.
N'agit que là où `concept:planspiel_1215` est « an » (onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Pourquoi** : ordre de la Chefin (18.12) — le Planspiel, jumeau en temps réel de toute l'application. Étude `docs/plan-1217/etude-v2/ETUDE-3-planspiel-temps-reel.md` (§D.3, §D.10, lots E1-E2), noms de clés validés par la coordination le 18.12.

**Ce que fait la clé**
- **E1 (ce lot)** : le « pouls » de la ville (`src/modules/planspiel1215/host/puls.js`) démarre au montage de la scène (`PlanspielBuehne`, `PlanspielTor.jsx` : deux lignes existantes complétées, l'import et le démarrage) et s'arrête au démontage. À E1 il est vide : démarrer / arrêter, rien d'autre.
- **E2 (lot suivant)** : il écoutera les sonnettes qui sonnent déjà dans l'app (`window.storage.subscribe`, Broadcast « zwilling », état « Ein Zustand », `rechte_rt`), regroupera (2 s ; 5 s sous charge), seulement ville à l'écran et onglet visible, gardera la relecture de 60 s comme filet et affichera « Live » / « Live unterbrochen seit hh:mm » / « Offline · Stand hh:mm ».
- Relevé de la garde ③ : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` ajoutés (décision de la coordination du 18.12), lecture seule, droits jugés au serveur, justification écrite dans le relevé (`nachtrag_1218`) ; aucune autre fonction.

**Ce que la clé ne fait PAS** : aucune écriture, aucun fait ni alerte produit (CV:958), jamais la paie, aucune clé interdite lue, aucune table ajoutée au Realtime.

**Bancs** : `src/modules/planspiel1215/host/__tests__/puls-1218.test.js`, gardes `planspiel-1215-garde/*` (dont `garde-serveur.test.js` et `garde-aus-octet-live.test.jsx`) et `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.
