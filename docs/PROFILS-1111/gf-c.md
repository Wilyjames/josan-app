# PROFIL Geschäftsführung / Admin — axe C : COLLISIONS (M2.p-gf-c, passages 1 et 2, 11.11.2026)

Base : `m2/p-gf-c-1111`, partie de `2a8b95bc09` (arbre fondu du train 30).
Banc : build de prod LOCAL (adresse Supabase factice), monde PGlite du dépôt (`scripts/r33/boot-bank`, toutes les migrations, RLS par compte), double PostgREST, Chromium. Réseau coupé hors 127.0.0.1 : 0 requête sortie. Comptes : `p-rolle-master@bank.test` (Administrator) et `p-rolle-chefin@bank.test` (Geschäftsführung).
Harnais : `scripts/profils-1111/gf-c-harnais.mjs` (un contexte par utilisateur, une page par onglet, journal des écritures reçues, frein sur une route).

Limites du banc (dites une fois) :
- le WebSocket du temps réel est muet : « le temps réel écrase une saisie » se prouve par le code (vitest), pas au navigateur ;
- les fonctions edge (`admin-accounts`, `konfig`) ne tournent pas dans le banc : leurs fautes sont prouvées par lecture et contrat de source ;
- la vraie coupure réseau n'est pas jouable sous `page.route` (déjà dit par les parcours 019, 050, 066).

## 1. Fautes du passage 1 (13) — chacune a son banc `.rouge` (14 à 16 : voir §4)

| n° | prio | écran et scénario | obtenu → attendu | cause fichier:ligne | propriétaire | banc |
|---|---|---|---|---|---|---|
| PR-gf-c-01 | haute | Stammdaten › Baustellen-Adressen. A tape Ort « Speyer » ; B corrige en « Mainz » ; A enregistre une autre ligne ; A clique dans la ligne et ressort sans rien taper | 1 écriture pour 0 frappe, « Speyer » revient, correction de B perdue sans message → 0 écriture | `src/modules/stammdaten/BaustellenAdressenPanel.jsx:82-84`, `:104` | M1.c-divers1 | `scripts/profils-1111/gf-c-01-baustellen-adresse-veraltet.rouge.mjs` |
| PR-gf-c-02 | haute | même panneau, « 🌍 prüfen » pendant qu'un collègue corrige la rue | l'ancienne rue revient, marquée « geprüft » avec ses coordonnées → rien d'écrit si le texte a changé | `BaustellenAdressenPanel.jsx:38`, `:47` | M1.c-divers1 | `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` |
| PR-gf-c-03 | haute (droit écrasé) | Konten › « ✎ Rollen », deux Admins sur le même compte | B enregistre depuis une liste périmée : le rôle donné par A est retiré (ou un rôle retiré revient), sans avertissement → 409 « veraltet » | `src/legacy/App.jsx:17909`, `:17926` ; `supabase/functions/admin-accounts/index.ts:719-745` | A.u-app2 + M2.chef-serveur | `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` |
| PR-gf-c-04 | haute | Schalter `read_from`, deux Admins basculent deux domaines | la carte entière est réécrite : une bascule disparaît, les deux écrans disent « ✓ Gespeichert » → écriture atomique par domaine | `supabase/functions/konfig/index.ts:95`, `:209-212` | M2.chef-serveur | `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` |
| PR-gf-c-05 | normale | Koordination › Aufgabe : deux coches (ou deux pièces jointes) depuis le même écran, deux onglets, GF + Teamleiter | le second envoi défait le premier → les deux restent | `koordination/components/TeamleiterBereich.jsx:795-796`, `:879`, `:894` ; `repository.js:299`, `:369` | M1.r31 | `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` |
| PR-gf-c-06 | normale | Projekte › SOLL : A traverse « Anforderungen » / « Personal (Soll) » sans rien taper après une saisie de B | l'ancien texte de A écrase celui de B → un champ non touché n'écrit rien | `projekte/components/ProjekteBereich.jsx:846`, `:849` | M1.c-projekte | `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` |
| PR-gf-c-07 | haute (paie) | Lohn › « Alle prüfbaren freigeben » pendant que le Büro corrige des heures | la Freigabe en lot n'écrit pas le Brutto : la ligne recalculée (300 € au lieu de 150 €) reste « freigegeben » → périmée et reproposée, comme la Freigabe individuelle | `lohn/sammelfreigabe.js:176-185`, `:138` ; `SammelFreigabeKnopf.jsx:33` | M1.c-lohn1 | `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` |
| PR-gf-c-08 | haute (paie) | Monatsabschluss : une Klärung s'ouvre pendant que la GF tape SCHLIESSEN | le mois se ferme « regulär » avec la photo d'avant → la porte refuse sans `erzwungen` | `abschluss/repository.js:197-204` ; `MonatsAbschluss.jsx:202-205` | M1.c-durch | `gf-c-08-abschluss-offene-klaerung.rouge.test.js` |
| PR-gf-c-09 | normale (paie) | Lohn › Klärung : A décide « geklärt », B (écran périmé) envoie une question | le cas décidé retombe en « Frage gesendet » → refus | `lohn/klaerung.js:524`, `:598` ; `KlaerungTab.jsx:394-395`, `:424-425` | M1.c-lohn1 | `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` |
| PR-gf-c-10 | normale | Anträge : GF-A refuse avec motif, GF-B (écran périmé) clique « In Prüfung nehmen » | refus défait d'un clic, motif effacé (null), le Mitarbeiter garde sa cloche de refus → motif exigé | `antraege/timeline.js:76` ; `repository.js:560`, `:575-576` ; `SonstigeAntraegeBereich.jsx:211` | M1.c-antraege | `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` |
| PR-gf-c-11 | haute (perte) | Mitteilungen « An ALLE » / « Senden » pendant qu'un message arrive | la liste du rendu d'avant la question est réécrite : le message arrivé est effacé ; cloche et toast partent avant le verdict → écriture sur la valeur fraîche, verdict attendu | `src/legacy/App.jsx:13701-13703`, `:13714-13718` | A.u-app2 | `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` |
| PR-gf-c-12 | normale | droit « Baustellen-Adressen bearbeiten » retiré pendant que la GF a l'écran ouvert | son écran écrit, le serveur répond 200 ; après rechargement l'écran dit « Nur lesen » → écran et serveur jugent pareil | `supabase/migrations/20261031146100_k1_baustellen_adresse_recht.sql:61-65` ; `stammdaten/baustellenAdressen.js:23-24` | M2.chef-serveur | `scripts/profils-1111/gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` |
| PR-gf-c-13 | normale | Datencenter › « Dokument bearbeiten » : A renomme pendant que B reclasse | la catégorie d'ouverture de A repart et écrase celle de B → seul le champ changé part | `datencenter/components/DatencenterView.jsx:419` | M1.r30a | `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` |

