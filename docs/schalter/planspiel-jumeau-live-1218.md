# planspiel:jumeau_live_1218

**Clé** : `read_from["planspiel:jumeau_live_1218"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/puls.js` rend une fonction d'arrêt vide : aucun abonnement, aucune minuterie, aucun import, aucune lecture ; la ville d'aujourd'hui, à l'octet (garde ⑦ étendue : `planspiel-1215-garde/garde-aus-octet-live.test.jsx`). Éteindre en cours de route : au prochain montage de la scène, le pouls ne redémarre pas ; la ville n'écrit rien, il n'y a rien à annuler.
N'agit que là où `concept:planspiel_1215` est « an » (onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Pourquoi** : ordre de la Chefin (18.12) — le Planspiel, jumeau en temps réel de toute l'application. Étude `docs/plan-1217/etude-v2/ETUDE-3-planspiel-temps-reel.md` (§D.3, §D.10, lots E1-E2), noms de clés validés par la coordination le 18.12.

**Ce que fait la clé**
- **E1** : le « pouls » de la ville (`src/modules/planspiel1215/host/puls.js`) démarre au montage de la scène (`PlanspielBuehne`) et s'arrête au démontage.
- **E2** : AN, `puls.js` charge son morceau `host/pulsLive.js` (import à la demande, jamais clé AUS) qui écoute les sonnettes qui sonnent DÉJÀ dans l'app — ① `window.storage.subscribe` (app_state_rt), ⑥ `zwillingEchtzeit` (Broadcast « zwilling », si `zwilling:ein_zustand_1213` est AN), le magasin `zustandAbonnieren`, ② `rechteAbonnieren` (rechte_rt) : 0 canal neuf, 0 table publiée, 0 fonction serveur.
  · chaque sonnette est rangée par domaine par `lesen/klingel.js` (pur ; table tirée de `src/data/quellenRegister.js`) ; la paie ne réveille jamais la ville ;
  · regroupement : une relecture au plus par fenêtre de 2 s (5 s si la fenêtre d'avant a reçu plus de 10 sonnettes), une à la fois ; seulement ville à l'écran et onglet visible ; hors ligne : rien, la dernière image datée reste ;
  · la relecture passe par les portes d'aujourd'hui (`host/appDaten.jsx`, clé AN seulement) : les dossiers en cours (la même lecture que la relecture de 60 s) ; tout l'onglet si les droits ont changé ;
  · le bandeau, entre les onglets et la ville : « ● Live » · « ⚠ Live unterbrochen seit hh:mm » · « ⊘ Offline · Stand hh:mm » (heure de Berlin ; « Stand » = dernière relecture réussie) ; « … Live wird verbunden » au démarrage ;
  · le filet : la relecture de 60 s d'`appDaten.jsx` ne tourne plus quand le canal est vivant ; canal refusé, fermé ou hors ligne → elle reprend ; retour du canal → une relecture.
  · Montage : `PlanspielTor.jsx` 3 lignes existantes complétées (import, démarrage, bandeau), `appDaten.jsx` 4 (import, relecture des dossiers, filet, relecture complète) ; aucune ligne ajoutée.
- Relevé de la garde ③ : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` ajoutés (décision de la coordination du 18.12), lecture seule, droits jugés au serveur, justification écrite dans le relevé (`nachtrag_1218`) ; aucune autre fonction.

**Ce que la clé ne fait PAS** : aucune écriture, aucun fait ni alerte produit (CV:958), jamais la paie, aucune clé interdite lue, aucune table ajoutée au Realtime.

**Bancs** : `src/modules/planspiel1215/host/__tests__/puls-1218.test.js`, `puls-live-1218.test.js` (horloge simulée), `puls-1218-chromium.test.js` (captures `docs/v2-1217/live/captures`), `src/modules/planspiel1215/lesen/__tests__/klingel-1218.test.js`, gardes `planspiel-1215-garde/*` (dont `garde-serveur.test.js` et `garde-aus-octet-live.test.jsx`) et `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.
