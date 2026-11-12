# RAPPELS-PUSH — PLAN (avant tout code), 06.11.2026

## 1. Mesure : la chaîne existe déjà, de bout en bout (dans 0da52d588)
| Maillon | Où |
|---|---|
| Abonnement Web Push VAPID, ré-abonnement à la connexion | `src/modules/notifications/push.js` (`subscribeToPush`, `pushAbgleich` appelé par `AuthGate.jsx:676`) |
| Service worker : `push`, `notificationclick`, `pushsubscriptionchange` | `public/sw.js:196, 263, 306` |
| Tables | `notifications` (+ colonnes push_*), `push_subscriptions`, `push_uhr` (interrupteur, `dispatch_url`, pouls) |
| HORLOGE SERVEUR | pg_cron `push-uhr` `* * * * *` → `push_uhr_ticken()` → `net.http_post` signé (secret né dans Vault) (20260925090100, 20261022221000) |
| Envoi | Edge Function `supabase/functions/push-dispatch` (web-push 3.6.7), `push_faellige_beanspruchen` (SKIP LOCKED), reprises 1/5/15 min, purge 404/410 |
| Messagerie Dispo 1:1 → cloche → push | `dispoteam/nachrichtenRepository.js:34` (`dmGlocke` → `notificationsRepository.sende`) |
| Prod (mesure de ma-erreichbarkeit, 14 j) | 34 « gesendet » contre 2 068 « ohne_abo » : la chaîne MARCHE ; ce qui manque, ce sont les ABONNÉS (MA 5/81, Dispo 2/14). |

Conclusion : **pas de Worker Cloudflare, pas de nouveau pg_cron, pas de nouvelle table.** Le « aucun canal push n'existe » de l'audit est faux pour le code ; il est vrai pour les gens (presque personne abonné).

## 2. Ce que les deux lots voisins couvrent DÉJÀ (non posé)
- **dispoteam-modern** : `20261106140000` — `notifications.sichtbar_ab` + `push_faellige_beanspruchen` et `push_uhr_ticken` « pas avant `sichtbar_ab` », 6 h comptées depuis `coalesce(sichtbar_ab, created_at)` → **l'Erinnerung sonne à la minute, envoyée par le serveur (même horloge push-uhr)** ; cloche masquée avant l'heure (client) + `useMinute()` ; cloche de réaction avec push ; groupe « Dispo » push à tous sauf l'auteur ; invite push dans « Team & Nachrichten » (7 j).
- **ma-erreichbarkeit** : `20261106120600` + `150200` — relance de la Schicht-Bestätigung côté serveur (pg_cron `ma-fristen-glocken`, 07:23 Berlin, paliers J+1/J+3) → cloche → push ; D5 : invite push montée sur l'écran d'arrivée MA, une fois par jour.
=> Les points (1) et (2) du mandat sont couverts par ces deux lots, **à condition de les poser** (140000 avant le client dispoteam).

## 3. Conflit PushEinladung.jsx : la résolution EXACTE pour K3 (train 22)
Décision du coordinateur : K3 résout au train 22 en gardant les deux. À appliquer telle quelle :
- **Fichier final complet** : `RAPPELS-PUSH/PushEinladung.fusion.jsx.txt` (sha256 tronqué `52fcaf9c99b8b1bf`). Copier tel quel sur `src/modules/notifications/components/PushEinladung.jsx`.
- **Différence par rapport à la version de ma-erreichbarkeit** : `RAPPELS-PUSH/PushEinladung.fusion-vs-ma-erreichbarkeit.diff`.
- **Règle** : `ruheTage = 0` (le défaut) donne la règle D5 de ma-erreichbarkeit : jusqu'au lendemain (Berlin), le jour noté dès l'affichage. `ruheTage > 0` donne la durée fixe de dispoteam-modern, sur sa propre clé (fenêtre Team : 7 jours, clé `josan.push.dispoteam.spaeter`). Chaque appel sans argument reste celui de ma-erreichbarkeit.
- **`einladungRuht` final** :
```js
export const EINLADUNG_RUHE_TAGE = 0;
export function einladungRuht(jetzt = Date.now(), ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE) {
  try {
    const t = Number(window.localStorage.getItem(ruheKey) || 0);
    if (ruheTage > 0) return t > 0 && jetzt - t < ruheTage * 864e5;
    return t > 0 && berlinTag(new Date(t)) === berlinTag(new Date(jetzt));
  } catch { return false; }
}
export function einladungMerken(jetzt = Date.now(), ruheKey = EINLADUNG_RUHE_KEY) {
  try { window.localStorage.setItem(ruheKey, String(jetzt)); } catch { /* privates Fenster : nur für jetzt */ }
}
```
- **Dans le composant** : les props de dispoteam (`ruheKey, ruheTage, anker, titel, satz, klasse`) sont gardées.
  - `const sichtbar = !ruheTage && !weg && (…)` : la fenêtre Team ne se tait que par « Später ». L'épingle D5 `useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);` est inchangée.
  - Les deux « Später » appellent `einladungMerken(Date.now(), ruheKey); setWeg(true);`.
