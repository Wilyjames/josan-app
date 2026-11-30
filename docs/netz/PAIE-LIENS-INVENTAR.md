# Réseau Zwilling : inventaire des liens de PAIE (niveau 0)

M9 P4, 30.11.2026, sur la base de m3/train49 @eab71a3d38.

C'est un INVENTAIRE et une PROPOSITION. Rien n'est appliqué. La proposition chiffrée par lien (id → stufe) est dans
`docs/netz/PAIE-LIENS-VORSCHLAG.json`. Aucun code ni aucune base ne la lit. Le passage au niveau 1 est une décision
de la propriétaire, que la coordination lui remonte.

Ce document ne contient aucun montant, aucun nom et aucune donnée réelle.

## 1. Le périmètre exact

- `DRAHT_VORSCHLAEGE` (src/lib/zwilling/drahtVorschlaege.js:217) compte 162 liens :
  - les 160 du fichier D1 (`draht-entscheidungen-20261128.json`) ;
  - les deux liens `NACH_D1`, S96 et S97 (:224).
- **11 liens** portent `schutz: ["paie"]`. Ce sont exactement les 11 qui ont, dans le fichier D1, la décision « ja, stufe 0 ».
- Aucun lien `NACH_D1` ne touche la paie.
- Aucune règle `regel:` de la file n'a le stand « paie » parmi les sources citées : la garde de verdrahtung.test.js:276 est vide.

Un lien de paie est coupé DEUX fois :

1. **Dans le noyau.** `SCHUTZ.paie = STUFE.AUS` (verdrahtungKern.js:43). `stufeVon` plafonne à 0 quel que soit le
   réglage (:353-360), et `reaktion` saute tout lien à 0, « melden » compris (:392).
2. **Dans la base.** La décision D1 vaut « stufe 0 ». Le passage serveur la lit dans `tagesbericht_netz_lage`
   (20261128900300:144).

Pour qu'un lien de paie passe au niveau 1, il faut donc les DEUX gestes ci-dessous. Aucun n'est fait ici.

- **(i) Un changement de CODE :** retirer `"paie"` du `schutz` de ce lien dans drahtVorschlaege.js. Il faut aussi
  réécrire les deux bancs qui l'interdisent aujourd'hui :
  - netz-lauf.test.js:76-80, « la paie ne produit aucune ligne » ;
  - verdrahtung.test.js:276, « tout lien qui touche la paie est coupé ».
- **(ii) Une DÉCISION :** « ja, stufe 1 » par `tagesbericht_draht_entscheiden`.

Ce que le serveur voit (netzLauf.js:8-16, lage 20261129900100) :

- les Glocken : le TYPE et l'id d'objet (`quelle_id`) seulement (:64-69) ;
- les dossiers `funktion_folge` : le modèle, la clé d'Anlass et l'état des étapes (:71-80) ;
- le calendrier et les jours fériés (:44-48) ;
- les faits D2 des groupes `fuhrpark`, `rechnung`, `verwaltung`, `projektierung` et `plan` (netzLauf.js:33).

Il n'existe pas de groupe « antrag » : la décision G2 l'exclut parce qu'il toucherait Urlaub et Abwesenheit
(netzLauf.js:32).

## 2. Les 11 liens

Légende :

- **(a)** : le lien peut-il passer au niveau 1 sans lire ni montant ni donnée personnelle ?
- **(b)** : la source qu'il lit ;
- **(c)** : lui faut-il un signal neuf, c'est-à-dire une migration ?

« Réponse D1 » = la décision posée le 28.11.

