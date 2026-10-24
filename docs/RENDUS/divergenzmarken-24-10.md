# SIM5 — mesure seule, 24.10.2026 — train-8-fonte (31b1c260d)

Rien écrit dans l'app, rien poussé en base. Mesure de code seule, sur le
clone de la session (`train-8-fonte`, tête de pose 31b1c260d = la tête EN
PRODUCTION). Pas de sous-agents, pas de sleep.

Canal : `send_message` vers `session_0191VVw41w8MN1WPX7jXawsh` (puis
`@parent`) a échoué deux fois avec `elevated_session_untrusted_device` — la
coordinatrice a indiqué ce fichier comme canal de secours.

Fait nouveau pris en compte : la migration `20261022220000` (retrait de la FK
`baustellen_loeschungen_baustelle_id_fkey`) est posée et effective sur les
deux mondes (mesuré par la session de pose). Elle n'explique donc PAS les 16
Divergenzmarken encore ouvertes en prod — c'est la question ①.

---

## ① Les 16 Divergenzmarken — pourquoi le retrait de la FK ne les ferme pas

### Cycle de vie complet, mesuré dans le code

**Écriture** — `divergenz_setzen` (migration `20260912280000`, table
`public.divergenz_marken`), 4 sites appelants :
- `src/lib/baustelleCascade.js:1528` — branche **"tabellen"** de la cascade
  de suppression d'une Baustelle, quand elle échoue (`catch` autour de
  l'appel RPC `baustelle_tabellen_loeschen`). Geste `kaskade`, grund =
  `"La cascade n'a pas atteint les tables : " + message d'erreur`.
- `src/lib/backup.js:1991` et `:2008` — une restauration de sauvegarde sans
  référence de tables, ou dont la restauration des tables échoue. Geste
  `wiederherstellung`.
