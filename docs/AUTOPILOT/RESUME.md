# ⛔ CAMPAGNE V6 ARRÊTÉE LE 28.08.2026 — DÉCISION DE LE PROPRIÉTAIRE

Verbatim : « la v6 s arrete des maintenant..on fini de construire
completement la v10 et elle commence.. » puis « a) toutes les corection
a faire a la v6 seront faites dabord a la v10 avant le debut des test.. ».

L'arrêt est exécuté : fichier STOP posé (docs/AUTOPILOT/local/STOP),
processus abattus (superviseur, worker 88 en plein tick, serveur
navigateur, port 8931 fermé), la tâche planifiée « Josan Marathon v6 »
subsiste faute de droits admin mais chaque déclenchement lit STOP et se
couche aussitôt ; sa suppression est un geste admin de le propriétaire, sans
urgence.

HÉRITAGE : tout ce qui est en vol passe à la v10 (docs/AUTOPILOT/V10/
REVIERE.md, gardes G6 et G7 ; répartition dans ZUTEILUNG.json). Le
worker 88, tué en plein chantier Q13 (« hoch » = devoir d'un wichtig),
laisse dans l'arbre des modifications NI COMMITÉES NI JETÉES
(notifications/logic.js, push.js, supabase/functions/push-dispatch entre
autres) : matière d'ADOPTION pour la pré-phase corrections de la v10,
qui doit finir TOUTES les corrections de la file avant d'ouvrir la
Campagne Zéro. Aucun registre n'est supprimé : ils sont les sources des
gardes de complétude.

Ce fichier cesse d'être une capsule vivante ; il est l'acte de clôture
posé au-dessus de la dernière capsule, conservée telle quelle ci-dessous.

---

PROTOCOL=v6
PHASE=**MODE `RETEST`.** File recomptée À LA COLONNE D'ÉTAT après clôture : **21 lignes `OPEN`** — **0 `P0`, 0 `P1`, 4 `P2`, 17 `P3`**. La seule `P1` du tick précédent est **FERMÉE** ; +3 lignes neuves (une corrigée en cours de tick, voir ⑦).
CURSOR=⭐ **`RETEST-QUEUE`, la première `P2` `OPEN` : « `hoch` porte le devoir d'un `wichtig`, chez les QUATRE consommateurs (Q13 tranchée = (a), Wortlaut 173) ».** **DÉSIGNÉE PAR SON TITRE, JAMAIS PAR SON NUMÉRO DE LIGNE.** §8 : plus aucune `P0` ni `P1` ne la précède.
STATUS=✅ **`RETEST` `P1` FERMÉE — `PASS-JOUÉ`, DÉFAUT `n°343` CORRIGÉ, DÉPLOYÉ ET RE-MESURÉ.** Unité : « la porte du planning EXIGE un salarié enregistré (Q17 = (c), Wortlaut 171) ». Corps complet : `SZENARIEN.md` § RETEST `P1` — LA PORTE DU PLANNING EXIGE UN SALARIÉ ENREGISTRÉ.
  **① ROUGE-AVANT = UNE VRAIE ÉCRITURE EN BASE.** Sur `index-D_D51S9V.js`, le nom **inventé** `P-N343-ERFUNDEN` (aucun des 69) est accepté sans un mot dans `P-TEST13-BAU · KW 09 · lundi` : `PATCH plan:week:01.03-07.03.27 version=eq.10 => 200`. **Famille (ii)** : `darfEingeplantWerden` rendait `unbekannt:true` depuis U0.2 et **personne ne le lisait**.
  **② LE BALAYAGE TROUVE 4 NOMS LIBRES, PAS 2.** La mesure du 22.08 en comptait 2 (`P-TEST13-MA`) ; chaque occurrence porte **deux** champs, et `abgerechnet = P-TEST13-ABR` n'avait jamais été nommé — c'est même **lui** que `personDerZelle` rendait (`abgerechnet` prime). **Les 4 nettoyés** par le chemin de l'app. `Lohn ≈ 0,00 €` **avant et après**, sur les deux semaines.
  **③ LE NOM VOYAGE JUSQU'À LA PORTE, À CÔTÉ DE `ma` ET NON À SA PLACE** — sinon un fantôme entre dans `gemeldet` derrière un `abgerechnet` réel. **DÉCISION DÉCLARÉE** : le verrou ne s'arme que si l'effectif est chargé (`roster.length > 0`), sinon un contexte non chargé bloquerait tout le plan. **Aucun libellé neuf** : les deux chaînes sont déjà traduites dans les 5 langues.
  **④ BALAYAGE DE FAMILLE — 4 portes corrigées ou vérifiées, 1 laissée ouverte À DESSEIN** : cellule (`setP`), Team vom Vortag, assistant (`tuerLage`) → corrigées ; Schichttausch → **sûre par construction, vérifiée** (`App.jsx` l.1451 lève si absent) ; **import de classeur / restauration → NON fermé**, motif écrit et **ligne `P3` ouverte** (fermer ferait disparaître en silence des noms d'un fichier chargé).
  **⑤ VERDICT À L'ÉCRAN, chunk neuf `index-YOTPyCnD.js`** (vérifié par `script[src]` ET `performance`) : toast `⛔ P-N343-ERFUNDEN kann nicht eingeplant werden — Kein Mitarbeiter mit diesem Namen`, **cellule vide**, geste **répété**, **0 `PATCH`** (8 `GET`, version figée à 12). La `Funktion` de la même cellule reste modifiable (`PATCH` v12→13→14) : **seuls les NOMS sont gardés**.
  **⑥ CONTRE-ÉPREUVE `A → B → A′` JOUÉE ENTIÈREMENT** : décor `P-*` réversible sur le Mitarbeiter **de campagne** `T14-MA-B` (4 documents `P-N343-DOK`) → `NICHT PLANBAR (69)` **reste (69)** tant qu'ils sont `noch nicht kontrolliert`, puis `✓ geprüft` × 4 → **(68)** → la **même cellule ACCEPTE** (`0:00 h → 7:30 h geplant`, `PATCH version=eq.14 => 200`, **aucun toast**), assistant `0 · ⛔ 69` → **`1 · ⛔ 68`** → **tout rendu** : 4 documents supprimés, `P-N343-DOK` **0 occurrence**, retour à **(69)** avec les **4 mêmes motifs**.
⚠ **⑦ UNE ERREUR DE MA PART, CORRIGÉE DANS LE MÊME TICK, ET JE LA LAISSE VISIBLE.** J'avais d'abord écrit dans les registres que la branche « accepté » était injouable parce qu'une ligne `P0` « DOCUMENTS PFLICHT → PLANNING » serait **ouverte**. **Elle est `CLOSED`** (file l.19). Le fait réel : les 69 sont bloqués par des documents Pflicht manquants — un **état d'exploitation**, pas un défaut — et il se lève par un décor de campagne réversible. J'ai **réécrit** le bloc ⑥ de `SZENARIEN`, la ligne de file et `WORTLAUT-COVERAGE`, puis **joué** la contre-épreuve.
LAST_CLOSED=✅ **`RETEST-QUEUE` `P1` « la porte du planning EXIGE un salarié enregistré (Q17 = (c), Wortlaut 171) » → `CLOSED`, `PASS-JOUÉ`, défaut `n°343`.**
NEXT_DEFECT=**n344** (`n343` consommé ce tick).
LAST_COMMIT=**`0aa7dde8`** (code + banc) puis **`ccdb02c2`** (registres) · **POUSSÉS** sur `origin/v2-socle` (`4b1113e3..ccdb02c2`). ⚠ **le propriétaire a poussé SIX commits `V10 phase A` dans le même arbre pendant ce tick** — ils sont intercalés entre mes deux commits ; **rien n'est perdu** (`0aa7dde8` vérifié ancêtre de `origin/v2-socle`), mais c'est la preuve, une fois de plus, qu'une ligne se désigne par son **titre**. LAST_BUILD=**`index-YOTPyCnD.js`**, Version ID `f3baff49-d486-434f-af96-f798d7bd9503`.
✅ **PIPELINE COMPLÈTE** : `eslint` sur les 4 fichiers touchés **0 erreur** · `vitest` **598 fichiers / 9 181 tests, tous verts** · build propre · `npm run deploy` **réussi** · rechargement + chunk neuf vérifié · cas échoué **rejoué** · cas voisin (documents) **rejoué**.
✅ **BANC `n343` DEUX ÉTAGES, ROUGE-AVANT MESURÉ** : **7 échecs / 3 verts** avant (les 3 verts sont les garde-fous qui ne devaient PAS bouger), **10/10** après. UNIT ①..⑥ · KETTE ⑦..⑩ avec `lib/vortag.js`, `lib/planungsAssistent.js`, `lib/woche.js#weekEinsaetze` (l'heure refusée n'entre jamais dans ce que le Lohn compte).
AUTH_STATE=✅ **AUTHENTIFIÉ** — session survivante au rattachement (le serveur navigateur avait redémarré : un seul onglet `about:blank`). **AUCUN `AUTH_BOOTSTRAP`, aucun secret approché**, `input[type=password]` **0** — jamais tombé sur l'écran de connexion, donc **rien à caviarder**.
OPEN_RESERVES=**inchangées**, aucune neuve. La « réserve » que j'avais ouverte au tick a été **levée par la mesure** (⑥) et remplacée par une ligne `P3` d'information.
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · REOPENED_TESTS=aucun
OPEN_RETESTS=**21 `OPEN`** — **0 `P0`, 0 `P1`, 4 `P2`, 17 `P3`** (une `P1` fermée, **+3 neuves** : la 5ᵉ porte laissée ouverte, l'information sur la contre-épreuve, et la ligne héritée du tick précédent). STALE_PASSES=**AUCUN** — la porte garde son comportement pour tout appelant qui ne passe pas de `name`, et la suite complète est verte **sans une seule retouche de banc existant** (`u0-2-eine-tuer` F6 et `n189` compris). FLAKY_BLOCKERS=aucun.
⚠ **OBSERVATION, NON RETENUE COMME DÉFAUT** : console = **1** erreur, `[realtime] app_state_rt : Kanal abgewiesen (CHANNEL_ERROR) — socket closed: 1006`. C'est l'app qui **rapporte elle-même** (correctif `n°342`) une coupure websocket et bascule sur le filet de 15 s. Elle est apparue **AVANT** le déploiement, avec un `ERR_NAME_NOT_RESOLVED` : panne réseau de la machine. **Les données passent** : réseau final **6 310** requêtes, **6 309** `/rest/v1`, **0 × 4xx/5xx**. Si elle revient au prochain tick **sans** coupure DNS, elle mérite d'être nommée.
⚠ **CE QUI N'EST PAS À MOI.** `docs/ANFORDERUNGEN-WORTLAUT.md` : **LU seulement** (l.3740-3751), jamais écrit. Aucune règle d'affaires posée dans un registre : la question « que doit faire un IMPORT d'un nom sans dossier » est **inscrite en file avec ses trois branches et SANS recommandation**. Les documents Pflicht des 69 salariés réels n'ont **pas été approchés**.
⚠ **NE JAMAIS COMMITER** les fichiers de le propriétaire (`.claude/launch.json`, `package.json`/`package-lock.json`, `capacitor.config.json`, `friday-card.json`, le `.docx`, `docs/AUTOPILOT/V10/`) ni les captures/vidages déposés à la racine par l'outil navigateur (`l213-*.jpeg`, `l213-*.txt`, `l213-*.json` ce tick).
⚠ **LEÇON DU TICK, À NE PAS REPERDRE.** ① **Un toast vit deux secondes : la capture d'écran ne l'attrape pas** (`TimeoutError: element is not visible`). Poser un `MutationObserver` **passif** sur `.toasts`, lire le texte, **retirer la sonde dans le même tick**. ② **Vérifier l'état d'une ligne de file AVANT de s'appuyer dessus** : j'ai cité une `P0` « ouverte » qui était close depuis le 22.08, et j'ai bâti une réserve entière dessus. Une colonne d'état se lit, elle ne se suppose pas.
NEXT_ACTION=⭐ **MODE `RETEST` — prendre la première `P2` `OPEN` « `hoch` porte le devoir d'un `wichtig`, chez les QUATRE consommateurs (Q13 tranchée = (a), Wortlaut 173) », lue VERBATIM, ET LIRE D'ABORD LA CLAUSE 173 DU WORTLAUT** (l.3770-3785, en **lecture seule**). ① Aucune `P0` ni `P1` ne la précède. ② **AVANT TOUTE MESURE, RELIRE `git log --oneline -6`** : le propriétaire écrit dans ce même arbre (`ce765192 KONZEPT V10` est arrivé pendant ce tick) — les numéros de ligne ne valent rien, les **titres** oui. ③ Cette ligne exige **un re-déploiement de la fonction Edge `push-dispatch`** et la vérification de sa version en prod : ne pas l'oublier. ④ **NE PAS réactiver de compte.** ⑤ Le prochain défaut porte **`n344`**.
