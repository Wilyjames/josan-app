# Traçabilité des Anforderungen — audit du 17.07.2026

> **Méthode.** Chaque clause a été tracée depuis le texte original (docs/ANFORDERUNGEN-WORTLAUT.md — le Wortlaut fait foi) vers le plan directeur (PLAN-V2.md) et le code réel de la branche `v2-socle`. Les citations sont reprises telles quelles, orthographe de dictée comprise.
>
> **Cadre honnête, à lire d'abord :** rien n'est encore en production — c'est ta consigne (« ne déploie que quand tu as tout fini »). « Implémentée » signifie : codée, testée et vérifiée en mode démo sur la branche `v2-socle`. Les migrations SQL sont des fichiers versionnés (`supabase/migrations/`), pas encore appliquées à une vraie base (le staging reste à créer). Au moment de l'audit, le Leitstand Kraftstoff est en chantier dans l'arbre de travail (fichiers non commités).

---

## 1. Synthèse chiffrée

**97 exigences tracées** (dictée du 16.07 + précisions et ajouts du 17.07 + améliorations et bonus que tu as retenus).

| Statut | Nombre | Lecture |
|---|---|---|
| ✅ Implémentée | **26** | P0–P2 livrées + le cœur MA de P3 (Stepper, OCR, Auswertung dynamique) |
| 🟡 En cours | **9** | le Leitstand Kraftstoff (P3) + les principes transverses appliqués phase par phase |
| 🟠 Partielle | **15** | la base (tables, triggers) existe, l'écran ou le bout de chaîne manque encore |
| 🔵 Planifiée | **39** | couverte noir sur blanc par PLAN-V2.md, phase identifiée (P4–P8) |
| ⚠ **Trou** (absent du plan ou du phasage) | **4** lignes / **3 sujets** | voir section 2 — c'est le cœur de ce rapport |
| ⚠ **Nuance perdue** | **3** (+ 2 écarts assumés à surveiller) | voir section 3 |

Aucune exigence n'est ignorée ; mais 3 sujets seraient tombés entre les mailles sans cet audit, et 3 nuances de ton texte ont été déformées par le plan. Elles sont corrigées ci-dessous avec une phase d'absorption nommée.

---

## 2. ⚠ LES TROUS (absents du plan ou du phasage)

### T1 — Les écrans Matériel n'appartiennent à AUCUNE phase ← le plus grave

> « je le dit et je le repete ..dans le baustelle kasten design un endroit ou le Einsatzleiter ecrit le material necessaire pour le chantier..il nya une liste de materiel deja dans le excel tabelle ou le stammdaten..il ya le statut ou le materiel peut se trouver..et c est apres cela que le material management commence son travail » — et : « Bestand & radar doivent etre mieux programmer..le verlauf on doit l avoir par jour par moi et par semaine »

**Pourquoi c'est un trou :** les tables (`material_katalog`, `material_bestand`, `material_bewegungen`) sont livrées en P1, l'amendement du 17.07 (Einsatzleiter planifie → Materialwirtschaft gère) est bien inscrit dans le plan (§2.5, §3.2, §4.3)… mais **aucune phase P0–P8 ne livre les écrans** : ni la mosaïque matériel de l'Einsatzleiter dans le Baustellenkasten, ni Bestand/Radar/Verlauf refondus du Materialwirtschaft. Tu as dit « je le dis et je le répète » — et c'est précisément ce sujet qui n'avait pas de case dans le calendrier.
**Action corrective :** **P5 absorbe le module Matériel** (P5 devient « Fuhrpark / Verwaltung / Teamleiter / Matériel », +1 semaine de charge). PLAN-V2.md sera amendé en ce sens avant le début de P5. Lignes concernées : MAT-01, MAT-02, MAT-03.

### T2 — Le suivi du tracé des voitures (Fuhrpark)

> « on doit pouvoir suivre le tracer de chaque voiture de l entreprise du moins en fonction du einsatzplannung » — et : « lui il observe le deplacement de toutes les voiture »