Décisions prises seul (PROTOCOLE §5) :
- PR-gf-c-08 et PR-gf-c-10 demandent un REFUS de plus à une porte. Ce n'est pas une réduction de droit d'un profil (le geste reste possible : `erzwungen`, « Entscheidung zurücknehmen » avec motif) ; par analogie avec la décision L-M8 (une Freigabe ne tient que sur ce qui a été vu), je les signale sans interrupteur. Le propriétaire tranche s'il en veut un.
- PR-gf-c-12 : je ne propose PAS de retirer un droit (règle §7) ; je signale que l'écran et le serveur ne disent pas la même règle. Au propriétaire serveur de choisir le sens.

## 2. Déjà connu — cité, pas renuméroté

- « Mein Konto » à deux onglets (brouillon écrasé, « Gespeichert » avant le verdict, `App.jsx:17772-17776`) = **P020-F8** (corrigée par le Lot C, pas encore dans cet arbre).
- `katalogSetzen` écrit et journalise sans changement (`projekte/repository.js:606-616`) = **P069-07**.
- `rechteSetzen` : RPC réussie puis relecture en échec = erreur annoncée (`src/lib/rechte.js:161-164`) = **L1** (audit rechte).
- `supabase/seed.sql:158-163` redonne `rechte.write` à GF et Teamleiter dans le monde de banc = **P019-F7** (vu ici aussi : la GF de banc a les cases actives).

## 3. Écran par écran : ce qui est joué

Légende : N = joué au navigateur local ; V = prouvé en vitest sur la vraie porte ; L = lu dans le code (client + migration) ; — = pas joué.

