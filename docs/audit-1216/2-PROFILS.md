# AUDIT 2 · 16.12.2026 — Profils, droits et « qui voit quoi » dans le jumeau

Base : `reprise/planspiel-prod-1215` (prod + Planspiel du 15.12). Audit seulement : **aucune ligne de `src/` modifiée**.
Paie non lue (lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx). Abläufe et signaux : hors champ (voir `reprise/ablaeufe-audit-1216` et `reprise/signale-fix-1216`).

Mesure prod en **lecture seule** : `node scripts/audit-1216/profile-messung.mjs --ref prod --json`
(chaque requête passe par `nurLesend` + `begin transaction read only … rollback`, sortie = comptes agrégés, aucun id, aucun nom).

---

## 0. Ce que la prod dit aujourd'hui (16.12, comptes agrégés)

| Mesure | Valeur |
|---|---|
| Comptes Dispo actifs / inactifs | **20** / 13 |
| Comptes Mitarbeiter actifs / inactifs | 85 / 5 |
| Comptes Dispo actifs à **plusieurs profils** (`droles`) | **16 / 20** (2 profils : 11 · 3 : 3 · 7 : 1 · 15 : 1) |
| Comptes Dispo actifs dont les **droits serveur dépassent le profil principal** (`rechte_nur_aktives_profil` absente = union) | **15 / 20** (jusqu'à +148 droits, jusqu'à 7 rôles serveur) |
| Profils sans aucun compte | 0 / 15 |
| Profils **sans compte principal** (portés seulement en secondaire) | **5** : fahrgemeinschaft, fuhrpark, kraftstoff, statistiker, unterkunft (tous les 5 « sauvés » par un Träger choisi) |
| Profils sans Träger choisi | 10 / 15 (normal : le compte principal suffit) |
| Profils portés par **un seul compte** (résolution `fix:nur_hauptprofil_1213`, AN) | **7 / 15** : fahrgemeinschaft, fuhrpark, lohn, projektmanager, statistiker, teamleiter, unterkunft |
| Compte le plus chargé | 1 compte (principal Material) porte **4 profils**, dont 2 seul |
| Lignes de **suppléance** (`zwilling_vertretung`) | **0 / 15** — table vide |
| Absences enregistrées pour le bureau (`tagesbericht_fenster`, actives) | 0 |
| Comptes Dispo reliés à une fiche Mitarbeiter (pour voir leurs congés) | **1 / 20** |
| `profiles.zuletzt_gesehen_am` renseigné | **0 / 20** (colonne jamais écrite) |
| Compte dont l'enum serveur `rolle` ne correspond pas au profil | **1** (un compte QM avec `rolle = mitarbeiter`) |
| Träger choisi qui ne porte pas le profil | 1 (Fahrgemeinschaft, porté par un compte de profil principal Material qui n'a pas Fahrgemeinschaft dans ses profils) |
| Comptes `drole` null / hors liste / `aktiv` null / `role` inconnu | 0 / 0 / 0 / 0 |
| Interrupteurs | `zwilling:regler_1213` AN · `zwilling:ablauf_kontrolle_1213` AN · `fix:nur_hauptprofil_1213` AN · `antraege_daten_nur_ansicht` ein · `planung:nur_schreiben_plan` AN · `rechte_nur_aktives_profil` **absente (= union)** · `hotfix:entlasten_1215` aus |
| Droits sensibles (role_permissions) | `antraege.daten_lesen` : **15 rôles** · `unterkunft.select` : 10 rôles (dont statistiker, ln_manager, qm) · `ansicht.medizinisch` : admin, GF, verwaltung, **qm** · `personal.gesundheit_lesen` : admin, GF, verwaltung, einsatzleiter, teamleiter · `ansicht.abwesenheiten` + `schreiben.abwesenheit` : aussi **unterkunft, fahrgemeinschaft** |

---

## 1. Les constats, du plus grave au moins grave

### BLOQUANTS

**B1 · La suppléance n'existe pas en prod : la table est vide.**
- Gravité : bloquant · Effort : **S**
- Ce que voit l'utilisateur : si tous les titulaires d'un profil sont absents, le travail reste chez eux. Personne d'autre ne le reçoit et personne n'est prévenu.
- Cause : `zwilling_vertretung` est créée vide (`supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql:39-49`). Elle ne s'écrit que par `zwilling_vertretung_setzen` après confirmation de la Leitung. Le code n'a qu'une **proposition** (`src/modules/zwillingRegler/vertretungVorschlag.js:16-39`). Mesure : 0 ligne sur 15.
- Correction : faire valider une fois par la Chefin la table proposée (master→chefin, chefin→teamleiter, teamleiter↔einsatzleiter, kraftstoff↔fuhrpark, verwaltung↔qm, lnb↔projektmanager, unterkunft↔fahrgemeinschaft, statistiker→projektmanager, material→fuhrpark, lohn→chefin), puis l'écrire. À défaut, appliquer la proposition comme repli quand la ligne manque.

**B2 · Le suppléant reçoit l'étape mais ne peut pas agir.**
- Gravité : bloquant · Effort : **L**
- Ce que voit l'utilisateur : le suppléant de Kraftstoff (Fuhrpark selon la proposition) voit l'étape dans « Mein Zwilling », mais il n'a ni l'écran `fuel` ni le droit d'écrire. Il peut **clôturer** l'étape sans avoir fait l'action. Le cas est le même pour projektmanager→ln, fuhrpark→material et verwaltung→qmcockpit.
- Cause :
  - client : `src/lib/roles.js:279` et `:329` (pas de `fuel`), `roles.js:1255` (écriture Kraftstoff réservée à master, chefin et kraftstoff) ;
  - serveur : `rollen_von`/`hat_recht_fuer` ignorent la suppléance (`20261031123730_c14_nur_aktives_profil.sql:85-140`, `20261028030000_w4_rechte_einheit.sql:121-141`). `zwilling_darf_schliessen` laisse clôturer (`20261213121300_zwilling_nur_hauptprofil.sql:440-446`).
- Correction : un droit **temporaire** dérivé de `zwilling_vertreten_von` (dans `hat_recht_fuer` et dans le calcul des onglets), limité aux jours d'absence. Mesure provisoire : refuser comme suppléant un profil qui n'a pas les écrans du profil remplacé.

**B3 · L'absence d'une personne du bureau n'est presque jamais détectée.**
- Gravité : bloquant · Effort : **M**
- Ce que voit l'utilisateur : une personne du bureau en congé approuvé reste « présente » pour le jumeau et pour le moteur Netz. Son travail continue d'arriver chez elle.
- Cause :
  - `zwilling_konto_abwesend` (`20261213110000_zwilling_katalog_ueberall.sql:96-110`) lit `tagesbericht_fenster` (0 entrée active en prod), puis les Anträge **seulement** si le compte est relié à une fiche Mitarbeiter (`:83`). Or 1 seul compte Dispo sur 20 l'est.
  - Le moteur Netz utilise une autre fonction, `tagesbericht_abwesend_am` (`20261125200000:171-186`), qui ignore les congés approuvés. Il y a donc deux vérités.
- Correction : une seule fonction d'absence pour les deux systèmes ; relier les comptes Dispo à leur fiche (ou une saisie « Ich bin abwesend von/bis » dans le profil) ; signaler à la Leitung les comptes non reliés.

### GÊNANTS

**G1 · « Regler & Simulation » est ouvert à tout le bureau, avec qui est absent aujourd'hui.**
- Gravité : gênant (proche du bloquant : données personnelles) · Effort : **S** (client), **M** (serveur)
- Ce que voit l'utilisateur : Material, Kraftstoff, Lohn ou Statistiker ont « Regler öffnen » dans Mein Zwilling. La page montre :
  - la matrice des 15 profils, marquée « heute abwesend » : avec un profil par personne, cela dit qui est absent ;
  - le Verlauf des réglages de la Leitung avec son texte libre `grund` ;
  - les Szenarien intitulés « Abwesend: … ».

  La clé `zwilling:regler_1213` est AN en prod.
- Cause :
  - client : `src/modules/tagesbericht/components/MeinZwilling.jsx:98` (« pour tout le bureau ») et `:106` montent la carte sans test de profil, alors que `tagesbericht/schalter.js:103-104` réserve le menu Regler à chefin et master ; voir aussi `ReglerSeite.jsx:476-478` et `:499-502` ;
  - serveur : la garde n'exige qu'un profil Büro (`20261213090000_zwilling_regler.sql:116`), et le serveur renvoie `abwesend` et `grund` (`:344-358`).
- Correction : `LEITUNG.includes(drole)` autour de `ReglerKarte`, comme `VerteilungKarte` (ligne 105). Côté serveur, ne renvoyer `abwesend`, `verlauf.grund` et les Szenarien des autres qu'à la Leitung.

**G2 · La Lage de chaque profil montre absences (maladie comptée), Nachweise et budget LV.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : Kraftstoff ou Material voit dans sa Lage :
  - « Abwesenheiten je KW » : personnes, jours et Schichten touchées, **arrêts maladie compris** ;
  - les Nachweise qui expirent ;
  - les alarmes « LV-Budget erschöpft », destinées au Projektmanager et à la GF.

  La clé `zwilling:ablauf_kontrolle_1213` est AN.
- Cause : `src/modules/smart/components/Lage.jsx:500-501` sans filtre de profil, `legacy/App.jsx:5697`, `etape6/components/Vorausblick.jsx:82,92-99`, `q2/abwesenheitPrognose.js:22` (compte `"krank"`), affichage `premium/VorausblickPremium.jsx:57-95`.
- Correction : Vorausblick pour master, chefin, teamleiter et einsatzleiter seulement ; partie LV pour master, chefin, projektmanager et statistiker ; ne pas compter `krank` hors Leitung.

**G3 · Les Anträge, dont « krank », restent lisibles par les 15 profils côté serveur.**
- Gravité : gênant · Effort : **M**
- Ce que voit l'utilisateur : rien à l'écran pour 8 profils, qui n'ont pas la vue `antr`. Mais leur session reçoit `state:antraege`. Avec `antraege_daten_nur_ansicht = ein` (AN en prod), c'est la liste réduite, qui garde pourtant `typ`, `von` et `bis` : on sait qui est malade et quand.
- Cause : `antraege.daten_lesen` est donné aux **15 rôles** (mesuré) ; liste réduite : `20261111111970_lot_l_antraege_daten_nur_mit_ansicht.sql`, `20261111428500_lot_l_antraege_zeitbefund_liste_ganz.sql:41-52` ; vue client : `src/lib/roles.js:198` (7 profils).
- Correction : dans la liste réduite, remplacer `krank` par « abwesend » ; mieux, retirer `antraege.daten_lesen` aux profils sans la vue `antr` (après avoir vérifié avec la session des Abläufe qu'aucun calcul n'en dépend).

**G4 · Les comptes multi-profils ont côté serveur les droits de TOUS leurs profils.**
- Gravité : gênant · Effort : **M**
- Ce que voit l'utilisateur : l'écran suit le profil actif, mais le serveur accepte les gestes de tous les profils du compte. Mesure : **15 comptes sur 20** ont plus de droits serveur que leur profil principal, jusqu'à +148 droits. Dans le jumeau, un compte actif en Teamleiter qui a `chefin` en secondaire peut régler l'autonomie, le Soll ou les Träger par RPC, sans menu.
- Cause : `rechte_nur_aktives_profil` est absente en prod, donc `rollen_von` fait l'union (`20261031123730_c14_nur_aktives_profil.sql:113-137`). Le jumeau fait sa propre union sans lire la clé (`zwilling_konto_profile`, `zwilling_regler_leitung`, `zwilling_darf_regeln` : `20261213030000:120-126,195`, `20261213090000:127-130`). Le client ne lit jamais cette clé (`roles.js:966`, `tagesbericht/schalter.js:611-617`).
- Correction : décision de la Chefin (union ou profil actif). Ensuite, une seule règle côté jumeau, exposée au client par une RPC « mes profils effectifs ».

**G5 · N'importe quel compte peut être choisi comme Träger de n'importe quel profil, paie comprise.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : la GF choisit dans la liste de **tous** les comptes. Le compte choisi reçoit ensuite les faits du profil, y compris les faits protégés. Mesure : 1 Träger ne porte pas le profil : Fahrgemeinschaft est confié à un compte Material qui n'a pas ce profil.
- Cause : `zwilling_profil_traeger_setzen` (`20261213121300_zwilling_nur_hauptprofil.sql:503-506`) ; `zwilling_hp_traeger` `:69-80` ; `zwilling_fakten_lesen` `:341` ; client `VerteilungRegler.jsx:545`.
- Correction : exiger `profil = drole OR profil = any(droles)`, interdire `lohn`, et filtrer de même la liste client.

**G6 · Sept profils sur quinze reposent sur un seul compte, et il n'y a pas de second relais.**
- Gravité : gênant · Effort : **M**
- Ce que voit l'utilisateur : si le compte unique de Fuhrpark, Fahrgemeinschaft, Unterkunft, Statistiker, Teamleiter, Projektmanager ou Lohn est absent, rien n'est redirigé (B1). Même avec une suppléance, si le suppléant est absent lui aussi, rien ne part plus loin. Un même compte porte 4 profils.
- Cause : résolution `zwilling_hp_traeger` (`20261213121300:69-87`) : le Träger choisi écarte les autres porteurs, et l'étape « neben » exclut les comptes dont le principal est master ou chefin (`:83-85`). `zwilling_verteilung` (`:229-230`) et `zwilling_vertreten_von` (`:187-195`) n'ont qu'un niveau.
- Correction :
  - quand les principaux sont absents, passer d'abord aux porteurs secondaires ;
  - ensuite, remonter la chaîne en ignorant les absents, sans boucle, puis finir chez la GF ;
  - et, côté organisation, donner un second porteur à chacun des 7 profils.

**G7 · Un profil sans titulaire, et les étapes protégées d'un absent, ne vont nulle part, sans alerte.**
- Gravité : gênant (latent : 0 profil sans compte aujourd'hui) · Effort : **M**
- Ce que voit l'utilisateur : rien. Aucune cloche « ohne Träger », aucun repli vers la GF. Les étapes `geld` et `paie` d'un absent restent bloquées.
- Cause : `zwilling_profil_abwesend` exige `cardinality > 0` (`20261213121300:180-185`). L'alerte « ungedeckt » ne couvre que les Funktionen D1 (`20261125320000:481-495`). Étapes protégées : `20261214120300:191-192` et `20261213121300:419-421`.
- Correction : traiter « aucun compte » comme « absent », ajouter la cloche `ohne_haupttraeger`/`ohne_vertretung`, et un repli explicite vers la GF pour les étapes protégées.

**G8 · L'hébergement est ouvert côté serveur au Statistiker, au LN-Management et à QM, qui n'ont pas l'écran.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : rien à l'écran. Mais par l'API, ces profils lisent les Belegungen (qui loge où), les Verträge et les Zahlungen.
- Cause : `unterkunft.select` est donné à 10 rôles (mesuré) ; policies `20260912190000_unterkunft_fahrgemeinscha…:797-855` ; vue client `roles.js:198`.
- Correction : retirer `unterkunft.select` à statistiker, ln_manager et qualitaetsmanagement, ou ne leur donner que des agrégats.

**G9 · Le Teamleiter ne voit pas le jumeau de l'équipe.**
- Gravité : gênant (décision de la Chefin) · Effort : **M**
- Ce que voit l'utilisateur : le profil censé « coordonner et überwachen » n'a ni le Ressort « Digitaler Zwilling » (Vertretungsplan, Netz), ni le Leitstand de la Lage. Dans l'Ablauf-Kontrolle, il ne voit que ses propres étapes.
- Cause : `legacy/App.jsx:4037` (`istLeitung = istAdmin`) ; `smart/components/Lage.jsx:432` (chefin et master en dur) ; serveur `20261213080000_zwilling_ablauf_kontrolle.sql:96`.
- Correction : un droit `sonder.zwilling_team` (standard : master, chefin, teamleiter), en lecture seule pour le Teamleiter.

**G10 · « Leitung » a deux définitions.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : si l'Admin donne `sonder.vollzugriff` à un profil dans l'écran des droits, ce profil obtient le menu et pilote le Netz, mais pas le Regler, le Leitstand, la Verteilung ni le Planspiel. Le retrait produit l'effet inverse.
- Cause : `["chefin","master"]` est figé dans `VerteilungRegler.jsx:28`, `tagesbericht/schalter.js:104`, `Lage.jsx:432`, `q2rest/engpassTraeger.js:14`, `planspiel1215/host/schalter.js:12`, `reglerMessung.js:21` et `zwilling_regler_leitung`, alors que le Netz lit `sonder.vollzugriff` (`20261201001100:52`).
- Correction : une seule fonction `istZwillingLeitung` qui délègue à `istAdmin` côté client, et `hat_recht_fuer(…,'sonder.vollzugriff')` côté serveur.

**G11 · Le bouton « Zu den Vorschlägen » de l'Einsatzleitung ne mène nulle part.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : la carte « Vom Ereignis gestartet — Warten auf Ja » s'affiche, mais le clic ne s'ouvre pas : l'Einsatzleiter ne peut jamais donner son Ja.
- Cause : `zwillingRegler/q2rest/ereignisStart.js:14` (lecteur einsatzleiter), `EreignisStartKarte.jsx:58,84`, alors que la vue `tagesberichte_team` n'est pas dans son menu.
- Correction : cacher le bouton si la vue manque, ou ouvrir l'onglet « ablauf » à l'Einsatzleitung.

**G12 · Les droits d'absence vont au-delà du besoin.**
- Gravité : gênant (à trancher) · Effort : **S**
- Ce que voit l'utilisateur :
  - Unterkunft et Fahrgemeinschaft ont la vue Abwesenheiten **et** le droit d'en écrire ;
  - QM a `ansicht.medizinisch` ;
  - Einsatzleiter et Teamleiter ont `personal.gesundheit_lesen`.
- Cause : role_permissions (mesuré) ; `roles.js:283,288`. Je n'ai pas lu AbwesenheitenView.jsx (interdit), je ne sais donc pas si le motif s'y affiche.
- Correction : Unterkunft et Fahrgemeinschaft en lecture seule de « absent von/bis » (sans motif). Retirer `ansicht.medizinisch` à QM, sauf si le concept QM l'exige (audit des Nachweise).

**G13 · « Mein digitaler Zwilling » ne peut pas être retiré à un profil.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : l'écran des droits ne propose pas ce point de menu ; tous les profils, Lohn compris, l'ont.
- Cause : `tagesbericht/schalter.js:338` ajoute `mein_zwilling` à tout profil **après** le menu vivant.
- Correction : `rechtOderStandard("ansicht.mein_zwilling", drole, BUERO_PROFILE)`.

**G14 · LN-Management et Lohn ont un panneau « Aus dem Cockpit » toujours vide.**
- Gravité : gênant · Effort : **S**
- Cause : `tagesbericht/schalter.js:240-241` ; `tagesbericht/vorschlag.js:14-19,38` (ni `lnb` ni `lohn` admis).
- Correction : ne pas monter le panneau pour Lohn ; pour LN, ajouter `lnb` (client et migration `20261125280000`) ou cacher le panneau.

**G15 · Qui écrit un Tagesbericht : le client et le serveur divergent.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : le Stamm propose un Teamleiter qui a « chefin » en second profil, puis le serveur refuse l'affectation.
- Cause : client `TagesberichteTeam.jsx:355` (seul `drole === "chefin"`) ; serveur `20261127110000_tagesbericht_ohne_gf.sql:58` (union des rôles).
- Correction : faire renvoyer `schreibt` par `dispo_team_konten`.

**G16 · Le choix d'un suppléant n'est pas contrôlé, et le moteur Netz peut remplacer le suppléant D1.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur :
  - la Leitung peut choisir un profil à 0 compte, sans les écrans nécessaires, ou qui forme une boucle, sans aucun avertissement ;
  - le Planspiel refuse Lohn comme suppléant, mais le serveur l'accepte ;
  - avec `zwilling:eine_verteilung_1213` (AN), le Netz remplace sans prévenir un suppléant D1 qui ne porte pas le profil.
- Cause : `20261213600100:139-164`, `VerteilungRegler.jsx:423-427`, `planspiel1215/gesten/vertretung.js:27-31`, `20261213696150:70-74`.
- Correction : avertissements à la saisie ; garder le choix D1 ou l'indiquer dans le Vertretungsplan.

### COSMÉTIQUES ET LATENTS

**C1 · Un compte QM est typé `mitarbeiter` côté serveur.**
- Gravité : cosmétique · Effort : **S**
- Mesure : 1 compte. Aujourd'hui sans effet visible, car l'union lui donne aussi QM.
- Plus largement, le déclencheur garde l'ancienne `rolle` quand on retire un profil (`20261031123710_c13…:69-82`), et `rollen_von` y retombe (`c14:122-137`). Un compte « kein Profil » garderait donc ses droits serveur. Mesure : 0 compte concerné aujourd'hui.
- Correction : `rolle := null` si le drole devient vide ou inconnu, et réaligner le compte QM.

**C2 · Restes du retrait du 24.10 : le Teamleiter garde `plan.write` et `plan.anlegen`.**
- Gravité : cosmétique · Effort : **S**
- Neutralisé en prod par `planung:nur_schreiben_plan = AN` (`20261113433610_a16_plan_nur_schreiben_plan.sql`). `zwilling_ausfall_melden` l'accepte encore comme « wer den Plan führt » (`20261213661000_n3_ereignis_start.sql:258`). Ses droits « gewollt » du 03.11 ne sont dans aucune migration (`supabase/baseline/rollenrechte-produktion.json`).
- Correction : une migration qui fixe la décision.

**C3 · `profiles.zuletzt_gesehen_am` n'est jamais écrite (0 sur 20).** Personne ne peut savoir si un titulaire est encore actif. La colonne n'est lue que par des tests d'audit. Correction : l'écrire à l'ouverture de session (une fois par jour), ou la retirer. Effort **S**.

**C4 · La date « Träger abwesend seit TT.MM. » est montrée à tous les comptes du profil, dans l'Ablauf-Kontrolle** (`20261213610000:147`). C'est une date, sans motif. Correction : la réserver à la Leitung. Effort **S**.

**C5 · Le Planspiel garde le premier profil ouvert dans la session** (`planspiel1215/host/PlanspielTor.jsx:43`, `planspiel.gen.js:10-11`). Sans effet aujourd'hui, car `leitung` n'est pas relu. Correction : remettre `profil` et `leitung` à chaque ouverture. Effort **S**.

**C6 · La variante Premium de Mein Zwilling perd la carte Regler et la Verteilung** (`MeinZwilling.jsx:158-162`). En prod, Fokus est AN et passe avant, donc c'est latent. Effort **S**.

**C7 · Accès sans écran, sans enjeu.** `zwilling_regler_lesen` s'ouvre à tout compte bureau (`20261213090000:111`, se règle avec G1). Le canal temps réel `zwilling` est ouvert à tout authentifié (`20261213730500:30-31`) ; il ne transporte qu'un signal vide. Effort **S**.

**C8 · Pas de bande Zwilling sur « Fahrzeuge meines Teams »** (`fzteam`, absent de `zwillingRegler/etape5/modulKarte.js`). Effort **S**.

### Vérifié sans problème
- Les tables `zwilling_*`, `tagesbericht_*` et `netz_*` n'ont aucun accès direct, tout passe par des RPC. Toutes les fonctions qui écrivent contrôlent l'appelant.
- Les RPC du jumeau ne renvoient **aucun motif d'absence** : `zwilling_abwesenheit_zeitraeume` rend seulement le compte, le début et la fin ; `zwilling_ersatz_optionen` rend seulement des comptes.
- Le Ressort « Digitaler Zwilling » (TeamKalender avec Krank, Vertretungsplan, NetzLeitstand) n'est atteint que par la GF et l'Admin.
- Les boutons d'écriture du Regler, de Selbst et du Planspiel suivent le `darf` du serveur.
- Les listes de profils (BUERO_PROFILE, PLANSPIEL_PROFILE, ABLAUF_PROFILE, DROLE_START, DISPO_ALLOW) couvrent bien les 15 profils.

---

## 2. TOP 10 pour la Chefin

1. **Personne ne remplace personne aujourd'hui.** La liste « qui remplace qui » est vide en prod. Il suffit de la valider une fois : la proposition est prête.
2. **Un remplaçant ne peut pas faire le travail.** Il le voit et peut le marquer « fait », mais il n'a pas l'écran ni le droit pour le faire vraiment. Il faut un droit temporaire pendant l'absence.
3. **L'app ne sait pas quand quelqu'un du bureau est en congé.** 19 comptes bureau sur 20 ne sont pas reliés à leur fiche personnelle, donc leurs congés ne comptent pas.
4. **Tout le bureau voit qui est absent aujourd'hui** dans la page « Regler & Simulation », qui devrait être réservée à la direction.
5. **Chaque profil voit les absences de la semaine, maladie comprise, et le budget des projets** dans sa page d'accueil (Lage). Il faut limiter cela à la direction et à l'Einsatzleitung.
6. **Le type « krank » des demandes reste lisible par tous les profils** par l'API, même sans écran. Il faut le cacher derrière « abwesend ».
7. **15 comptes sur 20 ont, côté serveur, les droits de tous leurs profils à la fois.** L'écran ne montre qu'un profil. Il faut décider : un seul profil à la fois, ou tous.
8. **On peut nommer n'importe quel compte responsable de n'importe quel profil, paie comprise.** Il faut limiter ce choix aux comptes qui ont ce profil.
9. **7 profils sur 15 reposent sur une seule personne**, et une personne en porte 4. Il faut un deuxième porteur pour chacun, et un relais automatique jusqu'à la direction.
10. **Le Teamleiter ne voit pas le jumeau de son équipe, et l'Einsatzleitung a un bouton qui ne s'ouvre pas.** Il faut décider si le Teamleiter doit voir le jumeau, et réparer le bouton.