**Pourquoi c'est un trou :** le plan donne au Fuhrpark le cockpit véhicules, la Zuordnung Auto↔MA, le TÜV et les Ereignisse — mais **aucun écran « déplacements / tracé par véhicule »** dérivé du planning n'est prévu. Les données existent pourtant déjà (zuweisungen avec `fahrzeug_id`, Start-/Endpunkte réels des Anfragen genehmigt depuis le commit 1ca5275).
**Action corrective :** **P5** — ajouter au cockpit Fuhrpark une vue « Fahrten je Fahrzeug » (jour/semaine/mois) : itinéraire du véhicule reconstitué depuis l'Einsatzplanung + les trajets Kraftstoff acceptés. Ligne concernée : FP-03.

### T3 — Le calendrier d'organisation des tâches et la boucle de réponse

> « le profil correspondant fait une organisation de son travail , avec un calendrier » — et : « et la chefin ou le chef de groupe recoit en reponse l organisation correspondante et doit pouvoir überwachen le travail de tout le monde et surtout l avancer de la tache qu elle a demander »

**Pourquoi c'est un trou :** le plan a bien les todos (auto-proposés, assignables, deadlines, Überwachung par la direction), mais il manque **deux morceaux précis de ta phrase** : (a) la **vue calendrier** dans laquelle chaque profil organise son travail, (b) la **réponse formelle** — le profil renvoie son organisation (deadlines proposées) au demandeur, qui en est notifié et suit l'avancée de SA demande.
**Action corrective :** **P5** — vue calendrier du module todo + statut « Organisation vorgeschlagen » avec notification retour au demandeur. Ligne concernée : TD-03.

---

## 3. ⚠ LES NUANCES PERDUES

### N1 — Les « Kosten besonders » du carburant par jour doivent être AUSSI chez le Materialwirtschaft

**Ton texte :** « n oublie pas egalement que dans son suivie [le profil du suivi du matériel] il ya egalement par jour des kosten besonders du carburant qu il doit pouvoir suivre..et ce tableau s update en fonction des anfrages fait » — précision 17.07 : « statistiquer , kraftstoff , les chefs et l administrator ont egalement le droit de regard ».
**Ce qui est prévu :** la vue Kraftstoff/Tag et le volet Besonderheiten sont au menu du Statistiker et du Kraftstoff — **pas au menu Materialwirtschaft**, alors que ta phrase la place d'abord chez lui.
**Correction :** carte « Kosten besonders (Kraftstoff) je Tag » en lecture au tableau de bord Materialwirtschaft (données `agg_kraftstoff` déjà prêtes) — livrée avec le module Matériel en **P5** ; droit de regard conforme à ta réponse du 17.07.

### N2 — Qui saisit les coûts formation / PSA-Kleidung / Verpflegung / leasing : la Verwaltung, pas le Statistiker

**Ton texte :** « dans ce profil [le profil administratif = Verwaltung] il parlera des cout des formation , des psa kleidung , le verflegung par chantier.. des autos leasing des voitures qui son declarer et qui roule sur le chantier ( liste mise a dispo dans l app par le fuhrpark) ».
**Ce qui est prévu :** le plan place le CRUD de `kosten_positionen` (ces catégories-là) au menu du **Statistiker** (« Kostenmodell ») ; la Verwaltung n'a que Kfz-Kosten et Schulungen.
**Correction :** la **saisie** de ces catégories revient à la **Verwaltung** (P5) ; le **Statistiker** garde la consolidation, la Zuordnung aux chantiers et ses catégories libres (P7). La liste des véhicules leasing vient bien du Fuhrpark (table `fahrzeuge` partagée) — ce point-là est conforme.

### N3 — L'export du Verlauf Lohn : par mois, mais AUSSI par jour et par semaine

