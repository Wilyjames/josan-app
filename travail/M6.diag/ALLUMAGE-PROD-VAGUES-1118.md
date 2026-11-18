# Allumage en prod, par vagues — DIAG, 18.11.2026

Demande : M6, 02:26Z, sur ordre du propriétaire (02:22Z).

## Sources
- Inventaire `travail/M6/inventaire-1117/cles-fiches-off-prod.txt` (43 lignes).
- `travail/M4/controle/journal-allumage/LISTE-CLES-AUS-1117-CTRL.md`, parties A à H.
- Ajout : les clés de 1b38 / 1129c qui ne sont pas dans le code de prod.
- Carte prod de référence : `travail/M4/pose/logs/DOKKOMMANDO-prod-apres.json` (900 clés, la dernière dans le dossier des poses).
- Code de prod : **1a67cef37c** (hf/1128). 1a67 ⊂ 1b38179e1e ⊂ 1129c (c108776b9f).
- Chaque clé est cherchée dans `src/` et `supabase/migrations` des trois arbres, sans les bancs. Le lecteur et la valeur qui allume viennent du code, puis de la fiche.

## Hors liste
- **Refusées par le propriétaire** : gf:cockpit_periode, gf:kachel_nicht_gemessen, gf:profil_v2, planung:arbzg_nacht, planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, d8:arbzg_zeilen, auth:ma_sitzung_id, smart.kein_modell, unterkunft:zahlung_monat_fallback.
- **Paie, donc LOHN + M5** : tous les `lohn:*`, y compris lohn:teamleiter_lesen et lohn:klaerung_monat_real (1b38).
  - Aussi : kvs:lohn, statistik:fix_nur_bezahlte_monate, verwaltung:loehne_nicht_purgen.
  - Et **zeit:zf_mineurs** : sa partie ZF-m2 change la paie (un Krank planifié un week-end est payé).

## Déjà au bout en prod : rien à faire
- **Déjà « an »** : kasten:sonstiges_auch_mit_typ, les 6 projektierung:*, dokument:nachfuehren_auf_kommando, dokumente:archiv_nachholen, ln:drehen, ln:pflicht_liste_typ, ln:menage.
- **Déjà « an » (suite)** : arbeitsunfall:foto_nur_verbandbuch, kraftstoff:anforderung_schliessen, lesen:team_buendel, ui:plan_leer_neu_laden, unterkunft:problem_keine_dublette, fahrgemeinschaft:handfahrten_ma, ma:startpunkt_meldung, ma:heute_karte, boot_auto_neu_laden.
- **Déjà « ein »** : chat:nach_abschluss, plan:woche_jahr_garde.
- **Clés d'état déjà à leur valeur cible** : app_state:stempel = server, dokumente:cas = fiche, kvs:dokumente = tables, notifications:kv = aus, verlauf:kv = aus.

## Pas un interrupteur, ou aucun lecteur : rien à poser
| Clé de l'inventaire | Pourquoi |
|---|---|
| bestaetigung.homonyme_getrennt | Fiche de préparation : aucun code, la correction n'est pas faite. |
| statistik.quartal_sprung | Aucun lecteur. Le bouton Quartalsbilanz lit gf:cockpit_periode, qui est refusée. |
| koordination:aufgaben_garde | Clé retirée (V2, décision ib1d). C'est la porte C15 `e18_01` : voir § Portes C15. |
| plan.woche_archivieren | Le vrai nom est `planung:woche_archivieren`. Il est posé **« aus » exprès** en prod. Archiver met `deleted_at` sur une semaine de plan : **je ne le range dans aucune vague**, le propriétaire doit le nommer. |
| chat:nach_abschluss_tage, chat:teamchat_drossel_max | Ce sont des paramètres (N = 30 par défaut ; plafond de débit), pas des interrupteurs. |
| diag:neuladen | Marque gardée dans le localStorage. L'interrupteur est boot_auto_neu_laden, déjà « an ». |
| ma:startpunkt_meldung_lesung | Son seul lecteur est dans **MaProfil**, un écran mort (MQ_PROFIL=true, App.jsx l.21750). L'allumer ne change rien. Le geste vivant est ma:startpunkt_meldung_profil (vague D). |

