# Inventaire des clés read_from lues par le code de prod, 19.11.2026

- **Code** : /home/user/wt-pose, commit e27d61b295. Lecture seule : aucun SQL, aucun fichier du dépôt modifié.
- **Cartes** : rf-prod.json (959 clés) et rf-stag.json (957 clés).
- **Méthode** :
  - analyse Babel de `src/` (2 640 fichiers, sans `__tests__`, `*.test.*` ni bancs ; les commentaires ne comptent pas) ;
  - `supabase/migrations/*.sql`, sans les commentaires `--` ;
  - `supabase/functions/*` (Edge), signalé à part ;
  - helpers suivis : schalterAn, stammSchalterAn, authSchalterAn, schalterAnGemerkt, readFromKarte()[…], (kastenKarte()||{}).x, smartSchalterAn (« ein » dans smart/schalter.js, « an » dans lib/entscheidungen.js), rollenSchalterAn (« ein »), perfSchalterAn, lohnEntscheidAn, geldSichtAn("geld_sicht."+teil), liesZeile / schreibZeile, komm_schalter_an et app_state_schalter_an (SQL), les fonctions SQL *_an, et les constantes *_SCHALTER.
- **Exclus** :
  - `src/lib/echtzeitKarte.js` : c'est une carte générée de clés app_state, pas un lecteur ;
  - les clés localStorage et KV homonymes : statistik:periode, verlauf:offen, state:*, v2:*, josan:* ;
  - dispo:import_namen : c'est une autre ligne d'app_config, pas read_from.

---

## 1. Clés ÉTEINTES à allumer (hors refus, hors paie, hors livraison en cours), par classe

L'allumage se fait par `update public.app_config set value = value || '{"<clé>":"<valeur>"}'::jsonb where key='read_from';`. Le retour se fait par `value - '<clé>'`. Les colonnes « prod » et « stag » donnent la valeur actuelle dans chaque carte (— = clé absente).

### A — affichage seul (12)