**Ton texte :** « il doit Exporter le verlauf du mitarbeiter pour le mois , le jour , ou la semaine. ca doit etre un fichier aux norme pour le steueur berater..tres tres bien formater et professionel ».
**Ce qui est prévu :** `lohn_abrechnungen` et les exports DATEV+PDF sont pensés **au mois** uniquement.
**Correction :** **P7** — PeriodSwitch (Tag/Woche/Monat) sur l'export du Verlauf Mitarbeiter, même gabarit premium ; l'export DATEV officiel reste mensuel (c'est la norme du Steuerberater), le PDF Verlauf couvre les trois granularités.

### Écarts assumés (pas des oublis — mais ils doivent rester visibles)

- **Appels dans l'app** : tu as dit « dans la mesure du possible ». Décision v2 : liens `tel:`/WhatsApp partout (composant ContactActions : chat, fiche équipe, Drawer MA, Ansprechpartner) ; les vrais appels intégrés (WebRTC) sont **réévalués fermement après la v2**. Inscrit ici pour que ça ne s'évapore pas.
- **« Tous les profils ont les statistiques »** : le plan nivelle volontairement (stats_basis / stats_kosten / stats_voll, §3.4) pour qu'aucun profil non habilité ne voie les chiffres Lohn. C'est une restriction de protection, pas un oubli — dis-le si tu la refuses.

---

## 4. Tableau complet de traçabilité

Légende : ✅ implémentée (vérifiée en démo sur `v2-socle`) · 🟡 en cours · 🟠 partielle · 🔵 planifiée · ⚠ trou / nuance (voir §2–3).

### Planification & Bestätigung

| ID | Citation (reconnaissable) | Statut | Où |
|---|---|---|---|
| PL-01 | « proposition de schicht il doit pouvoir recevoir des notifications » | ✅ | P2 — src/modules/bestaetigung + notifications ; push VAPID (sw + Edge Function push-dispatch) |
| PL-02 | « pas bestätig son nom apparait en rouge… heures ne sont pas berucksichtig » | ✅ | P2 — règle verte versionnée (migration triggers_planung) + Wochenboard coloré |
| PL-03 | « le Einsatzplaner doit avoir la notification… des rappel » | ✅ | P2 — erinnerungen escaladantes (stufe 1→2→3 Teamleiter) |
| PL-04 | « accepter 1 jour et refuser 1 autre… accepter tout… einzel einzel » | ✅ | P2 — RPC `woche_bestaetigen` + cartes Bestätigen/Ablehnen |
| PL-05 | « 3 statuts… bestätigen , ablehnen ou pendel… einsatzleiter est notifier » | ✅ | P2 — enum offen/bestaetigt/pendeln/abgelehnt + notification à chaque changement |
| PL-06 | « storniert… ausfallschicht… notification qui lui dira juste que le baustelle est storniert » | 🟠 | Notification MA : P2 ✅ ; heures Ausfall bezahlt : règle §2.7, **P7** |
| PL-07 | « on entre le nom dune personne… recoit automatiquement la notification » | ✅ | P2 — trigger Zuweisung créée / version++ |
| PL-08 | « retour whatsapp… le einsatzleiter doit prüfen avant d accepter l update » | ✅ | P2 — file de validation retour WhatsApp (commit 57df920) |
| PL-09 | « nombre d heure que tel mitarbeiter a deja travaillr pour ne pas trop belasten » | 🔵 | agg_ma_stunden (P1 ✅) ; écran charge/ArbZG de l'Einsatzplaner à livrer (P5) |
| PL-10 | Bestätigung versionnée : changement heure/lieu → la coche saute | ✅ | P1 trigger `version++` + P2 tri-état versionné |
| PL-11 | vue « qui n'a pas répondu » + relance groupée en un clic | ✅ | P2 (commit 57df920) |

### Kraftstoff

| ID | Citation | Statut | Où |
|---|---|---|---|
| KS-01 | « menu dedier au anfrage du carburant… adresse de depard , ses umwegs avc Explications et tout ses endpunkt aller retour » | ✅ | P3 — Stepper 5 étapes, Umweg avec Grund obligatoire (src/modules/kraftstoff/components/KraftstoffAnfrage.jsx) |
| KS-02 | « quand il accepte le anfrage cela doit update completement le tableau… les kosten doivent s actualiser » | 🟡 | Auswertung dynamique ✅ (commit 1ca5275) ; Leitstand accepter/refuser en chantier (KraftstoffLeitstand.jsx, LeitstandAnfragen.jsx — non commités) |
| KS-03 | « 2 sorte de voiture ( Auto ou Bus)… consommation… programmable » (17.07 : Auto ET Bus) | ✅ | P3 — verbrauch Auto + Bus einstellbar (1ca5275 ; app_config + par véhicule) |
| KS-04 | « le tableau de carburant n est plus statique mais se dynamise et update en temps reel » | 🟡 | Auswertung ✅ ; rafraîchissement temps réel du Leitstand avec la fin de P3 |
| KS-05 | « acces au plannung… seulement lire » → 17.07 : « PLAN DER WOCHE (LESEN) ne doit etre que le recapitulatif des mitarbeiter mit auto » | ✅ | P3 — 1ca5275 + src/lib/roles.js (plan lecture seule, colonne mit Auto) |
| KS-06 | « meme son concept doit etre repenser completement a zero » | 🟡 | P3 — Leitstand complet en chantier (Anfragen / Belege / Bericht) |
| KS-07 | « besonderheits… d un cote les cout relatifs au chantier et un cote… besonderheiten » | ✅ | P3 — Anfrage hors Schicht avec Grund + volets Schichten / Besondere Fahrten (1ca5275) |
| KS-08 | « un bericht par jour par semaine et par mois » | 🟡 | LeitstandBericht.jsx en chantier (PeriodSwitch) |
| KS-09 | « le proffil doit s appeler Kraftstoff » | ✅ | src/lib/roles.js — « Fuhrpark & Kraftstoff » → « Kraftstoff » |
| KS-10 | « si la somme du beleg… est inferieur au trajet ..ajouter a son compte… defalquer a sa prochaine demande… si… freischalten » | 🟠 | Saldo + ma_konten + bewegungen ✅ (migrations P3, ea0f320) ; Freischaltung + défalcation dans le Leitstand en chantier |
| KS-11 | « chaque transaction doit avoir son tankbeleg » | 🟡 | Table tankbelege + statuts ✅ ; file Belege (LeitstandBelege.jsx) en chantier |
| KS-12 | « le montant proposer par le tableau et le montant freigegeben… überwacht par le geschäftfürung , le chef d equipe et le statistiquer » | 🟠 | Colonnes betrag_vorschlag/betrag_freigegeben ✅ (migration P3) ; UI Leitstand en chantier ; vues de surveillance GF/TL/Statistiker : P7 |
| KS-13 | OCR du Tankbeleg — « un Vorschlag validé par celui qui s'occupe des carburants » | ✅ | P3 — src/modules/kraftstoff/ocr.js, jamais auto-appliqué (ea0f320) |
| KS-14 | « recapitulatif de tout les mitarbeiter qui ont la voirture… filtrer par jour par semaine et par moi » | ✅ | P3 — MitAutoRecap.jsx (1ca5275) |
| KS-15 | « les umwegs… accepter… doivent modifier le tableau… startpunkt et endpunkt en fonction du anfrage… genehmig » | ✅ | P3 — Auswertung/Wochentabelle dynamique (1ca5275) |
| KS-16 | « dans son suivie [Materialwirtschaft]… par jour des kosten besonders du carburant » | ⚠ nuance | Voir §3-N1 — à corriger en P5 |
| KS-17 | « discuter en temps reel un tchat en tant reel » (MA ↔ gestionnaire, par transaction) | 🔵 | P3 — konversation_id prêt sur kraftstoff_transaktionen ; UI chat-transaction à livrer |
| KS-18 | Tankbeleg manquant : « rappels après délai, PAS de blocage » | 🟠 | erinnerungen ✅ (P2) ; branchement file Belege en chantier |
| KS-19 | Prévision carburant hebdo à partir du planning (bonus retenu) | 🔵 | P8 — kraftstoff_prognosen (§2.3) |

### Fuhrpark

| ID | Citation | Statut | Où |
|---|---|---|---|
| FP-01 | « nouveau profil Fuhrpark… observe le deplacement… specifier les voitures que les mitarbeiter utilise » | 🔵 | P5 — rôle dans l'enum ✅ (migration enums) ; fahrzeuge embryonnaire ✅ (P3) ; cockpit P5 |
| FP-02 | « un cockpit ou il cite tout les voitures… et il zuordnen chaque voiture a un mitarbeiter » | 🔵 | P5 — fahrzeug_zuordnungen (table ✅) |
| FP-03 | « suivre le tracer de chaque voiture… en fonction du einsatzplannung » | ⚠ **TROU** | Voir §2-T2 — vue « Fahrten je Fahrzeug » à ajouter en P5 |
| FP-04 | « gerer l etat , les pannes… documention des ereignis… le suivie de la tuv » | 🔵 | P5 — fahrzeug_ereignisse + tuev_bis (tables ✅), TÜV J-60/J-30 |
| FP-05 | « quand le mitarbeiter fait le anfrage de carburant il doit signaler sa voiture » | ✅ | P3 — fahrzeug_id dans le Stepper (ea0f320) |
| FP-06 | « depenses equivalentes aux voitures… kfz steueur , versicherungsteur » | 🔵 | Table fahrzeug_kosten ✅ (P3) ; saisie Verwaltung P5, remontée Statistiker P7 |

### Verwaltung (nom choisi par toi)

| ID | Citation | Statut | Où |
|---|---|---|---|
| VW-01 | « partie administrative de chaque mitarbeiter , schein ,prüfungsschein… medeziniste unterlagen » | 🔵 | P5 — dokument_typen + ma_dokumente ; lecture medizinisch auditée (DSGVO, gate P5) |
| VW-02 | « il gerera aussi la formation des mitarbeiter et mettra les ablaufdatum » | 🔵 | P5 — schulungen + ablauf_am |
| VW-03 | « un ablaufdatum dans un document… vorausetzung ne pourra pas etre planifiable..le systeme notifiera » | 🔵 | P5 — trigger `planbar=false` + notification Einsatzplaner |
| VW-04 | Alerte documents J-30/J-7 (amélioration retenue) | 🔵 | P5 — warnung_tage {30,7} |
| VW-05 | « suivie de urlaub qui est gerer depuis le profil administratif… se met dans le profil du mitarbeiter » | 🔵 | P5 — urlaub_konto (v1 a déjà Urlaub + Verfall 31.03 en ligne) |
| VW-06 | « il parlera des cout des formation , des psa kleidung , le verflegung par chantier.. des autos leasing » | ⚠ nuance | Voir §3-N2 — saisie chez Verwaltung (P5), consolidation Statistiker (P7) |

### Matériel

| ID | Citation | Statut | Où |
|---|---|---|---|
| MAT-01 | « tu as oublier le suivie du materiel… le materiel pour chaque schicht ainsi que les statut… conformement au fichier excel » | 🟠 | Tables ✅ (P1) ; écrans → ⚠ trou de phasage §2-T1, absorbé en P5 |
| MAT-02 | « le Einsatzleiter ecrit le material necessaire… et c est apres cela que le material management commence son travail » (17.07, « je le dis et je le répète ») | ⚠ **TROU** (phasage) | Amendement intégré au plan (§2.5, §3.2) ✅ mais aucune phase → P5 (§2-T1) |
| MAT-03 | « Bestand & radar doivent etre mieux programmer..le verlauf… par jour par moi et par semaine » | ⚠ **TROU** (phasage) | Décrit §4.3, non phasé → P5 (§2-T1) |
| MAT-04 | « le materielwirschaft peut modifier… que ce qui se refere au materiel… la regle… peut etre changer par l adminsitrateur , le geschäffuhrer ou le chef d equipe » | 🟠 | plan_spalten_rechte + trigger colonne par colonne ✅ (P1) ; écran Rechte-Matrix Admin à livrer |

### Leistungsnachweis & Rechnung

| ID | Citation | Statut | Où |
|---|---|---|---|
| LN-01 | « Chaque baustelle doit avoir un Rechnung… et un LN qui lui ai attribuer » | 🔵 | P4 |
| LN-02 | « nouveau bereich leistungsnachweis… a chaque schicht le Leistungsnachweis sera demander au Sakra » | 🔵 | P4 — trigger création LN `angefordert` à la planification d'un Sakra |
| LN-03 | « peut rejetter en ecrivant une note… le meme mitarbeter sera sommé de corriger et re-envoyer » | 🔵 | P4 — rejet motivé standardisé + escalade Teamleiter au 2ᵉ rejet |
| LN-04 | « c est lorsqu il accepte le LN… que le Ln se coche sur le dit chantier » | 🔵 | P4 |
| LN-05 | « bearbeiten a 100% tout les chantiers qui nont pas encore de LN.. tout les outils neccessaires » | 🔵 | P4 — file « ohne LN/RE » |
| LN-06 | « ecrire au sakra de ce chantier… acces au Anprechspartner… numero de tel ou son mail » | 🔵 | P4 — table ansprechpartner ✅ (P1) + ContactActions |
| LN-07 | « Le Rechnung sera detecter automatiquement dans le tableau de Ausgangsrechnung ..mais sera soumis a une approuvance de LN manager » | 🔵 | P4 — 1:1 auto en Vorschlag, multi/Storno en file manuelle (base kasten-redesign ✅ en v1) |
| LN-08 | « le LN peut etre juste mais mal zugeornen… le LN management doit pouvoir juste bien le zuordnen » | 🔵 | P4 — Re-Zuordnung |
| LN-09 | « communiquer avec tout les sakra… ( comme un groupe) la chefin , ladministrator , chef d equipe. est egalement presente » | 🔵 | P4/P6 — canal Sakras (konversation typ=sakra_kanal) |
| LN-10 | « les tankbeleg sont recu par le LN management… bearbeiten les fichier recu et pouvoir les löschen » | 🔵 | P6 — Speicher étendu + statuts dateien (neu→…→geloescht) |

### Chat & communication

| ID | Citation | Statut | Où |
|---|---|---|---|
| CH-01 | « le systeme de chat de toute l application doit etre repenser et optimiser..avec notification » | 🟠 | Notifications ✅ (P2) ; refonte chat complète (konversationen) : P6 |
| CH-02 | « choisir un schicht dans lequel il est planifier et ne tchatcher qu avec les gens de son schicht » | ✅ | Livré en avance sur le chat actuel (e2b72e3) ; version définitive à cycle de vie auto : P6 |
| CH-03 | « message groupe au gens de son schicht du jour..ou meme les ecrires en privée » (17.07) | ✅ | e2b72e3 — groupe du jour + privé vers une personne planifiée avec soi |
| CH-05 | « on doit pouvoir lancer les appel egalement dans l application..dansla mesure du possible » | ⚠ écart assumé | v2 = liens tel:/WhatsApp partout (ContactActions) ; WebRTC réévalué post-v2 (§3) |
| CH-06 | Chat par Schicht à cycle de vie automatique (créé à la planif, archivé à la clôture) | 🔵 | P6 — trigger sur zuweisungen |

### Notifications

| ID | Citation | Statut | Où |
|---|---|---|---|
| NT-01 | « les notifications doivent etre dynamique… ca doit proposer un handlung , (un rappel , ecrire au concerner etc » | ✅ | a54ef4f — registre typ→actions (src/modules/notifications) |
| NT-02 | « chaquenotification doit ouvrir la partie correspondante pour le bearbeitung du fall » | ✅ | 1ca5275 — deep-link vers l'écran de Bearbeitung + action proposée |
| NT-03 | « les notification qui concerne exclusivement un profil particulier ( tank , LN , lohn )ne doivent etre recu que par le profil » | ✅ | 4a23046 — routage strict (src/modules/notifications/logic.js + tests) |
| NT-04 | Une seule cloche avec priorités et accusés de lecture (retenu) | ✅ | 43c475f + push VAPID b2afb76 |

### Todos & direction

| ID | Citation | Statut | Où |
|---|---|---|---|
| TD-01 | « Chaque profil du dispo… un coin pour organiser ses taches… L application doit pouvoir lui meme lui proposer… visible par la chefin » | 🔵 | P5 — todos auto-générés depuis les anomalies |
| TD-02 | « ladministrator , le Geschäffuhrung , ou… le chef d equipe… leurs assigner de taches… apparaitre dans le todo list du profil » | 🔵 | P5 — todos zugewiesen_von |
| TD-03 | « fait une organisation de son travail , avec un calendrier… la chefin… recoit en reponse l organisation correspondante » | ⚠ **TROU** | Voir §2-T3 — calendrier + boucle de réponse, P5 |
| TD-04 | « le geschaffuhrung doit avoir tout les chiffres qui compte dans tout les abteilungs , le chef dequipe doit pouvoir planifier tout les profil » | 🔵 | P5/P7 — Zahlen-Cockpit GF, Team-Planung Teamleiter (§4.3) |
| TD-05 | Digest matinal Chefin/GF (bonus retenu) | 🔵 | P8 — cron 06:00 |

### Statistiker

| ID | Citation | Statut | Où |
|---|---|---|---|
| ST-01 | « le controlling ( tu vas changer u vs mettre statistiker..par exemple) » | 🟠 | Clé technique `statistiker` + enum v2 ✅ ; **le libellé affiché est encore « Controlling »** (src/lib/roles.js) — renommage visible avec la refonte du profil, P7 |
| ST-02 | « tout les kosten… remonter avec vorschlag du zuordnung et le [statistiker] prüfen et accepte… ou le refuse et zuordnen manuelement » | 🔵 | P7 — file Kosten-Zuordnung |
| ST-03 | « les kosten qui remontent des autres abteilung ( comme le carburants , steueurs , ausbildung , psa et kleidung , verpflegung , leasing auto etc)… il peut aussi les einstellen manuelement » | 🔵 | P7 — kosten_positionen (avec la correction de saisie §3-N2) |
| ST-04 | « tout les kosten( lohn egalement )… la rentabilite par chantier se calcul tout seul » | 🔵 | P7 — agg_kosten_baustelle + stats_voll |
| ST-05 | « si le chantier est deficitaire… l application doit pouvoir lui donner un ensemble de mesures et de chiffres » | 🔵 | P7 — décomposition, médianes par kunde/typ, leviers chiffrés (§4.4) |

### Lohn

| ID | Citation | Statut | Où |
|---|---|---|---|
| LO-01 | « le calcul des lohn se fait automatiquement..il doit pouvoir bien einstellen les conditions » | 🟠 | Moteur lohn extrait en lib/ + tests de caractérisation ✅ (P0) ; automatisation complète + config : P7 |
| LO-02 | « Exporter le verlauf du mitarbeiter pour le mois , le jour , ou la semaine… aux norme pour le steueur berater » | ⚠ nuance | Voir §3-N3 — jour/semaine ajoutés en P7 ; DATEV mensuel + PDF premium |
| LO-03 | « l option Geld doit etre enlever… remplacer par son netto arbeitstunden… on ne doit pas parler argent ni meme de son brutto » | ✅ | P3 — onglet Stunden sans aucun montant (ea0f320) |

### Présence & check-in

| ID | Citation | Statut | Où |
|---|---|---|---|
| PR-01 | « un bereich presence… signaler sa disponibilite , s il a schulung , s il a urlaub , s il est weg » | 🔵 | P5 — table presence (avec upload AU — datei_id) |
| PR-02 | « le programme l orsqu il n es pas disponible son nom reste en rouge… une petite documentation du falls se fait chez leeinsatzleiter » | 🔵 | P5 — trigger conflit → pendeln + planungs_faelle (visible Admin/GF/Teamleiter) |
| PR-03 | Check-in « je suis sur place » sans GPS (bonus retenu) | 🟠 | Table checkins ✅ (P1) ; bouton dashboard MA : P5 |

### Notation & Stellungnahme

| ID | Citation | Statut | Où |
|---|---|---|---|
| NO-01 | « chaque mitarbeiter doit pouvoir etre noté ..ressortir le chantier… stellungsnahme… le ou les mitarbeiter qui sont a l origine de la faute » | 🔵 | P5 — stellungnahmen + verursacher + zuverlaessigkeit |
| NO-02 | « quand il planifie un chantier ou il ya un stellungsnahme l app le lui rappel » | 🔵 | P5 — bandeau stellungnahme_aktiv à la planification |
| NO-03 | Note de fiabilité objective (taux de réponse, ponctualité LN/Belege) — bonus retenu | 🔵 | P8 — ma_bewertung_ereignisse |
| NO-04 | Note visible Dispo + direction, **pas** par le Mitarbeiter (décision actée) | 🔵 | P5 — matrice §3.3 + gate DSGVO (info des MA = action à toi, avant activation) |

### Général & transverse

| ID | Citation | Statut | Où |
|---|---|---|---|
| GE-01 | « tout les profils doivent avoir la vue du plannung general et les statistiques » | 🟠 | plan.select pour tous ✅ (RLS P1) ; stats **nivelées** volontairement (§3.4) — écart assumé, voir §3 |
| GE-02 | « chaque info importante… pro tag , pro semaine et pro moi » (+ par an) | 🟡 | PeriodSwitch appliqué au Kraftstoff ✅ ; généralisation à chaque module livré |
| GE-03 | « tout les export de l app doivent etre retravailler de facon tres premium » | 🟠 | PDF prestige v1 (paie, Einsatzplan, logo) ✅ en ligne ; gabarit unique v2 : P7 |
| GE-04 | « le site doit etre aussi professionel et aussi beau comme un site tres moderne » | 🟡 | Refonte « Atelier » v1 en ligne ✅ ; design system tokens v2 en continu |
| GE-05 | « le systeme doit s optimiser pour recevoir au moins 200 mitarbeiter » | 🟡 | P1 ✅ (broadcast debouncé, TanStack Query, agrégats par delta) ; test de charge en recette de chaque phase |
| GE-06 | « tout les tablaux et info du site de doivent pas etre statique mais supdate » | 🟡 | Principe §1.1 (RPC + event_log + triggers) — appliqué domaine par domaine |
| GE-07 | « un verlauf… pour savoir qui a fait quoi… accessible pr l administrateur , le geschaffuhrung et le chef d equipe » | 🟠 | event_log partitionné ✅ (P1) ; écran « Verlauf global » à livrer (P5) |
| GE-08 | « tout les anfrages doivent avoir un impact sur les donnes… celui qui bearbeiten… documente de quoi il sagit » | 🟠 | bearbeitung_notiz sur Anfragen/presence/sonstige ✅ (schéma) ; branché au fil des phases |
| GE-09 | Migration : « reprendre toutes les données existantes dans la v2 » | 🔵 | §6 — mapping complet clé par clé, aucune coupure sans rapport zéro écart **validé par toi** |
| GE-10 | Mode hors-ligne PWA (zones blanches ferroviaires) | 🟠 | Push + sw ✅ (P2) ; offline complet (outbox, Background Sync, iOS) : P8 |
| GE-11 | Baustellen-Postfach — tout le dossier d'un chantier au même endroit (bonus retenu) | 🔵 | P6 |
| GE-12 | Noms choisis : « Verwaltung », « Teamleiter » ; « pendel = en attente de décision » | ✅ | Enum rolle (migration enums) + plan §3.1 |

---

## 5. Engagement — pour que plus rien ne se perde

1. **Le Wortlaut fait foi.** `docs/ANFORDERUNGEN-WORTLAUT.md` est l'unique autorité. En cas de doute pendant l'implémentation, on relit TON texte — jamais un résumé, jamais le plan seul. Toute nouvelle dictée y est ajoutée mot pour mot **avant** d'être codée (comme le 17.07).
2. **Ce rapport est relu au début de chaque phase.** Avant d'ouvrir P4, P5, … : relecture des lignes du domaine concerné + des trous que la phase doit absorber (T1, T2, T3 → P5 ; N3 → P7).
3. **PLAN-V2.md est amendé avant d'implémenter** les corrections de ce rapport (règle du plan lui-même : « toute évolution passe par un amendement ») : P5 += module Matériel + vue Fahrten je Fahrzeug + calendrier/boucle todo + Kosten besonders chez Materialwirtschaft ; P5/P7 : saisie des coûts chez Verwaltung ; P7 : export Verlauf jour/semaine.
4. **La revue de fin de chaque phase re-trace ses exigences** clause par clause : chaque ligne du tableau ci-dessus est mise à jour, et une phase n'est déclarée finie que quand toutes ses lignes sont ✅ — « même la virgule ».
5. **Aucune simplification silencieuse.** Tout écart avec ton texte est écrit ici noir sur blanc avec le mot « écart » (aujourd'hui : appels tel: au lieu de WebRTC ; statistiques nivelées pour protéger les salaires) et te reste soumis — tu peux en refuser chacun.
6. **Rapport final avant tout déploiement** (ta consigne : ne déployer que quand tout est fini) : re-passage complet des 97 lignes ; aucune ligne non-✅ sans ta décision explicite.

---
*Sources de l'audit : docs/ANFORDERUNGEN-WORTLAUT.md (autorité) · PLAN-V2.md · branche `v2-socle` (commits 13b0abb → 1ca5275 + arbre de travail) · supabase/migrations/ · src/modules/ · src/lib/roles.js.*