| id | de → vers | frage / wenn (code) | réponse D1 | (a) | (b) source | (c) | proposé |
|---|---|---|---|---|---|---|---|
| S05 (:35) | `glocke:antrag_krank` → `abwesenheit_ersatz` | frage « Krankmeldung ist ein Abwesenheits-Signal: nur als Name » | ja, stufe 0, « nur als Name » | **non utile** | la Glocke `antrag_krank` n'est émise QUE par la démo (notifications/repository.js:112). En prod, une Krankmeldung sonne en `antrag_neu` (App.jsx:19758 ; abwesenheit/wirkung.js:142), dont l'objet `antrag:<id>…` (antraege/logic.js:387) ne dit pas le type | oui, s'il fallait une source vivante (« Krankmeldung offen »), mais c'est une donnée de santé et S03 (`glocke:ma_absage`) démarre déjà le même Ablauf | 0 |
| S06 (:36) | `glocke:krank_aus_durchfuehrung` → `abwesenheit_ersatz` | — | ja, stufe 0 | **non** | Glocke via la lage. L'objet vaut `krank-aus-durchfuehrung:<id>`, mais au repli `…:<NOM>:<jour>` (abwesenheit/ausDurchfuehrung.js:24 et :39-40). Le MÊME type sert au RETRAIT du constat, `krank-df-zurueck:<NOM>:<jour>` (durchfuehrung/repository.js:352) : le fait contraire démarrerait l'Ablauf | pas de migration, mais une correction de l'ÉMETTEUR (code paie abwesenheit/durchfuehrung : un id sans nom, un type distinct pour le retrait). C'est un brief à part | 0 |
| S08 (:38) | `glocke:antrag_neu` → `urlaub_antrag` | wenn « Antragsart Urlaub », `serverPruefbar: false` | ja, stufe 0 | **oui, mais pas par ce lien** | aujourd'hui : `antrag_neu`, au type illisible et une Glocke par profil, donc plusieurs objets pour une demande. Source sûre possible : `antraege_kv_eintraege` (20261027020700:40), avec les colonnes `quelle = 'state:antraege'`, `typ = 'urlaub'`, `status` (« eingereicht »…), `eintrag_id` et `updated_at`. Jamais `daten` | **oui** : un signal neuf « Urlaubsantrag offen seit N Tagen » (migration + inverse + clé AUS), un groupe D2 neuf (contre G2, netzLauf.js:32) et un lien NEUF (`ereignis:…` → `urlaub_antrag`). S08 resterait à 0 (serverPruefbar) | 0 (le lien) |
| S09 (:39) | `glocke:vorschuss` → `vorschuss` | — (schutz paie + geld) | ja, stufe 0 | **oui, mais pas par ce lien** | aucune Glocke de type `vorschuss` n'est émise : le type figure seulement dans la liste de notify/index.ts:195, et `typ: "vorschuss"` à antraege/repository.js:923 est un `ref` de journal. Un Vorschuss neuf sonne en `antrag_neu` (antraege/repository.js:426). Source sûre possible : `antraege_kv_eintraege`, avec `quelle = 'state:sonstige_antraege'`, `teil = 'antraege'`, `typ = 'vorschuss'`, `status` et `eintrag_id`. JAMAIS `betrag` | **oui** : un signal neuf (migration) et un lien neuf. Comme c'est de l'argent (`geld`), le plafond reste 1 | 0 (le lien) |
| S47 (:71) | `kalender:monatlich` → `monatsabschluss_lohn` | — | ja, stufe 0 | **OUI** | rien de la paie : le calendrier `kalenderFaellig` (netzLauf.js:123) et les jours fériés de la lage (20261129900100:44-48). La proposition dit « monatlich:AAAA-MM » | **non** | **1** |
| F01 (:140) | `ende:arbeitsunfall` → `abwesenheit_ersatz` | wenn « arbeitsunfähig » | ja, stufe 0 | **non** | la fin du dossier (lage :71-80). Mais la condition « arbeitsunfähig » est une donnée de santé que le serveur ne juge pas : sans elle, chaque accident proposerait un Ersatz. L'étape 1 d'arbeitsunfall « sichert » déjà l'Ersatz | pour juger, il faudrait lire l'AU / la Krankmeldung (paie). Non recommandé | 0 |
| F02 (:141) | `ende:urlaub_antrag` → `abwesenheit_ersatz` | wenn « genehmigt und Schichten geplant » | ja, stufe 0 | **non (condition)** | la fin du dossier (lage). La condition ne se juge pas au serveur, et l'étape 2 d'urlaub_antrag planifie déjà l'Ersatz | il faudrait lire le statut de la demande et le plan, donc une migration | 0 |
| F19 (:158) | `ende:monatsabschluss_lohn` → `ust_bwa` | — | ja, stufe 0 | **oui (données)** | la fin du dossier (lage) : modèle, clé et étapes, sans montant ni personne | **non**. Mais **double départ** : S48 (`kalender:monatlich` → `ust_bwa`, :72) démarre déjà ust_bwa chaque mois, et les deux Anlass diffèrent, donc deux propositions | 0 (question) |
| R37 (:201) | `glocke:au_eingegangen` → `abwesenheit_ersatz#1` (meldet) | — | ja, stufe 0 | **oui techniquement** : ni montant, ni nom dans l'objet | objet `au-eingegangen:<id de la demande>` (abwesenheit/components/AbwesenheitenView.jsx:398 ; MaAuNachreichen.jsx:42). Mais c'est un fait de SANTÉ : une ligne « melden » sort sans contrôle de dossier (netzLauf.js:206-213), et la Leitung et le Büro la liraient pour chaque AU | **non** | 0 (question) |
| R38 (:202) | `glocke:einsatz_freigabe_angefordert` → `urlaub_antrag#2` (meldet) | — | ja, stufe 0 | **OUI** | objet `einsatz-freigabe:<id de la demande>` (verwaltung/repository.js:2297-2298 et :2443), sans nom ni montant. Le fait « Freigabe angefordert » répond à l'étape 2 « Urlaub mit dem Wochenplan abgleichen » | **non** | **1** |
| B05 (:211) | `glocke:antrag_entfallen` → `urlaub_antrag` (beendet) | — | ja, stufe 0 | **non : source fausse** | `antrag_entfallen` ne sonne QUE pour un Vorschuss ou un Schicht-Tausch (antraege/repository.js:257-270, « Vorschuss-Antrag » / « Schichttausch-Antrag »), jamais pour un Urlaub. Le « beenden » exige un dossier du même objet (netzLauf.js:208) : il ne vaudrait jamais | une correction de la SOURCE, pas de migration. Le retrait d'un Urlaub sonne `urlaub_storniert`, objet `urlaub-storno:<id de la demande>` (verwaltung/repository.js:2780-2781 et :2853-2854). C'est un lien neuf à proposer | 0 |

