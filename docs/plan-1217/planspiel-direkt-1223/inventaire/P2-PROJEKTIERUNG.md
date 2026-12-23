# P2-PROJEKTIERUNG · inventaire (compte 4)

Base : `reprise/c2-h96-tete-1223` @ c8df5beecde · branche `c4/app-projektierung-1223` · base inventée, aucune vraie donnée.
« Constat » : comment le défaut a été vu. « rejoué » = un script a appelé le vrai code et montré la valeur fausse ; « lu » = vu dans le code seulement ; « écran » = app montée.

| Nr | Défaut | Constat | Correction | Preuve après | État |
|---|---|---|---|---|---|
| R1 | Consignes 2.10 à 2.16 et 3.x vides au formulaire, saisie perdue | rejoué | chemin de champ gardé entier (`pfadTeile`) | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R2 | Rechenweg dit « kein Zuschlag » alors que 150 m d'office sont comptés | rejoué | le motif réel est écrit | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R3 | Rechenweg dit la longueur absente alors qu'elle est là | rejoué | seulement si elle manque | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R4 | Rechenweg contredit le plan (Aufstellregel) | rejoué | même nombre que le plan | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R5 | Distance radio inconnue écrite « 0 m » | rejoué | inconnue dite inconnue | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R6 | Distance maximale sans km de Zentrale donnée comme exacte | rejoué | « höchstens » | app-1223-rechnen | FAIT 5c02f0e15b1 |
| R7 | Même « höchstens » absent du PDF et du CSV | rejoué | ajouté aux deux | app-1223-rechnen | FAIT 5c02f0e15b1 |
| P1 | Symboles « automatisch » périmés sans alerte après un changement de vitesse ou de calage | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P2 | « Ausgeschaltet und geerdet » écrit sans terre saisie ; nombre de garnitures ignoré | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P3 | Schutzabstand de la caténaire jamais imprimé | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P4 | Points d'enclenchement des Fahrwege perdus (feuille avec plan, Einweisung, Streckenband) | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P5 | Km de la Zentrale différent selon le document | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P6 | Symboles mal placés sur la feuille calée, légende fausse, calage inversé non dit | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P7 | Km des Warngeber contradictoires entre documents | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P8 | Protocoles sans « ENTWURF » | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P9 | Enclenchement non décidé imprimé « HFE » | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P10 | TD + Lageplan : la feuille plante, le dossier sort sans feuille et sans le dire | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P11 | Zentrale hors étendue du Streckenband | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P12 | Étiquettes ZFS superposées | rejoué | une colonne par poste, jamais sur « WG » | app-1223-rest | FAIT b84813d972c |
| P13 | Einweisung : retours de ligne imprimés « ? », mots longs coupés | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P14 | Feuille et dossier n'écrivent pas les mêmes signes spéciaux | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P15 | Le Deckblatt perd des lignes | rejoué | l'écriture se resserre, puis la liste des voies s'abrège en le disant | app-1223-rest | FAIT 01cbbaa8fd8 |
| L1 | Le formulaire s'ouvre sur la lecture brute, sans les corrections déjà faites | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L2 | Une correction ancienne glisse sur une autre voie après le formulaire | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L3 | Case douteuse comptée vide sans blocage | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L4 | Deuxième tronçon de km perdu | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L5 | Km « 12.400 » ou « 12,4+50 » mal lus | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L6 | Une ligne de machine inhabituelle fait perdre les suivantes | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L7 | « 30 Sek. » ignoré, maximum faux | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L8 | Relire le PDF efface sans le dire les corrections du formulaire | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L9 | PDF d'un autre plan attaché à un dossier saisi à la main | lu | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L10 | Dossier connu mais non rechargeable : un neuf vide s'ouvre en silence | lu | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L11 | Enregistrer le formulaire perd des valeurs lues et une alerte | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L12 | Le formulaire garde les données du plan précédent | lu | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L13 | Sperrzeiten de la Betra fausses | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L14 | Betra dite « übernommen » alors que refusée ou non reprise | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| L15 | « nicht ausgefüllt / ohne Kilometer » faux, deux types cochés non dits | rejoué | 67fa7d25c86 | app-1223-lesung : 17 essais rouges avant, 19 sur 19 verts après | FAIT |
| D1 | Contrôle refusé par le serveur : l'écran dit « Geprüft » | rejoué | « geprüft » seulement une fois enregistré, bandeau de refus | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D2 | L'écran propose le contrôle que le serveur refusera | rejoué | contrôle fermé pour qui a planifié, même règle que le serveur | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D3 | Nouvelle version avec nom, date et signature de l'ancien Planprüfer | rejoué | nouvelle version sans date ni signature, l'archive les garde | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D4 | Hausregeln non lues : le contrôle fige un calcul moins sûr | lu | contrôle fermé tant que les règles de la maison ne sont pas lues | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D5 | Saisie effacée pendant l'envoi de la page du Lageplan | lu | la page s'ajoute au dossier du moment | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D6 | Enregistrement échoué invisible hors Ergebnis, départ sans question | lu | bandeau sur tous les onglets, question avant de quitter | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D7 | Compléter l'Abschnitt 1 change le Planer | rejoué | compléter l'Abschnitt 1 ne change plus le Planer | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D8 | Cloche « Planprüfung » jamais partie après relecture | rejoué | la cloche repart après relecture | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D9 | Liste non lue prise pour « aucun dossier » | lu | « non lue » dite, liste relue avant de créer | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D10 | Import : l'auteur peut contrôler son propre plan | rejoué | l'auteur d'origine reste connu et ne contrôle pas | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D11 | Dossier exporté non réimportable | rejoué | les champs exportés sont réimportés | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D12 | Export « Ohne Namen » contient noms, signature et téléphone | rejoué | signatures, noms, téléphone, courriel retirés | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D13 | Serveur : les réglages (`optionen`) échappent au jugement des quatre yeux | rejoué | migration 20261223410000 avec retour, NON POSÉE | app-1223-vier-augen-pglite | FAIT 76cb8437748 |
| D14 | Même personne, nom écrit autrement : compte pour deux | rejoué | comparaison de nom unique | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| D15 | Date de signature en jour UTC | rejoué | jour de Berlin | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| B1 | Puce et Abgleich jugent sur l'ancien dossier, la Tafel sur le nouveau | rejoué | la lecture la plus récente fait foi partout | app-1223-dossier(-schirm) | FAIT 76cb8437748 |
| B2 | Abgleich coupé à 20 plans sans le dire | lu | limite 60, le reste au-delà se dit | app-1223-bezug | FAIT 1608e4489b7 |
| B3 | Même personne comptée sur deux postes | rejoué | une personne compte une fois | app-1223-bezug | FAIT 1608e4489b7 |
| B4 | « An das Lager melden » double à chaque clic | rejoué | demande comparée par Kasten, garde du double clic | app-1223-bezug | FAIT 1608e4489b7 |
| B5 | Numéro de plan écrit autrement non retrouvé | rejoué | une seule écriture du numéro (`siplaNummer.js`) | app-1223-bezug | FAIT 1608e4489b7 |
| B6 | Double Schicht au second clic | rejoué | rejugé à l'écriture, déjà créée = refusée | app-1223-bezug | FAIT 1608e4489b7 |
| B7 | La série dépasse la fin de validité | rejoué | hors validité = refusée | app-1223-bezug | FAIT 1608e4489b7 |
| B8 | « werktags » lu « täglich » | rejoué | pas de dimanche ; samedi compris, fériés non jugés | app-1223-bezug | FAIT 1608e4489b7 |
| B9 | Matériel « bleibt liegen » crée de faux manques | rejoué | ce qui reste posé n'est plus redemandé | app-1223-bezug | FAIT 1608e4489b7 |
| B10 | Détecteurs inconnus comptés 0 | rejoué | « offen » au lieu de 0 | app-1223-bezug | FAIT 1608e4489b7 |
| B11 | Überwachungsposten : trois nombres différents | rejoué | un seul nombre | app-1223-bezug | FAIT 1608e4489b7 |
| B12 | Schichten annulées comptées | rejoué | annulées ignorées | app-1223-bezug | FAIT 1608e4489b7 |
| B13 | Réservation d'un Kasten sans titre perdue | rejoué | réservation retrouvée par le Kasten | app-1223-bezug | FAIT 1608e4489b7 |
| B14 | Bahnübergangsposten traités comme matériel | rejoué | compté comme personne, jamais commandé | app-1223-bezug | FAIT 1608e4489b7 |
| B15 | Handschalter à un sens : 1 contre 2 | rejoué | l'écart avec la feuille est dit, personnel laissé à 2 | app-1223-bezug | FAIT 1608e4489b7 |
| M1 | Liste à 1440 : boutons coupés à droite ; à 390 « Öffnen » hors écran | écran | numéro cliquable (01cbbaa8fd8) ; la largeur reste à CSS-BUERO | app-1223-dossier-schirm | MANQUE (CSS) |
| M2 | Panneau du Zwilling en tête de tous les onglets, tout le premier écran au téléphone | écran | après le résultat, et seulement sous Ergebnis et Personal | app-1223-dossier-schirm | FAIT b84813d972c |
| M3 | « Schicht ohne Sicherungsplan » : 59 lignes sans repli | écran | dix, puis « Alle anzeigen (n) » | app-1223-rest | FAIT 01cbbaa8fd8 |
| M4 | Plan expiré : l'onglet Ergebnis ne le dit pas | écran | « abgelaufen » à côté des dates | app-1223-dossier-schirm | FAIT 01cbbaa8fd8 |
| M5 | Page du Lageplan gardée non chargée quand le dossier s'ouvre par un lien | lu | chargée aussi au montage | app-1223-dossier-schirm | FAIT 76cb8437748 |
| M6 | Hinweis du second Abschnitt 1 perdu au dédoublonnage | lu | le contenu entre dans la clé quand deux alertes diffèrent | app-1223-rest | FAIT 01cbbaa8fd8 |
| N1 | Annäherungsstrecke qui commence avant le km 0 : la feuille l'écrit sans rien dire | rejoué | Hinweis `as_beginn_vor_null`, à quittieren | app-1223-rest | FAIT 01cbbaa8fd8 |
| N2 | Dessin fait d'objets posés à la main seulement : perdu sans un mot à la relecture | rejoué | repris, ou dit non repris | app-1223-rest | FAIT 01cbbaa8fd8 |
| N3 | Zone courte : « Arbeitsstelle » coupé sur la feuille | rejoué | place prise à côté | app-1223-rest | FAIT b84813d972c |

## Questions pour le Chef (par COORD4)
1. Le samedi compte-t-il comme « Werktag » dans une série de Schichten ? (B8 ; par défaut : oui, sens légal ; le dimanche est exclu.)
2. Deux lectures d'un même plan : la plus récente fait foi, c'est mon choix par défaut. (B1)

## Pour les autres fenêtres
- CSS-BUERO : liste des dossiers à 1440, « Öffnen / Als Vorlage / Löschen » coupés à droite (M1). Je rends le numéro cliquable, la largeur est à vous.
- Fenêtre de la Einsatzsteuerung : `SchichtDetail.jsx` ne reçoit pas le statut de la Schicht ; une Schicht « Storniert » ouverte en détail est donc encore jugée contre son Sicherungsplan. Il suffirait de passer le statut à `SchichtProjektierung` ; je le lis ensuite dans `detailWoche`.
