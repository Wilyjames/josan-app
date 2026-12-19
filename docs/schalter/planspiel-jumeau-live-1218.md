# planspiel:jumeau_live_1218

**Clé** : `read_from["planspiel:jumeau_live_1218"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/puls.js` rend une fonction d'arrêt vide : aucun abonnement, aucune minuterie, aucun import, aucune lecture ; la ville d'aujourd'hui, à l'octet (garde ⑦ étendue : `planspiel-1215-garde/garde-aus-octet-live.test.jsx`). Éteindre en cours de route : au prochain montage de la scène, le pouls ne redémarre pas ; la ville n'écrit rien, il n'y a rien à annuler.
N'agit que là où `concept:planspiel_1215` est « an » (onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Profil** : Büro-Profile mit Planspiel („Mein Zwilling“, Reiter „Planspiel“) — Live-Zeile im Kopf der Stadt und gezieltes Neulesen; nur lesend, kein Lohn. Rechte unverändert.

**Pourquoi** : ordre de la Chefin (18.12) — le Planspiel, jumeau en temps réel de toute l'application. Étude `docs/plan-1217/etude-v2/ETUDE-3-planspiel-temps-reel.md` (§D.3, §D.10, lots E1-E2), noms de clés validés par la coordination le 18.12.

**Ce que fait la clé**
- **E1** : le « pouls » de la ville (`src/modules/planspiel1215/host/puls.js`) démarre au montage de la scène (`PlanspielBuehne`, `PlanspielTor.jsx` : deux lignes existantes complétées, l'import et le démarrage) et s'arrête au démontage.
- **E2 (lot « sonnettes », 18.12)** : AN, le pouls écoute les sonnettes qui sonnent DÉJÀ dans chaque session — `window.storage.subscribe` (canal `app_state_rt`), Broadcast privé « zwilling » (`zwillingEchtzeit`), magasin « Ein Zustand » (`zustandAbonnieren`), droits (`rechteAbonnieren`) — plus `online` / `offline` / `visibilitychange`. Aucun canal neuf, aucune table publiée.
  - Il **regroupe** : une relecture au plus par fenêtre de 2 s après la première sonnette ; relecture d'avant pas finie → 5 s. Sonnettes dédoublonnées par (source, clé).
  - Il ne relit que **ville à l'écran et onglet visible** ; onglet caché : 0 relecture, une seule au retour.
  - La relecture est **ciblée** (`host/pulsLesen.js`, `lesen/klingel.js`) : la clé qui a sonné → son domaine, tiré du registre de l'app (`src/data/quellenRegister.js`) → seules les lectures du Planspiel qui la lisent (dossiers : `state:ketten`, `state:koordination` ; Leitstand : `plan:week:*`, `state:ln`, `state:ist`, … ; Broadcast « zwilling » : les lectures `zwilling_*` + Leitstand ; droits : tout, comme après « Ja »). Une lecture qui tombe garde sa dernière valeur datée. Paie : jamais relue. Fuhrpark, Material, Unterkunft… : reconnus, aucune lecture encore (lot E5).
  - La minuterie de 60 s d'`appDaten.jsx` devient le **filet** : canal vivant → elle ne relit rien ; canal coupé → elle relit les dossiers comme aujourd'hui.
  - **Bandeau** dans l'en-tête de la ville (`docs/planspiel-1215/plan/p7-live.js`, généré dans `host/planspiel.gen.js` par `scripts/planspiel-1215/app-bauen.mjs`) : « ● Live · Stand hh:mm », « ▲ Live unterbrochen seit hh:mm · Stand hh:mm », « ■ Offline · Stand hh:mm », « ○ Live: nicht gemessen » (heure de Berlin ; « Stand » = dernière lecture réussie, sinon « nicht gelesen »). Réévalué à chaque événement réel (sonnette, relecture, online/offline, visibilité, battement de 60 s existant) : aucune minuterie de plus.
  - AUS : `appDaten.jsx` suit exactement le chemin d'aujourd'hui (`jumeauLiveAn()` faux : ni `pulsRelesen`, ni filet, ni `_teil`) ; `p7-live.js` ne pose rien tant que personne n'appelle `PL.liveZeigen`.
- Relevé de la garde ③ : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` ajoutés (décision de la coordination du 18.12), lecture seule, droits jugés au serveur, justification écrite dans le relevé (`nachtrag_1218`) ; aucune autre fonction.

**Ce que la clé ne fait PAS** : aucune écriture, aucun fait ni alerte produit (CV:958), jamais la paie, aucune clé interdite lue, aucune table ajoutée au Realtime.

**Bancs** : `src/modules/planspiel1215/host/__tests__/puls-1218.test.js`, `puls-sonnettes-1218.test.js`, `lesen/__tests__/klingel.test.js`, gardes `planspiel-1215-garde/*` (dont `garde-serveur.test.js` et `garde-aus-octet-live.test.jsx`) et `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — relectures ciblées sur des sonnettes qui existent déjà ; aucun canal neuf, aucune écriture. Le bandeau dit « Live: nicht gemessen » ou « Stand nicht gelesen » plutôt qu'une heure inventée. Verdict PLANSPIEL VERT (40 états, 0 erreur) ; paie jamais relue ; hors R3.
**À allumer avec** : rien d'obligatoire ; profite à `planspiel:baustellen_1218` et `planspiel:seit_blick_1218`. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:jumeau_live_1218' where key = 'read_from';` (le pouls ne redémarre pas au prochain montage).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ni paie ni projet relus.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : höchstens eine Neulesung je 2 s nach dem ersten Signal; Zeitgeber 60 s als Netz (siehe oben).