Proposition : S47 et R38 au niveau 1, les 9 autres à 0. Aucun au-dessus de 1.

## 3. Un constat de passage (hors périmètre, NON corrigé)

`tagesbericht_netz_lage` (20261129900100:64-69) transmet à la fonction edge le `quelle_id` de TOUTES les Glocken du
jour, pas seulement de celles qu'un lien lit. Pour `krank_aus_durchfuehrung`, cet id peut contenir un nom (voir S06).

- Le passage ne l'écrit nulle part tant que le lien est à 0. La lecture est réservée à `service_role`.
- Il n'y a donc pas de fuite vers un écran. C'est quand même une donnée personnelle qui sort de la base sans servir.
- C'est à trancher par la coordination : un filtre des types lus dans la lage, ou un id sans nom chez l'émetteur.

## 4. Questions pour la propriétaire

1. **S47** : le 1er jour ouvré du mois, le réseau peut-il PROPOSER « Monatsabschluss Stunden und Lohn starten » ?
   - Il ne lit rien de la paie, seulement le calendrier.
   - La GF accepte ou rejette la proposition.
2. **R38** : quand la Verwaltung demande la Freigabe d'un Urlaub qui touche des Schichten planifiées, le réseau
   peut-il proposer de renseigner l'étape 2 de l'Urlaubsantrag ?
   - La proposition montre seulement l'id de la demande.
