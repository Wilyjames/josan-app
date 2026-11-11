# RAPPORT m1/ba-08-admin-1111 — audit métier « admin, droits, connexion » (M1.ba-08, 11.11.2026)

Ordre : `origin/m1/ba-ordres-1111:ordres-ba/ORDRE-M1.ba-08.md`. Base : `origin/coord/train-ecrans-5` @c15b37dde7.
Domaine : Rechte, Stammdaten, Audit, AuthGate (connexion), Diagnose (System-Health), Demo.

## 1. Ce qui n'a PAS été refait (déjà corrigé ou sur une branche vivante)

| Constat | Où c'est déjà |
|---|---|
| 31 #1 / G30 — l'auto-déconnexion désabonnait le push | train (AuthGate.jsx:858, `abmeldeGrundNehmen() === "inaktiv"`, E5 05.11) |
| 31 #3 / G32 — le miroir restait après un départ subi | train (AuthGate.jsx:422, :449) |
| 31 #7 — lien expiré `otp_expired` sans un mot | train (AuthGate.jsx:319-320, 04.11) |
| AuthGate : lecture `profiles` sans session (42501 anon) | branche vivante `m2/zero-authgate-1111` @0b8a48f337 (l.10, l.603) — mes lignes ne la touchent pas, `merge-tree` propre |
| `stammSchirm.darfPersonalakte` (P019) | `m2/zero-p019-personalakte-1111` — je n'ai pas touché `stammSchirm.js` |
| Baustellen-Adressen, règle du serveur | `m2/zero-pr-gf-c-12-1111` — je n'ai pas touché `baustellenAdressen.js` |
| `audit/mappeQuellen.js` | `m2/zero-pr-gf-l-01-1111` — non touché |
| 30 #3 — Backfill : chaîne cassée en phase 1 sous `tables`, double préfixe | train (DiagnoseView.jsx:590-612, `backfillInPhasenGeschuetzt`, K3-DIAG-BACKFILL 30.10) |
| Audit-Mappe / NK-Register / QM-Übersicht (≈ 20 bancs `mod-audit-1111`, `rev-audit-1111`) | déjà sur le train (lots mod-audit / rev-audit) |

## 2. Tableau d'audit — EXIGENCE → écran → verdict

