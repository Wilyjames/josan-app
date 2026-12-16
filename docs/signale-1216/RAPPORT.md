# SIGNALE (16.12.2026) — rapport

Branche `reprise/signale-1216` (partie de `reprise/ablaeufe-audit-1216`). Mission : ordre de la Chefin, « tout le jumeau
numérique prend en compte les nouveaux Abläufe ET les nouveaux signaux, sans perte de fonction » ; SIGNALE fait les signaux.
Clé : **`concept:signale_v2_1216`, livrée AUS** (fiche `docs/schalter/concept-signale-v2-1216.md`). Rien n'a été écrit
en staging ni en prod. Aucune donnée de paie lue ; aucun fichier de paie ouvert.

## Périmètre de lecture
Les 78 fichiers de `docs/signale-1216/perimetre.txt` (24 796 lignes) :
- règles du Zwilling et Netz : `src/lib/entscheidungen.js`, `src/modules/ln/zeitbefundLnRegel1214.js`, `src/modules/zwillingRegler/anker.js`,
  `src/lib/zwilling/{signalRegister,signalEinmal,drahtNkVerw1214,drahtT15,reglerSimulation,drahtVorschlaege,netzBasis,verdrahtungKern}.js` ;
- Tagesbericht et autopilotes : `src/modules/tagesbericht/{signale,signalKanal,signalRegler,signalSchwelle,fristen,erinnerung,eskalationKette,eskalationVerantwortung,meineSchritteV2,profilEmpfang,vorrat}.js`, `src/lib/autopilot/autopilot.js` ;
- cloches et Mein Zwilling : `src/modules/notifications/{repository,glockeZeilen,glockeNoetig,waechterUhr,waechterTor,tagesBuendel1213,uhrzeitGlocke,hooks,logic}.js`,
  `src/modules/zwillingRegler/q2/meinZwillingProfil.js`, `src/modules/tagesbericht/components/MeinZwilling.jsx`, `src/modules/zwillingRegler/ueberall.js` ;
- Planspiel : `src/modules/planspiel1215/lesen/{signale,ablaeufe}.js`, `src/modules/planspiel1215/host/{quellen,schalter,quellenLeser}.js` ;
- serveur : les 38 migrations des émetteurs (annexe B §B.3), plus `20261204200800_netz_signal_kanal.sql` (digest), `20261202000400_netz_perf_lauf.sql`,
  `20261204100050_netz_eskalation.sql`, `20260717100002_p2_notification_triggers.sql`, `20260718400000_p5_dokumente_kosten_notation_todos.sql`.
Exclus (paie), non ouverts : `src/lib/lohn*`, `lohnsaetze*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`, toute migration « lohn ».
Imports de paie notés sans être ouverts : `notifications/repository.js:32` (`maByName` de `src/lib/lohn.js`), `signalRegister.js:22` (`istLohnRegel` de `vorrat.js`, lu : pas un fichier de paie).
Constats par tranche : `docs/signale-1216/registre.json` ; tableaux d'émetteurs : `docs/signale-1216/registre-parts/{1..6}-constats.md`.