3. **R37** : une AU reçue doit-elle apparaître comme proposition dans la liste du réseau ?
   - Cette liste est lue par la Leitung et le Büro.
   - C'est un fait lié à la santé. Proposé : NON.
4. **F19** : ust_bwa démarre déjà chaque mois (S48). Faut-il AUSSI le démarrer à la fin du Monatsabschluss Lohn ?
   - Proposé : non, il faut retirer F19.
   - Si c'est oui, il faut retirer S48.
5. **S05** : ce lien ne peut jamais se déclencher en prod. Faut-il le retirer (« nein ») ?
   - S03 (Absage) démarre déjà l'Ersatz.
   - Il faut aussi dire si une Krankmeldung doit démarrer l'Ersatz à elle seule.
6. **S08 / S09** : faut-il un signal « Urlaubsantrag offen seit N Tagen » ou « Vorschussantrag offen seit N Tagen » ?
   - Ce serait un fait sans montant ni nom, lu par une migration neuve dans le groupe « antrag », que G2 exclut aujourd'hui.
   - Quel délai N ? Pour quels profils ?
7. **B05** : faut-il remplacer la source par `urlaub_storniert` (Urlaub storniert → l'Urlaubsantrag se clôt) ?
8. **S06** : faut-il corriger l'émetteur (un id sans nom, un type distinct pour le retrait) avant toute décision ?
9. **F01 / F02** : on propose de les laisser à 0, parce que leur condition n'est pas jugeable au serveur. D'accord ?

## 5. Ce qui n'est PAS fait

- Aucun passage de niveau. Aucun `schutz` n'est retiré. Le fichier D1 n'est pas réécrit. Aucune décision n'est écrite.
- Aucun signal de paie neuf, aucune migration : c'est la restriction de la coordination du 30.11 (P4, « concept et
  propositions seulement »).
- Aucune correction d'émetteur (S06, B05).

## 6. Nachtrag P6 (M9, 30.11.2026) : « alles an », recadré par la coordination

- **S47 et R38** : le `schutz: ["paie"]` est retiré dans drahtVorschlaege.js. Source, cible et effet sont inchangés.
  Leur niveau suit désormais la décision : à 0 (D1 d'aujourd'hui) rien ; à 1, une proposition. Jamais plus de 1
  (`STUFE_FREIGEGEBEN`).
- **Les 9 autres** (S05, S06, S08, S09, F01, F02, F19, R37, B05) : inchangés, `schutz: ["paie"]`, niveau 0. Le noyau
  garde `SCHUTZ.paie = 0`. S05, S06, S09 et B05 (sources fausses ou à nom) passent au lot L5.
- **F19** reste à 0 : S48 démarre déjà ust_bwa chaque mois, F19 ferait un doublon.
- **S11 Auslagen** reste ouvert dans FEHLENDE_SIGNALE (aucune Antragsart Auslagen, rien d'inventé).
- **G2** tient : aucun groupe « antrag ».
- La décision à écrire est dans `PAIE-LIENS-VORSCHLAG.json` (S47 et R38 à 1). Elle n'est PAS en base : la coordination
  l'écrit par `tagesbericht_draht_entscheiden`, après le redéploiement de la fonction edge `netz-vorschlaege` (qui
  embarque drahtVorschlaege.js). Banc : src/lib/zwilling/__tests__/netz-p6-paie-an.test.js.

### 6b. Nachtrag L5b (M9, 30.11.2026) : les SOURCES de S05, S09 et B05 (défauts A)

Seule la SOURCE change. Le `schutz: ["paie"]` et le niveau 0 restent (voir 6c).