- **Banc** : `src/__tests__/rappels-push/push-einladung-fusion.test.js` (8 tests).
  - Rouge sur 0da52d588, et rouge sur chaque lot seul (6 échecs sur 8).
  - Vert sur la fusion, avec les bancs des deux lots : hotfix-0311/push-einladung, ma-erreichbarkeit/d5-push-einladung, dispoteam-arten. Total 44/44.
  - 5 mutants tués : jour noté aussi en mode durée ; `einladungMerken` qui ignore la clé ; règle inversée ; lecture de la mauvaise clé ; défaut à 14.
- **ESLint** : 3 erreurs `react-refresh/only-export-components` sur le fichier fusionné. C'est le même nombre que la version de ma-erreichbarkeit, déjà là avant (des fonctions exportées par un composant). Rien de nouveau.

## 4. R2 : banc d'intégration (fait)
`src/__tests__/rappels-push/rappels-push-integration-pglite.test.js` pose TOUTES les migrations du dépôt dans l'ordre du train. Il ne refait pas le banc sichtbar_ab de dispoteam. Il prouve :
1. 120600, 140000, 140200 et 150200 sont présentes.
2. Les définitions FINALES de `push_faellige_beanspruchen` et de `push_uhr_ticken` lisent `sichtbar_ab`, et aucune migration posée après 140000 ne les réécrit.
3. Une Erinnerung planifiée par un Dispo passe par le `glocke_senden` FINAL, celui d'**anrufen-glocke 140200, qui le réécrit APRÈS 140000** :
   - avant l'heure : `sichtbar_ab` est posé, le tic rend « nichts », l'avis n'est pas pris, un destinataire sans appareil n'est pas clos « ohne_abo » ;
   - à l'heure : le tic rend « aufgerufen » et fait un appel `net.http_post` à push-dispatch ; l'avis est pris une seule fois.
4. Une DM sans heure part au premier tic.
5. Une glocke serveur (`e6_glocke_setzen`, le chemin de la relance Bestätigung) part au premier tic, même avec un `sichtbarAb` glissé dans ses données.
6. `bestaetigung_erinnern` final (150200) ne planifie rien.

Résultats :
- Rouge 9/9 sur 0da52d588 ; vert 9/9 sur la fusion locale ma-erreichbarkeit + dispoteam-modern + anrufen-glocke. Cette fusion vit dans un worktree jetable, jamais poussé.
- 7 mutants tués : déclencheur qui ignore sichtbarAb ; règle retirée de la prise, de la clôture ohne_abo, puis de « fällig » ; `glocke_senden` qui perd sichtbarAb ; tout le monde planifie ; un lot posé plus tard qui réécrit la prise.

## 4 bis. POURQUOI si peu d'abonnés (29 comptes disposition actifs, 2 abonnés ; MA 5/82)
Ce que dit le code de 0da52d588 :
- **A. Le Dispo voit l'invite, mais pas longtemps.**
  - Depuis le 05.11, chaque connexion atterrit sur la Lage (`startAnsicht.js`), et la Lage monte `<PushEinladung />` (`Lage.jsx:241`).
  - Mais « Später » la tait **14 jours** (règle du 03.11, qui vaut encore pour la Dispo dans la base). Un « Später » le 03.11 la cache jusqu'au 17.11.
  - La fusion du §3 corrige ce point pour tous les comptes, Dispo compris : jusqu'au lendemain seulement.
- **B. Permission refusée = silence pour toujours.**
  - `getPushStatus` rend « verweigert », et `einladungZeigen` n'invite que « inaktiv ». L'invite ne dit donc RIEN à un navigateur qui a cliqué « Bloquer » une fois.
  - Seule la carte du Konto le dit (`App.jsx:18037`, `PushOptIn`), et personne n'y va.