## Lecture intégrale prouvée
```
$ node scripts/lecture/registre-pruefen.mjs docs/signale-1216/registre.json $(cat docs/signale-1216/perimetre.txt)
périmètre : 78 fichiers, 24796 lignes ; registre : 78 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## Revérification des défauts C.1–C.6 (annexe B) — un faux constat est signalé, pas corrigé
| défaut | verdict | preuve |
|---|---|---|
| C.1 `rechnung_fehlt` sur la semaine en cours | PARTIEL | vrai sous `entscheidungen:rechnung_fehlt` (texte « dieser Woche ») ; `business:rechnung_fehlt_alle_wochen_1213` l'allume aussi pour les semaines à LN accepté (entscheidungen.js ~1723) |
| C.1 `l3-klaerung-fristen` +2 WT sans fériés | VRAI | 20261130121000 : fériés comptés comme ouvrés |
| C.1 `ln_fehlt` avant la validation du Zeitbefund | VRAI | la règle ne lit pas le Zeitbefund ; `ln_zeitbefund_offen` s'ajoute à côté sans la suspendre |
| C.2 aucun `cron.schedule` pour `netz_motor_ticken` dans le dépôt | VRAI pour le dépôt | 20261202000400:47-48 seulement en commentaire ; en prod le job `netz-motor` */15 existe (posé hors dépôt, mesuré par ABL-AUDIT) |
| C.2 `einweisung_fehlt` au début de la Schicht | VRAI | échéance = heure de début |
| C.2 `fuehrerschein_laeuft_ab` une fois expiré | VRAI | entscheidungen.js:738-743 ; le lien S103 (J-30…J+30) est sous `fuhrpark:fuehrerschein_d2_1204` AUS |
| C.2 BG : GF à J+3 | VRAI | 20261213200200:53, :56 (kritisch) |
| C.2 NK S110/S111 après la Frist | VRAI | drahtNkVerw1214.js ; R40/R41 ne relancent qu'un Ablauf en cours |
| C.2 `l1-abgelehnt-ohne-ersatz` à J-1 | VRAI | 20261130101000 : escalade quand le début est à ≤ 1 jour (J-1 et jour J) |
| C.3 paliers uniformes 1/2/3/5 WT, même Frist 0 | VRAI | reglerSimulation.js:108, :440 (Frist 0 par défaut) ; côté serveur `netz_motor_ticken` ⓕ, aucun palier en Std. dans le SQL (`frist_std` absent des migrations) |
| C.3 Tankbeleg 3/7/14 j, Material 7 j | PARTIEL | seuils bien là mais verrouillés ; aucun gardien ne lit le régleur (20261204200700) : un réglage n'a pas d'effet |
| C.3 `abwesenheit_ersatz` | VRAI, plus fort | un pas classé paie n'est pas suivi du tout par le moteur (reglerSimulation.js:507) |
| C.3 `vorschuss`/`nachtrag` 10 WT | nicht geprüft | Fristen du modèle 1204, hors périmètre ; `vorschuss` = paie, non ouvert |
| C.4 11 familles | VRAI | toutes confirmées ; LN de la semaine : PARTIEL (deux jobs, même type `ln_kw_fehlt`, mêmes destinataires lnb+chefin, mais projets disjoints Büro / autres) ; Miete : en plus un vrai doublon `material_miete_rueckgabe_faellig` + `mat_miete_ende` |
| C.4 `netz:signal_einmal_1204` ne replie que l'affichage | VRAI | signalEinmal.js:297-322 : `sende`/`sendeAlle` intacts, chaque cloche insérée et poussée |
| C.5 6 flux `anforderung_ueberfaellig_*` | PARTIEL | anker.js:51-56, une même ligne de catalogue pour des besitzer différents ; « v = einsatzleiter,lohn » non lisible dans le code (donnée serveur) |
| C.5 `kontrolle_offen`, `kette_schritt_wartet`, `lohn_abrechnung_ungesehen` | PARTIEL | voir 1-constats.md |
| C.5 `aufgabe_ueberfaellig`/`_blockiert` | VRAI | toute personne qui ouvre `todosall`, sans filtre sur le porteur |
| C.5 6 règles hors registre | VRAI | signalRegister.js:61-65 ; absentes aussi de `REGEL_ANKER` |
| C.5 pas `nicht_anwendbar` sans destinataire | **FAUX tel qu'écrit** | ils vont à qui porte la fonction ce jour (meineSchritteV2.js) ; le vrai trou : une fonction sans Träger ce jour → `kein_empfaenger` |
| C.5 « 60/106 actions du moteur sans destinataire » | cause trouvée | `empfaenger` n'est écrit qu'à l'exécution d'un starten/weitergeben/erinnern ; vide pour `schliessen`, vorgeschlagen/wartet, `kein_empfaenger` |
| C.6 31 règles sans Ablauf | VRAI | — |
| Annexe B §C.4 « netz:signal_einmal_1204 AUS » | FAUX | « an » en prod (déjà corrigé en tête de l'annexe) |

Constats neufs utiles au lot serveur :
- **le digest `netz-signal-digest` ne sert que les actions du moteur** (`netz_motor_ausfuehren`, 20261204200800:690-700). Les émetteurs pg_cron
  écrivent directement dans `notifications` ; une ligne dans `netz_signal_kanaele` est sans effet sur eux, et une ligne déposée dans
  `netz_signal_kanal_zustellung` est marquée « entfallen » au premier passage. Le routage digest demande donc une petite file neuve.
- `glocke_empfaenger` ajoute l'Administrator à **chaque** `dispo:*` : la copie Admin vient de là, pas des émetteurs.
- Le destinataire passe toujours par la colonne `an` de `notifications` puis `glocke_empfaenger(an)` : c'est le point unique où router par profil.
- Défauts annexes relevés (non corrigés) : `lv_alarm` rallume chaque jour une cloche retirée ; clé `push:abo_erinnerung` inversée (absente = actif) ;
  `unterkunft:fristen_server` et `bestaetigung:erinnerung_ep_server` inversées ; `erinnerungen_verarbeiten` exécutable par tout compte connecté ;
  clés « ein » au lieu de « an » (Daueraufträge, KV) ; `material-bestand` sonne la nuit.

## LOT 1 — la source unique (clé AUS)
`src/modules/signale1216/signalPlan.js` (données, aucun import) : **104 types**, chacun avec son pas du catalogue tiré du code
(97 rattachés, 2 « chaque pas » `*`, 5 sans pas avec la raison : BG, Push, KV, Daueraufträge, messages), son profil, son canal,
son moment, sa Frist et ses paliers, sa famille. `ALT` = l'avant : 54 règles, 46 émetteurs serveur (les 34 de l'annexe, éclatés
par famille quand un job en porte plusieurs), 3 gardiens du navigateur ; plus chaque type de Glocke reçu en prod sur 30 jours.
Planspiel : `quellenLeser.js` passe la source au lecteur des signaux sous la clé (une ligne ; AUS à l'octet).

Bancs (`src/modules/signale1216/__tests__/`, UTC et Europe/Berlin, 46/46) : aucune source perdue ; chaque pas existe ; chaque
profil = porteur du pas ; GF/Admin seulement pour leur décision ou au 3e palier ; Lohn : 0 signal ; paliers Std. / +0+1+3 WT ;
11 familles → un type chacune ; AUS : toutes les lectures rendent null et `quellenFuer` est identique à l'octet ; aucune lecture de plus.
Non-régression Planspiel (fichier par fichier, UTC ; les trois touchés aussi en Europe/Berlin) : ablaeufe-v2-1216 22, signale 27,
fiche 25, ablaeufe 31, geschichten 27, laeuft 36, regelkreis 20, wasWaere 19 — tous verts. Le banc navigateur
`planspiel-1215-sicherheit` (Chromium, > 200 s) n'a pas été mené à terme ici ; la clé AUS ne change pas le rendu.
Build (`VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x`) : vert, 139 assets.

### Choix tranchés (sans question)
- **Destinataire = profil du Schritt** dans le catalogue tiré du code, même quand l'ancien besitzer était autre : `kontrolle_offen` → QM
  (`projekte_aktenrepository#1`), `ln_freigabe_ohne_empfaenger` → Projektmanager, `bericht_kritisch` → Teamleiter (GF au 3e palier),
  `kette_woche_offen` → Admin (seul à « festhalten »).