## Comment allumer
- Pour chaque clé ci-dessous, sauf avis contraire :
  ```sql
  update public.app_config set value = value || '{"<clé>":"an"}'::jsonb where key = 'read_from';
  ```
- Retour : `value - '<clé>'`.
- Le client relit la carte en moins de 5 minutes, sans redéploiement.
- Ordre : staging d'abord, puis une carte cmp après chaque lot.
- **« prod »** = le code est dans 1a67 : on peut allumer aujourd'hui.
- **« 1b38 »** = le code n'est que dans 1b38 et 1129c. **Ne pas poser avant le déploiement** : en prod, la clé ne ferait rien. Pour antraege:motiv_nur_entscheider, il faut aussi la migration.

---

## VAGUE A — affichage seul (aucune écriture réseau de plus)
Regard R9 : l'écran à 1280 et à 390, avec le profil qui voit la chose.

| Clé | Code | Écran | 1280 | 390 |
|---|---|---|---|---|
| abschluss:monat_veraendert_hinweis | prod | MonatsAbschluss (GF / Lohnbüro) | avis « Monat verändert » au-dessus de la liste après un Nachtrag | l'avis passe à la ligne et ne cache pas le bouton |
| plan:senden_hinweis | prod | Wochenplan, bouton d'envoi (Dispo) | la phrase d'aide sous le bouton | la phrase ne pousse pas le bouton hors de l'écran |
| plan:nicht_gesendet_hinweis | prod | Wochenplan, en-tête | « Plan noch nicht gesendet (n) » ; au clic, le dépliant s'ouvre | le signal tient dans l'en-tête ; le dépliant s'ouvre seul |
| plan:wochenplan_ohne_griff | prod | Wochenplan | la poignée a disparu, la mise en page reste | idem, aucun débordement |
| schale:qcm_p1_schirm | prod | coque : présence en lecture seule, durée de conservation de la post Dispo | un profil en lecture seule voit la présence ; la phrase PK.2 est là | idem |
| statistik:nachtrag_periode | prod | Statistik (rentab) | deux sommes par période (accord et Nachtrag) | les colonnes ne débordent pas |
| planung:fahrer_kandidaten | prod | Planung, infobulle de la Schicht | « → möglich: A, B, C » (3 au plus) | infobulle au toucher, lisible |
| abwesenheit:auswirkungen_urlaub | prod | Urlaub, bouton « Genehmigen » | la question montre les conséquences (Schichten touchées) | la fenêtre `frage` tient dans l'écran |
| planung:zutun_abgelehnt | prod | PlanungsPanel, « Zu tun » | **le compteur CHANGE** (+ les Schichten refusées) et propose un remplacement | idem |
| fehler:leere_liste_erneut_laden | prod | listes en échec (LeereListeOderFehler) | une lecture tombée montre « erneut laden », pas « keine » | idem ; à tester hors ligne |
| auth:konto_ohne_akte_hinweis | prod | les 2 écrans « compte sans fiche » | l'avis, une fois par clé (journal local seulement) | idem |
| ma:profil_p57a | prod | profil MA (ProfilMaquette) | 3 phrases d'erreur distinctes (pièce, photo) ; le bouton « Änderung melden » ouvre le sonstiger Antrag déjà rempli | **le MA est au téléphone** : bouton visible dans MEINE DATEN |
| fahrgemeinschaft:adresse_gilt_ab | prod | écran BUREAU Fahrgemeinschaft | une adresse corrigée ne réécrit pas le passé | idem. La fiche : « à trancher par M6 » pour la part écran |
| ma:heute_karte_lesung | prod | MA, téléphone | la carte du jour est posée sur l'appareil (localStorage). **Le geste MA s'allume tout de suite**, car ma:heute_karte est déjà « an » | carte juste pour 1 jour connu |
| ui:responsive_gesamt | prod | **toute l'app** (feuille R3.1.1 portée par `html[data-r311]`) | **contrôle CSS complet** : grand écran, tableaux, menus | **contrôle CSS complet**. C'est le cœur de « contrôle des écrans et du CSS » |
| ui:responsive_gesamt_fein | prod | toute l'app (grand écran) | les tailles d'avant reviennent au grand écran | identique à 390 (fiche l.15). ⚠ La partie H de CTRL dit « RESTE OFF (décision) » : **le propriétaire doit lever cette décision**, elle n'est pas dans sa liste de refus |
| ui:kaskade_leiste_kompakt | **1b38** | bannière hors ligne (Kaskaden) | à 2 Baustellen ou plus : un `<details>` ouvert, « n Baustellen » | fermé par défaut ; ouvert, au plus 25vh |
| ma:nav_grossziel | **1b38** | navigation MA | les cibles de navigation agrandies (mesures 40→…) | **c'est l'écran visé** : les 7 cibles au pouce |
| ma:meine_meldungen_profil | **1b38** | profil MA (Fahrzeug / Fahrgemeinschaft) | « meine Meldungen » listées | idem, au téléphone |