- `src/modules/demo/global.js:901` — probablement un `werksreset`
  (sortie d'usine) qui n'atteint pas le second étage.
- La marque posée par la migration K2 elle-même le 12.09 (geste `manuel`),
  pour l'audit de l'époque.

**Lecture** — `divergenz_offen()` (SQL, ne rend qu'un booléen) ; et la
lecture DIRECTE de la table, délibérément préférée :
- `src/modules/diagnose/components/DiagnoseView.jsx:416-428` — `select` pur
  sur `divergenz_marken`, AFFICHAGE SEUL, aucune mutation.
- `src/modules/diagnose/sammler.js:457` (`divergenzFuerDiagnose`) — calcule
  `{offen, anzahl, seit, geste, wer, grund}` à partir de la plus ancienne
  marque ouverte, pour l'écran de diagnostic.

**Levée** — `divergenz_aufheben(p_wer, p_grund)` (SQL, migration K2,
lignes 52-66) :
- Exige un motif non vide (`raise exception 'Grund ist Pflicht'` sinon).
- **ZÉRO appelant dans tout `src/`** (grep `divergenz_aufheben` ne trouve
  que sa propre définition SQL et les commentaires qui en parlent).
- `grant execute ... to service_role` SEUL — jamais accordée à
  `authenticated`, jamais exposée côté client.
- Referme **TOUTES** les marques ouvertes d'un coup
  (`update ... where aufgehoben_am is null`) — aucun filtre par id ou par
  geste.

`src/modules/diagnose/sammler.js:434-451` documente la décision, explicite,
de Wilfrid (24.09.2026) :

> « Lever cette marque exige un motif signé par un humain, par conception du
> serveur : c'est un humain qui affirme que les deux étages se sont
> rejoints, jamais un programme. »

Et le même commentaire rappelle la mesure du 17.09 : une marque posée par la
migration K2 elle-même restait ouverte depuis le 12.09, et
`divergenz_offen()` — la fonction censée la révéler — n'était appelée par
AUCUN fichier de `src/`. C'est la même maladie qui explique les 16
d'aujourd'hui : rien dans la maison ne referme jamais une marque, qu'elle
l'ait affichée ou non.

### Causes, classées par vraisemblance

1. **(confirmée, cause principale) Le résolveur n'est jamais déclenché.**
   Ni automatiquement (aucun code ne rappelle `divergenz_aufheben` après un
   succès), ni manuellement via l'application (aucune porte UI, aucun
   bouton — `DiagnoseView.jsx` ne fait qu'afficher). C'est une décision de
   conception, pas un oubli : la levée doit être un acte humain hors-app.
   **Conséquence directe** : le retrait de la FK (`20261022220000`) empêche
   de NOUVELLES marques "kaskade" de naître pour cette raison précise, mais
   n'a et ne peut avoir AUCUN effet sur les 16 déjà posées — rien dans le
   schéma ni dans le code ne relie la suppression de cette contrainte à la
   table `divergenz_marken`. Ce sont deux mécanismes indépendants que seul
   le hasard de la même cascade a fait se croiser.

2. **(confirmée) Pas de reprise des échecs passés, même après correctif.**
   `baustelleCascade.js:1507-1517` referme bien le `kaskade-journal` (zweig
   "tabellen") quand la branche réussit — y compris lors d'une reprise après
   coupure (`kaskadenWiederaufnahme`) — mais cette fermeture n'appelle à
   aucun moment `divergenz_aufheben`. Même une cascade rejouée AVEC SUCCÈS
   après le correctif FK ne referme pas la marque qu'elle avait ouverte lors
   de son échec initial. Les deux mécanismes (journal de cascade et marque
   de divergence) ne se parlent jamais.

3. **(probable) Les 16 marques sont vraisemblablement hétérogènes.**
   Le texte même de la migration `20261022220000` dit que l'échec FK
   survenait "chaque fois que la Baustelle EXISTE et qu'un lauf_id est
   fourni" — "ce n'est pas un cas limite, c'est le chemin principal" — donc
   une bonne partie des 16 est probablement du geste `kaskade`. Mais
   `backup.js` pose aussi des marques `wiederherstellung` pour un motif
   TOTALEMENT différent (photo de sauvegarde sans référence de tables, ou
   échec de la restauration des tables) — **ce motif-là n'est pas touché du
   tout par le correctif FK**. Il est possible qu'une partie des 16 soit
   encore un défaut réellement non résolu plutôt qu'un résidu historique.

4. **(écartée comme cause résiduelle, mais cause racine historique).**
   L'ordre delete-puis-insert dans `baustelle_tabellen_loeschen`
   (migration `20260912390000`) est la cause RACINE d'une partie des 16 —
   déjà mesurée en PGlite et corrigée par `20261022220000`, confirmée posée
   sur les deux mondes. Elle n'est plus une cause active pour l'avenir ;
   elle explique seulement l'origine d'une partie du passé.

### Ce qui résorberait les 16 existantes

**Rien dans le code actuel ne le fait.** Il faut un geste SQL humain,
hors application, avec un rôle `service_role` (ou via la console
d'administration Supabase), appelant `divergenz_aufheben(wer, grund)`.

Risque à nommer avant de l'utiliser : cet appel lève **TOUTES** les marques
ouvertes en un seul geste, sans distinction. Avant de s'en servir :

```sql
select geste, wer, grund, gesetzt_am from public.divergenz_marken
 where aufgehoben_am is null order by gesetzt_am;
```

— pour vérifier qu'aucune des 16 n'est un `wiederherstellung`/`werksreset`
dont le défaut sous-jacent (une restauration qui n'a réellement pas atteint
les tables) reste non résolu. Lever une telle marque "signerait" une
réconciliation fausse.

**Réparation de fond proposée** (hors mandat de cette mesure, à valider) :
- border `divergenz_aufheben` par identifiant ou par geste, pour permettre
  une levée ciblée au lieu d'un "tout ou rien" ;
- et/ou brancher le succès de `zweigFertig("tabellen", tabellenZeilen)`
  (`baustelleCascade.js:1517`) vers un appel `divergenz_aufheben` ciblé sur
  la marque que cette même cascade avait posée à son échec précédent, pour
  que le chemin `kaskade` au moins se referme tout seul une fois réparé.

---

## ② Notifications orphelines — deux mécanismes distincts

Les deux ids nommés dans la mission — `schicht-zuweisung:rbz4cl6` et
`funktionen-bestaetigt:rbz4cl6` — partagent le même suffixe `rbz4cl6`, très
probablement un `maId` (identifiant de Mitarbeiter).

### Le chemin, d'après le code

- `funktionen-bestaetigt:<maId>` est l'id déterministe
  (`funktionenRepository.js:61`, `funktionenGlockeId`) de la cloche posée
  par `funktionenBestaetigen` (`funktionenRepository.js:161-168`), adressée
  `an: "ma:" + maId`. Elle n'est retirée que dans `funktionenZuruecknehmen`,
  et SEULEMENT quand TOUTES les fonctions de l'homme sont reprises
  (`funktionenRepository.js:224` : `if (!neu.length)
  notificationsRepository.zurueckziehen(...)`) — jamais au départ de
  l'employé.
- `schicht-zuweisung:<maId>:<weekTag>:<bloc>:<jour>`
  (`ereignisse.js:265-277`, `schichtZuweisungId`) ne se retire que par
  `beantworteteSchichtNotifs` — quand une réponse est donnée à LA Schicht
  concernée, ou que la personne n'est plus sur cette Schicht. Jamais non
  plus au départ de l'employé.

### La cause

`verwaltungRepository.mitarbeiterEntfernt` (`src/modules/verwaltung/
repository.js:1089-1244`) est la cascade de l'Austritt (le départ d'un
salarié). Elle couvre, dans l'ordre : Dokumente (archivage), Nachweise,
Freigaben, Anträge, Fuhrpark, Fahrgemeinschaft, Unterkunft, Material — **8
branches, chacune best-effort et tracée au Verlauf**.

**Elle ne touche jamais `notificationsRepository`.** Un grep de
`notificationsRepository|notifv2` sur l'intégralité de la fonction (lignes
1089-1244) ne trouve rien : aucune des 8 branches ne retire la moindre
cloche adressée `an:"ma:<maId>"`.

**Conséquence directe** : un `maId` retiré de la maison laisse TOUTES ses
cloches personnelles orphelines pour toujours — exactement le symptôme des
deux ids mesurés, qui désignent très probablement le même salarié parti.

### Les 3 autres ids (non nommés dans la mission)

Mécanisme probablement différent : un canal `dispo:<drole>` invalide DÈS
L'ÉMISSION plutôt qu'une entité supprimée après coup. `pruefeEmpfaenger`
(`src/modules/notifications/repository.js:1447-1464`) détecte ce cas mais
ne fait qu'un `console.warn` — jamais de purge, par conception
(« on ne corrige pas l'adresse automatiquement : deviner un destinataire
serait pire que de le signaler »).

Sur la piste donnée (`dispo:ln` / `dispo:hausmeister` /
`dispo:fahrgemeinschaft`) : la matrice réelle des profils
(`src/lib/roles.js`, objet `DISPO_ALLOW`) a pour clés `chefin,
einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, lnb, lohn, master,
material, projektmanager, qm, statistiker, teamleiter, unterkunft,
verwaltung`.
- **"ln"** n'existe pas — le vrai profil est **"lnb"**. `dispo:ln` tomberait
  dans le `console.warn` "unbekannter Empfänger" de `pruefeEmpfaenger`.
- **"hausmeister"** n'a jamais existé dans cette matrice ; il n'apparaît que
  comme exemple délibéré de "rôle qui n'existe pas" dans un test
  (`src/modules/diagnose/__tests__/n448-aucune-porte-nest-ecartee-en-silence.test.js:95`),
  jamais en production.
- **"fahrgemeinschaft"** EST un profil valide de la matrice.

Piste concrète d'un chemin qui construit une adresse `dispo:` sans
validation : `src/modules/todo/aufgabe.js:363` —
`an: t.besitzerRolle ? "dispo:" + t.besitzerRolle : "konto:" + t.besitzerId`
— construit l'adresse à partir d'un champ stocké (`besitzerRolle`) SANS la
revalider contre `DISPO_ALLOW` au moment de l'émission. Un rôle renommé ou
retiré après coup (comme l'ancien nom d'un profil) y resterait figé.

**Lien avec les 2 ids nommés** : pas direct. Ce sont deux mécanismes
différents (orphelin-par-suppression-d'entité pour les `ma:` vs
adresse-jamais-valide pour les `dispo:`), mais de la même famille de
défaut : rien dans le code ne revalide une adresse `an` après qu'elle a été
écrite.

### Réparation proposée

- (a) Ajouter une 9ᵉ branche "notifications" à `mitarbeiterEntfernt`, qui
  retire toutes les cloches `an:"ma:<maId>"` du salarié parti — best-effort
  et tracée, comme les 8 branches voisines.
- (b) Une purge outillée ponctuelle pour les 5 ids actuels
  (`notificationsRepository.zurueckziehen` par id, best-effort) — mais
  attention : ces deux familles (`schicht-zuweisung`, `funktionen-
  bestaetigt`) ne sont PAS dans `PRUEFBARE`
  (`src/modules/notifications/aufraeumen.js:26-30`, qui ne couvre que
  `antrag`, `antrag-lohn`, `beleg-fehlt`). Le balayage générique existant ne
  les voit déjà pas, et ne les verra jamais sans extension de cette liste.

---

## ③ #11 fz-tuev doublons — vérification et verdict

### Présence dans l'arbre

- `supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql`
  — PRÉSENTE (confirmé par `ls supabase/migrations/`).
- `supabase/migrations/20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql`
  — PRÉSENTE.
- `supabase/functions/notify/index.ts:198` — le correctif est présent :
  `p_quelle_id: clean(b?.id).slice(0, 160) || null` (c'était `.slice(0,
  120)` avant ce lot), aligné sur la coupe de `glocke_senden`
  (`20261010110000`, l.168, aussi 160).
- `src/__tests__/sim5-abw-notif-fz-tuev-doppelt-pglite.test.js` — EXISTE.

### Ce que le banc pince réellement

Le banc est très explicite dans son propre en-tête :
- **Il ne reproduit PAS le facteur 4** relayé depuis le staging ("JE N'AI
  PAS ACCÈS AU STAGING, ET JE NE REPRODUIS PAS LE FACTEUR QUATRE") — il le
  dit plutôt que de le maquiller.
- Il pince deux mécanismes réels mais **distincts** de la cause relayée :
  - ② Un avis SANS `p_quelle_id` se dédoublait à chaque émission faute de
    `on conflict` sur cette branche — corrigé par une idempotence sur LE
    SENS (destinataire, type, titre, texte, cible), bornée aux avis non lus
    et non retirés (④ : volontairement étroit, pour qu'un fait nouveau ne
    se perde pas en étant pris pour un doublon).
  - ④ Deux troncatures différentes (120 côté edge function, 160 côté
    `glocke_senden`) pour la même clef cassaient l'appariement
    `on conflict (empfaenger_id, quelle_id)` — un id > 120 caractères
    recevait deux clefs différentes selon le chemin d'écriture.
- Le banc mesure lui-même (clause ⑤) que **ce rail ne mord pas encore sur
  le rappel TÜV aujourd'hui** : son id vaut ~82 caractères
  (`fz-tuev:<uuid>:<date>:<étage>:<an>`), loin de la limite de 120. Donc **la
  cause du facteur 4 relayé par le staging reste NON ÉTABLIE par ce banc** —
  ce qui a été corrigé est une classe de défauts voisine, par précaution
  (rien ne borne la longueur d'un id de véhicule).
- Reste ouvert, non corrigé par ce lot : `BLANC-O4-NOTIF-01` —
  `glocke_senden` invente toujours `'nx-' || gen_random_uuid()` quand l'id
  manque, donc une clef fraîche à chaque émission pour les avis sans id.

D'après `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/fix/
ABW-NOTIF-FZ-TUEV-DOPPELT-01-O4.md` : 8 clauses du banc passent au vert avec
le correctif, 3 passent au rouge sans lui.

### Verdict : dans l'arbre, pose non confirmée

Le code est complet et mergé **dans l'arbre** (migration + fonction edge +
banc). Mais le dossier source lui-même, écrit le 23.10.2026, dit
explicitement : « ÉCRITE, JAMAIS APPLIQUÉE » pour la migration, et « CODE
ÉCRIT, JAMAIS DÉPLOYÉ » pour la fonction edge. `git log` sur ces deux
fichiers ne montre qu'un seul commit (une fusion de train) et aucune trace
postérieure d'une pose/déploiement — à la différence du correctif FK
(`20261022220000`) dont la pose a été mesurée et confirmée sur les deux
mondes par la session de pose du 24.10.

Sans accès à la base ou au runtime des Edge Functions, je ne peux pas
vérifier l'état live depuis le code seul. **Je retiens "attend une pose
locale"** tant qu'aucune mesure équivalente (par exemple un contrôle
`pg_proc`/`pg_catalog` confirmant la nouvelle définition de
`notification_upsert` en base, ou un relevé de déploiement de la fonction
edge) ne vient confirmer que ce lot est effectivement en vigueur côté
serveur.
