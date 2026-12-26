# ABDECKUNG · chaque exigence, sa place, son état

Agent CONTENU · 24.12.2026 · écrit par script (`outils/contenu/abdeckung.mjs`) à partir de B-ANFORDERUNGEN.md et A-ENTWURF.md : aucune ligne ne peut manquer. Rien n'est jugé fini ici : seul le Chef juge.

**372 exigences** : construit ici 35 · existe, monté dans la plateforme 57 · existe, dans son module 95 · existe, clé éteinte 38 · en partie 43 · pas encore 11 · règle 70 · pas vérifié ce soir 23.
**70 éléments de l'ébauche** : construit ici 15 · existe, monté dans la plateforme 32 · existe, dans son module 3 · existe, clé éteinte 2 · en partie 4 · règle 8 · pas vérifié ce soir 6.

Comment lire « état » :
- **construit ici** : fait ce soir, derrière la clé `josan:wily_plattform_1224` (éteinte). Une autre clé écrite à côté est celle de la pièce montée : éteinte elle aussi en production, la zone n'existe pas sans elle.
- **existe, monté dans la plateforme** : la pièce d'hier (surtout la conversation, `AssistentFrage`), atteinte depuis la barre.
- **existe, dans son module** : allumé ailleurs dans l'app, pas redessiné ce soir. « Existe » vient de B-ANFORDERUNGEN.md (lecture des documents) ; je ne l'ai revu à l'écran que là où une image le montre.
- **règle** : pas un écran ; dit si elle est tenue ici.

