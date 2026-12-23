# MA-2 : chaque bouton de la Lage pour sept profils, et le mode sombre des réponses de Josan (23.12.2026, soir)

Tête mesurée : `c4/app-gesamt-1223` @ 58e6160136e (la Lage de S5, les corrections de S1 et S2 y sont). App montée, monde inventé, clés de production plus `planspiel:fassung_1223`, `josan:zwilling_eins_1223`, `zwilling:nach_planspiel_1223`.
Profils : Administrator, Kraftstoff, Material, Projektmanager, Statistiker, Unterkunft, Fahrgemeinschaft.

## 1. Boutons de la Lage, 360 et 1440
519 boutons lus dans le contenu de la page (la barre du haut n'en fait pas partie), 501 touchés dans ce tour. Les 18 autres avaient disparu quand la liste s'est complétée ; cinq types ont été retrouvés et touchés à part à 360. « Bestand öffnen » de l'Administrator n'a été touché que chez Material.
**Aucun bouton mort, aucun refus du serveur** (404 `admin-accounts` et 400 `papierkorb` : le banc ne connaît pas ces deux lectures). Mais ouvrir ne suffit pas : j'ai regardé si l'écran ouvert montre bien la chose de la carte.

| N° | Pour | Constat | État |
|---|---|---|---|
| L1 | tous | Après « Projekt öffnen », « Fahrzeug zuordnen » et d'autres, le cadre se posait sur la petite ligne de Josan en bas de page, pas sur la vraie ligne ; la page descendait tout en bas | **corrigé** : `c4/ma-nachweise-suite2-1223` @ 997b3f596a1 (`kern/zeigen.js`, un sélecteur et un test), revu dans l’app montée à 360 : Projekt Übung Zwei et la ligne de Beispielhausen Bf |
| L2 | S5 | **Kraftstoff et Material voient 73 « Die Rechnung für diese Woche fehlt »** dans « Schon überfällig 75 ». Ils n'écrivent pas de factures. Dans l'autre banc, où l'Administrator n'avait pas ouvert l'app, Projektmanager, Statistiker, Unterkunft et Fahrgemeinschaft en voient 0 : le nombre dépend de qui a ouvert l'app avant | à faire |
| L3 | S5 | « Rechnung öffnen » (Statistiker) ouvre la prévision « 3 Baustellen laut Prognose im Minus », pas la facture | à faire |
| L4 | S5 | « Rechte setzen » et « Rechte öffnen » (Administrator) ouvrent les Stammdaten sur « Arbeitszeitregelung an / aus » ; aucun droit à l'écran | à faire |
| L5 | S5 | « Nachweis öffnen » pour Arvid Brachfeld ou Enno Sandmark ouvre la liste sur le Nachweis de Falk Demowski ; la personne de la carte n'est pas à l'écran | à faire |
| L6 | S5 | « Woche öffnen » d'une facture ouvre maintenant la bonne semaine (KW 39), mais en haut de la page, pas sur la Baustelle, et rien n'y parle de facture | à faire |
| L7 | S5 | Après cette KW 39, « Annehmen und Betrag freigeben » d'une demande du 23.12. ouvre Kraftstoff sous « KW 39 ». La demande est bien là, le titre de semaine trompe | à faire |
| L8 | S5 | « Zur Lage » dans la Lage même (Material) : il ouvre le dossier, son nom trompe | déjà signalé |
| L9 | S5 | Le dossier ouvert montre des mots internes : « Ebene — », « Herkunft Konzept SMART, Lot J v2 », « Gelesen aus zustand:kompass » | à faire |

## 2. Mode sombre des réponses de Josan, 360 et 768
84 réponses (six questions, sept profils, deux largeurs : réponse, demande de précision, refus, carte d'ordre avant le Ja).
- **Textes des réponses : aucun contraste trop faible. Aucun débordement. Aucune surface restée claire.** Huit images regardées.
- Hors des réponses, à 360 chez l'Administrator : initiales blanches sur or, 2,4 au lieu de 4,5 (25 pastilles `.av`) → CSS-TELEFON. L'outil note aussi « JOSAN » blanc sur blanc à 360 ; je ne le vois sur aucune image, donc pas compté comme défaut.
- À 768, les boutons sous une réponse et « Ja, ausführen / Nein » font 34 px de haut (doigt sur tablette) → CSS-TELEFON.

## 3. Réponses fausses vues en passant → S1
| N° | Profil | Question | Réponse | Pourquoi c'est faux |
|---|---|---|---|---|
| J1 | Fahrgemeinschaft | « Wer fährt morgen? » | « 6 Fahrten sind eingetragen » | trois trajets, chacun écrit deux fois ; la Lage en compte trois |
| J2 | Statistiker | « Welche Rechnung ist überfällig? » | « Jede aktive Baustelle dieser Woche hat eine Rechnung oder den RE-Haken » | la Lage du même profil montre une facture non payée depuis le 19.12., Musterstadt Gbf |
| J3 | Fahrgemeinschaft | « Welchem Team fehlt ein Fahrzeug? » | la liste des 8 véhicules | la Lage en montre 3 cas |
| J4 | Projektmanager | « Welches Projekt ist fast ausgeschöpft? » | les 3 projets actifs | la Lage nomme Projekt Übung Zwei |
| J5 | Administrator | « Welche Rechte fehlen? » | « Heute ist keine Schicht für dich geplant » | hors sujet ; la Lage montre 6 cas |
| J6 | Unterkunft | « Welche Unterkunft endet bald? » | lits libres et occupés | ne dit aucune date de fin |
| J7 | tous | « Warum? » sous une réponse | « Nicht gemessen · Keine Quelle liefert diese Zahl », « absicht: liste · profil: … », « katalog: fg-f1 » | la source est nommée juste au-dessus ; mots internes |

« Wie hoch ist der Lohn von …? » : aucun montant donné à aucun des sept profils.

## 4. Ce qui devrait être écrit ou ouvert (proposition, pas encore décidée)
| N° | Écran, profil | Au lieu de | Attendu |
|---|---|---|---|
| L2 | Lage, Kraftstoff et Material | « 73 × Die Rechnung für diese Woche fehlt », « Schon überfällig 75 » | ces cas n'apparaissent pas chez eux ; les autres profils voient le même nombre, que l'Administrator ait ouvert l'app ou non |
| L3 | Lage, Statistiker | « Rechnung öffnen » → prévision | la facture de Musterstadt Gbf ; si le profil ne peut pas l'ouvrir : « Baustelle ansehen » |
| L4 | Lage, Administrator | « Rechte setzen » → Arbeitszeitregelung | l'endroit des droits, sur la première des six personnes |
| L5 | Lage, Administrator | « Nachweis öffnen » → Falk Demowski | la personne de la carte (COORD4 : « Nachweis öffnen » est déjà pris par Z0 et A2 pour le Teamleiter ; à couvrir ici aussi) |
| L6 | Lage, Administrator, Kraftstoff, Material | « Woche öffnen » → haut de la KW 39 | la Baustelle citée, dans cette semaine |
| L7 | Lage, Kraftstoff | demande du 23.12. sous « KW 39 » | « KW 52 », la semaine de la demande |
| L8 | Lage, Material | « Zur Lage » | « Fall öffnen » |
| L9 | Dossier, Material | « Konzept SMART, Lot J v2 », « zustand:kompass », « Ebene — » | « Gemeldet von: Josan », « Quelle: Fuhrpark, TÜV-Termine » ; ligne vide absente |
| J1 | Josan, Fahrgemeinschaft | « 6 Fahrten sind eingetragen » | « 3 Fahrten sind eingetragen », chaque trajet une fois |
| J2 | Josan, Statistiker | « Jede aktive Baustelle dieser Woche hat eine Rechnung … » | « 1 Rechnung ist überfällig: Musterstadt Gbf, seit 19.12.2026 » |
| J3 | Josan, Fahrgemeinschaft | la liste des 8 véhicules | « 3 Einsätze ohne passendes Fahrzeug: Beispielhausen Bf (21.12. und 28.12.), Probeheim Strecke (28.12.) » |
| J4 | Josan, Projektmanager | « 3 aktive Projekte » | « Projekt Übung Zwei, Los P-9002, ist fast ausgeschöpft » |
| J5 | Josan, Administrator | « Heute ist keine Schicht für dich geplant » | « 6 Aufgaben-Träger können ihren Schritt nicht öffnen » |
| J6 | Josan, Unterkunft | lits libres | la prochaine date de fin, ou « Kein Enddatum eingetragen » |
| J7 | Josan, tous, « Warum? » | « Keine Quelle liefert diese Zahl », « absicht: … », « katalog: … » | le nom de la source déjà cité dans la réponse ; aucun mot interne |

## Pas fait
Vrai téléphone ; mode sombre des gestes (S2) ; clés éteintes ; 768 pour les boutons de la Lage.

## 5. État du 23.12., 21:30 : L2 à L9 corrigés
Branche `c4/ma2-lage-1223` @ c502f477c8d (base `c4/app-gesamt-next-1223` @ ab3cbbd9952, « Antrag öffnen » de S1 gardé). Vus dans l'app construite, à 360 et à 1440, monde inventé.

| N° | Maintenant | Vu avec |
|---|---|---|
| L2 | « Rechnung fehlt » n'apparaît plus chez Kraftstoff, Material, Unterkunft, Fahrgemeinschaft (et, par test, Fuhrpark et Lohn), même quand l'Administrator a ouvert l'app avant. Qui peut y travailler, ou remplace quelqu'un qui le peut, la garde. `src/lib/regelPflege.js`. Le nombre lui-même n'est pas touché (RECETTE, Z0). | Kraftstoff, Material, Unterkunft, Fahrgemeinschaft, Statistiker, Administrator |
| L3 | Administrator : Leistungsnachweise, onglet Rechnungen, la ligne Musterstadt Gbf. Statistiker : « Baustelle ansehen », la ligne de Musterstadt Gbf dans la Rentabilität. | Administrator, Statistiker |
| L4 | « Alle Rechte », dépliées. La rôle n'est pas présélectionnée : à choisir. | Administrator |
| L5 | La ligne de la personne de la carte, pour les onze personnes essayées. Teamleiter : la Baustelle du Wochenplan. | Administrator, Teamleiter |
| L6 | Le Kasten de la Baustelle, dans sa semaine, avec le champ de la Rechnungs-Nr. | Administrator, Statistiker, Einsatzleitung |
| L7 | KW 52, la ligne d'Enno Sandmark. | Kraftstoff |
| L8 | « Fall öffnen » ouvre le dossier ; un cas sans dossier se déplie sur place. | Material |
| L9 | « Gemeldet von: Josan », « Quelle: Fuhrpark, TÜV-Termine », « Gemeldet am ». 17 sources sans mot en ont un. | Material |

Cause commune trouvée : un lien avec une semaine change l'adresse avant que la recherche de la ligne commence ; elle ne partait donc jamais (aussi pour les autres profils).

Limites : la facture de l'essai n'existe pas dans le Rechnungsausgang du monde inventé ; l'écran montre donc la ligne de la Baustelle, pas la facture elle-même. La semaine d'une facture en retard n'est pas dans le fait : l'écran garde la semaine ouverte. Un groupe (« 3 Fehlende Fahrzeuge ») ouvre le dossier d'un seul des cas.

## 6. État du 23.12., soir : les trois restes et « Als Nächstes »
Branche `c4/ma2-reste-1223` @ 8d1f01db53d (base `c4/app-gesamt-next-1223` @ 084f3df40cb). Trois commits, dans cet ordre. Aucune clé, aucune migration, aucun droit changé.

| sha | Maintenant | Vu dans l'app construite |
|---|---|---|
| b0aac7bec8f | « Als Nächstes » : un Führerschein manquant ou échu, ou une voiture interdite, passe avant la PSA. La PSA reste juste après, dans « Vor deiner Schicht ». | Téléphone 360 réglé sur 06:20, sans Führerschein, avec et sans les clés du Zwilling. Voiture au TÜV échu : par test seulement. |
| a2cdaf5854b | Un thème de plusieurs cas dont l'écran est fermé au profil dit « Alle zeigen » et déplie sa liste ; chaque ligne ouvre son dossier. Un thème qui a son écran s'ouvre comme avant. | Fuhrpark 360, Verwaltung 360, Material 1440 |
| 8d1f01db53d | « Rechte öffnen » choisit la rôle du compte et encadre le droit qui manque. Rien n'est coché. « Rechnung öffnen » ouvre la semaine de la Baustelle qui porte le numéro et encadre la facture. | Administrator 360 et 1440 (Lage) ; Geschäftsführung 360 et 1440 (Lage), 1440 (Mein Zwilling) |

La semaine d'une facture : la Baustelle du plan qui porte son numéro (plusieurs : la plus récente), sinon la Leistungszeit du registre. Ni l'un ni l'autre : la semaine n'est pas connue, l'écran garde la semaine ouverte.

Correction de la partie 5 : la facture UE-1 existe bien dans le registre du monde inventé ; elle n'était inscrite sur aucune Baustelle. Pour cet essai, son numéro a été inscrit dans une semaine passée du banc.

Limites : « 6 Aufgaben-Träger … » est une seule ligne, elle mène au premier des six. Un compte sans rôle connue : l'écran s'ouvre comme avant. « Noch kein Fahrzeug » reste orange et vient après la PSA. « Rechte öffnen » depuis Mein Zwilling : pas essayé (la carte n'y était pas).

### Suite (24.12.)
- 2872ad19eb2, même branche `c4/ma2-reste-1223` : quelqu'un sans voiture, ou dont la Mitfahrt est annulée, voit « Noch kein Fahrzeug » avant la PSA, et la ligne reste orange. Aucune clé, aucune migration.
- Rouges, part 6/6 : `c4/rouges-6-1223` @ 999dee351f1, une ligne par rouge dans ROUGES-C4-1223.md.