| clé | prod / stag | allume | écran + profil | regard 1280 | regard 390 | geste 2× | lenteur | migration |
|---|---|---|---|---|---|---|---|---|
| **ui:responsive_gesamt** | **aus / aus (ÉTEINTE EXPRÈS)** | "an" | **toute l'app** (feuille R3.1.1, `html[data-r311]`), tous profils | ≥1600 px : texte et menu ×1,1 / ×1,2 (c'est la plainte du 17.11) ; tableaux, Cockpit, dialogues | les correctifs téléphone de R3.1.1 (MA, tableaux) | — | CSS seul, 0 requête | aucune. **Voir § 1bis : NE PAS rallumer seule** |
| ui:responsive_gesamt_fein | — / — | "an" | toute l'app, grand écran. N'agit que si gesamt = "an" | 1280 identique ; à 1600 et 1920 : 13 px, menu 280 (les tailles d'avant) | identique à AUS | — | CSS seul | aucune |
| fehler:leere_liste_erneut_laden | — / — | "an" | Unterkunft › Probleme (UkProbleme, seul écran branché), bureau Unterkunft / Verwaltung | une lecture tombée montre « Konnte nicht geladen werden… Erneut laden », pas « keine » | idem ; à tester hors ligne | — | aucune | aucune |
| fehler:lesefehler_kanal | — / — | "an" | bandeau « Quelle fehlt » (tous les écrans de bureau) | une requête useQuery tombée est nommée dans le bandeau, et part quand elle repasse | le bandeau ne pousse pas la navigation | — | un abonnement au cache des requêtes, 0 requête | aucune |
| diagnose:nicht_gelesen_magazine | — / — | "an" | DiagnoseView, après un Werksreset (Master / admin) | une ligne d'alerte reste sous le bouton (au lieu d'un toast seul) | idem | — | aucune | aucune. **Rien de visible en prod sans Werksreset** : à voir au staging |
| planung:fahrer_kandidaten | — / — | "an" | Wochenplan, infobulle de la pastille « ⚙ … % » (Dispo) | « → möglich: A, B, C » pour une Schicht sans conducteur | l'infobulle au toucher reste lisible | — | un filtre par Schicht au rendu : peu de CPU, 0 réseau | aucune |
| ma:heute_karte_lesung | — / an | "an" (avec ma:heute_karte = an, déjà posée) | coque du MA, carte « Heute » (MA) | — | **écran visé** : la carte du jour ; le compte connecté seul, jamais en vue empruntée | — | écriture localStorage seule | aucune |
| ma:meine_meldungen_profil | — / an | "an" (avec ma:meine_meldungen = an) | profil MA vivant (ProfilMaquette) : MEIN FAHRZEUG, MEINE FAHRGEMEINSCHAFT | — | **le MA au téléphone** : liste « Meine Meldungen » avec statut, sans bouton | — | **+1 lecture** (les FG-Probleme) à l'ouverture du profil | aucune |
| fahrgemeinschaft:handfahrten_ma_profil | — / — | "an" (avec fahrgemeinschaft:handfahrten_ma = an) | profil MA vivant, carte « Meine Fahrgemeinschaft » | — | **le MA au téléphone** : ses Hand-Fahrten à venir (but, jour, départ, point de rendez-vous), sans nom ni adresse | — | **+1 requête** (handRepo.liste) | aucune. L'inventaire du 18.11 la classait en C : ici, le code ne fait que lire |
| ze:sakra_rolle_knoepfe_aus | — / — | "an" | MA › Plan › feuille de Schicht du Sakra, carte « Zeiterfassung — mein Team » (Sakra) | — | **le Sakra au téléphone** : les boutons interdits à son rôle disparaissent (au lieu d'être grisés) ; un bouton grisé pour une autre raison reste | — | aucune | aucune |
| perf:datei_ansicht_merken | — / **aus** | "an" | pièces jointes du chat (Team / Kommunikation), photos du Material côté MA | bulle avec pièce : pas de nouvelle lecture au retour sur le fil | idem au téléphone | — | **réduit** les lectures ; mémoire ≤ 48 Mo | aucune. Elle est « aus » exprès au staging : NON PROUVÉE (hf/1129f), **à vérifier** avant la prod |
| ma:startpunkt_meldung_lesung | — / an | "an" | MaProfil, un **écran mort** (MQ_PROFIL = true) | — | — | — | — | aucune. **Sans effet** : l'allumer ne change rien |

### B — protection, garde, masque, refus (12)

| clé | prod / stag | allume | écran + profil | regard 1280 | regard 390 | geste 2× | lenteur | migration |
|---|---|---|---|---|---|---|---|---|
| abschluss.laufender_monat_zu | — / — | "an" | porte du dépôt de MonatsAbschluss (Master / GF) | l'écran refusait déjà ; par un autre chemin (second onglet, geste de fond) : refus « erst nach dem Monatsende möglich » ; un mois passé ferme encore | — | — | aucune | aucune (client) |
| lesen:spiegel_konto_marke | — / — | "an" | AuthGate (tous) | se connecter avec A, fermer sans déconnexion, puis B : B ne voit rien de A, même hors ligne | idem au téléphone | — | localStorage seul | aucune |
| mae:fiche_mehrdeutig_streng | — / — | "an" | plan du MA homonyme sans mitarbeiter_id | les phrases « ohne Akte » au lieu du plan du premier homonyme | **le MA au téléphone** | — | aucune | aucune |
| plan:kopie_nur_eigene | — / — | "an" | monde rendu au MA (weltFuerMa) | — | le MA voit les mêmes cases ; sa copie ne porte que SA clé (à vérifier dans les DevTools) | — | une charge un peu plus légère | aucune |
| chat:abteilung_gesten_eigene | — / an | "an" | Posteingang Kommunikation, fil d'une autre Abteilung (Dispo avec komm:alle_sehen) | « Archivieren » et « Wieder öffnen » grisés, avec le motif en title ; le fil s'ouvre en lecture seule | idem | — | aucune | aucune (client) |
| chat:archiv_verrou | — / — | "an" | serveur : MA qui écrit dans un fil archivé ou modifie un message retiré | refus serveur ; envoi normal ailleurs | **MA au téléphone** : écrire dans un fil vivant passe toujours | — | une vérification à chaque écriture de chat | **20261113433710** (a19_chat_archiv_verrou_serveur) |
| antraege:motiv_nur_entscheider | — / an | "an" | Anträge d'un autre, lecture serveur de state:antraege | einsatzleiter / QM / ln_manager : Urlaub et Sonstige d'un autre **sans motif** ; lohn et verwaltung : Sonstige sans motif ; le décideur voit tout | idem | — | une fonction par ligne lue (antraege_motiv_recht) : **à mesurer** sur la liste des Anträge | **20261118090000** |
| geld_sicht.material | — / — | "ein" | Material › Miete (profils Dispo sans material.miete_geld ni schreiben.material) | les montants de location (prix, Kaution, Mietschein) disparaissent pour ces profils | idem | — | masque côté serveur | **20261111109000 + 20261111109100** |
| geld_sicht.vorschuss | — / — | "ein" | montant d'un Vorschuss d'un autre (Anträge, recherche, file, cloche) | le montant suit antraege.vorschuss_betrag_sehen | idem | — | aucune | **20261111109000 + 109100** (partie serveur) + client |
| geld_sicht.potenzial | — / — | "ein" | cloche « Entscheidung nötig » de la Statistik (destinataire sans ansicht.rentab) | la cloche arrive sans montant en € | — | — | aucune | aucune (client, côté de l'envoyeur) |
| geld_sicht.doku | — / — | "ein" | envoi d'un livre comptable (Wirtschaftsbuch) | l'envoi au Teamleiter est refusé | — | — | aucune | aucune (client) |
| notify.ohne_recht_nur_eigene | — / — | **"ein"** | Edge `notify` : Dispo **sans aucun droit** → 403 sur ma:* et konto:<autre> kritisch | pas d'écran. Un Dispo AVEC droits : 200 ; **aucun Wächter automatique ne doit tomber en 403** | — | — | +1 requête role_permissions par envoi de ce profil | **pas de migration** : il faut l'Edge notify déployée avec ce code (à vérifier) |

Note sur les quatre `geld_sicht.*` : allumer **retire** à certains profils la vue des montants. La règle du lot J est qu'aucun droit n'est retiré sans décision du propriétaire. Il faut donc son accord explicite.

### C — écriture (6)

| clé | prod / stag | allume | écran + profil | regard 1280 | regard 390 | geste 2× | lenteur | migration |
|---|---|---|---|---|---|---|---|---|
| plan:schreiben_eine_lesung | — / — | "an" | sauvegarde du Wochenplan (Dispo) | aucune perte de saisie ; la fusion W2 reste | — | 2 sauvegardes du même Wochenplan depuis 2 sessions, puis relire : rien de perdu | **réduit** : 1 requête et jusqu'à 81 Ko de moins par pause de frappe | aucune |
| fuhrpark:aktueller_ma_schreiben | — / an | "an" | Fuhrpark, attribution d'un véhicule (Fuhrpark-Manager) | la colonne « conducteur » suit l'attribution ; conducteur introuvable : rien n'est écrit | — | attribuer le même véhicule 2× : 1 seule valeur, pas d'erreur | +1 recherche de l'uuid du conducteur par sauvegarde | aucune. **N'agit qu'avec le double écrivain actif** (`dualSchreiben() && !d5EinSchreiber("fuhrpark")`) : à vérifier, sinon pas d'effet |
| ln:menage_panel | — / — | "an" (avec ln:menage = an) | LN-Management, onglet « Ohne LN (Zeitraum) », droit d'écriture « ln » | panneau « Nie benutzte Vorbereitungen » ; archiver après confirmation | idem | archiver 1 brouillon, puis rejouer : le 2e passage n'archive rien de plus, 0 DELETE | +1 lecture (la liste des documents) à l'ouverture de l'onglet | aucune |
| verlauf:akteur_ma_id | — / an | "an" | journal (Verlauf), comptes de bureau qui ont une fiche | l'entrée porte `maId` | — | 2 gestes journalisés, puis relire l'acteur | aucune | aucune. **Sans effet aujourd'hui** : verlauf:ganz = "aus" en prod (journal coupé, § 3) |
| schreib_zeile.eventlog | — / — | "ein" | infrastructure du journal (eventlog en lignes) | — | — | — | — | 20261031161200 / 161400. **Sans effet** : il exige verlauf = dual, or la prod est en `tables`, et verlauf:ganz = aus. **Ne pas allumer** sans M4 |
| **planung:woche_archivieren** | **aus / aus (ÉTEINTE EXPRÈS)** | "an" | RPC serveur plan_woche_archivieren (pose `deleted_at` sur une semaine) | aucun appelant dans `src/` à e27d (à vérifier) | — | archiver une semaine de test 2× : 1 archive, 0 DELETE | aucune | 20261112402100, 20261112431170, 20261113432890. **Le propriétaire doit la nommer** |

### D — envoi : cloche, mail, notification (4)

| clé | prod / stag | allume | écran + profil | regard 1280 | regard 390 | geste 2× | lenteur | migration |
|---|---|---|---|---|---|---|---|---|
| ma:startpunkt_meldung_profil | — / an | "an" (avec ma:startpunkt_meldung = an) | profil MA vivant, changement de Startpunkt | cloches chez Kraftstoff et Dispo | **le MA au téléphone** : 1 changement = **2 avis**, pas 4 ; rien hors ligne | (D) changer 2× : 2 + 2 avis, aucun doublon | 2 envois par changement | aucune |
| arbeitsunfall:foto | — / an | "an" | ArbeitsunfallMelden (MA) | — | **écran visé** : sélecteur photo, prise au téléphone, envoi | 1 déclaration = 1 photo | 1 upload | aucune. La garde serveur arbeitsunfall:foto_nur_verbandbuch est déjà = an |
| abwesenheit:kollision_zukunft_abgelehnt | — / — | "an" | Urlaub / Krank accordé sur des Schichten déjà bestätigt (Verwaltung → cloches Dispo) | un jour à venir passe « abgesagt » (et non « noch unsicher ») ; 2 cloches avec le même mot | — | — | aucune requête de plus | aucune. **Premier passage** : compter au staging les conflits déjà ouverts (lecture seule) avant la prod |
| **fuhrpark:bedarf_glocke** | **aus / aus (ÉTEINTE EXPRÈS)** | "an" | cloches « braucht ein Fahrzeug » au Fuhrpark-Manager | cloche Fuhrpark | — | — | la sentinelle tourne chez les comptes Dispo (lectures zuordnungen / Führerschein) | aucune. Éteinte le 17.11 à 16:42Z après une salve de 99 cloches et un risque de ping-pong. Le correctif `fuhrpark:bedarf_glocke_nur_voll` est maintenant = **an** en prod : on peut la rallumer, en comptant d'abord le premier passage (0 cloche neuve attendue) |

### 1bis. ui:responsive_gesamt : pourquoi elle est « aus »

1. Le 17.11 à 15:52:29Z, en prod et au staging, elle est passée de "an" à "aus" sur ordre **URGENT** du propriétaire. Sa capture : « remets les paramètres d'avant ». La section (a) de R3.1.1 grossissait tout au grand écran (×1,1 dès 1600 px, ×1,2 dès 1920 px), le menu était trop large et 100 % ressemblait à 80 % d'avant.
2. Le correctif `ui:responsive_gesamt_fein` est dans e27d. Il rend les tailles d'avant à 1600 px et plus, et garde les correctifs téléphone, tableaux et Cockpit. Mais CTRL l'avait notée « RESTE OFF », et le propriétaire n'a pas levé cette décision.
3. **Elle doit rester éteinte**, sauf si le propriétaire accepte le couple gesamt + fein, posé ensemble (fein d'abord, au staging, contrôlé à 1600 et 1920 px). La rallumer seule reproduirait la plainte du 17.11.

---

## 2. PAIE (ne pas allumer hors LOHN + M5) : 7 clés éteintes, plus 2 paramètres

| clé | prod / stag | allume | note |
|---|---|---|---|
| lohn:teamleiter_lesen | — / — | "an" | rôles et Lohn lisible par le Teamleiter. SQL 20261113433690 |
| lohn:urlaub_kuerzung_entscheidung | — / — | "an" | rechteKatalog et urlaubKuerzung. SQL 20261113433790 |
| lohn:ist_schritte_schreiben_1117 | — / — | "an" (lohnEntscheidAn) | zeitbefund/istSchritte.js |
| lohn:ist_durchfuehrung_schreiben_1118 | — / — | "an" (lohnEntscheidAn) | zeitbefund/istDurchfuehrung.js |
| lohn_nachweis_festsatz_zeile | — / — | "an" | ligne Grundlohn du Stundenzettel (PDF et écran) ; le total ne change pas, la répartition des lignes change |
| verwaltung:loehne_nicht_purgen | — / — | "an" (à vérifier) | lib/lohnsaetze.js |
| zeit:zf_mineurs | — / — | "an" | ZF-m2 : un Krank planifié un week-end est payé |
| kvs:lohn, kvs:lohnsaetze | — / (kvs:lohnsaetze = tables au staging) | mode kv / dual / tables | PARAMÈTRES de stockage (SQL `'kvs:' \|\| domaine`), sur le terrain paie |

Déjà allumés en prod et donc hors de cet inventaire : statistik:fix_nur_bezahlte_monate = an, et environ 60 `lohn:*` = an.

## 3. REFUSÉES par le propriétaire, et kill switches : 13 clés

| clé | prod / stag | note |
|---|---|---|
| auth:ma_sitzung_id | — / — | refusée |
| d8:arbzg_zeilen | — / — | refusée (SQL 20261113433110) |
| gf:cockpit_periode, gf:kachel_nicht_gemessen, gf:profil_v2 | — / — | refusées |
| planung:arbzg_nacht | — / — | refusée |
| planung:arbzg_streng | **aus / aus** | refusée, éteinte exprès |
| josan.arbzg_tor | **aus / aus** | refusée, éteinte exprès |
| josan.vorwarnen | **aus / ein** | refusée. ⚠ le staging est « ein » |
| unterkunft:zahlung_monat_fallback | — / — | refusée (la liste dit « unterkunft:zahlung ») |
| smart.kein_modell | — / — | **kill switch** : "ein" coupe l'appel au modèle. Refusée |
| planung:arbzg_ausnahme_gf | — / an | liée à arbzg_streng, qui est refusée : **sans effet** tant qu'arbzg_streng est éteinte. Ne pas allumer |
| **verlauf:ganz** | **aus / aus** | **kill switch ENCLENCHÉ** : "aus" coupe tout le journal (écriture et lecture). Posé par le hotfix du propriétaire le 15.11. À laisser ; c'est au propriétaire de le lever |

## 4. EN COURS de livraison cette nuit

| clé | état |
|---|---|
| fuhrpark:protokoll_josan_formular | lue à e27d (fuhrpark/josanFormular.js, "an"), prod — : ne pas allumer |
| netz:app_config_wache | lue à e27d (backendFlag GEMERKTE_SCHALTER, ohneSitzungWache.js, "an"), prod — : **en dernier et seule** |
| stammdaten:umbenennen_plan_nachziehen | ⚠ **déjà "an" en prod ET au staging**, et lue (bugs947/umbenennenPlanNachziehen.js, App.jsx). À signaler au coordinateur |
| lohn:sakra_zeitbefunde_server_1118, lohn:zb_fremd_schreiben_1118, projektierung:lf_abschnitt1, chat:glueckwunsch_selbst_1119, gf:abteilung_steuerung_1119, kraftstoff:tag_absage_grund_1119, ma:buerotage_anzeige | **absentes du code e27d** et des deux cartes : les poser ne ferait rien avant le déploiement |

## 5. Clés de secours (« Notschalter ») : la fonction est active quand la clé est absente

Ces clés ont pour valeur par défaut `'an'` côté SQL, ou bien « aus = coupe ». Elles sont absentes en prod, donc la fonction tourne : il n'y a **rien à poser**.
- dokumente:koepfe
- verlauf_marke
- verlauf_nutzung
- ln_ma_digital (306100 : digital admis, "aus" = frein)
- ln:unterschrift_server
- push:abo_erinnerung
- unterkunft:fristen_server
- dokumente:fristen_server
- unterweisung:fristen_server
- bestaetigung:erinnerung_ep_server

## 6. PARAMÈTRES (pas des interrupteurs)

- **Modes de domaine kv / dual / tables** : ce sont les clés de domaine nues (chat, kraftstoff, ln, lohn, planung, verlauf = tables ; dateien* = dual, etc.), les kvs:<d> (48 clés = tables) et notifications:kv / verlauf:kv = **aus** (« aus » est leur valeur cible : la copie KV est arrêtée).
- **Valeurs d'état** :
  - app_state:stempel = server, chat:bilanz = server ;
  - dokumente:cas = fiche, dokumente:blob = nachzug ;
  - komm:antraege_ansicht = eigene, schreib_ohne_lesen = refus.
- **Nombres** : chat:nach_abschluss_tage (N, 30 par défaut) et chat:teamchat_drossel_max (plafond), absents en prod, donc valeurs par défaut.
- **Horodatages** : les `kvs:*:seit` sont écrits mais lus par aucun code (non comptés).
- **Familles sans liste fixe** :
  - `feld_merge.<domaine>` : lue seulement par SQL (kv_zeilen_setzen_felder), **aucun appelant client** à e27d, donc sans effet ;
  - `kvs:azkeinstellungen`, `kvs:datencenter`, … (11 nommées en commentaire) : à vérifier, non comptées.

---

## 7. Décompte

| | nombre |
|---|---|
| Clés lues par le code de prod (src, SQL et Edge) | **973** = 679 lues par leur nom + 294 lues par famille dynamique (schreib_zeile.* 118, lies_zeile.* 116, kvs:* 48, eigen_zeile.* 9, eigen_eintrag.* 3) |
| — dont Edge seulement | 6 (admin.passwort_nur_rechte, notify:id_stabil, notify.ohne_recht_nur_eigene, notifications:kv, dateien_file, dateien_foto) |
| **ALLUMÉES** | **834** = 824 à "an" ou "ein" + 10 clés de secours absentes (fonction active) |
| PARAMÈTRES | 83 |
| **ÉTEINTES** | **56** = 49 absentes + 7 « aus » exprès |
| — A / B / C / D (§ 1) | 12 / 12 / 6 / 4 = **34**, dont 3 éteintes exprès (ui:responsive_gesamt, planung:woche_archivieren, fuhrpark:bedarf_glocke) et 4 sans effet (ma:startpunkt_meldung_lesung, verlauf:akteur_ma_id, schreib_zeile.eventlog, diagnose:nicht_gelesen_magazine sans Werksreset) |
| — PAIE | 7 |
| — REFUSÉES ou kill switch | 13 |
| — EN COURS | 2 |

- **Posées en prod mais lues par aucun code e27d** : lohn:monat_zu_conf2_durchfuehrung_1118 = an.
- **Écarts prod / staging qui touchent des clés lues** :
  - josan.vorwarnen : aus en prod, ein au staging ;
  - perf:datei_ansicht_merken : — en prod, aus au staging ;
  - lohn:ln_versionen_marke_1117 : an en prod, aus au staging ;
  - 10 lohn:*_1117/1118 = an en prod, absentes au staging ;
  - fuhrpark:fahrzeug_akte, ui:zentrale_kopf, ui:zentrale_kopf_kompakt : an en prod, absentes au staging ;
  - et les 9 clés allumées au staging seulement (stag = an dans les tableaux ci-dessus).

## Limites (à vérifier)

- **Valeur qui allume** : vérifiée automatiquement par le motif de lecture. Pour 145 clés déjà allumées, lues par des helpers SQL ou métier (lohnEntscheidAn, fonctions *_an), on l'a supposée égale à la valeur posée en prod. Les deux écarts suspects (perf:ma_heute_wartet, rollen:loehne_nur_saetze_lesen) ont été vérifiés et sont justes.
- **Lecture par le seul nom de domaine** : une clé qui ne serait lue que par un nom de domaine passé en variable, sans constante ni mention, peut manquer. Les familles `*_zeile` et `kvs` sont comptées à part.
- **Migrations** : on ne lit pas la prod. « Migration requise » signifie seulement qu'une migration du dépôt lit la clé ; son déploiement en prod n'est pas vérifié.
- **Regards à 1280 / 390** : tirés des fiches et du code, pas rejoués à l'écran.