| écran | double envoi | deux utilisateurs, même ligne | temps réel sur une saisie | droit changé en session | deux onglets | file hors ligne ×2 |
|---|---|---|---|---|---|---|
| Rechte (matrice) | N : double clic = 2 écritures identiques `{rolle, recht, an:true}`, état final cohérent, sans faute. Verrou à une seule case (`RechteMatrix.jsx:71-117`) : sans dégât | L : `rechte_setzen` pose une valeur absolue par (rôle, droit) ; le dernier gagne sur la case, les autres cases ne bougent pas | L : pas de brouillon | N : PR-gf-c-12 | L : comme deux utilisateurs | L : RPC, pas dans la file |
| Konten / Rollen | L : `busyK`, 409 `konto_besteht` à la double invitation | L : **PR-gf-c-03** | L : pas de temps réel sur la liste (cache 60 s) | — | L : même faute | — (edge) |
| Stammdaten › Baustellen-Adressen | N : une sortie de ligne = 1 écriture | N : **PR-gf-c-01**, V : **PR-gf-c-02** | même mécanisme que 01 | N : **PR-gf-c-12** | même faute que 01 | L : une entrée par clé |
| Stammdaten › Mitarbeiter, Parameter | L : `GeduldigesFeld` n'écrit qu'une fois | L : `mutiereStammdaten` rejoue sur la lecture fraîche (CAS par version) | L : `GeduldigesFeld` ne prend la valeur externe que hors focus | — | L : CAS, refus dit | L |
| Lohn › Freigabe | L : « bereits freigegeben » au 2e appel, bouton `disabled` | V : **PR-gf-c-07** | L : aucun effet ne re-sème | — | même faute | L |
| Lohn › Klärung | L : pas de garde sur « Senden » (dans PR-gf-c-09) | V : **PR-gf-c-09** | L | — | même faute | L |
| Monatsabschluss | L : `busy` + `nurEinmal`, « bereits geschlossen » | V : **PR-gf-c-08** | — | — | même faute | L |
| Anträge | L : même décision rejouée = pas d'écriture | V : **PR-gf-c-10** | L | — | même faute | L |
| Bestätigung | L : `busy` sur les tableaux, `erfassen` idempotent | L : candidat C1 ci-dessous | L | — | — | L |
| Einsatzsteuerung / Plan | L : garde `LAUFEND` sur « Plan an alle » | L : fusion base / mien / serveur avec conflits montrés | L | — | L | L : fusion à trois voies |
| Projekte | L : `anlegen` reconnaît le double clic (10 s) | V : **PR-gf-c-06** ; P069-07 | même mécanisme | — | même faute | L |
| Koordination | L : `clientRequestId` sur les portes | V : **PR-gf-c-05** | L | — | même faute | L |
| Datencenter | L : patch identique ignoré | V/L : **PR-gf-c-13** | L | — | même faute | L |
| Papierkorb (restaurer) | L : verrou à une seule ligne (`PapierkorbAnsicht.jsx:33`), le serveur tranche (`for update`, `schon_wiederhergestellt`) : pas de doublon | L : restaurer contre supprimer = tranché par le serveur | — | — | L | L : RPC |
| Schalter / réglages | L : `rfBusy` | L : **PR-gf-c-04** | — | — | même faute | — (edge) |
| Mitteilungen | L : identifiants de cloche déterministes | V/L : **PR-gf-c-11** | même faute | — | même faute | L |

Protections lues et trouvées solides (à ne pas re-tester) : contrôle de version de chaque `sSet` (`src/lib/storage.js`), file par clé avec verrou entre onglets et rejeu sur lecture fraîche (`sSeriell`, `seriellesRepository`), file hors ligne à une entrée par clé avec fusion à trois voies et quittance d'intention (`src/supabase.js:934-956`), `rechte_setzen` absolu et journal seulement si une ligne change, portes serveur du Papierkorb.

## 4. Passage 2 (11.11, sur demande du chef) — les six candidats

| candidat | verdict | suite |
|---|---|---|
| C1 — Bestätigung : `validieren` rejoué après collision | **TIENT → PR-gf-c-14** (haute, porte de paie). Mesuré sur la vraie porte, 1 collision simulée sur le 2e `sSet` : après « zurücknehmen », la Schicht reste « bestaetigt » au lieu de « offen ». `bestaetigung/repository.js:806-816`, `rueck.js:175-178`, `:242-244` | M1.c-antraege · `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` |
| C2 — Urlaub / Krank : décider depuis une liste périmée | **TIENT → PR-gf-c-15** (normale). A accorde, B (voyait « eingereicht ») refuse : `ok:true`, « abgelehnt » par-dessus « genehmigt », rien n'est dit. `abwesenheit/repository.js:161-185`, `App.jsx:13448` | M1.c-zeit + A.u-app2 · `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` |
| C3 — Tausch accordé, balayage perdu au rejeu | **TIENT → PR-gf-c-16** (normale). 1 collision simulée : la demande concurrente reste « kollege » au lieu de « entfallen », pas de cloche. `antraege/repository.js:513-514`, `:642-646` | M1.c-antraege · `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` |
| C4 — Datencenter : ordre des catégories, Auffälligkeiten | **ÉCARTÉ.** L'ordre est une préférence d'affichage partagée : « le dernier gagne » ne perd aucune donnée. Auffälligkeiten : affichage seul, le serveur reste juste (upsert idempotent), un rechargement remet l'écran. | — |
| C5 — Registre : fiche retirée pendant qu'un Zeiger est posé | **ÉCARTÉ pour ce poste.** `ficheZuruecknehmen` n'a aucun appelant d'écran : aucun utilisateur ne peut provoquer la course aujourd'hui. À reprendre le jour où un bouton l'appelle. | — |
| C6 — Konten : verrou `busyK` à une seule case | **ÉCARTÉ.** Il faut trois clics croisés pendant un envoi ; le serveur pose une valeur absolue (`setActive`), l'état final est juste ; l'effet se limite à une ligne de Verlauf et une cloche en double. Mineur, pas de banc. | — |