- **C. iPhone sans app installée.**
  - L'invite affiche « So geht’s » (installer sur l'écran d'accueil), mais on ne peut pas s'abonner depuis Safari.
  - Une MA sur iPhone qui n'installe pas ne sera jamais abonnée.
- **D. PC de bureau partagé : un appareil = UN compte.**
  - `push_subscriptions.endpoint` est unique. `push_geraet_eintragen` rend « frei » sans consentement, puis « uebernommen » : l'appareil passe au dernier qui clique.
  - Sur un PC partagé par plusieurs Dispo, un seul compte a le push. Et sur PC, rien n'arrive navigateur fermé.
  - Le but du mandat est « sur le TÉLÉPHONE », mais rien n'amène le Dispo du PC à son téléphone.
- **E. Un abonnement expiré est-il renouvelé ? OUI dans le code.**
  - `sw.js:306` (`pushsubscriptionchange`) se réabonne avec la même clé et prévient la fenêtre.
  - `pushAbgleich` (`AuthGate.jsx:676`, 3 s après chaque connexion) recrée l'abonnement perdu si cet appareil est au même compte (`PUSH_INHABER_KEY`), et suit une clé VAPID changée.
  - push-dispatch purge les 404/410 ; le prochain chargement réabonne.
  - Limite : un appareil sans marque de propriétaire (stockage vidé) n'est pas réabonné en silence. Il retombe alors dans l'invite (A).
- **F. Comptes peu utilisés** : 29 « aktiv » ne veut pas dire 29 personnes qui se connectent. À mesurer (Q1).

Mesures à jouer (lecture seule, comptes seulement) : `RAPPELS-PUSH/lecture-abonnes.sql` (Q1 à Q4).