- **Rôles hors bureau** : `mitarbeiter` (la personne concernée), `traeger` (Aufgabe, `*`), `auftraggeber`, `jedes` (Tagesbericht, Push) :
  jamais une personne nommée.
- **Paliers** : Frist en Std. → +0 / +4 / +8 Std. (GF en 8 Std. au plus) ; sinon +0 / +1 / +3 WT. BG : Frist légale 72 Std. en
  jours calendaires, GF à 48 Std. Pour la personne concernée, le 2e palier va au profil qui suit (Kraftstoff, LNB, Material).
- **Paie** : `lohn_ist_abweichung`, `lohn_abrechnung_ungesehen`, `monat_nicht_abschliessbar`, `ma_ist_lohn_korrigiert`, l'Antrag Vorschuss :
  gardés tels quels, ni lus ni routés.
- **Type de Glocke inconnu de la source** : inchangé, même clé AN.

## LOT 2 — le client lit la source (clé AUS)
- **Glocke** (`src/modules/signale1216/anbindung.js`, monté sur la même ligne que `signalEinmalAnbringen`, `notifications/repository.js:2219`,
  sans ligne décalée) : chaque cloche d'un type de la source reçoit `signalKanal` ; les cloches `digest` non lues d'un même type et d'un
  même jour deviennent une ligne (`signalAnzahl`, `signalGesammelt`) ; lire la ligne lit le groupe. Paie, type inconnu : intacts.
  Le son réel est le Push du serveur : lot 3.
