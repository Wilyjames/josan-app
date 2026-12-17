# AUDIT 2 · 16.12.2026 — Profils, droits et « qui voit quoi » dans le jumeau

Base : `reprise/planspiel-prod-1215` (prod + Planspiel du 15.12). Audit seulement : **aucune ligne de `src/` modifiée**.
Paie non lue (lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx). Abläufe et signaux : hors champ (voir `reprise/ablaeufe-audit-1216` et `reprise/signale-fix-1216`).

Mesure prod en **lecture seule** : `node scripts/audit-1216/profile-messung.mjs --ref prod --json`
(chaque requête passe par `nurLesend` + `begin transaction read only … rollback`, sortie = comptes agrégés, aucun id, aucun nom).
**Vérifié** : chaque constat a été relu par deux vérificateurs indépendants, chargés de le réfuter, et la mesure a été rejouée (§3).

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
| Compte le plus chargé | 1 compte de profil principal Material porte **4 profils** (material, fahrgemeinschaft, fuhrpark, kraftstoff), dont 2 seul |
| Lignes de **suppléance** (`zwilling_vertretung`) | **0 / 15** — table vide |
| Absences enregistrées pour le bureau (`tagesbericht_fenster`, actives) | 0 |
| Comptes Dispo reliés à une fiche Mitarbeiter (pour voir leurs congés) | **1 / 20** |
| `profiles.zuletzt_gesehen_am` renseigné | **0 / 20** (colonne jamais écrite) |
| Compte dont l'enum serveur `rolle` ne correspond pas au profil | **1** (un compte QM avec `rolle = mitarbeiter`) |
| Träger choisi qui ne porte pas le profil | 1 (Fahrgemeinschaft, confié au compte Material ci-dessus, qui n'a pas ce profil) |
| Comptes `drole` null / hors liste / `aktiv` null / `role` inconnu | 0 / 0 / 0 / 0 |
| Interrupteurs | AN : `zwilling:regler_1213`, `zwilling:ablauf_kontrolle_1213`, `zwilling:katalog_ueberall_1213`, `zwilling:q2_konzept_1213`, `zwilling:alle_sinne_1213`, `zwilling:eine_verteilung_1213`, `fix:nur_hauptprofil_1213`, `planung:nur_schreiben_plan` · `antraege_daten_nur_ansicht` = ein · `rechte_nur_aktives_profil` **absente (= union)** · `hotfix:entlasten_1215` aus |
| Droits sensibles (role_permissions) | `antraege.daten_lesen` : 15 rôles · `unterkunft.select` : 10 rôles (dont statistiker et ln_manager, sans l'écran) · `ansicht.medizinisch` : admin, GF, verwaltung, **qm** · `personal.gesundheit_lesen` : admin, GF, verwaltung, einsatzleiter, teamleiter · `ansicht.abwesenheiten` + `schreiben.abwesenheit` : aussi **unterkunft, fahrgemeinschaft** |

---

## 1. Les constats, du plus grave au moins grave

### BLOQUANTS

**B1 · La suppléance n'existe pas en prod : la table est vide.**
- Gravité : bloquant · Effort : **S**
- Ce que voit l'utilisateur : si tous les titulaires d'un profil sont absents, le travail reste chez eux. Personne d'autre ne le reçoit et personne n'est prévenu.
- Cause : `zwilling_vertretung` est créée vide (`supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql:39-49`). Elle ne s'écrit que par un geste de la Leitung : `zwilling_vertretung_setzen` (dernière définition `20261213600100:139-164`), ou l'adoption d'un Szenario (`20261213090000:644-645`, repris jusqu'à `20261213730400:292-293`). Le code n'a qu'une **proposition** (`src/modules/zwillingRegler/vertretungVorschlag.js:16-39`). Mesure : 0 ligne sur 15.
- Correction : faire valider une fois par la Chefin la table proposée, puis l'écrire. La proposition : master→chefin, chefin→teamleiter, teamleiter↔einsatzleiter, kraftstoff↔fuhrpark, verwaltung↔qm, lnb↔projektmanager, unterkunft↔fahrgemeinschaft, statistiker→projektmanager, material→fuhrpark, lohn→chefin. À défaut, appliquer la proposition comme repli quand la ligne manque.

**B2 · Le suppléant reçoit l'étape mais ne peut pas faire le travail.**
- Gravité : bloquant **dès que B1 est corrigé** (latent aujourd'hui, la table étant vide) · Effort : **L**
- Ce que voit l'utilisateur : le suppléant voit l'étape dans « Mein Zwilling » et peut la **clôturer** si elle n'est pas protégée. Mais il n'a ni l'écran ni le droit d'écrire pour la faire vraiment. Exemples tirés de la proposition :
  - fuhrpark, suppléant de kraftstoff, n'a ni `fuel` ni `material` ;
  - projektmanager, suppléant de lnb, n'a pas `ln` ;
  - verwaltung, suppléant de qm, n'a pas `qmcockpit`.

  Pour Kraftstoff, les étapes protégées (`tankbeleg` = geld, `tank_beleg_fehlt` = paie, `20261202000480:170,168`) ne vont même pas au suppléant (voir G6).
- Cause :
  - client : `src/lib/roles.js:329` (fuhrpark, sans `fuel` ni `material`), `roles.js:1255` (écriture Kraftstoff : master, chefin, kraftstoff) ;
  - serveur : `rollen_von` et `hat_recht_fuer` ignorent la suppléance (`20261031123730_c14_nur_aktives_profil.sql:85-140`, `20261028030000_w4_rechte_einheit.sql:132-141`), alors que `zwilling_darf_schliessen` laisse clôturer (`20261213121300_zwilling_nur_hauptprofil.sql:440-446` ; refus geld/paie `:419-421`).
- Correction : un droit **temporaire** dérivé de `zwilling_vertreten_von` (dans `hat_recht_fuer` et dans le calcul des onglets), limité aux jours d'absence. À défaut, refuser à la saisie un suppléant qui n'a pas les écrans du profil remplacé.

**B3 · L'absence d'une personne du bureau n'est presque jamais détectée.**
- Gravité : bloquant · Effort : **M**
- Ce que voit l'utilisateur : une personne du bureau en congé approuvé reste « présente » pour le jumeau et pour le moteur Netz. Son travail continue d'arriver chez elle.
- Cause :
  - `zwilling_konto_abwesend` (dernière définition `20261213110000_zwilling_katalog_ueberall.sql:96-110`) lit `tagesbericht_fenster` (0 entrée active en prod). Elle lit ensuite les Anträge, la clé `zwilling:katalog_ueberall_1213` étant AN, mais **seulement** si le compte est relié à une fiche Mitarbeiter (`:83`). Or 1 seul compte Dispo sur 20 l'est.
  - Le moteur Netz utilise une autre fonction, `tagesbericht_abwesend_am` (`20261125200000:171-186`). Elle lit la fenêtre et le statut du jour (`tagesbericht_tage`), mais pas les congés approuvés. Il y a donc deux vérités.
- Correction : une seule fonction d'absence pour les deux systèmes ; relier les comptes Dispo à leur fiche, ou ajouter une saisie « Ich bin abwesend von/bis » dans le profil ; signaler à la Leitung les comptes non reliés.

### GÊNANTS

**G1 · « Regler & Simulation » est ouvert à tout le bureau, avec qui est absent aujourd'hui.**
- Gravité : gênant (proche du bloquant : données personnelles) · Effort : **S** (client), **M** (serveur)
- Ce que voit l'utilisateur : Material, Kraftstoff, Lohn ou Statistiker ont « Regler öffnen » dans Mein Zwilling. La page montre :
  - la matrice des 15 profils, marquée « heute abwesend » : avec un profil par personne, cela dit qui est absent ;
  - le Verlauf des réglages de la Leitung avec son texte libre `grund` ;
  - les Szenarien en brouillon, intitulés « Abwesend: … ».

  La clé `zwilling:regler_1213` est AN en prod.
- Cause :
  - client : `src/modules/tagesbericht/components/MeinZwilling.jsx:98` (« pour tout le bureau ») et `:106` montent `ReglerKarte` sans test de profil, alors que `VerteilungKarte` (`:105`) en a un et que `tagesbericht/schalter.js:103-104` réserve le menu Regler à chefin et master ; voir aussi `ReglerSeite.jsx:476` (« heute abwesend ») et `:499-502` (grund) ;
  - serveur : la garde `zwilling_regler_garde` n'exige qu'un profil Büro (`20261213090000_zwilling_regler.sql:116`). La lecture (dernière définition `20261213600300_n1_zwilling_lesen_schneller.sql:19-50`) renvoie `abwesend` (`:34`), les Szenarien (`:42-45`) et `grund` (`:47`).
- Correction : `LEITUNG.includes(drole)` autour de `ReglerKarte`, comme pour `VerteilungKarte`. Côté serveur, ne renvoyer `abwesend`, `verlauf.grund` et les Szenarien des autres qu'à la Leitung.

**G2 · La Lage de chaque profil montre les absences de la semaine, les Nachweise et le budget LV.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : Kraftstoff ou Material voit dans sa Lage :
  - « Abwesenheiten je KW » : personnes, jours et Schichten touchées. Le motif n'est pas affiché, et pour un profil sans droit santé le serveur a déjà remplacé `krank` par `abwesend` ;
  - les Nachweise qui expirent ;
  - les alarmes « LV-Budget erschöpft », destinées au Projektmanager et à la GF.

  Clés AN : `zwilling:ablauf_kontrolle_1213`, `zwilling:q2_konzept_1213` (absences), `zwilling:alle_sinne_1213` (LV).
- Cause : la Lage est dans `STATS_BASE` (`src/lib/roles.js:197`), donc tous les profils l'ont. Le Vorausblick y est monté sans filtre de profil (`src/modules/smart/components/Lage.jsx:500-501`, `src/legacy/App.jsx:5697`). Voir aussi `src/modules/zwillingRegler/etape6/components/Vorausblick.jsx:82,88,92-99`, `src/modules/zwillingRegler/q2/abwesenheitPrognose.js:22` et l'affichage `premium/VorausblickPremium.jsx:57-95`.
- Correction : Vorausblick pour master, chefin, teamleiter et einsatzleiter seulement ; partie LV pour master, chefin, projektmanager et statistiker.

**G3 · Les comptes multi-profils ont côté serveur les droits de TOUS leurs profils.**
- Gravité : gênant · Effort : **M**
- Ce que voit l'utilisateur : l'écran suit le profil actif, mais le serveur accepte les gestes de tous les profils du compte. Mesure : **15 comptes sur 20** ont plus de droits serveur que leur profil principal, jusqu'à +148. Dans le jumeau, un compte actif en Teamleiter qui a `chefin` en secondaire peut régler l'autonomie, le Soll ou les Träger par RPC, sans menu.
- Cause :
  - `rechte_nur_aktives_profil` est absente en prod, donc `rollen_von` fait l'union (`20261031123730_c14_nur_aktives_profil.sql:113-137`) ;
  - le jumeau fait sa propre union, sans lire cette clé : `zwilling_konto_profile` (`20261213030000:120-126`), `zwilling_darf_regeln` (`:193-196`), `zwilling_regler_leitung` (`20261213090000:126-130`) ;
  - le client ne lit jamais cette clé (grep : seulement un commentaire, `tagesbericht/schalter.js:605`).
- Correction : décision de la Chefin (union ou profil actif). Ensuite, une seule règle pour le serveur et le jumeau, exposée au client par une RPC « mes profils effectifs ».

**G4 · N'importe quel compte du bureau peut être choisi comme Träger de n'importe quel profil, paie comprise.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : la GF choisit dans la liste de tous les comptes du bureau. Le compte choisi reçoit ensuite les faits du profil, y compris les faits protégés. Mesure : 1 Träger ne porte pas son profil (Fahrgemeinschaft confié à un compte Material qui ne l'a pas).
- Cause : `zwilling_profil_traeger_setzen` exige seulement un compte bureau actif avec au moins un profil (`20261213121300_zwilling_nur_hauptprofil.sql:503-506`) ; `zwilling_hp_traeger` `:69-80` → `:96-114` ; client `VerteilungRegler.jsx:545`.
- Correction : exiger `profil = drole OR profil = any(droles)`, interdire `lohn`, et filtrer de même la liste client.

**G5 · Sept profils sur quinze reposent sur un seul compte, et il n'y a pas de second relais.**
- Gravité : gênant · Effort : **M**
- Ce que voit l'utilisateur : si le compte unique de Fuhrpark, Fahrgemeinschaft, Unterkunft, Statistiker, Teamleiter, Projektmanager ou Lohn est absent, rien n'est redirigé (B1). Même avec une suppléance, si le suppléant est absent lui aussi, rien ne part plus loin. Un même compte porte 4 profils.
- Cause : résolution `zwilling_hp_traeger` (`20261213121300:69-87`) : le Träger choisi écarte les autres porteurs, et l'étape « neben » exclut les comptes dont le principal est master ou chefin (`:83`). `zwilling_verteilung` (`:229-230`) et `zwilling_vertreten_von` (`:187-195`) n'ont qu'un niveau.
- Correction :
  - quand les principaux sont absents, passer d'abord aux porteurs secondaires ;
  - ensuite, remonter la chaîne en ignorant les absents, sans boucle, puis finir chez la GF ;
  - et, côté organisation, donner un second porteur à chacun des 7 profils.

**G6 · Un profil sans titulaire, et les étapes protégées d'un absent, ne déclenchent aucune cloche.**
- Gravité : gênant (latent : 0 profil sans compte aujourd'hui) · Effort : **M**
- Ce que voit l'utilisateur : aucune cloche « ohne Träger », aucun repli vers la GF. Seul l'écran Verteilung de la Leitung montre l'indicateur `ohne_vertretung`. Les étapes `geld` et `paie` d'un absent restent bloquées.
- Cause : `zwilling_profil_abwesend` exige `cardinality > 0` (`20261213121300:180-185`). L'alerte « ungedeckt » ne couvre que les Funktionen D1 (`20261125320000:481-495`). Étapes protégées : `20261214120300:191-192` et `20261213121300:419-421`.
- Correction : traiter « aucun compte » comme « absent », ajouter la cloche `ohne_haupttraeger`/`ohne_vertretung`, et un repli explicite vers la GF pour les étapes protégées.

**G7 · L'hébergement est ouvert côté serveur au Statistiker et au LN-Management, qui n'ont pas l'écran.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : rien à l'écran. Mais par l'API, ces deux profils lisent les Belegungen (qui loge où), les Verträge et les Zahlungen.
- Cause : `unterkunft.select` est donné à 10 rôles (mesuré), dont statistiker et ln_manager. Policies : `20260912190000_unterkunft_fahrgemeinscha…:797-855`. Leurs vues dans DISPO_ALLOW (`src/lib/roles.js:222-551`) n'ont pas `unterkunft` (QM, lui, l'a : `:544`).
- Correction : retirer `unterkunft.select` à statistiker et ln_manager, ou ne leur donner que des agrégats.

**G8 · Le Teamleiter ne voit pas le jumeau de l'équipe.**
- Gravité : gênant (décision de la Chefin) · Effort : **M**
- Ce que voit l'utilisateur : le profil censé « coordonner et überwachen » n'a ni le Ressort « Digitaler Zwilling » (Vertretungsplan, Netz), ni le Leitstand de la Lage. Dans l'Ablauf-Kontrolle, il ne voit que ses étapes et celles que le catalogue donne à son profil.
- Cause : `src/legacy/App.jsx:4037` (`istLeitung = istAdmin`) ; `Lage.jsx:432` (chefin et master en dur) ; serveur `zwilling_ablauf_kontrolle` (dernière définition `20261213610000_zwilling_nur_hauptprofil_ueberall.sql:65`, `v_alles` ; `:133`).
- Correction : un droit `sonder.zwilling_team` (standard : master, chefin, teamleiter), en lecture seule pour le Teamleiter.

**G9 · « Leitung » a deux définitions.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : si l'Admin donne `sonder.vollzugriff` à un profil dans l'écran des droits, ce profil obtient le menu et pilote le Netz, mais pas le Regler, le Leitstand, la Verteilung ni le Planspiel. Le retrait produit l'effet inverse.
- Cause :
  - `["chefin","master"]` est figé dans `VerteilungRegler.jsx:28`, `tagesbericht/schalter.js:104`, `Lage.jsx:432`, `q2rest/engpassTraeger.js:14`, `planspiel1215/host/schalter.js:12`, `reglerMessung.js:21`, et dans `zwilling_regler_leitung` (`20261213090000:127-131`) ;
  - le Netz, lui, lit `hat_recht_fuer(…,'sonder.vollzugriff')` (`20261124210000:283`, via `20261201001100:61-62`).
- Correction : une seule fonction `istZwillingLeitung` qui délègue à `istAdmin` côté client, et `sonder.vollzugriff` côté serveur.

**G10 · Le bouton « Zu den Vorschlägen » de l'Einsatzleitung ne mène nulle part.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : la carte « Vom Ereignis gestartet — Warten auf Ja » s'affiche, mais le clic ne s'ouvre pas : l'Einsatzleiter ne peut jamais donner son Ja.
- Cause : `zwillingRegler/q2rest/ereignisStart.js:14` met einsatzleiter parmi les lecteurs. `EreignisStartKarte.jsx:58,84` envoie vers `tagesberichte_team` avec une seule garde, `darf`. Or cette vue n'entre au menu que pour la Leitung (`tagesbericht/schalter.js:335`).
- Correction : cacher le bouton si la vue manque, ou ouvrir l'onglet « ablauf » à l'Einsatzleitung.

**G11 · Les droits d'absence vont au-delà du besoin.**
- Gravité : gênant (à trancher) · Effort : **S**
- Ce que voit l'utilisateur :
  - Unterkunft et Fahrgemeinschaft ont la vue Abwesenheiten **et** le droit d'en écrire ;
  - QM a `ansicht.medizinisch` ;
  - Einsatzleiter et Teamleiter ont `personal.gesundheit_lesen`.
- Cause : role_permissions (mesuré) ; `src/lib/roles.js:289` (unterkunft), `:294` (fahrgemeinschaft). Je n'ai pas lu AbwesenheitenView.jsx (interdit), je ne sais donc pas si le motif s'y affiche.
- Correction : Unterkunft et Fahrgemeinschaft en lecture seule de « absent von/bis », sans motif. Retirer `ansicht.medizinisch` à QM, sauf si le concept QM l'exige (audit des Nachweise).

**G12 · « Mein digitaler Zwilling » ne peut pas être retiré à un profil.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : l'écran des droits ne propose pas ce point de menu ; tous les profils, Lohn compris, l'ont.
- Cause : `tagesbericht/schalter.js:338` ajoute `mein_zwilling` à tout profil **après** le menu vivant. Aucun droit `ansicht.mein_zwilling` n'existe.
- Correction : `rechtOderStandard("ansicht.mein_zwilling", drole, BUERO_PROFILE)`.

**G13 · Qui écrit un Tagesbericht : le client et le serveur divergent.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur : le Stamm propose un Teamleiter qui a « chefin » en second profil, puis le serveur refuse l'affectation. À l'inverse, un compte Admin qui porte aussi chefin est exclu par l'écran mais accepté par le serveur.
- Cause : client `TagesberichteTeam.jsx:355` (seul `drole === "chefin"`) ; serveur `20261127110000_tagesbericht_ohne_gf.sql:58` (union des rôles).
- Correction : faire renvoyer `schreibt` par `dispo_team_konten`.

**G14 · Le choix d'un suppléant n'est pas contrôlé, et le moteur Netz peut remplacer le suppléant D1.**
- Gravité : gênant · Effort : **S**
- Ce que voit l'utilisateur :
  - la Leitung peut choisir un profil à 0 compte, sans les écrans nécessaires, ou qui forme une boucle, sans aucun avertissement ;
  - le Planspiel refuse Lohn comme suppléant, mais le serveur l'accepte ;
  - avec `zwilling:eine_verteilung_1213` (AN), le Netz remplace un suppléant D1 qui ne porte pas le profil. La trace reste dans les données (`vorher`), mais rien ne s'affiche à l'écran.
- Cause : `20261213600100:139-164`, `VerteilungRegler.jsx:423-427`, `planspiel1215/gesten/vertretung.js:27-31`, `20261213696150:70-75`.
- Correction : avertissements à la saisie ; garder le choix D1 ou l'indiquer dans le Vertretungsplan.

### COSMÉTIQUES ET LATENTS

**C1 · Un compte QM est typé `mitarbeiter` côté serveur.**
- Gravité : cosmétique · Effort : **S**
- Mesure : 1 compte. Aujourd'hui sans effet visible, car l'union lui donne aussi QM.
- Plus largement, le déclencheur garde l'ancienne `rolle` quand on retire un profil (`20261031123710_c13…:69-82`), et `rollen_von` y retombe (`c14:122-137`). Un compte « kein Profil » garderait donc ses droits serveur. Mesure : 0 compte concerné aujourd'hui.
- Correction : `rolle := null` si le drole devient vide ou inconnu, et réaligner le compte QM.

**C2 · Les Anträge des autres : les périodes d'absence sont lisibles par les 15 profils.**
- Gravité : cosmétique · Effort : **S**
- Ce que voit l'utilisateur : rien à l'écran pour les 8 profils qui n'ont pas la vue `antr`. Par l'API, ils reçoivent la liste réduite : nom, type, de, à, statut.
- Le type `krank` y est **déjà** remplacé par `abwesend`, et `art` est retiré, pour qui n'a ni `personal.gesundheit_lesen` ni `lohn.betraege_lesen` (spec `20261027040770:358-364`, en vigueur via `20261029110000:47-55` et `20261118090000:97-115` ; garde `20261112431180:41-60`). Le motif ne fuit donc pas.
- Reste : les périodes, ce qui est voulu (`20261111111970:23-24`).
- Correction : aucune obligatoire. Si l'on veut aller plus loin, retirer `antraege.daten_lesen` aux profils sans `antr`, après avoir vérifié avec la session des Abläufe qu'aucun calcul n'en dépend.

**C3 · Restes du retrait du 24.10 : le Teamleiter garde `plan.write` et `plan.anlegen`.**
- Gravité : cosmétique · Effort : **S**
- Pour le plan, c'est neutralisé en prod par `planung:nur_schreiben_plan = AN` (`20261113433610_a16_plan_nur_schreiben_plan.sql:240-286`) : le Teamleiter n'a pas `schreiben.plan`. Je n'ai pas prouvé que les 30 autres migrations qui citent `plan.write` passent toutes par ce contrôle.
- `zwilling_ausfall_melden` accepte encore le Teamleiter par un test de profil en dur (`20261213661000_n3_ereignis_start.sql:258-259`).
- Ses droits « gewollt » du 03.11 ne sont dans aucune migration (`supabase/baseline/rollenrechte-produktion.json`).
- Correction : une migration qui fixe la décision.

**C4 · `profiles.zuletzt_gesehen_am` n'est jamais écrite (0 sur 20).** Personne ne peut savoir si un titulaire est encore actif. Aucun code n'écrit cette colonne. Correction : l'écrire à l'ouverture de session (une fois par jour), ou la retirer. Effort **S**.

**C5 · La date « Träger abwesend seit TT.MM. » est montrée dans l'Ablauf-Kontrolle à tous ceux qui voient l'étape** (`20261213610000:147`). C'est une date, sans motif. Correction : la réserver à la Leitung. Effort **S**.

**C6 · LN-Management et Lohn : la section « Aus dem Cockpit-Verlauf » de leur panneau Vorschlag reste toujours vide.** Les autres sections fonctionnent. Cause : `tagesbericht/vorschlag.js:14-19,38` ; filtre serveur `l.rolle = any(v_rollen)` sans lnb ni lohn (`20261125280000:176-177,223`). Correction : cacher la section pour Lohn ; pour LN, ajouter `lnb` (client et migration) ou cacher la section. Effort **S**.

**C7 · Le Planspiel garde le premier profil ouvert dans la session** (`planspiel1215/host/PlanspielTor.jsx:42`, `planspiel.gen.js:10-11`). Après un changement de profil, le profil affiché par défaut reste le premier (`planspiel.gen.js:16634`). Correction : remettre `profil` et `leitung` à chaque ouverture. Effort **S**.

**C8 · La variante Premium de Mein Zwilling perd la carte Regler et la Verteilung** (`MeinZwilling.jsx:158-162`). En prod, la variante Fokus est AN et passe avant (`:151`), donc c'est latent. Effort **S**.

**C9 · Le canal temps réel `zwilling` est ouvert à tout authentifié** (`20261213730500:30-31`). Il ne transporte qu'un signal vide. La lecture du Regler par tout le bureau (`20261213600300:19`, garde `20261213090000:116`) se règle avec G1. Effort **S**.

**C10 · Pas de bande Zwilling sur « Fahrzeuge meines Teams »** (`fzteam`, absent de `zwillingRegler/etape5/modulKarte.js`). Effort **S**.

### Vérifié sans problème
- Les tables `zwilling_*`, `tagesbericht_*` et `netz_*` n'ont aucune policy ni aucun grant pour `authenticated` : tout passe par des RPC, et les fonctions qui écrivent contrôlent l'appelant.
- Les RPC du jumeau ne renvoient **aucun motif d'absence** : `zwilling_abwesenheit_zeitraeume` rend seulement le compte, le début et la fin ; `zwilling_ersatz_optionen` rend seulement des comptes.
- Le Ressort « Digitaler Zwilling » (TeamKalender avec Krank, Vertretungsplan, NetzLeitstand) n'est atteint que par la GF et l'Admin.
- Les boutons d'écriture du Regler, de Selbst et du Planspiel suivent le `darf` du serveur.
- DISPO_ALLOW, DROLE_START, BUERO_PROFILE et PLANSPIEL_PROFILE couvrent les 15 profils. ABLAUF_PROFILE en a 14 : la GF en est exclue volontairement (« décide, n'exécute pas », `profilEmpfang.js:22-23`).

---

## 2. TOP 10 pour la Chefin

1. **Personne ne remplace personne aujourd'hui.** La liste « qui remplace qui » est vide en prod. Il suffit de la valider une fois : la proposition est prête.
2. **L'app ne sait pas quand quelqu'un du bureau est en congé.** 19 comptes bureau sur 20 ne sont pas reliés à leur fiche personnelle, donc leurs congés ne comptent pas.
3. **Une fois la liste remplie, le remplaçant ne pourra pas faire le travail.** Il le voit et peut le marquer « fait », mais il n'a pas l'écran ni le droit pour le faire vraiment. Il faut un droit temporaire pendant l'absence.
4. **Tout le bureau voit qui est absent aujourd'hui** dans la page « Regler & Simulation », qui devrait être réservée à la direction.
5. **Chaque profil voit les absences de la semaine et le budget des projets** dans sa page d'accueil (Lage). Il faut limiter cela à la direction et à l'Einsatzleitung.
6. **15 comptes sur 20 ont, côté serveur, les droits de tous leurs profils à la fois.** L'écran ne montre qu'un profil. Il faut décider : un seul profil à la fois, ou tous.
7. **On peut nommer n'importe quel compte du bureau responsable de n'importe quel profil, paie comprise.** C'est déjà le cas pour Fahrgemeinschaft. Il faut limiter ce choix aux comptes qui ont ce profil.
8. **7 profils sur 15 reposent sur une seule personne**, et une personne en porte 4. Il faut un deuxième porteur pour chacun, et un relais automatique jusqu'à la direction.
9. **Le Statistiker et le LN-Management peuvent lire par l'API qui loge où**, avec les contrats et les paiements, sans avoir l'écran Unterkunft. Il faut retirer ce droit.
10. **Le Teamleiter ne voit pas le jumeau de son équipe, et l'Einsatzleitung a un bouton qui ne s'ouvre pas.** Il faut décider si le Teamleiter doit voir le jumeau, et réparer le bouton.

---

## 3. Vérification (16.12, après la première version)

- **Citations** : les 100 citations avec un nom de fichier complet ont été contrôlées automatiquement (fichier existant, ligne dans le fichier). Deux vérificateurs indépendants ont ensuite relu chaque constat pour le réfuter, en vérifiant la **dernière** définition de chaque fonction SQL.
- **Mesure** : rejouée en entier, chiffres identiques. Une mesure de contrôle a corrigé le Träger hors profil : c'est Fahrgemeinschaft, pas Statistiker. Les clés `zwilling:q2_konzept_1213`, `zwilling:alle_sinne_1213` et `zwilling:katalog_ueberall_1213`, dont dépendent B3 et G2, ont été mesurées : toutes AN.
- **Changements de fond** par rapport à la première version :
  - l'ancien G3 (« krank lisible par tous ») était **faux** sur son point central : le serveur masque déjà `krank`. Il devient C2 (cosmétique) et sort du top 10, où il est remplacé par l'hébergement (G7) ;
  - B2 est **latent** tant que B1 n'est pas corrigé, et le suppléant ne peut clôturer que les étapes **non protégées** ;
  - G2 : les absences sont montrées **sans motif** ;
  - l'ancien G8, devenu G7 : **QM a la vue Unterkunft** et sort du constat ;
  - l'ancien G14, devenu C6 : seule la section Cockpit-Verlauf est vide, le panneau n'est pas vide en entier (cosmétique) ;
  - G4 : il s'agit de tout compte **du bureau**, pas de tout compte ;
  - G6 : l'indicateur existe à l'écran de la Leitung, mais **sans cloche** ;
  - ABLAUF_PROFILE compte 14 profils, ce qui est voulu.
- **Citations corrigées** : la lecture du Regler (`20261213600300`), l'Ablauf-Kontrolle (`20261213610000:65`), la Leitung du Netz (`20261124210000:283`), `roles.js:329`, `:289`, `:294` et `:222-551`, `PlanspielTor.jsx:42`, `20261213661000:258-259`, `20261213090000:116`. Le constat G3 cite désormais un grep à la place de `roles.js:966`.
- **Bilan** : 3 bloquants (dont B2 latent), 14 gênants, 10 cosmétiques.