Propositions, AUCUNE codée avant ton accord, par effet attendu :
- **P1 (gratuit, train 22)** : la fusion du §3 fait aussi valoir « jusqu'au lendemain » pour la Dispo (A).
- **P2 (petit, PushEinladung.jsx, après le train 22)** : pour « verweigert », une ligne une fois par semaine sur la Lage et le Plan MA : « Benachrichtigungen sind im Browser blockiert — so erlaubst du sie » (lien vers /download/#push) (B).
- **P3 (moyen, sans App.jsx)** : sur PC (pas mobile), l'invite propose « Aufs Handy holen » : un QR code vers l'app, qui ouvre l'invite sur le téléphone. C'est le seul levier pour D, et c'est le but du mandat.
- **P4 (serveur, migration réservée 150350)** :
  - une glocke « Benachrichtigungen fehlen auf deinem Handy » une fois par semaine pour chaque compte actif sans abonnement, dans la cloche seulement (pas de push, par construction) ;
  - plus un compteur dans la carte « Benachrichtigungen » de l'admin : X sur Y comptes ont le push (A, B, F).
- **P5 (geste)** : le propriétaire demande aux Dispo d'activer le push sur leur téléphone. Q4 suit le résultat jour par jour.
- Ma recommandation : P1 (déjà décidé) puis P3 et P4 ; P2 aussi : un refus du navigateur ne se mesure pas côté serveur.

## 4 quater. Relancer l'invite chez les Dispo : proposition chiffrée (rien codé avant accord)
Constat (§4 bis) :
- Lage : l'invite se tait 14 jours aujourd'hui, 1 jour après la fusion du train 22.
- Team : dispoteam-modern ajoute une invite qui se tait 7 jours, sur sa propre clé.
- Si l'on n'y touche pas, un Dispo pourra voir une invite à chaque connexion (Lage), PLUS celle de Team : c'est trop.

**Où** (3 endroits, jamais deux le même jour) :
1. Lage, à l'arrivée : l'invite principale.
2. Fenêtre Team : seulement si la Lage ne l'a pas montrée aujourd'hui (une clé commune « montrée le jour J »).
3. Sur PC : la même invite avec « Aufs Handy holen » (QR, P3), car le but est le téléphone.

**Fréquence** (dégressive, compteur de « Später » sur l'appareil) :

| « Später » d'affilée | Prochaine invite |
|---|---|
| 0 à 2 | le lendemain (jour de Berlin) |
| 3 à 5 | 7 jours après |
| 6 et plus | 30 jours après |

- Plafond : **1 invite par jour, tous endroits confondus**. Au pire, 3 la première semaine puis 1 par semaine, ensuite 1 par mois. Au plus 7 sur les 30 premiers jours, et ensuite au plus une par mois.
- Le compteur repart à 0 si la personne active puis perd son abonnement (changement d'appareil).
- Jamais : quand l'appareil est abonné ; en lecture seule (viewAs) ; pour les comptes test.
- Refus du navigateur : une seule ligne explicative (P2), 1 fois tous les 14 jours, sans bouton qui insiste.

**Ce qui monte le nombre d'abonnés** (objectifs à vérifier par Q4, pas des prévisions) :
- J+7 : au moins 10 sur 29 ; J+28 : au moins 20 sur 29, avec le geste P5 de le propriétaire.
- Q1 dira combien des 29 se connectent vraiment ; l'objectif se rapporte à ceux-là.

**Coût** :
- `PushEinladung.jsx` seul, APRÈS la fusion du train 22, sur la base de `PushEinladung.fusion.jsx.txt`. Une seule fonction `einladungRuht` devient dégressive, plus une clé commune « montrée le jour J ».
- Aucun App.jsx, aucune migration. P4 (compteur admin et cloche hebdo) resterait sur 150350.
- Bancs : le plafond d'1 par jour entre Lage et Team ; la suite 1 j / 7 j / 30 j ; la remise à 0 ; jamais si abonné. Plus des mutants.

## 5. Secrets (NOMS seulement, déjà existants, rien à générer)
- Fonction `push-dispatch` : `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (posés par `push-schluessel-setzen.mjs`).
- Build : `VITE_VAPID_PUBLIC_KEY` (la même clé publique).
- Base : Vault `push_dispatch_secret` (né dans la base, ne sort jamais) ; `push_uhr.dispatch_url` + `push_uhr.aktiv` (réglage, pas un secret).
- 34 « gesendet » en prod ⇒ ils sont posés. Rien de nouveau.

## 6. Risques
- iPhone : push seulement si l'app est installée sur l'écran d'accueil (iOS ≥ 16.4) — `iosInstallation.js` gère déjà l'invite « So geht’s ».
- PC : le push n'arrive que navigateur ouvert (normal Web Push).
- Avis plus vieux de 6 h (à partir de `sichtbar_ab`) jamais poussés : voulu.
- Ordre de pose : 140000 AVANT le client dispoteam ; sinon la cloche échoue.
- Le vrai levier reste humain : faire activer le push (rappel déjà dans §10 « faire activer le push par les 12 comptes Dispo »).

## 7. P3 et P4 LIVRÉS (ordre de le propriétaire dans cette fenêtre, 06.11 : « ok fait p3 et p4 »)
**P4, côté serveur** : migration `20261106150350_rappels_push_abdeckung.sql`, NON posée.
- `push_abdeckung()` :
  - chacun lit SES appareils : le nombre, et s'il y a un téléphone ;
  - seuls administrator et geschaeftsfuehrung (`config.write`) lisent les chiffres de tous : comptes, abonnés, téléphones, actifs sur 30 j, par rôle. Rien que des chiffres, sans les comptes test ;
  - `verwaltung.write` a été écarté : un Einsatzleiter l'a.
- `push_abo_erinnern(p_jetzt)`, lancé chaque jour par pg_cron `push-abo-erinnerung` (`37 7 * * *` UTC = 08:37 à Berlin en hiver) :
  - le LUNDI, une cloche « Benachrichtigungen fehlen auf deinem Handy » à chaque compte actif (Dispo ou MA) sans appareil, connecté depuis 30 jours, hors comptes test ;
  - JAMAIS poussée : marquée `nur_glocke` tout de suite, l'horloge ne la prend pas, et elle ne compte pas « ohne_abo » ;
  - un clic ouvre le Konto (Dispo) ou l'onglet profil (MA), à l'ancre des notifications ;
  - chaque jour, elle est retirée (pas supprimée) dès qu'un appareil arrive, et celles des semaines passées aussi ;
  - interrupteur sans DDL : `app_config.read_from["push:abo_erinnerung"] = "aus"` ;
  - le retour en arrière est écrit dans l'en-tête de la migration.
- Banc `push-abdeckung-pglite` 14/14 ; rouge sans la migration ; 11 mutants tués.

**P3 et P4, côté client** (aucune ligne d'App.jsx, ni de PushEinladung.jsx, ni de notifications/repository.js) :
- `src/modules/notifications/pushAbdeckung.js` : la seule lecture serveur, la RPC `push_abdeckung`.
- `src/modules/notifications/components/PushAufsHandy.jsx`, la carte QR « Benachrichtigungen aufs Handy holen » :
  - seulement sur PC, quand le serveur dit « pas de téléphone » ;
  - « Später » la tait 7 jours ;
  - le QR ne porte que l'adresse de l'app (ni chemin, ni jeton).
- `Lage.jsx` : la carte est montée juste après l'invite (+2 lignes ; l'épingle du 03.11 tient).
- `PushOptIn.jsx` : la ligne « X von Y Konten mit Push (davon Z aufs Handy) », visible seulement par l'admin.
- Banc `push-aufs-handy` 11/11 ; rouge sur la base ; 9 mutants tués.
- Captures : `p3-mobil-390-{hell,dunkel}.png` et `p3-pc-1280-{hell,dunkel}.png`, prises depuis le HTML rendu côté serveur avec les vraies feuilles de style (`styles.js`). Le dépôt n'a pas de DOM de banc. La ligne de l'admin y est reproduite à la main avec le même balisage que `PushAbdeckungZeile` : elle ne vient pas d'un rendu du composant.

**Limite connue** : sur un PC sans abonnement, la Lage peut montrer deux cartes le même jour, l'invite (« Benachrichtigungen aktivieren » pour le PC) et la carte QR. Pour l'éviter, il faudrait toucher `PushEinladung.jsx`, en conflit jusqu'au train 22. Le plafond « une invite par jour » du §4 quater viendra après.

**Ordre de pose** : 150350 après 140000. 150350 est autonome : la règle des comptes test y est recopiée, elle ne dépend pas d'`ist_testkonto`. Le client reste muet si la migration manque : la RPC échoue, il ne montre ni carte ni chiffre.

**Rouges déclarés (régression : 145 bancs qui lisent PushOptIn, Lage, les ancres ou les migrations)** :
- `lauf4/leser-anker-poser` ⑬ : l'artefact fabriqué `ANKER-APP-A-POSER.md` compte les `data-anker` littéraux, et P3/P4 en ajoutent 3. Un lot n'a pas le droit de le refabriquer : il naît au train.
- `flex-zeilen.sweep` : déjà rouge sur 0da52d588 (TeamleiterBereich.jsx:438/440), pas de moi.
- `audit-schirm-rendu` ⑨ : vert. `notifications/PushAufsHandy` y est déclaré sur la ligne de NotifyAbweisung, avec sa raison.

## 8. Q3 tranché (coordinateur, 06.11 ~18:43, Q5–Q7 jouées en prod, lecture seule)
- Q5 : comptes réels actifs, 13 personnes et 876 avis ; comptes test actifs, 13 personnes et 474 avis. Aucun compte inactif ni supprimé.
- Q6 : la forme `dispo:<rolle>` touche 26 personnes avec 1 347 avis, dont 474 vers des comptes test ; `konto:<id>` touche 2 personnes avec 3 avis.
- Q7 : 15 comptes test Dispo, tous actifs.
- Diagnostic confirmé : `glocke_empfaenger` filtre `aktiv` mais pas les comptes test.
- **Décision : pas de code.** L'archivage des comptes test passe par l'outil R8 (en relecture), joué par le coordinateur après le verdict. Il désactive 14 comptes test ; les 2 comptes communs master et chefin restent.
- Conséquence pour P4 : rien à changer. `push_abo_erinnern` et `push_abdeckung` excluent déjà `@josan-test.invalid`.

## 9. P2 et relance de l'invite (branche `coord/rappels-p2`, ordre du coordinateur 06.11 ~18:49)
**Base** : `coord/rappels-p2` est créée à 0da52d588, puis avancée en avance rapide jusqu'à la tête de `coord/rappels-push` (16163a605). Le plafond « une par jour » doit couvrir la carte QR (P3), qui n'existe que là. Aucun commit étranger : uniquement 0da52d588 et les commits de rappels-push.

**Livré** :
- `src/modules/notifications/einladungRhythmus.js` (nouveau) :
  - « Später » dégressif : 1 et 2 → lendemain (Berlin) ; 3 à 5 → 7 j ; 6 et plus → 30 j. Au plus 7 invites sur 30 jours (banc : 5 à 7) ;
  - l'ancienne marque (horodatage du 03.11) vaut UN « Später » ;
  - D5 de ma-erreichbarkeit intégré : une invite montrée se tait le reste du jour, sans compter comme « Später » ;
  - remise à zéro une fois abonné ;
  - plafond d'une invite par jour, tous endroits confondus (`tagFrei` / `tagBelegen`) ;
  - P2 : une ligne tous les 14 jours si le navigateur a bloqué.
- `PushEinladung.jsx` :
  - le rythme, le plafond (« einladung »), D5 (l'épingle de ma-erreichbarkeit mot pour mot) ;
  - P2 : `VerweigertZeile`, avec un lien « So erlaubst du sie » et « Ok », sans bouton d'activation ;
  - sur PC sans téléphone, la carte QR a la priorité : l'invite attend la réponse du serveur, sans clignotement.
- `PushAufsHandy.jsx` : prend le jour (« qr ») et respecte le plafond.
- `startseiteFein.js` (2 lignes remplacées sur place) : les liens de `.push-einladung-knoepfe` ont la forme d'un bouton. Défaut déjà en prod : « So geht’s » de l'invite iPhone était un lien nu.
- Bancs :
  - `einladung-rhythmus` 21/21, rouge avant (module absent ; ancienne CSS) ; 18 mutants tués, M19 équivalent : `ART_KEY` n'est lu que si `SPAETER_KEY` existe, et chaque écriture de l'un réécrit l'autre ;
  - `push-einladung-fusion` réécrit pour l'union : rouge sur rappels-p2 seul (6/9), vert sur l'union (9/9), 4 mutants tués.
- Captures : `p2-mobil-390-{hell,dunkel}.png`.

**UNION AU TRAIN : les lignes concernées, pour K3** (résultat prouvé dans un worktree jetable, rappels-p2 + ma-erreichbarkeit + dispoteam-modern, jamais poussé)
- Fichier final complet : `RAPPELS-PUSH/PushEinladung.union.jsx.txt` (sha256 tronqué `6cd60b92f03bfb7c`, après la Relecture P2) ; diff contre rappels-p2 : `PushEinladung.union-vs-rappels-p2.diff`.
- **× ma-erreichbarkeit** : 3 blocs en conflit, on prend **rappels-p2** dans les trois. Il faut ensuite SUPPRIMER les 3 lignes que git fusionne en silence : le commentaire « D5 : le jour se note… », `const sichtbar = !weg && (status === "inaktiv" || …);` et son `useEffect`. Elles existent déjà plus bas dans rappels-p2 ; sinon `sichtbar` est déclaré deux fois. Résultat : identique octet pour octet à rappels-p2.
- **× dispoteam-modern** : 4 blocs.
  1. `einladungRuht(jetzt, ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE)` avec `EINLADUNG_RUHE_TAGE = 0` : ruheTage 0 donne le rythme ; ruheTage > 0 donne la durée fixe sur sa clé.
  2. La signature de dispoteam (`ruheKey, ruheTage, anker, titel, satz, klasse`), plus les états de rappels-p2 (`mobil`, `vRuht`, `abdeckung`). `weg` s'initialise par `einladungRuht(Date.now(), ruheKey, ruheTage)`.
  3. et 4. Le bouton « Später » et `const spaeter` : on garde `onClick={spaeterGeste}`. Puis deux remplacements : `const wer = ruheTage > 0 ? "team" : "einladung";` et, dans `spaeterGeste`, si `ruheTage > 0` on écrit `ruheKey`, sinon `spaeterMerken()`.
- **PIÈGE (Relecture P2), à faire par K3 au train** : après la fusion avec ma-erreichbarkeit, git réinjecte EN SILENCE, hors de tout bloc en conflit, 3 lignes : le commentaire « D5 : le jour se note… », `const sichtbar = !weg && (status === "inaktiv" || …);` et son `useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);`. Il faut les SUPPRIMER à la main. Il ne doit rester qu'UN `const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");` et UN effet D5. Le banc `push-einladung-fusion` (« une seule fois le calcul de sichtbar ») le vérifie, et ESLint (`no-redeclare`) le signale aussi.
- **M1 (Relecture P2)** : dans l'union, `const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");`. Sans cela, la fenêtre Team, qui a SA clé, noterait le jour de l'accueil : la Lage se tairait, et un pas compterait dans son rythme. Banc vivant : `push-einladung-team-m1` (hooks rejoués ; rouge sur rappels-p2 seul, vert sur l'union, mutant tué).
- `audit-schirm-rendu.test.js` : conflit déjà présent sur la base. Union : la ligne de ma-erreichbarkeit (`SchulungOrtFeld`, `NichtGesendetMarke`, `ErinnerungVermerk`) puis le bloc K3 `BefundRueckwege`/`DatencenterPlan`.
- Sur l'union, verts : `einladung-rhythmus`, `hotfix-0311/push-einladung`, `ma-erreichbarkeit/d5-push-einladung`, `dispoteam-arten`, `push-aufs-handy` (58/58), et `push-einladung-fusion` (9/9).
## 10. Relecture de c7f509d98 : ACCEPTÉE (preuve coord/preuves-rappels 99db5e639), mineurs corrigés au-dessus
- **m1** (filtre de rôle, `150350.sql:142`, mutant M3) : un compte actif `extern`, sans appareil et récent, ne reçoit rien. C'est dans le banc `push-abdeckung-pglite`, et le mutant meurt.
- **m2** (repli « migration absente », `pushAbdeckung.js:21`, C5) : nouveau banc `push-abdeckung-repli` (6 tests).
  - Il couvre PGRST202, une erreur accompagnée de données, une réponse sans `eigen`, une exception et le mode démo : tous rendent `null` (en démo, sans même appeler la RPC).
  - 4 mutants tués.
- **m3** : OUI, `last_sign_in_at` vieillit. GoTrue ne l'écrit qu'à la CONNEXION (mot de passe, OTP, lien), pas au renouvellement par refresh token. Une app installée qui reste connectée paraissait dormante après 30 jours.
  - Correction dans une **nouvelle migration `20261106150351_rappels_push_aktivitaet.sql`**, puisque 150350 est en cours de pose et ne bouge plus.
  - `push_letzte_aktivitaet(uuid)` prend la plus récente des dates entre `last_sign_in_at` et `auth.sessions.refreshed_at`/`updated_at` (lues par `to_jsonb`, donc rien ne casse si une colonne manque). Fermée à `authenticated`.
  - `push_abdeckung` et `push_abo_erinnern` sont recréées mot pour mot, avec cette seule source changée.
  - À compter en prod, lecture seule : `lecture-m3-aktivitaet.sql` (colonne `bloque_par_last_sign_in`).
  - Banc : une compte connectée le 01.09 dont la session a été renouvelée le 05.11 est active (cloche et chiffres) ; une session ancienne reste dormante. 4 mutants tués.
- **m4** : retour en arrière complet dans `rollback-150350.sql` :
  - il RETIRE d'abord les cloches `push_fehlt` (`zurueckgezogen_am`), sans les supprimer, puis le job et les 4 fonctions ;
  - il est rejouable ;
  - le banc l'exécute (§⑦ : cloches toutes retirées, même nombre de lignes, plus de job ni de fonction, second passage sans effet). 3 mutants tués.
- **m6** : `PushOptIn.jsx:118` affiche `{tt(satz)}`. Le banc était rouge avant, vert après.
- **m7** : les 16 rouges ATTENDUS sur cette branche seule. Ce sont des bancs qui ne passent qu'une fois les lots voisins présents :
  - `rappels-push-integration-pglite` (9), qui attend 120600, 140000, 140200 et 150200 :
    - les quatre migrations de la chaîne du rappel sont dans le dépôt
    - push_faellige_beanspruchen et push_uhr_ticken FINALES lisent sichtbar_ab
    - la dernière migration qui réécrit chacune est 140000 ou plus récente
    - avant l'heure : sichtbar_ab posé par le glocke_senden FINAL, ni prise ni « fällig »
    - destinataire SANS appareil : l'horloge ne la clôt pas « ohne_abo » avant l'heure (il peut encore s'abonner)
    - l'heure venue : l'horloge appelle push-dispatch, l'avis est pris UNE fois
    - ④ une Direktnachricht sans heure
    - ⑤ une glocke serveur (e6_glocke_setzen, chemin de la relance Bestätigung), même avec un sichtbarAb glissé
    - bestaetigung_erinnern (150200) passe par e6_glocke_setzen et ne nomme pas sichtbarAb
  - `push-einladung-fusion` (7), qui attend l'union avec ma-erreichbarkeit et dispoteam (sur `coord/rappels-p2`, ce banc est réécrit pour l'union à trois) :
    - einladungMerken existe et le défaut de ruheTage est 0 (jour de Berlin)
    - montrée aujourd'hui → tue le reste du jour, revient à 00:30 Berlin
    - 6 jours : se tait ; 8 jours : revient
    - « Später » dans Team ne tait pas l'invite de l'écran d'arrivée, et inversement
    - le jour se note à l'affichage SEULEMENT en mode jour (épingle D5 intacte)
    - les deux « Später » (iPhone et activer) notent la clé de l'instance
    - les props de la fenêtre Team restent (ruheKey, ruheTage, anker, titel, satz, klasse)
  - Plus deux rouges déjà déclarés : `leser-anker-poser` ⑬ (artefact ANKER à refabriquer au train) et `flex-zeilen` (déjà rouge sur la base).
- **Ordre de pose** : 150350 (en cours), puis **150351** (staging, puis prod), avec le kit §6.

## 11. Relecture P2 (preuve coord/preuves-rappels 56b413414), côté A : n1 à n4
- **n1** (survivants S6, S8, S9 de `push_letzte_aktivitaet`) : le banc `push-abdeckung-pglite` ajoute trois comptes qui n'ont que des sessions :
  - deux sessions, une ancienne et une récente : c'est la récente qui compte (S6, `max` remplacé par `min`, meurt) ;
  - `refreshed_at` frais avec `updated_at` ancien (S8 meurt) ;
  - `updated_at` frais avec `refreshed_at` null (S9 meurt).
- **n2** (survivant R5 du rollback) : avant le rollback, le banc note les cloches `push_fehlt` déjà retirées, puis vérifie qu'elles gardent leur date `zurueckgezogen_am` au caractère près. R5 (filtre `is null` retiré) meurt.
- **n3** (survivant S10) : `pg_proc.prosecdef = true` et `proconfig = {search_path=public, pg_temp}`, plus une épingle textuelle sur l'en-tête de la fonction dans 150351. S10 meurt.
- **n4** (fuseau de `refreshed_at`, aucune action) : dans GoTrue, `auth.sessions.refreshed_at` et `updated_at` sont des `timestamp` SANS fuseau, écrits en UTC.
  - `to_jsonb(...)::timestamptz` les lit dans le `TimeZone` de la session SQL. Sur Supabase, c'est UTC pour les rôles, pg_cron compris, donc la lecture est juste.
  - Avec un autre `TimeZone`, l'écart serait au plus de quelques heures, face à un seuil de 30 jours : au pire, un compte bascule un jour plus tôt ou plus tard. Ni cloche en trop ni chiffre faux de façon durable.
  - Si un jour il faut une lecture exacte : `(… ->> 'refreshed_at')::timestamp at time zone 'UTC'`. Ce serait une migration de plus, pas une retouche de 150351 une fois posée.

## 12. Relecture P2, côté B (`coord/rappels-p2`) : M1, piège, n5 à n8
- **M1 et piège** : voir §9 (union, plus le banc `push-einladung-team-m1`).
- **n6, plafond commun (décision du coordinateur)** : un PAS, c'est un jour où l'invite s'est montrée OU a reçu « Später ». Jamais deux pas le même jour (Berlin).
  - Le rythme 1/1/7/7/7/30 compte ces pas. Ignorée ou refusée, l'invite apparaît au plus 7 fois en 30 jours (bancs « toujours Später » et « toujours ignorée » : 5 à 7).
  - `ART_KEY` est supprimée : elle n'a jamais été en prod.
- **n5** : seule l'invite (activer, ou l'astuce iPhone) note un pas. La ligne « bloqué » ne touche plus au rythme : elle garde ses 14 jours. Tout affichage prend quand même le jour (plafond).
- **n7** : `einladungEntscheid` est une fonction pure. Elle attend le serveur sur PC, respecte le plafond pour l'iPhone aussi, laisse passer la carte QR d'abord et applique la ligne « bloqué ». E3, E7, E9 et P6 sont épinglés et tués.
- **n8** : la ligne « bloqué » dit comment débloquer SELON l'endroit :
  - navigateur : symbole à gauche de l'adresse, cadenas ou réglages ;
  - app Android installée : appui long sur l'icône → App-Info ;
  - app iPhone installée : Réglages → Notifications → Josan Cockpit.
  - Le lien `/download/`, qui n'expliquait rien, est retiré ; il reste « Ok ».
- Mutants : 15 tués sur B (n5 1, n6 3, P6 1, E3, E7, E9, QR, plafond, n8 5), plus M1 sur l'union.