- **Mein Zwilling** (`MeinZwilling.jsx:30, :74, :232`, aucune ligne ajoutée) : « Meine Signale » = les signaux que la source adresse à
  MON profil, avec le canal et le moment. Lohn : aucun.
- **Planspiel** : lot 1.
- AUS : chaque accroche rend l'objet reçu (même objet) — banc `anbindung-1216.test.js` (7/7, deux fuseaux).
- Non-régression : `notifications/__tests__` (86 fichiers) + 9 bancs Mein Zwilling + `t5a-qm-nachfassen-glocke` : **823/823 avant, 823/823 après**
  (comparés nom par nom, UTC) ; gardes Planspiel (aus-octet, épingles, clés, paie, lecteurs, serveur) : 36/36. Build : 139 assets.
- Choix : le regroupement du digest se fait aussi côté client, parce que la Glocke lit des lignes déjà écrites ; sans la migration,
  seul l'affichage change (le Push reste celui d'hier).

## LOT 3 — le serveur (migration ÉCRITE, non appliquée)
`supabase/migrations/20261216300000_signale_v2.sql` + `supabase/rollback/20261216300000_signale_v2_inverse.sql`, **générés** par
`node scripts/signale-1216/migration-schreiben.mjs` (`--check`) depuis la source. Additive, réversible, inerte clé AUS.
- **Destinataires des Glocken** : `signale_v2_plan` (132 types de notification → type v2, profils, canal, pas, Frist) et le déclencheur
  `trg_01_signale_v2` (BEFORE INSERT). Clé AN : une copie à un profil qui ne porte pas le pas ne part plus, le porteur la reçoit une fois ;
  un compte qui reçoit `dispo:<x>` sans porter x (expansion Admin, comptes à plusieurs profils : Lohn, QM, GF) n'a plus la copie, **seulement si un
  titulaire de x existe** ; `dispo:master` seulement pour les décisions de l'Admin ; Lohn ne reçoit aucun type du plan ; `konto:`/`ma:` jamais redirigés.
- **Canal** : `daten.signal_kanal` ; `still` et `digest` ne poussent pas (`push_ergebnis = 'nur_glocke'`, le marqueur que la push-uhr respecte déjà).
- **Digest** : `signale_v2_digest_zustellen()` + tâche `signale-v2-digest` (05:13 et 06:13 UTC, une Sammelmeldung poussée par compte et par
  jour). Choix : le digest du moteur (`netz-signal-digest`) ne sert que les actions du moteur (constat de lecture) ; y router les émetteurs
  directs aurait demandé de redéfinir `netz_signal_kanal_zustellen` : une petite file à part est plus sûre.