## VAGUE B — protection et garde (refus ou masque ; personne ne perd un droit, sauf mention)
Regard R9 : le refus ou le masque s'affiche bien, et un profil qui a le droit passe toujours.

| Clé | Code | Ce qu'on regarde | 1280 | 390 |
|---|---|---|---|---|
| diagnose:fehlerlog_maske | prod | rapports d'erreur : UUID, e-mails, nombres de 4 chiffres masqués | ouvrir un rapport neuf : **aucune donnée en clair** | — |
| personal:medizin_dokument_maske | prod | Personal, document médical | sans droit : « verdeckt » / « 🔒 Vermerk nicht angezeigt » ; avec droit : tout | idem |
| lesen:spiegel_konto_marke | prod | AuthGate : le miroir local est vidé au changement de compte | se connecter avec A, puis B dans le même navigateur : B ne voit rien de A | idem au téléphone |
| mae:fiche_mehrdeutig_streng | prod | MA homonyme sans fiche liée | il ne voit plus de plan (phrases « ohne Akte ») au lieu d'un faux plan | idem |
| plan:kopie_nur_eigene | prod | monde rendu au MA | le MA voit les mêmes cases ; sa copie ne contient que sa clé | idem |
| ln:anschreiben_sperre | prod | LNView, session en lecture seule | « Sakra / Team anschreiben » éteints, avec le motif en title | idem |
| abschluss.laufender_monat_zu | prod | porte du dépôt : fermer le mois courant | refus « erst nach dem Monatsende möglich » par tout chemin, fond compris | — |
| chat:teamchat_id_drossel | prod | Teamchat : id `<uid>_<zeit>_<zufall>`, le serveur refuse les autres (42501) | **client et serveur ensemble** (même clé) : envoyer un message, il part | idem |
| rueck:sperre_alle_schichten | **1b38** | Bestätigung dans un mois clos | refus « Monat abgeschlossen… » même sans Schicht réécrite | idem |
| verwaltung:schulung_datum_pflicht | **1b38** | Verwaltung, Schulung | refus « Datum ist Pflicht… » sans date | idem |
| antraege:motiv_nur_entscheider | **1b38 + migration 20261118090000** | Anträge d'un autre : sans motif pour les rôles non-entscheider | les rôles einsatzleiter / qualitaetsmanagement / ln_manager ne voient pas le motif ; le décideur le voit | idem |
| **netz:app_config_wache** | prod | **EN DERNIER ET SEULE** (CTRL G) | après allumage, **M6 doit pouvoir écrire read_from**. Sinon il n'y a plus d'interrupteur | — |

## VAGUE C — écriture (R9 = le geste réel au staging, puis relire ce qui est écrit ; 0 DELETE)
| Clé | Code | Geste R9 | 1280 | 390 |
|---|---|---|---|---|
| fuhrpark:aktueller_ma_schreiben | prod | rendre / prendre un véhicule ; conducteur introuvable → rien n'est écrit | Fuhrpark : la colonne conducteur | — |
| fuhrpark:ereignis_idempotent | prod | même événement envoyé 2× = 1 seule écriture (TÜV) | double clic sur le geste | idem au téléphone |
| verlauf:akteur_ma_id | prod | une entrée de Verlauf porte le `maId` de l'auteur | Verlauf : l'auteur bien nommé | — |
| fahrgemeinschaft:handfahrten_ma_profil | prod | le MA saisit une Handfahrt dans son profil vivant | — | **le MA au téléphone** : saisie puis relecture |
| ln:menage_panel | prod | panneau « Nie benutzte Vorbereitungen » (ln:menage est déjà « an »), droit « ln » ; archiver après confirmation | le panneau, puis archiver 1 brouillon | idem |
| plan:schreiben_eine_lesung | prod | 2 sauvegardes du même Wochenplan depuis 2 sessions, puis relire : aucune perte (fusion W2) | Wochenplan | — |
| zeitbefund:zf06_restrisiken | prod | après une écriture Ist : détecter et journaliser, **ne rien refuser** (le libellé « Zeitspiegel-Lücke » est en prod) | journal lisible | — |
| dispo:import_namen | **1b38** | **ce n'est pas read_from** : c'est `app_config` clé `dispo:import_namen` (runbook dispo-import-alias-aus-daten.md) | import Dispo : les noms viennent des données | — |