| id | avant (bec7b8b69e) | après | pourquoi |
|---|---|---|---|
| S05 | `glocke:antrag_krank` | `glocke:antrag_neu`, `art: "krank"`, `serverPruefbar: false`, wenn « Antragsart Krankmeldung » | `antrag_krank` n'est émise que par la démo. Une Krankmeldung sonne `antrag_neu` (App.jsx:19758, en « kritisch » ; abwesenheit/wirkung.js:142) |
| S09 | `glocke:vorschuss` | `glocke:antrag_neu`, `art: "vorschuss"`, `serverPruefbar: false`, wenn « Antragsart Vorschuss » ; schutz `paie` + `geld` | aucune cloche `vorschuss` n'est émise. Un Vorschuss neuf sonne `antrag_neu` « Neuer Vorschuss-Antrag » (antraege/repository.js:426) |
| B05 | `glocke:antrag_entfallen` | `glocke:urlaub_storniert` | `antrag_entfallen` ne sonne que pour un Vorschuss ou un Tausch. Un Urlaub storniert sonne `urlaub_storniert`, objet `urlaub-storno:<id de la demande>` (verwaltung/repository.js:2780, :2853) |

- **Le filtre par art est un ajout PUR du noyau** (verdrahtungKern.js). `normDraht` garde `art` seulement s'il est posé.
  Dans `reaktion`, un lien à `art` ne répond qu'à un fait de la même art. Un fait sans art n'y répond jamais. Un lien
  sans `art` est inchangé, et l'empreinte du câblage ne lit pas `art`.
- **Le serveur ne voit pas l'art.** La lage ne transmet d'une Glocke que le type et `quelle_id` (`antrag:<id>…`,
  sans art). S05 et S09 portent donc la marque G1 (`serverPruefbar: false`), comme S08 et S10. Au serveur, ils ne
  produiraient rien, même ouverts. Pour qu'ils vivent au serveur, il faudrait que la lage porte l'art de la demande :
  c'est une MIGRATION, non écrite ici (point B, proposition à la coordination).
- **B05 et l'objet.** Le « beenden » exige un Urlaubsantrag ouvert pour le même objet (netzLauf.js `laeuft`). Or
  l'objet de la fin (`urlaub-storno:<id>`) n'a pas la même clé que celui du départ (`antrag:<id>`, S08, côté app).
  Même ouvert, B05 ne clôt donc qu'un dossier dont la clé finit par `urlaub_storno_<id>`. Rapprocher les deux par l'id
  de la demande serait une règle neuve du noyau (point B, non faite).
- **`antrag_entfallen` (retrait par le MA) n'est PAS ajouté comme seconde source.** Le noyau n'accepte qu'une source par
  lien ; une seconde source serait un lien NEUF (un id, une décision, NACH_D1). Son émetteur Urlaub n'existe que sur
  m9/lot-l5, sous l'interrupteur `abwesenheit:rueckzug_glocke_1130` AUS. Le même type sert aussi au Vorschuss, au Tausch
  et à la Krankmeldung : il faudrait `art: "urlaub"`, que le serveur ne voit pas (point B).
- **`antrag_entschieden` n'est pas une fin** : il ne dit pas si la demande est accordée ou refusée.
- Les types de Glocke ne figurent pas dans `signalRegister()`, qui ne porte que les règles `regel:` de la file. Pour une
  source `glocke:`, le noyau contrôle la forme du type (`^[a-z0-9_:]+$`). L'instantané `netzKern.gen.json` est donc
  inchangé (`node scripts/netz-kern-generieren.mjs --pruefen` : « à jour »).
- Inchangés : S47 et R38, F19, FEHLENDE_SIGNALE (S11 reste ouvert), G2 (aucun groupe « antrag »),
  `notifications/ereignisse.js`. Aucune migration.
- Banc : src/lib/zwilling/__tests__/netz-l5b-paie-quellen.test.js. Invariance de la paie :
  src/__tests__/l5b/paie-unveraendert.test.jsx.

### 6c. Élargissement demandé (coordination, 30.11 01:25Z) : NON appliqué dans L5b