| # | Exigence (Wortlaut) | Écran | Profil | Verdict | Fichier:ligne |
|---|---|---|---|---|---|
| E1 | « le profil administrateur a acces a tout..il doit aussi avoir tout les diagnose de l application ou des beugues, ou des warnung de tout les berieich memoire pleine » (l.135) | System-Health | Administrator | OK (12 auto-contrôles, Speicher, journal d'erreurs, Gate-Sweep, file d'attente) | `src/modules/diagnose/components/DiagnoseView.jsx` |
| E2 | idem — une marque de divergence « se lève par un humain avec un motif » | System-Health › Befund « Divergenz offen » | Administrator | **MANQUANT → CONSTRUIT** (30 #6) | `src/modules/diagnose/components/DivergenzAufheben.jsx` (neuf), `DiagnoseView.jsx:1094` |
| E3 | idem — le Lese-Umschalter dit l'état réel | System-Health › Lese-Umschalter | Administrator | **FAUX → CORRIGÉ** (G29 = 30 #1, #2, #11) | `src/modules/diagnose/lesequelle.js` (neuf), `DiagnoseView.jsx:660-680, :1301-1312` |
| E4 | « tu mets l application en sortie d unsine … mais u n enleve pas les bases de donnée (fuhrpark non de mitarbeiter , laga etc)..mais tout les autres element » (l.509) | System-Health › Werksreset | Administrator | **FAUX (texte) → CORRIGÉ** : « Test-Eingaben » taisait que les données réelles partent (30 #7) | `DiagnoseView.jsx:1039, :1136` |
| E5 | « n oubliE pas l administrator voit tout il a tt les dRoits » (l.155) | Stammdaten › Alle Rechte / Module je Profil | Administrator | OK — vu en local 390/820/1440 ; Administrator verrouillé (jamais retirable) | `src/modules/rechte/RechteMatrix.jsx`, `ModuleJeProfil.jsx` |
| E6 | chaque profil ne voit que ce qu'il doit voir | Stammdaten | GF, Teamleiter, Einsatzleitung, Verwaltung, QM | OK — « Alle Rechte » et « Module je Profil » absents pour les 5 (mesuré : `data-anker="rechte.matrix"` absent) ; Teamleiter/Einsatzleitung sans « Büro-Personal » ni « Disposition-Zugänge » | tour local, §4 |
| E7 | « QM sieht ALLE Menüs, nur lesend » (Inhaber 27.10, W4) | System-Health | QM | INCOMPLET (30 #5) : le `<fieldset disabled>` grise aussi les gestes de LECTURE (Details, filtres Gate-Sweep, « neu prüfen »). Le banc `src/__tests__/w4/r35-q4-qm-nur-lesend-pglite.test.jsx:273` fige ce fieldset : changer la forme demande une décision — **non touché**, proposé §5 | `DiagnoseView.jsx:1091` |
| E8 | « est ce que ce n est pas possible d attribuer 2 profil a un meme mail? » (l.161) | Mein Konto › Team & Rollen | Administrator, GF | OK (« Mehrere Profile … über „✎ Rollen“ ») — écran d'App.jsx, hors de mes modules | `src/legacy/App.jsx` |
| E9 | Connexion : lien d'invitation / réinitialisation → nouveau mot de passe | AuthGate « Neues Passwort » | tous | **FAUX → CORRIGÉ** (31 #6 : tout refus disait « E-Mail oder Passwort falsch. » sur un écran sans champ E-Mail) | `src/modules/rechte/neuesPasswort.js` (neuf), `src/AuthGate.jsx:977` |
| E10 | idem — une faute de frappe à l'invitation | AuthGate « Neues Passwort » | tous | **INCOMPLET → CORRIGÉ** (31 #14 : un seul champ ; « Abbrechen » ne disait pas qu'il déconnecte) | `src/AuthGate.jsx:975, :1071-1076` |
| E11 | « Attention n enleve pas ma banniere jaune » ; « qand on chosi dispo on doit aussi voir que le choix est sur disposition » (l.9609) | AuthGate (accueil) | tous | OK (vu 390/820/1440, 0 débordement) | `src/AuthGate.jsx` |
| E12 | Konto umhängen (décision n°9) | Stammdaten › Konten | Administrator | OK (logique relue, bancs existants) | `src/modules/stammdaten/KontoUmhaengen.jsx` |
| E13 | « le globale demo … les changement ne zahlen que innerhalb la demo » (l.1075) | System-Health › Globale Demo | Administrator | FAUX, **routé** — G13 (Audit K4) : la Demo globale écrit les tables réelles ; cause dans `src/lib/storage.js`, `src/data/repositories/planung.js`, `backendFlag.js` (hors de mes modules, compte A) | voir Audit K4 G13 |
| E14 | Audit-Mappe, Abweichungen, QM-Übersicht | QM, GF, Administrator | OK — 0 erreur, 360–500 ms, 0 débordement aux 3 largeurs | `src/modules/audit/components/*` |

## 3. Fautes : trouvées / corrigées / routées

Corrigées sur cette branche (5) :
1. **31 #6** — « Neues Passwort » : `neuesPasswortFehlerText` (trop faible, identique, lien expiré, sinon phrase générale ; réseau / 429 / panne gardent la phrase de connexion). Jamais plus « E-Mail oder Passwort falsch. ».
2. **31 #14** — second champ « Passwort wiederholen », contrôle avant envoi (`neuesPasswortPruefen`), plancher de 10 caractères inchangé, « Abbrechen » porte un `title` qui dit la déconnexion.
3. **G29 = 30 #1, #2, #11** — Lese-Umschalter : l'état affiché est celui que lisent les lecteurs (planung sans valeur = `tables`, `dual` = `dual`, autres domaines : `tables` seulement si posé) ; une copie KV éteinte (`<Bereich>:kv = aus`) fait annoncer et confirmer le retour sur KV comme PÉRIMÉ ; la Bereitschaft se vérifie d'elle-même avant « tables ».
4. **30 #7** — Werksreset : « Alle Bewegungsdaten werden gelöscht — echte Eingaben genauso wie Tests ».
5. **30 #6** — écran manquant « Divergenz aufheben » (construit, §2 E2).

Routées / non corrigées (aucune ligne écrite hors de mes modules) :
- **G13 (40 #1)** Demo globale non étanche — `src/lib/storage.js`, `planung.js`, `backendFlag.js` : compte A, déjà au registre de l'Audit K4 (décision 7 de GESAMT-K4).
- **30 #5** QM lecture seule trop large (gestes de lecture grisés) : décision de forme (banc w4 qui fige le fieldset) — proposition §5.
- **30 #8** motifs de marques en français (« Audit du 12.09 : la sortie d'usine … ») : texte posé par la migration K2 (données, pas code) ; l'écran neuf l'affiche tel quel. Une traduction à l'affichage relève de `src/lib/diagnose.js` (compte A).
- Observation sans faute : QM voit les taux « FUNKTIONSZUSATZ (€/H) » dans Stammdaten parce que `ansicht.loehne` est au standard du QM (rechteKatalog, décision W4 « alle Menüs, nur lesend ») — c'est la règle décidée, rien n'est retiré.
- Observation banc : `m2/train33-candidat-2-1111` est en conflit avec le train sur `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (fichier que cette branche ne touche pas).

## 4. Erreurs vues — tour local (Playwright, build local, PGlite, réseau bloqué hors 127.0.0.1)

9 profils (master, chefin, teamleiter, einsatzleiter, verwaltung, qm, lohn, statistiker + connexion) × 390 / 820 / 1440 px.
- Erreurs console propres à l'app : **0**. Les seules (`404 admin-accounts`, `400 app_speicher_statistik: storage.objects`) viennent du double : la fonction edge et `storage.objects` n'existent pas dans PGlite.
- Débordement horizontal : **0** (scrollWidth = largeur partout).
- Écrans blancs / textes anglais : **0**.
- Temps jusqu'à l'écran stable : Mein Konto 50–320 ms ; Abweichungen 360–450 ms ; Audit-Mappe 370–500 ms ; QM 360–530 ms ; Stammdaten 850–1 900 ms (master 390 px le plus lent : 1 916 ms) ; System-Health 800–2 200 ms. Menu après connexion : 2,0–2,8 s.
- Connexion : accueil OK aux 3 largeurs ; « Neues Passwort » joué : deux saisies différentes → refus nommé, deux saisies égales → « Passwort gesetzt. » (390/820/1440, 0 erreur).
- « Divergenz aufheben » joué : 2 marques ouvertes → 1, `aufgehoben_von` = le compte, `aufhebung_grund` = le motif saisi.
- Double envoi : les deux gestes neufs sont gardés (`busy` / `laeuft`).

## 5. Proposition (décision à prendre, rien n'est changé)
30 #5 : remplacer le `<fieldset disabled>` de System-Health en lecture QM par un `disabled={… || nurLesen}` sur les ~15 gestes d'écriture, pour rendre au QM Details, filtres, « neu prüfen », « Lese-Umschalter anzeigen ». Demande de réécrire l'assertion de `src/__tests__/w4/r35-q4-qm-nur-lesend-pglite.test.jsx:273` (forme, pas droit). Élargit ce que le QM peut LIRE, ne retire rien.

## 6. Bancs joués (codes nus)
- `src/modules/rechte/__tests__/ba08-neues-passwort.test.js` — rouge avant (module absent ; `anmeldeFehlerText(weak_password)` = « E-Mail oder Passwort falsch. »), vert après 7/7.
- `src/modules/diagnose/__tests__/ba08-lese-umschalter-sagt-was-gilt.test.js` — rouge avant (`(rfMap[d] || "kv")`, « sofortiger Rollback. », « Test-Eingaben »), vert après 5/5.
- `src/modules/diagnose/__tests__/ba08-divergenz-aufheben.test.jsx` — rouge avant (aucun appel `divergenz_marke_aufheben` dans src/), vert après 7/7.
- `src/__tests__/abmelden-nur-dieses-geraet.test.js` ⑤ — saisie ajoutée dans le second champ (l'écran l'exige désormais) ; l'assertion (`scope: "global"`) est inchangée.
- Suites : tous les bancs qui citent AuthGate + rechte : 66 fichiers, 660 verts ; diagnose + demo : 36 fichiers, 307 verts (puis 21 diagnose, 182 verts) ; bancs qui citent DiagnoseView/Werksreset hors module : 68 fichiers, 1 326 verts. eslint 0 sur les fichiers touchés.

## 7. Migrations
Aucune (plage 20261111418700–799 non utilisée).


## 8. RECENTRAGE TERRAIN (ordre de Wilfrid, 11.11 ~21:40Z) — les gestes, joués en local

Banc : build local, PGlite (scripts/r33/boot-bank), réseau bloqué hors 127.0.0.1. La fonction edge `admin-accounts` n'existe pas dans le banc : pour les gestes de compte, ses réponses sont simulées (inventées) au niveau du navigateur ; l'écran, ses gardes et l'appel envoyé sont réels.

| Geste | Profil | Verdict | Étapes / obtenu | Cause / suite |
|---|---|---|---|---|
| Créer le compte d'un nouveau Mitarbeiter | Administrator, GF, Verwaltung (390 px) | MARCHE (écran) | Stammdaten › fiche › e-mail saisi → « Einladen » (82×44 px) → UN appel `invite` {role: mitarbeiter, mitarbeiter_id} → « Einladung an den E-Mail-Server übergeben … » → liste relue. Teamleiter : pas de bouton (correct, `sonder.mitarbeiter_einladen`). Sans e-mail : bouton gris, « Zuerst E-Mail eintragen ». Serveur relu : fiche déjà dotée d'un compte → 409 nommé (`admin-accounts/index.ts:529-552`) | — |
| Inviter une Disposition avec un rôle | Administrator 390, GF 1440 | MARCHE (écran) | Mein Konto › Team & Rollen → e-mail + Rolle → « Einladen » → `invite` {role: disposition, drole} | — |
| Donner un 2e rôle | Administrator, GF | MARCHE (écran) | « ✎ Rollen » → cocher Teamleiter → Speichern → `setDroles` {droles, vorher_droles} → « Rollen gespeichert » | — |
| Le nouveau compte se connecte (lien) et pose son mot de passe | tous | MARCHE (corrigé, WAGON 1) | voir §2 E9/E10 : deux champs, refus nommé, « Passwort gesetzt » | — |
| Il voit SES écrans, pas ceux des autres | 16 profils, 390 px | MARCHE | chaque entrée de menu (même repliée) ouverte : 0 écran blanc, 0 débordement, 0 erreur propre à l'app ; Mitarbeiter : 6 onglets seulement ; QM : mentions « darf … nicht schreiben » (lecture seule voulue) | signaux restants = banc (`daten->>vorlage`, `storage.objects`) |
| Réinitialiser un mot de passe (Admin) | Administrator, GF | MARCHE (écran) | « Reset » → confirmation → mot de passe généré affiché → `resetPassword` | — |
| « Passwort vergessen? » (la personne) | Mitarbeiter 390/1440 | **CORRIGÉ** | sans e-mail : « Bitte zuerst deine E-Mail eingeben. » ✓ ; un refus 4xx disait « E-Mail oder Passwort falsch. » (aucun mot de passe saisi) → maintenant « Der Link zum Zurücksetzen konnte gerade nicht gesendet werden — bitte in einigen Minuten erneut versuchen. Klappt es nicht, setzt der Administrator oder die Geschäftsführung dein Passwort zurück. » (joué 390/1440) | `src/AuthGate.jsx:962` → `src/modules/rechte/zuruecksetzen.js` ; **WAGON EXPRESS** `m1/ba-08-vergessen-1111` @6b6097f911. Attentes de 2 bancs qui figeaient le défaut remplacées, même rigueur : `bugs947/l02/S007-1-S007-2.test.js:78` (attend `zuruecksetzenFehlerText`, refuse `anmeldeFehlerText(error)` dans forgot) ; `agenten-r23-sitzung-passwort-und-profil.test.js:211` (épingle la branche d'échec de la CONNEXION, son vrai sujet). Banc neuf `ba08-passwort-vergessen` 4/4, rouge sur la prod |
| Désactiver un compte | Administrator, GF | MARCHE (geste) / **CORRIGÉ (texte)** | « Deaktivieren » → `setActive` {aktiv:false} → « Zugang deaktiviert — im Verlauf dokumentiert ». La personne se connecte : la prod disait « Konto noch nicht freigeschaltet … keiner Rolle zugeordnet … an die Disposition » → maintenant « Dieses Konto wurde deaktiviert » + à qui s'adresser (joué : MA 390, Teamleiter 820/1440) | `src/AuthGate.jsx:1113-1114` → **WAGON EXPRESS** `m1/ba-08-deaktiviert-1111` @10e8dbb3b7 (bus 20261111T220013Z-M1_ba-08-A-5r44) |
| — remarque | Administrator, GF | à voir | « Deaktivieren » part au premier toucher, sans confirmation (réversible par « Aktivieren ») | `src/legacy/App.jsx` (A.chef-uniques) — pas bloquant, signalé ici seulement |

## 9. Fusions
Cette branche a fusionné (merge) `origin/coord/train-ecrans-5` @cb69b5f7e8, puis `m1/ba-08-vergessen-1111` (conflit d'une ligne d'import dans AuthGate.jsx, résolu : les deux imports gardés) et `m1/ba-08-deaktiviert-1111` (propre). Elle porte donc les trois. Bancs après fusion : rechte + diagnose + AuthGate 87 f., 839 verts.

## POINT D'ARRÊT — FINI

Domaine admin, droits, connexion : **fini**. Train en prod `a8a8357607` fusionné (merge) ; rechte + diagnose + AuthGate 87 f., 839 verts.
Livré : WAGON 1 = cette branche (5 corrections + les 2 express) ; WAGON EXPRESS `m1/ba-08-deaktiviert-1111` @10e8dbb3b7 ; WAGON EXPRESS `m1/ba-08-vergessen-1111` @6b6097f911.
Gestes terrain du domaine : tous MARCHE ou CORRIGÉ (§8) ; aucun BLOQUANT ouvert.
Laissé, décisions ou fichiers d'autres postes : 30 #5 (QM lecture System-Health — le Wortlaut ne le demande pas, §5) ; G13 Demo globale (compte A) ; 30 #8 motifs français des marques (données K2) ; « Deaktivieren » sans confirmation (App.jsx, A.chef-uniques, non bloquant) ; G38 décision serveur.