- **Tâches fondues** (jamais par la migration ; `signale_v2_cron_anwenden()` à la pose, `signale_v2_cron_zurueck()` remet exactement l'avant) :
  6 tâches Fuhrpark → `signale-v2-fuhrpark` (12 → 2 passages par jour) ; `ln-offenbach-ln-fehlt` + `n3-ln-kw-fehlt-alle` → `signale-v2-ln-woche` ;
  `team-anforderung-auto-erinnern` */15 → horaire (96 → 24).
- **Paliers en Std.** : `signale_v2_stufe(typ, seit, jetzt)` (+0 / +4 / +8 Std. après la Frist en Std.).
- **Pas fait, avec la raison** :
  · câbler `signale_v2_stufe` dans `netz_motor_ticken` : sa dernière définition (20261208022000) est hors du périmètre lu ; à faire sur ce corps-là ;
  · déclencher `netz-vorschlaege`/`-folgen`/`netz-motor` sur l'insertion d'un fait : ces tâches existent en prod mais pas dans le dépôt
    (posées à la main) ; une migration du dépôt ne peut pas les retrouver de façon sûre ;
  · `ausloeser` des 36 Abläufe jamais lancés : ils venaient de l'ancien catalogue écrit à la main ; le catalogue tiré du code a d'autres ids
    (338 Abläufe) : relève d'ADAPT-JUMEAU / ABL ;
  · index et purge de `notifications`, boucle du jumeau : FIX-SERVEUR (sa branche lue : seul `20261216100000_zwilling_echo_still` existe ; rien n'est doublé).
- Banc `signale-v2-1216-pglite.test.js` (arbre entier, 10/10, profil sans titulaire compris, UTC et Europe/Berlin) : AUS à l'octet, copie → porteur, ni Admin/GF/Lohn, still/digest
  sans push, paie et inconnu intacts, Sammelmeldung une fois par jour, fusion appliquée puis remise exactement, paliers en Std., l'inverse retire tout.
  Gardes de migrations (versions uniques, trois décisions, Wortlaut 477, gestes et gardes, schalter f2, garde 1064 des Glocken) : 90/90.
- Pose : appliquer la migration, `read_from["concept:signale_v2_1216"] = "an"`, puis `select public.signale_v2_cron_anwenden();`.
  Retour : `select public.signale_v2_cron_zurueck();` puis clé AUS, ou l'inverse.

## Pour la Chefin (décision non prise ici)
`kraftstoff:lexoffice_1201` est **an** en prod : un Tankbeleg **libéré à la main** part ensuite seul vers Lexoffice (job `kraftstoff-lexoffice`,
toutes les 5 min). La décision reste humaine, l'envoi est automatique. À trancher au regard de « Lexoffice jamais automatique ».
La source SIGNALE garde la Freigabe comme signal `sofort` au profil Kraftstoff ; elle ne touche pas à l'envoi.

## LOT 4 — mesure en prod (lecture seule, agrégats, aucun nom)
`node scripts/signale-1216/messung.mjs --ref prod --json` (16.12, 09:02 UTC ; `begin transaction read only … rollback`, `read_only: true` ;
types « lohn » exclus du SQL). Données : `docs/signale-1216/messung-prod-1216.json` (type × profil adressé × profil du compte ; comptes seulement).
Clés lues : `concept:signale_v2_1216` absente (= AUS), `netz:signal_einmal_1204` an, `kraftstoff:lexoffice_1201` an, `fix:nur_hauptprofil_1213` an.

Glocken sur 30 jours par profil du compte — **avant** (mesuré) / **après** (simulé : la source + le déclencheur de 20261216300000 ;
digest = une Sammelmeldung par compte et par jour ; une copie redirigée compte une fois par fait au porteur) :

| profil | avant | après |
|---|---|---|
| Administrator (master) | 2 953 | 528 |
| Mitarbeiter | 2 553 | 2 034 |
| Einsatzleitung | 1 774 | 622 |
| Geschäftsführung (chefin) | 1 659 | 149 |
| Verwaltung | 616 | 499 |
| LN-Management | 494 | 479 |
| Material | 371 | 355 |
| Lohn | 243 | 14 |
| QM | 140 | 18 |
| Projektmanager | 100 | 13 |
| Teamleiter | 94 | 10 |
| Fuhrpark | 0 | 17 |
| Kraftstoff | 0 | 105 |
| Statistiker | 0 | 5 |
| Unterkunft | 0 | 19 |
| **Push** (toutes les Glocken poussées) | **10 997** | **2 960** |

Lecture des chiffres :
- **Lohn 14** : ses propres messages (Push, chat, Tagesbericht à son compte) et l'Antrag Vorschuss adressé à `dispo:lohn` (paie, non touché).
- **Administrator 528** : Kraftstoff, Fuhrpark, Unterkunft et Statistiker **n'ont aucun compte dont c'est le profil principal** en prod ; leurs
  signaux vont aux comptes choisis comme Träger (dont l'Admin). Le déclencheur ne retire une copie que si un titulaire existe (jamais de perte).
  Les profils Kraftstoff/Fuhrpark/Unterkunft/Statistiker ci-dessus comptent les cloches qui leur sont adressées.
- **Mitarbeiter** : les cloches personnelles restent ; seul le canal change (still/digest).
- C'est une **simulation** sur les lignes mesurées : le chiffre réel après bascule est **nicht gemessen** (la clé n'est pas posée).
  À remesurer avec le même script, mêmes requêtes.