La coordination a transmis l'ouverture de TOUS les liens de paie (retrait du `schutz: ["paie"]` de S05, S06, S08, S09,
F01, F02, F19, R37 et B05). Dans cette session, le retrait de ce garde-fou a été REFUSÉ par le contrôle des
permissions. Une consigne relayée par un agent ne vaut pas accord de l'utilisatrice. Rien n'est donc ouvert : les 9 liens
gardent `schutz: ["paie"]` et le niveau 0. Le geste attend l'accord explicite de la propriétaire, dans la session.

## 7. Nachtrag 30.11 : « oui les 7 » (Inhaberin, directement en session M9)

Le 30.11 vers 07:45Z, la propriétaire a répondu ELLE-MÊME dans la session M9 : « 1 oui les 7 ». Cet accord lève la
réserve du point 6c : le geste n'est plus une consigne relayée.

- **Code** (commit `619cd38d36`, `src/lib/zwilling/drahtVorschlaege.js`) : le `schutz: ["paie"]` est retiré de
  **S05, S08, S09, F01, F02, R37 et B05**. Source, cible, effet, `art`, `wenn` et `serverPruefbar` sont inchangés.
  S09 garde `schutz: ["geld"]` (plafond 1). Le noyau est inchangé : `SCHUTZ.paie = 0`, `STUFE_FREIGEGEBEN = 1`.
- **Restent coupés** : **S06** (l'objet peut porter un nom, et le même type dit le retrait) et **F19** (doublon de S48).
  `schutz: ["paie"]`, niveau 0 quel que soit le réglage.
- **R37** : la propriétaire a dit « oui » pour que l'AU reçue soit visible par la Leitung et le Büro. La ligne ne porte
  que le fait : `au_eingegangen:au-eingegangen:<id de la demande>`, sans nom ni diagnostic.
- **S11 Auslagen** : HORS APP (« oui », Inhaberin 30.11). L'entrée de FEHLENDE_SIGNALE porte `ausserhalb`. Il ne
  reste plus AUCUNE entrée ouverte dans FEHLENDE_SIGNALE. Le concept `S11-AUSLAGEN-KONZEPT.md` reste pour mémoire.

Ce qui reste vrai et doit être dit :

- **S05, S08 et S09 sont muets au serveur** (G1, `serverPruefbar: false`) : la lage ne transmet d'une Glocke
  `antrag_neu` que le type et l'id, pas l'art de la demande. Même décidés à 1, la fonction edge n'écrit aucune ligne
  pour eux. Pour qu'ils vivent au serveur, il faudrait que la lage porte l'art (une migration, non écrite).
- **B05 ne clôture presque rien** : la fin `urlaub-storno:<id>` n'a pas la même clé que le départ `antrag:<id>`.
  Elle ne clôt qu'un dossier dont la clé finit par `urlaub_storno_<id>`.
- **F01 et F02** : leur condition (« arbeitsunfähig », « genehmigt und Schichten geplant ») n'est pas jugée au serveur.
  Elle n'est montrée qu'à la GF, dans la proposition ; c'est elle qui accepte ou rejette.
- Rien ne dépasse 1 : chaque ligne est une proposition.

La décision à écrire est dans `PAIE-LIENS-VORSCHLAG.json` : les 7, S47 et R38 à 1 ; S06 et F19 à 0. Elle n'est PAS en
base : la propriétaire l'écrit en session Leitung par `tagesbericht_draht_entscheiden`, APRÈS le redéploiement de la
fonction edge `netz-vorschlaege`, qui embarque `drahtVorschlaege.js`. Tant que la décision D1 vaut 0, rien ne change
(même carte de 115 lignes).

Bancs : `src/lib/zwilling/__tests__/netz-paie-7.test.js` (nouveau), et, mis en accord : netz-p6-paie-an.test.js,
netz-p4-paie-luecken.test.js, netz-l5b-paie-quellen.test.js, verdrahtung.test.js. Invariance de la paie :
`src/__tests__/l5b/paie-unveraendert.test.jsx`.
