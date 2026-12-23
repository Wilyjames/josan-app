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
| P12 | Étiquettes ZFS superposées | rejoué |  |  | MANQUE |
| P13 | Einweisung : retours de ligne imprimés « ? », mots longs coupés | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P14 | Feuille et dossier n'écrivent pas les mêmes signes spéciaux | rejoué | 8bb09402573 | app-1223-plan : 19 essais rouges avant, 20 sur 20 verts après | FAIT |
| P15 | Le Deckblatt perd des lignes | rejoué |  |  | MANQUE |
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
| D1 | Contrôle refusé par le serveur : l'écran dit « Geprüft » | rejoué |  |  | MANQUE |
| D2 | L'écran propose le contrôle que le serveur refusera | rejoué |  |  | MANQUE |
| D3 | Nouvelle version avec nom, date et signature de l'ancien Planprüfer | rejoué |  |  | MANQUE |
| D4 | Hausregeln non lues : le contrôle fige un calcul moins sûr | lu |  |  | MANQUE |
| D5 | Saisie effacée pendant l'envoi de la page du Lageplan | lu |  |  | MANQUE |
| D6 | Enregistrement échoué invisible hors Ergebnis, départ sans question | lu |  |  | MANQUE |
| D7 | Compléter l'Abschnitt 1 change le Planer | rejoué |  |  | MANQUE |
| D8 | Cloche « Planprüfung » jamais partie après relecture | rejoué |  |  | MANQUE |
| D9 | Liste non lue prise pour « aucun dossier » | lu |  |  | MANQUE |
| D10 | Import : l'auteur peut contrôler son propre plan | rejoué |  |  | MANQUE |
| D11 | Dossier exporté non réimportable | rejoué |  |  | MANQUE |
| D12 | Export « Ohne Namen » contient noms, signature et téléphone | rejoué |  |  | MANQUE |
| D13 | Serveur : les réglages (`optionen`) échappent au jugement des quatre yeux | rejoué |  |  | MANQUE |
| D14 | Même personne, nom écrit autrement : compte pour deux | rejoué |  |  | MANQUE |
| D15 | Date de signature en jour UTC | rejoué |  |  | MANQUE |
| B1 | Puce et Abgleich jugent sur l'ancien dossier, la Tafel sur le nouveau | rejoué |  |  | MANQUE |
| B2 | Abgleich coupé à 20 plans sans le dire | lu |  |  | MANQUE |
| B3 | Même personne comptée sur deux postes | rejoué |  |  | MANQUE |
| B4 | « An das Lager melden » double à chaque clic | rejoué |  |  | MANQUE |
| B5 | Numéro de plan écrit autrement non retrouvé | rejoué |  |  | MANQUE |
| B6 | Double Schicht au second clic | rejoué |  |  | MANQUE |
| B7 | La série dépasse la fin de validité | rejoué |  |  | MANQUE |
| B8 | « werktags » lu « täglich » | rejoué |  |  | MANQUE |
| B9 | Matériel « bleibt liegen » crée de faux manques | rejoué |  |  | MANQUE |
| B10 | Détecteurs inconnus comptés 0 | rejoué |  |  | MANQUE |
| B11 | Überwachungsposten : trois nombres différents | rejoué |  |  | MANQUE |
| B12 | Schichten annulées comptées | rejoué |  |  | MANQUE |
| B13 | Réservation d'un Kasten sans titre perdue | rejoué |  |  | MANQUE |
| B14 | Bahnübergangsposten traités comme matériel | rejoué |  |  | MANQUE |
| B15 | Handschalter à un sens : 1 contre 2 | rejoué |  |  | MANQUE |
| M1 | Liste à 1440 : boutons coupés à droite ; à 390 « Öffnen » hors écran | écran |  |  | MANQUE |
| M2 | Panneau du Zwilling en tête de tous les onglets, tout le premier écran au téléphone | écran |  |  | MANQUE |
| M3 | « Schicht ohne Sicherungsplan » : 59 lignes sans repli | écran |  |  | MANQUE |
| M4 | Plan expiré : l'onglet Ergebnis ne le dit pas | écran |  |  | MANQUE |
| M5 | Page du Lageplan gardée non chargée quand le dossier s'ouvre par un lien | lu |  |  | MANQUE |
| M6 | Hinweis du second Abschnitt 1 perdu au dédoublonnage | lu |  |  | MANQUE |

## Questions pour le Chef (par COORD4)
1. Le samedi compte-t-il comme « Werktag » dans une série de Schichten ? (B8 ; par défaut : oui, sens légal ; le dimanche est exclu.)
2. Deux lectures d'un même plan : la plus récente fait foi, c'est mon choix par défaut. (B1)

## Pour les autres fenêtres
- CSS-BUERO : liste des dossiers à 1440, « Öffnen / Als Vorlage / Löschen » coupés à droite (M1). Je rends le numéro cliquable, la largeur est à vous.
