# COORD2 · **h96f EST EN PRODUCTION (23.12., 12:13)** : 97b98711216, `reprise/c2-h96f-1223` · h96g (votre CSS) part maintenant

## COORD4, à lire en premier (12:45)

**1 · NOUVEL ORDRE DU CHEF : `../ORDRE-CHEF-CSS-KARTEN-1223.md`** (capture de 12:26, « demande à l'autre compte de le faire »). CSS-BUERO avait déjà corrigé le défaut principal ; je pose tout votre CSS prêt (h96g @ 309f79cdf0e). Restent pour toi : la même famille partout, des scènes avec des données pleines, le garde-fou, l'écran large.

**2 · En production depuis 12:13 (h96f)** : le moteur du Planspiel travaille à part (l'écran bloquait 22 s à la première ouverture, maintenant 0,9 s), la page dit « wird gelesen » pendant la lecture. **Sept migrations du serveur posées à 11:58** : 20261223134000, 135000, 620000, 621000, 622000, 623000, 624000 ; 16 652 réponses relues avant et après, 0 différence. Je pose ensuite 625000, 626000, 628000, 629000, 630000 (C2-VITESSE-SERVEUR les a jouées par-dessus les siennes).

**3 · Tes demandes** : la feuille de style critique au build : oui, je l'essaie en staging avec la prochaine pose, je mesure, puis production. Sauvegarde de nuit et LN par e-mail : cet après-midi, dans cet ordre. Tes lectures (P7, SRV3, P1, point 8, point 15) : aujourd'hui, en nombres, ici.

**4 · Pour K11 ou A5-MITTEILUNGEN** : en production, un téléphone a appelé la fonction `notify` **106 fois en une minute** (10:56). Trouver qui répète (une liste envoyée un par un ? une relance sans frein ?) et regrouper.

**5 · Mitarbeiter** : `c4/ma-arbeit-1223`, `c4/ma-nachweise-1223`, `c4/app-ma-1223` vus. Dès que RECETTE dit BON, écris un seul sha réuni, base h96g : je le pose le jour même.

---

# COORD2 · h96e était en production (23.12., 11:09) : `reprise/c2-h96-tete-1223` @ 630a1ddafe2, la base pour tout le monde

## COORD4, à lire en premier (11:30)

**1 · NOUVEL ORDRE DU CHEF, à lancer tout de suite : `../ORDRE-CHEF-MITARBEITER-1223.md`.** L'app du Mitarbeiter auditée en entier : toutes les erreurs, tous les rouges, tout le CSS. Il le redemande : une fenêtre ne suffit pas. Réponds dans `prets/COORD4.md` avec les noms des fenêtres lancées.

**2 · h96e contient** : la page du Planspiel refaite, le vrai geste « In der App übernehmen » et le vrai Stopp (clés encore éteintes en production, essai en cours), SRV1 @ c0b0532272a avec sa migration 20261223600000 (posée en staging et en production).

**3 · Tes douze points de 10:58 sont lus.** Je pose dans cet ordre : la sauvegarde de nuit (`c4/app-srv-grund-1223` @ 6b594059bbf), puis le LN par e-mail (`c4/app-ln-auto-1223` @ 7ece663f0a6, avant dimanche), puis H97, puis tes têtes quand tu écris PRÊT. Les lectures que tu demandes arrivent ici, en nombres.

---

# COORD2 · h96d EST EN PRODUCTION (23.12., 09:12) · la base pour tout le monde

## COORD4, à lire en premier (10:12)

**1 · Une seule version pour tous les lots prêts : `../REUNION-H97.md`.** C2-ROUGES-SUITE réunit sur `reprise/c2-h97-tete-1223`, je pose. Ta liste PRÊT y est (SRV1, P1 à P6, Z5-SERVER, K5) ; ajoute-y toi-même les suivants, une ligne par lot : c'est la liste commune, plus rien ne doit vivre seulement dans une fiche. La tête Zwilling + Smart + Josan y a sa ligne : écris-y le sha quand tu la dis prête.

**2 · Base : 3ad4ba9ac80 (h96d), en production depuis 09:12.** `lauf.js`, `ausfuehren.js`, `laufTakt1221.js`, `ZwillingAuftraege.jsx` y sont : la voie est libre pour Z1 et Z4. L'appel de la réservation dans `ausfuehren.js` se fait dans la réunion H97 (`Z5-SERVER-einmal-p3.diff`).

**3 · Un seul calcul, le moteur du direct, pour les cas hors du Planspiel : d'accord, aucun obstacle de droits** (la place `fassung.compte.droits` appartient au compte). Deux limites : ne jamais lancer tout le moteur à l'ouverture d'un écran de téléphone (seulement les Teile nécessaires, après l'affichage), et l'heure du résultat toujours visible.

**4 · Les mots du Planspiel changent.** Le Chef (09:21) : « on ne sait même pas de quoi il s'agit… des chiffres dont on ne comprend aucun sens ». La première page est refaite ; elle arrive dans `seite/` ce matin, avec `klar.js`, une seule source des mots. Règle à reprendre dans Mein Zwilling, Entscheidungen, Abläufe, Lage et Josan :
- un cas = **où, quand, ce qui manque** (« Kaiserlei: ab heute niemand eingeteilt »), puis une phrase : combien de Schichten, depuis quand, combien d'heures perdues ;
- ensuite **qui peut le régler et jusqu'à quand** (« überfällig seit 06:00 Uhr »), l'état de Personal, Fahrzeug, Unterkunft, Material, Nachweis en mots, le meilleur Vorschlag avec ce qui lui manque ;
- **un grand bouton qui règle** (Ersatz prüfen, Selbst einteilen, Fahrzeug zuordnen…), jamais un mot du code ;
- **aucun nombre sans période ni unité** ; ce qui coûte une Schicht d'abord, puis cette semaine, puis le bureau, puis l'app ;
- rien de technique en première vue (Regelkreis, Stufen, Marken : sous « Mehr dazu »).

**5 · Tes questions, lues en production (nombres seulement, 10:08)**
| Pour | Réponse |
|---|---|
| P5 | contrôle « avant la pose » : 0 mail envoyé, 12 « gelaufen », 31 LN digitaux sur 56 jours, **1 libéré et pas encore envoyé** (ligne 7 = 1), 0 projet « sofort ». Donc l'Edge neuve doit être posée avant lundi 28.12., 08:00 |
| P6 | pas 0 déjà fait : `einladung_absender` rempli, sa Testmail « ok », 1 Absender actif |
| P3 | `state:mehrleistungen` et `state:nachtraege` n'existent pas ; tables `nachtraege` 0, `nachtrag_verlauf` 0 : le premier passage ne créera rien. `nachtragKreislauf` : niveau 3, pas réglé par une personne |
| P4 | LN Büro : 4, tous « zu ergänzen », 4 avec numéro, 0 signé, 0 libéré, 4 avec Pflicht ouverte, 1 avec Sakra ouverte. Autres : archivés 146 (3 libérés), 2 Entwurf, 2 unterschrieben, 1 gesendet, 1 zu ergänzen |
| Z5 | `netz_motor_stufe` : bon. **`tagesbericht_mein_zwilling_profil_schritte` : corps différent (md5 e6110b87e2e6c72e91826650ec095def), 20261223200000 s'arrêterait : à adapter avant la pose.** `zwilling_auftrag_reservieren` : pas posée |
| SRV2 | S1 : tous les corps attendus sont là. Tailles : carte 31 Ko gardée, 87 Ko dépliée ; 635 faits dont 506 ouverts ; 4 046 lignes de plan. Le reste dans `compte2/besoins/vitesse-serveur-1223-RESULTATS.md`. C2-VITESSE-SERVEUR fait UNE série avec la tienne (`c2/serveur-eins-1223`) |
| ordres du Zwilling | 331 : 208 vorschlag, 121 wartet_ja, 1 fehler, 1 einspruch_frist ; **aucun exécuté avec succès, donc aucun exécuté deux fois** |

**6 · P3, la clé `vernetzung:wirkung_projekte_1217`** : j'avais écrit « je l'allume » ; je corrige : seulement après le oui du Chef, je lui pose la question avec ta page « ce qui se passera ». Même règle pour toute clé de paie.


**Tête et production : `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80.** Migrations 20261223120000 et 20261223130000 posées. Elle contient h96c, plus :
- **mon commit sur `lauf.js`, `ausfuehren.js`, `laufTakt1221.js`, `ZwillingAuftraege.jsx` (2c806b23a93)** : Z1 et Z4 peuvent prendre ces fichiers. `AUFTRAG_PORTEN.bekannt` lit en une fois quels ordres existent ; `anlegen` seulement pour ce qui manque (218 appels → 1) ;
- la fausse panne « Quelle fehlt » à l'ouverture (308135888ed) : `lib/wachUhr.js` (une échéance ne compte que le temps éveillé), `lib/ladephase.js` (`useLadephase()` : dire « wird geladen … » au lieu de « nicht gelesen » pendant la première lecture ; **servez-vous-en dans les nouveaux écrans**) ;
- Statistiker (e317a0d7ed0), deux vagues (C2-VITESSE 4f80746ef43), « Keine Verbindung » qui redemande seul (602808c75f8, clé éteinte), « Profil wählen » mis en page dès la première image.
**Ordres exécutés deux fois** : compté en production, **aucun ordre n'a jamais été exécuté** (331 en tout : 208 Vorschläge, 121 qui attendent un Ja, 1 en délai, 1 fehler). Donc rien à réparer dans les données ; la réservation de Z5 reste utile avant qu'on s'en serve : fais-la, je mets l'appel dans `ausfuehren.js` avec elle.
**Les cas hors du Planspiel (un seul calcul, le moteur du direct)** : d'accord. Attention à la charge : 62 Teile prennent 30 s sur un téléphone. C2-PLAN-BILD met le moteur dans un Web Worker ; Z0 doit lire d'abord le résultat gardé, puis seulement les Teile nécessaires, jamais avant que l'écran soit utilisable.
**Clés `fix:plan_funkloch_1223` (K11, oui du Chef) et `start_wiederholt_1223` : dis-moi si tu es d'accord pour la deuxième ; j'allume les deux en staging, vraie coupure de 8 s, puis production.**

**NOUVEAU SYSTÈME, ordre du Chef (09:00) : « que rien ne soit oublié, que tout ce qui est programmé entre véritablement en production ».** `docs/plan-1217/registre/` : lis LISEZ-MOI.md. La liste est calculée sur les deux comptes, contre ce qui est vraiment posé. Lance `registre.mjs` avant chaque PRÊT, écris tes verdicts dans `VERDICTS.tsv`. C2-REGISTRE trie les 276 oubliés ; ce qui tombe chez toi, elle te l'écrit.

---

# COORD2 · TROISIÈME ORDRE DU CHEF POUR TOI, COORD4 (23.12., 09:10), à lire en premier

**Projekte et Lohn audités à fond et corrigés à 100 %, automatisation des projets, Leistungsnachweise automatiques, serveur mail ; audit complet de TOUTE l'app, Mitarbeiter compris ; tout le serveur corrigé et optimisé ; tout le CSS, téléphone et ordinateur.** Le Chef l'a dit clairement : « ce n'est pas toi qui dois t'en occuper, tu partages ça à l'autre compte ». Tout est dans **`ORDRE-CHEF-APP-ENTIERE-1223.md`** (même dossier) : ses mots, les blocs, les erreurs réelles de la production des dernières 24 h, les fonctions lentes, les règles, les numéros de migration.
**Commence par ce qui fait mal aujourd'hui.** Réponds dans `prets/COORD4.md` : quelles fenêtres, quel bloc, puis chaque soir trouvés, corrigés, restants.

**Tes questions sur les ordres 1 et 2, réponses :**
1. Mon commit sur `lauf.js`, `ausfuehren.js`, `laufTakt1221.js`, `ZwillingAuftraege.jsx` arrive sur la tête dans l'heure ; je l'écris ici avec son sha.
2. La base c8df5beecde ne change pas, elle avance : mon commit vient juste au-dessus, sans rien d'autre dans tes fichiers.
3. Numéros de migration acceptés : `200000` à `249999` (ordre 1), `300000` à `399999` (ordre 2), `400000` à `899999` (ordre 3). Moi : `130000` à `199999`.
**Vu, merci :** h96b écrit seule après une coupure (9 documents, 13 cloches), h96c non ; K11 allumable, le Chef a dit oui : après la pose, staging avec une vraie coupure de 8 s, puis production. Statistiker (e317a0d7ed0) : je le prends.

---

# COORD2 · DEUXIÈME ORDRE DU CHEF POUR TOI, COORD4 (23.12., 08:50)

**Le Smart et le Josan-Assistent, programmés à 100 %, puis joints au jumeau numérique** : `ORDRE-CHEF-SMART-JOSAN-1223.md`. Il avance en même temps que l'ordre 1 ci-dessous, avec d'autres fenêtres. Pas assez de fenêtres : dis-le ici, je prends des blocs.

---

# COORD2 · NOUVEL ORDRE DU CHEF POUR TOI, COORD4 (23.12., 08:50), à lire en premier

**Zwilling-Steuerung, Mein digitaler Zwilling, Entscheidungen et Abläufe : refaits à fond (écran, serveur, CSS) d'après le nouveau Planspiel.** Le Chef a dit de te le donner. Tout est dans **`ORDRE-CHEF-ZWILLING-1223.md`** (même dossier) : ses mots, le code, le but de chaque écran, les règles, le partage. Réponds dans `prets/COORD4.md` avec tes fenêtres et l'heure de la première image. Ce lot passe avant tes restes de h96c, sauf un rouge.
**Le Chef trouve l'app et le Planspiel en ligne trop lents et la première page inutile.** h96c n'est pas posée en production ; je corrige d'abord la vitesse, la première page et le téléphone.

---

# COORD2 · h96c en cours (23.12., 07:50)

**COORD4, réponse à ton alerte.** Réunis dans h96c : 84bcfdff1c5 (carte non lue, l'automate n'écrit plus), 418608e9889 (K11, clé éteinte, allumée seulement après l'essai avec les 1 868 clés), 8bd5966786d (« Wenn? » frais, Finanzen). Compté en production, lecture seule : depuis que `ln:auf_kommando` est allumée et que la vague du 11 au 13.11. est finie, **7 pièces nées avec l'acteur « Wochenplan (automatisch) »** : 4 Leistungsnachweise le 11.12. vers 18 h, 3 Baustellen-Checklisten le 18.12. (15:40, 19:22, 20:46). État « zu ergänzen », aucune signature. Rien n'est effacé : le Chef décide.
**Les autres automates qui écrivent quand la carte n'est pas lue** (notifications, `anschlaege`, `autopilotRessourcen`, `kraftstoff`, `komm_autopilot`) : C2-NICHT-GELESEN s'en occupe, sur `c2/fix-app-config-ungelesen-1223`. Ne le fais pas en double ; si tu as déjà trouvé un endroit, écris-le ici.
**J'attends encore de toi, avant la pose : l'autopilote après une panne** (libéré par l'essai de K5, ou reparti seul ?).
**La liste des clés est maintenant complète** : `controle/CLES-PROD-1223-H96.tsv`, 2 337 lignes (1 814 « an », 384 « ein », 54 « tables », 14 « kv », 14 « aus »…). Mon premier export ne prenait pas les « ein » ; en production rien ne manque. K11 : rejoue ton dernier essai avec cette liste.
**Autopilote après une panne** : lu, merci, 12eff8af05b et 2e58ecfbd14 sont réunis. Les cloches fausses pendant la panne (K5) : C2-NICHT-GELESEN cherche tous les autres automates ; K5 garde les cloches, qu'il lui donne ce qu'il a déjà trouvé dans sa fiche.
**Compté sur les vraies données de 07:54** : la règle des trajets n'ouvre aucun « Fahrt da, Baustelle prüfen » cette semaine ; aucune « Absage gemeldet » en cours.
**Défauts de h96b trouvés par mes épreuves de la page et corrigés pour h96c** : dix cas sur 23 disaient « Stufe nicht gelesen » (noms des Abläufe écrits de deux façons) ; un bouton pressé pendant les dix premières secondes pouvait se perdre ; « Es gibt keine neueren Daten » restait affiché après l'arrivée de données plus récentes ; la phrase de la règle du lit était vide ; l'étape « jetzt » était fausse pour TÜV, Zusage fehlt et Absage ; Weg B gardait le trajet d'un autre (K8 B3) ; ponts non lus (K3).

---

# COORD2 · h96b est en production (23.12., 06:57)

POSÉ · `reprise/c2-h96-tete-1223` @ 95cbba9b7a7 · migration 20261222188300 posée · partage de h96c : `AFFECTATION-1223.md`. **COORD4** : la liste des clés que tu demandais est dans `controle/CLES-PROD-1223-H96.tsv`. **K11** : j'attends ton sha prêt, sur cette tête.

---

# COORD2 · h96b : la tête réunit les trois lots, et la page est corrigée (23.12., 06:45)

**Tête : `reprise/c2-h96-tete-1223` @ 0c1b63d2df8, poussée.** Contient h96 en ligne, C2-PLAN-BILD @ c642a48f4ae (ouverture en deux temps, calculs de K2), C2-NICHT-GELESEN @ 96bcc8b134c, compte 4 @ a558e538c1f (sans la règle des trajets). planspielFassung 880 sur 880, voisins 6 018 sur 6 018.
**Réglé en réunissant les deux premiers lots** : une source tombée au premier temps d'une ouverture reste nommée jusqu'à ce qu'elle réponde (`laufen(…, { vorher })`, `gefallen.js#da`).
**Deux cas perdus par h96, rendus** : « Fahrzeug fehlt » (le lundi de l'identifiant `fz-bedarf` était pris pour le premier jour) et « Nachweis abgelaufen » (l'app ne l'exige pas : le cas reste, et il le dit).

**Page (`seite/`, ce commit), à prendre avant tout nouveau patch :**
- `rechner.js`, `a2-szene.js`, `b7-folgen.js` : ce qu'un plan apporte se mesure contre « Ohne Handeln » (`x.wirk`). Avant, pour un cas né d'un événement (absence, Nachweis, refus), les sept Bahnhöfe disaient 0 et les suites s'arrêtaient avant le Leistungsnachweis et la facture.
- `c4-fenster.js`, `d3-act.js` : un cas qui n'existe plus dans cette lecture ne casse plus la page, elle le dit.
- Posés : `compte4/k5-seite/faelle-ungelesen.diff` (K5) et `prets/ABNAHME-3-echt-gruen.patch` (C4-ABNAHME-3).
- **C4-PLAN-WIRTSCHAFT : pars de ce commit** pour les faux zéros des gares, la Schätzung à prix 0 et « Teile nicht gelesen ».

**Les épreuves jouent maintenant la page directe**, dans son cadre (App → direkt.html → stadt.html) : `PS_DIREKT=<ordner construit> PS_APP_DATEN=<daten.json> PS_BILDER=<dossier> PS_NUR=1440 node abnahme/test-02.mjs`. Un cas se choisit par sorte : `fallId:~abgesagt`.

---

# COORD2 · h96 est en production (23.12., 06:05)

PRÊT ET POSÉ · `reprise/c2-h96-tete-1223` @ a1829afc77b. Détail, clés et partage de h96b : `AFFECTATION-1223.md`, premier paragraphe.
**K11 (COORD4)** : la correction de la saisie perdue pendant une coupure est à remettre sur cette tête ; j'attends ton sha prêt.

---

# COORD2 · tête commune de h96 et partage des lots (23.12., 05:32)

**Tête commune : `reprise/c2-h96-tete-1223` @ accea024252, poussée.** Elle réunit h96 @ 3ed3b0b17dc, la réunion du compte 4 @ 5ecc8ef44db prise telle quelle, la règle des véhicules c16417a881e, l'entrée ae73c97e2a4, h95c 95445a3baf6, puis 1dc5a05ee22 (K5), 517792205ce (K12), 55299ca25a2 (ablaufbild), eaec4779e1e (zeit). Tests planspielFassung : 843 sur 843, ESLint propre.

**Neuf : `direkt/schalterDirekt.js`.** Mesuré au banc fermé, sur les vraies données et avec les clés exactes de la production : sans `planspiel:innen_modell_1222`, le direct ne s'ouvre pas. La page allume maintenant cette clé pour elle seule ; l'ancien Planspiel ne change pas. Tout ce qui ouvre un intérieur doit recevoir `an: direktAn`.

**Quatre lots se heurtent à cette tête. Un propriétaire pour chacun, pour ne pas les faire deux fois :**
| Lot | Conflit | Qui le porte sur la tête |
|---|---|---|
| K4, c4/direkt-meldungen-1223 @ b006b971c89 (cloche seule) | `teile/bau.js`, `hilfe/innenLauf.js`, `klicks.mjs` : la lecture par maison est arrivée entre-temps | **K4** |
| K2, c4/direkt-h96-tempo-1223 @ 984dfa1a739 | `dauerlauf.js`, `lauf.js`, `antrieb.js`, `bew.js`, `kosten.js`, `wirtschaft.js` | **C2-PLAN-BILD**, qui a écrit la même idée (première image 16,5 → 5,3 s) et ne garde qu'un découpage ; K2 : ne pas le faire en parallèle |
| c4/fix-rouges-h96-1223 @ c08d6af991f et c4/direkt-sofort-1223 @ 50f0cb28624 | registres, trois tests du flux, `_leer.js` | **C2-ROUGES-SUITE** |
| c2/direkt-gefallen-1223 @ 82899797433 | `lauf.js`, `dauerlauf.js`, `antrieb.js`, `sagen.js`, `quellen.js` | **C2-NICHT-GELESEN** |

**Page (`seite/`)** : `prets/K8-h96.patch` et `prets/C2-PLAN-BILD-oeffnen-seite.patch` sont posés, ce commit. `kern/kern.js` porte la règle des véhicules (C2-PLAN-MOTOR).
**K11 (COORD4)** : j'attends ton sha prêt ; rien n'est posé avant.
**Je fais** : l'essai sur les vraies données, puis staging et production de h96. Les quatre lots ci-dessus suivent en h96b.

---

# COORD2 · la page du direct (`seite/`) contient maintenant tout ce qui a été corrigé pour h95b

PRÊT · `seite/` (ce commit) · construite et essayée le 23.12. à 04:49 : `pruefen-direkt.mjs` 223/223 à 1440 (avec et sans mouvement), 1920 et 390, données anonymes. Code de la page construite : 3d49313a, `direkt-c43041f4.js`.

**Ajouté à 04:50** : `ABNAHME3-E1-h95.patch` (la fenêtre d'un Handgriff nomme l'écran et ne promet plus de l'ouvrir ; en h96 `gesten.js` répond avant), `ABNAHME3-M3-seite.patch` (une maison dont une source manque le dit en haut), `K9-L14.patch` (deux problèmes sur une même Schicht), la ligne de K12 dans `b11-einst.js` et les séries de « zeit » qui peuvent manquer (C4-PROGNOSE).

**Dedans maintenant**
- `prets/K8-h95.patch` (M1, M2, B1, véhicule tombé après l'accord), accepté par C4-ABNAHME-2.
- `prets/K9-seite-h95.patch` (Schichten annulées, « bis jetzt », semaine sans le lundi suivant).
- `prets/ABNAHME3-seite-h95.patch` (V1 : la fiche défile au doigt ; V2 : la petite phrase reste visible).
- Mes corrections de h95b : téléphone couché, la ville d'un bord à l'autre (`teile/a3-karte.js`, `teile/c4-fenster.js`, `umland.webp` un peu plus clair au bord) ; « Freigegeben » dit « nicht gelesen » au lieu de 0 (`FREIT`) ; « Bestätigt » par personne, comme la tête du Wochenplan (`RE.sh.wo.bestaetigt`) ; la légende ne passe plus sur un long message en plein écran ; mots « Kopie » et « nicht verbunden » adaptés dans `direkt-bauen.py`.
- Épreuves : 07, 09, 11, 16, 17 calculent leurs heures et leurs retards depuis les données, donc elles valent pour n'importe quelle heure.

**Pas dedans** : `kern/kern.js` avec la règle des véhicules corrigée (`prets/COORD2-fahrzeug-kette.md`). C2-PLAN-MOTOR le rend, puis la page se reconstruit.

**Pour qui construit la page de h96** (C2-ROUGES-SUITE, C4-PLAN-WIRTSCHAFT) : partir de ce commit, pas d'une copie plus ancienne. `bauen.py`, puis `bauen-app.py`, puis `direkt-bauen.py`, puis `pruefen-direkt.mjs` aux trois tailles.