## W — Wily (84)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| W-01 | L'assistant s'appelle Wily partout où on lit ou entend son nom : écrans, bulles, boutons, menu (le mot seul, ni la … | toute la plateforme | en partie · l'écran neuf dit « Wily » partout ; les anciens mots ailleurs dans l'app : lot WILY-1224 |
| W-02 | L'app, l'entreprise et le logo restent Josan ; ne changent pas : « Josan GmbH », « Josan-Bahnbetrieb », « Josan … | toute la plateforme | règle · tenue ici |
| W-03 | Écrit « Wily » (un seul l), dit « Willi » | toute la plateforme | règle · tenue ici |
| W-04 | Voix d'homme, naturelle, en allemand, la même partout ; jamais une voix de femme, même en repli silencieux ; dans les … | Wily › Unterhaltung | **existe, clé éteinte** · josan:wily_stimme_1224 |
| W-05 | On appelle l'assistant par son nom | Wily › Unterhaltung | pas vérifié ce soir |
| W-06 | Parler : un micro, la phrase dite s'écrit, puis part | le champ : Start, Smart, Unterhaltung | existe, monté dans la plateforme · le micro de l'app ; le moteur sur l'appareil : josan:stimme_geraet_1224, éteinte |
| W-07 | Réponse parlée ; quand Wily pose lui-même une question, le micro se rouvre seul | Wily › Unterhaltung | en partie · la réponse parlée est celle d'AssistentFrage, inchangée |
| W-08 | Écrire : un champ de question, toujours au même endroit | le champ : Start, Smart, Unterhaltung | existe, monté dans la plateforme · un seul champ, celui d'AssistentFrage ; le texte reste quand l'onglet change |
| W-09 | Bouton fixe de l'assistant : en bas à droite au bureau, dans la barre du bas au téléphone ; une pastille = le nombre … | bande et bouton de Wily sur chaque module | existe, dans son module · inchangé ; le tiroir redessiné (fein-modulwily) : pas construit |
| W-10 | Phrases proposées à toucher au lieu d'écrire (les plus utiles pour ce profil, sur cet écran) | dans le champ et sous lui (« Fragen ») | existe, monté dans la plateforme |
| W-11 | Écran « Was kann ich dich fragen? » : toutes les phrases par domaine, à toucher, marquées « Frage » ou « Auftrag » ; … | sous la page, sur Start et Unterhaltung : « Was kann ich dich fragen? » | existe, monté dans la plateforme |
| W-12 | « Verstanden als » : ce que Wily a compris, en pastilles que l'on corrige d'un toucher | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-13 | Conversation : une correction change l'ordre qui attend ; plusieurs ordres dans une phrase = une carte chacun ; un … | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-14 | Question de retour quand il manque une donnée, au lieu d'un refus | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-15 | Réponse en lignes, pas en bloc : chaque ligne est une chose, avec ce qui presse, qui est dran, le prochain pas et la … | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-16 | Chaque ligne a son geste : le bouton de la ligne fait faire le travail à Wily ; « öffnen » reste dans la feuille | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-17 | D'où vient ce chiffre | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-18 | Pourquoi cette alerte est là et comment elle part (83 sortes d'alertes) | Wily › Unterhaltung | pas vérifié ce soir |
| W-19 | Quatre cas, jamais un faux 0 : (1) source pas chargée → Wily la charge lui-même, sans excuse ; (2) lue et vide → « … | Wily › Unterhaltung | existe, monté dans la plateforme · et partout dans Start et Smart : « Nicht gelesen: … », jamais 0 |
| W-20 | Ouvre l'écran quand la réponse est un écran (30 phrases sur 255) | Wily › Unterhaltung | existe, monté dans la plateforme · et partout dans Start et Smart : « Nicht gelesen: … », jamais 0 |
| W-21 | Vite : la réponse arrive tout de suite ; mesuré par profil | Wily › Unterhaltung | pas vérifié ce soir · mesures d'hier ; pas refaites ce soir |
| W-22 | Ce qu'il comprend : 507 phrases libres — 413 répondent, 29 disent ce que l'app ne tient pas, 20 disent qui peut voir, … | Wily › Unterhaltung | pas vérifié ce soir · mesures d'hier ; pas refaites ce soir |
| W-23 | Carte d'ordre avant toute écriture : ce que Wily va faire, pour qui, quand, avec l'aperçu de l'exécution | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-24 | Un « Ja » exécute ; rien ne s'écrit sans lui | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-25 | États de la carte : pas possible ainsi ; en cours de vérification (pas de « Ja » pendant) ; il manque une donnée | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-26 | La carte montre les suites avant le « Ja » (Urlaub : jours, compte avant/après, Schichten touchées, qui manque déjà) | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-27 | Compte rendu exact : jamais « erledigt » avant la réponse du serveur ; jamais un « Erledigt » qui résume ; si une … | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-28 | « Rückgängig » après l'exécution ; un geste sans retour le dit avant ; un retour partiel dit ce qui reste | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-29 | Mots d'arrêt pour les gestes lourds : il faut taper le mot | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-30 | Livre des ordres : reçu, en cours, attend un oui, fait, échoué avec sa raison, « unklar » | Wily › Aufträge | en partie · les ordres de cet appareil ; le livre entier vient avec la porte de S2 (train 34) |
| W-31 | Trace : chaque geste porte le nom de la personne et « über den Assistenten » ; jamais un droit de plus que le profil | Wily › Aufträge | existe, monté dans la plateforme |
| W-32 | Continuer là où l'on s'était arrêté | Wily › Unterhaltung | en partie |
| W-33 | Hors de son profil : Wily dit que cela ne lui appartient pas et propose de demander | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-34 | Le serveur vérifie le droit avant un « Ja » | serveur | **pas encore** · décidé, hors de ce lot |
| W-35 | Planung | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-36 | Personen & Verwaltung | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-37 | Leistungsnachweise | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-38 | Lohn | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-39 | Material | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-40 | Fuhrpark | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-41 | Kraftstoff | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-42 | Unterkunft | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-43 | Fahrgemeinschaft | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-44 | Wirtschaft & Statistik | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-45 | Projekte & Aufträge | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-46 | Qualität & Audit | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-47 | Koordination & Aufgaben | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-48 | Kommunikation | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-49 | Dokumente & Datencenter | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-50 | System | Wily › Unterhaltung (et la liste « Fragen ») | existe, monté dans la plateforme |
| W-51 | Mitarbeiter (son app) | app du Mitarbeiter › Heute ; dans Team : lot 2 | existe, dans son module |
| W-52 | Urlaub & Personal | Wily › Unterhaltung | pas vérifié ce soir · posés par d'autres lots ; pas revus ce soir |
| W-53 | Fuhrpark · Kraftstoff · Material | Wily › Unterhaltung | pas vérifié ce soir · posés par d'autres lots ; pas revus ce soir |
| W-54 | Unterkunft · Fahrgemeinschaft | Wily › Unterhaltung | pas vérifié ce soir · posés par d'autres lots ; pas revus ce soir |
| W-55 | Lohn | Wily › Unterhaltung | pas vérifié ce soir · posés par d'autres lots ; pas revus ce soir |
| W-56 | Rechnungen · LV · Budget | Wily › Unterhaltung | pas vérifié ce soir · posés par d'autres lots ; pas revus ce soir |
| W-57 | Daueraufträge : un ordre qui revient à heure fixe ; il demande un oui à chaque fois ; liste de ceux qui courent ; on … | Wily › Aufträge | en partie · la liste se montre ; en poser un par une phrase : pas compris |
| W-58 | Erinnerungen : « dis-moi quand … » ; le serveur les tient | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-59 | Staffelstab (relais) : Wily demande à un autre service à ma place ; je vois chez qui c'est ; je vois ce qui est chez … | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-60 | Demander un remplaçant sans quitter la page : trois personnes, réponse Ja / Nein dans l'app du Mitarbeiter ; la … | Wochenplan | existe, dans son module |
| W-61 | Dix devoirs permanents de l'assistant (§4.3 du concept V5) : détaillés en S-89 à S-98 | voir S-89 à S-98 | en partie |
| W-62 | Gedächtnis : ce que j'ai demandé, ce qu'il a retenu ; une étoile garde une question ; on vide l'historique | barre de la plateforme : Verlauf, Favoriten | existe, monté dans la plateforme |
| W-63 | Wörterbuch : les mots de la maison ; l'Administrator seul en ajoute | sous la page, sur Start et Unterhaltung : « Wörterbuch der Firma » | existe, monté dans la plateforme |
| W-64 | KI an / aus | barre de la plateforme : « KI an » | existe, monté dans la plateforme |
| W-65 | Bilanz : ce que l'assistant a évité, s'il aide vraiment | hors de la plateforme | existe, dans son module |
| W-66 | Le matin et le soir : ma journée dite en quelques lignes ; le soir dès 16 h | Wily › Heute · Cockpit › Lage | existe, monté dans la plateforme |
| W-67 | Toute une journée à la voix (26 étapes) | Wily › Unterhaltung | **existe, clé éteinte** · josan:wily_stimme_1224, josan:stimme_geraet_1224 |
| W-68 | Dossier de décision par Wily | Wily › Unterhaltung | en partie |
| W-69 | Tout sur une chose (Verbunden par Wily) | Wily › Unterhaltung | en partie |
| W-70 | Remettre à plus tard | Wily › Heute | existe, monté dans la plateforme |
| W-71 | Parler à la ville (T1) : Wily dit les heures en danger du jour demandé, puis une carte courte par Schicht (la cause, … | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:stadt_sprechen_1224 |
| W-72 | Une seule barre dans la ville pour chercher et pour demander (touche « / ») | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| W-73 | De Wily à la ville : la réponse ouvre le cas dans la ville, comme un essai | Wily › Unterhaltung → ville | existe, monté dans la plateforme |
| W-74 | De la ville à Wily : la question part avec le cas ouvert ; la réponse s'affiche dans la ville | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| W-75 | Wily sur chaque module : il connaît l'écran ouvert (Wochenplan, Urlaub, Fuhrpark, Lohn, Unterkunft …) et y joue le « … | bande et bouton de Wily sur chaque module | en partie |
| W-76 | Les questions du Zwilling, par Wily | Wily › Unterhaltung | existe, monté dans la plateforme |
| W-77 | Un but en une phrase → trois plans (T4), puis le choix par un mot | Wily › Smart : « Ein Ziel, drei Pläne » | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 ; la porte est construite ici |
| W-78 | Sur le Wochenplan : pourquoi A et pas B, distances, préférences, vérifier la semaine | Wochenplan | existe, dans son module |
| W-79 | Paie fermée : jamais le montant d'une personne ; le mois se ferme toujours par un humain | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |
| W-80 | Santé fermée : jamais « KRANK » (motif caché → « ABWESEND ») ; une pièce médicale sans droit ne se nomme pas | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |
| W-81 | Sujets protégés (5) : Wily dit que c'est protégé, sans détail ; jamais le mot « zulässig » | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |
| W-82 | Urgence d'abord | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |
| W-83 | Lexoffice : Wily n'y envoie jamais rien | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |
| W-84 | Aucune décision automatique sur une personne | toute la plateforme | règle · tenue : la plateforme n'ajoute ni droit ni écriture ; rien vers Lexoffice |

## S — Smart (98)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| S-01 | Prévoir avant de réagir : chaque domaine dit ce qui va manquer, avant que cela manque | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-02 | Une solution, pas seulement un problème : un manque vient avec ses issues classées et le geste pour les prendre | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-03 | Expliquer : une proposition sans « Warum » n'est pas une proposition | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-04 | L'humain décide, l'app se souvient : accepté, refusé ou reporté avec motif, tracé ; un refus n'est pas répété sans … | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-05 | Rien n'est inventé : ce qui n'est pas mesuré se dit ; une prévision porte son horizon et son incertitude | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-06 | Garde-fous : tout est explicable et tracé ; l'humain accepte, refuse, corrige à tout moment ; aucune décision … | Wily › Smart | règle · tenue ici : une solution, sa raison, « Geprüft », « Noch zu klären », un humain dit « Ja » |
| S-07 | Une seule forme de proposition partout : `{ regel, was, warum, horizont, loesungen, kette, sicherheit, herkunft }`, … | Wily › Smart (teile/Vorschlag, BlickKarte) | en partie · une seule forme dans la plateforme ; les autres écrans gardent la leur |
| S-08 | La bande « … denkt mit » : une à trois phrases, chacune marquée de sa dimension ; le silence quand il n'y a rien ; … | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-09 | Trois gestes sur chaque phrase | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-10 | La bande dit le plus pressant et mène à la Lage | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-11 | Gestes de la bande sans quitter la page : demander une pièce, une confirmation, un accord | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-12 | La « Lage » de chaque profil, dans cet ordre : 1 le Kompass (mes tâches : responsable, échéance, condition de … | Cockpit › Lage | existe, dans son module |
| S-13 | Les sept comptes vivants de la Lage, chacun avec son lien ; un compte non lu se dit | Cockpit › Lage | existe, dans son module |
| S-14 | La Lage est l'écran d'arrivée (réponse 1 du propriétaire) | Wily › Start | **construit ici** · remplacé par l'ordre du 24.12. : « Start » est la page d'arrivée (clé josan:wily_startseite_1224) |
| S-15 | « Verbunden » : toute personne, Baustelle, Schicht, LN, véhicule, document, mois, Auftrag, dossier ouvre un volet qui … | volet « Verbunden » | existe, dans son module |
| S-16 | Verbunden d'une personne : ses Schichten, ses pièces et échéances, ses LN ouverts, son véhicule, son logement, sa … | volet « Verbunden » | existe, dans son module |
| S-17 | Verbunden d'une Baustelle : Auftrag et Machbarkeit, Schichten, personnes, matériel sorti et dû, logements, trajets, … | volet « Verbunden » | existe, dans son module |
| S-18 | Verbunden d'une Schicht, d'un LN, d'un véhicule, d'un mois, d'un dossier (tableau complet dans la source) | volet « Verbunden » | existe, dans son module |
| S-19 | La marque et les sept mots : chaque phrase, chaque proposition, chaque ligne du Kompass porte le même petit signe et … | bande et bouton de Wily sur chaque module, Cockpit › Lage | existe, dans son module |
| S-20 | Groupe « SMART » du menu : Lage, Josan-Assistent (→ Wily), Entscheidungen, Audit-Probe | menu | règle · aucune entrée neuve |
| S-21 | 1 Zwilling : un seul modèle vivant de la maison ; il simule | Cockpit › Lage, Digitaler Zwilling (porte dans la barre) | en partie |
| S-22 | 2 Vorschau : les horizons (heute, Woche, Monat, trimestre) ; Frühwarnung ; Bedarfsprognose | Cockpit › Lage, Digitaler Zwilling (porte dans la barre) | en partie |
| S-23 | 3 Assistent : la voix des six autres | Wily | existe, monté dans la plateforme |
| S-24 | 4 Erfahrung : la mémoire d'expérience ; leçons écrites par Teamleiter, QM, LN-Management | Wily › Smart : « Das habe ich gelernt » | **existe, clé éteinte** · zwilling:ein_gedaechtnis_1224 ; écrire une leçon : pas ici |
| S-25 | 5 Kompass : la file unique de chaque rôle ; condition de clôture, report, refus | Wily › Heute · Cockpit › Lage | existe, monté dans la plateforme |
| S-26 | 6 Ketten : la chaîne complète sur un « oui » ; cinq chaînes : absence, nouveau chantier, fin de chantier, entrée … | hors de la plateforme | en partie |
| S-27 | 7 Radar : Audit-Probe ; score par chantier ; boucle fermée | hors de la plateforme | en partie |
| S-28 | Aucune dimension n'est un cul-de-sac | toute la plateforme | règle · chaque nombre et chaque ligne ouvre ce qu'il compte |
| S-29 | 8 Echtzeit-Lage | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-30 | 9 Wissen | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-31 | 10 Sprach-Brücke | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-32 | 11 Kunden-Radar | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-33 | 12 Fürsorge | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-34 | 13 Finanz-Kompass | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-35 | 14 Resilienz | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-36 | 15 Datenhygiene | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-37 | 16 Vernetzung | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-38 | 17 Nachhaltigkeit | Cockpit › Lage (« Alle 17 ») | pas vérifié ce soir · les dix dimensions ajoutées : pas revues ce soir, pas de place à elles dans la plateforme |
| S-39 | Situation du jour | Wily › Start · Wily › Heute | **construit ici** · la phrase et le nombre de la liste commune |
| S-40 | Par urgence | Wily › Start · Wily › Heute | **construit ici** · la phrase et le nombre de la liste commune |
| S-41 | Dimension dans la bande | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-42 | Le plus pressant | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-43 | Solution complète (pas une alerte) | Wily › Smart (carte de nuit) · Start (ligne de Smart) | **construit ici** · planung:bester_plan_vor_senden_1224 |
| S-44 | Suite avant un geste | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| S-45 | Meilleur plan | Wily › Smart (carte de nuit) | **construit ici** · planung:bester_plan_vor_senden_1224 |
| S-46 | La nuit | Wily › Smart (« Falls morgen jemand ausfällt ») | **construit ici** · zwilling:nacht_probe_1224 |
| S-47 | Compte rendu de ce qui s'est fait seul | Wily › Smart (« Heute allein erledigt ») | **construit ici** · zwilling:autopilot_bericht_1224 |
| S-48 | Raison d'un candidat | Wochenplan | en partie |
| S-49 | Réparation groupée par cause et par responsable | Wochenplan | en partie |
| S-50 | « Zu tun » groupé | Wochenplan | en partie |
| S-51 | Ce qui n'a pas pu se remplir, avec sa cause | Wochenplan | en partie |
| S-52 | Ce qui reste à organiser dans le plan | Wochenplan | en partie |
| S-53 | Ce qui bloque la clôture | Lohn & Gehalt | en partie |
| S-54 | Alerte précoce | Lohn & Gehalt | en partie |
| S-55 | Expérience | Wily › Smart : « Das habe ich gelernt » | **existe, clé éteinte** · zwilling:ein_gedaechtnis_1224 |
| S-56 | Exécution partielle, mot pour mot | Wily › Unterhaltung | existe, monté dans la plateforme |
| S-57 | Ignorance dite | toute la plateforme | **construit ici** · « Nicht gelesen: … » |
| S-58 | Avant « Plan senden » : une carte calme juste au-dessus du bouton, seulement quand la semaine a des heures ouvertes : … | Wochenplan | **existe, clé éteinte** · planung:bester_plan_vor_senden_1224 |
| S-59 | « Ansehen » : une ligne par personne et par jour avec sa case (un pas se décoche) ; puis ce qui reste à régler, une … | Wily › Smart (la liste sous la carte, la feuille « Übernehmen ») | **construit ici** · planung:bester_plan_vor_senden_1224 ; aussi dans le Wochenplan |
| S-60 | « Übernehmen » ouvre la feuille existante (Ja, Rückgängig), puis on envoie | Wily › Smart (la liste sous la carte, la feuille « Übernehmen ») | **construit ici** · planung:bester_plan_vor_senden_1224 ; aussi dans le Wochenplan |
| S-61 | Rien de mieux : la carte le dit | Wily › Smart | **construit ici** · « Dein Plan ist der beste, der heute geht. » |
| S-62 | Schichten sans personne ni Funktion : comptées à part, jamais « der beste Plan » à côté d'elles | Wily › Smart (la liste sous la carte, la feuille « Übernehmen ») | **construit ici** · planung:bester_plan_vor_senden_1224 ; aussi dans le Wochenplan |
| S-63 | Sept stratégies d'ordre des propositions, changées pour la semaine, tracées | Wochenplan | existe, dans son module |
| S-64 | Chaque chiffre a un responsable, un geste et un ordre : les cinq bandeaux deviennent des phrases de métier (ordre des … | Wochenplan | existe, dans son module |
| S-65 | La simulation est un mode nommé « Zwilling » : bandeau visible tant qu'elle est active, date de fin, ses cinq … | Wochenplan | existe, dans son module |
| S-66 | La matrice des distances a sa maison (onglet Einstellungen) : paires calculées et manquantes par cause, saisie sur la … | Wochenplan | existe, dans son module |
| S-67 | Planifier en une phrase ; le brouillon est marqué, avec la différence par jour et par chantier, la raison par ligne, … | Wochenplan | existe, dans son module |
| S-68 | Il prévient pendant qu'on pose un Kasten (Beifahrer du plan) : repos trop court, pièce qui expire, Doppelschicht, … | Wochenplan | existe, dans son module |
| S-69 | Comparer avant de décider : deux variantes côte à côte (coût de la semaine, kilomètres, nuits de logement, personnes … | Wochenplan | existe, dans son module |
| S-70 | Au téléphone : un tiroir depuis le bas, une proposition par carte, accepter d'un pouce, remplacer d'un glissement. Au … | Wochenplan | existe, dans son module |
| S-71 | Vérifier la semaine (Machbarkeit depuis le Wochenplan) : véhicule, trajet et lit jugés | Wochenplan | existe, dans son module |
| S-72 | Il parle le premier dans le Lohn : ce qui empêche de clore, en une phrase qui raccourcit à mesure que les points … | Lohn & Gehalt | en partie |
| S-73 | Douze anomalies en phrases, groupées par personne ou par cause, chacune avec son responsable, son geste et son ordre … | Lohn & Gehalt | en partie |
| S-74 | Les manques qui ne sont pas des anomalies | Lohn & Gehalt | en partie |
| S-75 | Il se demande (questions) | Lohn & Gehalt | en partie |
| S-76 | Il prépare sur ordre, la clôture reste un clic humain | Lohn & Gehalt | en partie |
| S-77 | Deux paies (bureau et terrain) jamais mélangées, jamais un taux moyenné | Lohn & Gehalt | en partie |
| S-78 | Chaque montant s'explique : Grundlohn, Zulagen, Zuschlag, heures et source, retenues, heure de lecture ; puis « Was … | Lohn & Gehalt | en partie |
| S-79 | Le dossier de décision a une page, la même d'où qu'on vienne (Kompass, bande, Verbunden, réponse de Wily) : … | dossier et chaîne, hors de la plateforme | en partie |
| S-80 | Le dossier est partagé : chaque service voit sa part et l'avancée des autres ; trois tâches ne naissent plus d'un … | dossier et chaîne, hors de la plateforme | en partie |
| S-81 | Le dossier se ferme sur un fait, jamais sur un clic | dossier et chaîne, hors de la plateforme | en partie |
| S-82 | Une chaîne complète sur un « oui » (Handlungskette) : ses étapes se voient avant le oui ; chaque étape passe sa porte … | dossier et chaîne, hors de la plateforme | en partie |
| S-83 | Herkunft : tout nombre s'interroge — le calcul, les sources, l'heure de lecture, les trois états, puis « Was wäre, … | Wily › Unterhaltung · chaque nombre de l'app | existe, monté dans la plateforme |
| S-84 | Machbarkeit d'un Auftrag : capacité, personnes qualifiées, repos, matériel, logements, marge (selon droit), risque ; … | Projekte | existe, dans son module |
| S-85 | Audit-Probe : l'app contrôle un chantier comme un auditeur et nomme ce qu'il trouverait ; score et trous ; le paquet … | Audit-Probe | existe, dans son module |
| S-86 | Boucle fermée : chaque proposition est suivie jusqu'à son résultat (acceptée : a-t-elle évité le problème ? refusée : … | hors de la plateforme | existe, dans son module |
| S-87 | Quatre yeux : qui a signalé ne vérifie pas lui-même | hors de la plateforme | existe, dans son module |
| S-88 | Ce qui a été décidé, et ce qu'il en est sorti | hors de la plateforme | existe, dans son module |
| S-89 | Lire le matin et dire par quoi commencer | Wily › Start · Wily › Heute | **construit ici** |
| S-90 | Parler le premier dans l'écran quand une dimension a quelque chose à dire | bande et bouton de Wily sur chaque module | existe, dans son module |
| S-91 | Relancer ce qui attend depuis un jour | cloche | existe, dans son module |
| S-92 | Veiller sur ce qu'on lui a confié | Wily › Aufträge | existe, monté dans la plateforme |
| S-93 | Tenir le livre des ordres sans rien perdre | Wily › Aufträge | existe, monté dans la plateforme |
| S-94 | Relayer au profil compétent ce qui dépasse le droit | Wily › Unterhaltung | existe, monté dans la plateforme |
| S-95 | Rendre compte le soir | Wily › Heute | existe, monté dans la plateforme |
| S-96 | Expliquer chaque chiffre qu'on lui montre | Wily › Unterhaltung | existe, monté dans la plateforme |
| S-97 | Se souvenir des refus motivés, ne pas insister sans fait nouveau | Cockpit › Lage | existe, dans son module |
| S-98 | Dire ce qu'il n'a pas lu | toute la plateforme | **construit ici** |

## Z — Zwilling (90)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| Z-01 | Dans chaque écran : Wochenplan, Urlaub, Fuhrpark, Lohn, Unterkunft montrent ce que le Zwilling a calculé ; la ville … | bande et bouton de Wily sur chaque module ; suites sous les gestes | en partie · zwilling:folgen_vor_geste_1224 |
| Z-02 | Avant toi : la nuit il simule demain et la semaine | Wily › Smart | **existe, clé éteinte** · zwilling:nacht_probe_1224, zwilling:nacht_woche_1224 |
| Z-03 | Des solutions complètes, pas des alertes | Wily › Smart · Start | **construit ici** |
| Z-04 | Un seul « Ja » règle toute la chaîne (plan, message, véhicule, lit, matériel, LN) ; un seul « Rückgängig » | Wily › Smart → feuille « Übernehmen » | en partie · la feuille de l'app : un « Ja », un « Rückgängig » ; lit et matériel : pas écrits |
| Z-05 | Un but, trois plans complets, un choix, il exécute | Wily › Smart : « Ein Ziel, drei Pläne » | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 |
| Z-06 | Sa liberté, domaine par domaine : il propose, il demande, ou il fait seul et rend compte ; le Chef seul la change ; … | Zwilling-Steuerung | existe, dans son module |
| Z-07 | Meilleur chaque semaine : prévu contre réel ; ce qu'il a appris se lit et se corrige | Wily › Smart : « Das habe ich gelernt » | **existe, clé éteinte** · zwilling:ein_gedaechtnis_1224 |
| Z-08 | Réussi quand : le matin, les problèmes du jour ont déjà leur solution ; un malade → solution complète tout de suite ; … | critère | pas vérifié ce soir |
| Z-09 | Un seul calcul, une seule liste, un seul chemin pour agir : Lage, « Mein digitaler Zwilling », bande, bouton, ville … | Wily › Start, Smart, Heute | **construit ici** · une seule liste et un seul calcul : prouvé au banc pour quatre profils (R-CONTENU.md) |
| Z-10 | Sous le bouton d'un geste, une ligne calme du Zwilling : ce que le geste provoque, la meilleure solution, un clic … | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| Z-11 | Trois gestes sur la ligne | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| Z-12 | « Ansehen » : les pas avec les noms, ce qui reste à régler, véhicule, lit, qui l'apprend, le coût pour qui voit les … | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| Z-13 | Les gestes couverts : Urlaub genehmigen · Krankmeldung · Schicht ändern · Schicht absagen · Fahrzeug tauschen / … | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| Z-14 | Ce qui existait déjà : un volet sous huit gestes ; « Was wäre wenn? » de la bande | huit gestes | existe, dans son module |
| Z-15 | Wily dit la même ligne | sous le bouton de chaque geste | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| Z-16 | Le matin, dans la Lage, sous « Bei dir » : une ligne dit combien de plans de rechange sont prêts pour demain, avec … | Wily › Smart et Lage | **construit ici** · zwilling:nacht_probe_1224 |
| Z-17 | La semaine : sous la phrase de demain, les six jours suivants ; « Ansehen » : un jour par ligne | Wily › Smart (« Die Tage danach ») | **construit ici** · zwilling:nacht_woche_1224 |
| Z-18 | Une absence accordée → la carte du plan B ; « Übernehmen » ouvre la feuille (Ja, Rückgängig) ; aucun message avant le … | Übernehmen, Ersatzplan | existe, dans son module |
| Z-19 | Un véhicule qui tombe : plan de rechange du véhicule | Übernehmen, Ersatzplan | existe, dans son module |
| Z-20 | Une maison qui part (Unterkunft) : plan de rechange | Wily › Smart | en partie · la nuit nomme la maison qui part (« Von Hand zu regeln ») ; pas de plan de rechange calculé |
| Z-21 | Le plan de la nuit est revérifié au moment d'agir | Übernehmen, Ersatzplan | existe, dans son module |
| Z-22 | Une vraie nuit sur le serveur (aujourd'hui la « nuit » tourne dans le navigateur de qui ouvre l'app) | serveur | **pas encore** |
| Z-23 | Donner un but en une phrase à Wily ou sur la page (chantier, équipe, semaine) | Wily › Smart : « Ein Ziel, drei Pläne » | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 ; la porte et la page sont montées ici |
| Z-24 | Trois plans complets et différents A / B / C sur une page calme : personnes, Nachweise, repos, véhicule, lit, … | Wily › Smart : « Ein Ziel, drei Pläne » | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 ; la porte et la page sont montées ici |
| Z-25 | Un choix, un « Ja », un « Rückgängig » : le « Ja » pose un Kasten dans le plan de la semaine, le « Rückgängig » … | Wily › Smart : « Ein Ziel, drei Pläne » | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 ; la porte et la page sont montées ici |
| Z-26 | Écran « Ziel suchen » : sous chaque variante, ce que le moteur juge avec cette équipe | Ziel suchen | **existe, clé éteinte** · zwilling:ziel_mittel_suche_1224, zwilling:ziel_mittel_stunden_1224 |
| Z-27 | Trois états d'une heure visée | Ziel suchen | existe, dans son module |
| Z-28 | Carte « Neue Baustelle » : à partir de quand une équipe entière peut partir ; plus ou moins de personnes, plus tôt, … | Ziel suchen | **existe, clé éteinte** · zwilling:neue_baustelle_termin_1224 |
| Z-29 | Strategie : comparer des options (dont « Langzeitmiete »), avec la raison quand rien ne bouge | Zwilling-Steuerung | **existe, clé éteinte** · voir B-ANFORDERUNGEN |
| Z-30 | Carte calme de l'onglet « Vergleich » : trois mots en haut, tout le reste derrière un seul lien | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-31 | Cinq niveaux de liberté, réglés domaine par domaine | Zwilling-Steuerung | existe, dans son module |
| Z-32 | Écran « Zwilling-Steuerung » : l'état en une phrase, un arrêt général, les trois Bereiche les plus utiles en haut … | Zwilling-Steuerung | existe, dans son module |
| Z-33 | La phrase d'un Bereich : ce qu'il fait seul, ce qu'il demande, ce qu'il propose | Zwilling-Steuerung | existe, dans son module |
| Z-34 | Cinq réponses fixes pour chaque Bereich : quoi, pour qui, depuis quand, quand il agit, ce qui arrive si on l'arrête | Zwilling-Steuerung | existe, dans son module |
| Z-35 | Régler un Bereich, avec retour | Zwilling-Steuerung | existe, dans son module |
| Z-36 | Ce qui attend un « Ja » se voit d'un clic et s'ouvre au bon endroit | Zwilling-Steuerung | existe, dans son module |
| Z-37 | Niveau 4 « Allein » : annoncé, délai d'Einspruch, fait, rendu compte, « Rückgängig » ; vaut aussi pour « Ersatz über … | Zwilling-Steuerung | en partie |
| Z-38 | Le compte rendu commun : ce que le Zwilling a fait seul aujourd'hui, ce qui est annoncé, repris, raté | Wily › Smart et Lage | **construit ici** · zwilling:autopilot_bericht_1224 |
| Z-39 | Qui règle : le Chef seul change un niveau ; le niveau ne change jamais tout seul | Zwilling-Steuerung | existe, dans son module |
| Z-40 | L'argent ne part jamais seul | Zwilling-Steuerung | existe, dans son module |
| Z-41 | Là où il n'a pas encore le droit d'agir : il montre ce qu'il ferait | Zwilling-Steuerung | existe, dans son module |
| Z-42 | Quand une Frist passe | Zwilling-Steuerung | existe, dans son module |
| Z-43 | Ce qui bloque : la cloche mène droit aux raisons | Zwilling-Steuerung | existe, dans son module |
| Z-44 | Paie : cinq réglages, au plus « Fragt dich » ; préparer seulement | Zwilling-Steuerung | existe, dans son module |
| Z-45 | Page « Das habe ich gelernt » : une seule mémoire (leçons de Smart, « Gelernt » et décisions de la ville, retours à … | Wily › Smart : « Das habe ich gelernt » | **construit ici** · zwilling:ein_gedaechtnis_1224 ; la page n'était montée nulle part, elle l'est ici |
| Z-46 | Prévu contre réel : ce que le « Ja » d'un plan avait prévu, comparé à la semaine relue, une phrase par plan | Wily › Smart : « Das habe ich gelernt » | **existe, clé éteinte** · zwilling:ein_gedaechtnis_1224 |
| Z-47 | La raison apprise se dit dans la proposition suivante | — | **pas encore** |
| Z-48 | Wily le dit ; onglet « Gelernt » de la ville | Wily › Unterhaltung ; ville › « Gelernt » | en partie |
| Z-49 | Un lien entre deux choses se dit dès deux semaines, avec le nombre de semaines | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-50 | Trois portes du module dans la bande du haut de l'app ; la ville ouverte cache cette rangée (plein écran ou non) ; « … | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-51 | Quatre modes, chacun avec son mot d'état | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-52 | Une ligne basse de neuf questions (40 px) : les neuf moteurs | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-53 | Trois distances : Blick (une phrase), Fokus (le cas), Tiefe (tout) ; rien n'est supprimé, tout est à deux clics au … | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-54 | Panneau de droite : une phrase, une barre à trois couleurs, le cas le plus pressant avec sa raison et un bouton … | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-55 | La fiche d'un cas : quoi, la conséquence en couleur, qui, quand, pourquoi, le meilleur geste, qui est dran, la source … | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-56 | La carte : noms au zoom (cinq lieux au plus, « + n ») ; un chiffre, une place ; la bulle du bas seulement pour du … | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-57 | Au bord droit : agrandir, couches, plein écran ; six couches | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-58 | Menu « Mehr » : ce qui sert rarement | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| Z-59 | Trouver, être prévenu, se faire montrer, voir avec les yeux d'un autre profil (17 profils) | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-60 | Le meilleur plan dans la ville : repris jusqu'au bout, puis défait | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-61 | « Was wäre, wenn … » dans la ville (mode Simulation) : un cas, et ce qui se passerait | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-62 | Simulation libre : un chantier tombe, un nouveau chantier A / B, puis le préparer en vrai | Digitaler Zwilling (porte dans la barre) | en partie |
| Z-63 | Vorschau dans la ville : ce qui vient, par horizon ; ce que je sais, ce qui me manque, ma proposition | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-64 | Verlauf : le passé rejoué (12 semaines), « depuis ta dernière visite » | Digitaler Zwilling (porte dans la barre) | en partie |
| Z-65 | Übung et crise jouée jusqu'à l'argent | Digitaler Zwilling (porte dans la barre) | en partie |
| Z-66 | États de la liaison | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-67 | Chaque profil voit sa part ; un geste hors de son menu n'est pas un bouton : la page dit qui le fait ; agir : Chef, … | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| Z-68 | Le Mitarbeiter n'a jamais la ville | app du Mitarbeiter | règle |
| Z-69 | Ce qu'un jumeau de plus haut niveau sait faire (liste du concept calme) : vivre (« Live »), quatre modes, comparer A … | Digitaler Zwilling (porte dans la barre) | en partie |
| Z-70 | La liste est la page : une ligne par chose, la toucher ouvre la feuille ; dans l'ordre : ce que mon jumeau fait pour … | Mein digitaler Zwilling | existe, dans son module |
| Z-71 | Dessous, une ligne fermée par partie, avec son nombre | Mein digitaler Zwilling | existe, dans son module |
| Z-72 | Sur une chose : qui décide ; déjà arrivé ? ; refaire | Mein digitaler Zwilling | existe, dans son module |
| Z-73 | Gestes en lot | Mein digitaler Zwilling | existe, dans son module |
| Z-74 | Un Bereich arrêté le dit ; la trace nomme la personne | Mein digitaler Zwilling | existe, dans son module |
| Z-75 | Chez le Mitarbeiter (sur « Heute », « Alles ansehen ») : ce qui l'attend, ce que le bureau fait pour lui, ses … | app du Mitarbeiter › Heute | existe, dans son module |
| Z-76 | Écran « Entscheidungen » : ce qui coûte une Schicht d'abord ; lignes de 48 px, le jour en tête ; carte ouverte : … | Wily › Smart (« Entscheidungen ») et l'écran « Entscheidungen » | **construit ici** · même nombre que l'écran |
| Z-77 | Cartes de décision du Cockpit | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-78 | Abläufe : ce qui court, ce qui pend, ce qui est en retard ; fiche d'un pas | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-79 | Mes objectifs | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-80 | Kette der Stunde : la même heure suivie de bout en bout | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-81 | Retour des Leistungsnachweise : en combien de jours un LN revient | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-82 | Ce que le Zwilling lit (15 sources : Wochenplan, Stammdaten, Qualifikationen, Mitarbeiter-Dokumente, Abwesenheiten, … | Entscheidungen, Abläufe, Zwilling-Steuerung | existe, dans son module |
| Z-83 | L'urgent du jour | Wily › Start (« Heute im Blick ») | **construit ici** |
| Z-84 | Les remplacements (Ersatz) | Wily › Smart · Cockpit › Lage | **construit ici** · zwilling:nacht_probe_1224 |
| Z-85 | La Vertretung d'un responsable | hors de la plateforme | pas vérifié ce soir |
| Z-86 | Les réparations du plan | Wily › Smart · Wochenplan | **construit ici** · planung:bester_plan_vor_senden_1224 |
| Z-87 | Fahrzeuge | leurs modules ; Start pour le profil du métier | existe, dans son module |
| Z-88 | Unterkunft | leurs modules ; Start pour le profil du métier | existe, dans son module |
| Z-89 | Material | leurs modules ; Start pour le profil du métier | existe, dans son module |
| Z-90 | Fahrgemeinschaft | leurs modules ; Start pour le profil du métier | existe, dans son module |

## P — Profils et droits (24)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| P-01 | Seize profils, tous servis par la plateforme : Mitarbeiter, Einsatzleitung, Teamleiter, Geschäftsführung, … | Wily › Start | **construit ici** · quinze profils de bureau, une même page ; le Mitarbeiter : Team (lot 2) |
| P-02 | Un seul assistant, seize postes : même Wily, mêmes pièces ; seuls le contenu et les droits changent | toute la plateforme | règle · tenue : mêmes pièces, contenu et droits du profil |
| P-03 | Les droits ne se touchent pas ; le droit du profil est jugé avant toute lecture ; jamais un droit de plus par Wily ; … | toute la plateforme | règle · tenue : aucun droit ajouté, chaque pièce garde sa clé et son droit |
| P-04 | Ce que je n'ai pas le droit de voir se dit, avec le profil qui sait, et un relais | Wily › Unterhaltung | existe, monté dans la plateforme |
| P-05 | Un geste hors du menu du profil n'est pas un bouton : la page dit qui le fait | toute la plateforme | règle · tenue : pas de droit, pas de bouton |
| P-06 | Chaque profil a sa première phrase (ce que la bande et la Lage disent d'abord), ses règles du Kompass, ses dimensions … | Wily › Start | **construit ici** · les cartes de chaque métier (daten/tag.js) |
| P-07 | Ouverture 1 : la cloche d'un papier médical, sans droit : seulement la phrase neutre | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-08 | Ouverture 3 : Administrator — « Rückgängig » d'un niveau du Zwilling | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-09 | Ouverture 4 : QM et Projektmanager — le Kontrollbogen d'une Baustelle | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-10 | Ouverture 5 : Einsatzleitung — voir ce qui a changé dans le plan | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-11 | Ouverture 6 : Verwaltung — documents du personnel manquants, historique d'une personne, changements de son domaine ; … | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-12 | Ouverture 7 : Projektmanager — ce qu'un Prüfer trouverait, pour ses projets seulement | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-13 | Ouverture 8 : Teamleiter — combien de décisions attendent la Geschäftsführung, et leur titre ; jamais le contenu de … | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-14 | Ouverture 9 : Statistiker — les prix du Mietmaterial | droits et serveur | **pas encore** · décidé, hors de ce lot |
| P-15 | Reste fermé : les Stundensätze pour l'Einsatzleitung ; la paie d'une personne ; le Verbandbuch ; le motif d'une … | toute la plateforme | règle |
| P-16 | Montants seulement pour qui a le droit (marge, paie) ; chez les autres la ligne existe sans le montant | toute la plateforme | règle |
| P-17 | Dans la ville : agir et répondre — Geschäftsführung, Administrator, Einsatzleitung ; régler — Administrator ; stopper … | Digitaler Zwilling (porte dans la barre) | existe, dans son module |
| P-18 | Le Mitarbeiter : ses portes seulement (Bestätigung, Ist, Beleg, Antrag, Meldung) ; il ne voit ni les coûts ni les … | app du Mitarbeiter | existe, dans son module |
| P-19 | Le Statistiker lit seulement ; il a quand même sa Lage (horizons, sept comptes, livre des ordres) | Wily › Start | **construit ici** · « … zum Mitlesen » |
| P-20 | Entscheidungen : Administrator, Geschäftsführung, QM ; Einsatzleitung avec sa clé ; Teamleiter : le nombre et les … | Wily › Smart (carte selon le droit) | **construit ici** |
| P-21 | Audit-Probe : Geschäftsführung, Teamleiter, QM, LN-Management, Projektmanager (+ Administrator) | Audit-Probe | existe, dans son module |
| P-22 | Chez la direction et l'Administrator, le Leitstand reste devant ; la carte « Dein Tag » est plus bas | Wily › Start | **construit ici** · avec la clé josan:wily_startseite_1224, tous arrivent sur « Start » |
| P-23 | « Deine Schritte nach Profil » ne revient jamais | toute la plateforme | règle |
| P-24 | Le « Vorarbeiter » (mot de la commande) n'est pas un profil de l'app : le mot n'existe dans le code que comme … | question ouverte au Chef | pas vérifié ce soir |

## T — Téléphone (26)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| T-01 | Deux téléphones : l'app du Mitarbeiter (360 × 780, processeur lent, 4G, coupures) et les profils du bureau au … | les deux | existe, dans son module |
| T-02 | Mitarbeiter : Wily, Smart et le Zwilling vivent dans « Team », sans écran de plus | app du Mitarbeiter › Team (lot 2) | **existe, clé éteinte** · team:wily_faden_1224 |
| T-03 | La barre du bas du Mitarbeiter ne change pas | app du Mitarbeiter | règle |
| T-04 | « Team » aujourd'hui (c'est là que Wily doit entrer) : deux vues en tête ; la carte du jour ; cinq Meldungen en deux … | app du Mitarbeiter › Team | existe, dans son module |
| T-05 | « Für dich » : ce qui attend ma réponse | app du Mitarbeiter › Team | existe, dans son module |
| T-06 | Ce que Wily répond au Mitarbeiter : sa Schicht, son équipe, son trajet, son logement ; ce qu'il fait lui-même et où | app du Mitarbeiter › Heute ; dans Team : lot 2 | existe, dans son module |
| T-07 | Ce que Wily ne fait pas pour lui, et qui le fait | app du Mitarbeiter › Heute ; dans Team : lot 2 | existe, dans son module |
| T-08 | Ses ordres, avec carte et « Ja » (W-51) | app du Mitarbeiter › Heute ; dans Team : lot 2 | existe, dans son module |
| T-09 | La carte de réponse de Wily au téléphone : qui parle et quand, un haut-parleur, ce qu'il a compris en pastilles, la … | app du Mitarbeiter › Heute ; dans Team : lot 2 | existe, dans son module |
| T-10 | Le micro au téléphone : il dit qu'il se prépare, puis qu'il écoute, seulement quand il écoute ; l'accord dit que la … | le micro | **existe, clé éteinte** · josan:stimme_geraet_1224 |
| T-11 | Le Zwilling chez le Mitarbeiter : son état pour la prochaine Schicht, ce qui l'attend, ce que le bureau fait pour lui … | app du Mitarbeiter | existe, dans son module |
| T-12 | Répondre à une demande du bureau | app du Mitarbeiter | existe, dans son module |
| T-13 | Le Mitarbeiter qui conduit l'équipe (Sakra — le « Vorarbeiter » de la commande ?) : les heures de son équipe, son … | app du Mitarbeiter | en partie |
| T-14 | Le Teamleiter au téléphone (écran de l'assistant, 390) : il signale, Wily comprend et demande la donnée qui manque | Wily › Unterhaltung à 390 | existe, monté dans la plateforme |
| T-15 | Les profils du bureau au téléphone : le tiroir de Wily — tête, « ce que Wily voit ici », trois phrases avec leur … | tiroir de Wily au téléphone (bureau) | existe, dans son module |
| T-16 | La ville au téléphone : la ville en haut (≥ 45 %), une feuille à trois hauteurs (la phrase, le cas, tout), une seule … | Digitaler Zwilling (porte dans la barre) | **existe, clé éteinte** · zwilling:ruhe_1224 |
| T-17 | Les suites avant un geste, au téléphone : « Ansehen » s'ouvre en feuille par-dessus l'écran ; deux boutons côte à côte | gestes | **existe, clé éteinte** · zwilling:folgen_vor_geste_1224 |
| T-18 | La proposition avant « Plan senden », au téléphone : visible sans défiler | Wochenplan | **existe, clé éteinte** · planung:bester_plan_vor_senden_1224 |
| T-19 | « Ein Ziel, drei Pläne » au téléphone : les trois plans l'un sous l'autre ; nom à gauche, Ruhe à droite ; pas de … | Wily › Smart à 390 | **existe, clé éteinte** · zwilling:ziel_drei_plaene_1224 |
| T-20 | La nuit au téléphone : la ligne de demain ouverte et la feuille « Ersatzplan für … » | Wily › Smart à 390 · Lage | **existe, clé éteinte** · zwilling:nacht_probe_1224 |
| T-21 | Règles du téléphone : une colonne ; l'en-tête colle ; les actions au pouce, en bas ; cibles ≥ 44 px ; aucun … | Start et Smart à 390 | règle · images à 390 ; pas de défilement de côté (mesuré) |
| T-22 | Sans réseau : l'état se dit ; le texte tapé revient ; Heute, Plan, Stunden, Team s'ouvrent | app du Mitarbeiter | en partie · ma:entwurf_bleibt_1224 |
| T-23 | D'où vient ce chiffre, au téléphone : appui long ; « Warum? » toujours sous la ligne, au même bord | app | existe, dans son module |
| T-24 | Les notifications (feuille) : par période ; une Schicht se confirme ou se refuse sur la carte | app | existe, dans son module |
| T-25 | Clair et sombre ; le sombre du Mitarbeiter s'allume par le Profil | la plateforme, clair et sombre | **construit ici** |
| T-26 | Non prouvé partout : un vrai téléphone, Safari, la voix réelle | — | pas vérifié ce soir · aucun vrai téléphone ce soir |

## D — Aspect et langue (50)

| Nr. | Exigence | Où elle vit | État |
|---|---|---|---|
| D-01 | Voulu (24.12., ~19:10) : « ne repren pas forcement mon ebauhe ..ce que tu fait dois etre infiniment plus beau et … | la plateforme | règle · l'aspect : ASPECT et MAQUETTE ; seul le Chef juge |
| D-02 | Voulu (03.11.2026) : « Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. … | la plateforme | règle · l'aspect : ASPECT et MAQUETTE ; seul le Chef juge |
| D-03 | Voulu (29.09.2026, clause 228) : tout doit être « mobile responsive, bien dessiné, raffiné, plus beau, plus premium, … | la plateforme | règle · l'aspect : ASPECT et MAQUETTE ; seul le Chef juge |
| D-04 | Voulu (24.12., 14:32) : montrer toutes les capacités sans encombrer ; « très intuitif » ; s'orienter sans effort | la plateforme | règle · l'aspect : ASPECT et MAQUETTE ; seul le Chef juge |
| D-05 | Aimé : le modèle du Chef pour la ville — « marine profond, une bordure fine, beaucoup d'air » | la plateforme (stil/) | règle · aspect : ASPECT |
| D-06 | Aimé / accepté : la palette de la maison (nuit bleue + or), notée « validée par Proprietaire le 05.11.2026 » ; les … | la plateforme (stil/) | règle · aspect : ASPECT |
| D-07 | Montré par lui (l'ébauche, 10 planches vues) : un accueil calme (un salut, une seule question, trois cartes du jour), … | la plateforme (stil/) | règle · aspect : ASPECT |
| D-08 | Rejeté (29.09.2026) : le design et le rendu de ce qui avait été livré | la plateforme | règle · refus connus, à ne pas refaire |
| D-09 | Rejeté (23.12., 13:42) : « hotfix ça c'est trop moche, le css du planspiel doit être plus premium. Tous les menus … | la plateforme | règle · refus connus, à ne pas refaire |
| D-10 | Rejeté (24.12., 14:32) : « un peu très encombré », « pas encore vraiment premium », « trop d'informations en einmal » | la plateforme | règle · refus connus, à ne pas refaire |
| D-11 | Rejeté (24.12., 17:15) : le CSS de l'assistant, « c'est trop moche » | la plateforme | règle · refus connus, à ne pas refaire |
| D-12 | Rejeté : les blocs d'information pure (« Tous ces trucs d'information là, je n'en ai pas besoin. ») ; toute charge … | la plateforme | règle · refus connus, à ne pas refaire |
| D-13 | Rejeté : l'ancienne ville « riche » (neuf tuiles de chiffres, tous les noms, légende) ; la maquette de ville animée … | la plateforme | règle · refus connus, à ne pas refaire |
| D-14 | Rejeté (ordre 556, « JOSAN NIE OBEN ») : l'assistant et Smart ne mettent rien en haut de l'écran ; la bande est en … | la plateforme | règle · refus connus, à ne pas refaire |
| D-15 | Le calme d'abord | Start, Smart | règle · une proposition en grand, un seul bouton d'or |
| D-16 | Une action claire par écran | Start, Smart | règle · une proposition en grand, un seul bouton d'or |
| D-17 | La couleur de la maison : nuit bleue + or | la plateforme (stil/) | règle · aspect : ASPECT |
| D-18 | Un état se lit dans une pastille, jamais dans un bouton ; cinq statuts (ok, warn, gefahr, info, neutral) ; dans la … | la plateforme (stil/) | règle · aspect : ASPECT |
| D-19 | Contraste ≥ 4,5 partout, clair et sombre ; en sombre la hauteur se dit par la surface, en clair par l'ombre | la plateforme (stil/) | règle · aspect : ASPECT |
| D-20 | Hiérarchie par la typographie, pas par le gras | la plateforme (stil/) | règle · aspect : ASPECT |
| D-21 | Les nombres sont les héros | la plateforme (stil/) | règle · aspect : ASPECT |
| D-22 | Grille de 4 px ; l'espace sépare avant le trait | la plateforme (stil/) | règle · aspect : ASPECT |
| D-23 | Jamais une boîte dans une boîte | la plateforme (stil/) | règle · aspect : ASPECT |
| D-24 | Arrondis et ombres comptés | la plateforme (stil/) | règle · aspect : ASPECT |
| D-25 | Les pièces de la ville (à reprendre, pas à réinventer) | la plateforme (stil/) | règle · aspect : ASPECT |
| D-26 | Les quatre modes de la ville ont leur couleur | la plateforme (stil/) | règle · aspect : ASPECT |
| D-27 | Mouvement court et sobre | la plateforme (stil/) | règle · aspect : ASPECT |
| D-28 | La récompense est calme | la plateforme (stil/) | règle · aspect : ASPECT |
| D-29 | Le vide et l'inconnu se disent | Start, Smart | **construit ici** · pas lu, vide, refus : dits en une phrase |
| D-30 | Un refus s'explique | Start, Smart | **construit ici** · pas lu, vide, refus : dits en une phrase |
| D-31 | Le téléphone n'est pas une réduction | la plateforme (stil/) | règle · aspect : ASPECT |
| D-32 | Le bureau | la plateforme (stil/) | règle · aspect : ASPECT |
| D-33 | Les menus sont sacrés | la plateforme (stil/) | règle · aspect : ASPECT |
| D-34 | Technique d'un écran neuf | la plateforme (stil/) | règle · aspect : ASPECT |
| D-35 | Preuve | la plateforme (stil/) | règle · aspect : ASPECT |
| D-36 | Trois distances : Blick (une phrase) · Fokus (le cas et son geste) · Tiefe (tout le reste, replié) | la plateforme (stil/) | règle · aspect : ASPECT |
| D-37 | Budget d'un écran | la plateforme (stil/) | règle · aspect : ASPECT |
| D-38 | Un chiffre, une place ; rien n'est dit deux fois ; une seule heure de lecture par écran | Start, Smart | **construit ici** · un nombre, une place ; ce que l'app fait d'abord, ce qui reste en une ligne |
| D-39 | Le problème avant le lieu ; le lieu se coupe par « … » ; l'état toujours à droite | Start, Smart | **construit ici** · un nombre, une place ; ce que l'app fait d'abord, ce qui reste en une ligne |
| D-40 | Ce que l'app va faire d'abord, puis ce qui reste ouvert, une ligne chacun | Start, Smart | **construit ici** · un nombre, une place ; ce que l'app fait d'abord, ce qui reste en une ligne |
| D-41 | Les listes : au bureau entières ; au téléphone, cinq lignes ou plus défilent dans leur boîte ; le geste final colle … | la plateforme (stil/) | règle · aspect : ASPECT |
| D-42 | Ce qui a fait refuser un écran le 24.12. (à ne pas refaire) : deux cadres l'un dans l'autre ; onglets sur deux lignes … | la plateforme | règle · refus connus, à ne pas refaire |
| D-43 | Allemand court et simple ; on dit « du » ; une phrase = un fait + un geste | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-44 | Les libellés existants se reprennent mot pour mot (mêmes noms que le code) | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-45 | Pas de mots de machine : Netz, Motor, Regelkreis, Katalog, Kennung, Stellschraube, Server, Parameter (ni « V2 ») | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-46 | Le nom : « Wily » partout pour l'assistant ; « Josan » reste la maison | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-47 | Sept mots de Smart, traduits dans les six langues de l'app (de, fr, en, tr, pl, ro) | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-48 | Nombres et temps lisibles | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-49 | Jamais « validé » dans la maquette ni dans les notes ; « Probe » quand rien ne change ; « Entwurf » tant qu'il n'y a … | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |
| D-50 | Mots qui protègent : « ABWESEND » au lieu du motif ; « Pflichtnachweis fehlt » au lieu du nom d'un examen ; jamais « … | tous mes textes | règle · phrases de l'app reprises ; pas de mot de machine ; jamais le mot interdit |

## L'ébauche du Chef (A-ENTWURF.md), élément par élément (70)

| Élément de l'ébauche | Où il vit | État |
|---|---|---|
| Bandeau, menu ☰, pied « Lokaler Prototyp » | l'app a les siens | règle · pas repris (guide p. 4) |
| Les cinq vues Heute · Unterhaltung · Aufträge · Favoriten · Verlauf | barre de la plateforme | existe, monté dans la plateforme · plus « Start », « Smart », « Digitaler Zwilling » |
| « Neue Unterhaltung » | Wily › Unterhaltung | pas vérifié ce soir |
| Bouton « Planspiel ↗ » | barre de la plateforme : « Digitaler Zwilling » | **construit ici** · la même porte que la pilule de l'app |
| Accueil : sphère, ciel de fils d'or, salut avec le prénom | Wily › Start | **construit ici** · aspect : ASPECT |
| « Wie kann ich dir heute helfen? » et le champ | Wily › Start | **construit ici** · le champ est celui d'AssistentFrage |
| « Heute im Blick » avec la date et « Alle anzeigen » | Wily › Start | **construit ici** |
| Carte 1 : Personen eingeplant · nicht eingeplant · abwesend | Wily › Start | **construit ici** · la carte « Im Einsatz » ; les nombres du jour, jamais additionnés |
| Carte 2 : offene Posten, nächste 72 Std. | Wily › Start · Smart | **construit ici** · selon le métier (daten/tag.js) |
| Carte 3 : Nachweise fehlen, davon für heute | Wily › Start | **construit ici** · selon le métier |
| Cartes en liste au téléphone | Wily › Start à 390 | **construit ici** · aspect : ASPECT |
| Champ : texte d'attente, Entrée / Maj + Entrée, il grandit | le champ | existe, monté dans la plateforme |
| Pilule de domaine « Bereich wählen » | le champ (« Alles ») | existe, monté dans la plateforme · ne donne aucun droit de plus |
| Micro et sa fenêtre « Frage einsprechen » | le champ | existe, monté dans la plateforme · le vrai micro de l'app, pas la fenêtre de l'ébauche |
| Compte : « Assistent KI · an » | barre de la plateforme | existe, monté dans la plateforme |
| « Daten und Quellen » : l'heure de chaque lecture | chaque carte et chaque réponse | en partie · l'heure est dite (« Stand hh:mm », « 20:58 Uhr ») ; la page des sources : la ville › « Quellen » |
| Wörterbuch der Firma | sous la page, sur Start et Unterhaltung | existe, monté dans la plateforme |
| Heute : « Das Wichtigste für heute », dringend, Zeilen · Fälle, cinq lignes | Wily › Heute | existe, monté dans la plateforme · la liste commune ; même nombre que « Start » |
| Fil : la dernière question et sa réponse, « Vorherige Fragen (n) » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Étoile, « Gemerkt » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse : un titre, une phrase, un corps, un bouton, sa source | Wily › Unterhaltung | existe, monté dans la plateforme |
| Aufträge : la liste, le détail, « Daueraufträge » | Wily › Aufträge | en partie · le livre entier avec la porte de S2 (train 34) |
| Favoriten : lignes, vide | barre de la plateforme : Favoriten | existe, monté dans la plateforme |
| Verlauf : une question une seule fois ; ne relance jamais | barre de la plateforme : Verlauf | existe, monté dans la plateforme |
| Ville + panneau : cinq repères, focus, « Ganze Stadt » | Digitaler Zwilling | existe, dans son module · la vraie ville |
| Sujet → bâtiment | épingles de « Start » → la maison de la ville | **construit ici** |
| Cinq repères « Mitarbeiter, Einsatzleitung, Fuhrpark, Kraftstoff, Nachweise » | Wily › Start | **construit ici** · quatre épingles au plus, celles du profil, chacune ouvre ses choses |
| Réponse « Wer arbeitet heute? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse et fiche d'une personne | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Abweichungen sind offen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Wer ist heute frei? » avec sa limite | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « offene Posten 72 Std. » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Was ist der beste Plan für diese Woche? » | Wily › Smart · Unterhaltung | **construit ici** · un vrai calcul au lieu de « noch nicht belegt » (planung:bester_plan_vor_senden_1224) |
| Réponse « Wer kann einspringen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Was ist morgen noch offen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Nachweise fehlen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Leistungsnachweise zu prüfen » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Fahrzeuge brauchen eine Prüfung? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Tankbelege fehlen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Zeiten zu klären », ordre « Ist-Zeiten anfordern » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Zusagen sind offen? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Welche Dokumente sind unklar? » | Wily › Unterhaltung | existe, monté dans la plateforme |
| Réponse « Was ist heute wichtig? » | Wily › Heute | existe, monté dans la plateforme |
| Réponse « Verbindungen » | Wily › Unterhaltung | pas vérifié ce soir |
| Ordre « Bereite die Fahrten der Woche vor » | Wily › Unterhaltung | existe, monté dans la plateforme |
| « Was kannst du mir zeigen? », question inconnue | Wily › Unterhaltung | existe, monté dans la plateforme |
| Sources affichées sous la réponse | Wily › Unterhaltung | existe, monté dans la plateforme |
| Jour en focus, gardé en ouvrant la ville | Wily › Unterhaltung → ville | pas vérifié ce soir |
| « Besetzung prüfen » : cases, « Entwurf », « verwerfen » | Wily › Smart (la liste à cocher) · Wochenplan | **construit ici** · un pas se décoche ; rien n'est écrit avant la feuille « Übernehmen » |
| Puces de Schicht Früh · Spät · Nacht | Wily › Unterhaltung | pas vérifié ce soir |
| Vers la ville et retour « ← Unterhaltung » | barre de la plateforme | en partie · aller : oui ; le retour rouvre la page par la navigation de l'app |
| Échap ferme toute couche, le focus revient | la plateforme | pas vérifié ce soir |
| Dire le fait et sa limite | Start, Smart | règle · tenue : « Geprüft » ne dit que ce qui est jugé et lu ; « Noch zu klären » |
| Chaque chiffre a sa source et son heure | Start, Smart | règle · tenue |
| 0 seulement si la source a répondu vide | Start, Smart | règle · tenue et essayée : pas lu = une phrase |
| Consultation, proposition, exécution : trois choses | Wily › Smart | règle · tenue : « Ja, übernehmen » ouvre la feuille de l'app, qui relit et demande « Ja » |
| Une seule sélection pilote la ville et la réponse | Digitaler Zwilling | existe, dans son module |
| Droits : le profil vient de la session ; un autre compte n'hérite de rien | la plateforme | règle · tenue et essayée (daten/smartStand.js) |
| KI coupée ou dictée refusée : le clavier marche | Wily › Unterhaltung | existe, monté dans la plateforme |
| Téléphone : 44 px, rien ne défile en largeur, prénom long | Start, Smart à 390 | pas vérifié ce soir · 390 regardé ; 320, 730, 865, 1250 : pas ce soir |
| Couleurs, liserés, écriture, ombres, mouvement | stil/ | règle · aspect : ASPECT ; l'écriture est celle de l'app (ordre du Chef) |
| Sombre (l'ébauche n'en a pas) | la plateforme | **construit ici** |
| Manque de l'ébauche : « Ja », « Rückgängig », ordres exécutés | Wily › Unterhaltung · Smart | existe, monté dans la plateforme |
| Manque : proposition de Smart, « Ein Ziel, drei Pläne », « Was wäre, wenn … », nuit, compte rendu | Wily › Smart | **construit ici** · chacun avec sa clé |
| Manque : une ville vivante | Digitaler Zwilling | existe, dans son module |
| Manque : les autres profils, les droits | la plateforme | **construit ici** |
| Manque : le Mitarbeiter dans « Team » | app du Mitarbeiter › Team (lot 2) | **existe, clé éteinte** · team:wily_faden_1224 |
| Manque : la voix | Wily › Unterhaltung | **existe, clé éteinte** · josan:wily_stimme_1224 |
| Manque : « en lecture », « pas lu », hors ligne | Start, Smart | en partie · en lecture et pas lu : oui ; hors ligne : l'app |
| Vraies données dans l'ébauche | — | règle · aucune reprise : monde inventé seulement |