## VAGUE D — envoi (le premier passage compte)
R9 : un envoi réel vers un compte de test. Compter les cloches et les mails, puis vérifier que le 2e passage n'envoie rien.

| Clé | Code | Premier passage | 1280 | 390 |
|---|---|---|---|---|
| fuhrpark:bedarf_glocke_nur_voll | prod | **Elle réduit les envois** : seul le compte `sonder.fuehrerschein_pflegen` envoie et retire. Les 99 cloches `fz_bedarf` du 17.11 restent : 0 cloche neuve attendue | cloche Fuhrpark | — |
| abwesenheit:kollision_zukunft_abgelehnt | prod | un Urlaub accordé sur des Schichten futures. Le statut écrit est « abgesagt » ou « noch unsicher », 2 cloches portent le même mot. **Premier passage : les conflits déjà ouverts** (dédoublonnés, mois clos jamais touché) | cloches Dispo | — |
| arbeitsunfall:foto | prod | photo jointe à l'Arbeitsunfall, puis envoi | — | **c'est l'écran visé** : prendre la photo au téléphone |
| ma:startpunkt_meldung_profil | prod | changement de Startpunkt dans le profil vivant → **2 cloches** (Kraftstoff + Dispo), seulement si l'écriture est tenue. ma:startpunkt_meldung est déjà « an » : **allumer = la cloche part au prochain changement** | cloches chez Kraftstoff et Dispo | **le MA au téléphone** : changer l'adresse 1 fois → 2 avis, pas 4 |
| notify.ohne_recht_nur_eigene | prod (Edge `notify`) | **valeur « ein »**, pas « an ». Refuse l'envoi `ma:*` kritisch sans droit (403, 0 ligne). Fiche : un Dispo AVEC droits → 200 ; **aucun émetteur automatique** (Wächter) ne doit tomber en 403. ⚠ Il faut vérifier que l'Edge `notify` déployée est bien celle de 1a67 : M6 la compare | — | — |

## Portes C15 (pas read_from)
- `e18_01` (koordination), `e19_01` (chat d'Abteilung, 1b38), `e21_02`, `e23` : scharf=false.
- Je n'en connais pas l'état en prod, et je ne lis pas la prod.
- SQL en lecture seule, à jouer par M6 :
  ```sql
  select tuer, scharf from public.app_state_c15_schalter where tuer like 'e18%' or tuer like 'e19%' or tuer like 'e21%' or tuer like 'e23%' order by tuer;
  ```
  La table vient de la migration 20261031160100. Une porte s'allume par `scharf = true` sur sa ligne, pas par read_from.
- Je ne les range dans aucune vague avant de connaître leur état.

## Ordre proposé
1. **A, code prod** : 16 clés.
   - ui:responsive_gesamt d'abord, seule : c'est le plus grand changement d'écran.
   - responsive_gesamt_fein ensuite, seulement si la décision OFF est levée.
2. **B, code prod**, sans netz:app_config_wache.
3. **C**.
4. **D**, une clé à la fois, en comptant.
5. **netz:app_config_wache, seule et en dernier.**
6. Les clés **1b38** : après le déploiement de 1b38 / 1129c (et la migration 20261118090000 pour motiv).

## Limites
- Une clé sans fiche et absente des deux listes n'est pas vue ici.
- Les regards à 1280 / 390 viennent des fiches. Les écrans n'ont pas été rejoués.