Dédoublonnage contre les revues (branches `a/rev-*`, `a/mod-*`, `a/corr-antraege`, `a/lot-k`, `a/lot-c`, `a/lot-l`, `a/u-app1`, `a/u-app2`, têtes du 11.11) — le texte fautif de chaque faute a été cherché sur la branche de son module :
- **PR-gf-c-01 et PR-gf-c-02 : DÉJÀ CORRIGÉES** sur `a/rev-stammdaten-1111` @43246066d8 (commit 50483a8a9b, « mod-stammdaten 2 »), pas encore dans le train. Mes deux bancs rejoués sur cette tête sont VERTS (sonde 01 : 0 écriture, « Mainz », code 0 ; vitest 02 : 1/1). Dit à M1.c-divers1.
- PR-gf-c-03 à 16 : texte fautif encore présent partout, aucune correction existante.

Navigateur, monde semé par la sonde (aucun fichier du dépôt touché) :
- **Projekte** : PR-gf-c-06 jouée à deux utilisateurs — 1 écriture pour 0 frappe, « alt » revient par-dessus « neu von B » (`scripts/profils-1111/gf-c-06-projekte-soll-blur.rouge.mjs`, code 1).
- **Anträge** : PR-gf-c-10 — A refuse avec motif, B (écran d'avant) clique « In Prüfung nehmen » : 1 écriture, « pruefung », motif null, toast « ✓ Antrag bearbeitet » (`gf-c-10-antrag-pruefung-veraltet.rouge.mjs`, code 1).
- **Lohn › Klärung** : PR-gf-c-09 — cas décidé « geklärt » par A, B (écran d'avant) envoie une question en double clic : 2 écritures, retombe en « Frage gesendet » (`gf-c-09-klaerung-frage-veraltet.rouge.mjs`, code 1).
- **Lohn › Sammelfreigabe** : PR-gf-c-07 — sur le monde de banc tel quel, « Alle prüfbaren freigeben » écrit 2 Freigaben, 2 sans `brutto` : la cause est vue dans le vrai build (`gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs`, code 1). La correction d'heures qui suit n'est pas rejouée (Schicht du plan à modifier) : elle reste prouvée en vitest.
- **Koordination** : PR-gf-c-05 — deux onglets du MÊME compte GF, onglet 1 coche « Eins », onglet 2 coche « Zwei » : « Eins » est décochée (`gf-c-05-koordination-zwei-haken.rouge.mjs`, code 1).
- **Datencenter** : PR-gf-c-13 — A ouvre « ✎ Bearbeiten » (« ln »), B reclasse en « tankbeleg », A change le nom seul : « ln » revient, toast « Gespeichert » (`gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs`, code 1).
- **Papierkorb** : TIENT. A double-clique « Wiederherstellen » et B clique en même temps : 3 RPC (le double clic passe : `laeuft` n'est posé qu'au rendu suivant), mais 1 fiche revenue, 1 marque, 1 ligne de journal, « Bereits wiederhergestellt. » ×2 (`gf-c-sonde-papierkorb-doppelt.mjs`, code 0). Limite du banc : le double PostgREST ne lit pas `daten->>vorlage` ; la sonde sert la LECTURE de la corbeille elle-même, la restauration passe par la vraie porte.
- Les sondes rejouées en local : `GF_C_DIST=<dossier> TZ=UTC node scripts/profils-1111/<sonde>.mjs`. Relevé : `docs/PROFILS-1111/mesures/gf-c-passage-2.json`.

## 5. Non joué, et pourquoi

- Temps réel entre deux navigateurs et vraie coupure réseau : limites du banc (ci-dessus).
- Création de comptes, rôles, interrupteurs au navigateur : les fonctions edge ne tournent pas dans le banc.
- Lohn (correction d'heures après la Sammelfreigabe), Monatsabschluss, Bestätigung, Urlaub, Tausch au navigateur : demandent un plan modifié ; prouvés sur les vraies portes en vitest (07 en partie au navigateur, voir §4).
